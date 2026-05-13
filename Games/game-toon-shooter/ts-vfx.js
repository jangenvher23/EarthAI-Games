const NEAR_MISS_DRAMA = {
  distance: 0.35,
  cooldown: 3.0,
  timeScale: 0.3,
  duration: 0.5,
  cameraZoom: 1.15
};

const COLORS = {
  dust: 0xc9a36a,
  dustDark: 0x8b6a3e,
  steel: 0x6f7a86,
  p1: 0x45d16e,
  p2: 0xe84c4c,
  p3: 0x4da3ff,
  p4: 0xf6d64a,
  warning: 0xffc44d,
  tracer: 0xf7f7ff,
  near: 0x4de7ff
};

let state = null;
let game;
let erth;
let gameObject;

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function markRuntimeOnly(obj) {
  if (!obj) return obj;
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  if (obj.traverse) {
    obj.traverse(function(child) {
      child.userData = child.userData || {};
      child.userData.isRuntimeOnly = true;
    });
  }
  return obj;
}

function disposeMaterial(material) {
  if (!material) return;
  if (Array.isArray(material)) {
    for (let i = 0; i < material.length; i++) disposeMaterial(material[i]);
    return;
  }
  if (material.map && material.map.dispose) material.map.dispose();
  if (material.alphaMap && material.alphaMap.dispose) material.alphaMap.dispose();
  if (material.dispose) material.dispose();
}

function disposeObject(obj) {
  if (!obj) return;
  obj.traverse(function(child) {
    if (!obj.isSprite && child.geometry && child.geometry.dispose) child.geometry.dispose();
    if (child.material) disposeMaterial(child.material);
  });
  if (obj.parent) obj.parent.remove(obj);
}

async function addRuntimeChild(parent, obj) {
  markRuntimeOnly(obj);
  if (erth && erth.scene) {
    const parentGO = erth.object.createFromThreeObject(parent);
    const objGO = erth.object.createFromThreeObject(obj);
    await erth.scene.addObject(objGO, parentGO);
    return;
  }
  parent.add(obj);
}

function createLine(points, color, opacity) {
  let geometry = new THREE.BufferGeometry().setFromPoints(points);
  let material = new THREE.LineBasicNodeMaterial({
    color: color,
    transparent: true,
    opacity: opacity == null ? 1 : opacity,
    depthWrite: false
  });
  let line = new THREE.Line(geometry, material);
  markRuntimeOnly(line);
  return line;
}

function createSprite(color, size) {
  let canvas = document.createElement("canvas"); // @check-ok
  canvas.width = 32;
  canvas.height = 32;
  let ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(16, 16, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  let texture = new THREE.CanvasTexture(canvas);
  let material = new THREE.SpriteNodeMaterial({ color: color, map: texture, transparent: true, opacity: 0.9 });
  let sprite = new THREE.Sprite(material);
  sprite.scale.set(size, size, size);
  markRuntimeOnly(sprite);
  return sprite;
}

function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

function getTeamColor(team) {
  if (team === "p1") return COLORS.p1;
  if (team === "p2") return COLORS.p2;
  if (team === "p3") return COLORS.p3;
  if (team === "p4") return COLORS.p4;
  return COLORS.warning;
}

function getWeaponState(entity, weaponId) {
  let id = weaponId || entity.weapon.id;
  return entity.weapon.states[id];
}

function distancePointToSegmentXZ(point, start, end) {
  let px = point.x;
  let pz = point.z;
  let sx = start.x;
  let sz = start.z;
  let ex = end.x;
  let ez = end.z;
  let dx = ex - sx;
  let dz = ez - sz;
  let lenSq = dx * dx + dz * dz;
  if (lenSq === 0) return Math.hypot(px - sx, pz - sz);
  let t = ((px - sx) * dx + (pz - sz) * dz) / lenSq;
  t = THREE.MathUtils.clamp(t, 0, 1);
  let cx = sx + t * dx;
  let cz = sz + t * dz;
  return Math.hypot(px - cx, pz - cz);
}

// ---------------------------------------------------------------------------
// Animation functions
// ---------------------------------------------------------------------------

function updateAnimationState(entity, stateName) {
  let mixerData = entity.mixerData;
  if (!mixerData || entity.isDead) return;
  if (mixerData.current === "death") return;
  let weaponState = getWeaponState(entity);
  let isReloading = weaponState && weaponState.reloadTimer > 0 && mixerData.actions.reload;
  if (isReloading && stateName !== "reload") return;
  let isStunned = entity.stunTimer > 0 && mixerData.actions.hit;
  if (isStunned && stateName !== "hit") return;
  if (mixerData.current === stateName) return;
  let next = mixerData.actions[stateName];
  if (!next) return;
  let current = mixerData.actions[mixerData.current];
  if (current) current.fadeOut(0.15);
  next.reset();
  next.fadeIn(0.15);
  next.play();
  mixerData.current = stateName;
}

function triggerShootAnimation(entity) {
  let mixerData = entity.mixerData;
  if (!mixerData || !mixerData.actions.shoot) return;
  mixerData.actions.shoot.reset();
  mixerData.actions.shoot.play();
}

function playDeathAnimation(entity) {
  let mixerData = entity.mixerData;
  if (!mixerData) return;
  let keys = Object.keys(mixerData.actions);
  for (let i = 0; i < keys.length; i++) {
    let action = mixerData.actions[keys[i]];
    if (action && action !== mixerData.actions.death) action.fadeOut(0.1);
  }
  if (mixerData.actions.death) {
    mixerData.actions.death.reset();
    mixerData.actions.death.fadeIn(0.1);
    mixerData.actions.death.play();
    mixerData.current = "death";
  }
}

function updateMixers(dt) {
  for (let i = 0; i < state.mixers.length; i++) {
    state.mixers[i].update(dt);
  }
}

// ---------------------------------------------------------------------------
// Muzzle flash
// ---------------------------------------------------------------------------

function triggerMuzzle(entity, dir, weapon) {
  if (!entity.muzzle) return;
  let forward = dir.clone().normalize();
  let right = new THREE.Vector3(-forward.z, 0, forward.x);
  let pos = entity.position.clone();
  pos.y = 1.05;
  pos.addScaledVector(forward, 0.9);
  pos.addScaledVector(right, 0.25);
  entity.muzzle.position.copy(pos);
  let size = weapon && weapon.muzzleSize ? weapon.muzzleSize : 0.3;
  entity.muzzle.scale.set(size, size, size);
  entity.muzzle.visible = true; // @check-ok three sprite
  entity.muzzle.life = weapon && weapon.pellets ? 0.08 : 0.06;
}

function updateMuzzleFlash(entity, dt) {
  if (!entity.muzzle || !entity.muzzle.visible) return;
  entity.muzzle.life -= dt;
  if (entity.muzzle.life <= 0) entity.muzzle.visible = false; // @check-ok three sprite
}

// ---------------------------------------------------------------------------
// Tracers
// ---------------------------------------------------------------------------

function spawnTracer(start, end, color, life, opacity) {
  let line = createLine([start, end], color == null ? COLORS.tracer : color, opacity == null ? 0.85 : opacity);
  line.userData.life = life == null ? 0.06 : life;
  addRuntimeChild(target, line);
  state.traces.push(line);
}

function updateTraces(dt) {
  let next = [];
  for (let i = 0; i < state.traces.length; i++) {
    let line = state.traces[i];
    line.userData.life -= dt;
    if (line.userData.life <= 0) {
      disposeObject(line);
    } else {
      next.push(line);
    }
  }
  state.traces = next;
}

// ---------------------------------------------------------------------------
// Explosion sprites
// ---------------------------------------------------------------------------

function spawnExplosion(position) {
  let smoke = createSprite(0x666666, 2.4);
  smoke.position.copy(position.clone().add(new THREE.Vector3(0, 1.2, 0)));
  smoke.userData.life = 0.4;
  addRuntimeChild(target, smoke);
  state.sprites.push(smoke);
}

function updateSprites(dt) {
  let next = [];
  for (let i = 0; i < state.sprites.length; i++) {
    let sprite = state.sprites[i];
    sprite.userData.life -= dt;
    sprite.material.opacity = Math.max(0, sprite.userData.life / 0.4);
    sprite.scale.multiplyScalar(1 + dt * 1.5);
    if (sprite.userData.life <= 0) {
      console.error("Dispose");
      disposeObject(sprite);
    } else {
      next.push(sprite);
    }
  }
  state.sprites = next;
}

// ---------------------------------------------------------------------------
// Hit particles
// ---------------------------------------------------------------------------

function spawnHitEffect(position, team, count, speed) {
  let total = count == null ? 5 : count;
  let velocityScale = speed == null ? 3 : speed;
  for (let i = 0; i < total; i++) {
    let size = 0.08 + Math.random() * 0.1;
    let particle = markRuntimeOnly(new THREE.Mesh(
      new THREE.SphereGeometry(size, 6, 6),
      new THREE.MeshBasicNodeMaterial({ color: getTeamColor(team), transparent: true, opacity: 0.9 })
    ));
    particle.position.copy(position);
    particle.position.y = 0.8 + Math.random() * 0.6;
    let angle = Math.random() * Math.PI * 2;
    particle.userData.velocity = new THREE.Vector3(
      Math.cos(angle) * velocityScale,
      2 + Math.random() * 3,
      Math.sin(angle) * velocityScale
    );
    particle.userData.life = 0.4 + Math.random() * 0.25;
    particle.userData.maxLife = particle.userData.life;
    addRuntimeChild(target, particle);
    state.particles.push(particle);
  }
}

function updateParticles(dt) {
  let gravity = -15;
  let next = [];
  for (let i = 0; i < state.particles.length; i++) {
    let particle = state.particles[i];
    particle.userData.life -= dt;
    particle.userData.velocity.y += gravity * dt;
    particle.position.addScaledVector(particle.userData.velocity, dt);
    if (particle.position.y < 0.05) {
      particle.position.y = 0.05;
      particle.userData.velocity.y *= -0.3;
      particle.userData.velocity.x *= 0.7;
      particle.userData.velocity.z *= 0.7;
    }
    particle.material.opacity = Math.max(0, (particle.userData.life / particle.userData.maxLife) * 0.9);
    if (particle.userData.life <= 0) {
      disposeObject(particle);
    } else {
      next.push(particle);
    }
  }
  state.particles = next;
}

// ---------------------------------------------------------------------------
// Near-miss drama and time scale
// ---------------------------------------------------------------------------

function checkNearMiss(start, end, target) {
  if (target.nearMissCooldown > 0) return;
  let dist = distancePointToSegmentXZ(target.position, start, end);
  if (dist <= NEAR_MISS_DRAMA.distance) {
    setTimeScale(NEAR_MISS_DRAMA.timeScale, NEAR_MISS_DRAMA.duration);
    state.fx.fovPulse = Math.max(state.fx.fovPulse, 1);
    target.dashCooldown = 0;
    target.nearMissCooldown = NEAR_MISS_DRAMA.cooldown;
    if (state.api.showBanner) state.api.showBanner("CLOSE!", 0.35);
    spawnTracer(start, end, COLORS.near, NEAR_MISS_DRAMA.duration, 0.75);
  }
}

function setTimeScale(scale, duration) {
  state.fx.timeScale = scale;
  state.fx.timeScaleTimer = duration;
}

// ---------------------------------------------------------------------------
// FX timers (banner + time-scale recovery + hitstop)
// ---------------------------------------------------------------------------

function updateFxTimers(dt) {
  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0 && state.api.clearBanner) state.api.clearBanner();
  }
  if (state.fx.timeScaleTimer > 0) {
    state.fx.timeScaleTimer -= dt;
    if (state.fx.timeScaleTimer <= 0) state.fx.timeScale = 1;
  }
  if (state.fx.hitstopTimer > 0) state.fx.hitstopTimer -= dt;
}

// ---------------------------------------------------------------------------
// Stun visual (tilt entity group)
// ---------------------------------------------------------------------------

function updateStunVisual(entity, dt) {
  if (!entity || !entity.group) return;
  let hasHitClip = Boolean(entity.mixerData && entity.mixerData.actions.hit);
  if (hasHitClip) {
    entity.group.rotation.x = moveToward(entity.group.rotation.x, 0, dt * 8);
    return;
  }
  let targetTilt = entity.stunTimer > 0 ? -0.6 : 0;
  entity.stunTilt = moveToward(entity.stunTilt || 0, targetTilt, dt * 5.5);
  entity.group.rotation.x = entity.stunTilt;
}

// ---------------------------------------------------------------------------
// Cleanup
// ---------------------------------------------------------------------------

function clearFx() {
  let i;
  for (i = 0; i < state.traces.length; i++) disposeObject(state.traces[i]);
  state.traces = [];
  for (i = 0; i < state.sprites.length; i++) disposeObject(state.sprites[i]);
  state.sprites = [];
  for (i = 0; i < state.particles.length; i++) disposeObject(state.particles[i]);
  state.particles = [];
}

// ---------------------------------------------------------------------------
// Behavior lifecycle
// ---------------------------------------------------------------------------

this.init = function(_game) {
  try {
    game = _game;
    erth = this.erth;
    gameObject = this.gameObject;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("[tsVFX] ts_state not found in store — GameManager must init first");
      return;
    }

    state.api.spawnTracer = spawnTracer;
    state.api.updateTraces = updateTraces;
    state.api.spawnExplosion = spawnExplosion;
    state.api.updateSprites = updateSprites;
    state.api.spawnHitEffect = spawnHitEffect;
    state.api.updateParticles = updateParticles;
    state.api.triggerMuzzle = triggerMuzzle;
    state.api.updateMuzzleFlash = updateMuzzleFlash;
    state.api.updateAnimationState = updateAnimationState;
    state.api.triggerShootAnimation = triggerShootAnimation;
    state.api.playDeathAnimation = playDeathAnimation;
    state.api.updateMixers = updateMixers;
    state.api.updateFxTimers = updateFxTimers;
    state.api.setTimeScale = setTimeScale;
    state.api.checkNearMiss = checkNearMiss;
    state.api.updateStunVisual = updateStunVisual;
    state.api.clearFx = clearFx;
  } catch (err) {
    console.error("[tsVFX] init error:", err);
  }
};

this.update = function(dt) {
  try {
    if (!state) return;
    updateTraces(dt);
    updateSprites(dt);
    updateParticles(dt);
  } catch (err) {
    console.error("[tsVFX] update error:", err);
  }
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};

this.dispose = function() {
  try {
    if (state) clearFx();
  } catch (err) {
    console.error("[tsVFX] dispose error:", err);
  }
};
