let game;
const self = this;

const titleScreen = {
  root: undefined,
  main: undefined,
  loading: undefined,
  btnContainer: undefined,
}

let background = undefined;
const registeredEvents = [];

this.init = async function (_game) {
  game = _game;
  background = await getImage(this.attributes.background);

  registeredEvents.push(EventBus.instance.subscribe("login.finished", onLoginSuccessEvent));
  initUi();
  buildUi();
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

this.dispose = function () {
  detachUi();
  this.removeEventListener();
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

  titleScreen.btnContainer = new UIKit.Container({
    positionType: "absolute",
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    height: '10%',
    width: '50%',
    positionBottom: "25%",
    pointerEvents: 'auto',
    renderOrder: 3,
  });

  titleScreen.root.add(titleScreen.main);
  titleScreen.main.add(titleScreen.background);
  titleScreen.main.add(titleScreen.btnContainer);
  titleScreen.start = addButton("Enter the Arena", titleScreen.btnContainer, scale, onStartClick);
  titleScreen.start.setProperties({ visibility: "hidden" });
}

function onLoginSuccessEvent(event, data) {
  titleScreen.start.setProperties({ visibility: "visible" });
}

function onStartClick(event) {
  EventBus.instance.send("wai_exitTitleScreen");
  detachUi();
}

function addButton(text, mainContainer, scale, onClick = () => { }) {
  const _button = new UIKit.Container({
    cursor: 'pointer',
    pointerEvents: 'auto',
    width: '100%',
    height: '50%',
    onClick: onClick,
    renderOrder: 3,
    backgroundColor: "rgba(0, 0, 0, 0.80)"
  });

  const _text = new UIKit.Text({
    text: text,
    color: "#f4d448",
    textAlign: "center",
    fontSize: 32,
    width: '100%',
    height: '100%',
    renderOrder: 4,
  });

  _button.add(_text);

  _button.addEventListener('pointerenter', () => {
    _button.setProperties({ transformScaleX: 1.1, transformScaleY: 1.1 });
    _text.setProperties({ color: "#ffdc17", transformScaleX: 1.1, transformScaleY: 1.1 });
  });

  _button.addEventListener('pointerleave', () => {
    _button.setProperties({ transformScaleX: 1, transformScaleY: 1 });
    _text.setProperties({ color: "#f4d448", transformScaleX: 1, transformScaleY: 1 });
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

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}

async function getImage(data) {
  const derivatives = await self.erth.asset.getAssetDerivatives(data);
  const imageData = derivatives.find(d => d.type === 'image');
  const image = imageData.dataUrl;
  return image;
}