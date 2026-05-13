let game;
const MODEL_BASE_HEIGHT_SCALE = 1.35;
const ENEMY_SIZE_MULT = 1.3;

const ENEMY_TYPES = {
  basic:       { hp: 30,  speed: 3.5, damage: 5,  color: 0xb53c33, scale: 0.8,  xp: 10, score: 100,  shape: 'box',    model: 'orc',   visualScale: 1.0,  weapon: 'sword' },
  fast:        { hp: 15,  speed: 6.0, damage: 3,  color: 0xd06f2a, scale: 0.6,  xp: 8,  score: 80,   shape: 'sphere', model: 'human', visualScale: 0.95, weapon: 'sword', weaponScale: 0.82 },
  tank:        { hp: 80,  speed: 1.8, damage: 12, color: 0x68666d, scale: 1.4,  xp: 25, score: 250,  shape: 'box',    model: 'orc',   visualScale: 1.08, weapon: 'sword', shield: 'rectShield' },
  ranged:      { hp: 20,  speed: 2.5, damage: 8,  color: 0x7f52cf, scale: 0.7,  xp: 15, score: 150,  shape: 'sphere', model: 'human', visualScale: 0.98, weapon: 'spear', weaponScale: 1.1 },
  swarm:       { hp: 10,  speed: 5.0, damage: 2,  color: 0x6ebc38, scale: 0.4,  xp: 5,  score: 50,   shape: 'sphere', model: 'orc',   visualScale: 0.9 },
  healer:      { hp: 25,  speed: 3.0, damage: 3,  color: 0x43b8a0, scale: 0.7,  xp: 20, score: 200,  shape: 'box',    model: 'human', visualScale: 1.0,  weapon: 'spear', shield: 'roundShield', weaponScale: 0.92 },
  exploder:    { hp: 15,  speed: 4.5, damage: 25, color: 0xd65b25, scale: 0.9,  xp: 18, score: 180,  shape: 'sphere', model: 'orc',   visualScale: 1.12 },
  stealth:     { hp: 22,  speed: 4.0, damage: 10, color: 0x3b476f, scale: 0.65, xp: 22, score: 220,  shape: 'box',    model: 'human', visualScale: 0.96, weapon: 'spear', weaponScale: 0.88 },
  necromancer: { hp: 40,  speed: 2.0, damage: 6,  color: 0x5b3379, scale: 1.0,  xp: 30, score: 300,  shape: 'box',    model: 'human', visualScale: 1.05, weapon: 'spear', shield: 'roundShield', weaponScale: 1.15 }
};

const MODEL_CONFIGS = {
  human: { attr: 'humanEnemyModel', yOffset: 0.02, rotationY: 0, scale: 2.0 },
  orc: { attr: 'orcEnemyModel', yOffset: 0.02, rotationY: 0, scale: 5.0 }
};

const ATTACHMENT_CONFIGS = {
  sword: { y: 0.88, x: 0.28, z: 0.06, handY: -0.13, handX: 0.18, handZ: 0.13, scale: 1.9, rotX: Math.PI * 0.45, rotY: 0, rotZ: 0.25 },
  spear: { y: 0.92, x: 0.3, z: 0.08, handY: -0.15, handX: 0.2, handZ: 0.16, scale: 2.85, rotX: Math.PI * 0.45, rotY: 0, rotZ: 0.14 },
  roundShield: { y: 0.84, x: -0.26, z: 0.08, handY: -0.11, handX: -0.08, handZ: 0.2, scale: 2.5, rotX: 0, rotY: 0, rotZ: 0 },
  rectShield: { y: 0.86, x: -0.28, z: 0.07, handY: -0.11, handX: -0.1, handZ: 0.22, scale: 2.65, rotX: 0, rotY: 0, rotZ: 0 }
};

function findAttachmentAnchor(root, wantLeftHand) {
  if (!root || !root.traverse) return null;
  const preferred = [];
  const fallback = [];
  root.traverse(function(node) {
    const n = (node.name || '').toLowerCase();
    if (!n) return;
    const isHand = n.includes('hand') || n.includes('wrist') || n.includes('palm');
    const isArm = n.includes('arm') || n.includes('forearm');
    if (!(isHand || isArm)) return;
    const isLeft = n.includes('left') || n.endsWith('_l') || n.endsWith('.l') || n.includes(' l ');
    const isRight = n.includes('right') || n.endsWith('_r') || n.endsWith('.r') || n.includes(' r ');
    if (wantLeftHand) {
      if (isLeft) preferred.push(node);
      else fallback.push(node);
    } else {
      if (isRight) preferred.push(node);
      else fallback.push(node);
    }
  });
  return preferred[0] || fallback[0] || null;
}

function createFallbackAttachmentMesh(attachmentKey, isShield) {
  let geo;
  let color = 0xc9d6e8;
  if (isShield) {
    if (attachmentKey === 'rectShield') {
      geo = new THREE.BoxGeometry(0.55, 0.75, 0.16);
      color = 0xaeb8c5;
    } else {
      geo = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 16);
      color = 0xbfccd9;
    }
  } else if (attachmentKey === 'spear') {
    geo = new THREE.CylinderGeometry(0.06, 0.06, 1.2, 10);
    color = 0x9fb0c4;
  } else {
    geo = new THREE.BoxGeometry(0.12, 1.0, 0.2);
    color = 0xafbfd1;
  }
  const mat = new THREE.MeshStandardNodeMaterial({ color: color, roughness: 0.55, metalness: 0.35 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.isRuntimeOnly = true;
  return mesh;
}

const ATTACK_RANGE = 2;
const ATTACK_COOLDOWN = 1.0;
const SEPARATION_RADIUS = 1.5;
const SEPARATION_FORCE = 2.0;
const ATTACHMENT_SIZE_RATIO = 0.45;
const SHIELD_SIZE_MULT = 0.7;
const RANGED_ATTACK_RANGE = 12;
const RANGED_PROJECTILE_SPEED = 20;
const EXPLODE_RANGE = 3;
const HEAL_RANGE = 8;
const HEAL_AMOUNT = 5;
const HEAL_COOLDOWN = 3.0;
const STEALTH_REVEAL_RANGE = 6;
const NECRO_SUMMON_COOLDOWN = 5.0;
const ONE_SHOT_ANIMATION_TIME = 0.45;

function markRuntimeOnly(obj) {
  if (!obj) return;
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  if (obj.traverse) {
    obj.traverse(function(child) {
      child.userData = child.userData || {};
      child.userData.isRuntimeOnly = true;
    });
  }
}

function assignUnnamedObjectNames(root, prefix) {
  if (!root) return;
  let index = 0;
  if (!root.name) root.name = prefix;
  root.traverse(function(child) {
    if (child === root) return;
    if (!child.name) {
      child.name = prefix + '.Node.' + index;
      index += 1;
    }
  });
}

this.init = function(_game) {
  game = _game;

  this.enemies = [];
  this.nextId = 0;

  this.geometries = new Map();
  this.materials = new Map();

  for (const [type, cfg] of Object.entries(ENEMY_TYPES)) {
    const geometry = cfg.shape === 'sphere'
      ? new THREE.SphereGeometry(0.5, 8, 8)
      : new THREE.BoxGeometry(1, 1, 1);
    this.geometries.set(type, geometry);

    const material = new THREE.MeshStandardNodeMaterial({ color: cfg.color });
    this.materials.set(type, material);
  }

  this.rangedProjGeo = new THREE.SphereGeometry(0.15, 6, 6);
  this.rangedProjMat = new THREE.MeshBasicNodeMaterial();
  this.rangedProjMat.color = new THREE.Color(0x9933ff);
  this.projectiles = [];
  this.modelRefs = {
    human: this.getAttribute("humanEnemyModel") || null,
    orc: this.getAttribute("orcEnemyModel") || null,
    sword: this.getAttribute("swordModel") || null,
    spear: this.getAttribute("spearModel") || null,
    roundShield: this.getAttribute("roundShieldModel") || null,
    rectShield: this.getAttribute("rectShieldModel") || null
  };
};

this.onStart = function() {
  this.preloadModelRefs();
};

this.preloadModelRefs = function() {
  const refs = Object.values(this.modelRefs).filter(Boolean);
  for (let i = 0; i < refs.length; i++) {
    this.erth.asset.model.preload(refs[i]).then(function() {}).catch(function() {});
  }
};

this.update = function(deltaTime) {
  if (this.erth.store.get('sv_clearEnemies')) {
    this.erth.store.set('sv_clearEnemies', null);
    this.resetAllEnemies();
  }

  const state = this.erth.store.get('sv_state');
  if (state !== 'playing' && state !== 'bossActive') return;

  const playerPos = this.erth.store.get('sv_playerPos');
  if (!playerPos) return;

  this.checkSpawnRequest();
  this.checkDamageEnemy();

  const speedMult = this.erth.store.get('sv_speedMultiplier') || 1;

  const positions = [];
  for (let i = 0; i < this.enemies.length; i++) {
    positions.push(this.enemies[i].mesh.position);
  }

  for (let i = this.enemies.length - 1; i >= 0; i--) {
    const enemy = this.enemies[i];

    const dx = playerPos.x - enemy.mesh.position.x;
    const dz = playerPos.z - enemy.mesh.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    let sepX = 0;
    let sepZ = 0;
    for (let j = 0; j < positions.length; j++) {
      if (j === i) continue;
      const sx = enemy.mesh.position.x - positions[j].x;
      const sz = enemy.mesh.position.z - positions[j].z;
      const sd = Math.sqrt(sx * sx + sz * sz);
      if (sd < SEPARATION_RADIUS && sd > 0.01) {
        sepX += (sx / sd) * SEPARATION_FORCE;
        sepZ += (sz / sd) * SEPARATION_FORCE;
      }
    }

    if (enemy.type === 'stealth') {
      if (dist < STEALTH_REVEAL_RANGE) {
        this.setEnemyOpacity(enemy, 1);
      } else {
        this.setEnemyOpacity(enemy, 0.18);
      }
    }

    if (enemy.type === 'ranged' && dist < RANGED_ATTACK_RANGE && dist > ATTACK_RANGE) {
      enemy.attackTimer += deltaTime;
      if (enemy.attackTimer >= ATTACK_COOLDOWN) {
        enemy.attackTimer = 0;
        this.triggerActionAnimation(enemy, 'cast');
        this.fireRangedProjectile(enemy, playerPos);
      }
    } else if (enemy.type === 'healer') {
      enemy.healTimer = (enemy.healTimer || 0) + deltaTime;
      if (enemy.healTimer >= HEAL_COOLDOWN) {
        enemy.healTimer = 0;
        this.triggerActionAnimation(enemy, 'cast');
        this.healNearby(enemy);
      }
      if (dist > ATTACK_RANGE + 2) {
        const moveSpeed = enemy.speed * speedMult * deltaTime;
        enemy.mesh.position.x += (dx / dist) * moveSpeed + sepX * deltaTime;
        enemy.mesh.position.z += (dz / dist) * moveSpeed + sepZ * deltaTime;
      }
    } else if (enemy.type === 'necromancer') {
      enemy.summonTimer = (enemy.summonTimer || 0) + deltaTime;
      if (enemy.summonTimer >= NECRO_SUMMON_COOLDOWN && this.enemies.length < 60) {
        enemy.summonTimer = 0;
        this.triggerActionAnimation(enemy, 'cast');
        this.necroSummon(enemy);
      }
      if (dist > 10) {
        const moveSpeed = enemy.speed * speedMult * deltaTime;
        enemy.mesh.position.x += (dx / dist) * moveSpeed + sepX * deltaTime;
        enemy.mesh.position.z += (dz / dist) * moveSpeed + sepZ * deltaTime;
      }
    } else {
      if (dist > 0.1) {
        const moveSpeed = enemy.speed * speedMult * deltaTime;
        enemy.mesh.position.x += (dx / dist) * moveSpeed + sepX * deltaTime;
        enemy.mesh.position.z += (dz / dist) * moveSpeed + sepZ * deltaTime;
      }

      if (dist < ATTACK_RANGE) {
        enemy.attackTimer += deltaTime;
        if (enemy.attackTimer >= ATTACK_COOLDOWN) {
          enemy.attackTimer = 0;
          this.triggerActionAnimation(enemy, 'attack');
          if (enemy.type === 'exploder') {
            this.explode(enemy);
          } else {
            this.erth.store.set('sv_damagePlayer', {
              damage: enemy.damage,
              source: 'enemy'
            });
          }
        }
      }
    }

    if (dist > 0.01) {
      enemy.mesh.rotation.y = Math.atan2(dx, dz);
    }

    this.updateEnemyVisual(enemy, deltaTime);
  }

  this.updateProjectiles(deltaTime);

  this.erth.store.set('sv_enemyCount', this.enemies.length);

  const enemyData = [];
  for (let i = 0; i < this.enemies.length; i++) {
    const e = this.enemies[i];
    enemyData.push({
      id: e.id,
      x: e.mesh.position.x,
      z: e.mesh.position.z,
      type: e.type,
      hp: e.hp
    });
  }
  this.erth.store.set('sv_enemies', enemyData);
};

this.resetAllEnemies = function() {
  if (this.enemies) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      this.removeEnemyVisual(enemy);
      this.disposeEnemyRuntime(enemy);
      this.gameObject._internal.three.remove(enemy.mesh);
    }
    this.enemies = [];
  }

  if (this.projectiles) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      this.gameObject._internal.three.remove(p);
      p.geometry.dispose();
      p.material.dispose();
    }
    this.projectiles = [];
  }

  this.erth.store.set('sv_enemyCount', 0);
  this.erth.store.set('sv_enemies', []);
  this.erth.store.set('sv_damageEnemy', null);
  this.erth.store.set('sv_damageEnemyQueue', []);
};

this.checkSpawnRequest = function() {
  const req = this.erth.store.get('sv_spawnEnemy');
  if (!req) return;
  this.erth.store.set('sv_spawnEnemy', null);

  const cfg = ENEMY_TYPES[req.type];
  if (!cfg) return;

  const levelScale = 1 + (req.level - 1) * 0.1;
  const scaledBase = cfg.scale * ENEMY_SIZE_MULT;

  const geometry = this.geometries.get(req.type);
  const material = this.materials.get(req.type);
  const enemyId = this.nextId++;
  const mesh = new THREE.Group();
  mesh.name = 'Enemy.Root.' + req.type + '.' + enemyId;
  markRuntimeOnly(mesh);
  mesh.position.set(req.x, 0, req.z);

  const fallbackMesh = new THREE.Mesh(geometry, material.clone());
  fallbackMesh.name = 'Enemy.Fallback.' + req.type + '.' + enemyId;
  fallbackMesh.position.y = scaledBase * 0.5;
  fallbackMesh.scale.setScalar(scaledBase);
  fallbackMesh.castShadow = true;
  fallbackMesh.receiveShadow = true;
  markRuntimeOnly(fallbackMesh);
  mesh.add(fallbackMesh);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(0.35, scaledBase * 0.75), 20),
    new THREE.MeshBasicNodeMaterial({ color: 0x000000, transparent: true, opacity: 0.24 })
  );
  shadow.name = 'Enemy.Shadow.' + req.type + '.' + enemyId;
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  markRuntimeOnly(shadow);
  mesh.add(shadow);

  this.gameObject._internal.three.add(mesh);

  const enemy = {
    id: enemyId,
    type: req.type,
    mesh: mesh,
    fallbackMesh: fallbackMesh,
    shadow: shadow,
    hp: Math.round(cfg.hp * levelScale),
    maxHp: Math.round(cfg.hp * levelScale),
    speed: cfg.speed,
    damage: Math.round(cfg.damage * levelScale),
    xp: cfg.xp,
    score: cfg.score,
    attackTimer: 0,
    modelKey: cfg.model,
    scale: scaledBase,
    visualScale: cfg.visualScale || 1,
    visualTint: cfg.color,
    weaponKey: cfg.weapon || null,
    shieldKey: cfg.shield || null,
    weaponScale: cfg.weaponScale || 1,
    mixer: null,
    animations: {},
    currentAnimation: '',
    animationLock: 0,
    animationMode: 'idle',
    visualRoot: null,
    modelObject: null,
    animationLastPos: new THREE.Vector3(req.x, 0, req.z),
    attachmentJitter: (Math.random() - 0.5) * 0.24
  };

  this.enemies.push(enemy);
  this.loadEnemyModel(enemy);
};

this.loadEnemyModel = async function(enemy) {
  const modelCfg = MODEL_CONFIGS[enemy.modelKey];
  const ref = modelCfg ? this.modelRefs[enemy.modelKey] : null;
  if (!ref || !modelCfg) return;

  try {
    const gameObject = await this.erth.asset.model.createInstance(ref);
    if (!gameObject) return;

    const mesh = gameObject._internal ? gameObject._internal.three : null;
    if (!mesh) return;

    const scale = MODEL_BASE_HEIGHT_SCALE * enemy.scale * enemy.visualScale * modelCfg.scale;
    assignUnnamedObjectNames(mesh, 'Enemy.Model.' + enemy.type + '.' + enemy.id);
    this.prepareEnemyVisual(mesh);
    mesh.position.set(0, modelCfg.yOffset, 0);
    mesh.scale.set(scale, scale, scale);
    mesh.rotation.set(0, modelCfg.rotationY, 0);
    enemy.mesh.add(mesh);

    markRuntimeOnly(mesh);

    enemy.modelObject = gameObject;
    enemy.visualRoot = mesh;
    enemy.fallbackMesh.visible = false;
    this.loadEnemyAttachment(enemy, enemy.weaponKey, false);
    this.loadEnemyAttachment(enemy, enemy.shieldKey, true);
    this.setupEnemyAnimations(enemy, mesh);
  } catch (error) {
    console.warn('[svEnemy] failed to load enemy model for', enemy.type, error);
  }
};

this.loadEnemyAttachment = async function(enemy, attachmentKey, isShield) {
  if (!attachmentKey) return;
  const cfg = ATTACHMENT_CONFIGS[attachmentKey];
  if (!cfg) return;
  const ref = this.modelRefs[attachmentKey];

  try {
    let gameObject = null;
    let mesh = null;
    if (ref) {
      gameObject = await this.erth.asset.model.createInstance(ref);
      mesh = gameObject && gameObject._internal ? gameObject._internal.three : null;
    }
    if (!mesh) {
      mesh = createFallbackAttachmentMesh(attachmentKey, isShield);
    }

    const parentScale = enemy.scale * enemy.visualScale;
    const scale = parentScale * ATTACHMENT_SIZE_RATIO * (isShield ? SHIELD_SIZE_MULT : 1);
    const attachmentType = isShield ? 'Shield' : 'Weapon';
    assignUnnamedObjectNames(mesh, 'Enemy.Attachment.' + attachmentType + '.' + attachmentKey + '.' + enemy.id);
    this.prepareEnemyVisual(mesh);
    mesh.position.set(cfg.x * parentScale, cfg.y * parentScale, cfg.z * parentScale);
    mesh.scale.set(scale, scale, scale);
    mesh.rotation.set(cfg.rotX, cfg.rotY, cfg.rotZ);
    const anchor = findAttachmentAnchor(enemy.visualRoot, isShield);
    if (anchor) {
      const jitter = enemy.attachmentJitter || 0;
      const xJitter = (isShield ? -jitter : jitter) * parentScale;
      const zJitter = (Math.random() - 0.5) * 0.05 * parentScale;
      mesh.position.set(
        (cfg.handX ?? 0) * parentScale + xJitter,
        (cfg.handY ?? 0) * parentScale,
        (cfg.handZ ?? 0) * parentScale + zJitter
      );
      anchor.add(mesh);
    } else {
      enemy.mesh.add(mesh);
    }

    markRuntimeOnly(mesh);
    if (isShield) {
      enemy.shieldObject = gameObject;
      enemy.fallbackShieldMesh = gameObject ? null : mesh;
    } else {
      enemy.weaponObject = gameObject;
      enemy.fallbackWeaponMesh = gameObject ? null : mesh;
    }
  } catch (error) {
    console.warn('[svEnemy] failed to load attachment for', enemy.type, attachmentKey, error);
    const cfgFallback = ATTACHMENT_CONFIGS[attachmentKey];
    if (!cfgFallback) return;
    const mesh = createFallbackAttachmentMesh(attachmentKey, isShield);
    const parentScale = enemy.scale * enemy.visualScale;
    const scale = parentScale * ATTACHMENT_SIZE_RATIO * (isShield ? SHIELD_SIZE_MULT : 1);
    mesh.scale.set(scale, scale, scale);
    mesh.rotation.set(cfgFallback.rotX, cfgFallback.rotY, cfgFallback.rotZ);
    const anchor = findAttachmentAnchor(enemy.visualRoot, isShield);
    if (anchor) {
      mesh.position.set(
        (cfgFallback.handX ?? 0) * parentScale,
        (cfgFallback.handY ?? 0) * parentScale,
        (cfgFallback.handZ ?? 0) * parentScale
      );
      anchor.add(mesh);
    } else {
      enemy.mesh.add(mesh);
    }
    markRuntimeOnly(mesh);
    if (isShield) enemy.fallbackShieldMesh = mesh;
    else enemy.fallbackWeaponMesh = mesh;
  }
};

this.prepareEnemyVisual = function(root) {
  root.traverse(function(child) {
    child.userData = child.userData || {};
    if (child.userData.physics) {
      delete child.userData.physics;
    }
    if (!child.isMesh || !child.material) return;

    child.castShadow = true;
    child.receiveShadow = true;
    child.userData.isRuntimeOnly = true;
  });
};

this.setupEnemyAnimations = function(enemy, mesh) {
  const clips = this.collectAnimationClips(mesh);
  if (clips.length === 0) return;

  enemy.mixer = new THREE.AnimationMixer(mesh);
  enemy.animations = {};
  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    enemy.animations[clip.name.toLowerCase()] = enemy.mixer.clipAction(clip);
  }
  this.playEnemyAnimation(enemy, 'idle', true, true);
};

this.collectAnimationClips = function(mesh) {
  const clips = [];
  const seen = new Set();
  const sources = [];
  sources.push(mesh);
  mesh.traverse(function(child) {
    if (child !== mesh) sources.push(child);
  });

  for (let i = 0; i < sources.length; i++) {
    const source = sources[i];
    const sourceClips = (source._obj && source._obj.animations) || source.animations || [];
    for (let j = 0; j < sourceClips.length; j++) {
      const clip = sourceClips[j];
      const key = (clip.name || '').toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      clips.push(clip);
    }
  }
  return clips;
};

this.triggerActionAnimation = function(enemy, mode) {
  enemy.animationMode = mode;
  enemy.animationLock = ONE_SHOT_ANIMATION_TIME;
};

this.playEnemyAnimation = function(enemy, name, loop, force) {
  if (!enemy.animations || !enemy.animations[name]) return false;
  if (enemy.currentAnimation === name && !force) return true;

  const keys = Object.keys(enemy.animations);
  for (let i = 0; i < keys.length; i++) {
    const action = enemy.animations[keys[i]];
    if (keys[i] !== name) {
      action.fadeOut(0.15);
    }
  }

  const next = enemy.animations[name];
  next.reset();
  next.enabled = true;
  next.clampWhenFinished = !loop;
  next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  next.fadeIn(0.15).play();
  enemy.currentAnimation = name;
  return true;
};

this.updateEnemyVisual = function(enemy, dt) {
  if (enemy.animationLock > 0) {
    enemy.animationLock = Math.max(0, enemy.animationLock - dt);
  }

  if (enemy.mixer) {
    enemy.mixer.update(Math.min(dt, 0.05));
  }

  if (!enemy.animations || Object.keys(enemy.animations).length === 0) return;

  const movedDistance = enemy.mesh.position.distanceTo(enemy.animationLastPos);
  enemy.animationLastPos.copy(enemy.mesh.position);

  let clip = 'idle';
  let loop = true;

  if (enemy.animationLock > 0) {
    if (enemy.animationMode === 'cast') {
      clip = 'interact-right';
    } else if (enemy.animationMode === 'attack') {
      clip = 'attack-melee-right';
    }
    loop = false;
  } else if (movedDistance > 0.018) {
    clip = (enemy.type === 'fast' || enemy.type === 'swarm' || enemy.type === 'exploder' || enemy.type === 'stealth')
      ? 'sprint'
      : 'walk';
  }

  if (!this.playEnemyAnimation(enemy, clip, loop, false) && clip !== 'idle') {
    this.playEnemyAnimation(enemy, 'idle', true, false);
  }
};

this.setEnemyOpacity = function(enemy, opacity) {
  if (enemy.fallbackMesh && enemy.fallbackMesh.material) {
    enemy.fallbackMesh.material.opacity = opacity;
    enemy.fallbackMesh.material.transparent = opacity < 0.999;
  }

  if (!enemy.visualRoot) return;
  enemy.visualRoot.traverse(function(child) {
    if (!child.isMesh || !child.material) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (let i = 0; i < materials.length; i++) {
      materials[i].opacity = opacity;
      materials[i].transparent = opacity < 0.999;
    }
  });
};

this.checkDamageEnemy = function() {
  const damageData = this.erth.store.get('sv_damageEnemy');
  const queue = this.erth.store.get('sv_damageEnemyQueue') || [];
  if (!damageData && queue.length === 0) return;

  if (damageData) {
    queue.unshift(damageData);
    this.erth.store.set('sv_damageEnemy', null);
  }

  this.erth.store.set('sv_damageEnemyQueue', []);

  for (let i = 0; i < queue.length; i++) {
    const hit = queue[i];
    const enemy = this.enemies.find(e => e.id === hit.id);
    if (!enemy) continue;

    enemy.hp -= hit.damage;
    if (enemy.hp <= 0) {
      this.killEnemy(enemy);
    }
  }
};

this.killEnemy = function(enemy) {
  this.removeEnemyVisual(enemy);
  this.gameObject._internal.three.remove(enemy.mesh);
  this.disposeEnemyRuntime(enemy);

  const kills = this.erth.store.get('sv_kills') || 0;
  this.erth.store.set('sv_kills', kills + 1);

  const score = this.erth.store.get('sv_score') || 0;
  this.erth.store.set('sv_score', score + enemy.score);

  const xp = this.erth.store.get('sv_xp') || 0;
  this.erth.store.set('sv_xp', xp + Math.max(1, Math.floor(enemy.xp * 0.5)));

  this.erth.store.set('sv_spawnResource', {
    pos: { x: enemy.mesh.position.x, y: 0.5, z: enemy.mesh.position.z },
    type: Math.random() < 0.3 ? 'health' : 'xp'
  });

  const index = this.enemies.indexOf(enemy);
  if (index > -1) {
    this.enemies.splice(index, 1);
  }
};

this.removeEnemyVisual = function(enemy) {
  if (enemy.modelObject && enemy.modelObject._internal && enemy.modelObject._internal.three) {
    try {
      enemy.modelObject._internal.three.parent && enemy.modelObject._internal.three.parent.remove(enemy.modelObject._internal.three);
    } catch (e) {}
  }
  if (enemy.weaponObject && enemy.weaponObject._internal && enemy.weaponObject._internal.three) {
    try {
      enemy.weaponObject._internal.three.parent && enemy.weaponObject._internal.three.parent.remove(enemy.weaponObject._internal.three);
    } catch (e) {}
  }
  if (enemy.shieldObject && enemy.shieldObject._internal && enemy.shieldObject._internal.three) {
    try {
      enemy.shieldObject._internal.three.parent && enemy.shieldObject._internal.three.parent.remove(enemy.shieldObject._internal.three);
    } catch (e) {}
  }
  if (enemy.fallbackWeaponMesh && enemy.fallbackWeaponMesh.parent) {
    enemy.fallbackWeaponMesh.parent.remove(enemy.fallbackWeaponMesh);
  }
  if (enemy.fallbackShieldMesh && enemy.fallbackShieldMesh.parent) {
    enemy.fallbackShieldMesh.parent.remove(enemy.fallbackShieldMesh);
  }
};

this.disposeEnemyRuntime = function(enemy) {
  if (enemy.shadow) {
    enemy.mesh.remove(enemy.shadow);
    enemy.shadow.geometry.dispose();
    enemy.shadow.material.dispose();
    enemy.shadow = null;
  }

  if (enemy.fallbackMesh) {
    enemy.mesh.remove(enemy.fallbackMesh);
    enemy.fallbackMesh.geometry.dispose();
    enemy.fallbackMesh.material.dispose();
    enemy.fallbackMesh = null;
  }
  if (enemy.fallbackWeaponMesh) {
    if (enemy.fallbackWeaponMesh.geometry) enemy.fallbackWeaponMesh.geometry.dispose();
    if (enemy.fallbackWeaponMesh.material) enemy.fallbackWeaponMesh.material.dispose();
    enemy.fallbackWeaponMesh = null;
  }
  if (enemy.fallbackShieldMesh) {
    if (enemy.fallbackShieldMesh.geometry) enemy.fallbackShieldMesh.geometry.dispose();
    if (enemy.fallbackShieldMesh.material) enemy.fallbackShieldMesh.material.dispose();
    enemy.fallbackShieldMesh = null;
  }
};

this.fireRangedProjectile = function(enemy, playerPos) {
  const proj = new THREE.Mesh(this.rangedProjGeo, this.rangedProjMat.clone());
  proj.name = 'Enemy.RangedProjectile.' + enemy.type + '.' + enemy.id;
  proj.position.set(enemy.mesh.position.x, 1, enemy.mesh.position.z);
  proj.userData.isRuntimeOnly = true;

  const dx = playerPos.x - enemy.mesh.position.x;
  const dz = playerPos.z - enemy.mesh.position.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  proj.userData.vx = (dx / dist) * RANGED_PROJECTILE_SPEED;
  proj.userData.vz = (dz / dist) * RANGED_PROJECTILE_SPEED;
  proj.userData.lifetime = 4;
  proj.userData.damage = enemy.damage;

  this.gameObject._internal.three.add(proj);
  this.projectiles.push(proj);
};

this.updateProjectiles = function(dt) {
  for (let i = this.projectiles.length - 1; i >= 0; i--) {
    const p = this.projectiles[i];
    p.position.x += p.userData.vx * dt;
    p.position.z += p.userData.vz * dt;
    p.userData.lifetime -= dt;

    if (p.userData.lifetime <= 0) {
      this.gameObject._internal.three.remove(p);
      p.geometry.dispose();
      p.material.dispose();
      this.projectiles.splice(i, 1);
      continue;
    }

    const playerPos = this.erth.store.get('sv_playerPos');
    if (playerPos) {
      const dx = p.position.x - playerPos.x;
      const dz = p.position.z - playerPos.z;
      if (dx * dx + dz * dz < 1) {
        this.erth.store.set('sv_damagePlayer', {
          damage: p.userData.damage,
          source: 'ranged'
        });
        this.gameObject._internal.three.remove(p);
        p.geometry.dispose();
        p.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }
};

this.explode = function(enemy) {
  const playerPos = this.erth.store.get('sv_playerPos');
  if (playerPos) {
    const dx = enemy.mesh.position.x - playerPos.x;
    const dz = enemy.mesh.position.z - playerPos.z;
    if (dx * dx + dz * dz < EXPLODE_RANGE * EXPLODE_RANGE) {
      this.erth.store.set('sv_damagePlayer', {
        damage: enemy.damage,
        source: 'exploder'
      });
    }
  }

  for (let i = this.enemies.length - 1; i >= 0; i--) {
    const other = this.enemies[i];
    if (other.id === enemy.id) continue;
    const dx = enemy.mesh.position.x - other.mesh.position.x;
    const dz = enemy.mesh.position.z - other.mesh.position.z;
    if (dx * dx + dz * dz < EXPLODE_RANGE * EXPLODE_RANGE) {
      other.hp -= Math.round(enemy.damage * 0.5);
      if (other.hp <= 0) {
        this.killEnemy(other);
      }
    }
  }

  this.killEnemy(enemy);
};

this.healNearby = function(healer) {
  for (let i = 0; i < this.enemies.length; i++) {
    const other = this.enemies[i];
    if (other.id === healer.id) continue;
    const dx = healer.mesh.position.x - other.mesh.position.x;
    const dz = healer.mesh.position.z - other.mesh.position.z;
    if (dx * dx + dz * dz < HEAL_RANGE * HEAL_RANGE) {
      other.hp = Math.min(other.maxHp, other.hp + HEAL_AMOUNT);
    }
  }
};

this.necroSummon = function(necro) {
  for (let i = 0; i < 2; i++) {
    const angle = Math.random() * Math.PI * 2;
    const x = necro.mesh.position.x + Math.cos(angle) * 3;
    const z = necro.mesh.position.z + Math.sin(angle) * 3;
    this.erth.store.set('sv_spawnEnemy', {
      type: 'swarm',
      x: x,
      z: z,
      level: this.erth.store.get('sv_level') || 1
    });
  }
};

this.dispose = function() {
  if (this.enemies) {
    for (const enemy of this.enemies) {
      this.removeEnemyVisual(enemy);
      this.disposeEnemyRuntime(enemy);
      this.gameObject._internal.three.remove(enemy.mesh);
    }
    this.enemies = [];
  }

  if (this.projectiles) {
    for (const p of this.projectiles) {
      this.gameObject._internal.three.remove(p);
      p.geometry.dispose();
      p.material.dispose();
    }
    this.projectiles = [];
  }

  if (this.geometries) {
    for (const geometry of this.geometries.values()) {
      geometry.dispose();
    }
    this.geometries.clear();
  }

  for (const material of this.materials.values()) {
    material.dispose();
  }
  this.materials.clear();

  this.rangedProjGeo.dispose();
  this.rangedProjMat.dispose();
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
