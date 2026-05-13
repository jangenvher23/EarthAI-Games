// Source constants (verbatim from Player.ts)
let game;
const RADIUS = 0.5;
const LINEAR_DAMPING = 0.35;
const ANGULAR_DAMPING = 0.6;
const LIN_VEL_STRENGTH = 35;
const ANG_VEL_STRENGTH = 25;
const JUMP_IMPULSE_Y = 75;
const JUMP_BUFFER_DURATION = 0.2;
const MAX_CONSECUTIVE_JUMPS = 2;
const JUMP_CUT_MULTIPLIER = 0.25;
const FALL_MULTIPLIER = 2.75;
const MAX_UPWARD_VELOCITY = 6;
const TURN_SPEED = 2;
const CAMERA_OFFSET = new THREE.Vector3(0, 11, 17);
const CAMERA_TARGET_OFFSET = new THREE.Vector3(0, 1, 0);
const CAMERA_LERP_FACTOR = 7.5;
const GRAVITY = -9.81;
const GROUND_VEL_THRESHOLD = 0.3;
const RESPAWN_Y = -10;
const INITIAL_POSITION = new THREE.Vector3(0, 5, 0);
const ZERO = new THREE.Vector3(0, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);
const FORWARD = new THREE.Vector3(0, 0, -1);

// Local state (closure variables)
let playerYaw = 0;
let jumpCount = 0;
let jumpBufferTimer = 0;
let isGrounded = false;
let jumpHeldLastFrame = false;
let smoothedCameraPos = null;
let smoothedTarget = null;
let groundedFrames = 0;

// Reusable math objects
let _impulse = new THREE.Vector3();
let _yawQuat = new THREE.Quaternion();
let _forwardVec = new THREE.Vector3();
let _torqueAxis = new THREE.Vector3();
let _tmpVel = new THREE.Vector3();
let _rotatedOffset = new THREE.Vector3();
let _desiredCameraPos = new THREE.Vector3();
let _desiredTarget = new THREE.Vector3();

this.init = function (_game) {
  game = _game;
};

this.onStart = function () {
  let mesh = this.gameObject._internal.three;
  let physics = game.physics;
  let uuid = mesh.uuid;

  // Set physics damping via engine API (matches source Player.ts)
  if (physics.setLinearDamping) {
    physics.setLinearDamping(uuid, LINEAR_DAMPING);
  }
  if (physics.setAngularDamping) {
    physics.setAngularDamping(uuid, ANGULAR_DAMPING);
  }

  // Initialize camera smoothing from current position
  smoothedCameraPos = mesh.position.clone().add(CAMERA_OFFSET);
  smoothedTarget = mesh.position.clone().add(CAMERA_TARGET_OFFSET);

  // Initialize store
  this.erth.store.set("rr_playerX", INITIAL_POSITION.x);
  this.erth.store.set("rr_playerY", INITIAL_POSITION.y);
  this.erth.store.set("rr_playerZ", INITIAL_POSITION.z);
  this.erth.store.set("rr_playerYaw", playerYaw);
  this.erth.store.set("rr_isGrounded", false);
};

this.update = function (deltaTime) {
  let mesh = this.gameObject._internal.three;
  let physics = game.physics;
  let camera = game.camera;
  let uuid = mesh.uuid;
  if (!physics || deltaTime <= 0) return;

  // Current position and velocity from physics engine
  let pos = mesh.position;
  let velObj = physics.getLinearVelocity ? physics.getLinearVelocity(uuid) : null;
  let velX = velObj ? velObj.x : 0;
  let velY = velObj ? velObj.y : 0;
  let velZ = velObj ? velObj.z : 0;

  // Respawn if fallen
  if (pos.y < RESPAWN_Y) {
    physics.setOrigin(uuid, INITIAL_POSITION);
    physics.setLinearVelocity(uuid, ZERO);
    if (physics.setAngularVelocity) {
      physics.setAngularVelocity(uuid, ZERO);
    }
    playerYaw = 0;
    jumpCount = 0;
    jumpBufferTimer = 0;
    jumpHeldLastFrame = false;
    isGrounded = false;
    groundedFrames = 0;
    if (smoothedCameraPos) {
      smoothedCameraPos.copy(INITIAL_POSITION).add(CAMERA_OFFSET);
    }
    if (smoothedTarget) {
      smoothedTarget.copy(INITIAL_POSITION).add(CAMERA_TARGET_OFFSET);
    }
    this.erth.store.set("rr_playerX", INITIAL_POSITION.x);
    this.erth.store.set("rr_playerY", INITIAL_POSITION.y);
    this.erth.store.set("rr_playerZ", INITIAL_POSITION.z);
    this.erth.store.set("rr_playerYaw", playerYaw);
    this.erth.store.set("rr_isGrounded", false);
    return;
  }

  // Ground detection from Y velocity stability
  if (Math.abs(velY) < GROUND_VEL_THRESHOLD) {
    groundedFrames++;
  } else {
    groundedFrames = 0;
  }
  isGrounded = groundedFrames >= 2;

  // Reset jump count when grounded
  if (isGrounded) {
    jumpCount = 0;
  }

  // Input from InputManager (keyboard/touch)
  let forward = game.inputManager.getMotion("forward");
  let lateral = game.inputManager.getMotion("lateral");
  let jumpHeld = game.inputManager.getAction("jump");

  // Yaw rotation
  if (lateral !== 0) {
    playerYaw -= lateral * TURN_SPEED * deltaTime;
  }

  // Compute forward direction in world space
  _yawQuat.setFromAxisAngle(UP, playerYaw);
  _forwardVec.copy(FORWARD).applyQuaternion(_yawQuat);

  // Horizontal movement via impulse
  if (forward !== 0) {
    _impulse.copy(_forwardVec).multiplyScalar(forward * LIN_VEL_STRENGTH * deltaTime);
    physics.applyCentralImpulse(uuid, _impulse);
  }

  // Rolling torque via angular velocity
  if (forward !== 0 && physics.setAngularVelocity) {
    _torqueAxis.crossVectors(UP, _forwardVec).normalize();
    _torqueAxis.multiplyScalar(forward * ANG_VEL_STRENGTH);
    physics.setAngularVelocity(uuid, _torqueAxis);
  }

  // Damping is handled by the physics engine (set in onStart)
  // No need for per-frame opposing impulses

  // Jump buffering
  if (jumpHeld && !jumpHeldLastFrame) {
    jumpBufferTimer = JUMP_BUFFER_DURATION;
  }
  jumpHeldLastFrame = jumpHeld;
  if (jumpBufferTimer > 0) {
    jumpBufferTimer -= deltaTime;
  }

  // Jump execution
  let canJump = isGrounded || jumpCount < MAX_CONSECUTIVE_JUMPS;
  if (jumpBufferTimer > 0 && canJump) {
    _impulse.set(0, JUMP_IMPULSE_Y, 0);
    physics.applyCentralImpulse(uuid, _impulse);
    jumpCount++;
    jumpBufferTimer = 0;
    groundedFrames = 0;
  }

  // Jump cut — reduce upward velocity when jump released early
  if (!jumpHeld && velY > 0.5) {
    let newVelY = velY * JUMP_CUT_MULTIPLIER;
    physics.setLinearVelocity(uuid, _tmpVel.set(velX, newVelY, velZ));
  }

  // Fast fall — extra downward force when falling
  if (velY < -0.1) {
    let extraFall = FALL_MULTIPLIER * Math.abs(GRAVITY) * deltaTime;
    _impulse.set(0, -extraFall, 0);
    physics.applyCentralImpulse(uuid, _impulse);
  }

  // Clamp upward velocity
  if (velY > MAX_UPWARD_VELOCITY) {
    physics.setLinearVelocity(uuid, _tmpVel.set(velX, MAX_UPWARD_VELOCITY, velZ));
  }

  // Camera follow (smoothed third-person)
  _rotatedOffset.copy(CAMERA_OFFSET).applyQuaternion(_yawQuat);
  _desiredCameraPos.copy(pos).add(_rotatedOffset);
  smoothedCameraPos.lerp(_desiredCameraPos, Math.min(1, CAMERA_LERP_FACTOR * deltaTime));

  _desiredTarget.copy(pos).add(CAMERA_TARGET_OFFSET);
  smoothedTarget.lerp(_desiredTarget, Math.min(1, CAMERA_LERP_FACTOR * deltaTime));

  camera.position.copy(smoothedCameraPos);
  camera.lookAt(smoothedTarget);

  // Update store for other behaviors
  this.erth.store.set("rr_playerX", pos.x);
  this.erth.store.set("rr_playerY", pos.y);
  this.erth.store.set("rr_playerZ", pos.z);
  this.erth.store.set("rr_playerYaw", playerYaw);
  this.erth.store.set("rr_isGrounded", isGrounded);
};

this.onStop = function () {
  smoothedCameraPos = null;
  smoothedTarget = null;
};
