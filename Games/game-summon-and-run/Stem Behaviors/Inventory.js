let player;

//const inventory = new Map();
const inventory = [];
this.init = function (_game) {
  player = _game.player;
  player.userData.inventory = {
    itemCount: 0,
    maxCount: 4,
  }
}

this.onStart = function () {
  console.error("Inventory .", this.id);
  subscribeEventListeners();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.ROUND_START, onRoundStart);
  EventBus.instance.subscribe(EVENTS.COLLECTED, onCollected);
  player.addEventListener(EVENTS.TAKE_DAMAGE, onTakeDamage);
}

function onRoundStart() {
  player.userData.inventory.itemCount = 0;
}

function onCollected() {
  addCount(1);
}

function onTakeDamage() {
  if (player.userData.inventory.itemCount <= 0) return;
  addCount(-1);
}

function addCount(valueToAdd) {
  player.userData.inventory.itemCount += valueToAdd;
  EventBus.instance.send(EVENTS.UPDATE_ORB);
}