/**
 * STEM City — HUD hotbar (UIKit). stemcity:inventoryModal, stemcity:hotbarSlot.
 * Attributes: uiScale (default 0.72), slotCount (default 5), positionX, positionY (0–100).
 */

const script = this;

// -----------------------------------------------------------------------------
// Events & theme
// -----------------------------------------------------------------------------
const STEMCITY_INVENTORY_MODAL = "stemcity:inventoryModal";
const STEMCITY_HOTBAR_SLOT = "stemcity:hotbarSlot";
const STEMCITY_INV_REFRESH = "stemcity:inventoryRefreshed";
const STEMCITY_SET_LOADOUT_SLOT = "stemcity:setLoadoutSlot";

const MODAL_PANEL_OPACITY = 0.975;
const MODAL_PANEL_BG_RGBA = "rgba(2, 2, 3, " + MODAL_PANEL_OPACITY + ")";

const NUM_COL = {
	panel2: 0x000000,
	border: 0x3f3f46,
	text: 0xf4f4f5,
	muted: 0xa1a1aa,
};

// -----------------------------------------------------------------------------
// Runtime state
// -----------------------------------------------------------------------------
let gameManager = null;
let uiScale = 0.72;
let slotCount = 5;
let positionXPercent = 50;
let positionYPercent = 88;
let mounted = false;
let busToken = null;
let invRefreshToken = null;
let loadoutSyncToken = null;
let loginWaitTokens = [];

let hotbarRoot = null;
let hotbarAnchor = null;
let hotbarSlotEls = [];
let activeHotbarSlot = 1;
let hotbarKeyListenerBound = false;
let hotbarResizeBound = false;
let hotbarThumbRenderGeneration = 0;
/** Bumps on each equip request so stale activateHotbarSlot callbacks cannot apply the wrong weapon. */
let hotbarEquipGeneration = 0;

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------
function sc(n) {
	return Math.max(1, Math.round(Number(n) * uiScale));
}

function effectiveSlotCount() {
	return Math.max(1, Math.min(10, Math.floor(Number(slotCount)) || 5));
}

function getSessionUser() {
	return script && script.erth && script.erth.store && script.erth.store.get
		? script.erth.store.get("sessionUser") || null
		: null;
}

function hasEstablishedSession() {
	const u = getSessionUser();
	return !!(u && u._id);
}

function clearLoginWaiters() {
	if (typeof EventBus === "undefined" || !EventBus.instance) {
		loginWaitTokens = [];
		return;
	}
	loginWaitTokens.forEach(function (t) {
		try {
			EventBus.instance.unsubscribe(t);
		} catch (_e) {}
	});
	loginWaitTokens = [];
}

function readPercentAttr(key, defaultValue) {
	const raw = script.attributes && script.attributes[key];
	const n = raw != null ? Number(raw) : NaN;
	if (!Number.isFinite(n)) return defaultValue;
	return Math.max(0, Math.min(100, n));
}

// -----------------------------------------------------------------------------
// Layout
// -----------------------------------------------------------------------------
function applyHotbarPosition() {
	if (!hotbarAnchor) return;
	hotbarAnchor.setProperties({
		positionLeft: positionXPercent + "%",
		positionTop: positionYPercent + "%",
		transformTranslateX: "-50%",
		transformTranslateY: "-50%",
	});
}

function onHotbarResize() {
	applyHotbarPosition();
}

function bindHotbarResize() {
	if (hotbarResizeBound || typeof window === "undefined") return;
	window.addEventListener("resize", onHotbarResize);
	hotbarResizeBound = true;
}

function unbindHotbarResize() {
	if (!hotbarResizeBound || typeof window === "undefined") return;
	window.removeEventListener("resize", onHotbarResize);
	hotbarResizeBound = false;
}

// -----------------------------------------------------------------------------
// EventBus & selection
// -----------------------------------------------------------------------------
function onInventoryModalEvent(payload) {
	if (!hotbarRoot) return;
	const hide = payload && payload.open === true;
	hotbarRoot.setProperties({ visibility: hide ? "hidden" : "visible" });
}

function emitHotbarSlot(slot) {
	if (typeof EventBus === "undefined" || !EventBus.instance || !EventBus.instance.send) return;
	try {
		EventBus.instance.send(STEMCITY_HOTBAR_SLOT, { slot: slot });
	} catch (_e) {}
}

function applyHotbarSelection() {
	for (let i = 0; i < hotbarSlotEls.length; i++) {
		const entry = hotbarSlotEls[i];
		const el = entry && entry.root ? entry.root : entry;
		const active = i + 1 === activeHotbarSlot;
		el.setProperties({
			borderWidth: 2,
			borderColor: active ? NUM_COL.text : NUM_COL.border,
		});
	}
}

function publishHudActiveSlot(s) {
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityHudActiveHotbarSlot", s);
	}
}

function syncHudActiveSlotFromInventoryState(opts) {
	const allowServerOverrideHudSlot = opts && opts.allowServerOverrideHudSlot === true;
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || typeof api.snapshot !== "function") return;
	const snap = api.snapshot();
	// Only pull active slot from the server on first HUD build. On stemcity:inventoryRefreshed the
	// snapshot can lag behind key spam; overwriting the HUD here fights local selection and causes
	// equip / unequip feedback loops.
	if (allowServerOverrideHudSlot) {
		const srvIdx = snap && snap.activeSlotIndex != null ? Number(snap.activeSlotIndex) : NaN;
		if (Number.isFinite(srvIdx) && srvIdx >= 0) {
			const slot = srvIdx + 1;
			if (slot >= 1 && slot <= effectiveSlotCount() && slot !== activeHotbarSlot) {
				activeHotbarSlot = slot;
				publishHudActiveSlot(slot);
				applyHotbarSelection();
			}
		}
	}
	// Reconcile world weapon vs what the HUD slot expects (always use HUD index, not server-only).
	const idx = activeHotbarSlot - 1;
	const visuals = typeof api.getHotbarVisuals === "function" ? api.getHotbarVisuals() : [];
	const activeVisual = visuals[idx];
	const desiredInvId = activeVisual && activeVisual.kind === "weapon" ? String(activeVisual.inventoryItemId || "") : "";
	const equippedInvIdRaw =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityEquippedWeaponInvId")
			: null;
	const equippedInvId = equippedInvIdRaw != null ? String(equippedInvIdRaw) : "";
	if (desiredInvId !== equippedInvId) {
		equipFromActiveHotbar();
	}
}

function setActiveHotbarSlot(s) {
	const n = effectiveSlotCount();
	if (s < 1 || s > n) return;
	activeHotbarSlot = s;
	publishHudActiveSlot(s);
	applyHotbarSelection();
	refreshHotbarThumbs();
	emitHotbarSlot(s);
	equipFromActiveHotbar();
}

function resolveStemcityAssetUrl(path) {
	if (!path || typeof path !== "string") return "";
	const p = path.trim();
	if (/^(https?:|data:|blob:)/i.test(p)) return p;
	const endpointUrl =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("endpointUrl")
			: null;
	const base = endpointUrl ? String(endpointUrl) : "";
	if (!base) return p.startsWith("/") ? p : "/" + p;
	const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
	const normalizedPath = p.startsWith("/") ? p : "/" + p;
	return normalizedBase + normalizedPath;
}

function isAssetRef(value) {
	return (
		value &&
		typeof value === "object" &&
		typeof value.assetId === "string" &&
		typeof value.revisionId === "string"
	);
}

function pickHotbarThumbRaw(visual) {
	if (!visual || visual.kind !== "weapon") return null;
	const tag = String(visual.tag || "");
	const keys = tag === "weapon-pistol01" ? ["weapon-pistol01", "weaponPistol01"] : [];
	if (script.attributes) {
		for (let i = 0; i < keys.length; i++) {
			const raw = script.attributes[keys[i]];
			if (typeof raw === "string" && raw.trim()) return raw.trim();
			if (isAssetRef(raw)) return raw;
		}
	}
	const globalByTag =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityWeaponThumbRawByTag")
			: null;
	if (globalByTag && globalByTag[tag] != null) return globalByTag[tag];
	const globalByCatalog =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityWeaponThumbRawByCatalog")
			: null;
	if (globalByCatalog && tag === "weapon-pistol01" && globalByCatalog.pistol01 != null) return globalByCatalog.pistol01;
	return null;
}

function pickHotbarThumbUrl(visual) {
	const raw = pickHotbarThumbRaw(visual);
	if (typeof raw !== "string") return "";
	const text = raw.trim();
	if (!text) return "";
	if (/^(https?:|data:|blob:)/i.test(text)) return text;
	return resolveStemcityAssetUrl(text);
}

function loadImageUrlFromThumbRef(raw) {
	if (raw == null) return Promise.resolve(null);
	if (typeof raw === "string") {
		const text = raw.trim();
		if (!text) return Promise.resolve(null);
		if (/^(https?:|data:|blob:)/i.test(text)) return Promise.resolve(text);
		return Promise.resolve(resolveStemcityAssetUrl(text));
	}
	if (!isAssetRef(raw)) return Promise.resolve(null);
	if (script.erth && script.erth.asset && script.erth.asset.image && script.erth.asset.image.getUrl) {
		return script.erth.asset.image.getUrl(raw);
	}
	const al = gameManager && gameManager.app && gameManager.app.assetLoader;
	if (al && typeof al.getImageDataUrl === "function") {
		return al.getImageDataUrl(raw).then(function (r) {
			return r && r.url ? r.url : null;
		});
	}
	return Promise.resolve(null);
}

function hotbarVisualLabel(visual) {
	if (!visual || visual.kind !== "weapon") return "";
	const tag = String(visual.tag || "");
	if (tag === "weapon-pistol01") return "Pistol";
	return "Weapon";
}

function ensureHotbarThumbImage(entry) {
	if (!entry || !entry.thumbPanel) return null;
	if (!entry.thumbImg) {
		entry.thumbImg = new UIKit.Image({
			width: "100%",
			height: "100%",
			objectFit: "contain",
			pointerEvents: "none",
			opacity: 0,
		});
		entry.thumbPanel.add(entry.thumbImg);
		entry._hotbarThumbSrc = "";
		entry._hotbarThumbLoadGen = 0;
	}
	return entry.thumbImg;
}

function setHotbarThumbHidden(entry) {
	if (!entry) return;
	if (entry.thumbImg) {
		entry.thumbImg.setProperties({ opacity: 0 });
	}
	entry._hotbarThumbSrc = "";
}

function refreshHotbarThumbs() {
	if (!hotbarSlotEls.length || typeof UIKit === "undefined") return;
	hotbarThumbRenderGeneration += 1;
	const gen = hotbarThumbRenderGeneration;
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || typeof api.getHotbarVisuals !== "function") return;
	const visuals = api.getHotbarVisuals();
	for (let i = 0; i < hotbarSlotEls.length; i++) {
		const entry = hotbarSlotEls[i];
		const panel = entry && entry.thumbPanel;
		if (!panel) continue;
		const v = visuals[i];
		const raw = pickHotbarThumbRaw(v);
		if (!raw) {
			setHotbarThumbHidden(entry);
			continue;
		}
		if (typeof raw === "string") {
			const url = pickHotbarThumbUrl(v);
			if (!url) {
				setHotbarThumbHidden(entry);
				continue;
			}
			const img = ensureHotbarThumbImage(entry);
			if (!img) continue;
			if (url === entry._hotbarThumbSrc) {
				img.setProperties({ opacity: 1 });
				continue;
			}
			img.setProperties({
				src: url,
				width: "100%",
				height: "100%",
				objectFit: "contain",
				pointerEvents: "none",
				opacity: 1,
			});
			entry._hotbarThumbSrc = url;
			continue;
		}
		if (isAssetRef(raw)) {
			entry._hotbarThumbLoadGen = (entry._hotbarThumbLoadGen || 0) + 1;
			const loadGen = entry._hotbarThumbLoadGen;
			const img = ensureHotbarThumbImage(entry);
			if (!img) continue;
			loadImageUrlFromThumbRef(raw)
				.then(function (assetUrl) {
					if (gen !== hotbarThumbRenderGeneration) return;
					if (loadGen !== entry._hotbarThumbLoadGen) return;
					if (!assetUrl || !panel.parent) return;
					if (assetUrl === entry._hotbarThumbSrc) {
						img.setProperties({ opacity: 1 });
						return;
					}
					img.setProperties({
						src: assetUrl,
						width: "100%",
						height: "100%",
						objectFit: "contain",
						pointerEvents: "none",
						opacity: 1,
					});
					entry._hotbarThumbSrc = assetUrl;
				})
				.catch(function (_e) {});
		} else {
			setHotbarThumbHidden(entry);
		}
	}
}

function equipFromActiveHotbar() {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || typeof api.getHotbarVisuals !== "function") return;
	const gen = ++hotbarEquipGeneration;
	const idxIntent = activeHotbarSlot - 1;
	function applyWeaponToHolder() {
		if (gen !== hotbarEquipGeneration) return;
		if (typeof EventBus === "undefined" || !EventBus.instance) return;
		const idxNow = activeHotbarSlot - 1;
		const visualsNow = api.getHotbarVisuals();
		const vNow = visualsNow[idxNow];
		try {
			if (vNow && vNow.prefab) {
				EventBus.instance.send("weapon:pickup", { prefab: vNow.prefab });
			} else {
				EventBus.instance.send("stemcity:unequipWeapon");
			}
		} catch (_e) {}
	}
	if (typeof api.activateHotbarSlot === "function") {
		api.activateHotbarSlot(idxIntent, function (resp) {
			if (gen !== hotbarEquipGeneration) return;
			if (activeHotbarSlot - 1 !== idxIntent) return;
			if (resp && resp.success) applyWeaponToHolder();
		});
	} else {
		applyWeaponToHolder();
	}
}

// -----------------------------------------------------------------------------
// Keyboard
// -----------------------------------------------------------------------------
function shouldHandleHotbarKey() {
	if (
		script &&
		script.erth &&
		script.erth.store &&
		script.erth.store.get &&
		script.erth.store.get("__stemcityInventoryIsOpen")
	)
		return false;
	if (typeof document === "undefined") return true;
	const ae = document.activeElement;
	if (!ae) return true;
	const tag = (ae.tagName || "").toUpperCase();
	if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
	if (ae.isContentEditable) return false;
	return true;
}

function onHotbarDigitKey(ev) {
	if (!ev || !shouldHandleHotbarKey()) return;
	const map = {
		Digit1: 1,
		Digit2: 2,
		Digit3: 3,
		Digit4: 4,
		Digit5: 5,
		Numpad1: 1,
		Numpad2: 2,
		Numpad3: 3,
		Numpad4: 4,
		Numpad5: 5,
	};
	const slot = map[ev.code];
	if (slot == null) return;
	if (slot > effectiveSlotCount()) return;
	if (typeof ev.preventDefault === "function") ev.preventDefault();
	if (typeof ev.stopPropagation === "function") ev.stopPropagation();
	setActiveHotbarSlot(slot);
}

function bindHotbarKeys() {
	if (hotbarKeyListenerBound || typeof window === "undefined") return;
	window.addEventListener("keydown", onHotbarDigitKey, true);
	hotbarKeyListenerBound = true;
}

function unbindHotbarKeys() {
	if (!hotbarKeyListenerBound || typeof window === "undefined") return;
	window.removeEventListener("keydown", onHotbarDigitKey, true);
	hotbarKeyListenerBound = false;
}

// -----------------------------------------------------------------------------
// UIKit tree
// -----------------------------------------------------------------------------
function buildHotbarUIKit() {
	hotbarSlotEls = [];
	const slotSize = sc(84);
	const n = effectiveSlotCount();

	const row = new UIKit.Container({
		flexDirection: "row",
		gap: sc(5),
		paddingLeft: sc(10),
		paddingRight: sc(10),
		paddingTop: sc(8),
		paddingBottom: sc(8),
		backgroundColor: MODAL_PANEL_BG_RGBA,
		opacity: 1,
		borderRadius: sc(8),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		alignItems: "center",
		justifyContent: "center",
		pointerEvents: "none",
		depthTest: false,
		depthWrite: false,
	});

	for (let i = 1; i <= n; i++) {
		const thumbPanel = new UIKit.Container({
			positionType: "absolute",
			positionLeft: sc(4),
			positionRight: sc(4),
			positionTop: sc(10),
			positionBottom: sc(8),
			alignItems: "center",
			justifyContent: "center",
			pointerEvents: "none",
			depthTest: false,
			depthWrite: false,
		});
		const slot = new UIKit.Container({
			width: slotSize,
			height: slotSize,
			minWidth: slotSize,
			minHeight: slotSize,
			borderRadius: sc(12),
			backgroundColor: NUM_COL.panel2,
			backgroundOpacity: 1,
			borderWidth: 2,
			borderColor: NUM_COL.border,
			alignItems: "center",
			justifyContent: "center",
			pointerEvents: "none",
			flexShrink: 0,
			depthTest: false,
			depthWrite: false,
		});
		slot.add(
			new UIKit.Text({
				text: String(i),
				fontSize: Math.max(9, sc(10)),
				fontWeight: "600",
				color: NUM_COL.muted,
				positionType: "absolute",
				positionTop: sc(3),
				positionLeft: sc(5),
				pointerEvents: "none",
			}),
		);
		slot.add(thumbPanel);
		hotbarSlotEls.push({ root: slot, thumbPanel: thumbPanel });
		row.add(slot);
	}

	const bar = new UIKit.Container({
		flexDirection: "column",
		width: "auto",
		maxWidth: "100%",
		alignItems: "center",
		justifyContent: "center",
		paddingBottom: sc(11),
		paddingTop: sc(3),
		pointerEvents: "none",
	});
	bar.add(row);

	activeHotbarSlot = 1;
	publishHudActiveSlot(activeHotbarSlot);
	applyHotbarSelection();
	emitHotbarSlot(activeHotbarSlot);
	refreshHotbarThumbs();
	syncHudActiveSlotFromInventoryState({ allowServerOverrideHudSlot: true });
	return bar;
}

function destroyHotbarHud() {
	if (hotbarRoot) {
		try {
			if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.unregisterRoot) {
				UIKitPointerEvents.unregisterRoot(hotbarRoot);
			}
		} catch (_e) {}
		try {
			if (hotbarRoot.parent) hotbarRoot.parent.remove(hotbarRoot);
		} catch (_e) {}
		try {
			if (hotbarRoot.dispose) hotbarRoot.dispose();
		} catch (_e) {}
	}
	hotbarRoot = null;
	hotbarAnchor = null;
	hotbarSlotEls = [];
}

function setupHotbarUI() {
	if (mounted || !gameManager || typeof UIKit === "undefined" || !UIKit.Fullscreen) return;
	mounted = true;

	const renderer = gameManager.renderer || (gameManager.app && gameManager.app.renderer);
	if (!renderer) {
		mounted = false;
		return;
	}

	if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.initialize) {
		UIKitPointerEvents.initialize(gameManager);
	}
	if (renderer.localClippingEnabled === false) renderer.localClippingEnabled = true;
	if (typeof UIKit.reversePainterSortStable !== "undefined") {
		try {
			renderer.setTransparentSort(UIKit.reversePainterSortStable);
		} catch (_e) {}
	}

	hotbarRoot = new UIKit.Fullscreen(renderer, {
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "flex-start",
		padding: 0,
		backgroundOpacity: 0,
		pointerEvents: "none",
		zIndex: 5900,
		renderOrder: 1,
		visibility: "visible",
		distanceToCamera: 0.5,
	});

	hotbarAnchor = new UIKit.Container({
		positionType: "absolute",
		positionLeft: positionXPercent + "%",
		positionTop: positionYPercent + "%",
		transformTranslateX: "-50%",
		transformTranslateY: "-50%",
		pointerEvents: "none",
		depthTest: false,
		depthWrite: false,
	});
	hotbarAnchor.add(buildHotbarUIKit());
	hotbarRoot.add(hotbarAnchor);

	if (gameManager.uiCamera && gameManager.uiCamera.add) gameManager.uiCamera.add(hotbarRoot);
	else if (gameManager.scene && gameManager.scene.add) gameManager.scene.add(hotbarRoot);

	if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.registerRoot) {
		UIKitPointerEvents.registerRoot(hotbarRoot);
	}

	applyHotbarPosition();
	bindHotbarResize();

	if (
		script &&
		script.erth &&
		script.erth.store &&
		script.erth.store.get &&
		script.erth.store.get("__stemcityInventoryIsOpen") === true
	) {
		hotbarRoot.setProperties({ visibility: "hidden" });
	}

	bindHotbarKeys();

	if (typeof EventBus !== "undefined" && EventBus.instance) {
		busToken = EventBus.instance.subscribe(STEMCITY_INVENTORY_MODAL, onInventoryModalEvent);
		invRefreshToken = EventBus.instance.subscribe(STEMCITY_INV_REFRESH, function () {
			refreshHotbarThumbs();
			syncHudActiveSlotFromInventoryState();
		});
		loadoutSyncToken = EventBus.instance.subscribe(STEMCITY_SET_LOADOUT_SLOT, function (_msg, data) {
			const payload = data && data.slot != null ? data : _msg;
			const slot = payload && payload.slot != null ? Number(payload.slot) : NaN;
			if (!Number.isFinite(slot)) return;
			setActiveHotbarSlot(slot);
		});
	}
}

// -----------------------------------------------------------------------------
// Login wait
// -----------------------------------------------------------------------------
function scheduleMountWhenLoggedIn() {
	if (typeof EventBus === "undefined" || !EventBus.instance) {
		setupHotbarUI();
		return;
	}
	const onReady = function () {
		if (mounted) return;
		clearLoginWaiters();
		setupHotbarUI();
	};
	loginWaitTokens.push(EventBus.instance.subscribe("login.finished", onReady));
	loginWaitTokens.push(EventBus.instance.subscribe("login.success", onReady));
}

// -----------------------------------------------------------------------------
// Script lifecycle
// -----------------------------------------------------------------------------
script.init = function (game) {
	gameManager = game;
	uiScale = (script.attributes && Number(script.attributes.uiScale)) || 0.72;
	slotCount = (script.attributes && Number(script.attributes.slotCount)) || 5;
	positionXPercent = readPercentAttr("positionX", 50);
	positionYPercent = readPercentAttr("positionY", 88);
};

script.onStart = function () {
	clearLoginWaiters();
	if (hasEstablishedSession()) {
		setupHotbarUI();
		return;
	}
	scheduleMountWhenLoggedIn();
};

script.update = function (deltaTime) {
	if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.update) {
		UIKitPointerEvents.update(deltaTime);
	}
};

script.dispose = function () {
	unbindHotbarKeys();
	unbindHotbarResize();
	clearLoginWaiters();
	if (busToken && typeof EventBus !== "undefined" && EventBus.instance) {
		try {
			EventBus.instance.unsubscribe(busToken);
		} catch (_e) {}
	}
	if (invRefreshToken && typeof EventBus !== "undefined" && EventBus.instance) {
		try {
			EventBus.instance.unsubscribe(invRefreshToken);
		} catch (_e) {}
	}
	if (loadoutSyncToken && typeof EventBus !== "undefined" && EventBus.instance) {
		try {
			EventBus.instance.unsubscribe(loadoutSyncToken);
		} catch (_e) {}
	}
	busToken = null;
	invRefreshToken = null;
	loadoutSyncToken = null;
	destroyHotbarHud();
	gameManager = null;
	mounted = false;
};
