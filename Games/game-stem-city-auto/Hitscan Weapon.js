/* 
attributes = {
	// Stats
	isAutoFire: boolean, // true = automatic, false = semi-automatic
	damage: number,
	knockbackForce: number,
	fireRate: number, 
	ammoCapacity: number,
	reloadTime: number,
	maxRange: number, // maximum range for hitscan raycast
	
	// Recoil
	recoilPitch: number, // vertical recoil in degrees
	recoilYaw: number, // base horizontal recoil in degrees
	recoilYawVariance: number, // random spread ± degrees
	recoilRecovery: number // recovery speed multiplier
}
*/

const script = this;

// Event constants
const EVENTS = {
	// Received events from holder
	EQUIP: 'weapon:equip',
	UNEQUIP: 'weapon:unequip',
	FIRE_BEGIN: 'weapon:fireBegin',
	FIRE_END: 'weapon:fireEnd',
	RELOAD: 'weapon:reload',

	// Sent events to holder
	SHOOT: 'weapon:shoot',
	HIT: 'weapon:hit',
	UPDATE_AMMO: 'weapon:updateAmmo',
	CONFIGURED: 'weapon:configured'
};

const defaults = {
	isAutoFire: true,
	damage: 25,
	fireRate: 0.1,
	ammoCapacity: 30,
	reloadTime: 2.0,
	maxRange: 1000,
	recoilPitch: 0.5,
	recoilYaw: 0.1,
	recoilYawVariance: 0.2,
	recoilRecovery: 8.0,
	knockbackForce: 10
};

let gameManager;
let currentHolder;

// State
let currentAmmo = 0;
let isReloading = false;
let isFiring = false;
let fireTimer = 0;
let hasFiredThisPress = false; // Track if we've fired during current trigger press (for semi-auto)
let reloadTimer = 0;

// Reusable objects
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);

script.init = function (game) {
	console.warn("HitscanWeapon script initialized with attributes:", script.attributes);
	gameManager = game;
	initStats();
}

script.dispose = function () {
	// Cleanup handled by weapon-holder
}

script.update = function (deltaTime) {
	if (fireTimer > 0) {
		fireTimer -= deltaTime;
	}

	if (isReloading) {
		reloadTimer -= deltaTime;
		if (reloadTimer <= 0) {
			currentAmmo = script.attributes.ammoCapacity || defaults.ammoCapacity;
			isReloading = false;
			sendAmmoUpdate();
			// console.warn("Reloaded");
		}
	}

	if (isFiring && !isReloading && fireTimer <= 0) {
		const isAutoFire = script.attributes.isAutoFire ?? defaults.isAutoFire;

		if (isAutoFire) {
			// Auto mode - fire continuously
			fire();
		} else {
			// Semi-auto - only fire once per trigger press
			if (!hasFiredThisPress) {
				fire();
				hasFiredThisPress = true;
			}
		}
	}
}

script.onEvent = function (msg, data) {
	// console.warn("Hitscan Weapon received event:", msg);
	if (msg === EVENTS.EQUIP) {
		if (data) {
			currentHolder = data.holder;
		}
		resetWeaponState();
		sendAmmoUpdate();

		// Notify holder that this weapon supports ADS
		sendEventToHolder(EVENTS.CONFIGURED, {
			supportsADS: true
		});
	} else if (msg === EVENTS.UNEQUIP) {
		currentHolder = null;
		isFiring = false;
	} else if (msg === EVENTS.FIRE_BEGIN) {
		isFiring = true;
		hasFiredThisPress = false;
	} else if (msg === EVENTS.FIRE_END) {
		isFiring = false;
		hasFiredThisPress = false;
	} else if (msg === EVENTS.RELOAD) {
		reloadWeapon();
	}
}

function initStats() {
	currentAmmo = script.attributes.ammoCapacity || defaults.ammoCapacity;
}

function resetWeaponState() {
	isFiring = false;
	isReloading = false;
	fireTimer = 0;
	initStats();
}

function fire() {
	// console.warn("Firing weapon. Current ammo:", currentAmmo);
	if (currentAmmo <= 0) {
		reloadWeapon();
		return;
	}

	currentAmmo--;
	fireTimer = script.attributes.fireRate || defaults.fireRate;
	sendAmmoUpdate();

	const recoilData = {
		recoil: {
			pitch: script.attributes.recoilPitch ?? defaults.recoilPitch,
			yaw: (script.attributes.recoilYaw ?? defaults.recoilYaw) +
				(Math.random() - 0.5) * 2 * (script.attributes.recoilYawVariance ?? defaults.recoilYawVariance),
			recovery: script.attributes.recoilRecovery ?? defaults.recoilRecovery
		}
	};

	sendEventToHolder(EVENTS.SHOOT, recoilData);
	performHitscan();
}

function hasInvisibleMaterial(object) {
	const mat = object.material;
	if (!mat) return false;
	if (Array.isArray(mat)) return mat.every(m => m.visible === false);
	return mat.visible === false;
}

function performHitscan() {
	const camera = gameManager.camera;
	const scene = gameManager.scene;
	const maxRange = script.attributes.maxRange ?? defaults.maxRange;

	const cameraPos = new THREE.Vector3();
	camera.getWorldPosition(cameraPos);
	raycaster.setFromCamera(screenCenter, camera);

	// Exclude cameras and their subtrees (e.g. UICamera with UI panels)
	const raycastTargets = scene.children.filter(
		child => !child.isCamera && !(child.type && child.type.includes('Camera'))
	);
	const intersects = raycaster.intersectObjects(raycastTargets, true);

	let hitData = null;
	let previousDistance = Infinity;

	for (const intersect of intersects) {
		// Skip self and holder
		if (
			intersect.object === script.target ||
			intersect.object === currentHolder ||
			intersect.object === gameManager.camera
		) {
			continue;
		}

		// Skip objects with invisible materials (UI hit planes etc.)
		if (hasInvisibleMaterial(intersect.object)) {
			continue;
		}

		// TODO: Skip objects between camera and holder
		// When player clone issue in multiplayer will be fixed
		// if (intersect.distance < holderDistance) {
		// 	continue;
		// }

		// get closest valid hit within max range
		if (intersect.distance <= maxRange && intersect.distance < previousDistance) {
			hitData = {
				point: intersect.point.clone(),
				distance: intersect.distance,
				damage: script.attributes.damage ?? defaults.damage,
				knockbackForce: script.attributes.knockbackForce ?? defaults.knockbackForce,
				object: intersect.object,
				normal: intersect.face ? intersect.face.normal.clone() : null,
				origin: cameraPos
			};
			previousDistance = intersect.distance;
		}
	}

	if (!hitData) {
		return;
	}

	sendEventToHolder(EVENTS.HIT, hitData);
}

function sendEventToHolder(eventName, data) {
	// console.warn("Hitscan Weapon sending event to holder:", eventName, data);
	gameManager.behaviorManager.sendEventToObjectBehaviors(
		currentHolder,
		eventName,
		data || null
	);
}

function reloadWeapon() {
	if (isReloading) {
		return;
	}
	if (currentAmmo >= (script.attributes.ammoCapacity || defaults.ammoCapacity)) {
		return;
	}

	isReloading = true;
	reloadTimer = script.attributes.reloadTime || defaults.reloadTime;
	sendAmmoUpdate();
}

function sendAmmoUpdate() {
	const ammoData = {
		current: currentAmmo,
		capacity: script.attributes.ammoCapacity || defaults.ammoCapacity,
		isReloading: isReloading
	};

	sendEventToHolder(EVENTS.UPDATE_AMMO, ammoData);
}
