// Mario5 Scroll Texture Lambda
// Scrolls UV offsets for animated water/lava/clouds.

function update(deltaTime) {
    if (!deltaTime) deltaTime = 0.016;

    this.processObjects(deltaTime, function (object, data, dt) {
        let scrollU = data.scrollU || 0.5;
        let scrollV = data.scrollV || 0;

        if (object.material && object.material.map) {
            object.material.map.offset.x += scrollU * dt;
            object.material.map.offset.y += scrollV * dt;
        }
    });
}
