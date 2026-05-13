/**
 * Idle Animator Behavior
 * 
 * Creates procedural visual effects for objects to make them look alive.
 * Supports smooth hovering/bobbing (position), breathing (scale), and wobbling/spinning (rotation).
 */

const script = this;

// this.attributes = {
//     // Position (Hover / Bobbing)
//     position: {
//         enabled: false,
//         amplitude: { x: 0, y: 0.5, z: 0 },
//         speed: { x: 0, y: 2, z: 0 },
//         intensityMultiplier: 1,
//         speedMultiplier: 1,
//     },
//
//     // Scale (Breathing / Pulsing)
//     scale: {
//         enabled: false,
//         amplitude: { x: 0.1, y: 0.1, z: 0.1 },
//         speed: { x: 2, y: 2, z: 2 },
//         intensityMultiplier: 1,
//         speedMultiplier: 1,
//     },
//
//     // Rotation (Wobble / Spin)
//     rotation: {
//         enabled: false,
//         amplitude: { x: 0, y: 0.2, z: 0 },
//         speed: { x: 0, y: 1, z: 0 },
//         intensityMultiplier: 1,
//         speedMultiplier: 1,
//         continuousSpin: false, // If true, ignores amplitude and spins infinitely
//     },
//
//     // General
//     general: {
//         intensityMultiplier: 1,
//         speedMultiplier: 1,
//         randomizeStartOffset: true, // Desyncs the animation so multiple objects don't move identical to each other
//     },
// };

let time = 0;
let isPlaying = false;
let startOffsetOffset = 0;

// Track the offsets we've applied, so we can add differences (deltas) instead of overriding absolute values.
// This allows other scripts (like Follow Behavior) to move the object while it still wobbles relative to its real position.
const prevPosOffset = new THREE.Vector3();
const prevScaleOffset = new THREE.Vector3();
const prevRotOffset = new THREE.Euler();
const rotDeltaEuler = new THREE.Euler(0, 0, 0, 'XYZ');
const rotDeltaQuat = new THREE.Quaternion();

function applyRotationDelta(deltaX, deltaY, deltaZ) {
    if (deltaX === 0 && deltaY === 0 && deltaZ === 0) return;

    rotDeltaEuler.set(deltaX, deltaY, deltaZ, 'XYZ');
    rotDeltaQuat.setFromEuler(rotDeltaEuler);
    script.target.quaternion.multiply(rotDeltaQuat);
}

script.init = function(game) {
    // Initialization
};

script.onStart = function() {
    const general = script.attributes.general;

    // Apply random start time offset, so multiple objects don't look perfectly synchronized
    startOffsetOffset = general.randomizeStartOffset ? Math.random() * 1000 : 0;
    time = startOffsetOffset;

    // Reset offsets
    prevPosOffset.set(0, 0, 0);
    prevScaleOffset.set(0, 0, 0);
    prevRotOffset.set(0, 0, 0);

    isPlaying = true;
};

script.onStop = function() {
    restoreState();
    isPlaying = false;
};

script.dispose = function() {
    restoreState();
    isPlaying = false;
};

script.onAttributesUpdated = function() {
    if (!isPlaying) {
        const general = script.attributes.general;
        startOffsetOffset = general.randomizeStartOffset ? Math.random() * 1000 : 0;
    }
};

function restoreState() {
    if (!isPlaying) return;

    // Subtract the exact offset we added so far, returning object to its true state smoothly
    script.target.position.sub(prevPosOffset);
    script.target.scale.sub(prevScaleOffset);
    
    applyRotationDelta(-prevRotOffset.x, -prevRotOffset.y, -prevRotOffset.z);

    prevPosOffset.set(0, 0, 0);
    prevScaleOffset.set(0, 0, 0);
    prevRotOffset.set(0, 0, 0);
}

script.update = function(deltaTime) {
    if (!isPlaying) return;

    const general = script.attributes.general;
    const position = script.attributes.position;
    const scale = script.attributes.scale;
    const rotation = script.attributes.rotation;

    const globalIntensity = general.intensityMultiplier;
    const globalSpeed = general.speedMultiplier;
    const posIntensity = globalIntensity * position.intensityMultiplier;
    const posSpeed = globalSpeed * position.speedMultiplier;
    const scaleIntensity = globalIntensity * scale.intensityMultiplier;
    const scaleSpeed = globalSpeed * scale.speedMultiplier;
    const rotIntensity = globalIntensity * rotation.intensityMultiplier;
    const rotSpeed = globalSpeed * rotation.speedMultiplier;
    
    time += deltaTime;

    // --- APPLY POSITION (HOVER) ---
    if (position.enabled) {
        const newX = Math.sin(time * position.speed.x * posSpeed) * position.amplitude.x * posIntensity;
        const newY = Math.sin(time * position.speed.y * posSpeed) * position.amplitude.y * posIntensity;
        const newZ = Math.sin(time * position.speed.z * posSpeed) * position.amplitude.z * posIntensity;
        
        script.target.position.x += (newX - prevPosOffset.x);
        script.target.position.y += (newY - prevPosOffset.y);
        script.target.position.z += (newZ - prevPosOffset.z);

        prevPosOffset.set(newX, newY, newZ);
    } else if (prevPosOffset.lengthSq() > 0) {
        script.target.position.sub(prevPosOffset);
        prevPosOffset.set(0, 0, 0);
    }

    // --- APPLY SCALE (BREATHING) ---
    if (scale.enabled) {
        const newScaleX = Math.sin(time * scale.speed.x * scaleSpeed) * scale.amplitude.x * scaleIntensity;
        const newScaleY = Math.sin(time * scale.speed.y * scaleSpeed) * scale.amplitude.y * scaleIntensity;
        const newScaleZ = Math.sin(time * scale.speed.z * scaleSpeed) * scale.amplitude.z * scaleIntensity;
        
        script.target.scale.x += (newScaleX - prevScaleOffset.x);
        script.target.scale.y += (newScaleY - prevScaleOffset.y);
        script.target.scale.z += (newScaleZ - prevScaleOffset.z);

        prevScaleOffset.set(newScaleX, newScaleY, newScaleZ);
    } else if (prevScaleOffset.lengthSq() > 0) {
        script.target.scale.sub(prevScaleOffset);
        prevScaleOffset.set(0, 0, 0);
    }

    // --- APPLY ROTATION (WOBBLE OR SPIN) ---
    if (rotation.enabled) {
        let newRotX = 0;
        let newRotY = 0;
        let newRotZ = 0;

        if (rotation.continuousSpin) {
            // For continuous spin, keep accumulating based on speed and time
            newRotX = prevRotOffset.x + deltaTime * rotation.speed.x * rotSpeed;
            newRotY = prevRotOffset.y + deltaTime * rotation.speed.y * rotSpeed;
            newRotZ = prevRotOffset.z + deltaTime * rotation.speed.z * rotSpeed;
        } else {
            // Pendulum wobble using Sine wave
            newRotX = Math.sin(time * rotation.speed.x * rotSpeed) * rotation.amplitude.x * rotIntensity;
            newRotY = Math.sin(time * rotation.speed.y * rotSpeed) * rotation.amplitude.y * rotIntensity;
            newRotZ = Math.sin(time * rotation.speed.z * rotSpeed) * rotation.amplitude.z * rotIntensity;
        }
        
        applyRotationDelta(
            newRotX - prevRotOffset.x,
            newRotY - prevRotOffset.y,
            newRotZ - prevRotOffset.z
        );

        prevRotOffset.set(newRotX, newRotY, newRotZ);
    } else if (prevRotOffset.x !== 0 || prevRotOffset.y !== 0 || prevRotOffset.z !== 0) {
        applyRotationDelta(-prevRotOffset.x, -prevRotOffset.y, -prevRotOffset.z);
        prevRotOffset.set(0, 0, 0);
    }
};