let game;
let physics;
let inputManager;

let object;
const EVENTS = {
  START_GAME: "game_state:start_game",
  ON_TAKE_DAMAGE: 'target:damaged',
  PLAYER_DEATH: 'game:end_game',
};

this.init = function (_game) {
  game = _game;
  physics = _game.physics;
  inputManager = _game.inputManager;
};

this.onStart = function () {
  console.error("On Player Hit");
  object = this.target;

  subscribeEventListeners();
};

this.update = function (deltaTime) {
};

this.onStop = function () {
  removeEventListeners();
};

this.dispose = function () {
  removeEventListeners();
};

function onStartGame(event, data) {
  if (object.userData.stats) {
    object.userData.stats.health = 100;
  } else {
    object.userData.stats = {
      health: 100
    };
  }
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.START_GAME, onStartGame);
  object.addEventListener(EVENTS.ON_TAKE_DAMAGE, onTakeDamage);
}

function removeEventListeners() {
  object.removeEventListener(EVENTS.ON_TAKE_DAMAGE, onTakeDamage);
}

let isInvulnerablePhase = false;
function onTakeDamage(data) {
  if (isInvulnerablePhase) return;
  damagePlayer(data.attacker, data.damage ?? 1);
  game.camera.applyRecoil(0, 2.5, 50, 5);
}

function damagePlayer(attacker, damage) {
  object.userData.stats.health -= damage ?? 1;
  EventBus.instance.send(EVENTS.ON_TAKE_DAMAGE, { health: object.userData.stats.health });

  if (object.userData.stats.health <= 0) {
    EventBus.instance.send(EVENTS.PLAYER_DEATH);
  }

  isInvulnerablePhase = true;
  setTimeout(() => {
    isInvulnerablePhase = false;
  }, 100);
}