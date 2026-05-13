let game;
let erth;
let target;

let _dir = new THREE.Vector3();
let _playerPos = new THREE.Vector3();

const STATE_PATROL = 0;
const STATE_CHASE = 1;
const STATE_ATTACK = 2;
const STATE_DEAD = 3;

let state = STATE_PATROL;
let currentHP = 80;
let maxHP = 80;
let dmg = 8;
let moveSpeed = 3;
let detRange = 30;
let atkRange = 15;
let atkRate = 1;
let atkTimer = 0;

let patrolTarget = new THREE.Vector3();
let patrolTimer = 0;
const ARENA_MIN = -40;
const ARENA_MAX = 40;

let healthBarBg = null;
let healthBarFill = null;
let healthBarGroup = null;
let healthBarBgGeo = null;
let healthBarFillGeo = null;
let healthBarBgMat = null;
let healthBarFillMat = null;

let deathTimer = 0;
let originalScale = new THREE.Vector3();

let raycaster = new THREE.Raycaster();

function markRuntimeOnly(obj) {
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  obj.traverse(function(child) {
    child.userData = child.userData || {};
    child.userData.isRuntimeOnly = true;
  });
  return obj;
}

function pickPatrolPoint() {
  patrolTarget.set(
    ARENA_MIN + Math.random() * (ARENA_MAX - ARENA_MIN),
    1,
    ARENA_MIN + Math.random() * (ARENA_MAX - ARENA_MIN)
  );
  patrolTimer = 5 + Math.random() * 5;
}

const createHealthBar = () => {
  healthBarGroup = new THREE.Group();
  markRuntimeOnly(healthBarGroup);

  healthBarBgGeo = new THREE.PlaneGeometry(1.2, 0.15);
  healthBarBgMat = new THREE.MeshBasicNodeMaterial({ color: 0x333333, side: THREE.DoubleSide });
  healthBarBg = new THREE.Mesh(healthBarBgGeo, healthBarBgMat);

  healthBarFillGeo = new THREE.PlaneGeometry(1.0, 0.1);
  healthBarFillMat = new THREE.MeshBasicNodeMaterial({ color: 0xff2222, side: THREE.DoubleSide });
  healthBarFill = new THREE.Mesh(healthBarFillGeo, healthBarFillMat);

  healthBarGroup.add(healthBarBg);
  healthBarGroup.add(healthBarFill);
  healthBarGroup.position.set(0, 2.5, 0);

  this.gameObject._internal.three.add(healthBarGroup);
}

function updateHealthBar() {
  if (!healthBarFill) return;
  let ratio = Math.max(0, currentHP / maxHP);
  healthBarFill.scale.x = ratio;
  healthBarFill.position.x = -(1.0 - ratio) * 0.5;

  if (game.camera && healthBarGroup) {
    healthBarGroup.lookAt(game.camera.position);
  }
}

function getPlayerObj() {
  let player = null;
  game.scene.traverse(function(obj) {
    if (obj.userData && (obj.userData.tag === "Player" || obj.userData.kz_isPlayer)) {
      player = obj;
    } else if (!player && obj.name === "Player") {
      player = obj;
    }
  });
  return player;
}

function distToPlayer() {
  let player = getPlayerObj();
  if (!player) return Infinity;
  _playerPos.copy(player.position);
  return target.position.distanceTo(_playerPos);
}

function moveToward(dest, dt) {
  _dir.copy(dest).sub(target.position);
  _dir.y = 0;
  let dist = _dir.length();
  if (dist < 0.3) return true;
  _dir.normalize();
  let step = moveSpeed * dt;
  if (step > dist) step = dist;
  target.position.x += _dir.x * step;
  target.position.z += _dir.z * step;
  target.position.y = Math.max(target.position.y, 0.2);

  let angle = Math.atan2(_dir.x, _dir.z);
  target.rotation.y = angle;
  return false;
}

function doPatrol(dt) {
  patrolTimer -= dt;
  if (patrolTimer <= 0) {
    pickPatrolPoint();
  }
  let arrived = moveToward(patrolTarget, dt);
  if (arrived) {
    pickPatrolPoint();
  }

  let d = distToPlayer();
  if (d < detRange) {
    state = STATE_CHASE;
  }
}

function doChase(dt) {
  let player = getPlayerObj();
  if (!player) {
    state = STATE_PATROL;
    return;
  }
  _playerPos.copy(player.position);
  moveToward(_playerPos, dt);

  let d = distToPlayer();
  if (d > detRange * 1.2) {
    state = STATE_PATROL;
    pickPatrolPoint();
  } else if (d < atkRange) {
    state = STATE_ATTACK;
    atkTimer = 0;
  }
}

function doAttack(dt) {
  let player = getPlayerObj();
  if (!player) {
    state = STATE_PATROL;
    return;
  }

  _dir.copy(player.position).sub(target.position);
  _dir.y = 0;
  if (_dir.lengthSq() > 0.01) {
    let angle = Math.atan2(_dir.x, _dir.z);
    target.rotation.y = angle;
  }

  let d = distToPlayer();
  if (d > atkRange * 1.3) {
    state = STATE_CHASE;
    return;
  }

  atkTimer -= dt;
  if (atkTimer <= 0) {
    atkTimer = atkRate;

    _dir.copy(player.position).sub(target.position).normalize();
    raycaster.set(target.position, _dir);
    raycaster.far = atkRange + 2;

    let hits = raycaster.intersectObject(player, true);
    if (hits.length > 0) {
      game.behaviorManager.sendEventToObjectBehaviors(player, "kz_damage", { amount: dmg });
    }
  }
}

function doDead(dt) {
  deathTimer += dt;
  let t = Math.min(deathTimer / 1.0, 1.0);
  let s = 1.0 - t;
  target.scale.set(
    originalScale.x * s,
    originalScale.y * s,
    originalScale.z * s
  );

  if (t >= 1.0) {
    if (target.parent) {
      target.parent.remove(target);
    }
  }
}

function takeDamage(amount) {
  if (state === STATE_DEAD) return;
  currentHP -= amount;
  updateHealthBar();

  if (currentHP <= 0) {
    currentHP = 0;
    state = STATE_DEAD;
    deathTimer = 0;
    originalScale.copy(target.scale);
    target.userData.kz_dead = true;

    let player = getPlayerObj();
    if (player) {
      game.behaviorManager.sendEventToObjectBehaviors(player, "kz_kill", {});
    }
  } else {
    if (state === STATE_PATROL) {
      state = STATE_CHASE;
    }
  }
}

// --- Editor preview ---
this.onEditorAdded = function(editor) {
  target = this.gameObject._internal.three;
};

this.onEditorDispose = function() {
};

this.init = function(_game) {
  game = _game;
  erth = this.erth;
  target = this.gameObject._internal.three;

  currentHP = this.getAttribute("health");
  maxHP = currentHP;
  dmg = this.getAttribute("damage");
  moveSpeed = this.getAttribute("speed");
  detRange = this.getAttribute("detectionRange");
  atkRange = this.getAttribute("attackRange");
  atkRate = this.getAttribute("attackRate");

  target.userData = target.userData || {};
  target.userData.kz_isEnemy = true;
  target.userData.kz_dead = false;

  state = STATE_PATROL;
  pickPatrolPoint();
  createHealthBar();
  updateHealthBar();
};

this.update = function(deltaTime) {
  if (state === STATE_PATROL) {
    doPatrol(deltaTime);
  } else if (state === STATE_CHASE) {
    doChase(deltaTime);
  } else if (state === STATE_ATTACK) {
    doAttack(deltaTime);
  } else if (state === STATE_DEAD) {
    doDead(deltaTime);
    return;
  }
  updateHealthBar();
};

this.onEvent = function(msg, data) {
  if ((msg === "kz_enemy_damage" || msg === "kz_enemyHit") && data) {
    const amount = data.amount || data.damage || 0;
    if (amount <= 0) return;
    takeDamage(amount);
  }
};

this.onReset = function() {
  target.userData.kz_dead = false;
  currentHP = maxHP;
  state = STATE_PATROL;
  deathTimer = 0;
  target.scale.copy(originalScale.lengthSq() > 0 ? originalScale : new THREE.Vector3(1, 1, 1));
  pickPatrolPoint();
  updateHealthBar();
};

this.dispose = function() {
  if (healthBarFill) {
    healthBarFillGeo.dispose();
    healthBarFillMat.dispose();
  }
  if (healthBarBg) {
    healthBarBgGeo.dispose();
    healthBarBgMat.dispose();
  }
  if (healthBarGroup && healthBarGroup.parent) {
    healthBarGroup.parent.remove(healthBarGroup);
  }
  healthBarBg = null;
  healthBarFill = null;
  healthBarGroup = null;
  healthBarBgGeo = null;
  healthBarFillGeo = null;
  healthBarBgMat = null;
  healthBarFillMat = null;
};
