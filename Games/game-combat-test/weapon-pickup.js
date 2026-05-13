/*
Weapon pickup behavior

attributes = {
	weaponPrefab: prefab,
	triggerPickupEvent: string,
	allowRespawn: boolean,
	respawnTime: number
}
*/

const script = this;

const defaults = {
	triggerPickupEvent: 'weapon:pickup',
	allowRespawn: false,
	respawnTime: 10
};

let gameManager;
let isPickedUp = false;
let respawnTimer = 0;

const pickupBox = new THREE.Box3();
const playerBox = new THREE.Box3();

script.init = function(game) {
	gameManager = game;
};

script.dispose = function() {
};

script.update = function(deltaTime = 0) {
	if (isPickedUp) {
		const allowRespawn = script.attributes.allowRespawn ?? defaults.allowRespawn;
		if (allowRespawn) {
			respawnTimer += deltaTime;
			const respawnTime = script.attributes.respawnTime ?? defaults.respawnTime;
			if (respawnTimer >= respawnTime) {
				if (script.target) {
					script.target.visible = true;
				}
				isPickedUp = false;
				respawnTimer = 0;
			}
		}
		return;
	}

	if (!script.target || !gameManager.player) {
		return;
	}

	if (!script.target.visible) {
		return;
	}

	const player = gameManager.player;

	pickupBox.setFromObject(script.target);
	playerBox.setFromObject(player);

	if (pickupBox.intersectsBox(playerBox)) {
		onCollision();
	}
};

function onCollision() {
	if (isPickedUp) {
		return;
	}

	isPickedUp = true;
	console.warn("Weapon Pickup collided with player");
	const prefab = script.attributes.weaponPrefab;
	if (!prefab || !gameManager.player) {
		return;
	}

	const pickupEvent = script.attributes.triggerPickupEvent || defaults.triggerPickupEvent;
	gameManager.behaviorManager.sendEventToObjectBehaviors(
		gameManager.player,
		pickupEvent,
		{ prefab }
	);

	const allowRespawn = script.attributes.allowRespawn ?? defaults.allowRespawn;

	if (allowRespawn) {
		startRespawnTimer();
	} else {
		destroySelf();
	}
}

function startRespawnTimer() {
	if (script.target) {
		script.target.visible = false;
	}
	respawnTimer = 0;
}

function destroySelf() {
	if (!script.target) {
		return;
	}

	if (script.target.parent) {
		script.target.parent.remove(script.target);
	}
}
