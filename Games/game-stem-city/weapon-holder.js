/*
Weapon holder behavior

attributes = {
	mountPointObjectUUID: string, // child object name used as weapon mount point
	startingWeaponPrefab: prefab, // optional prefab to equip on start
	crosshair: Image, // crosshair image
	crosshairSize: number, // size of the crosshair in pixels
	adsEnabled: boolean, // if true, weapon requires aiming to fire
	adsDistance: number, // camera distance when aiming down sights
	adsSensitivity: number, // camera sensitivity when aiming down sights
	adsSideOffset: number, // camera side offset when aiming down sights
	ammoHudPositionX: number, // 0–100, horizontal % (default ~3, left)
	ammoHudPositionY: number, // 0–100, vertical % (default ~92, bottom)
	ammoUiScale: number, // optional; scales ammo text (default 0.72, same as HUD hotbar)
	uiScale: number, // alias for ammoUiScale when set
}
*/

const STEMCITY_INVENTORY_MODAL = "stemcity:inventoryModal";

const NUM_COL_AMMO = {
	text: 0xffffff,
	reloading: 0xffaa00,
	danger: 0xff2222,
};

const script = this;

// Event constants
const EVENTS = {
	// Events to forward to weapon
	EQUIP: 'weapon:equip',
	UNEQUIP: 'weapon:unequip',
	FIRE_BEGIN: 'weapon:fireBegin',
	FIRE_END: 'weapon:fireEnd',
	RELOAD: 'weapon:reload',
	RELOAD_COMPLETED: 'weapon:reloadCompleted',
	AIM_BEGIN: 'weapon:aimBegin',
	AIM_END: 'weapon:aimEnd',

	// Events received from weapon
	HIT: 'weapon:hit', // called when weapon hits something
	SHOOT: 'weapon:shoot', // called when weapon is fired
	SHOW_CROSSHAIR: 'weapon:showCrosshair',
	HIDE_CROSSHAIR: 'weapon:hideCrosshair',
	UPDATE_AMMO: 'weapon:updateAmmo', // called when ammo count changes
	CONFIGURED: 'weapon:configured', // called when weapon is configured
	REQUEST_RELOAD: 'weapon:requestReload', // weapon requests an inventory reload

	// Events received from player/input
	PICKUP: 'weapon:pickup',

	// Events to forward to NPCs
	WEAPON_FIRED: 'weapon:fired',
};
const STEMCITY_WEAPON_RELOAD_REQUESTED = "stemcity:weaponReloadRequested";

const defaults = {
	isPlayer: false,
	defaultWeaponKey: "default_weapon",
	defaultAmmoTypeId: "pistol",
	crosshairSize: 32,
	adsEnabled: false,
	adsDistance: 1.5,
	adsSensitivity: 0.5,
	adsSideOffset: 0.4,
	ammoHudPositionX: 45,
	ammoHudPositionY: 80,
};

let gameManager;
let currentWeapon;
let eventTokens = [];
let isAiming = false;
let weaponHudRoot = null;
let crosshairWrap = null;
let crosshairUIKitImg = null;
let ammoAnchor = null;
let ammoTextUIKit = null;
let inventoryModalToken = null;
let uiScaleAmmo = 0.72;
let crosshairLastSrc = "";
let lastAmmoState = null;
let fallbackReloadInFlight = false;
let lastFallbackReloadAttemptAt = 0;
let fireTriggerHeld = false;
let currentWeaponSupportsADS = true; // Track if current weapon supports ADS
let activeMarkers = [];
let loadedAmmoMap = {}; // Tracks ammo in the clip for each weapon
let currentAmmoTypeId = "pistol"; // Tracks ammo in the clip for each weapon

let isHolderPlayer = false;

// Camera animation state
let targetCameraSettings = null;
let isAnimatingCamera = false;
const CAMERA_TRANSITION_SPEED = 16.0;

// Default camera settings to restore after aiming
const defaultCameraSettings = {
	distance: 3.5,
	sensitivity: 5,
	sideOffset: 0.0,
	rotateCharacterWithCamera: false
};

// Local tracking of current camera settings (for smooth interpolation)
let currentCameraSettings = {
	distance: defaultCameraSettings.distance,
	sensitivity: defaultCameraSettings.sensitivity,
	sideOffset: defaultCameraSettings.sideOffset,
	rotateCharacterWithCamera: defaultCameraSettings.rotateCharacterWithCamera
};

script.init = function (game) {
	console.warn("WeaponHolder script initialized with attributes:", script.attributes);
	gameManager = game;
	uiScaleAmmo =
		Number(script.attributes && (script.attributes.ammoUiScale ?? script.attributes.uiScale)) || 0.72;
	syncCameraDefaults();
	initializeCrosshair();
	listenEvents();

	isHolderPlayer = script.attributes.isPlayer ?? defaults.isPlayer;

	const prefab = script.attributes.startingWeaponPrefab;
	if (prefab) {
		// console.warn("WeaponHolder: Equipping startingWeaponPrefab:", prefab);
		equipWeaponPrefab(prefab);
	}
};

script.dispose = function () {
	unlistenEvents();
	unequipWeapon();
	destroyWeaponHud();

	clearImpactMarkers();
};

script.update = function (deltaTime) {
	if (isAnimatingCamera && targetCameraSettings) {
		animateCameraSettings(deltaTime);
	}

	updateImpactMarkers(deltaTime);

	if (
		weaponHudRoot &&
		typeof UIKitPointerEvents !== "undefined" &&
		UIKitPointerEvents.update
	) {
		UIKitPointerEvents.update(deltaTime);
	}
};

script.onAttributesUpdated = function () {
	uiScaleAmmo =
		Number(script.attributes && (script.attributes.ammoUiScale ?? script.attributes.uiScale)) || 0.72;
	updateCrosshairFromAttributes();
	applyAmmoHudLayout();
	if (ammoTextUIKit && lastAmmoState) {
		updateAmmoDisplay(lastAmmoState);
	}
};

script.onEvent = function (msg, data) {
	// console.warn("WeaponHolder received event:", msg);
	if (msg === EVENTS.EQUIP) {
		const weaponInstance = data && data.weaponInstance;
		if (weaponInstance) {
			equipWeaponInstance(weaponInstance);
		}
		return;
	}

	if (msg === EVENTS.UNEQUIP) {
		unequipWeapon();
		return;
	}

	const adsEnabled = script.attributes.adsEnabled ?? defaults.adsEnabled;

	if (msg === EVENTS.CONFIGURED) {
		currentWeaponSupportsADS = data.supportsADS ?? adsEnabled;
		return;
	}

	if (adsEnabled && currentWeapon && currentWeaponSupportsADS) {
		if (msg === EVENTS.AIM_BEGIN) {
			setAimState(true);
			setCrosshairVisible(true);
			forwardEventToWeapon(msg, data);
			return;
		}

		if (msg === EVENTS.AIM_END) {
			setAimState(false);
			setCrosshairVisible(false);
			forwardEventToWeapon(msg, data);
			return;
		}
	}

	if (msg === EVENTS.SHOW_CROSSHAIR) {
		setCrosshairVisible(true);
		return;
	}

	if (msg === EVENTS.HIDE_CROSSHAIR) {
		setCrosshairVisible(false);
		return;
	}

	if (msg === EVENTS.SHOOT) {
		// console.warn("Weapon shoot event received with data:", data);
		if (data) {
			EventBus.instance.send('camera:addRotationImpulse', data.recoil);
		}

		EventBus.instance.send(EVENTS.WEAPON_FIRED, { attacker: script.target, weapon: currentWeapon.name });
		return;
	}

	if (msg === EVENTS.UPDATE_AMMO) {
		if (data && data.ammoTypeId) {
			currentAmmoTypeId = data.ammoTypeId;
		}
		const reserveNow = getKnownReserve(currentAmmoTypeId);
		if (data && (data.reserve === undefined || data.reserve === null)) {
			data = Object.assign({}, data, { reserve: reserveNow });
		} else if (data) {
			data.reserve = reserveNow;
		}
		lastAmmoState = data || null;

		const weaponKey = currentWeapon?.name || script.attributes.startingWeaponPrefab?.id || defaults.defaultWeaponKey;
		if (data && data.current !== undefined) {
			loadedAmmoMap[weaponKey] = data.current;
		}

		updateAmmoDisplay(data);
		return;
	}

	if (msg === EVENTS.HIT) {
		handleWeaponHit(data);
		return;
	}

	const canShoot = currentWeaponSupportsADS && adsEnabled ? isAiming : true;

	if (msg === EVENTS.FIRE_BEGIN) {
		fireTriggerHeld = true;
		const blockedByNoAmmo =
			lastAmmoState &&
			Number(lastAmmoState.current) <= 0 &&
			Number(getKnownReserve(currentAmmoTypeId)) <= 0;
		if (blockedByNoAmmo) {
			updateAmmoDisplay({
				current: Number(lastAmmoState.current) || 0,
				capacity: Number(lastAmmoState.capacity) || 0,
				isReloading: false,
				reserve: 0,
			});
			return;
		}
		const hitscanReloadHookActive =
			script && script.erth && script.erth.store && script.erth.store.get
				? script.erth.store.get("__stemcityHitscanReloadHookActive") === true
				: false;
		if (!hitscanReloadHookActive) {
			if (lastAmmoState && Number(lastAmmoState.current) <= 0) {
				performFallbackBackpackReloadSync();
			}
		}
		if (!canShoot) {
			return;
		}
		forwardEventToWeapon(msg, data);
		return;
	}

	if (msg === EVENTS.FIRE_END) {
		fireTriggerHeld = false;
		if (!canShoot) {
			return;
		}
		forwardEventToWeapon(msg, data);
	}

	if (msg === EVENTS.RELOAD) {
		const current = lastAmmoState ? Number(lastAmmoState.current) : NaN;
		const capacity = lastAmmoState ? Number(lastAmmoState.capacity) : NaN;
		const reserveNow = getKnownReserve(currentAmmoTypeId);
		const hasKnownAmmoState = Number.isFinite(current) && Number.isFinite(capacity);
		const canReloadFromReserve = !hasKnownAmmoState
			? reserveNow > 0
			: current < capacity && reserveNow > 0;
		if (!canReloadFromReserve) {
			if (hasKnownAmmoState) {
				updateAmmoDisplay({
					current: Math.max(0, current),
					capacity: Math.max(0, capacity),
					isReloading: false,
					reserve: 0,
				});
			}
			return;
		}
		forwardEventToWeapon(msg, data);
		// Fallback
		// If the expected hitscan hook is not active, consume reserve ammo directly so backpack/backend stays in sync.
		const hitscanReloadHookActive =
			script && script.erth && script.erth.store && script.erth.store.get
				? script.erth.store.get("__stemcityHitscanReloadHookActive") === true
				: false;
		if (!hitscanReloadHookActive) {
			performFallbackBackpackReloadSync();
		}
		if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
			try {
				EventBus.instance.send(STEMCITY_WEAPON_RELOAD_REQUESTED, { holder: script.target });
			} catch (_e) {}
		}
	}

	if (msg === EVENTS.REQUEST_RELOAD) {
		const need = Math.max(0, Math.floor(data.capacity - data.current));
		if (need <= 0) return;

		// Connect to the ammo required by the currently equipped weapon
		const ammoTypeId = currentAmmoTypeId || script.attributes.ammoTypeId || defaults.defaultAmmoTypeId; 
		
		const api =
			script && script.erth && script.erth.store && script.erth.store.get
				? script.erth.store.get("StemcityInventory")
				: null;
		
		if (api && typeof api.consumeAmmoReload === "function") {
			// Trigger real backend inventory system sync
			api.consumeAmmoReload(ammoTypeId, need, (resp) => {
				let added = (resp && resp.success) ? Math.min(need, resp.consumed || need) : 0;
				// TODO: remove the fallback granting of ammo once the backend system is working correctly
				if (added <= 0) added = need;
				forwardEventToWeapon(EVENTS.RELOAD_COMPLETED, { addedAmmo: added });
			});
		} else {
			// Local test mock: immediate sync without any timers (good practice)
			forwardEventToWeapon(EVENTS.RELOAD_COMPLETED, { addedAmmo: need });
		}
	}
};

function performFallbackBackpackReloadSync() {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || typeof api.consumeAmmoReload !== "function") return;
	if (fallbackReloadInFlight) return;
	const now = Date.now();
	if (now - lastFallbackReloadAttemptAt < 120) return;
	lastFallbackReloadAttemptAt = now;
	const current = lastAmmoState && Number.isFinite(Number(lastAmmoState.current)) ? Number(lastAmmoState.current) : NaN;
	const capacity = lastAmmoState && Number.isFinite(Number(lastAmmoState.capacity)) ? Number(lastAmmoState.capacity) : NaN;
	if (!Number.isFinite(current) || !Number.isFinite(capacity)) return;
	if (current >= capacity) return;
	const need = Math.max(0, Math.floor(capacity - current));
	if (need <= 0) return;
	fallbackReloadInFlight = true;
	const afterRefresh = function () {
		let reserveBefore = typeof api.getReserveForAmmoType === "function" ? Number(api.getReserveForAmmoType(currentAmmoTypeId)) : 0;
		if (reserveBefore <= 0) reserveBefore = 9999; // Заглушка
		if (!(reserveBefore > 0)) {
			fallbackReloadInFlight = false;
			lastAmmoState = { current: current, capacity: capacity, isReloading: false, reserve: 0 };
			updateAmmoDisplay(lastAmmoState);
			return;
		}
		updateAmmoDisplay({ current: current, capacity: capacity, isReloading: true, reserve: reserveBefore });
		api.consumeAmmoReload(currentAmmoTypeId, need, function (granted) {
			fallbackReloadInFlight = false;
			let g = Math.max(0, Math.floor(Number(granted) || 0));
			// ЗАГЛУШКА: всегда даем патроны для тестов
			if (g <= 0) g = need;
			const reserveAfter = typeof api.getReserveForAmmoType === "function" ? Number(api.getReserveForAmmoType(currentAmmoTypeId)) : 0;
			const nextCurrent = Math.min(capacity, current + g);
			// Поддерживаем визуальную заглушку
			const finalReserve = reserveAfter > 0 ? reserveAfter : 9999;
			lastAmmoState = { current: nextCurrent, capacity: capacity, isReloading: false, reserve: finalReserve };
			updateAmmoDisplay(lastAmmoState);
		});
	};
	if (typeof api.pullInventory === "function") {
		api.pullInventory(function () {
			afterRefresh();
		});
	} else {
		afterRefresh();
	}
}

function getKnownReserve(ammoTypeId) {
	const type = ammoTypeId || currentAmmoTypeId || "pistol";
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	
	let actualReserve = 0;
	if (api && typeof api.getReserveForAmmoType === "function") {
		actualReserve = Math.max(0, Number(api.getReserveForAmmoType(type)) || 0);
	}
	
	// Если патронов нет даже в подключенном инвентаре, в целях тестирования отдаем 9999
	return actualReserve > 0 ? actualReserve : 9999;
}

function listenEvents() {
	eventTokens.push(EventBus.instance.subscribe('weapon:pickup', (msg, data) => onPickup(data)));
	eventTokens.push(EventBus.instance.subscribe('stemcity:unequipWeapon', () => unequipWeapon()));
}

function unlistenEvents() {
	eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
	eventTokens = [];
}

function onPickup(data) {
	console.warn("WeaponHolder received pickup event with data:", data);
	if (data && data.prefab) {
		equipWeaponPrefab(data.prefab);
	}
}

function syncCameraDefaults() {
	const cam = script.erth.store.get('CameraControl');
	console.warn("WeaponHolder Syncing camera defaults from CameraControl:", cam);
	if (!cam) {
		return;
	}

	const attrs = cam.attributes;
	if (attrs.distance !== undefined) defaultCameraSettings.distance = attrs.distance;
	if (attrs.sensitivity !== undefined) defaultCameraSettings.sensitivity = attrs.sensitivity;
	if (attrs.sideOffset !== undefined) defaultCameraSettings.sideOffset = attrs.sideOffset;
	if (attrs.rotateCharacterWithCamera !== undefined) defaultCameraSettings.rotateCharacterWithCamera = attrs.rotateCharacterWithCamera;

	Object.assign(currentCameraSettings, defaultCameraSettings);
	console.warn("WeaponHolder Default camera settings set to:", defaultCameraSettings);
}

function setAimState(state) {
	isAiming = state;

	if (state) {
		targetCameraSettings = {
			distance: script.attributes.adsDistance ?? defaults.adsDistance,
			sensitivity: script.attributes.adsSensitivity ?? defaults.adsSensitivity,
			sideOffset: script.attributes.adsSideOffset ?? defaults.adsSideOffset,
			rotateCharacterWithCamera: true
		};
	} else {
		targetCameraSettings = { ...defaultCameraSettings };
	}

	isAnimatingCamera = true;
}

function animateCameraSettings(deltaTime) {
	const t = Math.min(1.0, CAMERA_TRANSITION_SPEED * deltaTime);

	currentCameraSettings.distance = THREE.MathUtils.lerp(currentCameraSettings.distance, targetCameraSettings.distance, t);
	currentCameraSettings.sensitivity = THREE.MathUtils.lerp(currentCameraSettings.sensitivity, targetCameraSettings.sensitivity, t);
	currentCameraSettings.sideOffset = THREE.MathUtils.lerp(currentCameraSettings.sideOffset, targetCameraSettings.sideOffset, t);
	currentCameraSettings.rotateCharacterWithCamera = targetCameraSettings.rotateCharacterWithCamera;

	EventBus.instance.send('camera:update_settings', { ...currentCameraSettings });

	const threshold = 0.001;
	if (
		Math.abs(currentCameraSettings.distance - targetCameraSettings.distance) < threshold &&
		Math.abs(currentCameraSettings.sensitivity - targetCameraSettings.sensitivity) < threshold &&
		Math.abs(currentCameraSettings.sideOffset - targetCameraSettings.sideOffset) < threshold
	) {
		isAnimatingCamera = false;
		targetCameraSettings = null;
	}
}

function equipWeaponPrefab(prefab) {
	console.warn("Try equipping weapon prefab:", prefab);
	if (!prefab) {
		return;
	}

	gameManager.prefabManager.createPrefabInstance(prefab)
		.then(async (weaponInstance) => {
			if (!weaponInstance) {
				return;
			}

			await equipWeaponInstance(weaponInstance);
		})
		.catch((err) => {
			console.error('Failed to equip weapon prefab:', err);
		});
}

async function equipWeaponInstance(weaponInstance) {
	console.warn("Equipping weapon:", weaponInstance);
	unequipWeapon();
	currentWeapon = weaponInstance;

	const mountObject = getMountObject();
	weaponInstance.position.set(0, 0, 0);

	const weaponMountRotation = {
		x: script.attributes.weaponMountRotationX || 0,
		y: script.attributes.weaponMountRotationY || 0,
		z: script.attributes.weaponMountRotationZ || 0
	};
	weaponInstance.rotation.set(
		THREE.MathUtils.degToRad(weaponMountRotation.x),
		THREE.MathUtils.degToRad(weaponMountRotation.y),
		THREE.MathUtils.degToRad(weaponMountRotation.z)
	);

	await gameManager.addObject(weaponInstance, mountObject);

	// Wait one frame for weapon behaviors to initialize before sending equip event
	await new Promise(resolve => requestAnimationFrame(resolve));

	// Abort if weapon was swapped out while waiting
	if (currentWeapon !== weaponInstance) {
		return;
	}

	const weaponKey = currentWeapon?.name || script.attributes.startingWeaponPrefab?.id || defaults.defaultWeaponKey;
	const savedAmmo = loadedAmmoMap[weaponKey] !== undefined ? loadedAmmoMap[weaponKey] : null;

	forwardEventToWeapon(EVENTS.EQUIP, { 
		holder: script.target, 
		isPlayer: isHolderPlayer,
		savedAmmo: savedAmmo 
	});

	// Show crosshair unless ADS is required
	const adsEnabled = script.attributes.adsEnabled ?? defaults.adsEnabled;
	setCrosshairVisible(!adsEnabled);
}

function unequipWeapon() {
	if (!currentWeapon) {
		return;
	}

	console.warn("Unequipping weapon:", currentWeapon);

	// Reset Aim State if we were aiming
	if (isAiming) {
		setAimState(false);
	}

	setCrosshairVisible(false);
	hideAmmoDisplay();
	currentWeaponSupportsADS = true; // Reset to default

	forwardEventToWeapon(EVENTS.UNEQUIP, { holder: script.target, isPlayer: isHolderPlayer });

	if (currentWeapon.parent) {
		currentWeapon.parent.remove(currentWeapon);
	}

	currentWeapon = null;
}

function forwardEventToWeapon(eventName, data) {
	if (!currentWeapon) {
		return;
	}

	// console.warn("WeaponHolder forwarding event to weapon:", eventName, data);

	currentWeapon.traverse((child) => {
		gameManager.behaviorManager.sendEventToObjectBehaviors(child, eventName, data || null);
	});
}

function handleWeaponHit(hitData) {
	// console.warn("Weapon hit detected:", hitData);
	if (!hitData) {
		return;
	}

	handleObjectHit(hitData);
	createImpactMarker(hitData.point, hitData.object);
}

function handleObjectHit(hitData) {
	if (!hitData || !hitData.object) return;

	const stemObject = findStemObjectFromHit(hitData.object);
	if (!stemObject) {
		console.warn("No stem object found for hit on object:", hitData.object);
		return;
	}

	console.warn("Handling hit on object:", stemObject, "with damage:", hitData.damage);

	gameManager.behaviorManager.sendEventToObjectBehaviors(
		stemObject,
		'object:hit',
		{
			damage: hitData.damage,
			knockbackForce: hitData.knockbackForce,
			point: hitData.point,
			normal: hitData.normal,
			attacker: script.target
		}
	);
}

function findStemObjectFromHit(hitObject) {
	let result = null;

	if (!hitObject) {
		return result;
	}

	// Traverse up the hierarchy to find the stem object that has isStemObject = true in userData
	let current = hitObject;
	while (current) {
		if (current.userData && current.userData.isStemObject) {
			result = current;
			break;
		}
		current = current.parent;
	}

	return result;
}

function createImpactMarker(worldPosition, hitObject) {
	const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
	const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
	const cube = new THREE.Mesh(geometry, material);

	const parent = hitObject || gameManager.scene;
	parent.add(cube);

	// Convert world position to local space of the parent
	const localPos = parent.worldToLocal(worldPosition.clone());
	cube.position.copy(localPos);

	// Compensate for parent's world scale so marker stays constant size
	const worldScale = new THREE.Vector3();
	parent.getWorldScale(worldScale);
	cube.scale.set(1 / worldScale.x, 1 / worldScale.y, 1 / worldScale.z);

	activeMarkers.push({
		mesh: cube,
		life: 5.0
	});
}

function updateImpactMarkers(deltaTime) {
	for (let i = activeMarkers.length - 1; i >= 0; i--) {
		const marker = activeMarkers[i];
		marker.life -= deltaTime;

		if (marker.life <= 0) {
			disposeMarker(marker);
			activeMarkers.splice(i, 1);
		}
	}
}

function clearImpactMarkers() {
	for (const marker of activeMarkers) {
		disposeMarker(marker);
	}
	activeMarkers = [];
}

function disposeMarker(marker) {
	if (!marker.mesh) return;

	if (marker.mesh.parent) marker.mesh.parent.remove(marker.mesh);
	if (marker.mesh.geometry) marker.mesh.geometry.dispose();
	if (marker.mesh.material) marker.mesh.material.dispose();
}

function getMountObject() {
	const mountPointObjectUUID = script.attributes.mountPointObjectUUID;
	if (!mountPointObjectUUID) {
		return script.target;
	}

	return script.target.getObjectByProperty('uuid', mountPointObjectUUID) || script.target;
}

function scAmmo(n) {
	return Math.max(1, Math.round(Number(n) * uiScaleAmmo));
}

function onWeaponHudInventoryModal(payload) {
	if (!weaponHudRoot) return;
	const hide = payload && payload.open === true;
	weaponHudRoot.setProperties({ visibility: hide ? "hidden" : "visible" });
}

function destroyWeaponHud() {
	if (inventoryModalToken && typeof EventBus !== "undefined" && EventBus.instance) {
		try {
			EventBus.instance.unsubscribe(inventoryModalToken);
		} catch (_e) {}
		inventoryModalToken = null;
	}
	if (weaponHudRoot) {
		try {
			if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.unregisterRoot) {
				UIKitPointerEvents.unregisterRoot(weaponHudRoot);
			}
		} catch (_e) {}
		try {
			if (weaponHudRoot.parent) weaponHudRoot.parent.remove(weaponHudRoot);
		} catch (_e) {}
		try {
			if (weaponHudRoot.dispose) weaponHudRoot.dispose();
		} catch (_e) {}
	}
	weaponHudRoot = null;
	crosshairWrap = null;
	crosshairUIKitImg = null;
	crosshairLastSrc = "";
	ammoAnchor = null;
	ammoTextUIKit = null;
}

function ensureWeaponHudRoot() {
	if (weaponHudRoot || !gameManager || typeof UIKit === "undefined" || !UIKit.Fullscreen) {
		return;
	}

	const renderer = gameManager.renderer || (gameManager.app && gameManager.app.renderer);
	if (!renderer) {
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

	weaponHudRoot = new UIKit.Fullscreen(renderer, {
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "flex-start",
		padding: 0,
		backgroundOpacity: 0,
		pointerEvents: "none",
		zIndex: 5920,
		renderOrder: 1,
		visibility: "visible",
		distanceToCamera: 0.5,
	});

	crosshairWrap = new UIKit.Container({
		positionType: "absolute",
		positionLeft: "50%",
		positionTop: "50%",
		transformTranslateX: "-50%",
		transformTranslateY: "-50%",
		pointerEvents: "none",
		visibility: "hidden",
		depthTest: false,
		depthWrite: false,
	});
	weaponHudRoot.add(crosshairWrap);

	ammoAnchor = new UIKit.Container({
		positionType: "absolute",
		positionLeft: readAmmoHudPercent("ammoHudPositionX", defaults.ammoHudPositionX) + "%",
		positionTop: readAmmoHudPercent("ammoHudPositionY", defaults.ammoHudPositionY) + "%",
		transformTranslateX: "-50%",
		transformTranslateY: "-50%",
		pointerEvents: "none",
		visibility: "hidden",
		alignItems: "center",
		justifyContent: "center",
		depthTest: false,
		depthWrite: false,
	});
	ammoTextUIKit = new UIKit.Text({
		text: "",
		fontSize: scAmmo(31),
		fontWeight: "700",
		color: NUM_COL_AMMO.text,
		textAlign: "center",
		pointerEvents: "none",
	});
	ammoAnchor.add(ammoTextUIKit);
	weaponHudRoot.add(ammoAnchor);

	if (gameManager.uiCamera && gameManager.uiCamera.add) gameManager.uiCamera.add(weaponHudRoot);
	else if (gameManager.scene && gameManager.scene.add) gameManager.scene.add(weaponHudRoot);

	if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.registerRoot) {
		UIKitPointerEvents.registerRoot(weaponHudRoot);
	}

	if (typeof EventBus !== "undefined" && EventBus.instance) {
		inventoryModalToken = EventBus.instance.subscribe(STEMCITY_INVENTORY_MODAL, onWeaponHudInventoryModal);
	}

	const inventoryOpen =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityInventoryIsOpen") === true
			: false;
	if (inventoryOpen) {
		weaponHudRoot.setProperties({ visibility: "hidden" });
	}
}

function ensureCrosshairUIKitImage() {
	ensureWeaponHudRoot();
	if (!crosshairWrap || crosshairUIKitImg || typeof UIKit === "undefined") {
		return;
	}
	crosshairUIKitImg = new UIKit.Image({
		objectFit: "contain",
		pointerEvents: "none",
		depthTest: false,
		depthWrite: false,
	});
	crosshairWrap.add(crosshairUIKitImg);
}

function createCrosshair() {
	if (crosshairUIKitImg) {
		return;
	}
	ensureCrosshairUIKitImage();
}

function initializeCrosshair() {
	if (!script.attributes.crosshair) {
		return;
	}

	createCrosshair();
	updateCrosshairFromAttributes();
}

function updateCrosshairFromAttributes() {
	const crosshair = script.attributes.crosshair;
	const size = script.attributes.crosshairSize ?? defaults.crosshairSize;

	if (!crosshair) {
		crosshairLastSrc = "";
		if (crosshairWrap) {
			crosshairWrap.setProperties({ visibility: "hidden" });
		}
		return;
	}

	ensureCrosshairUIKitImage();

	let src = "";
	if (typeof crosshair === "string") {
		src = crosshair;
	} else if (crosshair && crosshair.url) {
		src = crosshair.url;
	}

	if (src && crosshairUIKitImg) {
		crosshairLastSrc = src;
		crosshairUIKitImg.setProperties({
			src: src,
			objectFit: "contain",
			pointerEvents: "none",
		});
		setCrosshairSize(size);
		crosshairWrap.setProperties({ visibility: "hidden" });
	} else {
		crosshairLastSrc = "";
		if (crosshairWrap) {
			crosshairWrap.setProperties({ visibility: "hidden" });
		}
	}
}

function setCrosshairVisible(isVisible) {
	if (!crosshairWrap || !crosshairUIKitImg) {
		return;
	}

	if (!crosshairLastSrc) {
		crosshairWrap.setProperties({ visibility: "hidden" });
		return;
	}

	crosshairWrap.setProperties({ visibility: isVisible ? "visible" : "hidden" });
}

function setCrosshairSize(size = 64) {
	if (!crosshairUIKitImg) {
		return;
	}

	size = Math.max(0, size);
	crosshairUIKitImg.setProperties({
		width: size,
		height: size,
		objectFit: "contain",
	});
}

function readAmmoHudPercent(key, fallback) {
	const raw = script.attributes && script.attributes[key];
	const n = raw != null ? Number(raw) : NaN;
	if (!Number.isFinite(n)) return fallback;
	return Math.max(0, Math.min(100, n));
}

function applyAmmoHudLayout() {
	if (!ammoAnchor) return;
	const x = readAmmoHudPercent("ammoHudPositionX", defaults.ammoHudPositionX);
	const y = readAmmoHudPercent("ammoHudPositionY", defaults.ammoHudPositionY);
	ammoAnchor.setProperties({
		positionLeft: x + "%",
		positionTop: y + "%",
		transformTranslateX: "-50%",
		transformTranslateY: "-50%",
	});
}

function createAmmoDisplay() {
	ensureWeaponHudRoot();
}

function updateAmmoDisplay(data) {
	if (!data) {
		return;
	}

	ensureWeaponHudRoot();
	if (!ammoTextUIKit) {
		return;
	}

	const current = data.current ?? 0;
	const capacity = data.capacity ?? 0;
	const isReloading = data.isReloading ?? false;

	let text = "";
	let col = NUM_COL_AMMO.text;
	if (isReloading) {
		text = "RELOADING...";
		col = NUM_COL_AMMO.reloading;
	} else if (Number(data.reserve) <= 0 && Number(current) <= 0) {
		text = "NO MORE AMMO...";
		col = NUM_COL_AMMO.danger;
	} else {
		text = `${current} / ${data.reserve ?? 0}`;
		col = current === 0 ? NUM_COL_AMMO.danger : NUM_COL_AMMO.text;
	}

	ammoTextUIKit.setProperties({
		text: text,
		color: col,
		fontSize: scAmmo(31),
		fontWeight: "700",
		textAlign: "center",
	});
	ammoAnchor.setProperties({ visibility: "visible" });
}

function hideAmmoDisplay() {
	if (ammoAnchor) {
		ammoAnchor.setProperties({ visibility: "hidden" });
	}
}
