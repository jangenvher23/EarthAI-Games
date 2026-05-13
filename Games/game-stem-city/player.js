const script = this;

const defaults = {
	ownedVehicleId: ""
};

let gameManager = null;
let physics;
let eventTokens = [];
let startPosition = null;
let startQuaternion = null;

script.init = function(game) {
	gameManager = game;
	physics = gameManager.physics;	
	eventTokens.push(EventBus.instance.subscribe("vehicle:player_entered", onEnteredVehicle));
	eventTokens.push(EventBus.instance.subscribe("vehicle:player_exited", onExitedVehicle));
	eventTokens.push(EventBus.instance.subscribe("player:kill", onPlayerKill));
};

script.onStart = function() {
	const player = gameManager?.player;

	if (player) {
		startPosition = player.position.clone();
		startQuaternion = player.quaternion.clone();
	}

	const vehicleId = script.attributes?.ownedVehicleId || defaults.ownedVehicleId;
	if (vehicleId) {
		const vehicle = gameManager.scene.getObjectByProperty('uuid', vehicleId);
		if (vehicle) {
			gameManager.behaviorManager?.sendEventToObjectBehaviors(vehicle, 'vehicle:set_owner', { ownerId: player.uuid });
		}
	}
};

script.dispose = function() {
	eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
	eventTokens = [];
};

script.update = function(deltaTime) {
};

script.onEvent = function(msg, data) {
	if (msg === "health:death") {
		EventBus.instance.send("player:kill", { player: gameManager?.player });
	}
};

function onEnteredVehicle(msg, data) {
	console.warn("[Player] Try Entered vehicle", data);
	const vehicle = data?.vehicle;
	const player = gameManager?.player;

	if (!player || !vehicle) return;
	console.warn("[Player] Entered vehicle", vehicle.name);

	if (physics.addCollidableObject) {
		physics.addCollidableObject(vehicle.uuid);
	}

	player.visible = false;

	gameManager.behaviorManager?.sendEventToObjectBehaviors(player, "character:deactivate");
	physics.removePlayerObject(player.uuid);

	gameManager.behaviorManager?.sendEventToObjectBehaviors(script.target, "character:entered_vehicle", { vehicle: vehicle });
	EventBus.instance.send("camera:set_follow_target", { target: vehicle });
}

function onExitedVehicle(msg, data) {
	console.warn("[Player] Try Exited vehicle", data);
	const player = data?.occupant; // TODO:
	const vehicle = data?.vehicle;

	console.warn("[Player] Exited vehicle");

	if (vehicle && physics.removeCollidableObject) {
		physics.removeCollidableObject(vehicle.uuid);
	}

	gameManager.behaviorManager?.sendEventToObjectBehaviors(script.target, "character:exited_vehicle");
	// Включаем встроенный контроллер персонажа
	function doActivate() {
		player.visible = true;
		
		if (data && data.exitPosition) {
			player.position.copy(data.exitPosition);
			if (data.exitQuaternion) {
				player.quaternion.copy(data.exitQuaternion);
			}
		}

		physics.setPlayerPosition(player.uuid, player.position);
		gameManager.behaviorManager?.sendEventToObjectBehaviors(player, "character:activate");
	}

	let rawPhysics = physics;
	// Обходим обертку PhysicsWrapper для мультиплеера, чтобы предотвратить баг двойного клонирования
	while (rawPhysics && rawPhysics.physics) {
		rawPhysics = rawPhysics.physics;
	}

	if (gameManager.app?.physics?.addObject) {
		gameManager.app.physics.addObject(player).then(() => {
			rawPhysics.addPlayerObject(player.uuid, true).then(doActivate);
		});
	} else {
		rawPhysics.addPlayerObject(player.uuid, true).then(doActivate);
	}
	
	EventBus.instance.send("camera:set_follow_target", { target: player });
}

function onPlayerKill(msg, data) {
	const player = gameManager?.player;
	if (!player || (data && data.player && data.player !== player)) return;

	if (startPosition && physics) {
		console.warn("[Player] Player killed, respawning at start position");
		player.position.copy(startPosition);
		if (startQuaternion) {
			player.quaternion.copy(startQuaternion);
		}
		
		// Force physical teleport
		physics.setPlayerPosition(player.uuid, player.position);
	}
}


