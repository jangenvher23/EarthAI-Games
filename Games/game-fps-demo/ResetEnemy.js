const EVENT = {
  START_GAME: "game_state:start_game",
  END_GAME: "game:end_game",
};

let game;
let object;
this.init = function (_game) {
  game = _game;
}

this.onStart = function () {
  object = this.target;
  subscribeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

this.onStop = function () {
  removeEventListeners();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENT.START_GAME, onStartGame);  
  EventBus.instance.subscribe(EVENT.END_GAME, onEndGame);
}

function removeEventListeners() {
  // EventBus.instance.unsubscribe(EVENT.START_GAME, onStartGame);  
  // EventBus.instance.unsubscribe(EVENT.END_GAME, onEndGame);
}

function onStartGame() {

}

function onEndGame() {
  game.removeObject(object);
}