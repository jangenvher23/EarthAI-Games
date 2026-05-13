let _worldPos = new THREE.Vector3();

let game;
let enemies = [];
let spawnTimer = 0;
let enemyIndex = 0;
let matchTime = 0;

let bgmAudio = null;
let bgmNeedsUnlock = false;
let _bgmPrimaryPrev = 0;
let bgmUrl = null;
let ctx;
let _toPlayer = new THREE.Vector3();
let _enemyForward = new THREE.Vector3();
let _playerPos = new THREE.Vector3();
let _barLookAt = new THREE.Vector3();
let _projectileDir = new THREE.Vector3();
let _enemyMuzzle = new THREE.Vector3();
let _enemyProjectileTarget = new THREE.Vector3();
const HARD_MAX_ENEMIES = 3;
const ENEMY_PROJECTILE_POOL_SIZE = 18;
let enemyTemplate = null;
let enemyProjectiles = [];
let enemyProjectileGeo = null;
let enemyProjectileMat = null;

function createEnemyHealthBar(enemyGroup) {
  let hbGroup = new THREE.Group();
  hbGroup.userData.isRuntimeOnly = true;
  hbGroup.position.set(0, 3.3, 0);

  let bgGeo = new THREE.PlaneGeometry(1.6, 0.2);
  let bgMat = new THREE.MeshBasicNodeMaterial({
    color: 0x222222,
    transparent: true,
    opacity: 0.92,
    depthTest: false,
    side: THREE.DoubleSide
  });
  let bg = new THREE.Mesh(bgGeo, bgMat);

  let fillGeo = new THREE.PlaneGeometry(1.4, 0.14);
  let fillMat = new THREE.MeshBasicNodeMaterial({
    color: 0xb53c33,
    transparent: true,
    opacity: 0.96,
    depthTest: false,
    side: THREE.DoubleSide
  });
  let fill = new THREE.Mesh(fillGeo, fillMat);
  fill.position.z = 0.01;

  hbGroup.add(bg);
  hbGroup.add(fill);
  enemyGroup.add(hbGroup);
  enemyGroup.userData.kz_hpBar = hbGroup;
  enemyGroup.userData.kz_hpFill = fill;
  enemyGroup.userData.kz_hpBgGeo = bgGeo;
  enemyGroup.userData.kz_hpBgMat = bgMat;
  enemyGroup.userData.kz_hpFillGeo = fillGeo;
  enemyGroup.userData.kz_hpFillMat = fillMat;
}

function updateEnemyHealthBar(enemyGroup) {
  let fill = enemyGroup.userData.kz_hpFill;
  let bar = enemyGroup.userData.kz_hpBar;
  if (!fill || !bar || !game || !game.camera) return;
  let hp = enemyGroup.userData.kz_health || 0;
  let maxHp = enemyGroup.userData.kz_maxHealth || 1;
  let ratio = Math.max(0, Math.min(1, hp / maxHp));
  bar.lookAt(game.camera.position);
  fill.scale.x = Math.max(0.0001, ratio);
  fill.position.x = -(1.4 - 1.4 * ratio) * 0.5;
  fill.material.color.set(ratio < 0.3 ? 0xff3d3d : 0xb53c33);
}

function mountEnemyUi() {
  return;
}

function cleanupEnemyUi() {
  for (let i = 0; i < enemies.length; i++) {
    let g = enemies[i].group;
    if (g && g.userData) {
      if (g.userData.kz_hpBgGeo) g.userData.kz_hpBgGeo.dispose();
      if (g.userData.kz_hpBgMat) g.userData.kz_hpBgMat.dispose();
      if (g.userData.kz_hpFillGeo) g.userData.kz_hpFillGeo.dispose();
      if (g.userData.kz_hpFillMat) g.userData.kz_hpFillMat.dispose();
      g.userData.kz_hpBar = null;
      g.userData.kz_hpFill = null;
      g.userData.kz_hpBgGeo = null;
      g.userData.kz_hpBgMat = null;
      g.userData.kz_hpFillGeo = null;
      g.userData.kz_hpFillMat = null;
    }
  }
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

function hasRenderableMesh(root) {
  let foundMesh = false;
  if (!root) return false;
  root.traverse(function(child) {
    if (foundMesh) return;
    if (child && child.isMesh) foundMesh = true;
  });
  return foundMesh;
}

function getRandomSpawnPoint() {
  let idx = Math.floor(Math.random() * 8);
  let spawn = game.scene.getObjectByName("SpawnPoint_" + idx);
  if (spawn) {
    spawn.getWorldPosition(_worldPos);
    return _worldPos.clone();
  }
  return new THREE.Vector3(
    (Math.random() - 0.5) * 40,
    0,
    (Math.random() - 0.5) * 40
  );
}

async function spawnEnemy() {
  if (enemies.length >= Math.min(ctx.attributes.maxEnemies || HARD_MAX_ENEMIES, HARD_MAX_ENEMIES)) return;

  let index = enemyIndex++;
  let enemyGroup = new THREE.Group();
  enemyGroup.name = "Enemy_" + index;
  enemyGroup.userData.isRuntimeOnly = true;
  enemyGroup.userData.kz_isEnemy = true;
  let geo = null;
  let mat = null;

  geo = new THREE.CapsuleGeometry(0.4, 1.0, 4, 8);
  mat = new THREE.MeshStandardNodeMaterial({
    color: 0x39ff14,
    emissive: 0x39ff14,
    emissiveIntensity: 1.1,
    metalness: 0.15,
    roughness: 0.28
  });
  let mesh = new THREE.Mesh(geo, mat);
  mesh.userData.isRuntimeOnly = true;
  mesh.castShadow = true;
  mesh.position.y = 0.9;
  enemyGroup.add(mesh);
  enemyGroup.userData.kz_spawnSource = "NeonCapsule";

  let pos = getRandomSpawnPoint();
  enemyGroup.position.copy(pos);

  let enemyGameObject = ctx.erth.object.createFromThreeObject(enemyGroup);
  await ctx.erth.scene.addObject(enemyGameObject);
  console.error("[GameManager] Spawned enemy source:", enemyGroup.userData.kz_spawnSource, enemyGroup.name);

  enemyGroup.userData.kz_health = ctx.attributes.enemyHealth || 80;
  enemyGroup.userData.kz_maxHealth = enemyGroup.userData.kz_health;
  enemyGroup.userData.kz_dead = false;
  enemyGroup.userData.kz_damage = ctx.attributes.enemyDamage || 1.4;
  enemyGroup.userData.kz_speed = ctx.attributes.enemySpeed || 2.8;
  enemyGroup.userData.kz_detectionRange = ctx.attributes.enemyDetectionRange || 30;
  enemyGroup.userData.kz_attackRange = ctx.attributes.enemyAttackRange || 12;
  enemyGroup.userData.kz_attackRate = ctx.attributes.enemyAttackRate || 1.45;
  enemyGroup.userData.kz_attackTimer = 0;
  createEnemyHealthBar(enemyGroup);

  enemies.push({
    group: enemyGroup,
    geo: geo,
    mat: mat
  });

  ctx.erth.store.set("kz_enemyCount", enemies.length);
}

function removeEnemy(enemyGroup) {
  for (let i = 0; i < enemies.length; i++) {
    if (enemies[i].group === enemyGroup) {
      let entry = enemies[i];

      if (entry.geo) {
        entry.geo.dispose();
      }
      if (entry.mat) {
        entry.mat.dispose();
      }

      if (entry.group.parent) {
        entry.group.parent.remove(entry.group);
      }
      if (entry.group.userData.kz_hpBgGeo) entry.group.userData.kz_hpBgGeo.dispose();
      if (entry.group.userData.kz_hpBgMat) entry.group.userData.kz_hpBgMat.dispose();
      if (entry.group.userData.kz_hpFillGeo) entry.group.userData.kz_hpFillGeo.dispose();
      if (entry.group.userData.kz_hpFillMat) entry.group.userData.kz_hpFillMat.dispose();
      entry.group.userData.kz_hpBar = null;
      entry.group.userData.kz_hpFill = null;
      entry.group.userData.kz_hpBgGeo = null;
      entry.group.userData.kz_hpBgMat = null;
      entry.group.userData.kz_hpFillGeo = null;
      entry.group.userData.kz_hpFillMat = null;

      enemies.splice(i, 1);
      break;
    }
  }
  ctx.erth.store.set("kz_enemyCount", enemies.length);
}

function removeAllEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    let entry = enemies[i];
    if (entry.geo) entry.geo.dispose();
    if (entry.mat) entry.mat.dispose();
    if (entry.group.userData.kz_hpBgGeo) entry.group.userData.kz_hpBgGeo.dispose();
    if (entry.group.userData.kz_hpBgMat) entry.group.userData.kz_hpBgMat.dispose();
    if (entry.group.userData.kz_hpFillGeo) entry.group.userData.kz_hpFillGeo.dispose();
    if (entry.group.userData.kz_hpFillMat) entry.group.userData.kz_hpFillMat.dispose();
    entry.group.userData.kz_hpBar = null;
    entry.group.userData.kz_hpFill = null;
    entry.group.userData.kz_hpBgGeo = null;
    entry.group.userData.kz_hpBgMat = null;
    entry.group.userData.kz_hpFillGeo = null;
    entry.group.userData.kz_hpFillMat = null;
    if (entry.group.parent) {
      entry.group.parent.remove(entry.group);
    }
  }
  enemies = [];
  ctx.erth.store.set("kz_enemyCount", 0);
}

function findEnemyTemplate() {
  let found = null;
  if (!game || !game.scene) return null;
  found = game.scene.getObjectByName("EnemyBot") || game.scene.getObjectByName("enemybot") || null;
  if (found && found.userData && found.userData.isRuntimeOnly) found = null;
  game.scene.traverse(function(obj) {
    if (found) return;
    if (obj.userData && obj.userData.isRuntimeOnly) return;
    if (obj.userData && obj.userData.kz_isEnemy) return;
    let name = (obj.name || "").toLowerCase();
    let tagSingle = (obj.userData && obj.userData.tag ? String(obj.userData.tag) : "").toLowerCase();
    let tags = obj.userData && Array.isArray(obj.userData.tags) ? obj.userData.tags : [];
    let hasEnemyTag = false;
    for (let i = 0; i < tags.length; i++) {
      if (String(tags[i]).toLowerCase() === "enemy-bot") {
        hasEnemyTag = true;
        break;
      }
    }
    if (name === "enemybot" || name === "enemy_bot" || tagSingle === "enemy-bot" || hasEnemyTag) {
      found = obj;
    }
  });
  if (!found) {
    console.warn("[GameManager] EnemyBot template not found (name: EnemyBot / tag: enemy-bot). Using fallback capsule.");
  } else {
    console.error("[GameManager] EnemyBot template found:", found.name || found.uuid);
  }
  return found;
}

function createEnemyProjectilePool() {
  cleanupEnemyProjectiles();
  enemyProjectileGeo = new THREE.SphereGeometry(0.07, 8, 8);
  enemyProjectileMat = new THREE.MeshBasicNodeMaterial({
    color: 0xff2a2a,
    emissive: 0xff2a2a,
    transparent: true,
    opacity: 0.95
  });
  for (let i = 0; i < ENEMY_PROJECTILE_POOL_SIZE; i++) {
    let mesh = new THREE.Mesh(enemyProjectileGeo, enemyProjectileMat.clone());
    mesh.visible = false;
    mesh.userData.isRuntimeOnly = true;
    if (game && typeof game.addObject === "function") {
      game.addObject(mesh);
    } else if (ctx && ctx.erth && ctx.erth.object && ctx.erth.scene) {
      let go = ctx.erth.object.createFromThreeObject(mesh);
      Promise.resolve(ctx.erth.scene.addObject(go)).catch(function() {});
    }
    enemyProjectiles.push({
      mesh: mesh,
      active: false,
      life: 0,
      velocity: new THREE.Vector3()
    });
  }
}

function cleanupEnemyProjectiles() {
  for (let i = 0; i < enemyProjectiles.length; i++) {
    let entry = enemyProjectiles[i];
    if (entry.mesh && entry.mesh.parent) entry.mesh.parent.remove(entry.mesh);
    if (entry.mesh && entry.mesh.material) entry.mesh.material.dispose();
  }
  enemyProjectiles = [];
  if (enemyProjectileGeo) {
    enemyProjectileGeo.dispose();
    enemyProjectileGeo = null;
  }
  if (enemyProjectileMat) {
    enemyProjectileMat.dispose();
    enemyProjectileMat = null;
  }
}

function spawnEnemyProjectile(start, end) {
  let slot = null;
  for (let i = 0; i < enemyProjectiles.length; i++) {
    if (!enemyProjectiles[i].active) {
      slot = enemyProjectiles[i];
      break;
    }
  }
  if (!slot && enemyProjectiles.length > 0) slot = enemyProjectiles[0];
  if (!slot) return;
  _projectileDir.copy(end).sub(start);
  let dist = _projectileDir.length();
  if (dist < 0.001) return;
  _projectileDir.multiplyScalar(1 / dist);
  let speed = 28;
  slot.mesh.position.copy(start);
  slot.velocity.copy(_projectileDir).multiplyScalar(speed);
  slot.life = Math.min(1.2, Math.max(0.1, dist / speed));
  slot.active = true;
  slot.mesh.visible = true;
}

function updateEnemyProjectiles(dt) {
  for (let i = 0; i < enemyProjectiles.length; i++) {
    let entry = enemyProjectiles[i];
    if (!entry.active) continue;
    entry.life -= dt;
    if (entry.life <= 0) {
      entry.active = false;
      entry.mesh.visible = false;
      continue;
    }
    entry.mesh.position.addScaledVector(entry.velocity, dt);
  }
}

function startBGM() {
  ctx.erth.asset.audio.findByName("BackgroundMusic").then(function(ref) {
    if (!ref) return null;
    return ctx.erth.asset.audio.getUrl(ref);
  }).then(function(url) {
    bgmUrl = url;
    if (!url) return;
    bgmAudio = new Audio(url);
    bgmAudio.loop = true;
    bgmAudio.volume = 0.3;
    bgmAudio.play().catch(function() {
      bgmNeedsUnlock = true;
    });
  }).catch(function(err) {
    console.warn("[GameManager] Failed to start BGM:", err);
  });
}

function getPlayerObj() {
  let found = null;
  game.scene.traverse(function(obj) {
    if (found) return;
    if (obj.userData && (obj.userData.kz_isPlayer || obj.userData.tag === "Player")) {
      found = obj;
    } else if (obj.name === "Player") {
      found = obj;
    }
  });
  return found;
}

function updateEnemyAI(entry, dt, player) {
  let enemy = entry.group;
  if (!enemy || !player) return;
  if (enemy.userData.kz_dead) return;

  player.getWorldPosition(_playerPos);
  _toPlayer.copy(_playerPos).sub(enemy.position);
  let dy = _toPlayer.y;
  _toPlayer.y = 0;
  let dist = _toPlayer.length();
  if (dist > 0.001) {
    _enemyForward.copy(_toPlayer).normalize();
    enemy.rotation.y = Math.atan2(_enemyForward.x, _enemyForward.z);
  }

  const detectRange = enemy.userData.kz_detectionRange || 30;
  const attackRange = enemy.userData.kz_attackRange || 12;
  const moveSpeed = enemy.userData.kz_speed || 2.8;
  const attackRate = enemy.userData.kz_attackRate || 1.35;
  const damage = enemy.userData.kz_damage || 1.4;

  if (dist < detectRange && dist > attackRange * 0.9) {
    enemy.position.x += _enemyForward.x * moveSpeed * dt;
    enemy.position.z += _enemyForward.z * moveSpeed * dt;
  }

  enemy.userData.kz_attackTimer = (enemy.userData.kz_attackTimer || 0) - dt;
  if (dist <= attackRange && Math.abs(dy) < 3.5 && enemy.userData.kz_attackTimer <= 0) {
    enemy.userData.kz_attackTimer = attackRate;
    _enemyMuzzle.copy(enemy.position);
    _enemyMuzzle.y += 1.55;
    _enemyProjectileTarget.copy(_playerPos);
    _enemyProjectileTarget.y += 1.1;
    spawnEnemyProjectile(_enemyMuzzle, _enemyProjectileTarget);
    if (game && game.behaviorManager) {
      game.behaviorManager.sendEventToObjectBehaviors(player, "kz_damage", { amount: damage });
    }
  }
  updateEnemyHealthBar(enemy);
}

function stopBGM() {
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio.currentTime = 0;
    bgmAudio.src = "";
    bgmAudio = null;
  }
  bgmUrl = null;
}

// --- Editor preview ---
this.onEditorAdded = function(editor) {
};

this.onEditorDispose = function() {
};

// --- Play mode ---
this.init = function(_game) {
  game = _game;
  ctx = this;
  enemies = [];
  enemyIndex = 0;
  spawnTimer = 0;
  matchTime = 0;
  mountEnemyUi();
  createEnemyProjectilePool();

  this.erth.store.set("kz_enemyCount", 0);
  this.erth.store.set("kz_matchTime", 0);

  let initialCount = Math.min(this.getAttribute("maxEnemies"), HARD_MAX_ENEMIES);
  for (let i = 0; i < initialCount; i++) {
    spawnEnemy().catch(function(err) {
      console.warn("[GameManager] Initial enemy spawn failed:", err);
    });
  }

  startBGM();
};

this.update = function(deltaTime) {
  mountEnemyUi();
  if (bgmNeedsUnlock && bgmAudio && game && game.inputManager) {
    const im = game.inputManager;
    const primary = im.getMotion ? (im.getMotion('primary') || 0) : 0;
    const fwd = im.getMotion ? (im.getMotion('forward') || 0) : 0;
    const lat = im.getMotion ? (im.getMotion('lateral') || 0) : 0;
    const jump = !!im.getAction('jump');
    if ((_bgmPrimaryPrev <= 0.5 && primary > 0.5) || jump || Math.abs(fwd) > 0.1 || Math.abs(lat) > 0.1) {
      bgmAudio.play().catch(function() {});
      bgmNeedsUnlock = false;
    }
    _bgmPrimaryPrev = primary;
  }

  matchTime += deltaTime;
  ctx.erth.store.set("kz_matchTime", Math.floor(matchTime));

  for (let i = enemies.length - 1; i >= 0; i--) {
    let entry = enemies[i];
    if (entry.group.userData.kz_dead) {
      removeEnemy(entry.group);
    }
  }

  let player = getPlayerObj();
  for (let i = 0; i < enemies.length; i++) {
    updateEnemyAI(enemies[i], deltaTime, player);
  }
  updateEnemyProjectiles(deltaTime);

  if (enemies.length < Math.min(ctx.attributes.maxEnemies || HARD_MAX_ENEMIES, HARD_MAX_ENEMIES)) {
    spawnTimer += deltaTime;
    if (spawnTimer >= ctx.attributes.spawnInterval) {
      spawnTimer = 0;
      spawnEnemy().catch(function(err) {
        console.warn("[GameManager] Timed enemy spawn failed:", err);
      });
    }
  } else {
    spawnTimer = 0;
  }
};

this.onEvent = function(msg, data) {
  if (msg === "kz_enemyDied" && data && data.enemy) {
    removeEnemy(data.enemy);
  }
};

this.onStop = function() {
  stopBGM();
  removeAllEnemies();
  cleanupEnemyUi();
  cleanupEnemyProjectiles();
};

this.dispose = function() {
  stopBGM();
  removeAllEnemies();
  cleanupEnemyUi();
  cleanupEnemyProjectiles();
  enemies = [];
  enemyTemplate = null;
  game = null;
  ctx = null;
};
