/*
attributes = {
    triggerDistance: number, // Distance to the player to confirm guilt (usually 4-6 meters)
    cooldown: number,        // Cooldown between crime event generation (seconds)
}
*/
const script = this;

const EVENTS = {
    CRIME_POLICE_HIT: 'crime:police_hit'
};

const defaults = {
    triggerDistance: 5.0,
    cooldown: 5.0,
};

let gameManager = null;
let listenerIds = [];
let cooldownTimer = 0;

script.init = function(game) {
    gameManager = game;

    // Listen for physical collisions with the player (when the player is on foot)
    // 0 = COLLISION_TYPE.WITH_PLAYER
    listenerIds.push(
        gameManager.collisionDetector.addListener(
            script.target,
            { type: 0, callback: onCollision },
            true
        )
    );

    // Listen for collisions with all objects (to catch hits from the player's car)
    // 1 = COLLISION_TYPE.WITH_COLLIDABLE_OBJECTS
    listenerIds.push(
        gameManager.collisionDetector.addListener(
            script.target,
            { type: 1, callback: onCollision },
            true
        )
    );
};

script.dispose = function() {
    if (gameManager?.collisionDetector) {
        listenerIds.forEach(id => {
            gameManager.collisionDetector.deleteListener(script.target, id);
        });
    }
    listenerIds = [];
};

script.update = function(deltaTime) {
    if (cooldownTimer > 0) {
        cooldownTimer -= deltaTime;
    }
};

function onCollision() {
    if (cooldownTimer > 0) return;
    console.warn("[Police Car] Collision detected, checking if it's the player...");

    const player = gameManager.player;
    if (!player) return;

    // Get world positions
    const policePos = new THREE.Vector3();
    script.target.getWorldPosition(policePos);

    const playerPos = new THREE.Vector3();
    player.getWorldPosition(playerPos);

    // Because AmmoPhysics does not pass the collision partner in the callback for type=1,
    // we verify by distance. If the player (or their car, since the player is attached to the seat)
    // is close enough to the police car, we count this as the player colliding with the police.
    const dist = policePos.distanceTo(playerPos);
    const triggerDist = script.attributes?.triggerDistance ?? defaults.triggerDistance;

    if (dist <= triggerDist) {
        console.warn("[Police Crime] The player crashed into a police car!");

        EventBus.instance.send(EVENTS.CRIME_POLICE_HIT, {
            suspectId: player.uuid,
            policeVehicle: script.target,
        });

        cooldownTimer = script.attributes?.cooldown ?? defaults.cooldown;
    }
}