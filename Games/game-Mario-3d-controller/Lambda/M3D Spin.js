// M3D Spin Lambda
// Continuous rotation. Coins spin on Y axis.

function update(deltaTime) {
    if (!deltaTime) deltaTime = 0.016;

    this.processObjects(deltaTime, function (object, data, dt) {
        object.rotation.x += (data.speedX || 0) * dt;
        object.rotation.y += (data.speedY || 3) * dt;
        object.rotation.z += (data.speedZ || 0) * dt;
    });
}
