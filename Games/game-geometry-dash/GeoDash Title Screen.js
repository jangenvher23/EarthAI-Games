let game;
const self = this;

const EVENT = {
  START_GAME: "game_state:start_game",
  LOADING_DONE: "game_state:loading_done",
};

const titleScreen = {
  root: undefined,
  main: undefined,
  loading: undefined,
  btnContainer: undefined,
}

let background = undefined;
let playButtonImg = undefined;
let loadingInterval = undefined;
this.init = async function (_game) {
  game = _game;
  background = await getImage(this.attributes.background);
  playButtonImg = await getImage(this.attributes.playButtonImg);
  EventBus.instance.subscribe(EVENT.LOADING_DONE, onLoadingDoneEvent);
  initUi();
  buildUi();
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

this.dispose = function () {
  detachUi();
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
}

function buildUi() {
  if (!titleScreen.root || typeof UIKit === 'undefined') return;
  const isLandscape = window.innerWidth > window.innerHeight;
  const scale = isLandscape ? window.innerWidth / 1920 : window.innerWidth / 767;

  titleScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    height: '100%',
    width: '100%',
    backgroundColor: '#000000',
  });

  titleScreen.background = new UIKit.Image({
    src: background,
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

  titleScreen.loading = new UIKit.Text({
    positionType: "absolute",
    positionBottom: "25%",
    text: "LOADING",
    fontWeight: "bold",
    color: "#FFFFFF",
    fontSize: 48 * scale,
    renderOrder: 3,
  });

  titleScreen.btnContainer = new UIKit.Container({
    positionType: "absolute",
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    height: '10%',
    width: '10%',
    positionBottom: "25%",
    pointerEvents: 'auto',
    renderOrder: 3,
    visibility: "hidden",
  });

  titleScreen.root.add(titleScreen.main);
  titleScreen.main.add(titleScreen.background);
  titleScreen.main.add(titleScreen.loading);
  titleScreen.main.add(titleScreen.btnContainer);
  titleScreen.start = addImageButton(playButtonImg, titleScreen.btnContainer, scale, onStartClick);

  let i = 0;
  if (loadingInterval) clearInterval(loadingInterval);
  loadingInterval = setInterval(() => {
    const loadingText = 'LOADING' + '.'.repeat(i++ % 4);
    titleScreen.loading.setProperties({ text: loadingText });
  }, 400);
}

function onLoadingDoneEvent(event, data) {
  clearInterval(loadingInterval);
  titleScreen.loading.setProperties({ visibility: "hidden" });
  titleScreen.btnContainer.setProperties({ visibility: "visible" });
}

function onStartClick(event) {
  EventBus.instance.send(EVENT.START_GAME);
  detachUi();
}

function addImageButton(text, mainContainer, scale, onClick = () => { }) {
  const _button = new UIKit.Container({
    cursor: 'pointer',
    pointerEvents: 'auto',
    width: '100%',
    height: '100%',
    onClick: onClick,
    renderOrder: 3,
  });

  const _text = new UIKit.Image({
    src: playButtonImg,
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    positionTop: "50%",
    positionLeft: "50%",
    objectFit: 'cover',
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

async function getImage(data) {
  const derivatives = await self.erth.asset.getAssetDerivatives(data);
  const imageData = derivatives.find(d => d.type === 'image');
  const image = imageData.dataUrl;
  return image;
}