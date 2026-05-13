const script = this;

const EVENTS = {
	INPUT: 'vehicle:input',
	SET_EVENT_CONTROLS: 'vehicle-controls:set_event_controls',
	ENABLE_AI: 'vehicle:enable_ai',
	DISABLE_AI: 'vehicle:disable_ai',
	SET_PURSUIT_TARGET: 'vehicle:set_pursuit_target',
};

const defaults = {
	enabledOnStart: true,
	minSpeed: 4,
	maxSpeed: 10,
	throttleMultiplier: 0.1,
	steerMultiplier: 1.0,
	steerDeadZone: 0.02,
	reachRadius: 1.0,
	waypointGroup: 'road',
	invertForward: false,
	invertSteer: false,
	// raycasting obstacles
	raycastMinDistance: 5.0,
	raycastMaxDistance: 15.0,
	raycastSpread: 6, // 10 degrees
	raycastHeight: 0.7,
	brakingDistance: 3.0,
	// 0 = all three rays fire from bumper center
	// 1 = side rays fire from the left/right edge of the body bounding box
	rayLateralSpread: 0.4,
	// Set to true to see the sensor rays in the scene (green = clear, red = hit)
	debugRays: false,
	// Maneuver settings
	stuckTimeThreshold: 4.0,
	maneuverRevDuration: 1.5,
	maneuverRevThrottle: 0.4,
	maneuverRevSteer: -1.0,
	maneuverFwdDuration: 3,
	maneuverFwdThrottle: 0.5,
	maneuverFwdSteer: 1.0,
};

const DRIVING_STATE = {
	NORMAL: 'NORMAL',
	MANEUVER_REVERSING: 'MANEUVER_REVERSING',
	MANEUVER_FORWARD: 'MANEUVER_FORWARD'
};

let gameManager = null;
let enabled = false;
let drivingState = DRIVING_STATE.NORMAL;
let stuckTimer = 0;
let maneuverTimer = 0;
let consecutiveManeuvers = 0;
let currentObstacleDist = Infinity;
let currentWaypoint = null;
let previousWaypoint = null; // To avoid driving back to the same point
let futureWaypoint = null; // For predicting future turns
let currentTarget = new THREE.Vector3();

let maneuverInvertSteer = false;

let throttle = 0;
let steer = 0;
let brake = 0;

const myPosWorld = new THREE.Vector3();
const myQuatWorld = new THREE.Quaternion();
const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const toTargetVector = new THREE.Vector3();
const previousPosWorld = new THREE.Vector3();
const pathStartWorld = new THREE.Vector3();
const futurePosWorld = new THREE.Vector3();
const dirToCurrentVec = new THREE.Vector3();
const dirToFutureVec = new THREE.Vector3();
const steerTargetPos = new THREE.Vector3(); // For pure pursuit steering

// Raycasting globals to avoid GC during update
const raycaster = new THREE.Raycaster();
let rayHitDistances = [Infinity, Infinity, Infinity];
// Required so THREE does not warn/crash when raycasting against Sprites in the scene.
// Assigned from the active camera during init.
const _dummyCamera = new THREE.PerspectiveCamera();
raycaster.camera = _dummyCamera;
const rayDirs = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const rayOrigins = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const spreadQuatLeft = new THREE.Quaternion();
const spreadQuatRight = new THREE.Quaternion();
const yAxis = new THREE.Vector3(0, 1, 0);
const _bodyBBox = new THREE.Box3();
const _bodyBBoxSize = new THREE.Vector3();
const _rayRight = new THREE.Vector3(); // right vector perpendicular to forward on XZ

let currentSpeed = 0;
let isFirstFrame = true;

let isPursuitMode = false;
let pursuitTargetObject = null;
let pursuitThrottleBoost = 1.0;

// Debug arrow helpers — one per ray (center, left, right)
let debugArrows = null;

// region Lifecycle

script.init = function(game) {
	gameManager = game;
	enabled = Boolean(script.attributes?.enabledOnStart ?? defaults.enabledOnStart);

	if (script.attributes?.debugRays ?? defaults.debugRays) {
		const maxDist = script.attributes?.raycastMaxDistance ?? defaults.raycastMaxDistance;
		debugArrows = [
			new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), maxDist, 0x00ff00, 0.6, 0.3),
			new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), maxDist, 0x00ff00, 0.6, 0.3),
			new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), maxDist, 0x00ff00, 0.6, 0.3),
		];
		for (const arrow of debugArrows) {
			gameManager.sceneHelpers.add(arrow);
		}
	}

	// Keep raycaster camera in sync so Sprite intersection works without warnings
	// if (gameManager.camera) {
	// 	raycaster.camera = gameManager.camera;
	// }

	if (enabled) {
		activateControl();
	}
};

script.startPursuit = function(targetObject, throttleBoost = 1.6) {
	if (!targetObject) return;
	isPursuitMode = true;
	pursuitTargetObject = targetObject;
	pursuitThrottleBoost = throttleBoost;
};

script.stopPursuit = function() {
	isPursuitMode = false;
	pursuitTargetObject = null;
	pursuitThrottleBoost = 1.0;
};

script.update = function(deltaTime) {
	if (!enabled) {
		return;
	}

	if (isPursuitMode && pursuitTargetObject) {
		script.target.getWorldPosition(myPosWorld);

		if (isFirstFrame) {
			previousPosWorld.copy(myPosWorld);
			isFirstFrame = false;
		}

		if (deltaTime > 0) {
			currentSpeed = myPosWorld.distanceTo(previousPosWorld) / deltaTime;
		}
		previousPosWorld.copy(myPosWorld);

		pursuitTargetObject.getWorldPosition(currentTarget);

		const toTargetX = currentTarget.x - myPosWorld.x;
		const toTargetZ = currentTarget.z - myPosWorld.z;
		const dist = Math.hypot(toTargetX, toTargetZ);

		currentObstacleDist = detectObstacleDistance();

		// Drive toward the pursuit target, skipping waypoint checks
		driveTowardsTarget(currentTarget, deltaTime, dist, true);
		return;
	}

	if (!script.erth.store.has('WaypointSystem')) {
		return;
	}

	if (!currentWaypoint) {
		findNextWaypoint();
		return;
	}

	if (currentWaypoint && currentWaypoint.target) {
		script.target.getWorldPosition(myPosWorld);

		if (isFirstFrame) {
			previousPosWorld.copy(myPosWorld);
			isFirstFrame = false;
		}

		if (deltaTime > 0) {
			currentSpeed = myPosWorld.distanceTo(previousPosWorld) / deltaTime;
		}
		previousPosWorld.copy(myPosWorld);

		currentWaypoint.target.getWorldPosition(currentTarget);

		const toTargetX = currentTarget.x - myPosWorld.x;
		const toTargetZ = currentTarget.z - myPosWorld.z;
		const dist = Math.hypot(toTargetX, toTargetZ);

		const reachRadius = script.attributes?.reachRadius ?? defaults.reachRadius;
		const invFwd = script.attributes?.invertForward ?? defaults.invertForward;
		const isLocked = currentWaypoint.target.userData?.waypointLocked;

		// Calculate the "forward" vector independent of suspension pitch/roll (Yaw only)
		script.target.getWorldQuaternion(myQuatWorld);
		forwardVector.set(0, 0, invFwd ? -1 : 1).applyQuaternion(myQuatWorld);
		forwardVector.y = 0;
		forwardVector.normalize();

		toTargetVector.set(toTargetX, 0, toTargetZ);
		if (toTargetVector.lengthSq() > 0.001) {
			toTargetVector.normalize();
		}

		// If the point is behind the car
		const isBehind = forwardVector.dot(toTargetVector) < 0;

		currentObstacleDist = detectObstacleDistance();

		// Switch to the next waypoint if reached or passed
		if (!isLocked && (dist <= reachRadius || (isBehind && dist <= reachRadius * 2.5))) {
			findNextWaypoint();
		} else {
			driveTowardsTarget(currentTarget, deltaTime, dist, false);
		}
	}
};

script.dispose = function() {
	disableControl();
	if (debugArrows) {
		for (const arrow of debugArrows) {
			gameManager.sceneHelpers.remove(arrow);
			arrow.dispose();
		}
		debugArrows = null;
	}
};

script.onEvent = function(msg, data) {
	if (msg === EVENTS.ENABLE_AI) {
		enabled = true;
		activateControl();
	}
	if (msg === EVENTS.DISABLE_AI) {
		disableControl();
	}
	if (msg === EVENTS.SET_PURSUIT_TARGET) {
		if (data && data.target) {
			script.startPursuit(data.target, data.throttleBoost || 1.6);
		} else {
			script.stopPursuit();
		}
	}
};

function driveTowardsTarget(targetPos, deltaTime, dist, isPursuit = false) {
	if (drivingState === DRIVING_STATE.MANEUVER_REVERSING) {
		maneuverTimer -= deltaTime;
		if (maneuverTimer <= 0) {
			drivingState = DRIVING_STATE.MANEUVER_FORWARD;
			maneuverTimer = script.attributes?.maneuverFwdDuration ?? defaults.maneuverFwdDuration;
		} else {
			const invStr = script.attributes?.invertSteer ?? defaults.invertSteer;
			const finalInvStr = maneuverInvertSteer ? !invStr : invStr;
			throttle = -(script.attributes?.maneuverRevThrottle ?? defaults.maneuverRevThrottle);
			let steerVal = script.attributes?.maneuverRevSteer ?? defaults.maneuverRevSteer;
			steer = finalInvStr ? -steerVal : steerVal;
			brake = 0;
			emitDriveState();
			return;
		}
	}

	if (drivingState === DRIVING_STATE.MANEUVER_FORWARD) {
		maneuverTimer -= deltaTime;
		if (maneuverTimer <= 0) {
			drivingState = DRIVING_STATE.NORMAL;
			stuckTimer = 0; // Prevent immediate re-trigger
			// currentWaypoint = null; // Forces recalculation of the nearest waypoint
			// previousWaypoint = null;
			// futureWaypoint = null;
			// return; // Let the next frame pick up the new point
		} else {
			const invStr = script.attributes?.invertSteer ?? defaults.invertSteer;
			const finalInvStr = maneuverInvertSteer ? !invStr : invStr;
			throttle = script.attributes?.maneuverFwdThrottle ?? defaults.maneuverFwdThrottle;
			let steerVal = script.attributes?.maneuverFwdSteer ?? defaults.maneuverFwdSteer;
			steer = finalInvStr ? -steerVal : steerVal;
			brake = 0;
			emitDriveState();
			return;
		}
	}

	script.target.getWorldPosition(myPosWorld);
	script.target.getWorldQuaternion(myQuatWorld);

	const invFwd = script.attributes?.invertForward ?? defaults.invertForward;
	const invStr = script.attributes?.invertSteer ?? defaults.invertSteer;
	const maxSpeed = script.attributes?.maxSpeed ?? defaults.maxSpeed;
	const minSpeed = script.attributes?.minSpeed ?? defaults.minSpeed;

	// Get "flat" directions of the car ignoring suspension roll/pitch
	forwardVector.set(0, 0, invFwd ? -1 : 1).applyQuaternion(myQuatWorld);
	forwardVector.y = 0;
	forwardVector.normalize();
	rightVector.set(invFwd ? -1 : 1, 0, 0).applyQuaternion(myQuatWorld);
	rightVector.y = 0;
	rightVector.normalize();

	const pursuePos = calculatePurePursuitTarget(targetPos, currentSpeed);
	const angleToTarget = calculateSteeringAngle(pursuePos);
	steer = calculateTargetSteer(angleToTarget, invStr);

	const trafficLimit = isPursuit ? maxSpeed * pursuitThrottleBoost : calculateTrafficSpeedLimit(maxSpeed, dist);
	const isLocked = isPursuit ? false : currentWaypoint?.target?.userData?.waypointLocked;
	updateStuckState(deltaTime, isLocked);

	let dynamicMaxSpeed = maxSpeed;
	if (!isPursuit) {
		dynamicMaxSpeed = Math.min(
			maxSpeed,
			calculateCurrentTurnSpeedLimit(angleToTarget, dist, maxSpeed, minSpeed),
			calculateFutureTurnSpeedLimit(targetPos, dist, maxSpeed, minSpeed),
			calculateObstacleSpeedLimit(maxSpeed),
			trafficLimit,
		);
	} else {
		dynamicMaxSpeed = Math.min(
			maxSpeed * pursuitThrottleBoost,
			calculateCurrentTurnSpeedLimit(angleToTarget, dist, maxSpeed * pursuitThrottleBoost, minSpeed),
			calculateObstacleSpeedLimit(maxSpeed * pursuitThrottleBoost)
		);
	}

	let targetThrottle = script.attributes?.throttleMultiplier ?? defaults.throttleMultiplier;
	if (isPursuit) {
		targetThrottle *= pursuitThrottleBoost;
	}
	let targetBrake = 0;

	// Apply the speed limit: release throttle and brake proportionally to overspeed.
	// If exceeded by 1.5 m/s or more - press brake fully.
	// NOTE: no "moveTowards" smoothing here — vehicle-drive-controller.js already
	// smooths steering internally (steerIncrement / steerReturnRate).
	if (currentSpeed > dynamicMaxSpeed) {
		targetThrottle = 0;
		targetBrake = clamp01((currentSpeed - dynamicMaxSpeed) / 1.5);
	}

	throttle = targetThrottle;
	brake = targetBrake;

	emitDriveState();
}

function calculatePurePursuitTarget(targetPos, speed) {
	steerTargetPos.copy(targetPos);
	
	if (previousWaypoint && previousWaypoint.target) {
		previousWaypoint.target.getWorldPosition(pathStartWorld);
		
		// Vector of the current path segment (A -> B)
		const abX = targetPos.x - pathStartWorld.x;
		const abZ = targetPos.z - pathStartWorld.z;
		const abSq = abX * abX + abZ * abZ;

		if (abSq > 0.1) {
			// Projection of the car's position onto this vector
			const apX = myPosWorld.x - pathStartWorld.x;
			const apZ = myPosWorld.z - pathStartWorld.z;
			
			// Find perpendicular on the path line (clamped 0 to 1 so the carrot doesn't go past point B)
			let t = (apX * abX + apZ * abZ) / abSq;
			t = Math.max(0, Math.min(1, t));
			
			const closestX = pathStartWorld.x + t * abX;
			const closestZ = pathStartWorld.z + t * abZ;

			// Lookahead distance. The faster we go, the further we look.
			const lookahead = Math.max(4.0, speed * 0.8);

			// Normalized direction of the road
			const dirX = abX / Math.sqrt(abSq);
			const dirZ = abZ / Math.sqrt(abSq);
			
			// New target for steering — the "carrot"
			steerTargetPos.x = closestX + dirX * lookahead;
			steerTargetPos.z = closestZ + dirZ * lookahead;
		}
	}
	return steerTargetPos;
}

// Returns the angle (radians) between the car's forward vector and the direction to targetPos.
// Clamped to [-PI/2, PI/2] to avoid snaking when the target drifts behind the car.
function calculateSteeringAngle(targetPos) {
	toTargetVector.set(targetPos.x - myPosWorld.x, 0, targetPos.z - myPosWorld.z);
	if (toTargetVector.lengthSq() > 0.001) {
		toTargetVector.normalize();
	}

	const localZ = forwardVector.dot(toTargetVector);
	const localX = rightVector.dot(toTargetVector);
	let angle = Math.atan2(localX, localZ);

	// Wrap angle into [-PI/2, PI/2] to prevent the steering wheel from swinging
	// lock-to-lock when the target is slightly behind the forward vector.
	if (angle > Math.PI / 2) angle = Math.PI - angle;
	else if (angle < -Math.PI / 2) angle = -Math.PI - angle;

	return angle;
}

// Converts a raw steering angle into a [-1, 1] steer value,
// applying multiplier, dead zone, inversion and clamping.
function calculateTargetSteer(angleToTarget, invStr) {
	const steerMultiplier = script.attributes?.steerMultiplier ?? defaults.steerMultiplier;
	let targetSteer = angleToTarget * steerMultiplier;

	// Dead zone: suppress tiny corrections to avoid wiggling (overcorrecting / snake effect)
	if (Math.abs(angleToTarget) < (script.attributes?.steerDeadZone ?? defaults.steerDeadZone)) {
		targetSteer = 0;
	}

	targetSteer = clampSigned(targetSteer);
	if (invStr) targetSteer *= -1;
	return targetSteer;
}

// Speed limit based on how hard the car is currently turning.
// The larger the steering angle, the closer the limit approaches minSpeed.
// Removed arbitrary fade-out since pure pursuit now wraps corners smoothly.
function calculateCurrentTurnSpeedLimit(angleToTarget, dist, maxSpeed, minSpeed) {
	const turnFactor = Math.min(Math.abs(angleToTarget) / (Math.PI / 2.5), 1.0);
	return maxSpeed - (maxSpeed - minSpeed) * turnFactor;
}

// Speed limit based on the sharpness of the NEXT turn in the waypoint path (A -> B -> C).
// The car starts braking early so it can safely take the upcoming corner.
function calculateFutureTurnSpeedLimit(targetPos, dist, maxSpeed, minSpeed) {
	if (!futureWaypoint || !futureWaypoint.target) return maxSpeed;

	futureWaypoint.target.getWorldPosition(futurePosWorld);
	// Direction from current waypoint to the next one (B -> C)
	dirToFutureVec.set(futurePosWorld.x - targetPos.x, 0, futurePosWorld.z - targetPos.z).normalize();

	// Measure the route curvature (A -> B -> C) instead of using the car's heading
	// so the limit doesn't spike from temporary steering corrections.
	let pathTurnAngle;
	if (previousWaypoint && previousWaypoint.target) {
		previousWaypoint.target.getWorldPosition(futurePosWorld); // Reuse temporary variable
		dirToCurrentVec.set(targetPos.x - futurePosWorld.x, 0, targetPos.z - futurePosWorld.z).normalize();
		pathTurnAngle = dirToCurrentVec.angleTo(dirToFutureVec);
	} else {
		pathTurnAngle = forwardVector.angleTo(dirToFutureVec);
	}

	const turnSeverity = Math.min(pathTurnAngle / (Math.PI / 1.5), 1.0);
	const cornerMaxSpeed = maxSpeed - (maxSpeed - minSpeed) * turnSeverity;
	
	// FIX: Use `maxSpeed` instead of `currentSpeed` to avoid a negative feedback loop where
	// slowing down shrinks the braking distance, which in turn releases the brakes.
	const brakingDist = Math.max(8.0, maxSpeed * 2.0);

	if (dist >= brakingDist) return maxSpeed;

	// Interpolate: at brakingDist the car runs full speed; at dist=0 it targets cornerMaxSpeed.
	const t = dist / brakingDist;
	return cornerMaxSpeed + (maxSpeed - cornerMaxSpeed) * t;
}

// Speed limit imposed by a locked (red/yellow) waypoint ahead.
// Drops gradually so the car stops right at the waypoint instead of instantly.
function calculateTrafficSpeedLimit(maxSpeed, dist) {
	if (!currentWaypoint?.target?.userData?.waypointLocked) return maxSpeed;
	
	const stopDist = script.attributes?.reachRadius ?? defaults.reachRadius;
	const brakeStartDist = Math.max(8.0, maxSpeed * 1.5);

	if (dist >= brakeStartDist) return maxSpeed;
	if (dist <= stopDist * 1.2) return 0; // *1.2 gives a tiny margin so we stop slightly before we pass it

	const t = (dist - stopDist) / (brakeStartDist - stopDist);
	return maxSpeed * t;
}

function updateStuckState(deltaTime, isLocked) {
	const brakeDist = script.attributes?.brakingDistance ?? defaults.brakingDistance;
	const baseThrottle = script.attributes?.throttleMultiplier ?? defaults.throttleMultiplier;
	
	// Car is stuck if it has an intention to move (throttle > 0, waypoint is not locked)
	// but the speed is almost zero (either an obstacle detected or physical collision)
	const intendsToMove = baseThrottle > 0 && !isLocked;
	
	if (currentSpeed < 0.5 && intendsToMove) {
		stuckTimer += deltaTime;
	} else {
		stuckTimer -= deltaTime; // Recover gradually if we start moving
		if (stuckTimer < 0) stuckTimer = 0;
	}

	const threshold = script.attributes?.stuckTimeThreshold ?? defaults.stuckTimeThreshold;
	if (stuckTimer >= threshold) {
		stuckTimer = 0;
		consecutiveManeuvers++;
		
		if (consecutiveManeuvers >= 3) {
			forceNewWaypoint();
			return;
		}

		drivingState = DRIVING_STATE.MANEUVER_REVERSING;
		maneuverTimer = script.attributes?.maneuverRevDuration ?? defaults.maneuverRevDuration;
		
		const hitLeft = rayHitDistances[1] <= brakeDist * 1.5;
		const hitRight = rayHitDistances[2] <= brakeDist * 1.5;

		// Если правый или правый+центральный (right && !left) триггерит коллизию
		if (hitRight && !hitLeft) {
			maneuverInvertSteer = true;
		} else {
			maneuverInvertSteer = false;
		}
	}
}

// Speed limit based on obstacles detected by raycasting.
// Returns 0 (emergency stop) when an obstacle is critically close.
function calculateObstacleSpeedLimit(maxSpeed) {
	const minRayDist = script.attributes?.raycastMinDistance ?? defaults.raycastMinDistance;
	const maxRayDist = script.attributes?.raycastMaxDistance ?? defaults.raycastMaxDistance;
	const speedFactor = clamp01(currentSpeed / Math.max(1, maxSpeed));
	const currentMaxRayDist = minRayDist + speedFactor * (maxRayDist - minRayDist);

	const brakingDist = script.attributes?.brakingDistance ?? defaults.brakingDistance;

	if (currentObstacleDist >= currentMaxRayDist) return maxSpeed;
	if (currentObstacleDist <= brakingDist) return 0;

	// Linearly scale speed down as the obstacle approaches
	const t = (currentObstacleDist - brakingDist) / (currentMaxRayDist - brakingDist);
	return Math.max(0, maxSpeed * t);
}

function pickNextWaypoint(system, wp, prevWp) {
	if (!wp) return null;
	const connected = system.getConnectionsFor(wp);
	if (connected && connected.length > 0) {
		// Exclude previous waypoint so the bot does not turn around
		const forwardConnections = connected.filter(w => w !== prevWp);
		if (forwardConnections.length > 0) {
			return forwardConnections[Math.floor(Math.random() * forwardConnections.length)];
		} else {
			// Dead end - drive back
			return connected[0];
		}
	}
	return null;
}

function findNextWaypoint() {
	consecutiveManeuvers = 0; // successfully reached a waypoint
	
	const system = script.erth.store.get('WaypointSystem');
	if (!system) return;

	script.target.getWorldPosition(myPosWorld);
	const groupName = script.attributes?.waypointGroup ?? defaults.waypointGroup;

	if (!currentWaypoint) {
		// Very first search (no current waypoint)
		currentWaypoint = system.getNearestWaypoint(myPosWorld, null, groupName);
		if (currentWaypoint) {
			// Decide in advance where to go AFTER the first point
			futureWaypoint = pickNextWaypoint(system, currentWaypoint, null);
		}
	} else {
		previousWaypoint = currentWaypoint;
		
		if (futureWaypoint) {
			// We ALREADY planned this route in the previous step - pick it!
			currentWaypoint = futureWaypoint;
		} else {
			// Otherwise generate on the fly (fallback)
			currentWaypoint = pickNextWaypoint(system, previousWaypoint, null);
		}

		// Now that we know our goal, we plan the route ONE STEP AHEAD.
		// This locks the future point in memory, and we calculate braking specifically for it.
		if (currentWaypoint) {
			futureWaypoint = pickNextWaypoint(system, currentWaypoint, previousWaypoint);
		} else {
			futureWaypoint = null;
		}
	}

	if (!currentWaypoint) {
		// Stop if no waypoint found
		throttle = 0;
		steer = 0;
		brake = 1;
		emitDriveState();
	}
}

function forceNewWaypoint() {
	console.warn('[NpcDriver] Stably stuck (3 maneuvers), forcing new waypoint');
	consecutiveManeuvers = 0;
	
	const system = script.erth.store.get('WaypointSystem');
	const groupName = script.attributes?.waypointGroup ?? defaults.waypointGroup;
	
	if (system && currentWaypoint) {
		const next = system.getNearestWaypoint(myPosWorld, currentWaypoint, groupName);
		if (next) {
			currentWaypoint = next;
			previousWaypoint = null;
			futureWaypoint = pickNextWaypoint(system, currentWaypoint, null);
		}
	}
}

function emitDriveState() {
	sendEvent(EVENTS.INPUT, {
		throttle: clampSigned(throttle),
		steer: clampSigned(steer),
		brake: clamp01(brake),
	});
}

function activateControl() {
	sendEvent(EVENTS.SET_EVENT_CONTROLS);
	emitDriveState();
}

function disableControl() {
	enabled = false;
	throttle = 0;
	steer = 0;
	brake = 1;
	emitDriveState();
}

function sendEvent(eventName, data) {
	if (gameManager && gameManager.behaviorManager && script.target) {
		gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, eventName, data);
	}
}

function isDescendantOf(child, parent) {
	let current = child;
	while (current) {
		if (current === parent) return true;
		current = current.parent;
	}
	return false;
}

function detectObstacleDistance() {
	const spreadAngleDegrees = script.attributes?.raycastSpread ?? defaults.raycastSpread;
	const spreadAngle = THREE.MathUtils.degToRad(spreadAngleDegrees);

	const minRayDist = script.attributes?.raycastMinDistance ?? defaults.raycastMinDistance;
	const maxRayDist = script.attributes?.raycastMaxDistance ?? defaults.raycastMaxDistance;
	const maxSpeed = script.attributes?.maxSpeed ?? defaults.maxSpeed;
	const speedFactor = clamp01(currentSpeed / Math.max(1, maxSpeed));
	const currentMaxRayDist = minRayDist + speedFactor * (maxRayDist - minRayDist);

	const invFwd = script.attributes?.invertForward ?? defaults.invertForward;

	// Three.js objects face -Z by default, so true forward = -Z.
	// invertForward flips this for non-standard models that face +Z.
	const forward = rayDirs[0];
	forward.set(0, 0, invFwd ? 1 : -1).applyQuaternion(myQuatWorld);
	forward.y = 0;
	forward.normalize();

	// Ray origin: front face center of the "body" child mesh bounding box.
	// This ensures rays start from the bumper, not the car pivot.
	const origin = rayOrigins[0];
	const bodyMesh = script.target.getObjectByName('body');
	if (bodyMesh) {
		_bodyBBox.setFromObject(bodyMesh);
		_bodyBBox.getCenter(origin);
		_bodyBBox.getSize(_bodyBBoxSize);
		// Move origin from center to the front face along the forward axis
		const frontExtent = (Math.abs(forward.x) * _bodyBBoxSize.x + Math.abs(forward.z) * _bodyBBoxSize.z) * 0.5;
		origin.addScaledVector(forward, frontExtent);
		// Keep Y at vertical center of the body so rays stay level
		origin.y = (_bodyBBox.min.y + _bodyBBox.max.y) / 2;
	} else {
		script.target.getWorldPosition(origin);
		origin.y += script.attributes?.raycastHeight ?? defaults.raycastHeight;
	}

	rayOrigins[1].copy(origin);
	rayOrigins[2].copy(origin);

	// Lateral spread: offset side rays along the car's right vector.
	// rayLateralSpread 0 = all from center, 1 = side rays at body edge.
	const lateralSpread = clamp01(script.attributes?.rayLateralSpread ?? defaults.rayLateralSpread);
	if (bodyMesh && lateralSpread > 0) {
		// right = forward rotated -90° around Y: (-forward.z, 0, forward.x)
		_rayRight.set(-forward.z, 0, forward.x);
		const lateralHalfWidth =
			(Math.abs(_rayRight.x) * _bodyBBoxSize.x + Math.abs(_rayRight.z) * _bodyBBoxSize.z) * 0.5;
		const lateralOffset = lateralHalfWidth * lateralSpread;
		rayOrigins[1].addScaledVector(_rayRight, -lateralOffset); // left ray
		rayOrigins[2].addScaledVector(_rayRight, lateralOffset);  // right ray
	}

	// Rotate rays in the direction of the wheels
	// Positive steer generally means right turn. Y-axis rotation is CCW (left), so subtract.
	const steerAngle = -(steer || 0) * 0.5; 
	if (steerAngle !== 0) {
		forward.applyAxisAngle(yAxis, steerAngle);
	}

	spreadQuatLeft.setFromAxisAngle(yAxis, spreadAngle);
	spreadQuatRight.setFromAxisAngle(yAxis, -spreadAngle);

	rayDirs[1].copy(forward).applyQuaternion(spreadQuatLeft);
	rayDirs[2].copy(forward).applyQuaternion(spreadQuatRight);

	// DYNAMIC RAY LENGTH: Shorten the outside ray during a turn to avoid false collisions 
	// with cars in adjacent lanes when the "sensor fan" sweeps outward.
	const rayMaxDist = [currentMaxRayDist, currentMaxRayDist, currentMaxRayDist];
	const steerAbs = Math.abs(steer || 0);
	if (steerAbs > 0.05) {
		// Outer ray drops to 20% of its length at full steering lock
		const outerMultiplier = Math.max(0.2, 1.0 - steerAbs * 0.8);
		// Center ray drops slightly to 60% of its length
		const centerMultiplier = Math.max(0.6, 1.0 - steerAbs * 0.4);
		
		rayMaxDist[0] *= centerMultiplier;
		if (steer > 0) { // Turning right -> shorten left ray
			rayMaxDist[1] *= outerMultiplier;
		} else {         // Turning left -> shorten right ray
			rayMaxDist[2] *= outerMultiplier;
		}
	}

	let closestDist = Infinity;

	for (let i = 0; i < 3; i++) {
		const rMax = rayMaxDist[i];
		raycaster.set(rayOrigins[i], rayDirs[i]);
		raycaster.far = rMax;

		let hitDist = Infinity;
		let intersects;
		try {
			intersects = raycaster.intersectObjects(gameManager.scene.children, true);
		} catch {
			// An object in the scene has a stale/null matrixWorld (disposed but not yet removed).
			// Skip this ray for this frame.
			continue;
		}
		for (const hit of intersects) {
			if (isDescendantOf(hit.object, script.target)) continue;
			if (hit.object.userData?.isTrigger || hit.object.userData?.no_camera_collision) continue;

			const name = hit.object.name.toLowerCase();
			if (name.includes('road') || name.includes('ground') || name.includes('terrain') || name.includes('water')) continue;

			hitDist = hit.distance;
			if (hitDist < closestDist) closestDist = hitDist;
			break; // We only care about the closest valid hit per ray
		}

		rayHitDistances[i] = hitDist;

		if (debugArrows && (script.attributes?.debugRays ?? defaults.debugRays)) {
			const arrow = debugArrows[i];
			const isHit = hitDist < Infinity;
			const len = isHit ? hitDist : rMax;
			// green = clear path, red = obstacle detected
			arrow.setColor(isHit ? 0xff2200 : 0x00ff44);
			arrow.setLength(len, Math.min(0.6, len * 0.1), Math.min(0.3, len * 0.06));
			arrow.position.copy(rayOrigins[i]);
			arrow.setDirection(rayDirs[i]);
		}
	}
	return closestDist;
}

function moveTowards(current, target, maxDelta) {
	if (current === target) return target;
	if (Math.abs(target - current) <= maxDelta) return target;
	return current + Math.sign(target - current) * maxDelta;
}

function clamp01(value) {
	const normalized = Number(value);
	if (!Number.isFinite(normalized)) return 0;
	if (normalized < 0) return 0;
	if (normalized > 1) return 1;
	return normalized;
}

function clampSigned(value) {
	const normalized = Number(value);
	if (!Number.isFinite(normalized)) return 0;
	if (normalized < -1) return -1;
	if (normalized > 1) return 1;
	return normalized;
}
