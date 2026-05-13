// TriggerRally Race Manager — ported from game.js Progress + Game
// Manages countdown, checkpoint detection with sub-frame interpolation,
// split times, best-time tracking, and restart.

// Pre-allocated math objects (never allocate in update)
let game;
let _cpVec = new THREE.Vector2();
let _yAxis = new THREE.Vector3(0, 1, 0);
let _markerColor = new THREE.Color(0x00ff88);
let _activeColor = new THREE.Color(0x00ffcc);
let _passedColor = new THREE.Color(0x336644);

let erth;
let splitTimes = [];
let bestSplitTimes = [];

function resetSplitTimes() {
  splitTimes.length = 0;
}

function recordSplitTime(value) {
  splitTimes.push(value);
}

this.init = function(_game) {
    game = _game;
    erth = this.erth;
  // Parse checkpoint data from attribute
  let cpRaw = this.getAttribute("checkpoints");
  try {
    this._checkpoints = JSON.parse(cpRaw);
  } catch (e) {
    console.warn("[TR RaceManager] Failed to parse checkpoints JSON, using empty array");
    this._checkpoints = [];
  }

  let cpRadius = this.getAttribute("checkpointRadius");
  this._cpRadiusSq = cpRadius * cpRadius;
  this._cpRadius = cpRadius;
  this._countdownDuration = this.getAttribute("countdownDuration");

  // Race state
  this._state = "waiting"; // waiting | countdown | racing | finished
  this._countdownTimer = 0;
  this._raceTime = 0;
  this._nextCpIndex = 0;
  this._lastCpDistSq = null;
  this._lastRaceTime = 0;
  this._bestTime = Infinity;

  // Checkpoint visual markers
  this._markers = [];
  this._markerGeo = null;
  this._markerMats = [];
  this._markerGroup = null;

  // Input state — polled per-frame in update() via InputManager
  this._keyDown = {};
  this._inputPrev = { start: false, restart: false };

  // Position vehicle at start
  this._positionVehicleAtStart();

  // Create checkpoint markers
  this._createMarkers();

  // Write initial store state
  this._syncStore();
};

this._positionVehicleAtStart = function() {
  let sx = this.getAttribute("startPosX");
  let sy = this.getAttribute("startPosY");
  let sz = this.getAttribute("startPosZ");
  let sRotY = this.getAttribute("startRotY");

  const target = this.gameObject._internal.three;
  target.position.set(sx, sy, sz);
  target.quaternion.setFromAxisAngle(_yAxis, sRotY);

  // Reset physics velocity if physics body exists
  if (target.userData && target.userData.physicsBody) {
    let body = target.userData.physicsBody;
    if (body.setLinearVelocity) {
      body.setLinearVelocity(new THREE.Vector3(0, 0, 0));
    }
    if (body.setAngularVelocity) {
      body.setAngularVelocity(new THREE.Vector3(0, 0, 0));
    }
  }
};

this._createMarkers = async function() {
  this._markerGroup = new THREE.Group();
  this._markerGroup.userData = this._markerGroup.userData || {};
  this._markerGroup.userData.isRuntimeOnly = true;

  // Shared geometry: thin vertical cylinder
  this._markerGeo = new THREE.CylinderGeometry(
    this._cpRadius * 0.3, this._cpRadius * 0.3, 12, 16, 1, true
  );

  for (let i = 0; i < this._checkpoints.length; i++) {
    let cp = this._checkpoints[i];
    let mat = new THREE.MeshBasicNodeMaterial({
      color: _markerColor.clone(),
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this._markerMats.push(mat);

    let mesh = new THREE.Mesh(this._markerGeo, mat);
    mesh.position.set(cp.x, cp.y + 6, cp.z);
    mesh.userData = mesh.userData || {};
    mesh.userData.isRuntimeOnly = true;
    this._markers.push(mesh);
    this._markerGroup.add(mesh);
  }

  const markerGroupGO = this.erth.object.createFromThreeObject(this._markerGroup);
  const target = this.gameObject._internal.three;
  const parentGO = target.parent ? this.erth.object.createFromThreeObject(target.parent) : this.erth.object.createFromThreeObject(game.scene);
  await this.erth.scene.addObject(markerGroupGO);
};

this._updateMarkerVisuals = function() {
  for (let i = 0; i < this._markers.length; i++) {
    let mat = this._markerMats[i];
    if (i < this._nextCpIndex) {
      // Passed checkpoint — dim
      mat.color.copy(_passedColor);
      mat.opacity = 0.12;
    } else if (i === this._nextCpIndex) {
      // Current target — bright
      mat.color.copy(_activeColor);
      mat.opacity = 0.4;
    } else {
      // Future — default
      mat.color.copy(_markerColor);
      mat.opacity = 0.25;
    }
    mat.needsUpdate = true;
  }
};

this._syncStore = function() {
  erth.store.set("tr_raceState", this._state);
  erth.store.set("tr_currentTime", this._raceTime);
  erth.store.set("tr_currentCheckpoint", this._nextCpIndex);
  erth.store.set("tr_totalCheckpoints", this._checkpoints.length);
  erth.store.set("tr_splitTimes", JSON.stringify(splitTimes));
  erth.store.set("tr_bestTime", this._bestTime);
};

this._restartRace = function() {
  this._state = "waiting";
  this._countdownTimer = 0;
  this._raceTime = 0;
  this._nextCpIndex = 0;
  this._lastCpDistSq = null;
  this._lastRaceTime = 0;
  resetSplitTimes();
  this._positionVehicleAtStart();
  this._updateMarkerVisuals();

  // Signal vehicle controller to reset
  erth.store.set("tr_resetVehicle", true);
  erth.store.set("tr_countdownValue", 0);
  erth.store.set("tr_lastSplitDelta", 0);
  this._syncStore();
};

this.update = function(deltaTime) {
  // Edge-detect Start / Restart via InputManager into the legacy _keyDown map.
  if (game && game.inputManager) {
    const im = game.inputManager;
    const startNow = !!im.getAction('tr_StartRace');
    if (startNow && !this._inputPrev.start) {
      this._keyDown["Enter"] = true;
      this._keyDown["Space"] = true;
    }
    this._inputPrev.start = startNow;
    const restartNow = !!im.getAction('tr_RestartRace');
    if (restartNow && !this._inputPrev.restart) {
      this._keyDown["KeyR"] = true;
    }
    this._inputPrev.restart = restartNow;
  }

  let state = this._state;

  // --- WAITING state ---
  if (state === "waiting") {
    // Lock vehicle controls during waiting
    erth.store.set("tr_controlsEnabled", false);

    // Press Enter or Space to start countdown
    if (this._keyDown["Enter"] || this._keyDown["Space"]) {
      this._state = "countdown";
      this._countdownTimer = this._countdownDuration;
      erth.store.set("tr_countdownValue", Math.ceil(this._countdownTimer));
      this._keyDown["Enter"] = false;
      this._keyDown["Space"] = false;
    }
    this._syncStore();
    return;
  }

  // --- COUNTDOWN state ---
  if (state === "countdown") {
    erth.store.set("tr_controlsEnabled", false);
    this._countdownTimer -= deltaTime;

    let cdVal = Math.ceil(this._countdownTimer);
    if (cdVal < 0) cdVal = 0;
    erth.store.set("tr_countdownValue", cdVal);

    if (this._countdownTimer <= 0) {
      this._state = "racing";
      this._raceTime = 0;
      this._lastRaceTime = 0;
      this._nextCpIndex = 0;
      this._lastCpDistSq = null;
      resetSplitTimes();
      erth.store.set("tr_controlsEnabled", true);
      erth.store.set("tr_countdownValue", 0);
      this._updateMarkerVisuals();
    }
    this._syncStore();
    return;
  }

  // --- RACING state ---
  if (state === "racing") {
    this._lastRaceTime = this._raceTime;
    this._raceTime += deltaTime;

    // Checkpoint detection (ported from Progress.prototype.update)
    if (this._nextCpIndex < this._checkpoints.length) {
      let cp = this._checkpoints[this._nextCpIndex];
      const target = this.gameObject._internal.three;
      let vx = target.position.x;
      let vz = target.position.z;

      // 2D XZ distance (Y-up equivalent of source's XY distance in Z-up)
      _cpVec.set(vx - cp.x, vz - cp.z);
      let cpDistSq = _cpVec.lengthSq();

      if (cpDistSq < this._cpRadiusSq) {
        // Inside checkpoint radius — compute sub-frame interpolated time
        let exactTime = this._raceTime;

        if (this._lastCpDistSq !== null) {
          let cpDist = Math.sqrt(cpDistSq);
          let lastCpDist = Math.sqrt(this._lastCpDistSq);
          let diff = lastCpDist - cpDist;
          if (diff !== 0) {
            let frac = (lastCpDist - this._cpRadius) / diff;
            exactTime = this._lastRaceTime + (this._raceTime - this._lastRaceTime) * frac;
          }
        }

        // Record split time
        recordSplitTime(exactTime);

        // Compute split delta against best run
        let cpIdx = this._nextCpIndex;
        if (bestSplitTimes.length > cpIdx) {
          let delta = exactTime - bestSplitTimes[cpIdx];
          erth.store.set("tr_lastSplitDelta", delta);
        } else {
          erth.store.set("tr_lastSplitDelta", 0);
        }

        // Advance to next checkpoint
        this._nextCpIndex++;
        this._lastCpDistSq = null;
        this._updateMarkerVisuals();

        // Check if race is finished
        if (this._nextCpIndex >= this._checkpoints.length) {
          this._state = "finished";
          let finishTime = exactTime;

          // Update best time
          if (finishTime < this._bestTime) {
            this._bestTime = finishTime;
            bestSplitTimes = splitTimes.slice();
          }

          erth.store.set("tr_controlsEnabled", false);
        }
      } else {
        this._lastCpDistSq = cpDistSq;
      }
    }

    this._syncStore();
    return;
  }

  // --- FINISHED state ---
  if (state === "finished") {
    erth.store.set("tr_controlsEnabled", false);

    // Press R to restart
    if (this._keyDown["KeyR"]) {
      this._keyDown["KeyR"] = false;
      this._restartRace();
    }
    this._syncStore();
    return;
  }
};

// --- Editor Preview Callbacks ---
// Show checkpoint markers in the editor without entering play mode.

function buildEditorMarkers(owner) {
  let cpRaw = owner.attributes.checkpoints;
  let cps;
  try { cps = JSON.parse(cpRaw); } catch (e) { cps = []; }
  let radius = owner.attributes.checkpointRadius || 18;
  let geo = new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, 12, 16, 1, true);
  let group = new THREE.Group();
  group.userData = group.userData || {};
  group.userData.isRuntimeOnly = true;
  owner._editorMats = [];
  for (let i = 0; i < cps.length; i++) {
    let mat = new THREE.MeshBasicNodeMaterial({
      color: 0x00ff88,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    owner._editorMats.push(mat);
    let mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cps[i].x, cps[i].y + 6, cps[i].z);
    mesh.userData = mesh.userData || {};
    mesh.userData.isRuntimeOnly = true;
    group.add(mesh);
  }
  owner._editorGeo = geo;
  owner._editorGroup = group;
  owner.gameObject._internal.three.add(group);
}

function cleanupEditorMarkers(owner) {
  if (owner._editorGroup) {
    owner._editorGroup.removeFromParent();
    owner._editorGroup = null;
  }
  if (owner._editorGeo) {
    owner._editorGeo.dispose();
    owner._editorGeo = null;
  }
  if (owner._editorMats) {
    for (let i = 0; i < owner._editorMats.length; i++) {
      owner._editorMats[i].dispose();
    }
    owner._editorMats = [];
  }
}

this.onEditorAdded = function() {
  buildEditorMarkers(this);
};

this.onEditorUpdate = function() {
  cleanupEditorMarkers(this);
  buildEditorMarkers(this);
};

this.onEditorDispose = function() {
  cleanupEditorMarkers(this);
};

this.dispose = function() {
  this._keyDown = {};
  this._inputPrev = { start: false, restart: false };

  // Clean up marker visuals
  if (this._markerGroup) {
    this._markerGroup.removeFromParent();
  }
  if (this._markerGeo) {
    this._markerGeo.dispose();
  }
  for (let i = 0; i < this._markerMats.length; i++) {
    this._markerMats[i].dispose();
  }
  this._markers = [];
  this._markerMats = [];
  this._markerGroup = null;
  this._markerGeo = null;
};
