let game;
let scene;

const levels = [];
let currentLevel = 0;

const eventInfo = {
  onLevelDoneEventName: "onLevelDone",
  onLevelSwitchSendEventNames: new Map(),
  onFinishSendEventName: 'onGameFinish',
}

let hasFinished = false;

this.init = function (_game) {
  game = _game;
  scene = _game.scene;

  currentLevel = 0;
  hasFinished = false;

  const attributes = this.attributes;
  eventInfo.onLevelDoneEventName = attributes.onLevelDoneEventName;

  const levelInfo = attributes.levelInfo;
  for (let i = 0; i < levelInfo.length; i++) {
    const info = levelInfo[i];
    const level = game.scene.getObjectByProperty("uuid", info.level);
    levels.push(level);

    const eventName = [...info.onLevelSwitchSendEventNames];
    eventInfo.onLevelSwitchSendEventNames.set(`Level_${i + 1}`, eventName);
  }
}

this.onStart = function () {
  initLevels();
  setupEventListeners();
}

function initLevels() {
  for (let i = 1; i < levels.length; i++) {
    toggleLevel(levels[i], false);
  }
}

function setupEventListeners() {
  EventBus.instance.subscribe(eventInfo.onLevelDoneEventName, onLevelDone);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(eventInfo.onLevelDoneEventName, onLevelDone);
}

async function onLevelDone(event, data) {
  if (currentLevel + 1 < levels.length) {
    toggleLevel(levels[currentLevel], false);
    currentLevel++;
    EventBus.instance.send("onRespawn");
    toggleLevel(levels[currentLevel], true);

    sendLevelSwitchEvents(currentLevel);
    return;
  }

  EventBus.instance.send(eventInfo.onFinishSendEventName);
}

async function toggleLevel(level, toggle) {
  // if (toggle) {
  //   await game.addObject(level);
  // } else {
  //   game.removeObject(level);
  // }
  level.traverse(o => {
    const pos = o.position.clone();
    if (toggle) {
      pos.set(pos.x, pos.y + 1000, pos.z);
    } else {
      pos.set(pos.x, pos.y - 1000, pos.z);
    }

    o.visible = toggle;
    o.position.copy(pos);
    game.physics.setOrigin(o.uuid, pos);
    o.updateMatrixWorld(true, false);
  })

}

function sendLevelSwitchEvents(level) {
  const levelEventNames = eventInfo.onLevelSwitchSendEventNames.get(`Level_${level + 1}`);
  if (!levelEventNames || levelEventNames.size <= 0) return;

  for (const eventName of levelEventNames) {
    if (!eventName || eventName === '') continue;
    EventBus.instance.send(eventName);
  }
}

this.update = function (deltaTime) { }

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}