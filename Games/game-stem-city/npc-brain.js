const script = this;

/* 
attributes = {
	personalVehicle: string (UUID of the vehicle to use as personal vehicle, optional)
	autoSeekVehicle: boolean (whether to automatically seek the personal vehicle on init, default: true)
	teleportToVehicle: boolean (whether to teleport directly to the vehicle on init if personalVehicle is set, default: false)
	autoPursuitTarget: string (UUID of the target to automatically pursue when entering vehicle, optional)
	pursuitThrottle: number (throttle boost multiplier for pursuit, default: 1.3)
}
*/

const BRAIN_STATE = {
	FOOT_PATROL: 'FOOT_PATROL',
	SEEK_VEHICLE: 'SEEK_VEHICLE',
	DRIVING: 'DRIVING',
	COMBAT: 'COMBAT',
	PURSUING_VEHICLE: 'PURSUING_VEHICLE',
};

const DAMAGE_HANDLER_EVENTS = {
	HIT: 'object:hit',
};

const NPC_EVENTS = {
	RESUME_PATROL: 'npc:resume_patrol',
	CHASE_TARGET: 'npc:chase_target',
	WALK_TO_POINT: 'npc:walk_to_point',
	IDLE: 'npc:idle',
};

const VEHICLE_EVENTS = {
	ENTER: 'vehicle-controls:enter',
	EXIT: 'vehicle-controls:exit',

	ENABLE_AI: 'vehicle:enable_ai',
	DISABLE_AI: 'vehicle:disable_ai',

	ENTERED: 'vehicle:occupant_entered',
	EXITED: 'vehicle:occupant_exited',
	KICKED_OUT: 'vehicle:occupant_kicked',

	SET_PURSUIT_TARGET: 'vehicle:set_pursuit_target',
};

const CRIME_EVENTS = {
	VEHICLE_STOLEN: 'crime:vehicle_stolen',
};

let gameManager = null;
let currentState = BRAIN_STATE.FOOT_PATROL;
let targetVehicle = null;
let cachedVehicleData = null;
const vehiclePosWorld = new THREE.Vector3();
const myPosWorld = new THREE.Vector3();

let personalVehicleId = null;
let autoSeekVehicleOnInit = false;
let teleportToVehicleOnInit = false;

// Pursuit state variables
let pursuitTargetObject = null;
let pursuitThrottleBoost = 1.2;
let maxPursuitDistance = 500;
let autoPursuitTargetId = null;

let eventTokens = [];

function tryParseJson(value) {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!trimmed || trimmed === "undefined" || trimmed === "null") return null;
	try {
		return JSON.parse(trimmed);
	} catch (_error) {
		return null;
	}
}

// region Lifecycle

script.init = function (game) {
	gameManager = game;
	currentState = BRAIN_STATE.FOOT_PATROL;

	// Load personal vehicle configuration from attributes
	personalVehicleId = script.attributes?.personalVehicle || script.attributes?.personalVehicleId;
	autoSeekVehicleOnInit = script.attributes?.autoSeekVehicle ?? true;
	teleportToVehicleOnInit = script.attributes?.teleportToVehicle ?? false;
	autoPursuitTargetId = script.attributes?.autoPursuitTarget;

	console.warn('[NpcBrain] initialized for', script.target?.name, 'personalVehicle:', personalVehicleId);
};

script.onStart = function () {
	eventTokens.push(EventBus.instance.subscribe('global:vehicle_entered', onGlobalVehicleEntered));

	if (personalVehicleId && autoSeekVehicleOnInit) {
		const vehicle = findObjectByUuid(personalVehicleId);
		if (vehicle && teleportToVehicleOnInit) {
			console.warn('[NpcBrain] teleporting directly to vehicle:', vehicle.name);
			targetVehicle = vehicle;
			commandEnter();
		} else {
			setPersonalVehicle(personalVehicleId);
		}
	}

	setListeners();
};

function setListeners() {
	//onPlayerAddedListener = gameManager.multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
	eventTokens.push(EventBus.instance.subscribe("game.loginSuccess", onLoginSuccess));
}

function onPlayerAdded() {
	// Host sends data to sync
	if (!gameManager.multiplayerState.isHost()) return;

	const data = {};

	const syncData = JSON.stringify(data);
	gameManager.multiplayerState.setBehaviorData(script.target, script.id, "initialMPSync", syncData);
}

function onLoginSuccess() {
	tryInitialSyncOnMultiplayer();
}

function tryInitialSyncOnMultiplayer() {
	if (!gameManager.multiplayerState || gameManager.multiplayerState.isHost()) return;

	let updateTransitionState = true;
	const vehicleEventData = gameManager.multiplayerState.getBehaviorData(script.target, script.id, "onVehicleEvent");
	const eventData = tryParseJson(vehicleEventData);
	if (eventData) {
		if (eventData.msg === VEHICLE_EVENTS.ENTERED) {
			onEnteredVehicle(eventData.data);
			updateTransitionState = false;
		}
	}

	if (!updateTransitionState) return;

	const transitionStateData = gameManager.multiplayerState.getBehaviorData(script.target, script.id, "onTransitionState");
	const data = tryParseJson(transitionStateData);
	if (!data) return;
	const nextState = data.state ?? data.newState;
	if (!nextState) return;
	transitionToState(nextState);

	if (nextState === BRAIN_STATE.COMBAT) {
		const combatEventData = gameManager.multiplayerState.getBehaviorData(script.target, script.id, "onCombatEvent");
		const combatData = tryParseJson(combatEventData);
		if (!combatData) return;
		gameManager.behaviorManager?.sendEventToObjectBehaviors(
			script.target,
			NPC_EVENTS.CHASE_TARGET,
			combatData
		);
	}
}

script.onStateUpdated = function (key, value) {
	if (!gameManager.multiplayerState || gameManager.multiplayerState.isHost()) return;

	const eventData = tryParseJson(value);
	if (!eventData) return;

	if (key === "onTransitionState") {
		const nextState = eventData.state ?? eventData.newState;
		if (!nextState) return;
		transitionToState(nextState);
		return;
	}

	if (key === "onVehicleEvent") {
		if (eventData.msg === VEHICLE_EVENTS.KICKED_OUT) {
			const vehicle = gameManager.scene.getObjectByProperty('uuid', eventData.data.vehicle);
			const criminal = gameManager.scene.getObjectByProperty('uuid', eventData.data.criminal);
			onKickedOutOfVehicle({ vehicle, criminal });
			return;
		}

		if (eventData.msg === VEHICLE_EVENTS.ENTERED) {
			const vehicle = gameManager.scene.getObjectByProperty('uuid', eventData.data.vehicle);
			onEnteredVehicle({ vehicle });
			return;
		}

		if (eventData.msg === VEHICLE_EVENTS.EXITED) {
			const vehicle = gameManager.scene.getObjectByProperty('uuid', eventData.data.vehicle);
			const exitPosition = eventData.data.exitPosition;
			const exitQuaternion = eventData.data.exitQuaternion;
			onExitedVehicle({ vehicle, exitPosition, exitQuaternion });
			return;
		}
	}

	if (key === "onCombatEvent") {
		if (eventData.msg === DAMAGE_HANDLER_EVENTS.HIT) {
			onInitiateCombat(eventData.data);
			return;
		}
	}
}

script.update = function (deltaTime) {
	if (!gameManager) return;

	if (currentState === BRAIN_STATE.SEEK_VEHICLE) {
		updateSeekVehicle(deltaTime);
	}

	if (currentState === BRAIN_STATE.PURSUING_VEHICLE) {
		updatePursuitTarget(deltaTime);
	}
};

script.onEvent = function (msg, data) {
	if (gameManager.multiplayerState && !gameManager.multiplayerState.isHost()) return;

	if (msg === VEHICLE_EVENTS.KICKED_OUT) {
		onKickedOutOfVehicle(data);
		sendEventToClient("onVehicleEvent", msg, data);
		return;
	}

	if (msg === VEHICLE_EVENTS.ENTERED) {
		onEnteredVehicle(data);
		sendEventToClient("onVehicleEvent", msg, data);
		return;
	}

	if (msg === VEHICLE_EVENTS.EXITED) {
		onExitedVehicle(data);
		sendEventToClient("onVehicleEvent", msg, data);
		return;
	}

	if (msg === DAMAGE_HANDLER_EVENTS.HIT) {
		onInitiateCombat(data);
		sendEventToClient("onCombatEvent", msg, data);
		return;
	}

	// if (msg === "brain_state:foot_patrol") { // TODO ?
	// 	script.returnToPatrol();
	// 	return;
	// }

	// if (msg === "brain_state:combat") { // TODO ?
	// 	transitionToState(BRAIN_STATE.COMBAT);
	// 	return;
	// }
};

function onInitiateCombat(data) {
	transitionToState(BRAIN_STATE.COMBAT, false);
	gameManager.behaviorManager?.sendEventToObjectBehaviors(
		script.target,
		NPC_EVENTS.CHASE_TARGET,
		data,
	);
}

function sendEventToClient(mpEventName, msg, eventData) {
	if (!gameManager.multiplayerState || !gameManager.multiplayerState.isHost()) return;

	let data = {};

	if (msg === VEHICLE_EVENTS.KICKED_OUT) {
		data = {
			msg,
			data: {
				vehicleUuid: eventData.vehicle.uuid,
				criminalUuid: eventData.criminal.uuid,
			}
		}
	}

	if (msg === VEHICLE_EVENTS.ENTERED) {
		data = {
			msg,
			data: {
				vehicleUuid: eventData.vehicle.uuid,
			}
		}
	}

	if (msg === VEHICLE_EVENTS.EXITED) {
		data = {
			msg,
			data: {
				vehicleUuid: eventData.vehicle.uuid,
				exitPosition: eventData.exitPosition,
				exitQuaternion: eventData.exitQuaternion,
			}
		}
	}

	gameManager.multiplayerState.setBehaviorData(script.target, script.id, mpEventName, JSON.stringify(data));
}

script.dispose = function () {
	if (currentState === BRAIN_STATE.DRIVING) {
		commandExit();
	}
	currentState = BRAIN_STATE.FOOT_PATROL;

	eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
	eventTokens = [];
};

function onGlobalVehicleEntered(msg, data) {
	const vehicle = data.vehicle;
	const occupant = data.occupant;
	const kickedOccupant = data.kickedOccupant;

	if (!vehicle || !occupant) return;

	if (personalVehicleId && vehicle.uuid === personalVehicleId && occupant.uuid !== script.target.uuid) {
		if (!kickedOccupant || kickedOccupant.uuid !== script.target.uuid) {
			script.target.getWorldPosition(myPosWorld);
			vehicle.getWorldPosition(vehiclePosWorld);

			if (myPosWorld.distanceTo(vehiclePosWorld) < 50) {
				EventBus.instance.send(CRIME_EVENTS.VEHICLE_STOLEN, {
					criminal: occupant,
					vehicle: vehicle,
					ownerId: script.target.uuid
				});
			}
		}
	}
}

// region Public API

function goToVehicle(vehicleObject) {
	if (!vehicleObject) {
		console.warn('[NpcBrain] goToVehicle called with invalid vehicle');
		return;
	}

	targetVehicle = vehicleObject;
	cachedVehicleData = {
		seatPosition: new THREE.Vector3(),
		seatQuaternion: new THREE.Quaternion(),
	};

	transitionToState(BRAIN_STATE.SEEK_VEHICLE);
};

function returnToPatrol() {
	transitionToState(BRAIN_STATE.FOOT_PATROL);
	targetVehicle = null;
	cachedVehicleData = null;
};

function setPersonalVehicle(vehicleUuid) {
	personalVehicleId = vehicleUuid;
	const vehicle = findObjectByUuid(vehicleUuid);
	if (vehicle) {
		console.warn('[NpcBrain] sending NPC to personal vehicle:', vehicle.name);
		goToVehicle(vehicle);
	} else {
		console.warn('[NpcBrain] personal vehicle not found:', vehicleUuid);
	}
};

function startPursuit(targetObject, throttleBoost = 1.3, maxDistance = 500) {
	if (!targetObject) {
		console.warn('[NpcBrain] startPursuit called with invalid target');
		return;
	}

	if (currentState !== BRAIN_STATE.DRIVING) {
		console.warn('[NpcBrain] NPC must be DRIVING to start pursuit');
		return;
	}

	pursuitTargetObject = targetObject;
	pursuitThrottleBoost = throttleBoost;
	maxPursuitDistance = maxDistance;
	transitionToState(BRAIN_STATE.PURSUING_VEHICLE);
};

script.stopPursuit = function () {
	pursuitTargetObject = null;
	if (currentState === BRAIN_STATE.PURSUING_VEHICLE) {
		transitionToState(BRAIN_STATE.DRIVING);
	}
};
// region State Updates

function updateSeekVehicle(deltaTime) {
	if (!targetVehicle) {
		transitionToState(BRAIN_STATE.FOOT_PATROL);
		return;
	}

	// 1. Get seat position (driver position at the vehicle) to walk to
	const seatTransform = getSeatTransform(targetVehicle, cachedVehicleData.seatPosition, cachedVehicleData.seatQuaternion);
	if (!seatTransform) {
		console.warn('[NpcBrain] failed to get seat transform');
		targetVehicle = null;
		transitionToState(BRAIN_STATE.FOOT_PATROL);
		return;
	}

	// 2. Command walker to walk to the seat position securely by telling it target directly
	commandWalkToPoint(cachedVehicleData.seatPosition);

	// 3. Check distance
	script.target.getWorldPosition(myPosWorld);
	const dist = myPosWorld.distanceTo(cachedVehicleData.seatPosition);
	if (dist < 3) { // Reach radius for getting in
		commandEnter();
		// Wait for occupant:entered event
	}
}

function updatePursuitTarget(deltaTime) {
	if (!pursuitTargetObject || !targetVehicle) {
		script.stopPursuit();
		return;
	}

	pursuitTargetObject.getWorldPosition(vehiclePosWorld);
	script.target.getWorldPosition(myPosWorld);

	const pursuitDist = myPosWorld.distanceTo(vehiclePosWorld);

	if (pursuitDist > maxPursuitDistance) {
		console.warn('[NpcBrain] target out of pursuit range');
		script.stopPursuit();
		return;
	}

	gameManager.behaviorManager?.sendEventToObjectBehaviors(
		targetVehicle,
		VEHICLE_EVENTS.SET_PURSUIT_TARGET,
		{ target: pursuitTargetObject, throttleBoost: pursuitThrottleBoost }
	);
}

// region State Transitions

function transitionToState(newState, sendUpdateToClients = true) {
	if (currentState === newState) return;
	const prevState = currentState;
	currentState = newState;

	console.warn('[NpcBrain] state transition:', prevState, '->', newState);

	switch (newState) {
		case BRAIN_STATE.FOOT_PATROL:
			gameManager.behaviorManager?.sendEventToObjectBehaviors(script.target, 'npc:resume_patrol');
			break;
		case BRAIN_STATE.SEEK_VEHICLE:
			break;
		case BRAIN_STATE.DRIVING:
			commandIdleWalker();
			break;
		case BRAIN_STATE.COMBAT:
			break;
	}

	if (gameManager.multiplayerState && gameManager.multiplayerState.isHost()) {
		const data = {
			newState
		}
		gameManager.multiplayerState.setBehaviorData(script.target, script.id, "onTransitionState", JSON.stringify(data));
	}
}

function onKickedOutOfVehicle(data) {
	console.warn('[NpcBrain] kicked out of vehicle (reaction)');

	// Физический выход уже был обработан в onExitedVehicle.
	// Здесь мы обрабатываем только реакцию на то, что нас угнали:

	if (data?.criminal && data?.vehicle) {
		EventBus.instance.send(CRIME_EVENTS.VEHICLE_STOLEN, {
			criminal: data.criminal,
			vehicle: data.vehicle,
			victim: script.target
		});

		// Например, переходим в бой против угонщика:
		transitionToState(BRAIN_STATE.COMBAT, false);
		gameManager.behaviorManager?.sendEventToObjectBehaviors(
			script.target,
			NPC_EVENTS.CHASE_TARGET,
			{ target: data.criminal }
		);
	}
}

function onExitedVehicle(data) {
	console.warn('[NpcBrain] normally exited vehicle');

	if (data && data.vehicle) {
		targetVehicle = data.vehicle;
	}

	if (targetVehicle) {
		gameManager.behaviorManager?.sendEventToObjectBehaviors(targetVehicle, VEHICLE_EVENTS.DISABLE_AI);
	}

	script.target.visible = true;
	if (data && data.exitPosition) {
		script.target.position.copy(data.exitPosition);
		if (data.exitQuaternion) {
			script.target.quaternion.copy(data.exitQuaternion);
		}
	} gameManager.physics.setOrigin(script.target.uuid, script.target.position);

	targetVehicle = null;
	cachedVehicleData = null;
	transitionToState(BRAIN_STATE.FOOT_PATROL, false);
}

function onEnteredVehicle(data) {
	console.warn('[NpcBrain] entered vehicle successfully');

	if (data && data.vehicle) {
		targetVehicle = data.vehicle;
	}

	script.target.visible = false;

	transitionToState(BRAIN_STATE.DRIVING, false);

	// Enable the vehicle driver's AI
	if (targetVehicle) {
		gameManager.behaviorManager?.sendEventToObjectBehaviors(
			targetVehicle,
			VEHICLE_EVENTS.ENABLE_AI,
			null
		);
	}

	if (autoPursuitTargetId) {
		const targetPlayer = findObjectByUuid(autoPursuitTargetId);
		if (targetPlayer) {
			console.warn('[NpcBrain] auto pursuit starting on:', targetPlayer.name);
			// You can tweak throttle/distance values reading from attributes if needed
			startPursuit(targetPlayer, script.attributes?.pursuitThrottle ?? 1.3);
		} else {
			console.warn('[NpcBrain] auto pursuit target not found:', autoPursuitTargetId);
		}
	}
}

// region Vehicle Entry/Exit Commands

function commandEnter() {
	if (!targetVehicle) return;

	gameManager.behaviorManager?.sendEventToObjectBehaviors(
		targetVehicle,
		VEHICLE_EVENTS.ENTER,
		{ player: script.target },
	);
}

function commandExit() {
	if (!targetVehicle) return;

	gameManager.behaviorManager?.sendEventToObjectBehaviors(
		targetVehicle,
		VEHICLE_EVENTS.EXIT,
		null, // current character triggers exit
	);
}

// region Walker Commands

function commandWalkToPoint(position) {
	if (!position) return;

	gameManager.behaviorManager?.sendEventToObjectBehaviors(
		script.target,
		NPC_EVENTS.WALK_TO_POINT,
		{ position },
	);
}

function commandIdleWalker() {
	gameManager.behaviorManager?.sendEventToObjectBehaviors(
		script.target,
		NPC_EVENTS.IDLE,
		null,
	);
}

// region Helpers

function getSeatTransform(vehicleObject, outPosition, outQuaternion) {
	if (!vehicleObject) return null;

	const seatAnchor = vehicleObject.getObjectByName?.('Seat') || vehicleObject.getObjectByName?.('Exit');
	if (seatAnchor) {
		seatAnchor.getWorldPosition(outPosition);
		seatAnchor.getWorldQuaternion(outQuaternion);
		return vehicleObject;
	}

	// Fallback to offset transform
	const offset = new THREE.Vector3(2, 0, 0); // Side of car
	outQuaternion.copy(vehicleObject.getWorldQuaternion(new THREE.Quaternion()));
	vehicleObject.getWorldPosition(outPosition);
	outPosition.add(offset.applyQuaternion(outQuaternion));
	return vehicleObject;
}

function findObjectByUuid(targetUuid) {
	if (!targetUuid) return null;
	return gameManager.scene.getObjectByProperty('uuid', targetUuid);
}
