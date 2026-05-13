// Mario5 Bob Lambda
// Gentle vertical bobbing. Use for floating coins and power-ups.

let _elapsed = 0;

function update(deltaTime) {
    if (!deltaTime) deltaTime = 0.016;
    _elapsed += deltaTime;

    this.processObjects(deltaTime, function (object, data, dt) {
        let amplitude = data.amplitude || 0.3;
        let frequency = data.frequency || 2;
        let phase = data.phase || 0;

        if (data._baseY === undefined) {
            data._baseY = object.position.y;
        }

        object.position.y = data._baseY +
            Math.sin(_elapsed * frequency * Math.PI * 2 + phase) * amplitude;
    });
}
