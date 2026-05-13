// Kart Controller — arcade kinematic kart physics with time-trial support
// Source: mario-kart-js PlayerController.jsx
// Shares state via erth.store with mkjs_ prefix

let game;
let target;
const _tmpWorldPos = new THREE.Vector3();
const _tmpWorldQuat = new THREE.Quaternion();
const _tmpMotionPos = new THREE.Vector3();
this._broadcastReset = function() {
  if (!game || !game.behaviorManager) return;
  target.traverse(function(child) {
    if (child !== target) {
      game.behaviorManager.sendEventToObjectBehaviors(child, "reset", {});
    }
  }.bind(this));
};

this.init = function(_game) {
    game = _game;
  target = this.gameObject._internal.three;
  this._physics = game ? (game.physics || (game.collisionDetector && game.collisionDetector.physics)) : null;
  this._physicsSyncTargets = [];
  this._hasPhysicsMetadataInHierarchy = false;
  this._physicsRetryTimer = 0;
  this._debugSyncTimer = 0;
  this._resolveMotionTarget();
  // Movement state
  this._speed = 0;
  this._rotationSpeed = 0;
  this._smoothDir = new THREE.Vector3(0, 0, -1);
  this.turbo = 0;

  // Drift state
  this.driftDirection = 0;
  this.driftPower = 0;

  // Jump state
  this.jumpOffset = 0;
  this.isJumping = false;
  this.jumpIsHeld = false;
  this._jumpPhase = "none";
  this._jumpTimer = 0;
  this._jumpPeak = 0.3;
  this._jumpUpDuration = 0.125;

  // Ground detection — pre-allocated objects
  this._raycaster = new THREE.Raycaster();
  this._raycaster.far = 20;
  this._rayOrigin = new THREE.Vector3();
  this._rayDir = new THREE.Vector3(0, -1, 0);
  this._desiredDir = new THREE.Vector3();
  this.groundY = 0;
  this.lastSafeY = 0;
  this._hasGroundHit = false;
  this.isOnDirt = false;
  this._groundMeshes = [];
  this._wallMeshes = [];
  this._groundMeshesFound = false;
  this._retryFrames = 0;

  // Wheel mesh references
  this._wheels = [];
  this._frontWheels = [];
  this._wheelMeshesFound = false;
  this._frontWheelBaseYaws = [];
  this._steerVisualSmoothed = 0;
  this._resetRequested = false;
  this._onKeyDown = function(evt) {
    if (!evt || !evt.code) return;
    if (evt.code === "KeyR") this._resetRequested = true;
  }.bind(this);
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("keydown", this._onKeyDown);
  }

  // Wall collision — 8-direction raycast push-out (pre-allocated)
  this._collisionDirs = [
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0, -1),
    new THREE.Vector3(0.707, 0, 0.707),
    new THREE.Vector3(-0.707, 0, 0.707),
    new THREE.Vector3(0.707, 0, -0.707),
    new THREE.Vector3(-0.707, 0, -0.707)
  ];
  this._collisionRaycaster = new THREE.Raycaster();
  this._minCollisionStep = 0.25;

  // Read attributes
  this.maxSpeed = this.getAttribute("maxSpeed");
  this.minSpeed = this.getAttribute("minSpeed");
  this.timeTrialSpeedFactor = this.getAttribute("timeTrialSpeedFactor");
  this.turnSensitivity = this.getAttribute("turnSensitivity");
  this.timeTrialTurnSensitivity = this.getAttribute("timeTrialTurnSensitivity");
  this.dampingFactor = this.getAttribute("dampingFactor");
  this.timeTrialDampingFactor = this.getAttribute("timeTrialDampingFactor");
  this.driftTurnOffset = this.getAttribute("driftTurnOffset");
  this.groundOffset = this._readGroundOffset();
  this.collisionRadius = this.getAttribute("collisionRadius");

  // Kart mesh reference
  this.kartMesh = null;
  this._kartModelLoading = false;
  this._ownsRuntimeKartMesh = false;

  // Start position for reset
  this._startPosition = new THREE.Vector3();
  this._startRotationY = 0;

  // Load kart model from asset attribute if set
  let kartModelAttr = this.getAttribute("kartModel");
  if (target.children && target.children.length > 0) {
    // Prefer existing scene child to avoid duplicating kart meshes.
    this.kartMesh = target.children[0];
    this._configureKartMesh();
    this._findWheelMeshes();
  } else if (kartModelAttr) {
    this._kartModelLoading = true;
    this.erth.asset.model.createInstance(kartModelAttr).then(function(gameObject) {
      // createInstance returns a GameObject — extract Three.js mesh via ._internal.three
      let threeMesh = gameObject._internal ? gameObject._internal.three : null;
      if (!threeMesh) {
        console.warn("[KartController] kartModel asset loaded but no Three.js mesh found");
        this._kartModelLoading = false;
        return;
      }
      threeMesh.userData.isRuntimeOnly = true;
      this.gameObject._internal.three.add(threeMesh);
      this.kartMesh = threeMesh;
      this._ownsRuntimeKartMesh = true;
      this._kartModelLoading = false;
      this._configureKartMesh();
      this._findWheelMeshes();
    }.bind(this));
  }
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};

this.onStart = function() {
  this._resolveMotionTarget();
  this._startPosition.copy(target.position);
  this._startRotationY = target.rotation.y;

  // If no model attribute, use first child as kart mesh
  if (!this.kartMesh && !this._kartModelLoading && target.children && target.children.length > 0) {
    this.kartMesh = target.children[0];
    this._configureKartMesh();
  }

  this._findGroundMeshes();
  this._findWallMeshes();
  this._findWheelMeshes();
  this._cachePhysicsTargets();
  this._detectGround();
  target.position.y = this.groundY;
  this._syncPhysicsTransforms();
};

this.update = function(deltaTime) {
  this.groundOffset = this._readGroundOffset();
  let isTimeTrial = this.erth.store.get("mkjs_isTimeTrial") || false;
  let gameStarted = this.erth.store.get("mkjs_gameStarted");
  let dt = Math.min(deltaTime, isTimeTrial ? 0.05 : 0.1);

  this._physicsRetryTimer += dt;
  if (this._physicsRetryTimer >= 0.5) {
    this._physicsRetryTimer = 0;
    if (this._physicsSyncTargets.length === 0) this._cachePhysicsTargets();
    this._debugPhysicsSync();
  }

  // Don't move until game has started
  if (gameStarted === false) {
    this._detectGround();
    target.position.y = this.groundY + this.jumpOffset;
    this._syncPhysicsTransforms();
    this._writeStoreState(isTimeTrial);
    return;
  }

  // Stop on game over — decelerate to zero
  let gameOver = this.erth.store.get("mkjs_gameOver");
  if (gameOver) {
    this._speed = THREE.MathUtils.damp(this._speed, 0, 4, deltaTime);
    this._detectGround();
    target.position.y = this.groundY + this.jumpOffset;
    this._syncPhysicsTransforms();
    this._writeStoreState(isTimeTrial);
    return;
  }

  // Lazy retry for meshes that load after onStart
  if (this._retryFrames < 300) {
    if (!this._groundMeshesFound || !this._wheelMeshesFound || !this.kartMesh) {
      this._retryFrames++;
      if (!this._groundMeshesFound) this._findGroundMeshes();
      if (!this.kartMesh && !this._kartModelLoading && target.children && target.children.length > 0) {
        this.kartMesh = target.children[0];
        this._configureKartMesh();
        this._cachePhysicsTargets();
      }
      if (!this._wheelMeshesFound) this._findWheelMeshes();
      if (this._wallMeshes.length === 0) this._findWallMeshes();
    }
  }

  // Read input — standard inputManager API
  let im = game.inputManager;
  let forwardMotion = im ? im.getMotion("forward") : 0;
  let lateralMotion = im ? im.getMotion("lateral") : 0;
  let forward = forwardMotion > 0;
  let backward = forwardMotion < 0;
  let left = lateralMotion < 0;
  let right = lateralMotion > 0;
  let jump = im ? im.getAction("jump") : false;
  let reset = im ? im.getAction("reset") : false;
  if (!reset && this._resetRequested) {
    reset = true;
    this._resetRequested = false;
  }

  // Reset kart on R key
  if (reset) {
    this._resetKart();
    this._writeStoreState(isTimeTrial);
    this._broadcastReset();
    if (game && game.behaviorManager) {
      game.behaviorManager.sendEventToObjectBehaviors(this.gameObject, "restart", {});
    }
    return;
  }

  let leftInput = left ? 1 : 0;
  let rightInput = right ? 1 : 0;

  // Update speed
  this._updateSpeed(forward, backward, dt, isTimeTrial);

  // Update rotation (no joystick X — handled via lateralMotion)
  this._rotatePlayer(0, leftInput, rightInput, dt, isTimeTrial);

  // Handle jump and drift
  this._handleJumpAndDrift(jump, leftInput, rightInput);

  // Accumulate drift power while drifting
  if (this.driftDirection !== 0) {
    this.driftPower += dt;
  }

  // Cancel drift at low speed (source threshold: 20)
  if (this._speed < 20 && this.driftDirection !== 0 && !this.jumpIsHeld) {
    this.driftDirection = 0;
    this.driftPower = 0;
  }

  // Update jump animation
  this._updateJump(dt);

  // Ground detection before movement to keep y-anchor stable.
  this._detectGround();

  // Update position
  this._updatePosition(dt, isTimeTrial);

  // Final wall collision correction
  this._checkWallCollision();
  this._syncPhysicsTransforms();

  // Animate wheels
  this._animateWheels(dt);

  // Turbo countdown
  this.turbo -= dt;
  if (this.turbo < 0) this.turbo = 0;

  // Write state to erth.store
  this._writeStoreState(isTimeTrial);
};

// --- Speed ---
this._updateSpeed = function(forward, backward, dt, isTimeTrial) {
  let speedFactor = isTimeTrial ? this.timeTrialSpeedFactor : 1.0;
  let baseMaxSpeed = this.maxSpeed;
  let turboBoost = this.turbo > 0 ? 40 : 0;
  let effectiveMax = (baseMaxSpeed * speedFactor) + turboBoost;
  let dampFactor = isTimeTrial ? this.timeTrialDampingFactor : this.dampingFactor;

  let forwardAccel = forward ? 1 : 0;
  let backwardAccel = backward ? 1 : 0;
  let targetSpeed = effectiveMax * forwardAccel + this.minSpeed * backwardAccel;

  this._speed = THREE.MathUtils.damp(this._speed, targetSpeed, dampFactor, dt);
};

// --- Rotation ---
this._rotatePlayer = function(joystickX, leftInput, rightInput, dt, isTimeTrial) {
  let handlingFactor = isTimeTrial ? 1.5 : 1.0;
  let turnSens = isTimeTrial ? this.timeTrialTurnSensitivity : this.turnSensitivity;

  // Combine joystick, keyboard, and drift offset
  let inputTurn = (-joystickX + (leftInput - rightInput) + this.driftDirection) * turnSens;

  // Store raw input for animation/VFX readers
  this._inputTurn = -joystickX + (leftInput - rightInput) + this.driftDirection;
  this._steerVisualInput = -joystickX + (leftInput - rightInput);

  // Damp rotation speed
  let rotDampFactor = isTimeTrial ? 6 : 4;
  this._rotationSpeed = THREE.MathUtils.damp(this._rotationSpeed, inputTurn, rotDampFactor, dt);

  // Target rotation based on speed (capped at 40)
  let cappedSpeed = Math.min(this._speed, 40);
  let targetRot = target.rotation.y + (this._rotationSpeed * cappedSpeed / this.maxSpeed) * handlingFactor;

  let finalDampFactor = isTimeTrial ? 12 : 8;
  target.rotation.y = THREE.MathUtils.damp(target.rotation.y, targetRot, finalDampFactor, dt);
};

// --- Jump and Drift ---
this._handleJumpAndDrift = function(jumpKey, leftInput, rightInput) {
  // Start jump and set drift direction
  if (jumpKey && !this.jumpIsHeld && !this.isJumping) {
    this.isJumping = true;
    this.jumpIsHeld = true;
    this._jumpPhase = "up";
    this._jumpTimer = 0;

    // Set drift direction based on current turn input
    if (leftInput > 0) {
      this.driftDirection = this.driftTurnOffset;
    } else if (rightInput > 0) {
      this.driftDirection = -this.driftTurnOffset;
    }
  }

  // On jump release: transfer boost power from store to turbo, reset drift
  if (!jumpKey && this.jumpIsHeld) {
    this.jumpIsHeld = false;
    let boostPower = this.erth.store.get("mkjs_boostPower") || 0;
    if (boostPower > 0) {
      this.turbo = boostPower;
      this.erth.store.set("mkjs_boostPower", 0);
    }
    this.driftDirection = 0;
    this.driftPower = 0;
  }
};

// --- Jump Animation (manual interpolation, no GSAP) ---
this._updateJump = function(dt) {
  if (!this.isJumping) return;

  if (this._jumpPhase === "up") {
    this._jumpTimer += dt;
    let t = Math.min(this._jumpTimer / this._jumpUpDuration, 1);
    this.jumpOffset = this._jumpPeak * t;
    if (t >= 1) {
      this._jumpPhase = "down";
      this._jumpTimer = 0;
    }
  } else if (this._jumpPhase === "down") {
    // Bounce ease down: decelerate as it returns to ground
    this._jumpTimer += dt;
    let downDuration = this._jumpUpDuration * 1.5;
    let t = Math.min(this._jumpTimer / downDuration, 1);
    // Ease-out bounce approximation
    let eased = 1 - (1 - t) * (1 - t);
    this.jumpOffset = this._jumpPeak * (1 - eased);
    if (t >= 1) {
      this.jumpOffset = 0;
      this.isJumping = false;
      this._jumpPhase = "none";
      this._jumpTimer = 0;
    }
  }
};

// --- Position Update ---
this._updatePosition = function(dt, isTimeTrial) {
  let movementFactor = isTimeTrial ? 1.5 : 1.0;
  let dirLerpFactor = isTimeTrial ? 18 : 12;

  // Desired direction from player rotation
  this._desiredDir.set(
    -Math.sin(target.rotation.y),
    0,
    -Math.cos(target.rotation.y)
  );

  // Smooth direction (exponential lerp)
  this._smoothDir.lerp(this._desiredDir, 1 - Math.exp(-dirLerpFactor * dt));
  this._smoothDir.normalize();

  // Update kart visual yaw (if kart mesh is loaded)
  this._updateKartVisualYaw(dt);

  // Apply movement in sub-steps to prevent tunneling through blockers at high speed.
  let totalMoveX = this._smoothDir.x * this._speed * dt * movementFactor;
  let totalMoveZ = this._smoothDir.z * this._speed * dt * movementFactor;
  let totalMoveLen = Math.sqrt(totalMoveX * totalMoveX + totalMoveZ * totalMoveZ);
  let stepLen = Math.max(this._minCollisionStep, this.collisionRadius * 0.5);
  let steps = Math.max(1, Math.ceil(totalMoveLen / Math.max(0.001, stepLen)));
  let stepX = totalMoveX / steps;
  let stepZ = totalMoveZ / steps;

  for (let i = 0; i < steps; i++) {
    target.position.x += stepX;
    target.position.z += stepZ;
    this._checkWallCollision();
  }

  target.position.y = this.groundY + this.jumpOffset;
};

// --- Kart Visual Yaw (drift lean) ---
this._updateKartVisualYaw = function(dt) {
  if (!this.kartMesh) return;
  let desiredDirection = this._desiredDir;
  let dir = this._smoothDir;
  let angle = Math.atan2(
    desiredDirection.x * dir.z - desiredDirection.z * dir.x,
    desiredDirection.x * dir.x + desiredDirection.z * dir.z
  );
  let targetYaw = Math.PI + angle * 1.3 + this.driftDirection * 0.1;
  this.kartMesh.rotation.y = THREE.MathUtils.damp(this.kartMesh.rotation.y, targetYaw, 6, dt);
};

// --- Ground Detection ---
this._detectGround = function() {
  this._rayOrigin.copy(target.position);
  this._rayOrigin.y += 2;
  this._raycaster.set(this._rayOrigin, this._rayDir);

  if (!this._groundMeshes.length) {
    // If we never found valid ground, still respect configured offset.
    this.groundY = this._hasGroundHit ? this.lastSafeY : (this.lastSafeY + this.groundOffset);
    this.isOnDirt = false;
    return;
  }

  let intersects = this._raycaster.intersectObjects(this._groundMeshes, false);
  if (intersects.length > 0) {
    let hit = intersects[0];
    this.groundY = hit.point.y + this.groundOffset;
    this.lastSafeY = hit.point.y + this.groundOffset;
    this._hasGroundHit = true;
    // Track dirt surface
    let hitName = (hit.object.name || "").toLowerCase();
    this.isOnDirt = hitName.indexOf("dirt") >= 0 && this._speed > 5;
  } else {
    this.groundY = this._hasGroundHit ? this.lastSafeY : (this.lastSafeY + this.groundOffset);
    this.isOnDirt = false;
  }
};

// --- Ground offset attribute resolver ---
this._readGroundOffset = function() {
  let candidates = [
    "groundOffset",
    "groundYOffset",
    "groundYoffset",
    "ground_y_offset",
    "ground y offset",
    "groundY"
  ];

  for (let i = 0; i < candidates.length; i++) {
    let raw = this.getAttribute(candidates[i]);
    if (raw === undefined || raw === null || raw === "") continue;
    if (typeof raw === "object" && raw !== null && raw.value !== undefined) {
      raw = raw.value;
    }
    let parsed = Number(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
};

// --- Wall Collision (8-direction horizontal raycasts) ---
this._checkWallCollision = function() {
  if (this._wallMeshes.length === 0) return;
  let pos = target.position;
  let radius = this.collisionRadius;
  this._rayOrigin.set(pos.x, pos.y + 0.5, pos.z);
  let collided = false;

  for (let i = 0; i < this._collisionDirs.length; i++) {
    this._collisionRaycaster.set(this._rayOrigin, this._collisionDirs[i]);
    this._collisionRaycaster.far = radius;
    let hits = this._collisionRaycaster.intersectObjects(this._wallMeshes, true);
    if (hits.length > 0) {
      let pushDist = radius - hits[0].distance;
      if (pushDist > 0) {
        collided = true;
        pos.x -= this._collisionDirs[i].x * pushDist;
        pos.z -= this._collisionDirs[i].z * pushDist;
      }
    }
  }
  if (collided) {
    // Bleed speed on impact so repeated deep penetration does not phase through.
    this._speed *= 0.82;
  }
};

// --- Wheel Animation ---
this._animateWheels = function(dt) {
  // Spin all wheels proportional to speed
  for (let i = 0; i < this._wheels.length; i++) {
    this._wheels[i].rotation.x += this._speed * 0.01;
  }
  // Steer front wheels
  let steerInput = this._steerVisualInput || 0;
  if (Math.abs(steerInput) < 0.05) steerInput = 0;
  this._steerVisualSmoothed = THREE.MathUtils.damp(this._steerVisualSmoothed, steerInput, 9, dt);
  let targetSteer = this._steerVisualSmoothed * 0.22;
  targetSteer = THREE.MathUtils.clamp(targetSteer, -0.4, 0.4);
  for (let i = 0; i < this._frontWheels.length; i++) {
    let baseYaw = this._frontWheelBaseYaws[i] || 0;
    this._frontWheels[i].rotation.y = THREE.MathUtils.damp(
      this._frontWheels[i].rotation.y, baseYaw + targetSteer, 10, dt
    );
  }
};

// --- Write Store State ---
this._writeStoreState = function(isTimeTrial) {
  let baseMax = isTimeTrial ? this.maxSpeed * this.timeTrialSpeedFactor : this.maxSpeed;
  this.erth.store.set("mkjs_speed", this._speed);
  this.erth.store.set("mkjs_driftDirection", this.driftDirection);
  this.erth.store.set("mkjs_driftPower", this.driftPower);
  this.erth.store.set("mkjs_turbo", this.turbo);
  this.erth.store.set("mkjs_isOnDirt", this.isOnDirt);
  this.erth.store.set("mkjs_isBoosting", this._speed > baseMax);
  this.erth.store.set("mkjs_inputSteer", this._inputTurn || 0);
};

// --- Shared kart mesh setup (GLB faces backward) ---
this._configureKartMesh = function() {
  if (!this.kartMesh) return;
  this.kartMesh.rotation.y = Math.PI;
  this.kartMesh.position.y = -0.5;
  this.kartMesh.traverse(function(child) {
    if (!child.isMesh) return;
    let name = (child.name || "").toLowerCase();
    if (name === "shape" || name === "collision" || name === "collider") {
      child.visible = false;
    } else {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
};

// --- Find ground meshes by name from track model ---
this._findGroundMeshes = function() {
  this._groundMeshes = [];
  let dedupe = {};
  let scene = game.scene;
  if (!scene || !scene.traverse) {
    this._groundMeshesFound = false;
    return;
  }

  let addMesh = function(mesh) {
    if (!mesh || !mesh.uuid || dedupe[mesh.uuid]) return;
    dedupe[mesh.uuid] = true;
    this._groundMeshes.push(mesh);
  }.bind(this);

  let roots = [];
  let trackObj = scene.getObjectByName("Track");
  if (trackObj) roots.push(trackObj);
  roots.push(scene);

  let groundNameHints = ["ground", "road", "floor", "terrain", "track", "asphalt", "dirt", "grass"];
  let blockerHints = ["wall", "barrier", "fence", "obstacle", "rock", "pillar", "building", "collider"];
  for (let r = 0; r < roots.length; r++) {
    roots[r].traverse(function(child) {
      if (!child || !child.isMesh) return;
      // Never raycast the kart/player subtree as ground.
      let p = child;
      while (p) {
        if (p === target) return;
        p = p.parent;
      }

      let name = (child.name || "").toLowerCase();
      let hasGroundHint = false;
      for (let i = 0; i < groundNameHints.length; i++) {
        if (name.indexOf(groundNameHints[i]) >= 0) {
          hasGroundHint = true;
          break;
        }
      }

      let hasBlockerHint = false;
      for (let j = 0; j < blockerHints.length; j++) {
        if (name.indexOf(blockerHints[j]) >= 0) {
          hasBlockerHint = true;
          break;
        }
      }

      let physicsMeta = child.userData && child.userData.physics ? child.userData.physics : null;
      let physicsEnabled = physicsMeta && physicsMeta.enabled === true;
      let physicsType = physicsMeta && physicsMeta.ctype ? ("" + physicsMeta.ctype).toLowerCase() : "";
      let isStaticLike = physicsType === "static" || physicsType === "kinematic";

      if ((hasGroundHint && !hasBlockerHint) || (physicsEnabled && isStaticLike && !hasBlockerHint)) {
        addMesh(child);
      }
    });
  }
  this._groundMeshesFound = this._groundMeshes.length > 0;
};

// --- Find wall meshes by name from track model ---
this._findWallMeshes = function() {
  this._wallMeshes = [];
  let scene = game.scene;
  if (!scene || !scene.traverse) return;

  let blockerNameHints = [
    "wall", "barrier", "fence", "border", "collision", "collider",
    "obstacle", "cube", "block", "rock", "pillar", "building"
  ];
  let nonBlockerHints = ["ground", "road", "floor", "terrain", "water", "cloud", "sky", "bird"];
  scene.traverse(function(child) {
    if (!child || !child.isMesh) return;

    // Ignore the kart/player subtree so we do not self-collide.
    let p = child;
    while (p) {
      if (p === target) return;
      p = p.parent;
    }

    let name = (child.name || "").toLowerCase();
    let hasNonBlockerHint = false;
    for (let i = 0; i < nonBlockerHints.length; i++) {
      if (name.indexOf(nonBlockerHints[i]) >= 0) {
        hasNonBlockerHint = true;
        break;
      }
    }

    let hasBlockerNameHint = false;
    for (let i = 0; i < blockerNameHints.length; i++) {
      if (name.indexOf(blockerNameHints[i]) >= 0) {
        hasBlockerNameHint = true;
        break;
      }
    }

    let physicsMeta = child.userData && child.userData.physics ? child.userData.physics : null;
    let physicsEnabled = physicsMeta && physicsMeta.enabled === true;
    let physicsType = physicsMeta && physicsMeta.ctype ? ("" + physicsMeta.ctype).toLowerCase() : "";
    let isBlockingPhysicsType = physicsType === "static" || physicsType === "kinematic";

    // Include explicit blockers by physics metadata, or by strong name hints.
    if ((physicsEnabled && isBlockingPhysicsType) || (hasBlockerNameHint && !hasNonBlockerHint)) {
      this._wallMeshes.push(child);
    }
  }.bind(this));
};

// --- Find wheel meshes inside kart GLB ---
this._findWheelMeshes = function() {
  this._wheels = [];
  this._frontWheels = [];
  this._frontWheelBaseYaws = [];
  if (!this.kartMesh) return;
  this.kartMesh.traverse(function(child) {
    if (!child.isMesh) return;
    let name = child.name || "";
    if (name === "wheel_0" || name === "wheel_1") {
      this._frontWheels.push(child);
      this._frontWheelBaseYaws.push(child.rotation.y || 0);
      this._wheels.push(child);
    } else if (name === "wheel_2" || name === "wheel_3") {
      this._wheels.push(child);
    }
  }.bind(this));
  this._wheelMeshesFound = this._wheels.length > 0;
};

// --- Resolve which object should actually move ---
this._resolveMotionTarget = function() {
  let original = target;
  let chosen = target;
  let scenePlayer = game && game.scene ? game.scene.getObjectByName("Player") : null;

  // Prefer ancestor named Player to avoid moving only a child mesh while collider stays on parent.
  let cursor = target;
  while (cursor) {
    if (cursor.name === "Player") {
      chosen = cursor;
      break;
    }
    cursor = cursor.parent;
  }

  if (chosen === original && scenePlayer && (scenePlayer === target || scenePlayer === target.parent || scenePlayer.getObjectById(target.id))) {
    chosen = scenePlayer;
  }

  if (chosen !== original) {
    target = chosen;
  }
};

// --- Cache objects that have physics enabled ---
this._cachePhysicsTargets = function() {
  let dedupe = {};
  let list = [];
  let foundPhysicsMetadata = false;
  if (!target) return;

  let addTarget = function(obj) {
    if (!obj || !obj.uuid) return;
    if (dedupe[obj.uuid]) return;
    dedupe[obj.uuid] = true;
    list.push(obj);
  };

  // Root first if it has physics.
  if (target.userData && target.userData.physics) {
    foundPhysicsMetadata = true;
    if (target.userData.physics.enabled === true) {
      addTarget(target);
    }
  }

  // Any children with physics.
  if (target.traverse) {
    target.traverse(function(child) {
      if (!child || child === target) return;
      if (!child.userData || !child.userData.physics) return;
      foundPhysicsMetadata = true;
      if (child.userData.physics.enabled === true) {
        addTarget(child);
      }
    });
  }

  // Fallback to first ancestor with physics if subtree has none.
  if (list.length === 0) {
    let p = target.parent;
    while (p) {
      if (p.userData && p.userData.physics) {
        foundPhysicsMetadata = true;
        if (p.userData.physics.enabled === true) {
          addTarget(p);
          break;
        }
      }
      p = p.parent;
    }
  }

  this._physicsSyncTargets = list;
  this._hasPhysicsMetadataInHierarchy = foundPhysicsMetadata;
};

// --- Keep physics bodies aligned with scripted transform movement ---
this._syncPhysicsTransforms = function() {
  if (!this._physics || this._physicsSyncTargets.length === 0) return;
  for (let i = 0; i < this._physicsSyncTargets.length; i++) {
    let obj = this._physicsSyncTargets[i];
    if (!obj || !obj.uuid) continue;
    obj.getWorldPosition(_tmpWorldPos);
    obj.getWorldQuaternion(_tmpWorldQuat);
    if (this._physics.setOrigin) this._physics.setOrigin(obj.uuid, _tmpWorldPos);
    if (this._physics.setRotation) this._physics.setRotation(obj.uuid, _tmpWorldQuat);
  }
};

// --- Runtime health checks for collider/mesh desync ---
this._debugPhysicsSync = function() {
  if (!this._physics || this._physicsSyncTargets.length === 0 || !target || !this._hasPhysicsMetadataInHierarchy) return;
  let main = this._physicsSyncTargets[0];
  if (!main) return;
  main.getWorldPosition(_tmpWorldPos);
  target.getWorldPosition(_tmpMotionPos);
  _tmpWorldPos.distanceTo(_tmpMotionPos);
};

// --- Reset ---
this._resetKart = function() {
  target.position.copy(this._startPosition);
  target.rotation.y = this._startRotationY;
  this._speed = 0;
  this._rotationSpeed = 0;
  this.driftDirection = 0;
  this.driftPower = 0;
  this.turbo = 0;
  this.jumpOffset = 0;
  this.isJumping = false;
  this.jumpIsHeld = false;
  this._jumpPhase = "none";
  this._jumpTimer = 0;
  this._smoothDir.set(0, 0, -1);
  this._detectGround();
  target.position.y = this.groundY;
  this._syncPhysicsTransforms();
};

this.onEvent = function(msg, data) {
  if (msg === "reset") {
    this._resetKart();
    this._writeStoreState(false);
  }
};

this.dispose = function() {
  this._speed = 0;
  this._rotationSpeed = 0;
  this._wheels = [];
  this._frontWheels = [];
  this._groundMeshes = [];
  this._wallMeshes = [];
  // Remove only runtime-instanced mesh owned by this behavior.
  if (this._ownsRuntimeKartMesh && this.kartMesh && this.kartMesh.parent) {
    this.kartMesh.removeFromParent();
  }
  if (typeof window !== "undefined" && window.removeEventListener && this._onKeyDown) {
    window.removeEventListener("keydown", this._onKeyDown);
  }
  this.kartMesh = null;
};
