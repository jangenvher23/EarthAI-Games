let game;
let physics;
let inputManager;
let multiplayerState;

let object;
let isPlayer = false;
const DAMAGE_EVENTS = {
  ON_TAKE_DAMAGE: 'target:damaged',
}

this.init = function (_game) {
  game = _game;
  physics = _game.physics;
  inputManager = _game.inputManager;
  multiplayerState = _game.multiplayerState;

  DAMAGE_EVENTS.ON_TAKE_DAMAGE = this.attributes.events.takeDamage ?? 'target:damaged';
  isPlayer = this.attributes.isPlayer;
}

this.onStart = function () {
  console.error("On Take Damage .", this.id);
  if (isPlayer) {
    object = game.multiplayerState ? game.player : this.target;
  } else {
    object = this.target;
  }

  subscribeEventListeners();
}

this.update = function (deltaTime) {
  updatePushback(deltaTime);
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

function subscribeEventListeners() {
  object.addEventListener(DAMAGE_EVENTS.ON_TAKE_DAMAGE, onTakeDamage);
}

function removeEventListeners() {
  object.removeEventListener(DAMAGE_EVENTS.ON_TAKE_DAMAGE, onTakeDamage);
}

const force = new THREE.Vector3(0, 0, 5);
const direction = new THREE.Vector3();
const speed = new THREE.Vector3();
let isInvulnerablePhase = false;
function onTakeDamage(data) {
  if (isPushBack) return;
  const { attacker } = data;

  if (!isPlayer) {
    pushBack(attacker);
    return;
  }

  if (game.player.userData.inventory.itemCount <= 0) {
    if (isInvulnerablePhase) return;
    damagePlayer(attacker);
  } else {
    reflectDamage(attacker);
  }
}

function damagePlayer(attacker) {
  object.userData.stats.health -= 34;
  EventBus.instance.send(DAMAGE_EVENTS.ON_TAKE_DAMAGE);

  if (object.userData.stats.health <= 0) {
    object.dispatchEvent({ type: EVENTS.PLAYER_DEATH });
  } 
  // else {
  //   pushBack(attacker);
  // }

  isInvulnerablePhase = true;
  setTimeout(() => {
    isInvulnerablePhase = false;
    EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: `MP_DATA_SYNC.INVULNERABLE_OFF`, data: { playerUuid: game.player.uuid, time: Date.now() }});
  }, 5000);
}

function reflectDamage(attacker) {
  if (!attacker.userData.behaviors) {
    // Sync to MP
    const data = { attackerUuid: game.player.uuid, time: Date.now() };
    EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: `MP_DATA_SYNC.${EVENTS.ENEMY_DAMAGE}`, data });
    return;
  }
  attacker.dispatchEvent({ type: EVENTS.ENEMY_DAMAGE, attacker: game.player, damage: 34 });
  attacker.dispatchEvent({ type: 'enemy:pause', toggle: true });

  setTimeout(() => {
    attacker.dispatchEvent({ type: 'enemy:pause', toggle: false });
  }, 5000);
}

let isPushBack = false;
let pushElasped = 0;
function pushBack(attacker) {
  direction.set(0, 0, 0);
  direction.subVectors(object.position, attacker.position);
  direction.normalize();
  direction.multiplyScalar(0.5);
  direction.y = 1;
  speed.set(0, 0, 0);

  //console.error('ATTACKED BY:', attacker);
  isPushBack = true;
  if (object.uuid === game.player.uuid) physics.setPlayerSpeedAdjustment(object.uuid, speed);
}

function updatePushback(deltaTime) {
  if (!isPushBack) return;
  pushElasped += deltaTime;
  physics.setLinearVelocity(object.uuid, direction);
  //console.error("Direction:", direction);
  if (pushElasped < 0.1) return;
  isPushBack = false;
  direction.set(0, 0, 0);
  pushElasped = 0;
}