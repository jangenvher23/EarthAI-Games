/*
attributes = {
    speed: number,
    lifetime: number
}
*/

const script = this;

const defaults = {
    speed: 10,
    lifetime: 5
};

let lifeTimer = 0;

script.init = function(game) {
	console.warn("Ammo script initialized", script.attributes);
    lifeTimer = script.attributes.lifetime || defaults.lifetime;
}

script.dispose = function() {
    
}

script.update = function(deltaTime) {
    const speed = script.attributes.speed || defaults.speed;
    
    script.target.translateZ(speed * deltaTime);

    // Handle Lifetime
    lifeTimer -= deltaTime;
    if (lifeTimer <= 0) {
        destroy();
    }
}

function destroy() {
    if (script.target) {
        if (script.target.parent) {
            script.target.parent.remove(script.target);
        }
        // If there's a pooling system, return to pool here instead.
        // For minimal code: just remove from parent.
    }
}

script.onAttributesUpdated = function() {

}

script.onEvent = function(msg, data) {

}

