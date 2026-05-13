let game;
const self = this;

const EVENT = {
  START_GAME: "game_state:start_game",
};

const titleScreen = {
  root: undefined,
  main: undefined,
  title: undefined,
  interactPrompt: undefined,
}

let background = undefined;
this.init = async function (_game) {
  game = _game;

  initUi();
  buildUi();
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
  updateInteractPrompt(deltaTime);
};

this.dispose = function () {
  detachUi();
  removeListeners();
}

function initUi() {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  titleScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(titleScreen.root);
  UIKitPointerEvents.registerRoot(titleScreen.root);

  document.addEventListener("pointerdown", onStartClick);
}

function buildUi() {
  if (!titleScreen.root || typeof UIKit === 'undefined') return;
  const isLandscape = window.innerWidth > window.innerHeight;
  const scale = window.innerWidth / 1920;

  titleScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    height: '100%',
    width: '100%',
  });

  titleScreen.title = new UIKit.Text({
    text: "Railpath Demo",
    fontSize: 128 * scale,
    color: "#d9d9d9",
    fontWeight: 'bold',
    width: "100%",
    textAlign: "center",
  });

  titleScreen.interactPrompt = new UIKit.Text({
    text: "Press Anywhere to Start",
    fontSize: 32 * scale,
    color: "#d9d9d9",
    fontWeight: 400,
    width: "100%",
    textAlign: "center",
    positionType: "absolute",
    positionBottom: "5%",
  });

  titleScreen.main.add(titleScreen.title, titleScreen.interactPrompt);
  titleScreen.root.add(titleScreen.main);
}

let time = 0;
function updateInteractPrompt(dt) {
  time += dt * 2;
  const _opacity = (Math.cos(time) + 1) / 2;
  titleScreen.interactPrompt.setProperties({ opacity: _opacity });
}

function onStartClick(event) {
  EventBus.instance.send(EVENT.START_GAME);
  detachUi();
  removeListeners();
}

function detachUi() {
  const root = titleScreen.root;
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    titleScreen.main = null;
    titleScreen.title = null;
    titleScreen.interactPrompt = null;

    root.dispose();
    titleScreen.root = null;
  }

  UIKitPointerEvents.deinitialize();
}

function removeListeners() {
  document.removeEventListener("pointerdown", onStartClick);
}