// KZ Gun System — raycast shooting with ammo, reload, muzzle flash, impact VFX pool, camera shake
// Port of Gun.cs from Unity Killzone

let game;
let erth;
let target;
let store;
let behaviorCtx = null;

let _raycaster = new THREE.Raycaster();
let _rayOrigin = new THREE.Vector3();
let _rayDir = new THREE.Vector3();
let _tempVec = new THREE.Vector3();
let _shakeOffset = new THREE.Vector3();
let _shotEnd = new THREE.Vector3();
let _muzzleWorld = new THREE.Vector3();

let damage = 10;
let range = 100;
let fireRate = 15;
let maxAmmo = 50;
let reloadTime = 1.1;
let bulletSpeed = 200;
let currentAmmo = 50;
let fireTimer = 0;
let isReloading = false;
let reloadTimer = 0;
let isFiring = false;

let shakeIntensity = 0;
let shakeDuration = 0;
let shakeTimer = 0;
let originalCamPos = new THREE.Vector3();
let shakeActive = false;

let muzzleFlashMesh = null;
let muzzleFlashGeo = null;
let muzzleFlashMat = null;
let muzzleFlashTimer = 0;
const MUZZLE_FLASH_DURATION = 0.04;

const IMPACT_POOL_SIZE = 10;
let impactPool = [];
let impactGeo = null;
let impactMat = null;
let bloodMat = null;
const TRACER_POOL_SIZE = 24;
let tracerPool = [];
let tracerGeo = null;

let audioCtx = null;
let audioBuffers = {};

let _primaryPrev = 0;
let _reloadPrev = false;
let rawMouseDown = false;
let onMouseDown = null;
let onMouseUp = null;

let runtimeObjects = [];

function isDescendantOf(obj, root) {
  let cur = obj;
  while (cur) {
    if (cur === root) return true;
    cur = cur.parent;
  }
  return false;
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

// --- Audio ---
function loadSoundFromRef(ref, key) {
  if (!ref) return;
  erth.asset.audio.getUrl(ref).then(function(url) {
    if (!url || !audioCtx) return;
    fetch(url).then(function(res) {
      return res.arrayBuffer();
    }).then(function(data) {
      return audioCtx.decodeAudioData(data);
    }).then(function(buffer) {
      audioBuffers[key] = buffer;
    }).catch(function() {});
  }).catch(function() {});
}

function loadSound(attrName, assetName, key) {
  let ref = behaviorCtx && behaviorCtx.getAttribute ? behaviorCtx.getAttribute(attrName) : null;
  if (ref) {
    loadSoundFromRef(ref, key);
  } else {
    erth.asset.audio.findByName(assetName).then(function(foundRef) {
      loadSoundFromRef(foundRef, key);
    }).catch(function() {});
  }
}

function playSound(key, volume) {
  if (!audioCtx || !audioBuffers[key]) return;
  let source = audioCtx.createBufferSource();
  source.buffer = audioBuffers[key];
  let gain = audioCtx.createGain();
  gain.gain.value = volume || 0.5;
  source.connect(gain);
  gain.connect(audioCtx.destination);
  source.start(0);
}

// --- Impact VFX Pool ---
function createImpactPool() {
  impactGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
  impactMat = new THREE.MeshBasicNodeMaterial({ color: 0xffaa00, transparent: true, opacity: 1.0 });
  bloodMat = new THREE.MeshBasicNodeMaterial({ color: 0xcc0000, transparent: true, opacity: 1.0 });

  for (let i = 0; i < IMPACT_POOL_SIZE; i++) {
    let mat = new THREE.MeshBasicNodeMaterial({ color: 0xffaa00, transparent: true, opacity: 1.0 });
    let mesh = new THREE.Mesh(impactGeo, mat);
    mesh.visible = false;
    mesh.scale.set(1, 1, 1);
    markRuntimeOnly(mesh);
    if (game && typeof game.addObject === "function") {
      game.addObject(mesh);
    } else if (erth && erth.object && erth.scene) {
      let impactObj = erth.object.createFromThreeObject(mesh);
      Promise.resolve(erth.scene.addObject(impactObj)).catch(function() {});
    }
    impactPool.push({ mesh: mesh, mat: mat, life: 0, maxLife: 0.3, active: false, isBlood: false });
    runtimeObjects.push({ mesh: mesh, geo: null, mat: mat });
  }
}

function createTracerPool() {
  tracerGeo = new THREE.SphereGeometry(0.045, 8, 8);
  for (let i = 0; i < TRACER_POOL_SIZE; i++) {
    let mat = new THREE.MeshBasicNodeMaterial({
      color: 0xff3a3a,
      transparent: true,
      opacity: 0.95
    });
    let mesh = new THREE.Mesh(tracerGeo, mat);
    mesh.visible = false;
    markRuntimeOnly(mesh);
    if (game && typeof game.addObject === "function") {
      game.addObject(mesh);
    } else if (erth && erth.object && erth.scene) {
      let tracerObj = erth.object.createFromThreeObject(mesh);
      Promise.resolve(erth.scene.addObject(tracerObj)).catch(function() {});
    }
    tracerPool.push({
      mesh: mesh,
      mat: mat,
      active: false,
      life: 0,
      maxLife: 0.25,
      velocity: new THREE.Vector3()
    });
    runtimeObjects.push({ mesh: mesh, geo: null, mat: mat });
  }
}

function spawnTracer(start, end) {
  let slot = null;
  for (let i = 0; i < tracerPool.length; i++) {
    if (!tracerPool[i].active) {
      slot = tracerPool[i];
      break;
    }
  }
  if (!slot && tracerPool.length > 0) slot = tracerPool[0];
  if (!slot) return;
  _tempVec.copy(end).sub(start);
  let dist = _tempVec.length();
  if (dist < 0.001) return;
  _tempVec.multiplyScalar(1 / dist);
  let speed = Math.max(70, bulletSpeed);
  slot.mesh.position.copy(start);
  slot.velocity.copy(_tempVec).multiplyScalar(speed);
  slot.maxLife = Math.min(0.35, Math.max(0.08, dist / speed));
  slot.life = slot.maxLife;
  slot.active = true;
  slot.mesh.visible = true;
  slot.mat.opacity = 0.95;
}

function getMuzzleWorldPosition(out) {
  if (!out) return;
  if (muzzleFlashMesh) {
    muzzleFlashMesh.getWorldPosition(out);
    return;
  }
  if (target) {
    target.getWorldPosition(out);
    target.getWorldDirection(_tempVec);
    out.addScaledVector(_tempVec, -0.6);
    out.y += 1.2;
    return;
  }
  game.camera.getWorldPosition(out);
}

function spawnImpact(position, isEnemy) {
  let oldest = null;
  let oldestLife = Infinity;

  for (let i = 0; i < impactPool.length; i++) {
    let entry = impactPool[i];
    if (!entry.active) {
      oldest = entry;
      break;
    }
    if (entry.life < oldestLife) {
      oldestLife = entry.life;
      oldest = entry;
    }
  }

  if (!oldest) return;

  oldest.active = true;
  oldest.life = oldest.maxLife;
  oldest.isBlood = isEnemy;
  oldest.mesh.position.copy(position);
  oldest.mesh.visible = true;

  if (isEnemy) {
    oldest.mat.color.set(0xcc0000);
    oldest.mesh.scale.set(1.5, 1.5, 1.5);
  } else {
    oldest.mat.color.set(0xffaa00);
    oldest.mesh.scale.set(1, 1, 1);
  }
  oldest.mat.opacity = 1.0;
}

// --- Muzzle Flash ---
function createMuzzleFlash() {
  muzzleFlashGeo = new THREE.SphereGeometry(0.06, 6, 4);
  muzzleFlashMat = new THREE.MeshBasicNodeMaterial({ color: 0xffff44, transparent: true, opacity: 1.0 });
  muzzleFlashMesh = new THREE.Mesh(muzzleFlashGeo, muzzleFlashMat);
  muzzleFlashMesh.visible = false;
  markRuntimeOnly(muzzleFlashMesh);
  target.add(muzzleFlashMesh); // @check-ok: called from init after target is set
  muzzleFlashMesh.position.set(0, 0.1, -0.5);
  runtimeObjects.push({ mesh: muzzleFlashMesh, geo: muzzleFlashGeo, mat: muzzleFlashMat });
}

function showMuzzleFlash() {
  if (!muzzleFlashMesh) return;
  muzzleFlashMesh.visible = true;
  muzzleFlashTimer = MUZZLE_FLASH_DURATION;
  let s = 0.8 + Math.random() * 0.4;
  muzzleFlashMesh.scale.set(s, s, s);
  muzzleFlashMesh.rotation.z = Math.random() * Math.PI * 2;
}

// --- Camera Shake ---
function triggerShake(intensity, duration) {
  shakeIntensity = intensity;
  shakeDuration = duration;
  shakeTimer = duration;
  if (!shakeActive) {
    originalCamPos.copy(game.camera.position);
    shakeActive = true;
  }
}

function updateShake(deltaTime) {
  if (shakeTimer <= 0) {
    if (shakeActive) {
      shakeActive = false;
    }
    return;
  }

  shakeTimer -= deltaTime;
  let t = shakeTimer / shakeDuration;
  let intensity = shakeIntensity * t;

  _shakeOffset.set(
    (Math.random() - 0.5) * 2 * intensity,
    (Math.random() - 0.5) * 2 * intensity,
    0
  );

  game.camera.position.add(_shakeOffset);
}

// --- Shooting ---
function shoot() {
  if (isReloading || currentAmmo <= 0) return;

  currentAmmo--;
  store.set("kz_ammo", currentAmmo);

  let cam = game.camera;
  cam.getWorldPosition(_rayOrigin);
  cam.getWorldDirection(_rayDir);

  _raycaster.set(_rayOrigin, _rayDir);
  _raycaster.far = range;

  let intersects = _raycaster.intersectObjects(game.scene.children, true);

  showMuzzleFlash();
  playSound("gunshot", 0.6);
  triggerShake(0.015, 0.06);

  if (intersects.length > 0) {
    let selectedHit = null;
    let selectedHitObj = null;

    for (let i = 0; i < intersects.length; i++) {
      let hit = intersects[i];

      if (target && isDescendantOf(hit.object, target)) {
        continue;
      }

      let hitObj = hit.object;
      while (hitObj) {
        if (hitObj.userData && hitObj.userData.kz_isEnemy) break;
        hitObj = hitObj.parent;
      }

      selectedHit = hit;
      selectedHitObj = hitObj || hit.object;
      break;
    }

    if (selectedHit && selectedHit.point) {
      _shotEnd.copy(selectedHit.point);
    } else {
      _shotEnd.copy(_rayOrigin).addScaledVector(_rayDir, range);
    }
    getMuzzleWorldPosition(_muzzleWorld);
    spawnTracer(_muzzleWorld, _shotEnd);

    if (selectedHit && selectedHitObj && selectedHitObj.userData && selectedHitObj.userData.kz_isEnemy) {
      spawnImpact(selectedHit.point, true);
      let hp = selectedHitObj.userData.kz_health;
      if (typeof hp !== "number") hp = 80;
      hp -= damage;
      selectedHitObj.userData.kz_health = hp;
      selectedHitObj.userData.kz_lastHitTime = Date.now();
      if (hp <= 0 && !selectedHitObj.userData.kz_dead) {
        selectedHitObj.userData.kz_dead = true;
        if (game && game.behaviorManager && target) {
          game.behaviorManager.sendEventToObjectBehaviors(target, "kz_kill", {});
        }
      }
      if (game && game.behaviorManager) {
        game.behaviorManager.sendEventToObjectBehaviors(selectedHitObj, "kz_enemy_damage", { amount: damage, point: selectedHit.point });
      }
    } else if (selectedHit) {
      spawnImpact(selectedHit.point, false);
    }
  } else {
    _shotEnd.copy(_rayOrigin).addScaledVector(_rayDir, range);
    getMuzzleWorldPosition(_muzzleWorld);
    spawnTracer(_muzzleWorld, _shotEnd);
  }

  if (currentAmmo <= 0) {
    startReload();
  }
}

// --- Reload ---
function startReload() {
  if (isReloading || currentAmmo >= maxAmmo) return;
  isReloading = true;
  reloadTimer = reloadTime;
  store.set("kz_isReloading", true);
  playSound("reload", 0.5);
}

function updateReload(deltaTime) {
  if (!isReloading) return;
  reloadTimer -= deltaTime;
  if (reloadTimer <= 0) {
    isReloading = false;
    currentAmmo = maxAmmo;
    store.set("kz_ammo", currentAmmo);
    store.set("kz_isReloading", false);
  }
}

// --- Editor Preview ---
this.onEditorAdded = function(editor) {
  target = this.gameObject._internal.three;
};

this.onEditorDispose = function() {
};

// --- Play Mode ---
this.init = function(_game) {
  game = _game;
  erth = this.erth;
  behaviorCtx = this;
  target = this.gameObject._internal.three;
  store = erth.store;

  damage = this.getAttribute("damage") || 10;
  range = this.getAttribute("range") || 100;
  fireRate = this.getAttribute("fireRate") || 15;
  maxAmmo = this.getAttribute("maxAmmo") || 50;
  reloadTime = this.getAttribute("reloadTime") || 1.1;
  bulletSpeed = this.getAttribute("bulletSpeed") || 200;
  currentAmmo = maxAmmo;

  store.set("kz_ammo", currentAmmo);
  store.set("kz_maxAmmo", maxAmmo);
  store.set("kz_isReloading", false);

  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    audioCtx = null;
  }
  loadSound("gunshotSound", "KZGunshot", "gunshot");
  loadSound("reloadSound", "KZReload", "reload");
  if (!game.camera) {
    console.error("[KZ Gun] Missing game camera; raycast shooting cannot work.");
  }

  createImpactPool();
  createMuzzleFlash();
  createTracerPool();

  if (typeof document !== "undefined") {
    onMouseDown = function(e) {
      if (e.button === 0) rawMouseDown = true;
    };
    onMouseUp = function(e) {
      if (e.button === 0) rawMouseDown = false;
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mouseup", onMouseUp);
  }
};

this.update = function(deltaTime) {
  if (store.get("kz_dead")) return;

  if (game && game.inputManager) {
    const im = game.inputManager;
    const primary = im.getMotion ? (im.getMotion('primary') || 0) : 0;
    const fireAction = !!(im.getAction && (im.getAction("primary") || im.getAction("fire") || im.getAction("kz_Fire")));
    isFiring = primary > 0.5 || fireAction || rawMouseDown;
    _primaryPrev = primary;
    const rNow = !!(im.getAction && (im.getAction('kz_Reload') || im.getAction('reload')));
    if (rNow && !_reloadPrev) startReload();
    _reloadPrev = rNow;
  }

  fireTimer -= deltaTime;
  if (isFiring && fireTimer <= 0 && !isReloading && currentAmmo > 0) {
    shoot();
    fireTimer = 1.0 / fireRate;
  }

  updateReload(deltaTime);

  if (muzzleFlashTimer > 0) {
    muzzleFlashTimer -= deltaTime;
    if (muzzleFlashTimer <= 0 && muzzleFlashMesh) {
      muzzleFlashMesh.visible = false;
    }
  }

  for (let i = 0; i < impactPool.length; i++) {
    let entry = impactPool[i];
    if (!entry.active) continue;
    entry.life -= deltaTime;
    if (entry.life <= 0) {
      entry.active = false;
      entry.mesh.visible = false;
    } else {
      let alpha = entry.life / entry.maxLife;
      entry.mat.opacity = alpha;
      if (entry.isBlood) {
        let expand = 1.5 + (1 - alpha) * 0.5;
        entry.mesh.scale.set(expand, expand, expand);
      }
    }
  }

  for (let i = 0; i < tracerPool.length; i++) {
    let tracer = tracerPool[i];
    if (!tracer.active) continue;
    tracer.life -= deltaTime;
    if (tracer.life <= 0) {
      tracer.active = false;
      tracer.mesh.visible = false;
      continue;
    }
    tracer.mesh.position.addScaledVector(tracer.velocity, deltaTime);
    tracer.mat.opacity = tracer.life / tracer.maxLife;
  }

  updateShake(deltaTime);
};

this.onEvent = function(msg, data) {
  if (msg === "kz_forceReload") {
    startReload();
  }
};

this.onStop = function() {
  _primaryPrev = 0;
  _reloadPrev = false;
  cleanupRuntimeObjects();
  if (typeof document !== "undefined") {
    if (onMouseDown) document.removeEventListener("mousedown", onMouseDown);
    if (onMouseUp) document.removeEventListener("mouseup", onMouseUp);
  }
  onMouseDown = null;
  onMouseUp = null;
  rawMouseDown = false;
};

this.dispose = function() {
  _primaryPrev = 0;
  _reloadPrev = false;
  cleanupRuntimeObjects();
  if (typeof document !== "undefined") {
    if (onMouseDown) document.removeEventListener("mousedown", onMouseDown);
    if (onMouseUp) document.removeEventListener("mouseup", onMouseUp);
  }
  onMouseDown = null;
  onMouseUp = null;
  rawMouseDown = false;
};

function cleanupRuntimeObjects() {
  for (let i = 0; i < runtimeObjects.length; i++) {
    let obj = runtimeObjects[i];
    if (obj.mesh && obj.mesh.parent) obj.mesh.parent.remove(obj.mesh);
    if (obj.geo) obj.geo.dispose();
    if (obj.mat) obj.mat.dispose();
  }
  runtimeObjects = [];
  impactPool = [];
  tracerPool = [];

  if (impactGeo) { impactGeo.dispose(); impactGeo = null; }
  if (impactMat) { impactMat.dispose(); impactMat = null; }
  if (bloodMat) { bloodMat.dispose(); bloodMat = null; }
  if (tracerGeo) { tracerGeo.dispose(); tracerGeo = null; }

  muzzleFlashMesh = null;
  muzzleFlashGeo = null;
  muzzleFlashMat = null;
  audioCtx = null;
  audioBuffers = {};
  behaviorCtx = null;
}
