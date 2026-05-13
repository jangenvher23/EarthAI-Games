let game;

const BIOME_ENEMIES = {
  1: ['basic', 'fast'],
  2: ['basic', 'tank', 'swarm'],
  3: ['fast', 'ranged', 'stealth'],
  4: ['tank', 'exploder', 'necromancer'],
  5: ['healer', 'swarm', 'ranged', 'necromancer']
};

this.init = function(_game) {
  game = _game;

  this.spawnTimer = 0;
  this.spawnInterval = this.getAttribute("initialInterval");
  this.waveNumber = 0;
  this.enemyCount = 0;
  this.speedMultiplier = 1;
};

this.onStart = function() {};

this.update = function(deltaTime) {
  if (this.erth.store.get('sv_useGameManagerSpawning')) return;
  const state = this.erth.store.get('sv_state');
  if (state !== 'playing') return;

  const playerPos = this.erth.store.get('sv_playerPos');
  if (!playerPos) return;

  const biome = this.erth.store.get('sv_biome') || 1;
  const level = this.erth.store.get('sv_level') || 1;

  this.enemyCount = this.erth.store.get('sv_enemyCount') || 0;

  const intervalRange = this.getAttribute("initialInterval") - this.getAttribute("minInterval");
  this.spawnInterval = Math.max(
    this.getAttribute("minInterval"),
    this.getAttribute("initialInterval") - (level * intervalRange / 45)
  );

  this.speedMultiplier = this.enemyCount >= this.getAttribute("maxEnemies") ? 1.2 : 1;
  this.erth.store.set('sv_speedMultiplier', this.speedMultiplier);

  this.spawnTimer += deltaTime;
  if (this.spawnTimer >= this.spawnInterval && this.enemyCount < this.getAttribute("maxEnemies")) {
    if (this.erth.store.get('sv_spawnEnemy')) return;
    this.spawnTimer = 0;
    this.requestSpawn(playerPos, biome, level);
  }

  if (this.enemyCount >= this.getAttribute("maxEnemies")) {
    this.erth.store.set('sv_speedMultiplier', this.speedMultiplier);
  }
};

this.requestSpawn = function(playerPos, biome, level) {
  const validTypes = BIOME_ENEMIES[biome] || ['basic'];
  const type = validTypes[Math.floor(Math.random() * validTypes.length)];

  const angle = Math.random() * Math.PI * 2;
  const dist = this.getAttribute("spawnDistance");
  const x = playerPos.x + Math.cos(angle) * dist;
  const z = playerPos.z + Math.sin(angle) * dist;

  this.erth.store.set('sv_spawnEnemy', {
    type: type,
    x: x,
    z: z,
    level: level
  });
};

this.dispose = function() {};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
