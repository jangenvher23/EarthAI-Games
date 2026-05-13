// Drift System — 3-level drift with turbo boost and VFX state control
// Source: mario-kart-js drift mechanics
// Reads kart state from erth.store (mkjs_ prefix), controls VFX objects by name

// Pre-allocate reusable color for level comparison
let game;
let target;
const _tmpColor = new THREE.Color();
const _tmpWorldPos = new THREE.Vector3();

this.init = function(_game) {
    game = _game;
  target = this.gameObject._internal.three;
  // State tracking for edge-detection (only fire events on transitions)
  this._wasDrifting = false;
  this._wasBoostActive = false;
  this._wasSmokeActive = false;
  this._wasDustActive = false;
  this._lastDriftLevel = 0;

  // VFX object cache — populated in onStart
  this._vfx = {};
  this._vfxAnchorTimer = 0;
  this._vfxOffsets = {
    DriftGlowLeft: new THREE.Vector3(-0.5, 0.2, -0.7),
    DriftGlowRight: new THREE.Vector3(0.5, 0.2, -0.7),
    DriftSparksLeft: new THREE.Vector3(-0.5, 0.3, -0.7),
    DriftSparksRight: new THREE.Vector3(0.5, 0.3, -0.7),
    BoostFlameLeft: new THREE.Vector3(0.5, 0.65, -1.5),
    BoostFlameRight: new THREE.Vector3(-0.5, 0.65, -1.5),
    EngineSmoke1: new THREE.Vector3(0.5, 0.55, -1.5),
    EngineSmoke2: new THREE.Vector3(-0.5, 0.55, -1.5),
    WheelDust: new THREE.Vector3(0, 0, 0)
  };
  this._vfxDisabled = true;
};

this.onStart = function() {
  // Find VFX objects by name in scene and cache references
  const scene = game.scene;
  const vfxNames = [
    "DriftGlowLeft", "DriftGlowRight",
    "DriftSparksLeft", "DriftSparksRight",
    "BoostFlameLeft", "BoostFlameRight",
    "EngineSmoke1", "EngineSmoke2",
    "WheelDust"
  ];

  for (let i = 0; i < vfxNames.length; i++) {
    const name = vfxNames[i];
    const obj = scene.getObjectByName(name);
    if (obj) {
      this._vfx[name] = obj;
    }
  }

  this._refreshVFXAnchors(true);
  this._disableAllVFX();

  // Disable all VFX initially
  this._setDriftVFXActive(false);
  this._setBoostVFXActive(false);
  this._setSmokeActive(false);
  this._setDustActive(false);
};

this.update = function(deltaTime) {
  if (!game) return;
  if (this._vfxDisabled) return;
  this._vfxAnchorTimer += deltaTime;
  if (this._vfxAnchorTimer >= 0.5) {
    this._vfxAnchorTimer = 0;
    this._refreshVFXAnchors(false);
  }

  // Read shared kart state from erth.store
  const driftDirection = this.erth.store.get("mkjs_driftDirection") || 0;
  const driftPower = this.erth.store.get("mkjs_driftPower") || 0;
  const speed = this.erth.store.get("mkjs_speed") || 0;
  const turbo = this.erth.store.get("mkjs_turbo") || 0;
  const isOnDirt = this.erth.store.get("mkjs_isOnDirt") || false;

  // Determine drift level from power thresholds
  const t1 = this.getAttribute("level1Threshold");
  const t2 = this.getAttribute("level2Threshold");
  const t3 = this.getAttribute("level3Threshold");

  let driftLevel = 0;
  let driftColor = null;
  if (driftPower >= t3) {
    driftLevel = 3;
    driftColor = this.getAttribute("level3Color");
  } else if (driftPower >= t2) {
    driftLevel = 2;
    driftColor = this.getAttribute("level2Color");
  } else if (driftPower >= t1) {
    driftLevel = 1;
    driftColor = this.getAttribute("level1Color");
  }

  const isDrifting = driftLevel > 0 && driftDirection !== 0;

  // Write boost power for kart controller to consume on drift release
  if (isDrifting) {
    const thresholdValue = driftLevel === 3 ? t3 : (driftLevel === 2 ? t2 : t1);
    this.erth.store.set("mkjs_boostPower", thresholdValue / 2);
  }

  // Track kart body yaw: damp target group rotation toward drift direction
  if (isDrifting && target.children.length > 0) {
    const body = target.children[0];
    if (body) {
      const targetYaw = driftDirection * 0.4;
      body.rotation.y += (targetYaw - body.rotation.y) * Math.min(1, deltaTime * 8);
    }
  }

  // --- VFX state change detection (only send events on transitions) ---

  // Drift active/inactive transition
  if (isDrifting && !this._wasDrifting) {
    this._setDriftVFXActive(true);
  } else if (!isDrifting && this._wasDrifting) {
    this._setDriftVFXActive(false);
  }

  // Drift level changed — update glow/spark colors
  if (isDrifting && driftLevel !== this._lastDriftLevel && driftColor) {
    this._updateDriftColor(driftColor);
  }

  // Boost active (turbo > 0) / inactive transition
  const isBoostActive = turbo > 0;
  if (isBoostActive && !this._wasBoostActive) {
    this._setBoostVFXActive(true);
  } else if (!isBoostActive && this._wasBoostActive) {
    this._setBoostVFXActive(false);
  }

  // Smoke: on when speed < 15, off when >= 15
  const shouldSmoke = speed < 15;
  if (shouldSmoke && !this._wasSmokeActive) {
    this._setSmokeActive(true);
  } else if (!shouldSmoke && this._wasSmokeActive) {
    this._setSmokeActive(false);
  }

  // Dust: on when on dirt, off when not
  if (isOnDirt && !this._wasDustActive) {
    this._setDustActive(true);
  } else if (!isOnDirt && this._wasDustActive) {
    this._setDustActive(false);
  }

  // Write boosting state for other systems to read
  const baseMaxSpeed = 30;
  this.erth.store.set("mkjs_isBoosting", turbo > 0);

  // Update edge-detection state
  this._wasDrifting = isDrifting;
  this._wasBoostActive = isBoostActive;
  this._wasSmokeActive = shouldSmoke;
  this._wasDustActive = isOnDirt;
  this._lastDriftLevel = driftLevel;
};

this._refreshVFXAnchors = function(forceReparent) {
  for (const name in this._vfx) {
    const obj = this._vfx[name];
    if (!obj) continue;
    const offset = this._vfxOffsets[name];
    if (offset) {
      // Drive emitter positions from kart world transform to keep exact placement.
      _tmpWorldPos.copy(offset);
      target.localToWorld(_tmpWorldPos);
      obj.position.copy(_tmpWorldPos);
    }
  }
};

this._disableAllVFX = function() {
  for (const name in this._vfx) {
    const obj = this._vfx[name];
    if (!obj) continue;
    obj.visible = false;
    if (game && game.behaviorManager) {
      game.behaviorManager.sendEventToObjectBehaviors(obj, "vfxStop", {});
    }
  }
};

// --- VFX helper methods ---

this._setDriftVFXActive = function(active) {
  const names = ["DriftGlowLeft", "DriftGlowRight", "DriftSparksLeft", "DriftSparksRight"];
  const eventName = active ? "vfxPlay" : "vfxStop";
  for (let i = 0; i < names.length; i++) {
    const obj = this._vfx[names[i]];
    if (obj) {
      game.behaviorManager.sendEventToObjectBehaviors(obj, eventName, {});
    }
  }
};

this._setBoostVFXActive = function(active) {
  const names = ["BoostFlameLeft", "BoostFlameRight"];
  const eventName = active ? "vfxPlay" : "vfxStop";
  for (let i = 0; i < names.length; i++) {
    const obj = this._vfx[names[i]];
    if (obj) {
      game.behaviorManager.sendEventToObjectBehaviors(obj, eventName, {});
    }
  }
};

this._setSmokeActive = function(active) {
  const names = ["EngineSmoke1", "EngineSmoke2"];
  const eventName = active ? "vfxPlay" : "vfxStop";
  for (let i = 0; i < names.length; i++) {
    const obj = this._vfx[names[i]];
    if (obj) {
      game.behaviorManager.sendEventToObjectBehaviors(obj, eventName, {});
    }
  }
};

this._setDustActive = function(active) {
  const obj = this._vfx["WheelDust"];
  if (obj) {
    const eventName = active ? "vfxPlay" : "vfxStop";
    game.behaviorManager.sendEventToObjectBehaviors(obj, eventName, {});
  }
};

this._updateDriftColor = function(hexColor) {
  _tmpColor.set(hexColor);
  const colorData = { color: "#" + _tmpColor.getHexString() };
  const glowNames = ["DriftGlowLeft", "DriftGlowRight", "DriftSparksLeft", "DriftSparksRight"];
  for (let i = 0; i < glowNames.length; i++) {
    const obj = this._vfx[glowNames[i]];
    if (obj) {
      game.behaviorManager.sendEventToObjectBehaviors(obj, "vfxSetColor", colorData);
    }
  }
};

this.onEvent = function(msg, data) {
  if (this._vfxDisabled) return;
  if (msg === "reset") {
    this._wasDrifting = false;
    this._wasBoostActive = false;
    this._wasSmokeActive = false;
    this._wasDustActive = false;
    this._lastDriftLevel = 0;
    this._setDriftVFXActive(false);
    this._setBoostVFXActive(false);
    this._setSmokeActive(false);
    this._setDustActive(false);
  }
};

this.dispose = function() {
  this._vfx = null;
  this.game = null;
};
