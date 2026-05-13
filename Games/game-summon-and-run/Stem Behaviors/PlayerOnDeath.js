/***
 * MULTIPLAYER GUIDE:
 * 
 * baseObject: template player. will be used in onStateUpdate for proper syncing 
 * 
 * HOST:
 *  - Receives player state
 *    -- event: state:alive
 *    -- isAlive: boolean
 *  - Send Game Lose state
 *    -- event: game:lose
 * 
 * CLIENT:
 *  - Send player state
 *    -- event: state:alive
 *    -- isAlive: boolean
 *  - Receives Game Lose state
 *    -- event: game:lose
 * 
 ***/
let game;
let physics;
let inputManager;
let multiplayerState;

let object;
let baseObject;
let behaviorId;

let isPlayer = false;
let isAlive = true;
this.init = function (_game) {
  game = _game;
  physics = _game.physics;
  inputManager = _game.inputManager;
  multiplayerState = _game.multiplayerState;
}

this.onStart = function () {
  console.error("Player On Death");
  object = game.multiplayerState ? game.player : this.target;
  baseObject = this.target;

  behaviorId = this.id;
  subscribeEventListeners();
}

this.update = function (deltaTime) {
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

this.onStateUpdated = function (key, value) {
  if (multiplayerState.isHost()) return;
  if (key === 'game:lose') {
    EventBus.instance.send(EVENTS.LOSE_GAME);
  }
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.START_GAME, onStartGame);
  object.addEventListener(EVENTS.PLAYER_DEATH, onDeath);

  EventBus.instance.subscribe(MP_EVENTS.PLAYER_STATE_ALIVE, onPlayerState);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(EVENTS.START_GAME, onStartGame);
  object.removeEventListener(EVENTS.PLAYER_DEATH, onDeath);
}

function onStartGame(event, data) {
  isAlive = true;
  updateHost();
}

function onPlayerState(event, data) {
  //if (_key !== 'state:alive') return;
  if (!multiplayerState.isHost()) return;
  if (!checkAllPlayersAreDead() || isAlive) {
    return;
  }

  sendLoseState();
}

function onDeath(data) {
  isAlive = false;
  resetPosition();
  if (!multiplayerState) {
    EventBus.instance.send(EVENTS.LOSE_GAME);
    return;
  }

  if (!multiplayerState.isHost()) {
    updateHost();
    return;
  }

  if (!checkAllPlayersAreDead()) return;

  sendLoseState();
}

function updateHost() {
  if (!multiplayerState) return;
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: 'state:alive', data: { isAlive } });
}

function checkAllPlayersAreDead() {
  const players = multiplayerState.getPlayers();

  let isAliveCount = 0;
  players.forEach(p => {
    const value = p.data.get("state:alive");
    if (value) {
      const { isAlive } = JSON.parse(value);

      if (isAlive) {
        isAliveCount++;
      }
    }
  });

  return isAliveCount <= 0;
}

function resetPosition() {
  game.player.position.set(0, 1, 1.5);
  game.physics.setPlayerPosition(game.player.uuid, game.player.position);
}

function sendLoseState() {
  EventBus.instance.send(EVENTS.LOSE_GAME);
  const data = { isAlive }
  const payload = JSON.stringify(data);
  multiplayerState.setBehaviorData(baseObject, behaviorId, "game:lose", payload);
}