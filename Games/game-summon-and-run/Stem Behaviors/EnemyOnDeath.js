let game;
let physics;
let inputManager;

let object;
let isPlayer = false;

this.init = function (_game) {
  game = _game;
  physics = _game.physics;
  inputManager = _game.inputManager;
}

this.onStart = function () {
  console.error("ENEMY ON DEATH");
  object = this.target;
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

function subscribeEventListeners() {
  object.addEventListener(EVENTS.ENEMY_DEATH, onDeath);
}

function removeEventListeners() {
  object.removeEventListener(EVENTS.ENEMY_DEATH, onDeath);
}

function onDeath(data) {
  EventBus.instance.send(EVENTS.WIN_GAME);

  // script will only be existent on the one that added the object
  // this means, this SHOULD only be sent once
  const enemyData = { time: Date.now() };
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: 'ENEMY_ON_DEATH.ENEMY_DEAD', data: enemyData });
}
