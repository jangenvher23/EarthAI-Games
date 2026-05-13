// TR Wheel Spin — per-wheel rotation and front-wheel steering
// Reads tr_speed and tr_steering from erth.store

let game;

const _euler = new THREE.Euler();
let spinAngle = 0;

function init(game) {
  spinAngle = 0;
}

function update(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  const speed = this._game.store.get('tr_speed') || 0;
  const steering = this._game.store.get('tr_steering') || 0;
  const spinMul = this.attributes.spinMultiplier;
  const steerMul = this.attributes.steerMultiplier;

  // Accumulate spin angle based on speed and default wheel radius
  spinAngle += speed * deltaTime * spinMul / 0.3;

  // Iterate all registered wheel objects
  const objects = this.registeredObjects;
  for (let i = 0; i < objects.length; i++) {
    const target = objects[i];
    const data = target._trWheelData;
    if (!data) continue;

    const radius = data.wheelRadius || 0.3;
    const flipSign = data.flipSide ? -1 : 1;

    // Compute spin for this wheel's radius
    const wheelSpin = speed * deltaTime * spinMul / radius;
    target._trSpinAccum = (target._trSpinAccum || 0) + wheelSpin;

    // Apply rotation
    _euler.set(target._trSpinAccum, 0, 0, 'YXZ');

    if (data.isFrontWheel) {
      _euler.y = steering * steerMul * flipSign;
    }

    target.rotation.set(_euler.x, _euler.y, _euler.z);

    // Flip side via scale
    if (data.flipSide) {
      target.scale.x = -Math.abs(target.scale.x);
    }
  }
}

function onObjectAdded(target, componentData) {
  target._trWheelData = componentData;
  target._trSpinAccum = 0;
}

function onObjectRemoved(target) {
  delete target._trWheelData;
  delete target._trSpinAccum;
}

function dispose() {
  spinAngle = 0;
}
