let game;
let ambientAudioRef = null;
let ambientAudioUrl = null;
let ambientAudio = null;

function resetRunUpgrades(store) {
  // Character/gun stat upgrades
  store.delete('sv_regenRate');
  store.delete('sv_moveSpeedBonus');
  store.delete('sv_armor');
  store.delete('sv_punchSpeedBonus');
  store.delete('sv_fireRateBonus');
  store.delete('sv_shootRangeBonus');
  store.delete('sv_shootRange');
  store.delete('sv_bulletSpeedBonus');
  store.delete('sv_bulletDamageBonus');
  store.delete('sv_damageBonus');

  // Weapon unlock upgrades
  store.delete('sv_multiShot');
  store.delete('sv_lightningFork');
  store.delete('sv_missile');
  store.delete('sv_laserBeam');
  store.delete('sv_chaosOrb');
  store.delete('sv_forceInstantShot');
  store.delete('sv_activeWeapon');

  // Upgrade HUD hotbar state
  store.set('sv_upgradeCounts', {});
  store.set('sv_upgradeIcons', {});
}

this.init = function(_game) {
  game = _game;
  ambientAudioRef = this.getAttribute("ambientMusic") || null;
  if (ambientAudioRef && this.erth && this.erth.asset && this.erth.asset.audio) {
    this.erth.asset.audio.getUrl(ambientAudioRef).then(function(url) {
      ambientAudioUrl = url;
    }).catch(function() {});
  }

  this.spawnTimer = 0;
  this.spawnInterval = 1.75;
  this.minSpawnInterval = 0.69;
  this.spawnDecreasePerWave = 0.03;
  this.erth.store.set('sv_useGameManagerSpawning', true);

  this.erth.store.set('sv_state', 'welcome');
  this.erth.store.set('sv_wave', 1);
  this.erth.store.set('sv_biome', 1);
  this.erth.store.set('sv_score', 0);
  this.erth.store.set('sv_kills', 0);
  this.erth.store.set('sv_level', 1);
  this.erth.store.set('sv_xp', 0);
  this.erth.store.set('sv_xpNeeded', 100);
  this.erth.store.set('sv_playerHealth', 100);
  this.erth.store.set('sv_playerMaxHealth', 100);
  this.erth.store.set('sv_coin', 20);
  this.erth.store.set('sv_iron', 20);
  this.erth.store.set('sv_wood', 20);
  this.erth.store.set('sv_speedMultiplier', 1);
  resetRunUpgrades(this.erth.store);
};

this.update = function(deltaTime) {
  const state = this.erth.store.get('sv_state');

  if (state === 'welcome') {
    return;
  }

  if (state === 'paused') {
    return;
  }

  if (state === 'playing') {
    this.updateSpawning(deltaTime);
    this.checkLevelUp();
    this.checkPlayerDeath();
  }

  if (state === 'bossActive') {
    if (this.erth.store.get('sv_bossDefeated')) {
      this.onBossDefeated();
    }
  }

  if (state === 'levelUp') {
    if (this.erth.store.get('sv_upgradeChosen')) {
      this.erth.store.delete('sv_upgradeChosen');
      this.erth.store.set('sv_state', 'playing');
    }
  }

  if (state === 'gameover') {
    if (this.erth.store.get('sv_restart')) {
      this.restart();
    }
  }
};

this.updateSpawning = function(deltaTime) {
  this.spawnTimer += deltaTime;
  const level = this.erth.store.get('sv_level') || 1;
  // Each level up increases spawn pace by 15% (interval * 0.85).
  const levelInterval = Math.max(this.minSpawnInterval, 1.75 * Math.pow(0.85, Math.max(0, level - 1)));
  this.spawnInterval = Math.max(this.minSpawnInterval, Math.min(this.spawnInterval, levelInterval));

  if (this.spawnTimer >= this.spawnInterval) {
    const enemyCount = this.erth.store.get('sv_enemyCount') || 0;
    if (enemyCount >= 16) return;
    if (this.erth.store.get('sv_spawnEnemy')) return;
    this.spawnTimer = 0;

    const biome = this.erth.store.get('sv_biome');
    const playerPos = this.erth.store.get('sv_playerPos');
    if (playerPos) {
      const enemyType = this.selectEnemyType(biome);
      const angle = Math.random() * Math.PI * 2;
      const dist = 24 + Math.random() * 4;
      this.erth.store.set('sv_spawnEnemy', {
        type: enemyType,
        x: playerPos.x + Math.cos(angle) * dist,
        z: playerPos.z + Math.sin(angle) * dist,
        level: level
      });
    }

    const wave = this.erth.store.get('sv_wave');
    this.erth.store.set('sv_wave', wave + 1);
  }
};

this.selectEnemyType = function(biome) {
  const types = {
    1: ['basic', 'fast', 'swarm'],
    2: ['basic', 'tank', 'swarm'],
    3: ['fast', 'ranged', 'stealth'],
    4: ['tank', 'exploder', 'necromancer'],
    5: ['healer', 'swarm', 'ranged', 'necromancer']
  };
  const pool = types[biome] || types[1];
  return pool[Math.floor(Math.random() * pool.length)];
};

this.checkLevelUp = function() {
  const xp = this.erth.store.get('sv_xp');
  const xpNeeded = this.erth.store.get('sv_xpNeeded');
  const level = this.erth.store.get('sv_level');

  if (xp >= xpNeeded) {
    if (level % 6 === 0) {
      this.triggerBoss(level);
    } else {
      // Clear any stale choice flag before opening a fresh level-up.
      this.erth.store.delete('sv_upgradeChosen');
      this.erth.store.set('sv_state', 'levelUp');
      this.erth.store.set('sv_level', level + 1);
      this.erth.store.set('sv_xp', 0);
      this.erth.store.set('sv_xpNeeded', 100);
      this.erth.store.set('sv_playerHealth', 100);
    }
  }
};

this.triggerBoss = function(level) {
  this.erth.store.set('sv_state', 'bossActive');
  this.erth.store.set('sv_bossActive', true);
  this.erth.store.set('sv_bossLevel', level);
  this.erth.store.delete('sv_bossDefeated');
};

this.onBossDefeated = function() {
  this.erth.store.delete('sv_bossDefeated');
  this.erth.store.delete('sv_bossActive');

  const score = this.erth.store.get('sv_score');
  this.erth.store.set('sv_score', score + 1000);

  const biome = this.erth.store.get('sv_biome');
  if (biome < 5) {
    this.erth.store.set('sv_biome', biome + 1);
  }

  // Start the next biome from level 1 progression.
  this.spawnTimer = 0;
  this.spawnInterval = 1.75;
  this.erth.store.set('sv_wave', 1);
  this.erth.store.set('sv_level', 1);
  this.erth.store.set('sv_xp', 0);
  this.erth.store.set('sv_xpNeeded', 100);
  this.erth.store.set('sv_playerMaxHealth', 100);
  this.erth.store.set('sv_playerHealth', 100);
  this.erth.store.delete('sv_bossLevel');
  resetRunUpgrades(this.erth.store);
  this.erth.store.set('sv_state', 'playing');
};

this.checkPlayerDeath = function() {
  if (this.erth.store.get('sv_playerDead')) {
    this.erth.store.set('sv_state', 'gameover');
  }
};

this.restart = function() {
  this.erth.store.delete('sv_playerDead');
  this.erth.store.delete('sv_restart');

  this.spawnInterval = 1.75;

  this.erth.store.set('sv_state', 'playing');
  this.erth.store.set('sv_wave', 1);
  this.erth.store.set('sv_score', 0);
  this.erth.store.set('sv_kills', 0);
  this.erth.store.set('sv_level', 1);
  this.erth.store.set('sv_xp', 0);
  this.erth.store.set('sv_xpNeeded', 100);
  this.erth.store.set('sv_playerHealth', 100);
  this.erth.store.set('sv_playerMaxHealth', 100);
  this.erth.store.set('sv_coin', 20);
  this.erth.store.set('sv_iron', 20);
  this.erth.store.set('sv_wood', 20);
  this.erth.store.set('sv_speedMultiplier', 1);
  this.erth.store.set('sv_enemyCount', 0);
  this.erth.store.set('sv_enemies', []);
  this.erth.store.delete('sv_spawnEnemy');
  this.erth.store.delete('sv_bossActive');
  this.erth.store.set('sv_clearEnemies', true);
  this.erth.store.set('sv_clearCombat', true);
  this.erth.store.set('sv_resetPlayer', true);
  resetRunUpgrades(this.erth.store);
};

this.onStart = function() {
  const tryPlay = function() {
    if (!ambientAudioUrl) return;
    ambientAudio = new Audio(ambientAudioUrl);
    ambientAudio.loop = true;
    ambientAudio.volume = 0.15;
    ambientAudio.play().catch(function() {});
  };
  if (ambientAudioUrl) tryPlay();
  else setTimeout(tryPlay, 500);  // @check-ok bootstrap retry
};

this.onEditorAdded = function() {};

this.onEditorDispose = function() {};

this.dispose = function() {
  if (ambientAudio) { ambientAudio.pause(); ambientAudio.src = ''; ambientAudio = null; }
  this.erth.store.delete('sv_state');
  this.erth.store.delete('sv_wave');
  this.erth.store.delete('sv_biome');
  this.erth.store.delete('sv_score');
  this.erth.store.delete('sv_kills');
  this.erth.store.delete('sv_level');
  this.erth.store.delete('sv_xp');
  this.erth.store.delete('sv_xpNeeded');
  this.erth.store.delete('sv_playerHealth');
  this.erth.store.delete('sv_playerMaxHealth');
  this.erth.store.delete('sv_spawnEnemy');
  this.erth.store.delete('sv_bossLevel');
  this.erth.store.delete('sv_bossActive');
  this.erth.store.delete('sv_bossDefeated');
  this.erth.store.delete('sv_playerDead');
  this.erth.store.delete('sv_restart');
  this.erth.store.delete('sv_upgradeChosen');
  this.erth.store.delete('sv_upgradeCounts');
  this.erth.store.delete('sv_upgradeIcons');
  this.erth.store.delete('sv_clearEnemies');
  this.erth.store.delete('sv_clearCombat');
  this.erth.store.delete('sv_resetPlayer');
};
