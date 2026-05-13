// Mario5 Spin Lambda
// Applies continuous rotation. Coins spin on Y, fire bars on Z.

function update(deltaTime) {
    if (!deltaTime) deltaTime = 0.016;

    this.processObjects(deltaTime, function (object, data, dt) {
        object.rotation.x += (data.speedX || 0) * dt;
        object.rotation.y += (data.speedY || 3) * dt;
        object.rotation.z += (data.speedZ || 0) * dt;
    });
}
