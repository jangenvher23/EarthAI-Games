let game;
let pooledBullets = [];
let activeBullets = [];
// Pre-allocated scratch vectors — reused each update() frame to avoid GC
let _scratchOrigin, _scratchDir, _scratchTemp;
let activeDamageNumbers = [];
let bulletCoreGeo, bulletHaloGeo, bulletTrailGeo, bulletFinGeo;
let muzzleFlashGeo, muzzleFlashMat, muzzleFlashMesh;
let autoShootTimer = 0;
let shootSoundRef = null;
let shootSoundUrl = null;
let lightningForkTimer = 0;
let missileTimer = 0;
let laserBeamTimer = 0;
let chaosOrbTimer = 0;
let activeImpactEffects = [];
const WORLD_BULLET_LIMIT = 105;

const WEAPON_TYPES = {
  Lightning: { color: 0x79d8ff, emissive: 0x9ee8ff, speed: 1.4, damage: 0.8, count: 1, scale: 1.0, trail: 1.2, pulse: 24, halo: 0.6 },
  Missile: { color: 0xff5f30, emissive: 0xff7b3d, speed: 0.7, damage: 2.5, count: 1, scale: 1.35, trail: 1.55, pulse: 16, halo: 0.68 },
  MultiShot: { color: 0x76ff8f, emissive: 0x9bffae, speed: 1.0, damage: 0.5, count: 3, scale: 0.86, trail: 1.05, pulse: 28, halo: 0.52 },
  Laser: { color: 0xff4a40, emissive: 0xff8a7e, speed: 2.0, damage: 0.6, count: 1, scale: 0.95, trail: 1.9, pulse: 34, halo: 0.62 },
  ChaosOrb: { color: 0xb06bff, emissive: 0xd2a8ff, speed: 0.5, damage: 3.0, count: 1, scale: 1.55, trail: 0.9, pulse: 12, halo: 0.72 }
};

this.init = function(_game) {
  game = _game;
  _scratchOrigin = new THREE.Vector3();
  _scratchDir = new THREE.Vector3();
  _scratchTemp = new THREE.Vector3();
  shootSoundRef = this.getAttribute("shootSound") || null;
  if (shootSoundRef && this.erth && this.erth.asset && this.erth.asset.audio) {
    this.erth.asset.audio.getUrl(shootSoundRef).then(function(url) { shootSoundUrl = url; }).catch(function() {});
  }

  bulletCoreGeo = new THREE.SphereGeometry(0.14, 10, 10);
  bulletHaloGeo = new THREE.SphereGeometry(0.26, 10, 10);
  bulletTrailGeo = new THREE.ConeGeometry(0.11, 0.62, 10);
  bulletFinGeo = new THREE.PlaneGeometry(0.62, 0.1);

  const poolSize = 50;
  for (let i = 0; i < poolSize; i++) {
    const mesh = createBulletVisual.call(this, 'Combat.BulletPool.' + i);
    this.gameObject._internal.three.add(mesh);
    pooledBullets.push(mesh);
  }

  muzzleFlashGeo = new THREE.SphereGeometry(0.3, 8, 8);
  muzzleFlashMat = new THREE.MeshBasicNodeMaterial({
    color: 0xffffaa,
    transparent: true,
    opacity: 0.9
  });
  muzzleFlashMesh = new THREE.Mesh(muzzleFlashGeo, muzzleFlashMat);
  muzzleFlashMesh.name = 'Combat.MuzzleFlash';
  muzzleFlashMesh.visible = false;
  muzzleFlashMesh.userData.isRuntimeOnly = true;
  muzzleFlashMesh.scale.set(1, 1, 1);
  this.gameObject._internal.three.add(muzzleFlashMesh);
  this.muzzleFlashLife = 0;

  this.erth.store.set('sv_activeWeapon', 'Lightning');
};

function createBulletVisual(name) {
  const bullet = new THREE.Group();
  bullet.name = name;
  bullet.visible = false;
  bullet.userData.isRuntimeOnly = true;

  const coreMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(0x99dfff),
    emissive: new THREE.Color(0x99dfff),
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.55
  });
  const haloMat = new THREE.MeshBasicNodeMaterial({
    color: 0x99dfff,
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  });
  const trailMat = new THREE.MeshBasicNodeMaterial({
    color: 0x99dfff,
    transparent: true,
    opacity: 0.5,
    depthWrite: false
  });
  const finMatA = new THREE.MeshBasicNodeMaterial({
    color: 0x99dfff,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const finMatB = new THREE.MeshBasicNodeMaterial({
    color: 0x99dfff,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const core = new THREE.Mesh(bulletCoreGeo, coreMat);
  core.castShadow = true;
  const halo = new THREE.Mesh(bulletHaloGeo, haloMat);
  const trail = new THREE.Mesh(bulletTrailGeo, trailMat);
  trail.rotation.x = Math.PI;
  trail.position.z = -0.36;
  const finA = new THREE.Mesh(bulletFinGeo, finMatA);
  finA.position.z = -0.04;
  const finB = new THREE.Mesh(bulletFinGeo, finMatB);
  finB.position.z = -0.04;
  finB.rotation.z = Math.PI * 0.5;

  bullet.add(core);
  bullet.add(halo);
  bullet.add(trail);
  bullet.add(finA);
  bullet.add(finB);

  bullet.userData.core = core;
  bullet.userData.halo = halo;
  bullet.userData.trail = trail;
  bullet.userData.finA = finA;
  bullet.userData.finB = finB;
  bullet.userData.pulseOffset = Math.random() * Math.PI * 2;
  return bullet;
}

function queueEnemyDamage(erthStore, enemyId, damage) {
  if (enemyId == null) return;
  const queued = erthStore.get('sv_damageEnemyQueue') || [];
  queued.push({
    id: enemyId,
    damage: damage,
    timestamp: Date.now() + Math.random()
  });
  erthStore.set('sv_damageEnemyQueue', queued);
}

function clearCombatRuntime() {
  for (let i = activeBullets.length - 1; i >= 0; i--) {
    const bullet = activeBullets[i];
    bullet.visible = false;
    bullet.userData.velocity = null;
    bullet.userData.distanceTraveled = 0;
    pooledBullets.push(bullet);
  }
  activeBullets = [];

  for (let i = activeDamageNumbers.length - 1; i >= 0; i--) {
    const sprite = activeDamageNumbers[i];
    game.removeObject(sprite); // @check-ok
    if (sprite.material && sprite.material.map) sprite.material.map.dispose();
    if (sprite.material) sprite.material.dispose();
  }
  activeDamageNumbers = [];

  for (let i = activeImpactEffects.length - 1; i >= 0; i--) {
    const fx = activeImpactEffects[i];
    if (fx.mesh && fx.mesh.parent) fx.mesh.parent.remove(fx.mesh);
    if (fx.mesh && fx.mesh.geometry) fx.mesh.geometry.dispose();
    if (fx.mesh && fx.mesh.material) fx.mesh.material.dispose();
  }
  activeImpactEffects = [];
  autoShootTimer = 0;
  lightningForkTimer = 0;
  missileTimer = 0;
  laserBeamTimer = 0;
  chaosOrbTimer = 0;
}

function getBullet(origin, direction, weaponType) {
  const weapon = WEAPON_TYPES[weaponType] || WEAPON_TYPES.Lightning;
  let bullet;
  if (pooledBullets.length > 0) {
    bullet = pooledBullets.pop();
  } else {
    bullet = createBulletVisual.call(this, 'Combat.Bullet.Dynamic');
    this.gameObject._internal.three.add(bullet);
  }

  bullet.name = 'Combat.Bullet.' + weaponType;
  bullet.position.copy(origin);
  bullet.visible = true;
  const core = bullet.userData.core;
  const halo = bullet.userData.halo;
  const trail = bullet.userData.trail;
  if (core && core.material) {
    core.material.color.setHex(weapon.color);
    core.material.emissive.setHex(weapon.emissive);
    core.material.emissiveIntensity = 1.8;
    core.scale.setScalar(weapon.scale || 1);
  }
  if (halo && halo.material) {
    halo.material.color.setHex(weapon.emissive);
    halo.material.opacity = weapon.halo != null ? weapon.halo : 0.56;
    halo.scale.setScalar((weapon.scale || 1) * 1.08);
  }
  if (trail && trail.material) {
    trail.material.color.setHex(weapon.emissive);
    trail.material.opacity = 0.58;
    const trailScale = (weapon.trail || 1.2) + weapon.speed * 0.35;
    trail.scale.set(1, trailScale, 1);
  }
  const finA = bullet.userData.finA;
  const finB = bullet.userData.finB;
  if (finA && finA.material) {
    finA.material.color.setHex(weapon.emissive);
    finA.material.opacity = 0.32 + weapon.speed * 0.08;
  }
  if (finB && finB.material) {
    finB.material.color.setHex(weapon.color);
    finB.material.opacity = 0.22 + weapon.speed * 0.06;
  }
  bullet.renderOrder = 999;
  bullet.frustumCulled = false;

  const bulletSpeedBonus = this.erth.store.get('sv_bulletSpeedBonus') || 0;
  const speed = (this.attributes.bulletSpeed + bulletSpeedBonus) * weapon.speed;
  const directionNormalized = direction.clone().normalize();
  bullet.userData.velocity = directionNormalized.multiplyScalar(speed);
  bullet.userData.distanceTraveled = 0;
  bullet.userData.age = 0;
  bullet.userData.damage = this.attributes.bulletDamage * weapon.damage;
  bullet.userData.weaponType = weaponType;
  bullet.userData.pulseSpeed = weapon.pulse || 24;
  bullet.lookAt(origin.clone().add(directionNormalized));

  activeBullets.push(bullet);
  if (shootSoundUrl) { try { const a = new Audio(shootSoundUrl); a.volume = 0.25; a.play().catch(function(){}); } catch(e){} }
  return bullet;
}

function releaseBullet(bullet) {
  const idx = activeBullets.indexOf(bullet);
  if (idx > -1) {
    activeBullets.splice(idx, 1);
    bullet.visible = false;
    bullet.userData.velocity = null;
    bullet.userData.distanceTraveled = 0;
    bullet.userData.age = 0;
    pooledBullets.push(bullet);
  }
}

function spawnImpactEffect(position, colorHex, baseScale, lifetime) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.1, 0.18, 18),
    new THREE.MeshBasicNodeMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.95,
      depthTest: false
    })
  );
  ring.name = 'Combat.ImpactEffect';
  ring.userData.isRuntimeOnly = true;
  ring.position.copy(position);
  ring.position.y += 0.05;
  ring.rotation.x = -Math.PI * 0.5;
  ring.scale.set(baseScale, baseScale, baseScale);
  this.gameObject._internal.three.add(ring);
  activeImpactEffects.push({
    mesh: ring,
    life: lifetime,
    maxLife: lifetime,
    growth: 1.8
  });

  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicNodeMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      depthTest: false
    })
  );
  flash.name = 'Combat.ImpactFlash';
  flash.userData.isRuntimeOnly = true;
  flash.position.copy(position);
  flash.position.y += 0.06;
  this.gameObject._internal.three.add(flash);
  activeImpactEffects.push({
    mesh: flash,
    life: Math.max(0.08, lifetime * 0.55),
    maxLife: Math.max(0.08, lifetime * 0.55),
    growth: 2.6
  });
}

function spawnLaserBeamEffect(startPos, endPos, colorHex) {
  const dir = endPos.clone().sub(startPos);
  const len = Math.max(0.001, dir.length());
  const mid = startPos.clone().add(endPos).multiplyScalar(0.5);
  const beamOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, len, 12),
    new THREE.MeshBasicNodeMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.35,
      depthTest: false
    })
  );
  const beamCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, len, 10),
    new THREE.MeshBasicNodeMaterial({
      color: 0xfff2ec,
      transparent: true,
      opacity: 0.78,
      depthTest: false
    })
  );
  const aim = dir.normalize();
  beamOuter.name = 'Combat.LaserBeamFx.Outer';
  beamOuter.userData.isRuntimeOnly = true;
  beamOuter.position.copy(mid);
  beamOuter.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
  beamCore.name = 'Combat.LaserBeamFx.Core';
  beamCore.userData.isRuntimeOnly = true;
  beamCore.position.copy(mid);
  beamCore.quaternion.copy(beamOuter.quaternion);
  this.gameObject._internal.three.add(beamOuter);
  this.gameObject._internal.three.add(beamCore);
  activeImpactEffects.push({ mesh: beamOuter, life: 0.14, maxLife: 0.14, growth: 0.2 });
  activeImpactEffects.push({ mesh: beamCore, life: 0.11, maxLife: 0.11, growth: 0.1 });
}

function spawnLightningForkEffect(startPos, endPos) {
  const dir = endPos.clone().sub(startPos);
  const len = Math.max(0.001, dir.length());
  const mid = startPos.clone().add(endPos).multiplyScalar(0.5);
  const boltCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.095, len, 7),
    new THREE.MeshBasicNodeMaterial({
      color: 0xfff18a,
      transparent: true,
      opacity: 0.9,
      depthTest: false
    })
  );
  const boltGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.14, len, 7),
    new THREE.MeshBasicNodeMaterial({
      color: 0xffdb52,
      transparent: true,
      opacity: 0.38,
      depthTest: false
    })
  );
  const aim = dir.normalize();
  boltCore.name = 'Combat.LightningForkFx.Core';
  boltCore.userData.isRuntimeOnly = true;
  boltCore.position.copy(mid);
  boltCore.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
  boltGlow.name = 'Combat.LightningForkFx.Glow';
  boltGlow.userData.isRuntimeOnly = true;
  boltGlow.position.copy(mid);
  boltGlow.quaternion.copy(boltCore.quaternion);
  this.gameObject._internal.three.add(boltGlow);
  this.gameObject._internal.three.add(boltCore);
  activeImpactEffects.push({ mesh: boltGlow, life: 0.16, maxLife: 0.16, growth: 0.6 });
  activeImpactEffects.push({ mesh: boltCore, life: 0.12, maxLife: 0.12, growth: 0.35 });
}

function spawnChaosOrbBurst(position) {
  const burst = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.62, 20),
    new THREE.MeshBasicNodeMaterial({
      color: 0xd2a8ff,
      transparent: true,
      opacity: 0.82,
      depthTest: false
    })
  );
  burst.name = 'Combat.ChaosOrbBurstFx';
  burst.userData.isRuntimeOnly = true;
  burst.position.copy(position);
  burst.position.y += 0.08;
  burst.rotation.x = -Math.PI * 0.5;
  this.gameObject._internal.three.add(burst);
  activeImpactEffects.push({ mesh: burst, life: 0.24, maxLife: 0.24, growth: 2.2 });

  const orbFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshBasicNodeMaterial({
      color: 0xb06bff,
      transparent: true,
      opacity: 0.65,
      depthTest: false
    })
  );
  orbFlash.name = 'Combat.ChaosOrbBurstFx.Flash';
  orbFlash.userData.isRuntimeOnly = true;
  orbFlash.position.copy(position);
  orbFlash.position.y += 0.12;
  this.gameObject._internal.three.add(orbFlash);
  activeImpactEffects.push({ mesh: orbFlash, life: 0.16, maxLife: 0.16, growth: 1.6 });
}

function spawnDamageNumber(position, damage, colorHex, shownDamageOverride, textOverride) {
  const text = textOverride != null
    ? String(textOverride)
    : ('-' + (shownDamageOverride != null
      ? Math.max(1, Math.round(Number(shownDamageOverride) || 1))
      : Math.max(1, Math.round(Number(damage) || 1))));
  const canvas = document.createElement('canvas'); // @check-ok
  const isLongText = text.length > 3;
  canvas.width = isLongText ? 256 : 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const fill = colorHex != null ? ('#' + colorHex.toString(16).padStart(6, '0')) : '#ffffff';
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.font = isLongText ? 'bold 44px Arial' : 'bold 64px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = canvas.width * 0.5;
  const cy = canvas.height * 0.5;
  ctx.strokeText(text, cx, cy);
  ctx.fillText(text, cx, cy);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteNodeMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.name = 'Combat.DamageNumber';
  sprite.scale.set(isLongText ? 2.8 : 1.5, 1.5, 1);
  sprite.position.copy(position);
  sprite.position.y += 1;
  sprite.userData.isRuntimeOnly = true;
  sprite.userData.startTime = Date.now();
  sprite.userData.startY = sprite.position.y;

  game.addObject(sprite); // @check-ok
  activeDamageNumbers.push(sprite);
}

this.showMuzzleFlash = function(position, weaponType) {
  muzzleFlashMesh.position.copy(position);
  const weapon = WEAPON_TYPES[weaponType] || WEAPON_TYPES.Lightning;
  if (muzzleFlashMat && muzzleFlashMat.color) {
    muzzleFlashMat.color.setHex(weapon.emissive || weapon.color || 0x9ee8ff);
  }
  muzzleFlashMesh.visible = true;
  muzzleFlashMesh.scale.set(1, 1, 1);
  this.muzzleFlashLife = 0.08;
};

this.findNearestEnemy = function() {
  // svEnemy publishes `sv_enemies` with shape `{id, x, z, type, hp}`
  const enemies = this.erth.store.get('sv_enemies') || [];
  const playerPos = this.erth.store.get('sv_playerPos');
  if (!playerPos) return null;

  let nearest = null;
  const shootRangeBonus = this.erth.store.get('sv_shootRangeBonus') ?? this.erth.store.get('sv_shootRange') ?? 0;
  let nearestDist = this.getAttribute("shootRange") + shootRangeBonus;

  for (const enemy of enemies) {
    const dx = playerPos.x - enemy.x;
    const dz = playerPos.z - enemy.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = { pos: new THREE.Vector3(enemy.x, 1, enemy.z), id: enemy.id };
    }
  }

  const bossActive = this.erth.store.get('sv_bossActive');
  const bossPos = this.erth.store.get('sv_bossPos');
  if (bossActive && bossPos) {
    const bdx = playerPos.x - bossPos.x;
    const bdz = playerPos.z - bossPos.z;
    const bdist = Math.sqrt(bdx * bdx + bdz * bdz);
    // Boss should remain targetable even when regular enemies are gone.
    if (!nearest || bdist < nearestDist + 20) {
      nearest = { pos: new THREE.Vector3(bossPos.x, 1, bossPos.z), id: null, isBoss: true };
    }
  }
  return nearest;
};

this.autoShoot = function() {
  const nearest = this.findNearestEnemy();
  if (!nearest) return;

  const playerPos = this.erth.store.get('sv_playerPos');
  if (!playerPos) return;

  const origin = playerPos.clone();
  origin.y += 1;

  const weaponType = this.erth.store.get('sv_activeWeapon') || 'Lightning';
  const weapon = WEAPON_TYPES[weaponType] || WEAPON_TYPES.Lightning;
  const hasMultiShot = !!this.erth.store.get('sv_multiShot');
  const shotCount = hasMultiShot ? Math.max(3, weapon.count || 1) : (weapon.count || 1);

  if (shotCount > 1) {
    const baseDir = new THREE.Vector3().subVectors(nearest.pos, origin).normalize();
    const spreadAngle = 0.42;
    for (let i = 0; i < shotCount; i++) {
      const offset = (i - (shotCount - 1) / 2) * spreadAngle;
      const dir = baseDir.clone();
      dir.x += Math.sin(offset);
      dir.z += Math.cos(offset) - 1;
      dir.normalize();
      getBullet.call(this, origin, dir, weaponType);
    }
  } else {
    const direction = new THREE.Vector3().subVectors(nearest.pos, origin).normalize();
    getBullet.call(this, origin, direction, weaponType);
  }

  this.showMuzzleFlash(origin, weaponType);
};

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  if (!game) return;

  if (this.erth.store.get('sv_clearCombat')) {
    this.erth.store.set('sv_clearCombat', null);
    clearCombatRuntime();
  }

  const state = this.erth.store.get('sv_state');
  if (state !== 'playing' && state !== 'bossActive') return;

  autoShootTimer += deltaTime;
  lightningForkTimer += deltaTime;
  missileTimer += deltaTime;
  laserBeamTimer += deltaTime;
  chaosOrbTimer += deltaTime;

  if (this.erth.store.get('sv_forceInstantShot')) {
    this.erth.store.set('sv_forceInstantShot', null);
    autoShootTimer = this.getAttribute("shootCooldown");
  }
  const fireRateBonus = this.erth.store.get('sv_fireRateBonus') || 0;
  const fireRateScale = Math.max(0.2, 1 + fireRateBonus);
  if (autoShootTimer >= (this.getAttribute("shootCooldown") / fireRateScale)) {
    autoShootTimer = 0;
    this.autoShoot();
  }

  const enemyPositions = this.erth.store.get('sv_enemies') || [];
  const playerPos = this.erth.store.get('sv_playerPos');

  if (playerPos && enemyPositions.length > 0) {
    if (this.erth.store.get('sv_lightningFork') && lightningForkTimer >= 2.5) {
      lightningForkTimer = 0;
      const sorted = [...enemyPositions].sort(function(a, b) {
        const da = (a.x - playerPos.x) * (a.x - playerPos.x) + (a.z - playerPos.z) * (a.z - playerPos.z);
        const db = (b.x - playerPos.x) * (b.x - playerPos.x) + (b.z - playerPos.z) * (b.z - playerPos.z);
        return da - db;
      });
      for (let i = 0; i < Math.min(3, sorted.length); i++) {
        const target = sorted[i];
        queueEnemyDamage(this.erth.store, target.id, 3);
        spawnLightningForkEffect.call(this, _scratchTemp.set(playerPos.x, 1.1, playerPos.z), new THREE.Vector3(target.x, 1, target.z));
        spawnDamageNumber(new THREE.Vector3(target.x, 1, target.z), 3, 0xffe085);
        spawnImpactEffect.call(this, new THREE.Vector3(target.x, 0.1, target.z), 0xffe085, 1.4, 0.36);
      }
    }

    if (this.erth.store.get('sv_missile') && missileTimer >= 3.0) {
      missileTimer = 0;
      const nearest = this.findNearestEnemy();
      if (nearest) {
        const origin = playerPos.clone();
        origin.y += 1;
        const direction = new THREE.Vector3().subVectors(nearest.pos, origin).normalize();
        getBullet.call(this, origin, direction, 'Missile');
      }
    }

    if (this.erth.store.get('sv_laserBeam') && laserBeamTimer >= 3.0) {
      laserBeamTimer = 0;
      for (let i = 0; i < enemyPositions.length; i++) {
        const enemy = enemyPositions[i];
        const dx = enemy.x - playerPos.x;
        const dz = enemy.z - playerPos.z;
        if (dx * dx + dz * dz <= 16 * 16) {
          queueEnemyDamage(this.erth.store, enemy.id, 3);
          spawnLaserBeamEffect.call(this, _scratchTemp.set(playerPos.x, 1.2, playerPos.z), new THREE.Vector3(enemy.x, 1.1, enemy.z), 0xff665f);
          spawnDamageNumber(new THREE.Vector3(enemy.x, 1, enemy.z), 3, 0xff6d63);
          spawnImpactEffect.call(this, new THREE.Vector3(enemy.x, 0.1, enemy.z), 0xff6d63, 1.15, 0.32);
        }
      }
    }

    if (this.erth.store.get('sv_chaosOrb') && chaosOrbTimer >= 3.5) {
      chaosOrbTimer = 0;
      const nearest = this.findNearestEnemy();
      if (nearest) {
        spawnChaosOrbBurst.call(this, nearest.pos.clone().setY(0.1));
        for (let i = 0; i < enemyPositions.length; i++) {
          const enemy = enemyPositions[i];
          const dx = enemy.x - nearest.pos.x;
          const dz = enemy.z - nearest.pos.z;
          if (dx * dx + dz * dz <= 3.2 * 3.2) {
            queueEnemyDamage(this.erth.store, enemy.id, 3);
            spawnDamageNumber(new THREE.Vector3(enemy.x, 1, enemy.z), 3, 0xc78bff);
            spawnImpactEffect.call(this, new THREE.Vector3(enemy.x, 0.1, enemy.z), 0xc78bff, 1.55, 0.42);
          }
        }
      }
    }
  }

  if (this.muzzleFlashLife > 0) {
    this.muzzleFlashLife -= deltaTime;
    if (this.muzzleFlashLife <= 0) {
      muzzleFlashMesh.visible = false;
    } else {
      const progress = 1 - (this.muzzleFlashLife / 0.08);
      const scale = 1 + progress * 0.5;
      muzzleFlashMesh.scale.set(scale, scale, scale);
      muzzleFlashMat.opacity = 0.9 * (1 - progress);
    }
  }

  const fireCmd = this.erth.store.get('sv_fireBullet');
  if (fireCmd) {
    const origin = fireCmd.origin instanceof THREE.Vector3
      ? fireCmd.origin
      : _scratchOrigin.set(fireCmd.origin.x, fireCmd.origin.y, fireCmd.origin.z);
    const direction = fireCmd.direction instanceof THREE.Vector3
      ? fireCmd.direction
      : _scratchDir.set(fireCmd.direction.x, fireCmd.direction.y, fireCmd.direction.z);
    const weaponType = this.erth.store.get('sv_activeWeapon') || 'Lightning';
    getBullet.call(this, origin, direction, weaponType);
    this.showMuzzleFlash(origin, weaponType);
    this.erth.store.set('sv_fireBullet', null);
  }

  const miningFxQueue = this.erth.store.get('sv_miningFxQueue') || [];
  if (miningFxQueue.length > 0) {
    for (let i = 0; i < miningFxQueue.length; i++) {
      const fx = miningFxQueue[i];
      if (!fx) continue;
      spawnDamageNumber(
        new THREE.Vector3(Number(fx.x) || 0, 1, Number(fx.z) || 0),
        1,
        fx.color != null ? Number(fx.color) : 0xbd67ff,
        1,
        fx.text || '⛏️'
      );
    }
    this.erth.store.set('sv_miningFxQueue', []);
  }

  const damageBonus = this.erth.store.get('sv_damageBonus') || 0;
  const bulletDamageBonus = this.erth.store.get('sv_bulletDamageBonus') || 0;
  const shootRangeBonus = this.erth.store.get('sv_shootRangeBonus') ?? this.erth.store.get('sv_shootRange') ?? 0;

  for (let i = activeBullets.length - 1; i >= 0; i--) {
    const bullet = activeBullets[i];
    const velocity = bullet.userData.velocity;
    if (!velocity) {
      releaseBullet(bullet);
      continue;
    }

    bullet.position.add(velocity.clone().multiplyScalar(deltaTime));
    bullet.userData.distanceTraveled += velocity.length() * deltaTime;
    bullet.userData.age = (bullet.userData.age || 0) + deltaTime;
    const pulseSpeed = bullet.userData.pulseSpeed || 24;
    const pulse = 0.85 + Math.sin((bullet.userData.age * pulseSpeed) + (bullet.userData.pulseOffset || 0)) * 0.18;
    const core = bullet.userData.core;
    const halo = bullet.userData.halo;
    const trail = bullet.userData.trail;
    if (core) core.scale.setScalar(pulse);
    if (halo) {
      halo.scale.setScalar(1.05 + (pulse - 0.85) * 0.8);
      halo.rotation.y += deltaTime * 4.5;
    }
    if (trail) {
      trail.rotation.z += deltaTime * 5.5;
    }
    const finA = bullet.userData.finA;
    const finB = bullet.userData.finB;
    if (finA) finA.rotation.z += deltaTime * 8.5;
    if (finB) finB.rotation.x += deltaTime * 7.5;

    let hit = false;
    const bulletDamage = (bullet.userData.damage || this.getAttribute("bulletDamage")) + damageBonus + bulletDamageBonus;

    for (const enemy of enemyPositions) {
      const dx = bullet.position.x - enemy.x;
      const dz = bullet.position.z - enemy.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 1.0) {
        queueEnemyDamage(this.erth.store, enemy.id, bulletDamage);
        const weaponFx = WEAPON_TYPES[bullet.userData.weaponType] || WEAPON_TYPES.Lightning;
        spawnDamageNumber(bullet.position, bulletDamage, weaponFx.emissive);
        spawnImpactEffect.call(this, bullet.position, weaponFx.emissive, 0.95, 0.24);
        hit = true;
        break;
      }
    }

    const bossPos = this.erth.store.get('sv_bossPos');
    const bossActive = this.erth.store.get('sv_bossActive');
    if (!hit && bossActive && bossPos) {
      const dist = bullet.position.distanceTo(_scratchTemp.set(bossPos.x, bossPos.y, bossPos.z));
      if (dist < 2.0) {
        this.erth.store.set('sv_damageBoss', bulletDamage);
        spawnDamageNumber(bullet.position, bulletDamage, 0xff6a9b);
        hit = true;
      }
    }

    if (hit || bullet.userData.distanceTraveled > (this.getAttribute("shootRange") + shootRangeBonus) || Math.abs(bullet.position.x) > WORLD_BULLET_LIMIT || Math.abs(bullet.position.z) > WORLD_BULLET_LIMIT) {
      releaseBullet(bullet);
    }
  }

  for (let i = activeDamageNumbers.length - 1; i >= 0; i--) {
    const sprite = activeDamageNumbers[i];
    const elapsed = Date.now() - sprite.userData.startTime;
    const progress = elapsed / 1000;

    if (progress >= 1) {
      game.removeObject(sprite); // @check-ok
      sprite.material.map.dispose();
      sprite.material.dispose();
      activeDamageNumbers.splice(i, 1);
    } else {
      sprite.position.y = sprite.userData.startY + progress * 2;
      sprite.material.opacity = 1 - progress;
    }
  }

  for (let i = activeImpactEffects.length - 1; i >= 0; i--) {
    const fx = activeImpactEffects[i];
    fx.life -= deltaTime;
    if (fx.life <= 0 || !fx.mesh || !fx.mesh.parent) {
      if (fx.mesh && fx.mesh.parent) fx.mesh.parent.remove(fx.mesh);
      if (fx.mesh && fx.mesh.geometry) fx.mesh.geometry.dispose();
      if (fx.mesh && fx.mesh.material) fx.mesh.material.dispose();
      activeImpactEffects.splice(i, 1);
      continue;
    }
    const t = 1 - (fx.life / fx.maxLife);
    const s = 1 + t * fx.growth;
    fx.mesh.scale.set(s, s, s);
    if (fx.mesh.material) fx.mesh.material.opacity = Math.max(0, 1 - t);
  }
};

this.onStart = function() {};

this.onEditorAdded = function() {};

this.onEditorDispose = function() {};

this.onEditorAttributesUpdated = function() {};

this.dispose = function() {
  for (const bullet of activeBullets) {
    this.gameObject._internal.three.remove(bullet);
    if (bullet.traverse) {
      bullet.traverse(function(child) {
        if (child.isMesh && child.material) child.material.dispose();
      });
    }
  }
  for (const bullet of pooledBullets) {
    this.gameObject._internal.three.remove(bullet);
    if (bullet.traverse) {
      bullet.traverse(function(child) {
        if (child.isMesh && child.material) child.material.dispose();
      });
    }
  }
  if (bulletCoreGeo) bulletCoreGeo.dispose();
  if (bulletHaloGeo) bulletHaloGeo.dispose();
  if (bulletTrailGeo) bulletTrailGeo.dispose();
  if (bulletFinGeo) bulletFinGeo.dispose();

  for (const sprite of activeDamageNumbers) {
    sprite.material.map.dispose();
    sprite.material.dispose();
    game.removeObject(sprite); // @check-ok
  }
  for (const fx of activeImpactEffects) {
    if (fx.mesh && fx.mesh.parent) fx.mesh.parent.remove(fx.mesh);
    if (fx.mesh && fx.mesh.geometry) fx.mesh.geometry.dispose();
    if (fx.mesh && fx.mesh.material) fx.mesh.material.dispose();
  }

  if (muzzleFlashGeo) muzzleFlashGeo.dispose();
  if (muzzleFlashMat) muzzleFlashMat.dispose();
  if (muzzleFlashMesh) muzzleFlashMesh.parent && muzzleFlashMesh.parent.remove(muzzleFlashMesh);

  this.erth.store.delete('sv_activeWeapon');
  this.erth.store.delete('sv_fireBullet');
  this.erth.store.delete('sv_damageEnemyQueue');
  this.erth.store.delete('sv_forceInstantShot');

  activeBullets = [];
  pooledBullets = [];
  activeDamageNumbers = [];
  activeImpactEffects = [];
  lightningForkTimer = 0;
  missileTimer = 0;
  laserBeamTimer = 0;
  chaosOrbTimer = 0;
};
