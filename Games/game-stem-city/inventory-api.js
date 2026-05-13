/**
 * StemCity — shared inventory / loadout / ammo bridge (weapon shop, pickup, reload).
 * Exposes StemcityInventory via erth.store.
 *
 * attributes: {
 *   hotbarSlotCount: number (default 5),
 *   pistolWeaponPrefab: prefab, // same prefab as world pickup / weapon holder
 * }
 */

const script = this;

const STEMCITY_INV_REFRESH = "stemcity:inventoryRefreshed";
const STEMCITY_WEAPON_TAG_PISTOL = "weapon-pistol01";
const WEAPON_ITEM_PISTOL = "weapon:pistol01";
const AMMO_ITEM_PISTOL = "ammo:pistol";

let gameManager = null;

function getSendWs() {
	if (gameManager?.player?.userData?.sendWsMessage) return gameManager.player.userData.sendWsMessage;
	if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
	return null;
}

function sendInventory(action, payload, cb) {
	const send = getSendWs();
	if (!send) {
		if (cb) cb({ success: false });
		return;
	}
	send(action, payload || {}, cb || function () {});
}

const state = {
	hotbarSlots: 5,
	content: [],
	hotbarContent: [],
	activeSlotIndex: -1,
	weaponRowsByTag: {},
	ammoByType: {},
	lastPayload: null,
};

function normalizeTag(t) {
	return String(t || "").trim();
}

function parseContentRows(content) {
	state.weaponRowsByTag = {};
	state.ammoByType = {};
	if (!Array.isArray(content)) return;
	for (let i = 0; i < content.length; i++) {
		const row = content[i];
		if (!row || typeof row !== "object") continue;
		const itemId = row.itemId != null ? String(row.itemId) : "";
		const meta = row.metadata && typeof row.metadata === "object" ? row.metadata : {};
		if (itemId === WEAPON_ITEM_PISTOL || meta.stemcityWeaponTag) {
			const tag = normalizeTag(meta.stemcityWeaponTag || STEMCITY_WEAPON_TAG_PISTOL);
			state.weaponRowsByTag[tag] = {
				inventoryItemId: row.inventoryItemId != null ? String(row.inventoryItemId) : "",
				itemId: itemId,
				quantity: Number(row.quantity) || 1,
				metadata: meta,
			};
		}
		if (row.itemType === "ammo" && itemId === AMMO_ITEM_PISTOL) {
			state.ammoByType.pistol = {
				inventoryItemId: row.inventoryItemId != null ? String(row.inventoryItemId) : "",
				quantity: Math.max(0, Number(row.quantity) || 0),
			};
		}
	}
}

function normalizeInventoryRoot(data) {
	if (!data || typeof data !== "object") return null;
	if (Array.isArray(data.content)) return data;
	if (data.inventory && Array.isArray(data.inventory.content)) return data.inventory;
	return null;
}

function applyInventoryPayload(data) {
	const inv = normalizeInventoryRoot(data) || data;
	state.lastPayload = inv;
	state.content = Array.isArray(inv && inv.content) ? inv.content : [];
	parseContentRows(state.content);
	if (inv && inv.hotbar && inv.hotbar.enabled) {
		state.hotbarSlots = Number(inv.hotbar.slots) || state.hotbarSlots;
		const hc = inv.hotbar.content || [];
		state.hotbarContent = hc.map(function (id) {
			return id != null ? String(id) : null;
		});
		state.activeSlotIndex =
			inv.hotbar.activeSlot != null && inv.hotbar.activeSlot !== undefined
				? Number(inv.hotbar.activeSlot)
				: -1;
	} else {
		state.hotbarContent = [];
		state.activeSlotIndex = -1;
	}

	const ownedTags = new Set(Object.keys(state.weaponRowsByTag));
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityOwnedWeaponTags", ownedTags);
	}
	const am = state.ammoByType.pistol;
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityPistolAmmoQty", am ? am.quantity : 0);
		script.erth.store.set("__stemcityHotbarSlotCount", state.hotbarSlots);
	}

	if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
		try {
			EventBus.instance.send(STEMCITY_INV_REFRESH, { state: publicSnapshot() });
		} catch (_e) {}
	}
	reconcileActiveLoadoutEquipped();
}

function publicSnapshot() {
	return {
		content: state.content.slice(),
		hotbarContent: state.hotbarContent.slice(),
		activeSlotIndex: state.activeSlotIndex,
		hotbarSlots: state.hotbarSlots,
		ammoPistol: state.ammoByType.pistol ? state.ammoByType.pistol.quantity : 0,
		ownedWeaponTags: Object.keys(state.weaponRowsByTag),
	};
}

function ownsWeaponTag(tag) {
	return !!state.weaponRowsByTag[normalizeTag(tag)];
}

function getReserveForAmmoType(ammoTypeId) {
	if (ammoTypeId === "pistol" && state.ammoByType.pistol) return state.ammoByType.pistol.quantity;
	return 0;
}

function getPistolPrefab() {
	if (script.attributes && script.attributes.pistolWeaponPrefab) return script.attributes.pistolWeaponPrefab;
	const storePrefab =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityPistolWeaponPrefab")
			: null;
	if (storePrefab) return storePrefab;
	return null;
}

function findRowByInventoryItemId(invId) {
	const id = String(invId || "");
	if (!id) return null;
	for (let i = 0; i < state.content.length; i++) {
		const row = state.content[i];
		if (!row) continue;
		if (row.inventoryItemId != null && String(row.inventoryItemId) === id) return row;
		if (row._id != null && String(row._id) === id) return row;
	}
	return null;
}

function isWeaponContentRow(row) {
	if (!row) return false;
	if (row.itemType === "weapon") return true;
	const id = row.itemId != null ? String(row.itemId) : "";
	return id.indexOf("weapon:") === 0;
}

function isAmmoContentRow(row) {
	if (!row) return false;
	if (String(row.itemType || "").toLowerCase() === "ammo") return true;
	const id = row.itemId != null ? String(row.itemId) : "";
	return id.indexOf("ammo:") === 0;
}

function getHotbarVisuals() {
	const n = Math.max(1, state.hotbarSlots || 5);
	const out = [];
	const pref = getPistolPrefab();
	for (let i = 0; i < n; i++) {
		const hid = state.hotbarContent[i];
		if (!hid) {
			out.push(null);
			continue;
		}
		const hidStr = String(hid);
		const row = findRowByInventoryItemId(hidStr);
		if (!row) {
			out.push(null);
			continue;
		}
		const itemId = row.itemId != null ? String(row.itemId) : "";
		if (itemId === WEAPON_ITEM_PISTOL && isWeaponContentRow(row)) {
			out.push({
				kind: "weapon",
				itemId: itemId,
				prefab: pref,
				tag: STEMCITY_WEAPON_TAG_PISTOL,
				inventoryItemId: hidStr,
			});
		} else {
			out.push({ kind: "other", itemId: itemId, inventoryItemId: hidStr });
		}
	}
	return out;
}

/**
 * If the HUD-active loadout slot no longer has a valid weapon, force unequip (e.g. weapon removed from inventory).
 */
function reconcileActiveLoadoutEquipped() {
	let slot1 = 1;
	const hudSlot =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityHudActiveHotbarSlot")
			: null;
	if (hudSlot != null) {
		slot1 = Math.max(1, Math.floor(Number(hudSlot)) || 1);
	} else if (state.activeSlotIndex != null && state.activeSlotIndex >= 0) {
		slot1 = state.activeSlotIndex + 1;
	}
	const visuals = getHotbarVisuals();
	const n = visuals.length;
	if (n === 0) return;
	slot1 = Math.min(Math.max(1, slot1), n);
	const idx = slot1 - 1;
	const v = visuals[idx];
	let ok = false;
	if (v && v.kind === "weapon" && v.prefab && v.inventoryItemId) {
		const row = findRowByInventoryItemId(v.inventoryItemId);
		ok = !!(row && isWeaponContentRow(row));
	}
	if (ok && v) {
		if (script && script.erth && script.erth.store && script.erth.store.set) {
			script.erth.store.set("__stemcityEquippedWeaponInvId", v.inventoryItemId);
		}
	} else {
		if (script && script.erth && script.erth.store && script.erth.store.set) {
			script.erth.store.set("__stemcityEquippedWeaponInvId", null);
		}
		if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
			try {
				EventBus.instance.send("stemcity:unequipWeapon");
			} catch (_e) {}
		}
	}
}

function ensureHotbarThenRefresh(cb) {
	const slots = Math.max(1, Math.min(10, Number(script.attributes && script.attributes.hotbarSlotCount) || 5));
	state.hotbarSlots = slots;
	sendInventory(
		"api:inventoryModule:updateConfig",
		{
			hotbar: { enabled: true, slots: slots, autoFill: false },
		},
		function (resp) {
			pullInventory(cb);
		},
	);
}

function pullInventory(cb) {
	sendInventory("api:inventoryModule:get", {}, function (resp) {
		if (resp && resp.success && resp.data) applyInventoryPayload(resp.data);
		if (cb) cb(resp);
	});
}

// -----------------------------------------------------------------------------
// Vehicle inventory API (shared with inventory UI)
// -----------------------------------------------------------------------------
function vehicleItemIdFromVehicleId(vehicleId) {
	return "vehicle:" + String(vehicleId || "").trim();
}

function getInventory(cb) {
	pullInventory(cb);
}

function addVehicleForFree(vehicleId, cb) {
	const itemId = vehicleItemIdFromVehicleId(vehicleId);
	sendInventory(
		"api:inventoryModule:addItems",
		{
			items: [
				{
					itemId: itemId,
					itemType: "vehicle",
					quantity: 1,
					metadata: { source: "stemcity-free-shop", vehicleId: String(vehicleId || "") },
				},
			],
		},
		function (resp) {
			if (resp && resp.success && resp.data) applyInventoryPayload(resp.data);
			if (cb) cb(resp);
		},
	);
}

function removeInventoryItemById(inventoryItemId, cb) {
	const invId = inventoryItemId != null ? String(inventoryItemId) : "";
	if (!invId) {
		if (cb) cb({ success: false, message: "inventoryItemId is required" });
		return;
	}
	sendInventory("api:inventoryModule:removeItems", { inventoryItemIds: [invId] }, function (resp) {
		if (resp && resp.success && resp.data) applyInventoryPayload(resp.data);
		if (cb) cb(resp);
	});
}

// -----------------------------------------------------------------------------
// Weapon inventory API (pickup / ammo consume / id lookups)
// -----------------------------------------------------------------------------
function grantWeaponPickup(weaponTag, cb) {
	const tag = normalizeTag(weaponTag) || STEMCITY_WEAPON_TAG_PISTOL;
	if (ownsWeaponTag(tag)) {
		if (cb) cb(true);
		return;
	}
	sendInventory(
		"api:inventoryModule:addItems",
		{
			items: [
				{
					itemId: WEAPON_ITEM_PISTOL,
					itemType: "weapon",
					quantity: 1,
					metadata: { stemcityWeaponTag: tag, source: "stemcity-pickup" },
				},
			],
		},
		function (resp) {
			if (resp && resp.success) {
				pullInventory(function () {
					if (cb) cb(true);
				});
			} else {
				if (cb) cb(false);
			}
		},
	);
}

function consumeAmmoReload(ammoTypeId, amount, cb) {
	const t = String(ammoTypeId || "");
	const amt = Math.max(0, Math.floor(Number(amount) || 0));
	if (!t || amt <= 0) {
		if (cb) cb(0);
		return;
	}
	const entry = t === "pistol" ? state.ammoByType.pistol : null;
	if (!entry || !entry.inventoryItemId) {
		if (cb) cb(0);
		return;
	}
	const have = entry.quantity;
	const take = Math.min(amt, have);
	if (take <= 0) {
		if (cb) cb(0);
		return;
	}
	const remainder = Math.max(0, have - take);
	const itemId = t === "pistol" ? AMMO_ITEM_PISTOL : "ammo:" + t;

	// Deterministic backend sync:
	// 1) remove current ammo stack row
	// 2) re-add remainder stack
	// Guarantees reserve changes exactly by `take`.
	sendInventory("api:inventoryModule:removeItems", { inventoryItemIds: [entry.inventoryItemId] }, function (rmResp) {
		if (!rmResp || !rmResp.success) {
			pullInventory(function () {
				if (cb) cb(0);
			});
			return;
		}

		if (remainder <= 0) {
			pullInventory(function () {
				if (cb) cb(take);
			});
			return;
		}

		sendInventory(
			"api:inventoryModule:addItems",
			{
				items: [
					{
						itemId: itemId,
						itemType: "ammo",
						quantity: remainder,
						metadata: { ammoType: t, source: "stemcity-reload-sync" },
					},
				],
			},
			function (addResp) {
				pullInventory(function () {
					if (cb) cb(addResp && addResp.success ? take : 0);
				});
			},
		);
	});
}

function normalizeHotbarSlotUpdates(updates) {
	const list = Array.isArray(updates) ? updates : [];
	return list.map(function (u) {
		if (!u) return u;
		const si = Math.floor(Number(u.slotIndex));
		const slotIndex = Number.isFinite(si) ? si : 0;
		if (u.inventoryItemId == null || u.inventoryItemId === "") {
			return { slotIndex: slotIndex, inventoryItemId: null };
		}
		const row = findRowByInventoryItemId(u.inventoryItemId);
		if (row && row.inventoryItemId != null) {
			return { slotIndex: slotIndex, inventoryItemId: String(row.inventoryItemId) };
		}
		console.error("[StemcityInventory] hotbar slot: could not map id to inventoryItemId in local snapshot", u.inventoryItemId);
		return { slotIndex: slotIndex, inventoryItemId: String(u.inventoryItemId) };
	});
}

function isHotbarDisabledResp(resp) {
	return !!(resp && resp.success === false && resp.code === "INVENTORY_MODULE_HOTBAR_NOT_ENABLED");
}

// -----------------------------------------------------------------------------
// Hotbar API (single source of truth for loadout/hud)
// -----------------------------------------------------------------------------
function updateHotbarSlots(updates, cb) {
	const list = Array.isArray(updates) ? updates : [];
	const slotsPayload = normalizeHotbarSlotUpdates(list);
	for (let i = 0; i < slotsPayload.length; i++) {
		const u = slotsPayload[i];
		if (!u || u.inventoryItemId == null || u.inventoryItemId === "") continue;
		const row = findRowByInventoryItemId(u.inventoryItemId);
		if (row && isAmmoContentRow(row)) {
			console.error("[StemcityInventory] updateHotbarSlots rejected: ammo cannot go on loadout", u);
			if (cb) cb({ success: false, message: "Ammo cannot be assigned to the loadout." });
			return;
		}
	}
	function tryUpdate(afterEnsure) {
		sendInventory("api:inventoryModule:updateHotbar", { slots: slotsPayload }, function (resp) {
			if (resp && resp.success && resp.data) {
				applyInventoryPayload(resp.data);
				if (cb) cb(resp);
				return;
			}
			if (!afterEnsure && isHotbarDisabledResp(resp)) {
				ensureHotbarThenRefresh(function () {
					tryUpdate(true);
				});
				return;
			}
			console.error("[StemcityInventory] updateHotbar failed", {
				updates: slotsPayload,
				resp: resp,
				code: resp && resp.code,
				message: resp && resp.message,
			});
			if (cb) cb(resp);
		});
	}
	tryUpdate(false);
}

function activateHotbarSlot(slotIndexZeroBased, cb) {
	function tryActivate(afterEnsure) {
		sendInventory("api:inventoryModule:activateSlot", { slotIndex: slotIndexZeroBased }, function (resp) {
			if (resp && resp.success && resp.data) {
				applyInventoryPayload(resp.data);
				if (cb) cb(resp);
				return;
			}
			if (!afterEnsure && isHotbarDisabledResp(resp)) {
				ensureHotbarThenRefresh(function () {
					tryActivate(true);
				});
				return;
			}
			if (cb) cb(resp);
		});
	}
	tryActivate(false);
}

function getWeaponInventoryItemId(tag) {
	const row = state.weaponRowsByTag[normalizeTag(tag)];
	return row && row.inventoryItemId ? row.inventoryItemId : null;
}

function getAmmoInventoryItemId(ammoTypeId) {
	const row = state.ammoByType[String(ammoTypeId || "")];
	return row && row.inventoryItemId ? row.inventoryItemId : null;
}

const StemcityInventory = {
	applyInventoryPayload: applyInventoryPayload,
	pullInventory: pullInventory,
	ensureHotbarThenRefresh: ensureHotbarThenRefresh,
	ownsWeaponTag: ownsWeaponTag,
	grantWeaponPickup: grantWeaponPickup,
	consumeAmmoReload: consumeAmmoReload,
	getReserveForAmmoType: getReserveForAmmoType,
	getHotbarVisuals: getHotbarVisuals,
	updateHotbarSlots: updateHotbarSlots,
	activateHotbarSlot: activateHotbarSlot,
	getWeaponInventoryItemId: getWeaponInventoryItemId,
	getAmmoInventoryItemId: getAmmoInventoryItemId,
	getInventory: getInventory,
	addVehicleForFree: addVehicleForFree,
	removeInventoryItemById: removeInventoryItemById,
	snapshot: publicSnapshot,
	WEAPON_TAG_PISTOL: STEMCITY_WEAPON_TAG_PISTOL,
	WEAPON_ITEM_PISTOL: WEAPON_ITEM_PISTOL,
	AMMO_ITEM_PISTOL: AMMO_ITEM_PISTOL,
};

if (script && script.erth && script.erth.store && script.erth.store.set) {
	script.erth.store.set("StemcityInventory", StemcityInventory);
}

script.init = function (game) {
	gameManager = game;
};

script.onStart = function () {
	ensureHotbarThenRefresh();
};

script.dispose = function () {
	gameManager = null;
};
