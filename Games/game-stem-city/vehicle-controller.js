/*
Attributes:

- wheelFrontLeftName: string
- wheelFrontRightName: string
- wheelBackLeftName: string
- wheelBackRightName: string

- chassisObjectName: string
- chassisColliderScaleX: number
- chassisColliderScaleY: number
- chassisColliderScaleZ: number
- chassisMass: number
- chassisCenterOfMassDrop: number

- suspensionStiffness: number
- suspensionDamping: number
- suspensionCompression: number
- suspensionRestLength: number

- rollInfluence: number
- maxEngineForce: number
- maxBrakeForce: number
- maxSteerAngle: number (in radians, max 1)
- wheelFriction: number

- steerIncrement: number (how fast wheel turns in, default 0.15)
- steerReturnRate: number (per-frame multiplier, lower=faster return. default 0.7, world.htm used 0.6)
- throttleDeadzone: number (0 to 1)
- steerDeadzone: number (0 to 1)

- throttleRiseRate: number (how fast throttle builds up, default 3.0)
- throttleFallRate: number (how fast throttle drops when released, default 6.0)
- brakeRiseRate: number (how fast brake applies, default 10.0)
- brakeFallRate: number (how fast brake releases, default 12.0)
- coastingDrag: number (passive brake when coasting 0-1, default 0.03)

- invertThrottle: boolean
- invertSteer: boolean

*/

const script = this;

const EVENTS = {
	INPUT: 'vehicle:input',
};

const defaults = {
	chassisObjectName: "body",
	wheelFrontLeftName: "wheel-front-left",
	wheelFrontRightName: "wheel-front-right",
	wheelBackLeftName: "wheel-back-left",
	wheelBackRightName: "wheel-back-right",
	chassisMass: 680,
	chassisCenterOfMassDrop: 0.8,
	wheelRadiusFront: 0.36,
	wheelRadiusBack: 0.36,
	wheelWidthFront: 0.2,
	wheelWidthBack: 0.2,
	// Гравитация в world.htm была -40 (в 4 раза больше стандартной -10). 
	// Поэтому здесь мы адаптируем значения сил и жесткости под нашу нормальную гравитацию:
	suspensionStiffness: 14.5, // 58.0 / 4
	suspensionDamping: 2.0,    // 4.0 / 2 (зависит от корня жесткости)
	suspensionCompression: 1.2,// 2.4 / 2
	suspensionRestLength: 0.6, // Возвращаем 0.6, 1.1 слишком сильно выталкивал легкую машину
	rollInfluence: 0.05, // Немного увеличиваем, чтобы центробежная сила в поворотах чувствовалась реалистичнее
	wheelFriction: 4.5,
	maxEngineForce: 2500,      // 8000 / 4 + небольшой запас
	maxBrakeForce: 100,       // Уменьшаем тормоз в 5 раз! Из-за легкой машины старые 5000 блокировали колеса в 1 кадр и вызывали подлет
	maxSteerAngle: 0.44,
	chassisColliderScaleX: 1.0,
	chassisColliderScaleY: 1.0,
	chassisColliderScaleZ: 1.0,
	steerIncrement: 0.15,
	// Per-frame multiplier on return: 0.6 = fast (world.htm default), 0.95 = very slow drift
	steerReturnRate: 0.7,
	throttleRiseRate: 3.0,
	throttleFallRate: 6.0,
	brakeRiseRate: 2.0,
	brakeFallRate: 4.0,
	coastingDrag: 0.03,
	throttleDeadzone: 0.01,
	steerDeadzone: 0.01,
	invertThrottle: false,
	invertSteer: false,
};

let gameManager = null;
let physics = null;
let vehicleUuid = "";
let vehicleOptions = null;
let vehicleReady = false;
let visualRig = null;
const driveInput = {
	throttle: 0,
	steer: 0,
	brake: 0,
};
const filteredDriveInput = {
	throttle: 0,
	steer: 0,
	brake: 0,
};

script.init = function(game) {
	gameManager = game;
	physics = gameManager?.physics;

	const options = resolveVehicleOptions();
	vehicleOptions = options;
	visualRig = buildVehicleRig(options);
	vehicleUuid = `${script.target?.uuid || "vehicle"}-vehicle`;
	const vehicleSpec = {
		...visualRig.vehicleSpec,
		chassisObject: script.target,
		chassisObjectUuid: script.target?.uuid || visualRig.vehicleSpec?.chassisObjectUuid || vehicleUuid,
	};
	applyVehiclePhysicsConfig(vehicleSpec, visualRig.chassisBodyOriginOffsetLocal);

	vehicleReady = false;
	void physics
		.addVehicleObject(vehicleUuid, vehicleSpec, toVehicleOptions(options))
		.then(() => {
			vehicleReady = true;
		})
		.catch((error) => {
			console.warn("Vehicle Controller: failed to initialize vehicle.", error);
			vehicleReady = false;
		});
};

script.update = function(deltaTime) {
	if (!vehicleReady) {
		return;
	}

	applyDriveState(deltaTime);
	physics.moveVehicleObject(vehicleUuid, filteredDriveInput);
};

script.dispose = function() {
	resetDriveState();

	if (vehicleReady && vehicleUuid) {
		physics.removeVehicleObject(vehicleUuid);
	}

	vehicleUuid = "";
	vehicleReady = false;
	physics = null;
	visualRig = null;
};

script.onEvent = function(msg, data) {
	// console.warn(`VehicleController: Received event '${msg}' with data:`, data);
	if (msg === EVENTS.INPUT) {
		applyRawDriveInput(data);
		return;
	}

};

function applyDriveState(deltaTime) {
	if (!vehicleOptions) {
		return;
	}

	const options = vehicleOptions;
	const steerTarget = driveInput.steer;
	const brakeTarget = driveInput.brake;

	// world.htm: spacebar sets gEngineForce=0 immediately.
	// If brake is pressed, cut engine to prevent conflicting forces (the "flying" bug).
	const throttleTarget = brakeTarget > 0.1 ? 0 : driveInput.throttle;

	const throttleRate = Math.abs(throttleTarget) > Math.abs(filteredDriveInput.throttle)
		? options.throttleRiseRate
		: options.throttleFallRate;

	filteredDriveInput.throttle = moveTowards(
		filteredDriveInput.throttle,
		throttleTarget,
		throttleRate * deltaTime
	);

	// world.htm coasting: gBreakingForce += 5 per frame when speed > 20 km/h (very soft).
	// We approximate with a small constant coastingDrag when no gas/brake pressed.
	const isCoasting = Math.abs(driveInput.throttle) < options.throttleDeadzone && brakeTarget === 0;
	const activeBrakeTarget = isCoasting ? options.coastingDrag : brakeTarget;

	filteredDriveInput.brake = moveTowards(
		filteredDriveInput.brake,
		activeBrakeTarget,
		(activeBrakeTarget > filteredDriveInput.brake ? options.brakeRiseRate : options.brakeFallRate) * deltaTime,
	);

	// Move steering toward the requested target instead of only following its sign.
	const hasSteerInput = Math.abs(steerTarget) > options.steerDeadzone;
	const resolvedSteerTarget = hasSteerInput ? steerTarget : 0;
	const steerInputRate = Math.max(1, options.steerIncrement * 20);
	const steerCenterRate = Math.max(1, (1 - Math.min(options.steerReturnRate, 0.99)) * 12);
	
	let activeSteerRate;
	if (resolvedSteerTarget === 0) {
		activeSteerRate = steerCenterRate;
	} else if (resolvedSteerTarget * filteredDriveInput.steer < 0) {
		// Counter-steering (turning against the current wheel direction)
		// Active input is assisted by the natural centering force
		activeSteerRate = steerCenterRate + steerInputRate;
	} else {
		// Steering further into the turn
		activeSteerRate = steerInputRate;
	}

	filteredDriveInput.steer = moveTowards(
		filteredDriveInput.steer,
		resolvedSteerTarget,
		activeSteerRate * deltaTime
	);
}

function resetDriveState() {
	driveInput.throttle = 0;
	driveInput.steer = 0;
	driveInput.brake = 0;
	filteredDriveInput.throttle = 0;
	filteredDriveInput.brake = 0;
	filteredDriveInput.steer = 0;
}

function applyRawDriveInput(payload) {
	driveInput.throttle = normalizeAxis(payload?.throttle ?? payload?.value?.throttle ?? 0);
	driveInput.steer = normalizeAxis(payload?.steer ?? payload?.value?.steer ?? 0);
	driveInput.brake = normalizeUnit(payload?.brake ?? payload?.value?.brake ?? 0);
}

function moveTowards(current, target, maxDelta) {
	if (maxDelta <= 0 || !Number.isFinite(maxDelta)) {
		return current;
	}
	if (target > current) {
		return Math.min(current + maxDelta, target);
	}
	if (target < current) {
		return Math.max(current - maxDelta, target);
	}
	return target;
}

function normalizeAxis(value) {
	if (typeof value !== "number" || Number.isNaN(value)) {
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

function readPositiveNumber(value, fallback) {
	if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
		return fallback;
	}
	return value;
}

function readObjectName(value, fallback) {
	if (typeof value !== "string") {
		return fallback;
	}
	const normalized = value.trim();
	if (!normalized) {
		return fallback;
	}
	return normalized;
}

function resolveVehicleOptions() {
	const options = {
		chassisObjectName: readObjectName(script.attributes.chassisObjectName, defaults.chassisObjectName),
		wheelFrontLeftName: readObjectName(script.attributes.wheelFrontLeftName, defaults.wheelFrontLeftName),
		wheelFrontRightName: readObjectName(script.attributes.wheelFrontRightName, defaults.wheelFrontRightName),
		wheelBackLeftName: readObjectName(script.attributes.wheelBackLeftName, defaults.wheelBackLeftName),
		wheelBackRightName: readObjectName(script.attributes.wheelBackRightName, defaults.wheelBackRightName),
		chassisMass: readPositiveNumber(script.attributes.chassisMass, defaults.chassisMass),
		chassisCenterOfMassDrop: readPositiveNumber(
			script.attributes.chassisCenterOfMassDrop,
			defaults.chassisCenterOfMassDrop,
		),
		wheelRadiusFront: defaults.wheelRadiusFront,
		wheelRadiusBack: defaults.wheelRadiusBack,
		wheelWidthFront: defaults.wheelWidthFront,
		wheelWidthBack: defaults.wheelWidthBack,
		suspensionStiffness: readPositiveNumber(script.attributes.suspensionStiffness, defaults.suspensionStiffness),
		suspensionDamping: readPositiveNumber(script.attributes.suspensionDamping, defaults.suspensionDamping),
		suspensionCompression: readPositiveNumber(script.attributes.suspensionCompression, defaults.suspensionCompression),
		suspensionRestLength: readPositiveNumber(script.attributes.suspensionRestLength, defaults.suspensionRestLength),
		rollInfluence: readPositiveNumber(script.attributes.rollInfluence, defaults.rollInfluence),
		wheelFriction: readPositiveNumber(script.attributes.wheelFriction, defaults.wheelFriction),
		maxEngineForce: readPositiveNumber(script.attributes.maxEngineForce, defaults.maxEngineForce),
		maxBrakeForce: readPositiveNumber(script.attributes.maxBrakeForce, defaults.maxBrakeForce),
		maxSteerAngle: readPositiveNumber(script.attributes.maxSteerAngle, defaults.maxSteerAngle),
		chassisColliderScaleX: readPositiveNumber(
			script.attributes.chassisColliderScaleX,
			defaults.chassisColliderScaleX,
		),
		chassisColliderScaleY: readPositiveNumber(
			script.attributes.chassisColliderScaleY,
			defaults.chassisColliderScaleY,
		),
		chassisColliderScaleZ: readPositiveNumber(
			script.attributes.chassisColliderScaleZ,
			defaults.chassisColliderScaleZ,
		),
		steerIncrement: readPositiveNumber(script.attributes.steerIncrement, defaults.steerIncrement),
		steerReturnRate: readPositiveNumber(script.attributes.steerReturnRate, defaults.steerReturnRate),
		throttleRiseRate: readPositiveNumber(script.attributes.throttleRiseRate, defaults.throttleRiseRate),
		throttleFallRate: readPositiveNumber(script.attributes.throttleFallRate, defaults.throttleFallRate),
		brakeRiseRate: readPositiveNumber(script.attributes.brakeRiseRate, defaults.brakeRiseRate),
		brakeFallRate: readPositiveNumber(script.attributes.brakeFallRate, defaults.brakeFallRate),
		coastingDrag: normalizeUnit(script.attributes.coastingDrag ?? defaults.coastingDrag),
		throttleDeadzone: normalizeUnit(script.attributes.throttleDeadzone ?? defaults.throttleDeadzone),
		steerDeadzone: normalizeUnit(script.attributes.steerDeadzone ?? defaults.steerDeadzone),
		invertThrottle: Boolean(script.attributes.invertThrottle ?? defaults.invertThrottle),
		invertSteer: Boolean(script.attributes.invertSteer ?? defaults.invertSteer),
	};

	if (options.maxSteerAngle > 1) {
		options.maxSteerAngle = 1;
	}
	if (options.rollInfluence > 1) {
		options.rollInfluence = 1;
	}

	return options;
}

function buildVehicleRig(options) {
	const chassisObject = script.target;
	if (!chassisObject) {
		return {
			chassisObject: null,
			wheelMeshes: [],
			vehicleSpec: null,
		};
	}

	const chassisBox = new THREE.Box3();
	const chassisSize = new THREE.Vector3();
	const chassisCenterWorld = new THREE.Vector3();
	const chassisWorldPosition = new THREE.Vector3();
	const chassisWorldQuaternion = new THREE.Quaternion();
	const inverseChassisQuaternion = new THREE.Quaternion();
	const chassisCenterOffsetLocal = new THREE.Vector3();
	const chassisBodyOriginOffsetLocal = new THREE.Vector3();
	const chassisBodyOriginWorld = new THREE.Vector3();

	const sizingObject = options.chassisObjectName
		? chassisObject.getObjectByName(options.chassisObjectName) || chassisObject
		: chassisObject;

	chassisBox.setFromObject(sizingObject);
	chassisBox.getSize(chassisSize);
	chassisBox.getCenter(chassisCenterWorld);

	chassisObject.getWorldPosition(chassisWorldPosition);
	chassisObject.getWorldQuaternion(chassisWorldQuaternion);

	if (chassisSize.lengthSq() === 0) {
		chassisSize.set(1.8, 0.6, 4);
		chassisCenterWorld.copy(chassisWorldPosition);
	}

	inverseChassisQuaternion.copy(chassisWorldQuaternion).invert();
	chassisCenterOffsetLocal
		.copy(chassisCenterWorld)
		.sub(chassisWorldPosition)
		.applyQuaternion(inverseChassisQuaternion);

	const halfTrackFront = Math.max(0.5, chassisSize.x * 0.35);
	const halfTrackBack = Math.max(0.5, chassisSize.x * 0.35);
	const axisHeightFront = -Math.max(0.05, chassisSize.y * 0.35);
	const axisHeightBack = -Math.max(0.05, chassisSize.y * 0.35);
	const axisFrontPos = chassisSize.z * 0.4;
	const axisBackPos = -chassisSize.z * 0.4;
	const centerOfMassDrop = options.chassisCenterOfMassDrop; // Не ограничиваем искусственно

	chassisBodyOriginOffsetLocal.copy(chassisCenterOffsetLocal);
	chassisBodyOriginOffsetLocal.y -= centerOfMassDrop;
	chassisBodyOriginWorld
		.copy(chassisBodyOriginOffsetLocal)
		.applyQuaternion(chassisWorldQuaternion)
		.add(chassisWorldPosition);

	const wheelSpecs = [
		buildWheelSpec({
			chassisObject,
			chassisWorldPosition,
			inverseChassisQuaternion,
			name: options.wheelFrontLeftName,
			fallbackRadius: options.wheelRadiusFront,
			fallbackWidth: options.wheelWidthFront,
			fallbackConnection: { x: halfTrackFront, y: axisHeightFront, z: axisFrontPos },
			isFront: true,
			verticalOffset: options.suspensionRestLength * 0.5,
		}),
		buildWheelSpec({
			chassisObject,
			chassisWorldPosition,
			inverseChassisQuaternion,
			name: options.wheelFrontRightName,
			fallbackRadius: options.wheelRadiusFront,
			fallbackWidth: options.wheelWidthFront,
			fallbackConnection: { x: -halfTrackFront, y: axisHeightFront, z: axisFrontPos },
			isFront: true,
			verticalOffset: options.suspensionRestLength * 0.5,
		}),
		buildWheelSpec({
			chassisObject,
			chassisWorldPosition,
			inverseChassisQuaternion,
			name: options.wheelBackLeftName,
			fallbackRadius: options.wheelRadiusBack,
			fallbackWidth: options.wheelWidthBack,
			fallbackConnection: { x: halfTrackBack, y: axisHeightBack, z: axisBackPos },
			isFront: false,
			verticalOffset: options.suspensionRestLength * 0.5,
		}),
		buildWheelSpec({
			chassisObject,
			chassisWorldPosition,
			inverseChassisQuaternion,
			name: options.wheelBackRightName,
			fallbackRadius: options.wheelRadiusBack,
			fallbackWidth: options.wheelWidthBack,
			fallbackConnection: { x: -halfTrackBack, y: axisHeightBack, z: axisBackPos },
			isFront: false,
			verticalOffset: options.suspensionRestLength * 0.5,
		}),
	];

	return {
		chassisObject,
		wheelMeshes: wheelSpecs.map((item) => item.mesh),
		chassisCenterOffsetLocal,
		chassisBodyOriginOffsetLocal,
		vehicleSpec: {
			chassis: {
				halfExtents: {
					x: Math.max(0.1, chassisSize.x * 0.5 * options.chassisColliderScaleX),
					y: Math.max(0.05, chassisSize.y * 0.5 * options.chassisColliderScaleY),
					z: Math.max(0.1, chassisSize.z * 0.5 * options.chassisColliderScaleZ),
				},
				// Lower COM for better stability by shifting the collision shape up
				// in compound local space.
				centerOffset: { x: 0, y: centerOfMassDrop, z: 0 },
				initialTransform: {
					position: {
						x: chassisBodyOriginWorld.x,
						y: chassisBodyOriginWorld.y,
						z: chassisBodyOriginWorld.z,
					},
					quaternion: {
						x: chassisWorldQuaternion.x,
						y: chassisWorldQuaternion.y,
						z: chassisWorldQuaternion.z,
						w: chassisWorldQuaternion.w,
					},
				},
			},
			// Wheel connection points must be relative to the body origin
			// (geometric center), so subtract chassisCenterOffsetLocal.
			wheels: wheelSpecs.map((item) => ({
				name: item.name,
				isFront: item.isFront,
				radius: item.radius,
				width: item.width,
				connection: {
					x: item.connection.x - chassisCenterOffsetLocal.x,
					y: item.connection.y - chassisCenterOffsetLocal.y + centerOfMassDrop,
					z: item.connection.z - chassisCenterOffsetLocal.z,
				},
				wheelObjectUuid: item.mesh?.uuid,
				wheelObject: item.mesh,
			})),
		},
	};
}

function buildWheelSpec(params) {
	const mesh = findWheelMeshByName(params.chassisObject, params.name);
	if (!mesh) {
		console.warn(`Vehicle Controller: Wheel mesh "${params.name}" not found, using fallback.`);
		return {
			name: params.name,
			mesh: null,
			isFront: params.isFront,
			radius: params.fallbackRadius,
			width: params.fallbackWidth,
			connection: {
				x: params.fallbackConnection.x,
				y: params.fallbackConnection.y + params.verticalOffset,
				z: params.fallbackConnection.z,
			},
		};
	}

	const inferred = inferWheelDimensions(mesh, params.fallbackRadius, params.fallbackWidth);
	const connection = inferWheelConnectionPoint(
		mesh,
		params.fallbackConnection,
		params.chassisWorldPosition,
		params.inverseChassisQuaternion,
	);

	return {
		name: params.name,
		mesh,
		isFront: params.isFront,
		radius: inferred.radius,
		width: inferred.width,
		connection: {
			x: connection.x,
			y: connection.y + params.verticalOffset,
			z: connection.z,
		},
	};
}

function findWheelMeshByName(chassisObject, name) {
	if (!chassisObject || !name) {
		return null;
	}
	return chassisObject.getObjectByName(name) || null;
}

function inferWheelDimensions(mesh, fallbackRadius, fallbackWidth) {
	const wheelBounds = new THREE.Box3();
	const wheelSize = new THREE.Vector3();
	wheelBounds.setFromObject(mesh);
	wheelBounds.getSize(wheelSize);

	if (wheelSize.lengthSq() === 0) {
		return {
			radius: fallbackRadius,
			width: fallbackWidth,
		};
	}

	const dimensions = [wheelSize.x, wheelSize.y, wheelSize.z].sort((a, b) => a - b);
	const inferredWidth = dimensions[0] > 0 ? dimensions[0] : fallbackWidth;
	const inferredRadius = dimensions[2] > 0 ? dimensions[2] * 0.5 : fallbackRadius;

	return {
		radius: inferredRadius,
		width: inferredWidth,
	};
}

function inferWheelConnectionPoint(mesh, fallbackConnection, chassisWorldPosition, inverseChassisQuaternion) {
	const wheelWorldPos = new THREE.Vector3();
	const wheelLocalPosition = new THREE.Vector3();
	const wheelConnectionPoint = new THREE.Vector3();
	mesh.getWorldPosition(wheelWorldPos);
	wheelLocalPosition
		.copy(wheelWorldPos)
		.sub(chassisWorldPosition)
		.applyQuaternion(inverseChassisQuaternion);

	wheelConnectionPoint.copy(wheelLocalPosition);

	if (!Number.isFinite(wheelConnectionPoint.x)
		|| !Number.isFinite(wheelConnectionPoint.y)
		|| !Number.isFinite(wheelConnectionPoint.z)) {
		wheelConnectionPoint.set(
			fallbackConnection.x,
			fallbackConnection.y,
			fallbackConnection.z,
		);
	}

	return wheelConnectionPoint;
}

function toVehicleOptions(options) {
	return {
		mass: options.chassisMass,
		suspensionStiffness: options.suspensionStiffness,
		suspensionDamping: options.suspensionDamping,
		suspensionCompression: options.suspensionCompression,
		suspensionRestLength: options.suspensionRestLength,
		rollInfluence: options.rollInfluence,
		wheelFriction: options.wheelFriction,
		maxEngineForce: options.maxEngineForce,
		maxBrakeForce: options.maxBrakeForce,
		maxSteerAngle: options.maxSteerAngle,
		throttleDeadzone: options.throttleDeadzone,
		steerDeadzone: options.steerDeadzone,
		invertThrottle: options.invertThrottle,
		invertSteer: options.invertSteer,
	};
}

function applyVehiclePhysicsConfig(vehicleSpec, chassisCenterOffsetLocal) {
	// Chassis: body is at geometric center, so anchorOffset shifts visual
	// back from geomCenter to the Object3D pivot (same pattern as addBox).
	setObjectAnchorOffset(vehicleSpec.chassisObject, chassisCenterOffsetLocal);
	setObjectAnchorScale(vehicleSpec.chassisObject);
	// Wheels: body transform IS the wheel center, no anchorOffset needed.
	for (const wheel of vehicleSpec.wheels || []) {
		setObjectAnchorScale(wheel?.wheelObject);
	}
}

function setObjectAnchorOffset(object, offset) {
	const physicsConfig = object.userData.physics || {};
	object.userData.physics = {
		...physicsConfig,
		anchorOffset: { x: offset.x, y: offset.y, z: offset.z },
	};
}

function setObjectAnchorScale(object) {
	if (!object) {
		return;
	}
	const scale = getWorldScaleLike(object);
	const sx = Math.abs(scale.x) > 1e-6 ? scale.x : 1;
	const sy = Math.abs(scale.y) > 1e-6 ? scale.y : 1;
	const sz = Math.abs(scale.z) > 1e-6 ? scale.z : 1;

	const physicsConfig = object.userData.physics || {};
	object.userData.physics = {
		...physicsConfig,
		anchorScale: {
			x: 1 / sx,
			y: 1 / sy,
			z: 1 / sz,
		},
	};
}

function getWorldScaleLike(object) {
	const scale = new THREE.Vector3();
	object.getWorldScale(scale);
	return {
		x: scale.x,
		y: scale.y,
		z: scale.z,
	};
}
