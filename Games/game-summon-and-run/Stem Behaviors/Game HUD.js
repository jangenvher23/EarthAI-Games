const fpsHTML = `
  <section class="crosshair">
    <svg width="50" height="50" viewBox="0 0 100 100">
      <line x1="50" y1="45" x2="50" y2="20" stroke="white" stroke-width="3" />
      <line x1="50" y1="55" x2="50" y2="80" stroke="white" stroke-width="3" />
      <line x1="45" y1="50" x2="20" y2="50" stroke="white" stroke-width="3" />
      <line x1="55" y1="50" x2="80" y2="50" stroke="white" stroke-width="3" />
    </svg>
  </section>
`;

const fpsStyle =
  `
.fps-hud {
  height: 100%;
  width: 100%;

  .crosshair {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%,-50%);
  }
}

`;

let game;
let multiplayerState;

let uiRoot = undefined;

const timerHud = {
  panel: undefined,
  timer: undefined,
}

const notif = {
  main: undefined,
  text: undefined,
}

const fpsHud = {
  main: undefined,
};

const timers = {
  preparation: 60,
  round: 300,
};

const healthHud = {
  panel: undefined,
  lives: [],
};

const quest = {
  main: undefined,
  text: [],
}

const icons = {
  health: undefined,
  orb: undefined,
};

const orbInventoryHud = {
  panel: undefined,
  icon: undefined,
  text: undefined,
};

const questsList = {
  summonStage: [
    '- Go to the altar to summon a monster'
  ],
  roundStage: [
    '- Find and Gather Orbs',
    '- While holding an orb, bait the monster to attack you',
  ]
}

const QUEST_STAGE = {
  SUMMON: 'summonStage',
  ROUND_START: 'roundStage',
}

let timerUpdateInterval = undefined;
let isPaused = true;
let currentTimer = 60;
let onTimerEnd = () => { };
let lifeCount = 3;

this.init = function (_game) {
  game = _game;
  multiplayerState = _game.multiplayerState;

  const attr = this.attributes;
  timers.preparation = attr.timers.preparation ?? 30;
  timers.round = attr.timers.round ?? 300;
  icons.health = attr.icons.health;
  icons.orb = attr.icons.orb;
}

this.onStart = function () {
  console.error("TIMER HUD .", this.id);
  subscribeEventListeners();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(MP_EVENTS.GAME_HUD.SWITCH_SCREEN, onGameHudSwitchScreen);

  EventBus.instance.subscribe(EVENTS.START_GAME, onGameStart);
  EventBus.instance.subscribe(EVENTS.ROUND_START, onRoundStart);
  EventBus.instance.subscribe(EVENTS.TAKE_DAMAGE, onPlayerTakeDamage);
  EventBus.instance.subscribe(EVENTS.UPDATE_ORB, onOrbCountUpdate);

  EventBus.instance.subscribe(EVENTS.WIN_GAME, onEndGame);
  EventBus.instance.subscribe(EVENTS.LOSE_GAME, onEndGame);

  EventBus.instance.subscribe(EVENTS.ADDED_SUMMON_TO_SCENE, onSpawnSummon);
}

function initUi() {
  if (uiRoot) {
    uiRoot.setProperties({ opacity: 1 });
    return;
  }

  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  uiRoot = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    padding: 20,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
    renderOrder: 1,
  });
  game.uiCamera.add(uiRoot);
  UIKitPointerEvents.registerRoot(uiRoot);
}

function buildUI() {
  if (!uiRoot || typeof UIKit === 'undefined') return;
  drawTimer();
  drawNotif();
  drawCrosshair();
  drawHealth();
  drawQuest();
  drawOrbInventory();
}

function drawTimer() {
  if (timerHud.panel) return;
  timerHud.panel = new UIKit.Container({
    flexDirection: 'row',
    positionTop: 20,
    padding: 20,
    gap: 16,
    width: '100%',
    depthTest: false,
  });

  timerHud.panel.renderOrder = 100;
  uiRoot.add(timerHud.panel);

  timerHud.timer = new UIKit.Text({
    text: '00:00',
    fontSize: 32,
    fontWeight: 'bold',
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '100%',
    depthTest: false,
  });

  timerHud.timer.renderOrder = 101;
  timerHud.panel.add(timerHud.timer);
}

function drawNotif() {
  if (notif.main) {
    notif.text.setProperties({ text: '' });
    return;
  }
  notif.main = new UIKit.Container({
    flexDirection: 'column',
    positionTop: 30,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    depthTest: false,
  });

  notif.text = new UIKit.Text({
    text: '',
    fontSize: 36,
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '100%',
    depthTest: false,
  });

  notif.main.add(notif.text);
  uiRoot.add(notif.main);
}

function drawCrosshair() {
  if (fpsHud.main) {
    fpsHud.main.style.visibility = 'visible';
    return;
  }

  const element = document.createElement('div');
  element.id = "ui-fps-hud";
  element.classList.add("fps-hud");
  element.innerHTML = fpsHTML;

  fpsHud.main = element;

  const hudViewContainer = document.querySelector(`#hud-view-container`);

  const hudWrapper = document.createElement("div");
  hudWrapper.id = "fps-hud-wrapper";
  hudWrapper.style.position = "fixed";
  hudWrapper.style.top = "0";
  hudWrapper.style.left = "0";
  hudWrapper.style.width = `100%`;
  hudWrapper.style.height = `100%`;
  hudWrapper.style.transformOrigin = "top left";
  hudWrapper.style.letterSpacing = "1.5px";

  hudViewContainer.appendChild(hudWrapper);
  hudWrapper.appendChild(element);

  if (document.getElementById("fps-hud-style")) return;
  const style = document.createElement("style");
  style.id = "fps-hud-style";
  style.textContent = fpsStyle;
  document.head.appendChild(style);
}

function drawHealth() {
  if (healthHud.panel) {
    lifeCount = 3;
    for (let i = 0; i < healthHud.lives.length; i++) {
      const life = healthHud.lives[i];
      life.setProperties({ visibility: 'visible', opacity: 1 });
    }
    return;
  }
  healthHud.panel = new UIKit.Container({
    positionType: 'absolute',
    flexDirection: 'row',
    positionTop: 20,
    positionLeft: 10,
    gap: 16,
    width: '100%',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
  });

  for (let i = 0; i < 3; i++) {
    const life = new UIKit.Image({
      src: icons.health,
      width: 64,
      height: 64,
      objectFit: 'cover',
      positionLeft: 10 * i,
      borderRadius: 6,
      opacity: 1,
      depthTest: false,
    });

    healthHud.panel.add(life);
    healthHud.lives.push(life);
  }

  uiRoot.add(healthHud.panel);
}

function drawQuest() {
  if (quest.main) {
    quest.main.setProperties({ visibility: 'hidden', opacity: 0 });
    return;
  }
  quest.main = new UIKit.Container({
    positionType: 'absolute',
    flexDirection: 'column',
    positionTop: '20%',
    positionLeft: 20,
    width: '50%',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    depthTest: false,
  });

  const questHeader = new UIKit.Text({
    text: 'Quests:',
    fontSize: 28,
    color: 0xFFFFFF,
    textAlign: 'left',
    width: '100%',
    depthTest: false,
  });

  quest.main.add(questHeader);
  uiRoot.add(quest.main);
}

function onPlayerTakeDamage(event, data) {
  lifeCount--;
  for (let i = 0; i < healthHud.lives.length; i++) {
    const life = healthHud.lives[i];
    if (lifeCount > i) {
      life.setProperties({ visibility: 'visible', opacity: 1 });
    } else {
      life.setProperties({ visibility: 'hidden', opacity: 0 });
    }
  }
}

function drawOrbInventory() {
  if (orbInventoryHud.panel) {
    orbInventoryHud.text.setProperties({ text: 'x00' });
    orbInventoryHud.icon.setProperties({ visibility: 'visible', opacity: 1 });
    return;
  }

  orbInventoryHud.panel = new UIKit.Container({
    positionType: 'absolute',
    flexDirection: 'row',
    positionBottom: 20,
    positionLeft: 10,
    gap: 16,
    width: 128,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
  });

  orbInventoryHud.icon = new UIKit.Image({
    src: icons.orb,
    width: 64,
    height: 64,
    objectFit: 'cover',
    positionLeft: 10,
    borderRadius: 6,
    opacity: 1,
    depthTest: false,
  });

  orbInventoryHud.text = new UIKit.Text({
    text: 'x00',
    fontSize: 24,
    fontWeight: 'bold',
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '100%',
    depthTest: false,
  });

  orbInventoryHud.panel.add(orbInventoryHud.icon);
  orbInventoryHud.panel.add(orbInventoryHud.text);
  uiRoot.add(orbInventoryHud.panel);
}

function onOrbCountUpdate(event, data) {
  updateOrbCount();
}

function updateOrbCount() {
  const orbCount = game.player.userData.inventory.itemCount;
  const orbCountText = `${orbCount}`.padStart('2', 0);
  orbInventoryHud.text.setProperties({ text: `x${orbCountText}` });
}

function timerUpdate() {
  requestAnimationFrame(() => {
    currentTimer--;
    if (currentTimer === -1) {
      onTimerEnd();
      return;
    }

    timerHud.timer.setProperties({ text: getTime(currentTimer) });
  });
}

this.update = function (deltaTime) {
  if (isPaused) return;
  UIKitPointerEvents.update(deltaTime);
}

function onGameStart(event, data) {
  initUi();
  buildUI();

  isPaused = false;

  currentTimer = timers.preparation;
  onTimerEnd = () => {
    broadcastGameState(EVENTS.ROUND_START);
    console.error("ROUND START!");
  };

  if (timerUpdateInterval) clearInterval(timerUpdateInterval);
  timerUpdateInterval = setInterval(timerUpdate, 1000);
  changeQuestText(QUEST_STAGE.SUMMON);
}

function onRoundStart(event, data) {
  currentTimer = timers.round;
  onTimerEnd = () => {
    //EventBus.instance.send(EVENTS.ROUND_START);
    if (timerUpdateInterval) clearInterval(timerUpdateInterval);
    //timerUpdateInterval = setInterval(timerUpdate, 1000);
    broadcastGameState(EVENTS.LOSE_GAME);
    console.error("ROUND END!");
  };

  // if (timerUpdateInterval) clearInterval(timerUpdateInterval);
  // timerUpdateInterval = setInterval(timerUpdate, 1000);
  changeQuestText(QUEST_STAGE.ROUND_START);
  quest.main.setProperties({ visibility: 'visible', opacity: 1 });
}

function onEndGame(event, data) {
  fpsHud.main.style.visibility = 'hidden';
  uiRoot.setProperties({ opacity: 0 });
  quest.main.setProperties({ visibility: 'hidden', opacity: 0 });
  orbInventoryHud.icon.setProperties({ visibility: 'hidden', opacity: 0 });
  clearTimeout(notifTimeout);
}

let notifTimeout;
function onSpawnSummon(event, data) {
  let text;
  if (data.isDefaultMonster) {
    text = 'A monster has arrived in the house';
  } else {
    text = 'The monster fled...It seems like a more terrifying monster has arrived';
  }
  notif.text.setProperties({ text });
  clearTimeout(notifTimeout);
  notifTimeout = setTimeout(() => {
    notif.text.setProperties({ text: '' });
  }, 5000);
}

function changeQuestText(stage) {
  const list = questsList[stage];
  if (!list) return;

  if (quest.text.length > list.length) {
    for (let i = 0; i < quest.text.length; i++) {
      quest.text[i].setProperties({ text: list[i] ?? '' });
    }
  } else {
    for (let i = 0; i < list.length; i++) {
      if (quest.text[i]) {
        quest.text[i].setProperties({ text: list[i] ?? '' });
      } else {
        quest.text.push(new UIKit.Text({
          text: list[i],
          fontSize: 24,
          color: 0xFFFFFF,
          textAlign: 'left',
          width: '100%',
          paddingLeft: 20,
          depthTest: false,
        }));

        quest.main.add(quest.text[i]);
      }
    }
  }
}

function getTime(timer) {
  const minute = Math.floor(timer / 60);
  const seconds = timer % 60;

  return toTimeFormat(minute, seconds);
}

function toTimeFormat(minute, seconds) {
  const minStr = `${minute}`.padStart('2', 0);
  const secStr = `${seconds}`.padStart('2', 0);

  return minStr + ":" + secStr;
}

function broadcastGameState(eventName) {
  const data = { state: eventName, time: Date.now() };
  EventBus.instance.send(EVENTS.BROADCAST_GAME_EVENT, { eventName, mpKey: `GAME_HUD.${eventName}`, data });
}

function onGameHudSwitchScreen(event, data) {
  if (multiplayerState.isHost()) return;
  const { currentPlayer, key } = data;
  const value = currentPlayer.data.get(key);
  const _data = JSON.parse(value) ?? undefined;
  if (!_data) return;

  if (key === `GAME_HUD.${EVENTS.LOSE_GAME}` && timerUpdateInterval) clearInterval(timerUpdateInterval);
  broadcastGameState(_data.state);
}