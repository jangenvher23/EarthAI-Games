// ============================================================
// TR Vehicle Controller — full rally vehicle physics
// Ported from TriggerRally vehicle.js + sim.js (Z-up → Y-up)
// ============================================================

// --- Pre-allocated math objects (NEVER allocate in update) ---
let game;
let im;
let erth;
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _v5 = new THREE.Vector3();
const _v6 = new THREE.Vector3();
const _v7 = new THREE.Vector3();
const _v8 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _gravityVec = new THREE.Vector3(0, -9.81, 0);
const TWO_PI = Math.PI * 2;

// ============================================================
// Lightweight RigidBody (ported from sim.js)
// ============================================================
class RigidBody {
  constructor() {
    this.pos = new THREE.Vector3();
    this.ori = new THREE.Quaternion();
    this.linVel = new THREE.Vector3();
    this.angVel = new THREE.Vector3();
    this.angMom = new THREE.Vector3();
    this.mass = 1;
    this.angMass = new THREE.Vector3(1, 1, 1);
    this.accumForce = new THREE.Vector3();
    this.accumTorque = new THREE.Vector3();
    this.angDamping = 1e-10;
  }

  setMassCuboid(mass, halfExtents) {
    this.mass = mass;
    const hx = halfExtents.x;
    const hy = halfExtents.y;
    const hz = halfExtents.z;
    this.angMass.set(
      mass * (hy * hy + hz * hz) / 3,
      mass * (hx * hx + hz * hz) / 3,
      mass * (hx * hx + hy * hy) / 3
    );
  }

  getLocToWorldVector(localVec, out) {
    out = out || _v1;
    out.copy(localVec).applyQuaternion(this.ori);
    return out;
  }

  getWorldToLocVector(worldVec, out) {
    out = out || _v2;
    _q1.copy(this.ori).conjugate();
    out.copy(worldVec).applyQuaternion(_q1);
    return out;
  }

  getLocToWorldPoint(localPt, out) {
    out = out || _v3;
    out.copy(localPt).applyQuaternion(this.ori).add(this.pos);
    return out;
  }

  getLocLinearVel(out) {
    return this.getWorldToLocVector(this.linVel, out);
  }

  getLocAngularVel(out) {
    return this.getWorldToLocVector(this.angVel, out);
  }

  addForce(worldForce) {
    this.accumForce.add(worldForce);
  }

  addLocForce(localForce) {
    this.getLocToWorldVector(localForce, _v4);
    this.accumForce.add(_v4);
  }

  addTorque(worldTorque) {
    this.accumTorque.add(worldTorque);
  }

  addLocTorque(localTorque) {
    this.getLocToWorldVector(localTorque, _v5);
    this.accumTorque.add(_v5);
  }

  addForceAtPoint(force, worldPoint) {
    this.accumForce.add(force);
    _v6.subVectors(worldPoint, this.pos);
    _v6.cross(force);
    // cross(a,b) for torque = (point-pos) x force
    // THREE.js cross mutates in place, so we recalculate
    _v6.subVectors(worldPoint, this.pos);
    _v7.crossVectors(_v6, force);
    this.accumTorque.add(_v7);
  }

  integrate(dt) {
    // Linear: linVel += (accumForce / mass + gravity) * dt
    _v1.copy(this.accumForce).divideScalar(this.mass).add(_gravityVec).multiplyScalar(dt);
    this.linVel.add(_v1);

    // Angular: angMom += accumTorque * dt
    _v2.copy(this.accumTorque).multiplyScalar(dt);
    this.angMom.add(_v2);

    // angVel = angMom / angMass (component-wise)
    this.angVel.set(
      this.angMom.x / this.angMass.x,
      this.angMom.y / this.angMass.y,
      this.angMom.z / this.angMass.z
    );

    // Angular damping
    const dampFactor = 1 / (1 + this.angDamping * dt);
    this.angVel.multiplyScalar(dampFactor);

    // Recompute angMom from damped angVel
    this.angMom.set(
      this.angVel.x * this.angMass.x,
      this.angVel.y * this.angMass.y,
      this.angVel.z * this.angMass.z
    );

    // Position integration
    _v3.copy(this.linVel).multiplyScalar(dt);
    this.pos.add(_v3);

    // Quaternion integration: ori += 0.5 * quat(angVel) * ori * dt
    const ax = this.angVel.x;
    const ay = this.angVel.y;
    const az = this.angVel.z;
    const qx = this.ori.x;
    const qy = this.ori.y;
    const qz = this.ori.z;
    const qw = this.ori.w;

    // quat(angVel) * ori
    // Treating angVel as pure quaternion (0, ax, ay, az)
    const halfDt = 0.5 * dt;
    this.ori.x += halfDt * (ax * qw + ay * qz - az * qy);
    this.ori.y += halfDt * (ay * qw + az * qx - ax * qz);
    this.ori.z += halfDt * (az * qw + ax * qy - ay * qx);
    this.ori.w += halfDt * (-(ax * qx) - ay * qy - az * qz);

    this.ori.normalize();

    // Clear accumulators
    this.accumForce.set(0, 0, 0);
    this.accumTorque.set(0, 0, 0);
  }
}

// ============================================================
// Wheel data structure
// ============================================================
class WheelState {
  constructor(localPos, drive, turn, brake, handbrake) {
    this.localPos = new THREE.Vector3(localPos[0], localPos[1], localPos[2]);
    this.radius = 0.3;
    this.drive = drive;
    this.turn = turn;
    this.brake = brake;
    this.handbrake = handbrake;
    this.ridePos = 0;
    this.rideVel = 0;
    this.spinVel = 0;
    this.spinPos = 0;
    this.inContact = false;
    this.frictionForce = new THREE.Vector3();
    this.contactNormal = new THREE.Vector3(0, 1, 0);
    this.contactWorldPos = new THREE.Vector3();
  }
}

// ============================================================
// Powerband interpolation
// ============================================================
function samplePowerband(powerband, rpm) {
  if (rpm <= powerband[0].rpm) return powerband[0].power;
  for (let i = 1; i < powerband.length; i++) {
    if (rpm <= powerband[i].rpm) {
      const t = (rpm - powerband[i - 1].rpm) / (powerband[i].rpm - powerband[i - 1].rpm);
      return powerband[i - 1].power + t * (powerband[i].power - powerband[i - 1].power);
    }
  }
  return powerband[powerband.length - 1].power;
}

// ============================================================
// Behavior state
// ============================================================
let body = null;
let wheels = [];
let terrainBehavior = null;
let initialized = false;

// Input state
let inputAccel = 0;
let inputBrake = 0;
let inputSteerTarget = 0;
let inputSteer = 0;
let inputHandbrake = 0;

// Engine / transmission
let engineAngVel = 0;
let currentGear = 1;
let shiftTimer = 0;
const FLYWHEEL_INERTIA = 5000;
const REDLINE_RPM = 9200;
const IDLE_RPM = 800;
const MIN_SHIFT_TIME = 0.25;

// Recovery
let stuckTimer = 0;
let lastCheckpointPos = new THREE.Vector3();
let lastCheckpointOri = new THREE.Quaternion();
let hasCheckpoint = false;

// Configuration cache
let cfg_mass = 1350;
let cfg_enginePower = 130;
let cfg_suspStiffness = 120000;
let cfg_suspDamping = 20000;
let cfg_staticFriction = 1.44;
let cfg_dynamicFriction = 1.08;
let cfg_recoveryTime = 3;
let cfg_steeringRate = 4;
let cfg_hasWings = false;
let cfg_dimensions = new THREE.Vector3(1.6, 1.3, 3.5);

// Chassis clip spheres (Z-up→Y-up remapped)
let clipPoints = [];

// Transmission
let gearRatios = [3.636, 2.375, 1.761, 1.346, 0.971, 0.756];
let reverseRatio = 4.5;
let finalRatio = 5.5;

// Powerband (ArbusuG default)
let powerband = [
  { rpm: 2000, power: 0.4 },
  { rpm: 5000, power: 0.7 },
  { rpm: 8000, power: 1.0 },
  { rpm: 9000, power: 0.6 },
  { rpm: 9500, power: 0.0 }
];

// SUSP constants per-wheel (overridden from config)
const SUSP_DAMPING_1 = 500;
const WHEEL_MASS = 15;
const SUSP_MAX = 0.14;

// Keyboard state
// Gamepad support
function readGamepadInput() {
  const gamepads = window.navigator.getGamepads ? window.navigator.getGamepads() : [];
  for (let i = 0; i < gamepads.length; i++) {
    const gp = gamepads[i];
    if (!gp) continue;
    // Steering: axis 0
    const steerAxis = gp.axes[0] || 0;
    if (Math.abs(steerAxis) > 0.1) {
      inputSteerTarget = steerAxis;
    }
    // Accel: right trigger (button 7) or axis 5
    if (gp.buttons[7]) {
      inputAccel = Math.max(inputAccel, gp.buttons[7].value);
    }
    // Brake: left trigger (button 6) or axis 4
    if (gp.buttons[6]) {
      inputBrake = Math.max(inputBrake, gp.buttons[6].value);
    }
    // Handbrake: button 0 (A/X)
    if (gp.buttons[0] && gp.buttons[0].pressed) {
      inputHandbrake = 1;
    }
    break; // Use first connected gamepad
  }
}

// ============================================================
// INIT
// ============================================================
this.init = function(_game) {
    game = _game;
    im = game.inputManager;
    erth = this.erth;
  // Read attributes
  cfg_mass = this.getAttribute("mass") || 1350;
  cfg_enginePower = this.getAttribute("enginePower") || 130;
  cfg_suspStiffness = this.getAttribute("suspStiffness") || 120000;
  cfg_suspDamping = this.getAttribute("suspDamping") || 20000;
  cfg_staticFriction = this.getAttribute("staticFriction") || 1.44;
  cfg_dynamicFriction = this.getAttribute("dynamicFriction") || 1.08;
  cfg_recoveryTime = this.getAttribute("recoveryTime") || 3;
  cfg_steeringRate = this.getAttribute("steeringRate") || 4;
  cfg_hasWings = this.getAttribute("hasWings") || false;

  // Parse dimensions
  const dimStr = this.getAttribute("dimensions") || "1.6,1.3,3.5";
  const parts = dimStr.split(",").map(Number);
  cfg_dimensions.set(parts[0] || 1.6, parts[1] || 1.3, parts[2] || 3.5);

  // Apply Icarus overrides
  if (cfg_hasWings) {
    cfg_enginePower = this.getAttribute("enginePower") || 170;
    cfg_dimensions.set(
      parts[0] || 1.7,
      parts[1] || 1.3,
      parts[2] || 3.7
    );
    gearRatios = [3.454, 2.256, 1.673, 1.279, 0.922, 0.718];
  }

  // Create rigid body
  body = new RigidBody();
  body.pos.copy(this.gameObject._internal.three.position);
  body.ori.copy(this.gameObject._internal.three.quaternion);

  // Half extents (Y-up): width/2, length/2, height/2
  // Source dims are [width, height, length] in Z-up
  // After remap: halfExtents = (width/2, length/2, height/2)
  const halfExt = new THREE.Vector3(
    cfg_dimensions.x / 2,
    cfg_dimensions.z / 2,
    cfg_dimensions.y / 2
  );
  body.setMassCuboid(cfg_mass, halfExt);

  // Build wheels (Z-up→Y-up: source [x,y,z] → [x,z,y])
  // ArbusuG defaults; Icarus uses wider (0.76 vs 0.71)
  const wx = cfg_hasWings ? 0.76 : 0.71;
  wheels = [
    new WheelState([wx, 0.1, 1.2], 0.7, 0.8, 250, 0),      // FL
    new WheelState([-wx, 0.1, 1.2], 0.7, 0.8, 250, 0),     // FR
    new WheelState([wx, 0.1, -1.22], 1.0, 0, 150, 1000),    // RL
    new WheelState([-wx, 0.1, -1.22], 1.0, 0, 150, 1000)    // RR
  ];

  // Build chassis clip points (Z-up→Y-up remapped)
  // Source [x, y, z] → [x, z, y]
  const clipSrc = [
    [0.46, 0.4, 1.699],   [-0.0, 0.4, 1.699],  [-0.46, 0.4, 1.699],
    [0.46, 0.4, 1.044],
    [0.23, 0.58, 0.192],  [0.23, 0.58, -0.642], [0.23, 0.58, -1.381],
    [0.357, 0.992, -1.754],
    [-0.23, 0.58, 0.192], [-0.23, 0.58, -0.642],[-0.23, 0.58, -1.381],
    [-0.357, 0.992, -1.754],
    [-0.46, 0.4, 1.044]
  ];
  clipPoints = clipSrc.map(function(c) {
    return new THREE.Vector3(c[0], c[1], c[2]);
  });

  // Initialize engine at idle
  engineAngVel = IDLE_RPM * TWO_PI / 60;

  // Store initial position as recovery fallback
  lastCheckpointPos.copy(this.gameObject._internal.three.position);
  lastCheckpointOri.copy(this.gameObject._internal.three.quaternion);
  hasCheckpoint = true;

  // Input listeners

  // Signal ready
  this.erth.store.set("tr_vehicleReady", true);
  initialized = true;
};

// ============================================================
// FIXED UPDATE — main physics step
// ============================================================
this.fixedUpdate = function(fixedDeltaTime) {
  if (!initialized || !body) return;

  const dt = fixedDeltaTime;

  // --- Find terrain behavior (lazy) ---
  if (!terrainBehavior) {
    const found = this.erth.behaviors.findAll("tr.terrain");
    if (found && found.length > 0) {
      terrainBehavior = found[0];
    }
  }

  // =============================================
  // 1. Read input
  // =============================================
  inputAccel = 0;
  inputBrake = 0;
  inputSteerTarget = 0;
  inputHandbrake = 0;

  if ((im ? im.getMotion("forward") > 0 : false) || (im ? im.getMotion("forward") > 0 : false)) inputAccel = 1;
  if ((im ? im.getMotion("forward") < 0 : false) || (im ? im.getMotion("forward") < 0 : false)) inputBrake = 1;
  if ((im ? im.getMotion("lateral") < 0 : false) || (im ? im.getMotion("lateral") < 0 : false)) inputSteerTarget = 1;
  if ((im ? im.getMotion("lateral") > 0 : false) || (im ? im.getMotion("lateral") > 0 : false)) inputSteerTarget = -1;
  if ((im ? im.getAction("jump") : false)) inputHandbrake = 1;

  readGamepadInput();

  // Smooth steering
  const steerReturnRate = cfg_steeringRate * 2;
  if (Math.abs(inputSteerTarget) > 0.01) {
    if (inputSteer < inputSteerTarget) {
      inputSteer = Math.min(inputSteer + cfg_steeringRate * dt, inputSteerTarget);
    } else if (inputSteer > inputSteerTarget) {
      inputSteer = Math.max(inputSteer - cfg_steeringRate * dt, inputSteerTarget);
    }
  } else {
    // Return to center
    if (inputSteer > 0) {
      inputSteer = Math.max(inputSteer - steerReturnRate * dt, 0);
    } else if (inputSteer < 0) {
      inputSteer = Math.min(inputSteer + steerReturnRate * dt, 0);
    }
  }

  // =============================================
  // 2. Engine and transmission
  // =============================================
  shiftTimer -= dt;

  const currentRPM = Math.abs(engineAngVel) * 60 / TWO_PI;
  const powerFraction = samplePowerband(powerband, currentRPM);
  const maxTorque = (cfg_enginePower * 1000 * powerFraction) /
    Math.max(Math.abs(engineAngVel), IDLE_RPM * TWO_PI / 60);

  // Current gear ratio
  let totalRatio;
  if (currentGear === -1) {
    totalRatio = reverseRatio * finalRatio;
  } else {
    totalRatio = gearRatios[currentGear - 1] * finalRatio;
  }

  // Average driven wheel angular velocity
  let drivenWheelAngVel = 0;
  let drivenCount = 0;
  for (let i = 0; i < wheels.length; i++) {
    if (wheels[i].drive > 0) {
      drivenWheelAngVel += wheels[i].spinVel;
      drivenCount++;
    }
  }
  if (drivenCount > 0) drivenWheelAngVel /= drivenCount;

  // Clutch: engine tracks differential
  const diffAngVel = drivenWheelAngVel * totalRatio;
  const clutchSlip = diffAngVel - engineAngVel;
  const clutchTorque = clutchSlip * 0.5; // Smooth clutch engagement
  engineAngVel += clutchTorque * dt / FLYWHEEL_INERTIA;

  // Apply throttle torque
  const throttleTorque = inputAccel * maxTorque;
  engineAngVel += throttleTorque * dt / FLYWHEEL_INERTIA;

  // Engine braking (when throttle released)
  if (inputAccel < 0.01) {
    const brakeTorque = engineAngVel * 0.02;
    engineAngVel -= brakeTorque * dt;
  }

  // Clamp engine RPM
  const maxEngineAngVel = REDLINE_RPM * TWO_PI / 60;
  const minEngineAngVel = IDLE_RPM * TWO_PI / 60;
  if (engineAngVel > maxEngineAngVel) engineAngVel = maxEngineAngVel;
  if (engineAngVel < minEngineAngVel) engineAngVel = minEngineAngVel;

  // Distribute drive torque to wheels
  const driveTorque = throttleTorque * totalRatio;
  for (let i = 0; i < wheels.length; i++) {
    const w = wheels[i];
    if (w.drive > 0) {
      const wheelTorque = driveTorque * w.drive / drivenCount;
      w.spinVel += wheelTorque * dt / (WHEEL_MASS * w.radius * w.radius);
    }
  }

  // Auto-shift logic
  if (shiftTimer <= 0 && currentGear >= 1) {
    const rpmNow = Math.abs(engineAngVel) * 60 / TWO_PI;

    // Upshift check
    if (currentGear < gearRatios.length) {
      const nextRatio = gearRatios[currentGear] * finalRatio;
      const rpmNext = rpmNow * nextRatio / totalRatio;
      const powerNow = samplePowerband(powerband, rpmNow);
      const powerNext = samplePowerband(powerband, rpmNext);
      if (rpmNow > 6500 && powerNext * nextRatio > powerNow * totalRatio * 0.95) {
        currentGear++;
        shiftTimer = MIN_SHIFT_TIME;
        totalRatio = gearRatios[currentGear - 1] * finalRatio;
      }
    }

    // Downshift check
    if (currentGear > 1) {
      const prevRatio = gearRatios[currentGear - 2] * finalRatio;
      const rpmPrev = rpmNow * prevRatio / totalRatio;
      if (rpmNow < 3500 && rpmPrev < REDLINE_RPM) {
        currentGear--;
        shiftTimer = MIN_SHIFT_TIME;
        totalRatio = gearRatios[currentGear - 1] * finalRatio;
      }
    }
  }

  // Reverse gear: if braking while nearly stopped and moving backward
  const locVel = body.getLocLinearVel(_v8);
  if (inputBrake > 0.5 && locVel.z < 0.5 && locVel.z > -0.5 && currentGear === 1) {
    // Allow reverse by pressing brake when stopped
    // (simple automatic reverse)
  }

  // =============================================
  // 3. Wheel simulation
  // =============================================
  let anyContact = false;
  let totalDrift = 0;
  const wheelContacts = [];

  for (let wi = 0; wi < wheels.length; wi++) {
    const w = wheels[wi];

    // Steering angle for this wheel
    const steerAngle = inputSteer * w.turn * 0.5;

    // --- Suspension spring ---
    const suspForce = w.ridePos * cfg_suspStiffness;
    w.rideVel -= suspForce / WHEEL_MASS * dt;

    // Semi-implicit damping
    w.rideVel *= 1 / (1 + SUSP_DAMPING_1 * dt);

    w.ridePos += w.rideVel * dt;

    // Clamp suspension
    if (w.ridePos > SUSP_MAX) {
      w.ridePos = SUSP_MAX;
      if (w.rideVel > 0) w.rideVel = 0;
    }
    if (w.ridePos < -SUSP_MAX) {
      w.ridePos = -SUSP_MAX;
      if (w.rideVel < 0) w.rideVel = 0;
    }

    // Compute world position of contact point
    // Local contact = wheel pos + suspension offset downward + radius down
    _v1.copy(w.localPos);
    _v1.y -= w.ridePos; // suspension compresses downward
    body.getLocToWorldPoint(_v1, _v2); // _v2 = world wheel center

    const contactWorldX = _v2.x;
    const contactWorldZ = _v2.z;
    const contactWorldY = _v2.y - w.radius;

    w.contactWorldPos.set(contactWorldX, contactWorldY, contactWorldZ);

    // --- Terrain contact ---
    let terrainHeight = -Infinity;
    let terrainNormal = _v3;
    terrainNormal.set(0, 1, 0);

    if (terrainBehavior) {
      const heightData = erth.store.get("tr_terrainHeightAt");
      // Use the terrain behavior's getHeightAt via event
      game.behaviorManager.sendEventToObjectBehaviors(
        terrainBehavior.target, "getHeight",
        { x: contactWorldX, z: contactWorldZ, callbackKey: "tr_heightResult_" + wi }
      );
      const result = erth.store.get("tr_heightResult_" + wi);
      if (result) {
        terrainHeight = result.height !== undefined ? result.height : -Infinity;
        if (result.normal) {
          terrainNormal.set(result.normal.x, result.normal.y, result.normal.z);
        }
      }
    }

    w.inContact = false;
    w.contactNormal.copy(terrainNormal);
    w.frictionForce.set(0, 0, 0);

    if (contactWorldY <= terrainHeight) {
      w.inContact = true;
      anyContact = true;

      // Clip ridePos to keep wheel above terrain
      const penetration = terrainHeight - contactWorldY;
      w.ridePos -= penetration;
      if (w.rideVel < 0) w.rideVel = 0;

      // Perpendicular suspension force
      const perpForce = w.ridePos * cfg_suspStiffness + w.rideVel * cfg_suspDamping;

      // Apply suspension force at wheel world position
      _v4.copy(terrainNormal).multiplyScalar(Math.max(perpForce, 0));
      body.addForceAtPoint(_v4, _v2);

      // --- Friction model ---
      // Get velocity of body at contact point
      // v = linVel + cross(angVel, r) where r = contactPt - pos
      _v5.subVectors(_v2, body.pos);
      _v6.crossVectors(body.angVel, _v5).add(body.linVel);

      // Transform to wheel-local frame (accounting for steering)
      body.getWorldToLocVector(_v6, _v7);

      // Rotate by steering angle around Y
      if (Math.abs(steerAngle) > 0.001) {
        const cs = Math.cos(steerAngle);
        const sn = Math.sin(steerAngle);
        const lx = _v7.x;
        const lz = _v7.z;
        _v7.x = lx * cs - lz * sn;
        _v7.z = lx * sn + lz * cs;
      }

      // Lateral = x, Longitudinal = z in wheel frame
      const latVel = _v7.x;
      const longVel = _v7.z;

      // Wheel spin difference from ground speed
      const groundSpeed = longVel;
      const wheelSpeed = w.spinVel * w.radius;
      const longSlip = wheelSpeed - groundSpeed;

      // Combined slip magnitude
      const slipMag = Math.sqrt(latVel * latVel + longSlip * longSlip);

      // Apply braking
      let brakeForce = inputBrake * w.brake + inputHandbrake * w.handbrake;
      w.spinVel -= Math.sign(w.spinVel) * brakeForce * dt / (WHEEL_MASS * w.radius);

      // Friction force
      const normalForce = Math.max(perpForce, 0);
      const staticThreshold = cfg_staticFriction * normalForce;
      const dynamicLimit = cfg_dynamicFriction * normalForce;

      let frictionMag;
      if (slipMag < 0.01) {
        frictionMag = 0;
      } else if (slipMag * cfg_mass < staticThreshold) {
        // Static: full correction
        frictionMag = slipMag * cfg_mass / dt;
        if (frictionMag > staticThreshold) frictionMag = staticThreshold;
      } else {
        // Dynamic friction
        frictionMag = dynamicLimit;
      }

      // Decompose friction into lateral and longitudinal
      let latFriction = 0;
      let longFriction = 0;
      if (slipMag > 0.001) {
        latFriction = -latVel / slipMag * frictionMag;
        longFriction = -longSlip / slipMag * frictionMag;
      }

      // Feed longitudinal friction back to wheel spin
      w.spinVel += longFriction * dt / (WHEEL_MASS * w.radius);

      // Convert friction back to world frame
      // First un-rotate by steering
      let fxLocal = latFriction;
      let fzLocal = longFriction;
      if (Math.abs(steerAngle) > 0.001) {
        const cs = Math.cos(-steerAngle);
        const sn = Math.sin(-steerAngle);
        const fx2 = fxLocal * cs - fzLocal * sn;
        const fz2 = fxLocal * sn + fzLocal * cs;
        fxLocal = fx2;
        fzLocal = fz2;
      }

      // Local to world friction vector
      _v4.set(fxLocal, 0, fzLocal);
      body.getLocToWorldVector(_v4, _v5);

      // Apply friction as force at contact point
      body.addForceAtPoint(_v5, _v2);

      w.frictionForce.copy(_v5);
      totalDrift += Math.abs(latVel);
    }

    // Spin deceleration from rolling resistance and air
    w.spinVel *= 1 / (1 + 0.5 * dt);

    // Update spin position (for visual wheel rotation)
    w.spinPos += w.spinVel * dt;

    wheelContacts.push({
      worldPos: { x: w.contactWorldPos.x, y: w.contactWorldPos.y, z: w.contactWorldPos.z },
      frictionForce: { x: w.frictionForce.x, y: w.frictionForce.y, z: w.frictionForce.z },
      contactNormal: { x: w.contactNormal.x, y: w.contactNormal.y, z: w.contactNormal.z },
      inContact: w.inContact
    });
  }

  // =============================================
  // 4. Chassis clip collision
  // =============================================
  for (let ci = 0; ci < clipPoints.length; ci++) {
    body.getLocToWorldPoint(clipPoints[ci], _v1);

    let clipTerrainHeight = -Infinity;
    let clipNormal = _v2;
    clipNormal.set(0, 1, 0);

    if (terrainBehavior) {
      game.behaviorManager.sendEventToObjectBehaviors(
        terrainBehavior.target, "getHeight",
        { x: _v1.x, z: _v1.z, callbackKey: "tr_clipResult_" + ci }
      );
      const result = erth.store.get("tr_clipResult_" + ci);
      if (result) {
        clipTerrainHeight = result.height !== undefined ? result.height : -Infinity;
        if (result.normal) {
          clipNormal.set(result.normal.x, result.normal.y, result.normal.z);
        }
      }
    }

    if (_v1.y < clipTerrainHeight) {
      const pen = clipTerrainHeight - _v1.y;
      // Push body up at clip point
      const clipForce = pen * cfg_suspStiffness * 2;
      _v3.copy(clipNormal).multiplyScalar(clipForce);
      body.addForceAtPoint(_v3, _v1);

      // Damping: reduce velocity into terrain
      _v4.subVectors(_v1, body.pos);
      _v5.crossVectors(body.angVel, _v4).add(body.linVel);
      const velIntoGround = _v5.dot(clipNormal);
      if (velIntoGround < 0) {
        _v6.copy(clipNormal).multiplyScalar(-velIntoGround * cfg_mass * 0.3);
        body.addForceAtPoint(_v6, _v1);
      }
    }
  }

  // =============================================
  // 5. Aerodynamic drag
  // =============================================
  const speed = body.linVel.length();
  if (speed > 0.1) {
    _v1.copy(body.linVel).normalize().multiplyScalar(-0.5 * 1.2 * 0.45 * 2.2 * speed * speed);
    body.addForce(_v1);
  }

  // =============================================
  // 6. Integrate rigid body
  // =============================================
  body.integrate(dt);

  // =============================================
  // 7. Apply to Three.js object
  // =============================================
  this.gameObject._internal.three.position.copy(body.pos);
  this.gameObject._internal.three.quaternion.copy(body.ori);

  // =============================================
  // 8. Recovery system
  // =============================================
  if (speed < 1.0) {
    stuckTimer += dt;
    if (stuckTimer >= cfg_recoveryTime && hasCheckpoint) {
      // Recover to last checkpoint
      body.pos.copy(lastCheckpointPos);
      body.pos.y += 2.5;
      body.ori.copy(lastCheckpointOri);
      body.linVel.set(0, 0, 0);
      body.angVel.set(0, 0, 0);
      body.angMom.set(0, 0, 0);
      engineAngVel = IDLE_RPM * TWO_PI / 60;
      currentGear = 1;
      for (let i = 0; i < wheels.length; i++) {
        wheels[i].ridePos = 0;
        wheels[i].rideVel = 0;
        wheels[i].spinVel = 0;
      }
      stuckTimer = 0;
      this.gameObject._internal.three.position.copy(body.pos);
      this.gameObject._internal.three.quaternion.copy(body.ori);
    }
  } else {
    stuckTimer = 0;
  }

  // =============================================
  // 9. Write store keys for HUD / other behaviors
  // =============================================
  this.erth.store.set("tr_speed", speed);
  this.erth.store.set("tr_rpm", Math.abs(engineAngVel) * 60 / TWO_PI);
  this.erth.store.set("tr_gear", currentGear);
  this.erth.store.set("tr_steering", inputSteer);
  this.erth.store.set("tr_throttle", inputAccel);
  this.erth.store.set("tr_brake", inputBrake);
  this.erth.store.set("tr_grounded", anyContact);
  this.erth.store.set("tr_driftIntensity", totalDrift);
  this.erth.store.set("tr_wheelContacts", wheelContacts);
};

// ============================================================
// EVENT — checkpoint reached, update recovery position
// ============================================================
this.onEvent = function(msg, data) {
  if (msg === "checkpointReached" && data) {
    if (data.position) {
      lastCheckpointPos.set(data.position.x, data.position.y, data.position.z);
    }
    if (data.orientation) {
      lastCheckpointOri.set(
        data.orientation.x, data.orientation.y,
        data.orientation.z, data.orientation.w
      );
    }
    hasCheckpoint = true;
  }
  if (msg === "resetVehicle") {
    if (body && hasCheckpoint) {
      body.pos.copy(lastCheckpointPos);
      body.pos.y += 2.5;
      body.ori.copy(lastCheckpointOri);
      body.linVel.set(0, 0, 0);
      body.angVel.set(0, 0, 0);
      body.angMom.set(0, 0, 0);
      engineAngVel = IDLE_RPM * TWO_PI / 60;
      currentGear = 1;
      stuckTimer = 0;
    }
  }
};

// ============================================================
// RESET
// ============================================================
this.onReset = function() {
  if (body) {
    body.pos.copy(lastCheckpointPos);
    body.pos.y += 2.5;
    body.ori.copy(lastCheckpointOri);
    body.linVel.set(0, 0, 0);
    body.angVel.set(0, 0, 0);
    body.angMom.set(0, 0, 0);
  }
  engineAngVel = IDLE_RPM * TWO_PI / 60;
  currentGear = 1;
  inputSteer = 0;
  stuckTimer = 0;
  for (let i = 0; i < wheels.length; i++) {
    wheels[i].ridePos = 0;
    wheels[i].rideVel = 0;
    wheels[i].spinVel = 0;
    wheels[i].spinPos = 0;
  }
};

// ============================================================
// DISPOSE — cleanup
// ============================================================
this.dispose = function() {
  initialized = false;
  body = null;
  wheels = [];
  terrainBehavior = null;
  this.erth.store.delete("tr_vehicleReady");
  this.erth.store.delete("tr_speed");
  this.erth.store.delete("tr_rpm");
  this.erth.store.delete("tr_gear");
  this.erth.store.delete("tr_steering");
  this.erth.store.delete("tr_throttle");
  this.erth.store.delete("tr_brake");
  this.erth.store.delete("tr_grounded");
  this.erth.store.delete("tr_driftIntensity");
  this.erth.store.delete("tr_wheelContacts");
};
