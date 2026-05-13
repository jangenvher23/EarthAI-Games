/*
Attributes:
- vehicleObjectName: string (optional, fallback to script.target)

- seatAnchorName: string
- exitAnchorName: string

- seatOffsetX: number
- seatOffsetY: number
- seatOffsetZ: number

- exitOffsetX: number
- exitOffsetY: number
- exitOffsetZ: number
*/

const script = this;

const EVENTS = {
	INPUT: 'vehicle:input',
};

const CONTROL_EVENTS = {
	ENTER: 'vehicle-controls:enter',
	EXIT: 'vehicle-controls:exit',
};

const defaults = {
	vehicleObjectName: '',
	seatAnchorName: 'Seat',
	exitAnchorName: 'Exit',
	seatOffsetX: 0,
	seatOffsetY: 1,
	seatOffsetZ: 0,
	exitOffsetX: 2,
	exitOffsetY: 0,
	exitOffsetZ: 0,
};

const EXIT_BRAKE_HOLD_SECONDS = 0.5;

let gameManager = null;
let vehicleObject = null;
let isDriving = false;
let isOccupantPlayer = false;
let occupant = null;
let seatAnchor = null;
let exitAnchor = null;
let exitBrakeHoldTime = 0;
let driveState = {
	throttle: 0,
	steer: 0,
	brake: 0,
};

const seatPosition = new THREE.Vector3();
const seatQuaternion = new THREE.Quaternion();
const exitPosition = new THREE.Vector3();
const exitQuaternion = new THREE.Quaternion();
const tmpVector = new THREE.Vector3();
const tmpQuaternion = new THREE.Quaternion();

script.init = function(game) {
	gameManager = game;
	vehicleObject = resolveVehicleObject();
	cacheAnchors();
	sendDriveInputEvent(driveState);
};

script.update = function(deltaTime) {
	if (!vehicleObject) {
		vehicleObject = resolveVehicleObject();
		if (!vehicleObject) {
			return;
		}
		cacheAnchors();
	}

    updateOccupantPose();
	updateExitBrakeHold(deltaTime);
};

script.onEvent = function(msg, data) {
	if (msg === 'onInteract') {
		if (isDriving) {
			exitVehicle();
			return;
		}

		const entity = data?.player || data?.entity;
		tryEnterVehicle(entity);
		return;
	}

	if (msg === CONTROL_EVENTS.ENTER) {
		const entity = data?.player || data?.entity;
		tryEnterVehicle(entity);
		return;
	}

	if (msg === CONTROL_EVENTS.EXIT) {
		exitVehicle();
		return;
	}

	if (msg === EVENTS.INPUT) {
		applyDriveInputPayload(data);
		return;
	}
};

script.dispose = function() {
	if (isDriving) {
		exitVehicle();
	}
	resetDriveState();
	sendDriveInputEvent(driveState);
};

function sendDriveEvent(eventName, value) {
	if (!vehicleObject) {
		return;
	}

	gameManager.behaviorManager.sendEventToObjectBehaviors(vehicleObject, eventName, { value });
}

function sendDriveInputEvent(input) {
	if (!vehicleObject) {
		return;
	}

	gameManager.behaviorManager.sendEventToObjectBehaviors(vehicleObject, EVENTS.INPUT, {
		throttle: normalizeAxis(input?.throttle ?? 0),
		steer: normalizeAxis(input?.steer ?? 0),
		brake: normalizeUnit(input?.brake ?? 0),
	});
}

function tryEnterVehicle(entity) {
	console.warn('[VehicleControls] Try entering vehicle with entity', entity);
	if (!entity || !vehicleObject) {
		return;
	}

	console.warn('[VehicleControls] Attempting to enter vehicle for entity', entity);

	if (isDriving && occupant) {
		// Kick out current occupant
		exitVehicle(entity);
	}

	getSeatTransform(seatPosition, seatQuaternion);

	occupant = entity;
	isDriving = true;

	applyTransformToObject(occupant, seatPosition, seatQuaternion);

	const isPlayer = gameManager.player && occupant.uuid === gameManager.player.uuid;

	if (isPlayer) {
		console.warn('[VehicleControls] Player entered vehicle');
		gameManager.behaviorManager?.sendEventToObjectBehaviors(vehicleObject, 'interactable:deactivate');
		// we have to because of multiplayer character cloning thing
		EventBus.instance.send('vehicle:player_entered', { occupant: occupant, vehicle: vehicleObject });
		isOccupantPlayer = true;
	} else {
		console.warn('[VehicleControls] NPC entered vehicle', occupant);
		gameManager.behaviorManager?.sendEventToObjectBehaviors(vehicleObject, 'vehicle:occupant_entered', {
			occupant: occupant,
			vehicle: vehicleObject
		});
		gameManager.behaviorManager?.sendEventToObjectBehaviors(occupant, 'vehicle:occupant_entered', {
			vehicle: vehicleObject
		});
		isOccupantPlayer = false;
	}

	exitBrakeHoldTime = 0;
	resetDriveState();
	sendDriveInputEvent(driveState);
}

function exitVehicle(newOccupant) {
	console.warn('[VehicleControls] Try exiting vehicle');
	if (!occupant) {
		return;
	}

	const exitingOccupant = occupant;
	getExitTransform(exitPosition, exitQuaternion);
	applyTransformToObject(exitingOccupant, exitPosition, exitQuaternion);

	console.warn('[VehicleControls] Exiting vehicle for occupant', exitingOccupant);
	console.warn('[VehicleControls] gameManager.player:', gameManager.player);

	if (isOccupantPlayer) {
		console.warn('[VehicleControls] Player exited vehicle');
		// we have to because of multiplayer character cloning thing
		EventBus.instance.send('vehicle:player_exited', { occupant: exitingOccupant, vehicle: vehicleObject });
		gameManager.behaviorManager?.sendEventToObjectBehaviors(vehicleObject, 'interactable:activate');
		if (newOccupant) {
			EventBus.instance.send('vehicle:player_kicked', { occupant: exitingOccupant, vehicle: vehicleObject });
		}
	} else {
		console.warn('[VehicleControls] NPC exited vehicle', exitingOccupant);
		gameManager.behaviorManager?.sendEventToObjectBehaviors(vehicleObject, 'vehicle:occupant_exited', {
			occupant: exitingOccupant,
			vehicle: vehicleObject
		});
		gameManager.behaviorManager?.sendEventToObjectBehaviors(exitingOccupant, 'vehicle:occupant_exited', {
			vehicle: vehicleObject
		});

		if (newOccupant) {
			gameManager.behaviorManager?.sendEventToObjectBehaviors(vehicleObject, 'vehicle:occupant_kicked', {
				occupant: exitingOccupant,
				kicker: newOccupant,
				vehicle: vehicleObject
			});
			gameManager.behaviorManager?.sendEventToObjectBehaviors(exitingOccupant, 'vehicle:occupant_kicked', {
				kicker: newOccupant,
				vehicle: vehicleObject
			});
		}
	}

	occupant = null;
	isDriving = false;
	resetDriveState();
	driveState.brake = 1;
	exitBrakeHoldTime = EXIT_BRAKE_HOLD_SECONDS;
	sendDriveInputEvent(driveState);
}

function updateExitBrakeHold(deltaTime) {
	if (isDriving || exitBrakeHoldTime <= 0) {
		return;
	}

	exitBrakeHoldTime = Math.max(0, exitBrakeHoldTime - deltaTime);
	driveState.throttle = 0;
	driveState.steer = 0;
	driveState.brake = 1;
	sendDriveInputEvent(driveState);

	if (exitBrakeHoldTime === 0) {
		resetDriveState();
		sendDriveInputEvent(driveState);
	}
}

function updateOccupantPose() {
	if (!occupant || !isDriving) {
		return;
	}

	getSeatTransform(seatPosition, seatQuaternion);
	applyTransformToObject(occupant, seatPosition, seatQuaternion);
}

function cacheAnchors() {
	const root = getVehicleRoot();
	if (!root) {
		seatAnchor = null;
		exitAnchor = null;
		return;
	}

	const seatName = script.attributes?.seatAnchorName || defaults.seatAnchorName;
	const exitName = script.attributes?.exitAnchorName || defaults.exitAnchorName;

	seatAnchor = root.getObjectByName(seatName) || null;
	exitAnchor = root.getObjectByName(exitName) || null;
}

function getSeatTransform(outPosition, outQuaternion) {
	if (seatAnchor) {
		seatAnchor.getWorldPosition(outPosition);
		seatAnchor.getWorldQuaternion(outQuaternion);
		return;
	}

	const offset = new THREE.Vector3(
		script.attributes?.seatOffsetX ?? defaults.seatOffsetX,
		script.attributes?.seatOffsetY ?? defaults.seatOffsetY,
		script.attributes?.seatOffsetZ ?? defaults.seatOffsetZ,
	);
	applyOffsetTransform(offset, outPosition, outQuaternion);
}

function getExitTransform(outPosition, outQuaternion) {
	if (exitAnchor) {
		exitAnchor.getWorldPosition(outPosition);
		exitAnchor.getWorldQuaternion(outQuaternion);
		return;
	}

	const offset = new THREE.Vector3(
		script.attributes?.exitOffsetX ?? defaults.exitOffsetX,
		script.attributes?.exitOffsetY ?? defaults.exitOffsetY,
		script.attributes?.exitOffsetZ ?? defaults.exitOffsetZ,
	);
	applyOffsetTransform(offset, outPosition, outQuaternion);
}

function applyOffsetTransform(offset, outPosition, outQuaternion) {
	const root = getVehicleRoot();
	if (!root) {
		outPosition.set(0, 0, 0);
		outQuaternion.identity();
		return;
	}

	outQuaternion.copy(root.getWorldQuaternion(tmpQuaternion));
	outPosition
		.copy(offset)
		.applyQuaternion(outQuaternion)
		.add(root.getWorldPosition(tmpVector));
}

function applyTransformToObject(object, position, quaternion) {
	if (!object) {
		return;
	}

	object.position.copy(position);
	object.quaternion.copy(quaternion);
}

function getVehicleRoot() {
	return vehicleObject || script.target || null;
}

function resetDriveState() {
	driveState.throttle = 0;
	driveState.steer = 0;
	driveState.brake = 0;
}

function applyDriveInputPayload(payload) {
	driveState.throttle = normalizeAxis(payload?.throttle ?? payload?.value?.throttle ?? 0);
	driveState.steer = normalizeAxis(payload?.steer ?? payload?.value?.steer ?? 0);
	driveState.brake = normalizeUnit(payload?.brake ?? payload?.value?.brake ?? 0);
}

function resolveVehicleObject() {
	const configuredName = readObjectName(script.attributes?.vehicleObjectName, defaults.vehicleObjectName);
	if (!configuredName) {
		return script.target || null;
	}

	const fromTarget = script.target?.getObjectByName?.(configuredName);
	if (fromTarget) {
		return fromTarget;
	}

	const fromScene = gameManager?.scene?.getObjectByName?.(configuredName);
	if (fromScene) {
		return fromScene;
	}

	return null;
}

function readObjectName(value, fallback) {
	if (typeof value !== 'string') {
		return fallback;
	}
	const normalized = value.trim();
	if (!normalized) {
		return fallback;
	}
	return normalized;
}

function normalizeAxis(value) {
	if (typeof value !== 'number' || Number.isNaN(value)) {
		return 0;
	}
	if (value > 1) {
		return 1;
	}
	if (value < -1) {
		return -1;
	}
	return value;
}

function normalizeUnit(value) {
	const axis = normalizeAxis(value);
	if (axis < 0) {
		return 0;
	}
	return axis;
}
