let game;
let erth;
let background;

const EVENT = {
  START_GAME: "game_state:start_game",
  TOGGLE_FPS_HUD: "hud:toggle",
  PLAYER_DEATH: 'game:end_game',
};

const resultScreen = {
  root: undefined,
  main: undefined,
  start: undefined,
};

this.init = async function (_game) {
  game = _game;
  erth = this.erth;

  // const bg = this.attributes.background;
  // background = await getImage(bg);
};

async function getImage(data) {
  const derivatives = await erth.asset.getAssetDerivatives(data);
  const imageData = derivatives.find(d => d.type === 'image');
  const image = imageData.dataUrl;
  return image;
}

this.onStart = function () {
  console.error("Result Screen");
  subscribeEventListeners();
};

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENT.PLAYER_DEATH, onLose);
}

function onLose() {
  EventBus.instance.send(EVENT.TOGGLE_FPS_HUD, { toggle: false });
  initUi();
  buildUi('lose');

  requestAnimationFrame(() => {
    document.exitPointerLock();
  });
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

function initUi() {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  resultScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
    renderOrder: 1,
    '*': {
      depthTest: false,
      depthWrite: false,
      renderOrder: 1,
    },
  });
  game.uiCamera.add(resultScreen.root);
  UIKitPointerEvents.registerRoot(resultScreen.root);
}

function buildUi(state) {
  if (!resultScreen.root || typeof UIKit === 'undefined') return;
  const isLandscape = window.innerWidth > window.innerHeight;
  const scale = window.innerWidth / 1920;

  resultScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    height: '100%',
    width: '100%',
    backgroundColor: '#232323',
  });
  resultScreen.root.add(resultScreen.main);

  // const backgroundImg = new UIKit.Image({
  //   positionType: "absolute",
  //   src: background,
  //   width: '100%',
  //   height: '100%',
  //   transformTranslateX: "-50%",
  //   transformTranslateY: "-50%",
  //   positionTop: "50%",
  //   positionLeft: "50%",
  //   objectFit: 'cover',
  //   opacity: 1,
  //   zIndex: 1,
  // });

  let _text = 'YOU LOST';
  let _color = "#e62f2f";
  switch (state) {
    case 'win':
      _text: 'YOU WIN';
      _color = "#f7e5ab";
      break;
    case 'lose':
    default:
      _text: 'YOU LOST';
      _color = "#e62f2f";
      break;
  }
  // resultScreen.main.add(backgroundImg);
  const header = new UIKit.Text({
    text: _text,
    textAlign: 'center',
    fontSize: 128 * scale,
    fontWeight: 'bold',
    color: _color,
    width: '100%',
    renderOrder: 3,
  });

  resultScreen.main.add(header);

  const btnContainer = new UIKit.Container({
    positionType: "absolute",
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    height: '10%',
    width: '30%',
    positionBottom: isLandscape ? "25%" : "35%",
    pointerEvents: 'auto',
  });

  resultScreen.main.add(btnContainer);
  resultScreen.start = addButton("RETRY", btnContainer, scale, onStartClick);
}

function onStartClick(event) {
  EventBus.instance.send(EVENT.START_GAME);
  EventBus.instance.send(EVENT.TOGGLE_FPS_HUD, { toggle: true });
  game.physics.setOrigin(game.player.uuid, new THREE.Vector3());
  
  detachUi();
}

this.onRemove = function () {
  detachUi();
}

this.dispose = function () {
  detachUi();
}

function addButton(text, mainContainer, scale, onClick = () => { }) {
  const _button = new UIKit.Container({
    backgroundColor: "hsl(216, 29%, 17%)",
    padding: 8,
    cursor: 'pointer',
    pointerEvents: 'auto',
    width: '100%',
    height: '100%',
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#BAB3B1',
    onClick: onClick,
    renderOrder: 2,
  });

  const _text = new UIKit.Text({
    text: text,
    textAlign: 'center',
    fontSize: 64 * scale,
    fontWeight: 'bold',
    color: "#ebebe0",
    width: '100%',
    renderOrder: 3,
  });

  _button.add(_text);

  _button.addEventListener('pointerenter', () => {
    _button.setProperties({ transformScaleX: 1.1, transformScaleY: 1.1 });
    _text.setProperties({ color: "#dce6b4", transformScaleX: 1.1, transformScaleY: 1.1 });
  });

  _button.addEventListener('pointerleave', () => {
    _button.setProperties({ transformScaleX: 1, transformScaleY: 1 });
    _text.setProperties({ color: "#ebebe0", transformScaleX: 1, transformScaleY: 1 });
  });

  mainContainer.add(_button);
  return _button;
}

function detachUi() {
  const root = resultScreen.root;
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    root.dispose();
    resultScreen.root = null;

    resultScreen.main.dispose();
    resultScreen.start.dispose();

    resultScreen.main = null;
    resultScreen.start = null;
  }

  UIKitPointerEvents.deinitialize();
}