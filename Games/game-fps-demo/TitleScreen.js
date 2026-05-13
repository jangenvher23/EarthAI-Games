let game;
let erth;
let background;

const EVENT = {
  START_GAME: "game_state:start_game",
  TOGGLE_FPS_HUD: "hud:toggle",
};

const titleScreen = {
  root: undefined,
  main: undefined,
  start: undefined,
  background: undefined,
};

this.init = async function (_game) {
  game = _game;
  erth = this.erth;

  initUi();
  buildUi();

  const bg = this.attributes.background;
  background = await getImage(bg);

  titleScreen.background.setProperties({ src: background });
};

async function getImage(data) {
  const derivatives = await erth.asset.getAssetDerivatives(data);
  const imageData = derivatives.find(d => d.type === 'image');
  const image = imageData.dataUrl;
  return image;
}

this.onStart = function () {
  console.error("Title Screen");
};

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

function initUi() {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  titleScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
    '*': {
      depthTest: false,
    },
    renderOrder: 1,
    '*': { renderOrder: 1 },
  });
  game.uiCamera.add(titleScreen.root);
  UIKitPointerEvents.registerRoot(titleScreen.root);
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
    backgroundColor: '#000000',
  });
  titleScreen.root.add(titleScreen.main);

  const backgroundImg = new UIKit.Image({
    positionType: "absolute",
    width: '100%',
    height: '100%',
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    positionTop: "50%",
    positionLeft: "50%",
    objectFit: 'cover',
    opacity: 1,
    zIndex: 1,
    renderOrder: 2,
  });

  titleScreen.main.add(backgroundImg);

  const btnContainer = new UIKit.Container({
    positionType: "absolute",
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    height: '10%',
    width: '30%',
    positionBottom: isLandscape ? "25%" : "35%",
    pointerEvents: 'auto',
    renderOrder: 3,
  });

  titleScreen.main.add(btnContainer);
  titleScreen.start = addButton("START GAME", btnContainer, scale, onStartClick);
  titleScreen.background = backgroundImg;
}

function onStartClick(event) {
  EventBus.instance.send(EVENT.START_GAME);
  EventBus.instance.send(EVENT.TOGGLE_FPS_HUD, { toggle: true });
  detachUi();

  toggleMobileUi(false);
}

function addButton(text, mainContainer, scale, onClick = () => { }) {
  const _button = new UIKit.Container({
    backgroundColor: "hsl(216, 29%, 17%)",
    cursor: 'pointer',
    pointerEvents: 'auto',
    width: '100%',
    height: '100%',
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#BAB3B1',
    onClick: onClick,
    renderOrder: 3,
  });

  const _text = new UIKit.Text({
    text: text,
    textAlign: 'center',
    fontSize: 64 * scale,
    fontWeight: 'bold',
    color: "#f4f348",
    width: '100%',
    height: '100%',
    renderOrder: 4,
  });

  _button.add(_text);

  _button.addEventListener('pointerenter', () => {
    _button.setProperties({ transformScaleX: 1.1, transformScaleY: 1.1 });
    _text.setProperties({ color: "#e4ffa4", transformScaleX: 1.1, transformScaleY: 1.1 });
  });

  _button.addEventListener('pointerleave', () => {
    _button.setProperties({ transformScaleX: 1, transformScaleY: 1 });
    _text.setProperties({ color: "#f4f348", transformScaleX: 1, transformScaleY: 1 });
  });

  mainContainer.add(_button);
  return _button;
}

function toggleMobileUi(toggle) {
  for (const [key, value] of Object.entries(mobileControlsUi)) {
    if (!value) continue;
    value.style.display = toggle ? "flex" : "none";
  }
}

function detachUi() {
  const root = titleScreen.root;
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    root.dispose();
    titleScreen.root = null;
  }

  UIKitPointerEvents.deinitialize();
}