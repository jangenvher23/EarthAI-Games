window.EVENTS = {
  ENTER_LOBBY: 'lobby:enter',

  START_GAME: 'game:startGame',
  ROUND_START: 'round:start',
  WIN_GAME: 'game:win',
  LOSE_GAME: 'game:lose',

  ADDED_SUMMON_TO_SCENE: 'summon:addToScene',
  REMOVED_SUMMON_FROM_SCENE: 'summon:removeFromScene',

  TAKE_DAMAGE: 'target:damaged',
  ENEMY_DAMAGE: 'enemy:onTakeDamage',

  PLAYER_DEATH: 'target:killed',
  ENEMY_DEATH: 'enemy:onDeath',

  COLLECTED: 'object:collected',
  SPAWN_ORB: 'orb:spawn',
  UPDATE_ORB: 'orb:update',

  ADD_TO_TARGET: 'collect:addToTarget',

  MONSTER_POOL: 'monster:pool',
  
  ENEMY_RESET: 'enemy:reset',

  BROADCAST_DATA: 'broadcast_data',
  BROADCAST_GAME_EVENT: 'broadcast_game_event',
}

window.MP_EVENTS = {
  PLAYER_STATE_ALIVE: 'PLAYER.STATE_ALIVE',

  END_SCREEN: {
    SWITCH_SCREEN: 'END_SCREEN.SWITCH_SCREEN',
    READY: 'END_SCREEN.READY',
    INIT_SYNC: 'END_SCREEN.START_GAME.INIT_SYNC.TO_CLIENT',
    CONFIRM_INIT_SYNC: 'END_SCREEN.START_GAME.INIT_SYNC.CONFIRM',
  },

  GAME_HUD: {
    SWITCH_SCREEN: 'GAME_HUD.SWITCH_SCREEN',
  },

  LOBBY_SCREEN: {
    PLAYER_NAME_UPDATE: 'LOBBY_SCREEN.PLAYER_NAME_UPDATE',
    START_GAME: 'LOBBY_SCREEN.START_GAME',
  },

  MP_DATA_SYNC: {
    TAKE_DAMAGE: 'MP_DATA_SYNC.TAKE_DAMAGE',
    ENEMY_DAMAGE: 'MP_DATA_SYNC.ENEMY_DAMAGE',
    ENEMY_DEAD: 'MP_DATA_SYNC.ENEMY_DEAD',
    INVULNERABLE_OFF: 'MP_DATA_SYNC.INVEULNERABLE_OFF',
  },

  ORB_SPAWN: {
    COLLECTED: 'ORB_SPAWN.COLLECTED',
    SPAWN: 'ORB_SPAWN.SPAWN',
  },

  SUMMON_SPAWN: {
    SUMMON_GEN_CREEP: 'SUMMON_SPAWN.SUMMON_GEN_CREEP',
    SPAWN_MONSTER: 'SUMMON_SPAWN.SPAWN_MONSTER',
  }
}

let multiplayerState;

this.init = function (game) {
  multiplayerState = game.multiplayerState;
}

let mpPlayerDataChanged;
this.onStart = function () {
  console.error("EVENTS");
  EventBus.instance.subscribe(EVENTS.BROADCAST_DATA, onBroadcastData);
  EventBus.instance.subscribe(EVENTS.BROADCAST_GAME_EVENT, onBroadcastGameEvent);

  mpPlayerDataChanged = multiplayerState?.addOnPlayerDataChangedListener(onPlayerDataChanged);
}

function onBroadcastData(event, data) {
  broadcastData(data.mpKey, data.data);
}

function onBroadcastGameEvent(event, data) {
  broadcastGameEvent(data.eventName, data.mpKey, data.data);
}

function broadcastGameEvent(eventName, mpKey, data = {}) {
  EventBus.instance.send(eventName);

  if (!multiplayerState || !multiplayerState.isHost()) return;
  broadcastData(mpKey, data);
}

function broadcastData(mpKey, data = {}) {
  const payload = JSON.stringify(data);
  multiplayerState.setPlayerData(mpKey, payload);
}

let dataChangedCalled = 0;
function onPlayerDataChanged(_player, _key) {
  dataChangedCalled++;
  const type = multiplayerState.isHost() ? 'HOST' : 'CLIENT';
  console.error(`[${type}] Data Changed called`, dataChangedCalled, 'times:', _key);
  switch (_key) {
    case 'state:alive':
      EventBus.instance.send(MP_EVENTS.PLAYER_STATE_ALIVE);
      break;

    case `END_SCREEN.${EVENTS.START_GAME}`:
    case `END_SCREEN.${EVENTS.ENTER_LOBBY}`:
      EventBus.instance.send(MP_EVENTS.END_SCREEN.SWITCH_SCREEN, { currentPlayer: _player, key: _key });
      break;
    case 'END_SCREEN.READY':
      EventBus.instance.send(MP_EVENTS.END_SCREEN.READY);
      break;
    case `END_SCREEN.START_GAME.INIT_SYNC.TO_CLIENT`:
      EventBus.instance.send(MP_EVENTS.END_SCREEN.INIT_SYNC);
      break;
    case `END_SCREEN.START_GAME.INIT_SYNC.CONFIRM`:
      EventBus.instance.send(MP_EVENTS.END_SCREEN.CONFIRM_INIT_SYNC);
      break;

    case `GAME_HUD.${EVENTS.ROUND_START}`:
    case `GAME_HUD.${EVENTS.LOSE_GAME}`:
      EventBus.instance.send(MP_EVENTS.GAME_HUD.SWITCH_SCREEN, { currentPlayer: _player, key: _key });
      break;

    case 'LOBBY_SCREEN.PLAYER_NAME_UPDATE':
      EventBus.instance.send(MP_EVENTS.LOBBY_SCREEN.PLAYER_NAME_UPDATE);
      break;
    case 'LOBBY_SCREEN.START_GAME':
      EventBus.instance.send(MP_EVENTS.LOBBY_SCREEN.START_GAME);
      break;

    case `MP_DATA_SYNC.${EVENTS.TAKE_DAMAGE}`:
      EventBus.instance.send(MP_EVENTS.MP_DATA_SYNC.TAKE_DAMAGE, { currentPlayer: _player, key: _key });
      break;
    case `MP_DATA_SYNC.${EVENTS.ENEMY_DAMAGE}`:
      EventBus.instance.send(MP_EVENTS.MP_DATA_SYNC.ENEMY_DAMAGE, { currentPlayer: _player, key: _key });
      break;
    case 'MP_DATA_SYNC.INVULNERABLE_OFF':
      EventBus.instance.send(MP_EVENTS.MP_DATA_SYNC.INVULNERABLE_OFF, { currentPlayer: _player, key: _key });
      break;
    case 'ENEMY_ON_DEATH.ENEMY_DEAD':
      EventBus.instance.send(MP_EVENTS.MP_DATA_SYNC.ENEMY_DEAD); // Is sent to MP_DATA_SYNC since not client's enemy doesn't have a script to receive events
      break;

    case 'ORB_SPAWN.COLLECTED':
      EventBus.instance.send(MP_EVENTS.ORB_SPAWN.COLLECTED, { currentPlayer: _player, key: _key });
      break;
    case 'ORB_SPAWN.SPAWN':
      EventBus.instance.send(MP_EVENTS.ORB_SPAWN.SPAWN, { currentPlayer: _player, key: _key });
      break;

    case `SUMMON_GEN_CREEP`:
      EventBus.instance.send(MP_EVENTS.SUMMON_SPAWN.SUMMON_GEN_CREEP, { currentPlayer: _player, key: _key });
      break;
    case `SUMMON_SPAWN.SPAWN_MONSTER`:
      EventBus.instance.send(MP_EVENTS.SUMMON_SPAWN.SPAWN_MONSTER, { currentPlayer: _player, key: _key });
      break;
  }
}