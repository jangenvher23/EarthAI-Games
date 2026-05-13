/* 
attributes = {
	// Events
	triggerEquipEvent: string, // event name to listen for equipping the weapon
	triggerUnequipEvent: string, // event name to listen for unequipping the weapon
	triggerFireBeginEvent: string, // event name to listen for beginning firing the weapon
	triggerFireEndEvent: string, // event name to listen for ending firing the weapon
	triggerReloadEvent: string, // event name to listen for reloading the weapon
	triggerAimBeginEvent: string, // event name to listen for beginning aiming
	triggerAimEndEvent: string, // event name to listen for ending aiming

	// Stats
	ammoPrefab: prefab,
	fireRate: number, 
	ammoCapacity: number,
	reloadTime: number
}
*/

const script = this;

const defaults = {
	triggerEquipEvent: 'weapon:equip',
	triggerUnequipEvent: 'weapon:unequip',
	triggerFireBeginEvent: 'weapon:fireBegin',
	triggerFireEndEvent: 'weapon:fireEnd',
	triggerReloadEvent: 'weapon:reload',
	triggerAimBeginEvent: 'weapon:aimBegin',
	triggerAimEndEvent: 'weapon:aimEnd',

	fireRate: 0.1,
	ammoCapacity: 30,
	reloadTime: 2.0
};

let gameManager;
let currentHolder;

// State
let currentAmmo = 0;
let isReloading = false;
let isFiring = false;
let fireTimer = 0;
let reloadTimer = 0;

// Reusable objects
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);

script.init = function(game) {
	console.warn("Weapon script initialized", script.attributes);
	console.warn("Weapon script target:", script.target);
	gameManager = game;
	
	initStats();
}

script.dispose = function() {
	// Cleanup handled by weapon-holder
}

script.update = function(deltaTime) {
	if (fireTimer > 0) {
		fireTimer -= deltaTime;
	}

	if (isReloading) {
		reloadTimer -= deltaTime;
		if (reloadTimer <= 0) {
			currentAmmo = script.attributes.ammoCapacity || defaults.ammoCapacity;
			isReloading = false;
			console.warn("Reloaded");
		}
	}

	if (isFiring && !isReloading && fireTimer <= 0) {
		fire();
	}
}

script.onEvent = function(msg, data) {
	console.warn("Weapon received event:", msg);
	const equip = script.attributes.triggerEquipEvent || defaults.triggerEquipEvent;
	const unequip = script.attributes.triggerUnequipEvent || defaults.triggerUnequipEvent;
	const fireBegin = script.attributes.triggerFireBeginEvent || defaults.triggerFireBeginEvent;
	const fireEnd = script.attributes.triggerFireEndEvent || defaults.triggerFireEndEvent;
	const reload = script.attributes.triggerReloadEvent || defaults.triggerReloadEvent;
	const aimBegin = script.attributes.triggerAimBeginEvent || defaults.triggerAimBeginEvent;
	const aimEnd = script.attributes.triggerAimEndEvent || defaults.triggerAimEndEvent;

	if (msg === equip) {
		if (data && data.holder) {
			currentHolder = data.holder;
		}
		resetWeaponState();
	} else if (msg === unequip) {
		currentHolder = null;
		isFiring = false;
	} else if (msg === fireBegin) {
		isFiring = true;
	} else if (msg === fireEnd) {
		isFiring = false;
	} else if (msg === reload) {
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
	if (currentAmmo <= 0) {
		reloadWeapon();
		return;
	}

	currentAmmo--;
	fireTimer = script.attributes.fireRate || defaults.fireRate;

	// Instantiate Ammo
	spawnAmmo();
}

function spawnAmmo() {
	const prefabName = script.attributes.ammoPrefab;
	if (!prefabName) return;

	// 1. Determine spawn position (Muzzle)
	// We use a new vector per shot to ensure it's captured correctly in the async closure
	const spawnPos = script.target.getWorldPosition(new THREE.Vector3());

	// 2. Determine target point via Raycast
	const targetPoint = new THREE.Vector3();
	const camera = gameManager.camera;
	const scene = gameManager.scene;

	raycaster.setFromCamera(screenCenter, camera);
	
	// Intersect scene
	// Note: recursive=true can be expensive. Optimization: Use specific physics/collider layers if available.
	const intersects = raycaster.intersectObjects(scene.children, true);
	
	let hit = null;
	// Simple filter to skip the player/weapon itself (assuming they are close)
	for (const intersect of intersects) {
		if (intersect.distance > 2) { 
			hit = intersect;
			break;
		}
	}

	if (hit) {
		targetPoint.copy(hit.point);
	} else {
		// Aim at a distant point along the ray
		raycaster.ray.at(100, targetPoint);
	}

	gameManager.prefabManager.createPrefabInstance(prefabName)
		.then((ammoInstance) => {
			if (ammoInstance) {
				// Сначала добавляем объект в сцену, чтобы у него появился родитель
				gameManager.addObject(ammoInstance);

				// Корректируем позицию для локального пространства родителя
				if (ammoInstance.parent) {
					// Преобразуем мировую позицию спавна в локальную позицию внутри родителя
					const localPos = ammoInstance.parent.worldToLocal(spawnPos.clone());
					ammoInstance.position.copy(localPos);
				} else {
					ammoInstance.position.copy(spawnPos);
				}

				// lookAt работает корректно с мировыми координатами, но объект должен быть уже в иерархии
				ammoInstance.lookAt(targetPoint);
			}
		})
		.catch((err) => {
			console.error("Failed to spawn ammo prefab:", err);
		});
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
	console.warn("Reloading...");
}
