/*
attributes = {
    teleportTargetUuid: string, // UUID of the object to teleport to
    triggerOnCollision: boolean // Whether to teleport when the player collides with this object (default: true)
}
*/

const script = this;

const EVENTS = {
    // incoming events
    ACTIVATE: 'teleport:activate', // Event to trigger teleportation via interactable

    // outgoing events
    ON_ACTIVATED: 'teleport:on_activated' // Event sent after teleportation with { target: teleportTarget }
};

const defaults = {
    triggerOnCollision: true
};

let gameManager = null;
let collisionListenerId = null;

script.init = function(game) {
    gameManager = game;
    updateCollisionListener();
};

script.dispose = function() {
    removeCollisionListener();
    gameManager = null;
};

script.onAttributesUpdated = function() {
    updateCollisionListener();
};

script.onEvent = function(msg, data) {
    if (msg === EVENTS.ACTIVATE) {
        teleportPlayer();
    }
};

function updateCollisionListener() {
    const triggerOnCollision = script.attributes?.triggerOnCollision ?? defaults.triggerOnCollision;
    
    if (triggerOnCollision) {
        if (!collisionListenerId) {
            // 0 = COLLISION_TYPE.WITH_PLAYER
            collisionListenerId = gameManager.collisionDetector.addListener(
                script.target,
                {
                    type: 0,
                    callback: onCollision,
                    useBoundingBoxes: true,
                },
                true
            );
        }
    } else {
        removeCollisionListener();
    }
}

function removeCollisionListener() {
    if (collisionListenerId && gameManager?.collisionDetector) {
        gameManager.collisionDetector.deleteListener(script.target, collisionListenerId);
        collisionListenerId = null;
    }
}

function onCollision() {
    teleportPlayer();
}

function teleportPlayer() {
    const targetUuid = script.attributes?.teleportTargetUuid;
    if (!targetUuid) {
        console.warn("[Teleport] No teleportTargetUuid specified in attributes.");
        return;
    }

    const teleportTarget = gameManager.scene?.getObjectByProperty("uuid", targetUuid);
    const player = gameManager.player;

    if (!teleportTarget) {
        console.warn(`[Teleport] Target object with UUID ${targetUuid} not found.`);
        return;
    }

    if (!player) return;

    const characterBehaviors = gameManager.behaviorManager?.getTargetBehaviorsById(player, "character");
    if (!characterBehaviors || characterBehaviors.length === 0) {
        console.warn("[Teleport] No character behavior found on player.");
        return;
    }

    const characterBehavior = characterBehaviors[0];

    if (gameManager.cameraControl) {
        gameManager.cameraControl.resetCamera();
    }

    const position = new THREE.Vector3();
    teleportTarget.getWorldPosition(position);

    const quaternion = new THREE.Quaternion();
    teleportTarget.getWorldQuaternion(quaternion);
    
    const rotationEuler = new THREE.Euler();
    rotationEuler.setFromQuaternion(quaternion);

    characterBehavior.setPosition(position);
    characterBehavior.setAngle(rotationEuler.y);

    // send local event that teleportation has occurred
    gameManager.behaviorManager?.sendEventToObjectBehaviors(script.target, EVENTS.ON_ACTIVATED, { target: teleportTarget });
}
