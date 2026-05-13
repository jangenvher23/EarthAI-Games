const script = this;

const SENSITIVITY_SCALE = 0.0004; // Scale factor to convert human-friendly sensitivity to usable value
const DEG_TO_RAD = Math.PI / 180;

let gameManager;
let camera;
let followTarget = null;

let isLocked = false;
let yaw = Math.PI; // Start looking at the back of the character
let pitch = 0.3;   // Slight angle from above
let currentDistance = 3.5; // Runtime interpolated distance

let eventTokens = [];
let rotationImpulses = []; // Active rotation impulses

const raycaster = new THREE.Raycaster();
const targetPositionTmp = new THREE.Vector3();
const targetWorldPositionTmp = new THREE.Vector3();
const cameraOffsetTmp = new THREE.Vector3();
const lookTargetTmp = new THREE.Vector3();
const desiredPosition = new THREE.Vector3();
const rayDir = new THREE.Vector3();
const sphereTmp = new THREE.Sphere();
const candidates = []; // Reusable array for raycast candidates

// Define default configuration
const defaults = {
    sensitivity: 5,  // Human-friendly scale (1-100)
    distance: 3.5,
    height: 1.5,      // Height of the pivot point on character
    sideOffset: 0.0,  // Horizontal shift (shoulder view)
    minPitch: -60,    // degrees
    maxPitch: 60,     // degrees
    lockPointerOnStart: true, // Whether to capture the mouse on click
	collisionEnabled: true, // Enable camera collision detection
    minDistance: 0.5, // Minimum camera distance from pivot
    collisionPadding: 0.2, // Buffer distance from wall
    recoverySpeed: 3.5, // Speed of camera returning to normal distance (approx. seconds to recovery)
    rotateCharacterWithCamera: false, // Whether to rotate character to face camera direction
    characterRotationSpeed: 10.0 // Speed of character rotation interpolation
};

// region Script Methods

script.init = function(game) {
    console.warn("CameraControl script initialized with attributes:", script.attributes);
    gameManager = game;
    camera = game.camera;
    followTarget = null;

    script.erth.store.set('CameraControl', script);
    
    // Отключаем стандартную камеру движка, чтобы она не мешала нашей
    if (gameManager.cameraControl) {
        gameManager.cameraControl.pause();
    }

	listenEvents();
    alignToTargetDirection();
};

script.update = function(deltaTime) {
    // Принудительно держим дефолтную камеру выключенной (иногда движок может ее включить сам)
    if (gameManager.cameraControl && !gameManager.cameraControl.isPaused) {
        gameManager.cameraControl.pause();
    }
    
    // Обновляем ссылку на активную камеру (в мультиплеере она может поменяться)
    if (gameManager.camera) {
        camera = gameManager.camera;
    }

	const target = getFollowTarget();
	if (!target) {
		return;
	}

    // 1. Apply rotation impulses (recoil goes UP, so invert pitch)
    const impulses = updateRotationImpulses(deltaTime);
    pitch -= impulses.pitch; // Inverted: positive recoil = camera up = look down
    yaw += impulses.yaw;

    // 2. Calculate the pivot point (target position + height offset)
    const height = script.attributes.height ?? defaults.height;
    target.getWorldPosition(targetWorldPositionTmp);
    targetPositionTmp.copy(targetWorldPositionTmp);
    targetPositionTmp.y += height;

    // 3. Calculate camera position using spherical coordinates logic
    const distance = script.attributes.distance ?? defaults.distance;
    const sideOffset = script.attributes.sideOffset ?? defaults.sideOffset;
    
    // Polar to Cartesian conversion
    // Horizontal rotation (yaw) and Vertical rotation (pitch)
    const hDistance = distance * Math.cos(pitch);
    
    cameraOffsetTmp.x = hDistance * Math.sin(yaw);
    cameraOffsetTmp.y = distance * Math.sin(pitch);
    cameraOffsetTmp.z = hDistance * Math.cos(yaw);

    // Calculate Right vector relative to yaw for the horizontal offset
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    // 4. Calculate Ideal Position: Target + Rotation Offset + Side Offset
    desiredPosition.copy(targetPositionTmp);
    desiredPosition.add(cameraOffsetTmp);
    desiredPosition.x += rightX * sideOffset;
    desiredPosition.z += rightZ * sideOffset;
    
    // Calculate direction and max distance from pivot to ideal position
    rayDir.subVectors(desiredPosition, targetPositionTmp);
    const maxDistance = rayDir.length();
    rayDir.normalize();

    // 5. Resolve Collision
	const collisionEnabled = script.attributes.collisionEnabled ?? defaults.collisionEnabled;
	let finalDistance = maxDistance;
	
	if (collisionEnabled) {
    	finalDistance = getCameraCollisionDistance(targetPositionTmp, rayDir, maxDistance);
	}
	
	// 6. Smoothing (Recovery)
    const recoverySpeed = script.attributes.recoverySpeed ?? defaults.recoverySpeed;

    if (finalDistance < currentDistance) {
        currentDistance = finalDistance;
    } else {
        currentDistance = THREE.MathUtils.lerp(currentDistance, finalDistance, deltaTime * recoverySpeed);
    }
    
    // 7. Apply Position
    camera.position.copy(targetPositionTmp).add(rayDir.multiplyScalar(currentDistance));

    // 8. Look at the pivot point
    // Scale side offset influence by the distance ratio to keep looking forward when zoomed in tight
    const ratio = currentDistance / maxDistance;
    
    lookTargetTmp.copy(targetPositionTmp);
    lookTargetTmp.x += rightX * sideOffset * ratio;
    lookTargetTmp.z += rightZ * sideOffset * ratio;

    camera.lookAt(lookTargetTmp);

    // 9. Rotate character to face camera direction if enabled
    const rotateCharacter = script.attributes.rotateCharacterWithCamera ?? defaults.rotateCharacterWithCamera;
    if (rotateCharacter && target) {
        rotateCharacterToCamera(deltaTime);
    }
};

script.dispose = function() {
	unlistenEvents();
	unlockPointer();
	script.erth.store.delete('CameraControl');
};

// region Helper Functions

function listenEvents() {
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('click', onClick);

	eventTokens.push(EventBus.instance.subscribe("camera:pointer_lock", lockPointer));
	eventTokens.push(EventBus.instance.subscribe("camera:pointer_unlock", unlockPointer));
	eventTokens.push(EventBus.instance.subscribe("camera:addRotationImpulse", addRotationImpulse));
	eventTokens.push(EventBus.instance.subscribe("camera:set_follow_target", (msg, data) => setFollowTarget(data?.target ?? null)));
	eventTokens.push(EventBus.instance.subscribe("camera:reset_follow_target", () => setFollowTarget(null)));
	eventTokens.push(EventBus.instance.subscribe("camera:update_settings", (msg, data) => {
		if (!data) return;
		if (data.distance !== undefined) script.attributes.distance = data.distance;
		if (data.sensitivity !== undefined) script.attributes.sensitivity = data.sensitivity;
		if (data.sideOffset !== undefined) script.attributes.sideOffset = data.sideOffset;
		if (data.rotateCharacterWithCamera !== undefined) script.attributes.rotateCharacterWithCamera = data.rotateCharacterWithCamera;
	}));
}

function unlistenEvents() {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    document.removeEventListener('click', onClick);

    eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
    eventTokens = [];
}

function lockPointer() {
	if (!isLocked) {
		document.body.requestPointerLock();
	}
}

function unlockPointer() {
	if (isLocked) {
		document.exitPointerLock();
	}
}

function alignToTargetDirection() {
	const target = getFollowTarget();
	if (!target) {
		return;
	}

    // Use the target's world forward direction
    const dir = new THREE.Vector3();
    target.getWorldDirection(dir); // points in the forward direction

    // Compute yaw from forward vector and place camera behind the character
    const targetYaw = Math.atan2(dir.x, dir.z);
    yaw = targetYaw + Math.PI; // put camera behind the forward direction
}

function getCameraCollisionDistance(origin, dir, maxDistance) {
    raycaster.set(origin, dir);
    raycaster.far = maxDistance;

    // Optimization: Collect only nearby candidates
    // Radius is based on the maximum possible distance from pivot
    const distance = script.attributes.distance ?? defaults.distance;
    const searchRadius = distance + 1.0; 
    
    candidates.length = 0; // Clear previous candidates
    if (gameManager.scene) {
        collectCandidates(gameManager.scene, origin, searchRadius);
    }
    
    // If no potential obstacles, return original target
    if (candidates.length === 0) {
		return maxDistance;
	}

    // Raycast against filtered list
    // Use true for recursive if we collected roots (but we collect meshes, so false)
    const intersects = raycaster.intersectObjects(candidates, false);

    let finalDistance = maxDistance;
    const padding = script.attributes.collisionPadding ?? defaults.collisionPadding;
    const minDist = script.attributes.minDistance ?? defaults.minDistance;

    for (const hit of intersects) {
        // Double check visibility/trigger in case state changed or was missed
        if (hit.object.userData?.isTrigger) continue;
        
        finalDistance = Math.max(minDist, hit.distance - padding);
        break; // Closest hit dictates distance
    }
    
    return finalDistance;
}

function collectCandidates(node, center, radius) {
    const target = getFollowTarget();
    if (!node.visible || node === target) {
		return;
	}
    
    if (node.isMesh) {
        if (hasTag(node, "no_camera_collision")) {
			return;
		}
        
        // Bounding sphere check in world space
        if (!node.geometry.boundingSphere) {
			node.geometry.computeBoundingSphere();
		}
        
        // We reuse a global temp sphere to avoid GC
        sphereTmp.copy(node.geometry.boundingSphere);
        sphereTmp.applyMatrix4(node.matrixWorld);

        // Check if object is within interaction radius of camera pivot
        const distToCenter = center.distanceTo(sphereTmp.center);
        if (distToCenter <= radius + sphereTmp.radius) {
            candidates.push(node);
        }
    }

    if (node.children) {
        for (let i = 0; i < node.children.length; i++) {
            collectCandidates(node.children[i], center, radius);
        }
    }
}

function hasTag(object, tag) {
	if (!object.userData || !object.userData.tags) {
		return false;
	}
	return object.userData.tags.includes(tag);
}

function rotateCharacterToCamera(deltaTime) {
    const target = getFollowTarget();
    if (!target) {
        return;
    }

    // Target rotation is opposite of camera yaw (character looks where camera looks)
    const targetRotation = yaw - Math.PI;
    
    // Apply rotation instantly using quaternion (compatible with physics)
    const targetQuaternion = new THREE.Quaternion();
    targetQuaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), targetRotation);
    
    gameManager.physics.setRotation(target.uuid, targetQuaternion);
}

function setFollowTarget(target) {
    followTarget = target || null;
    alignToTargetDirection();
}

function getFollowTarget() {
    if (followTarget) {
        return followTarget;
    }
    
    // Если явно никто не назначен, следим за локальным игроком
    return gameManager?.player || null;
}

function addRotationImpulse(msg, data) {
	if (!data) {
        return;
    }
	
	rotationImpulses.push({
		pitch: (data.pitch ?? 0) * DEG_TO_RAD,
		yaw: (data.yaw ?? 0) * DEG_TO_RAD,
		recovery: data.recovery ?? 5.0
	});
}

function updateRotationImpulses(deltaTime) {
	let totalPitch = 0;
	let totalYaw = 0;
	
	for (let i = rotationImpulses.length - 1; i >= 0; i--) {
		const impulse = rotationImpulses[i];
		
		// Accumulate current impulse values
		totalPitch += impulse.pitch;
		totalYaw += impulse.yaw;
		
		// Smoothly decay impulses to zero
		const decay = Math.min(1.0, impulse.recovery * deltaTime);
		impulse.pitch = THREE.MathUtils.lerp(impulse.pitch, 0, decay);
		impulse.yaw = THREE.MathUtils.lerp(impulse.yaw, 0, decay);
		
		// Remove completed impulses
		const threshold = 0.0001;
		if (Math.abs(impulse.pitch) < threshold && Math.abs(impulse.yaw) < threshold) {
			rotationImpulses.splice(i, 1);
		}
	}
	
	return { pitch: totalPitch, yaw: totalYaw };
}

// region Event Handlers

function onMouseMove(event) {
    if (!isLocked) {
		return;
	}

    // Get sensitivity and apply a scaling factor for human-friendly numbers
    const rawSensitivity = script.attributes.sensitivity ?? defaults.sensitivity;
    const sensitivity = rawSensitivity * SENSITIVITY_SCALE;
    
    // Update rotation angles based on mouse movement
    yaw -= event.movementX * sensitivity;
    pitch += event.movementY * sensitivity; // Fixed: mouse down = camera up = look down

    // Clamp pitch to prevent camera flipping or going under ground too much
    const minPitchDeg = script.attributes.minPitch ?? defaults.minPitch;
    const maxPitchDeg = script.attributes.maxPitch ?? defaults.maxPitch;
    pitch = Math.max(minPitchDeg * DEG_TO_RAD, Math.min(maxPitchDeg * DEG_TO_RAD, pitch));
}

function onPointerLockChange() {
    isLocked = (document.pointerLockElement === document.body);
}

function onClick() {
    const lockPointerOnStart = script.attributes.lockPointerOnStart ?? defaults.lockPointerOnStart;
    if (lockPointerOnStart) {
		lockPointer();
    }
}
