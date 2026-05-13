let game;
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const intersection = new THREE.Vector3();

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

  this.velocity = new THREE.Vector3();
  this.moveDir = new THREE.Vector3();
  this.mixer = null;
  this.animations = {};
  this.currentAnimation = null;
  this.aimPoint = new THREE.Vector3();
  this.punchTimer = 0;
  this.shootTimer = 0;
  this.damageFlashTimer = 0;
  this.damageCooldown = 0;
  this.mousePos = { x: 0, y: 0 };
  this.raycaster = new THREE.Raycaster();
  this.isDead = false;
  this.shadow = null;
  this.isMovingNow = false;

  // Enable kinematic physics on the player so it collides with static env props
  if (this.gameObject && this.gameObject.physics) {
    this.gameObject.physics.configure({
      enabled: true,
      bodyType: 'kinematic',
      shape: 'capsule',
      shapeDimensions: { radius: 0.4, height: 1.6 },
      rotationLock: { x: true, z: true },
    });
  }

  const initialMaxHealth = Math.max(100, this.getAttribute("maxHealth") || 100);
  this.erth.store.set('sv_playerHealth', initialMaxHealth);
  this.erth.store.set('sv_playerMaxHealth', initialMaxHealth);
  this.erth.store.set('sv_playerPos', this.gameObject._internal.three.position.clone());
  this.spawnPosition = this.gameObject._internal.three.position.clone();
  this.spawnRotationY = this.gameObject._internal.three.rotation.y;
  this.erth.store.set('sv_playerDead', false);
  this.erth.store.set('sv_playerXP', 0);
  this.erth.store.set('sv_playerLevel', 1);
  this.erth.store.set('sv_xpToLevel', 100);
};

this.onStart = function() {
  this.createShadowCircle();
  this.setupMouseListeners();
  this.loadPlayerModel();
  this.setupAudio();
};

this.loadPlayerModel = async function() {
  const ref = this.getAttribute("playerModel");
  if (!ref) {
    console.warn('[svPlayer] no playerModel attribute — check stemscript `behavior attach` config');
    return;
  }
  try {
    await this.erth.asset.model.preload(ref);
    const gameObject = await this.erth.asset.model.createInstance(ref);
    if (!gameObject) {
      console.warn('[svPlayer] createInstance returned null for playerModel');
      return;
    }
    // Add cube-guy to the scene at top level (NOT as a child of the capsule) so
    // we can freely hide the capsule with `visible = false` without also hiding
    // cube-guy via Three.js visibility inheritance. Transform is synced every
    // frame in update() instead.
    gameObject.scale.set(0.75, 0.75, 0.75);
    gameObject.position.copy(this.gameObject._internal.three.position);
    gameObject.position.y -= 0.5;
    await this.erth.scene.addObject(gameObject);

    const mesh = gameObject._internal.three;
    assignUnnamedObjectNames(mesh, 'Player.Model');
    mesh.traverse((n) => { if (n.userData) n.userData.isRuntimeOnly = true; });

    // Hide the capsule fallback geometry. Now safe because cube-guy is NOT
    // a child of the capsule — visibility no longer inherits.
    this.gameObject._internal.three.visible = false;

    this.playerModel = mesh;
    this.playerModelObject = gameObject;

    // GLTF animations live on `mesh._obj.animations` (set by GLTFLoaderExtended),
    // NOT on `mesh.animations`.
    const clips = (mesh._obj && mesh._obj.animations) || mesh.animations || [];
    if (clips && clips.length > 0) {
      this.mixer = new THREE.AnimationMixer(mesh);
      this.animations = {};
      for (const clip of clips) {
        const action = this.mixer.clipAction(clip);
        const parts = clip.name.split('|');
        const shortName = parts[parts.length - 1];
        this.animations[shortName.toLowerCase()] = action;
        this.animations[shortName] = action;
        this.animations[clip.name] = action;
      }
      this.playAnimation('idle', true);
    } else {
      console.warn('[svPlayer] cube-guy loaded but no animation clips found');
    }
  } catch (e) {
    console.error('[svPlayer] failed to load player model:', e);
  }
};

this.playAnimation = function(name, loop) {
  if (!this.animations) return;
  const normalized = name.toLowerCase();
  let animation = this.animations[normalized] || this.animations[name];
  if (!animation) return;
  if (this.currentAnimation === animation && animation.isRunning()) return;
  if (this.currentAnimation && this.currentAnimation !== animation) {
    this.currentAnimation.fadeOut(0.2);
  }
  animation.reset();
  animation.fadeIn(0.2);
  animation.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  if (!loop) animation.clampWhenFinished = true;
  animation.play();
  this.currentAnimation = animation;
};

this.tryPlayAnimation = function(name, loop) {
  const normalized = name.toLowerCase();
  if (this.animations && (this.animations[normalized] || this.animations[name])) {
    this.playAnimation(name, loop);
    return true;
  }
  return false;
};

this.updateAnimationState = function() {
  if (!this.mixer || this.isDead) return;
  if (this.punchTimer > this.getAttribute("punchCooldown") * 0.5) {
    this.playAnimation('punch', false);
  } else if (this.isMovingNow) {
    if (!this.tryPlayAnimation('run', true)) {
      if (!this.tryPlayAnimation('walk', true)) {
        if (!this.tryPlayAnimation('running', true)) {
          this.tryPlayAnimation('walking', true);
        }
      }
    }
  } else {
    this.playAnimation('idle', true);
  }
};

this.setupAudio = function() {
  this.punchAudio = this.getAttribute("punchSound") || null;
  this.punchAudioUrl = null;
  if (this.punchAudio && this.erth && this.erth.asset && this.erth.asset.audio) {
    const behavior = this;
    this.erth.asset.audio.getUrl(this.punchAudio).then(function(url) { behavior.punchAudioUrl = url; }).catch(function() {});
  }
};

this.createShadowCircle = function() {
  const circleGeo = new THREE.CircleGeometry(0.5, 16);
  const circleMat = new THREE.MeshBasicNodeMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.3
  });
  this.shadow = new THREE.Mesh(circleGeo, circleMat);
  this.shadow.name = 'Player.ShadowCircle';
  this.shadow.rotation.x = -Math.PI / 2;
  this.shadow.position.y = 0.05;
  this.shadow.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(this.shadow);
};

this.setupMouseListeners = function() {
  // Input is polled per-frame in update() via InputManager.
  this._primaryPrev = 0;
  this._lastAimDir = new THREE.Vector3(0, 0, -1);
  this._escKeyHandler = (ev) => {
    if (!ev || ev.key !== 'Escape') return;
    const state = this.erth.store.get('sv_state');
    if (state === 'playing' || state === 'bossActive') {
      this.erth.store.set('sv_state', 'paused');
    } else if (state === 'paused') {
      this.erth.store.set('sv_state', 'playing');
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', this._escKeyHandler, true);
  }
};

this.pollPrimary = function() {
  if (!game || !game.inputManager) return;
  const im = game.inputManager;
  const primary = im.getMotion ? (im.getMotion('primary') || 0) : 0;
  if (this._primaryPrev <= 0.5 && primary > 0.5) {
    const state = this.erth.store.get('sv_state');
    if (state === 'welcome') {
      this.erth.store.set('sv_state', 'playing');
    } else {
      this.tryShoot();
    }
  }
  this._primaryPrev = primary;
};

this.updateAimPoint = function() {
  // Aim toward nearest enemy when present, else along last movement direction.
  // (InputManager has no pointer-NDC API yet; mouse aim is an engine gap.)
  const playerPos = this.gameObject._internal.three.position;
  let bestEnemyPos = null;
  let bestDist = Infinity;
  const enemies = (this.erth.store.get('sv_enemies') || []);
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || typeof e.x !== 'number' || typeof e.z !== 'number') continue;
    const dx = e.x - playerPos.x;
    const dz = e.z - playerPos.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDist) { bestDist = d2; bestEnemyPos = e; }
  }
  if (bestEnemyPos) {
    this.aimPoint.set(bestEnemyPos.x, playerPos.y + 1, bestEnemyPos.z);
    this._lastAimDir.set(bestEnemyPos.x - playerPos.x, 0, bestEnemyPos.z - playerPos.z).normalize();
  } else {
    // Update last aim from movement when moving
    if (this.moveDir && this.moveDir.lengthSq() > 0.0001) {
      this._lastAimDir.copy(this.moveDir).setY(0).normalize();
    }
    this.aimPoint.set(
      playerPos.x + this._lastAimDir.x * 5,
      playerPos.y + 1,
      playerPos.z + this._lastAimDir.z * 5
    );
  }
};

this.tryShoot = function() {
  const state = this.erth.store.get('sv_state');
  if ((state !== 'playing' && state !== 'bossActive') || this.shootTimer > 0 || this.isDead) return;

  this.updateAimPoint();

  const fireRateBonus = this.erth.store.get('sv_fireRateBonus') || 0;
  const fireRateScale = Math.max(0.2, 1 + fireRateBonus);
  this.shootTimer = this.getAttribute("shootCooldown") / fireRateScale;

  const playerPos = this.gameObject._internal.three.position.clone();
  playerPos.y += 1;

  // Ground-plane direction (no vertical component — otherwise bullets dive into the floor)
  const direction = new THREE.Vector3(
    this.aimPoint.x - playerPos.x,
    0,
    this.aimPoint.z - playerPos.z
  );
  if (direction.lengthSq() < 0.0001) {
    direction.copy(this._lastAimDir);
  } else {
    direction.normalize();
  }

  this.erth.store.set('sv_fireBullet', {
    origin: playerPos.clone(),
    direction: direction.clone(),
    timestamp: Date.now()
  });
};

this.tryPunch = function() {
  if (this.punchTimer > 0) return;

  const punchSpeedBonus = this.erth.store.get('sv_punchSpeedBonus') || 0;
  const punchSpeedScale = Math.max(0.2, 1 + punchSpeedBonus);
  const punchCooldown = this.getAttribute("punchCooldown") / punchSpeedScale;

  // svEnemy publishes as `sv_enemies` with shape `{id, x, z, type, hp}`
  const enemies = this.erth.store.get('sv_enemies') || [];

  let nearest = null;
  let nearestDist = this.getAttribute("punchRange");
  const px = this.gameObject._internal.three.position.x;
  const pz = this.gameObject._internal.three.position.z;

  for (const enemy of enemies) {
    const dx = px - enemy.x;
    const dz = pz - enemy.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = enemy;
    }
  }

  if (nearest) {
    this.punchTimer = punchCooldown;
    const damageBonus = this.erth.store.get('sv_damageBonus') || 0;
    this.erth.store.set('sv_damageEnemy', {
      id: nearest.id,
      damage: this.getAttribute("punchDamage") + damageBonus,
      timestamp: Date.now()
    });
    if (this.punchAudioUrl) { try { const a = new Audio(this.punchAudioUrl); a.volume = 0.5; a.play().catch(function(){}); } catch(e){} }
    return;
  }

  // Check if there's a minable object within detection range before harvesting
  const decorations = this.erth.store.get('sv_decorations') || [];
  let hasMinableNearby = false;
  
  for (const decoration of decorations) {
    if (!decoration || !decoration.alive) continue;
    const dx = decoration.x - px;
    const dz = decoration.z - pz;
    const dist = Math.sqrt(dx * dx + dz * dz);
    // Check if minable object is within doubled detection radius
    const detectionRadius = (decoration.collisionRadius || 1) * 2;
    if (dist < detectionRadius) {
      hasMinableNearby = true;
      break;
    }
  }

  // Only harvest if there's a minable object nearby
  if (!hasMinableNearby) return;

  this.punchTimer = punchCooldown;
  const miningFxQueue = this.erth.store.get('sv_miningFxQueue') || [];
  miningFxQueue.push({
    x: px + (Math.random() - 0.5) * 0.6,
    z: pz + (Math.random() - 0.5) * 0.6,
    text: '⛏️',
    timestamp: Date.now() + Math.random()
  });
  this.erth.store.set('sv_miningFxQueue', miningFxQueue);
  this.erth.store.set('sv_harvestResource', {
    x: px,
    z: pz,
    range: this.getAttribute("punchRange"),
    damage: 1,
    timestamp: Date.now()
  });
  if (this.punchAudioUrl) { try { const a = new Audio(this.punchAudioUrl); a.volume = 0.35; a.play().catch(function(){}); } catch(e){} }
};

this.checkDamage = function() {
  const damageEvent = this.erth.store.get('sv_damagePlayer');
  if (!damageEvent) return;
  if (this.damageCooldown > 0) {
    this.erth.store.set('sv_damagePlayer', null);
    return;
  }

  // Support both payload shapes used by enemies/boss scripts.
  const incomingDamage = Number(damageEvent.amount ?? damageEvent.damage ?? 0);
  const armor = this.erth.store.get('sv_armor') || 0;
  const netDamage = Math.max(0, incomingDamage - armor);
  const currentHealth = this.erth.store.get('sv_playerHealth') || 0;
  const newHealth = Math.max(0, currentHealth - netDamage);
  this.erth.store.set('sv_playerHealth', newHealth);
  this.erth.store.set('sv_damagePlayer', null);
  this.damageCooldown = 0.35;

  if (newHealth <= 0 && !this.isDead) {
    this.isDead = true;
    this.erth.store.set('sv_playerDead', true);
    this.erth.store.set('sv_state', 'gameover');
  } else {
    this.damageFlashTimer = 0.1;
  }
};

this.checkXPGain = function() {
  const xpGain = this.erth.store.get('sv_playerXPGain');
  if (!xpGain) return;

  const currentXP = this.erth.store.get('sv_playerXP') || 0;
  const currentLevel = this.erth.store.get('sv_playerLevel') || 1;
  const xpToLevel = this.erth.store.get('sv_xpToLevel') || 100;

  const newXP = currentXP + xpGain;
  this.erth.store.set('sv_playerXP', newXP);
  this.erth.store.set('sv_playerXPGain', null);

  if (newXP >= xpToLevel) {
    const newLevel = currentLevel + 1;
    const remainingXP = newXP - xpToLevel;
    const newXPToLevel = Math.floor(xpToLevel * 1.5);

    this.erth.store.set('sv_playerLevel', newLevel);
    this.erth.store.set('sv_playerXP', remainingXP);
    this.erth.store.set('sv_xpToLevel', newXPToLevel);
    this.erth.store.set('sv_levelUp', { level: newLevel, timestamp: Date.now() });
  }
};

this.handleRestartReset = function() {
  if (!this.erth.store.get('sv_resetPlayer')) return;
  this.erth.store.set('sv_resetPlayer', null);

  this.isDead = false;
  this.velocity.set(0, 0, 0);
  this.moveDir.set(0, 0, 0);
  this.punchTimer = 0;
  this.shootTimer = 0;
  this.damageFlashTimer = 0;
  this.damageCooldown = 0;

  if (this.spawnPosition) {
    this.gameObject._internal.three.position.copy(this.spawnPosition);
    this.gameObject._internal.three.rotation.y = this.spawnRotationY || 0;
  }

  if (this.playerModel) {
    this.playerModel.position.copy(this.gameObject._internal.three.position);
    this.playerModel.position.y -= 0.5;
    this.playerModel.rotation.y = this.gameObject._internal.three.rotation.y;
  }

  this.erth.store.set('sv_playerDead', false);
  this.erth.store.set('sv_playerPos', this.gameObject._internal.three.position.clone());
};

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  // Always tick animation mixer so idle plays on welcome/gameover screens
  if (this.mixer) this.mixer.update(deltaTime);

  this.pollPrimary();
  this.handleRestartReset();

  const state = this.erth.store.get('sv_state');
  if ((state !== 'playing' && state !== 'bossActive') || this.isDead) return;

  this.updateAimPoint();
  this.checkDamage();
  this.checkXPGain();

  const regenRate = this.erth.store.get('sv_regenRate') || 0;
  if (regenRate > 0) {
    const hp = this.erth.store.get('sv_playerHealth') || 0;
    const maxHp = this.erth.store.get('sv_playerMaxHealth') || this.getAttribute("maxHealth") || 100;
    this.erth.store.set('sv_playerHealth', Math.min(maxHp, hp + regenRate * deltaTime));
  }

  if (this.punchTimer > 0) this.punchTimer -= deltaTime;
  if (this.shootTimer > 0) this.shootTimer -= deltaTime;
  if (this.damageCooldown > 0) this.damageCooldown -= deltaTime;

  if (this.damageFlashTimer > 0) {
    this.damageFlashTimer -= deltaTime;
    const flash = Math.sin(this.damageFlashTimer * 50) > 0;
    this.gameObject._internal.three.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.color.setHex(flash ? 0xff0000 : 0xffffff);
      }
    });
  }

  const forwardMotion = game.inputManager.getMotion('forward') || 0;
  const lateralMotion = game.inputManager.getMotion('lateral') || 0;

  this.moveDir.set(lateralMotion, 0, -forwardMotion);

  if (this.moveDir.lengthSq() > 0) {
    this.moveDir.normalize();
    const speedMult = this.erth.store.get('sv_speedMultiplier') || 1;
    const moveSpeedBonus = this.erth.store.get('sv_moveSpeedBonus') || 0;
    const totalSpeed = this.getAttribute("moveSpeed") * speedMult * (1 + moveSpeedBonus);

    this.velocity.x = this.moveDir.x * totalSpeed;
    this.velocity.z = this.moveDir.z * totalSpeed;

    this.gameObject._internal.three.position.x += this.velocity.x * deltaTime;
    this.gameObject._internal.three.position.z += this.velocity.z * deltaTime;

    const worldBound = 95;
    this.gameObject._internal.three.position.x = Math.max(-worldBound, Math.min(worldBound, this.gameObject._internal.three.position.x));
    this.gameObject._internal.three.position.z = Math.max(-worldBound, Math.min(worldBound, this.gameObject._internal.three.position.z));

    const angle = Math.atan2(this.velocity.x, this.velocity.z);
    this.gameObject._internal.three.rotation.y = angle;

    this.isMovingNow = true;
  } else {
    this.velocity.set(0, 0, 0);
    this.isMovingNow = false;
  }

  // Auto-punch/harvest should work even when standing still so farming + firing
  // can happen together.
  this.tryPunch();

  this.updateAnimationState();
  this.erth.store.set('sv_playerPos', this.gameObject._internal.three.position.clone());

  // Sync cube-guy model transform to the (invisible) capsule owner
  if (this.playerModel) {
    this.playerModel.position.copy(this.gameObject._internal.three.position);
    this.playerModel.position.y -= 0.5;
    this.playerModel.rotation.y = this.gameObject._internal.three.rotation.y;
  }
};

this.dispose = function() {
  if (this._escKeyHandler && typeof window !== 'undefined') {
    window.removeEventListener('keydown', this._escKeyHandler, true);
  }
  if (this.shadow) {
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
  }
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
