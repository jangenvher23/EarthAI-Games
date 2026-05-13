// Mario5 Patrol Lambda
// Moves objects back and forth. Great for platforms and hazards.

function update(deltaTime) {
    if (!deltaTime) deltaTime = 0.016;

    this.processObjects(deltaTime, function (object, data, dt) {
        let axis = data.axis || "x";
        let speed = data.speed || 2;
        let distance = data.distance || 3;
        let pause = data.pause || 0;

        // Store base position and direction on first frame
        if (data._baseX === undefined) {
            data._baseX = object.position.x;
            data._baseY = object.position.y;
            data._baseZ = object.position.z;
            data._dir = 1;
            data._pauseTimer = 0;
        }

        // Handle pause at endpoints
        if (data._pauseTimer > 0) {
            data._pauseTimer -= dt;
            return;
        }

        // Move along axis
        let baseVal, currentVal;
        if (axis === "x") {
            baseVal = data._baseX;
            currentVal = object.position.x;
        } else if (axis === "y") {
            baseVal = data._baseY;
            currentVal = object.position.y;
        } else {
            baseVal = data._baseZ;
            currentVal = object.position.z;
        }

        let offset = currentVal - baseVal;
        if (Math.abs(offset) >= distance) {
            data._dir *= -1;
            data._pauseTimer = pause;
        }

        let delta = speed * data._dir * dt;
        if (axis === "x") object.position.x += delta;
        else if (axis === "y") object.position.y += delta;
        else object.position.z += delta;
    });
}
