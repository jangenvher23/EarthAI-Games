let game;
let scene;
let player;
let multiplayerState;

let object;
let behaviorId;
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  player = _game.player;
  multiplayerState = _game.multiplayerState;
}

const mp = {
  onAdded: undefined,
  onRemoved: undefined,
  onDataChanged: undefined,
}

const playerMap = new Map();
this.onStart = function () {
  console.error("Multiplayer Damage Sync");
  object = this.target;
  behaviorId = this.id;
  subscribeEventListeners();
}

this.onStateUpdate = function (key, value) {
  if (multiplayerState.isHost()) return;
  if (key !== `MP_DATA_SYNC.${EVENTS.TAKE_DAMAGE}`) return;

  updatePlayerDamageTaken(value);
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.START_GAME, onGameStart);
  EventBus.instance.subscribe(EVENTS.ADDED_SUMMON_TO_SCENE, onSummonAdded);
  EventBus.instance.subscribe(MP_EVENTS.MP_DATA_SYNC.TAKE_DAMAGE, onMpDataSyncTakeDamage);
  EventBus.instance.subscribe(MP_EVENTS.MP_DATA_SYNC.ENEMY_DAMAGE, onMpDataSyncEnemyDamage);
  EventBus.instance.subscribe(MP_EVENTS.MP_DATA_SYNC.ENEMY_DEAD, onMpDataSyncEnemyDead);
  EventBus.instance.subscribe(MP_EVENTS.MP_DATA_SYNC.INVULNERABLE_OFF, onMpDataSyncInvulnerableOff);
  if (multiplayerState) {
    mp.onAdded = multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
    mp.onRemoved = multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
    //mp.onDataChanged = multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
  }
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(EVENTS.START_GAME, onGameStart);
  EventBus.instance.unsubscribe(EVENTS.ADDED_SUMMON_TO_SCENE, onSummonAdded);

  EventBus.instance.unsubscribe(MP_EVENTS.MP_DATA_SYNC.TAKE_DAMAGE, onMpDataSyncTakeDamage);
  EventBus.instance.unsubscribe(MP_EVENTS.MP_DATA_SYNC.ENEMY_DAMAGE, onMpDataSyncEnemyDamage);
  EventBus.instance.unsubscribe(MP_EVENTS.MP_DATA_SYNC.ENEMY_DEAD, onMpDataSyncEnemyDead);
  EventBus.instance.unsubscribe(MP_EVENTS.MP_DATA_SYNC.INVULNERABLE_OFF, onMpDataSyncInvulnerableOff);

  if (multiplayerState) {
    multiplayerState.removeOnPlayerAddedListener(mp.onAdded);
    multiplayerState.removeOnPlayerRemovedListener(mp.onRemoved);
    //multiplayerState.removeOnPlayerDataChangedListener(mp.onDataChanged);
  }
}

function onGameStart(event, data) {
  setupExistingPlayers();
}

function onPlayerAdded(_player) {
  subscribePlayer(_player);
}

function onPlayerRemoved(_player) {
  unsubscribePlayer(_player);
}

function onSummonAdded(event, data) {
  const { summon } = data;
  attackerObj = summon;
}

function setupExistingPlayers() {
  if (!multiplayerState) return;

  const players = multiplayerState.getPlayers();

  players.forEach(p => {
    subscribePlayer(p);
  });
}

function subscribePlayer(_player) {
  const playerObj = scene.getObjectByProperty('uuid', _player.uuid);
  if (!playerObj) {
    console.error(`[Multiplayer Damage Sync] ${_player.uuid} object is not found.`);
    return;
  }
  playerObj.addEventListener(EVENTS.TAKE_DAMAGE, onTakeDamage);
  playerMap.set(_player.uuid, playerObj);
}

function unsubscribePlayer(_player) {
  const playerObj = playerMap.get(_player.uuid);
  if (!playerObj) {
    console.error(`[Multiplayer Damage Sync] ${_player.uuid} object is not found.`, scene.children);
    return;
  }
  playerObj.removeEventListener(EVENTS.TAKE_DAMAGE, onTakeDamage);
  playerMap.delete(_player.uuid);
}

const playerInCooldown = new Set();
function onTakeDamage(data) {
  try {
    const { attacker, target } = data;
    if (playerInCooldown.has(target.uuid)) return;
    const _data = { attacker, playerUuid: target.uuid, time: Date.now() };
    console.error(`Player ${target.name} takes a damage`);
    playerInCooldown.add(target.uuid);
    EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: `MP_DATA_SYNC.${EVENTS.TAKE_DAMAGE}`, data: _data });
  } catch (e) {
    console.error("[Multiplayer Damage Sync]", e);
  }
}

function onMpDataSyncTakeDamage(event, data) {
  const { currentPlayer, key } = data;
  const value = currentPlayer.data.get(key);
  updatePlayerDamageTaken(value);
}

function onMpDataSyncEnemyDamage(event, data) {
  if (!attackerObj || !attackerObj.userData.behaviors) return;
  const { currentPlayer, key } = data;
  const value = currentPlayer.data.get(key);
  const _data = JSON.parse(value);
  const playerObj = playerMap.get(_data.attackerUuid);
  attackerObj.dispatchEvent({ type: EVENTS.ENEMY_DAMAGE, attacker: playerObj, damage: 34 });
  attackerObj.dispatchEvent({ type: 'enemy:pause', toggle: true });

  setTimeout(() => {
    attackerObj.dispatchEvent({ type: 'enemy:pause', toggle: false });
  }, 5000);
}

function onMpDataSyncEnemyDead(event, data) {
  if (attackerObj && attackerObj.userData.behaviors) return;
  EventBus.instance.send(EVENTS.WIN_GAME);
}

let attackerObj;
function updatePlayerDamageTaken(value) {
  const data = JSON.parse(value) ?? undefined;
  if (data?.playerUuid !== player.uuid) return;

  const attackerUuid = data.attacker.object.uuid;
  if (attackerObj?.uuid !== attackerUuid) {
    attackerObj = scene.getObjectByProperty('uuid', attackerUuid);
  }

  player.dispatchEvent({ type: EVENTS.TAKE_DAMAGE, attacker: attackerObj });
}

function onMpDataSyncInvulnerableOff(event, data) {
  if (!attackerObj || !attackerObj.userData.behaviors) return;
   const { currentPlayer, key } = data;
   if (!playerInCooldown.has(currentPlayer.uuid)) return;
   playerInCooldown.delete(currentPlayer.uuid);
}