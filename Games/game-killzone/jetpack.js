let _tmpVec = new THREE.Vector3();

let game;
let im;
let fuel = 0;
let timeSinceUse = 0;
let isBoosting = false;
let isSlowing = false;
let qDown = false;
let eDown = false;
let rawKeys = Object.create(null);
let onKeyDown = null;
let onKeyUp = null;

let particles = [];
let particleGroup = null;
let particleGeom = null;
let particleMat = null;
function numAttr(ctx, key, fallback) {
  let v = ctx.getAttribute(key);
  return (typeof v === "number" && Number.isFinite(v)) ? v : fallback;
}

function markRuntimeOnly(obj) {
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  obj.traverse(function(child) {
    child.userData = child.userData || {};
    child.userData.isRuntimeOnly = true;
  });
  return obj;
}

function buildVFX(ctx) {
  cleanupVFX();
  let color = ctx.attributes.particleColor || "#FF6600";
  let count = ctx.attributes.particleCount || 8;
  particleGroup = markRuntimeOnly(new THREE.Group());
  particleGroup.name = "__kzJetpackVFX";
  particleGeom = new THREE.SphereGeometry(0.04, 6, 6);
  particleMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(color),
    emissive: new THREE.Color(color),
    emissiveIntensity: 2,
    transparent: true,
    opacity: 0.8
  });
  for (let i = 0; i < count; i++) {
    let mesh = new THREE.Mesh(particleGeom, particleMat);
    mesh.userData.isRuntimeOnly = true;
    mesh.visible = false;
    mesh.userData._vel = new THREE.Vector3();
    mesh.userData._life = 0;
    mesh.userData._maxLife = 0.3 + Math.random() * 0.3;
    particles.push(mesh);
    particleGroup.add(mesh);
  }
  ctx.target.add(particleGroup);
  particleGroup.position.set(0, -0.5, 0);
}

function cleanupVFX() {
  if (particleGroup && particleGroup.parent) {
    particleGroup.parent.remove(particleGroup);
  }
  if (particleGeom) {
    particleGeom.dispose();
    particleGeom = null;
  }
  if (particleMat) {
    particleMat.dispose();
    particleMat = null;
  }
  particles = [];
  particleGroup = null;
}

function resetParticle(mesh) {
  mesh.position.set(
    (Math.random() - 0.5) * 0.3,
    0,
    (Math.random() - 0.5) * 0.3
  );
  mesh.userData._vel.set(
    (Math.random() - 0.5) * 0.5,
    -(1.5 + Math.random() * 1.5),
    (Math.random() - 0.5) * 0.5
  );
  mesh.userData._life = 0;
  mesh.userData._maxLife = 0.2 + Math.random() * 0.3;
  mesh.visible = true;
  let s = 0.5 + Math.random() * 0.5;
  mesh.scale.set(s, s, s);
}

function updateParticles(dt, active) {
  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];
    if (active && p.userData._life >= p.userData._maxLife) {
      resetParticle(p);
    }
    if (p.visible) {
      p.userData._life += dt;
      let t = p.userData._life / p.userData._maxLife;
      if (t >= 1) {
        p.visible = false;
      } else {
        _tmpVec.copy(p.userData._vel).multiplyScalar(dt);
        p.position.add(_tmpVec);
        let fade = 1 - t;
        p.scale.setScalar((0.5 + Math.random() * 0.5) * fade);
        if (p.material.opacity !== undefined) {
          p.material.opacity = fade * 0.8;
        }
      }
    }
  }
}

// --- Input polling ---
function pollKeys() {
  qDown = !!rawKeys["KeyQ"];
  eDown = !!rawKeys["KeyE"];
  if (!im) return;
  qDown = qDown || !!(im.getAction('kzJetpackBoost') || im.getAction("kz_JetpackBoost") || im.getAction("jetpackBoost"));
  eDown = eDown || !!(im.getAction('kzJetpackSlow') || im.getAction("kz_JetpackSlow") || im.getAction("jetpackSlow"));
}

// --- Editor mode ---
this.onEditorAdded = function(editor) {
  buildVFX(this);
  for (let i = 0; i < particles.length; i++) {
    resetParticle(particles[i]);
    particles[i].position.y = -(Math.random() * 0.5);
  }
};

this.onEditorUpdate = function() {
  let dt = 0.016;
  updateParticles(dt, true);
};

this.onEditorAttributesUpdated = function() {
  buildVFX(this);
  for (let i = 0; i < particles.length; i++) {
    resetParticle(particles[i]);
    particles[i].position.y = -(Math.random() * 0.5);
  }
};

this.onEditorDispose = function() {
  cleanupVFX();
};

// --- Play mode ---
this.init = function(_game) {
  game = _game;
  im = game.inputManager;
  fuel = numAttr(this, "maxFuel", 100);
  timeSinceUse = numAttr(this, "regenDelay", 0.7);
  isBoosting = false;
  isSlowing = false;
  qDown = false;
  eDown = false;

  buildVFX(this);
  if (typeof document !== "undefined") {
    onKeyDown = function(e) { rawKeys[e.code] = true; };
    onKeyUp = function(e) { rawKeys[e.code] = false; };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
  }

  this.erth.store.set("kz_fuel", fuel);
  this.erth.store.set("kz_maxFuel", fuel);
  this.erth.store.set("kz_jetpackActive", false);
};

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  pollKeys();
  let dead = this.erth.store.get("kz_dead");
  if (dead) {
    isBoosting = false;
    isSlowing = false;
    this.erth.store.set("kz_jetpackActive", false);
    updateParticles(dt, false);
    return;
  }

  let boostForce = numAttr(this, "boostForce", 8);
  let slowFactor = numAttr(this, "slowDescentFactor", 0.7);
  let descendForce = numAttr(this, "descendForce", 14);
  let passiveDescendForce = numAttr(this, "passiveDescendForce", 10.5);
  let maxFallSpeed = numAttr(this, "maxFallSpeed", 20);
  let maxFuel = numAttr(this, "maxFuel", 100);
  let drainRate = numAttr(this, "drainRate", 22);
  let regenRate = numAttr(this, "regenRate", 8);
  let regenDelay = numAttr(this, "regenDelay", 0.7);

  let velY = this.erth.store.get("kz_velocityY") || 0;
  let wasActive = isBoosting || isSlowing;
  isBoosting = false;
  isSlowing = false;

  if (qDown && fuel > 0) {
    velY = boostForce;
    fuel -= drainRate * dt;
    if (fuel < 0) fuel = 0;
    isBoosting = true;
    timeSinceUse = 0;
  }

  if (eDown && fuel > 0) {
    velY -= descendForce * dt;
    if (velY < 0) {
      velY *= (1 - slowFactor * dt * 1.5);
    }
    if (velY < -maxFallSpeed) velY = -maxFallSpeed;
    fuel -= drainRate * 0.5 * dt;
    if (fuel < 0) fuel = 0;
    isSlowing = true;
    timeSinceUse = 0;
  }

  let active = isBoosting || isSlowing;
  if (!active) {
    velY -= passiveDescendForce * dt;
    if (velY < -maxFallSpeed) velY = -maxFallSpeed;
    timeSinceUse += dt;
    if (timeSinceUse >= regenDelay && fuel < maxFuel) {
      fuel += regenRate * dt;
      if (fuel > maxFuel) fuel = maxFuel;
    }
  }

  this.erth.store.set("kz_fuel", fuel);
  this.erth.store.set("kz_velocityY", velY);
  this.erth.store.set("kz_jetpackActive", active);

  updateParticles(dt, active);
};

this.onStop = function() {
};

this.dispose = function() {
  if (typeof document !== "undefined") {
    if (onKeyDown) document.removeEventListener("keydown", onKeyDown);
    if (onKeyUp) document.removeEventListener("keyup", onKeyUp);
  }
  onKeyDown = null;
  onKeyUp = null;
  rawKeys = Object.create(null);
  cleanupVFX();
};
