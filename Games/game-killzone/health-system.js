let game;
let health = 100;
let maxHp = 100;
let isDead = false;
let kills = 0;
let deaths = 0;
let respawnTimer = 0;
let respawning = false;
let spawnPoints = [];
let listener = null;
let hurtAudio = null;
let deathAudio = null;
let audioLoader = null;
let hurtBuffer = null;
let deathBuffer = null;

const SPAWN_POINT_COUNT = 8;

function playOneShot(buffer) {
  if (!buffer || !listener) return;
  let sound = new THREE.Audio(listener);
  sound.setBuffer(buffer);
  sound.setVolume(0.6);
  sound.play();
  sound.onEnded = function() {
    sound.disconnect();
  };
}

this.init = function(_game) {
  game = _game;
  self_erth = this.erth;
  self_gameObject = this.gameObject;
  maxHp = this.getAttribute("maxHealth");
  health = maxHp;
  isDead = false;
  kills = 0;
  deaths = 0;
  respawnTimer = 0;
  respawning = false;

  this.erth.store.set("kz_health", health);
  this.erth.store.set("kz_maxHealth", maxHp);
  this.erth.store.set("kz_dead", false);
  this.erth.store.set("kz_kills", 0);
  this.erth.store.set("kz_deaths", 0);
  this.erth.store.set("kz_respawnTimer", 0);

  collectSpawnPoints();
  initAudio.call(this);
};

function collectSpawnPoints() {
  spawnPoints = [];
  for (let i = 0; i < SPAWN_POINT_COUNT; i++) {
    let sp = game.scene.getObjectByName("SpawnPoint_" + i);
    if (sp) {
      spawnPoints.push(sp);
    }
  }
  if (spawnPoints.length === 0) {
    let fallback = game.scene.getObjectByName("SpawnPoint");
    if (fallback) spawnPoints.push(fallback);
  }
}

let self_erth = null;
let self_gameObject = null;

function initAudio() {
  let cam = game.camera;
  if (!cam) return;

  listener = cam.getObjectByProperty("type", "AudioListener");
  if (!listener) {
    listener = new THREE.AudioListener();
    cam.add(listener);
  }

  audioLoader = new THREE.AudioLoader();

  let hurtAsset = this.getAttribute("hurtSound");
  if (hurtAsset) {
    self_erth.asset.audio.getUrl(hurtAsset).then(function(url) {
      audioLoader.load(url, function(buffer) {
        hurtBuffer = buffer;
      });
    });
  }

  let deathAsset = this.getAttribute("deathSound");
  if (deathAsset) {
    self_erth.asset.audio.getUrl(deathAsset).then(function(url) {
      audioLoader.load(url, function(buffer) {
        deathBuffer = buffer;
      });
    });
  }
}

function takeDamage(amount) {
  if (isDead || amount <= 0) return;

  health -= amount;
  if (health < 0) health = 0;

  self_erth.store.set("kz_health", health);

  if (health <= 0) {
    onDeath.call(this);
  } else {
    playOneShot(hurtBuffer);
  }
}

function onDeath() {
  isDead = true;
  deaths++;
  respawning = true;
  respawnTimer = this.getAttribute("respawnDelay");

  self_erth.store.set("kz_dead", true);
  self_erth.store.set("kz_deaths", deaths);
  self_erth.store.set("kz_respawnTimer", respawnTimer);

  playOneShot(deathBuffer);
}

function respawn() {
  if (spawnPoints.length === 0) {
    collectSpawnPoints();
  }

  if (spawnPoints.length > 0) {
    let idx = Math.floor(Math.random() * spawnPoints.length);
    let sp = spawnPoints[idx];
    let pos = sp.position;

    let player = self_gameObject._internal.three;
    player.position.set(pos.x, pos.y, pos.z);

    let body = null;
    if (player.userData && player.userData.gameObject) {
      body = player.userData.gameObject.physics
        ? player.userData.gameObject.physics.getBody()
        : null;
    }
    if (body) {
      body.setPosition(pos.x, pos.y, pos.z);
      body.setLinearVelocity(0, 0, 0);
      body.setAngularVelocity(0, 0, 0);
    }
  }

  health = maxHp;
  isDead = false;
  respawning = false;
  respawnTimer = 0;

  self_erth.store.set("kz_health", health);
  self_erth.store.set("kz_dead", false);
  self_erth.store.set("kz_respawnTimer", 0);

  if (game && game.behaviorManager) {
    game.behaviorManager.sendEventToObjectBehaviors(
      self_gameObject._internal.three, "kz_respawn", {}
    );
  }
}

this.onEvent = function(msg, data) {
  if (msg === "kz_damage" && data) {
    takeDamage.call(this, data.amount || 0);
  }
  if (msg === "kz_kill") {
    kills++;
    self_erth.store.set("kz_kills", kills);
  }
};

this.update = function(deltaTime) {
  if (respawning) {
    respawnTimer -= deltaTime;
    if (respawnTimer <= 0) {
      respawnTimer = 0;
      respawn();
    }
    self_erth.store.set("kz_respawnTimer", Math.max(0, respawnTimer));
  }

  self_erth.store.set("kz_health", health);
  self_erth.store.set("kz_maxHealth", maxHp);
};

this.onReset = function() {
  health = maxHp;
  isDead = false;
  kills = 0;
  deaths = 0;
  respawnTimer = 0;
  respawning = false;

  self_erth.store.set("kz_health", health);
  self_erth.store.set("kz_maxHealth", maxHp);
  self_erth.store.set("kz_dead", false);
  self_erth.store.set("kz_kills", 0);
  self_erth.store.set("kz_deaths", 0);
  self_erth.store.set("kz_respawnTimer", 0);
};

this.dispose = function() {
  if (hurtAudio) {
    hurtAudio.disconnect();
    hurtAudio = null;
  }
  if (deathAudio) {
    deathAudio.disconnect();
    deathAudio = null;
  }
  hurtBuffer = null;
  deathBuffer = null;
  audioLoader = null;
  spawnPoints = [];
  listener = null;
  self_erth = null;
  self_gameObject = null;
  game = null;
};
