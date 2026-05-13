let game;

const titleScreen = {
  root: undefined,
  main: undefined,
  buttonContainer: undefined,
  playGameBtn: undefined,
}

let background = undefined;
this.init = function (_game) {
  game = _game;
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  background = this.attributes.background;

  titleScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(titleScreen.root);
  UIKitPointerEvents.registerRoot(titleScreen.root);
  buildUI();
}

function buildUI() {
  if (!titleScreen.root || typeof UIKit === 'undefined') return;

  titleScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 0x011701,
    backgroundOpacity: 1,
    gap: 16,
    height: '100%',
    width: '100%',
  });
  titleScreen.root.add(titleScreen.main);

  titleScreen.main.addEventListener('pointerenter', () => {
    game.cameraEvents.onHud = true;
  });

  titleScreen.main.addEventListener('pointerleave', () => {
    game.cameraEvents.onHud = false;
  });

  // titleScreen.main.add(new UIKit.Text({
  //   text: 'ISO CITY',
  //   fontSize: 128,
  //   fontWeight: 'bold',
  //   color: 0xFFFFFF,
  //   textAlign: 'center',
  //   width: '100%',
  //   positionTop: '40%',
  // }));

  titleScreen.buttonContainer = new UIKit.Container({
    positionType: 'absolute',
    flexDirection: 'column',
    gap: 4,
    width: '10%',
    height: '50%',
    positionTop: '70%',
    zIndex: 10,
  });

  titleScreen.playGameBtn = addButton('Play Game', titleScreen.buttonContainer, onPlayGame);

  titleScreen.main.add(titleScreen.buttonContainer);
  const backgroundImg = new UIKit.Image({
    positionType: 'absolute',
    src: background,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    opacity: 1,
    zIndex: 1,
  });

  titleScreen.main.add(backgroundImg);

}

function addButton(name, mainContainer, onClick = () => { }) {
  const _button = new UIKit.Container({
    backgroundColor: 0xffffff,
    backgroundOpacity: 1,
    padding: 8,
    cursor: 'pointer',
    pointerEvents: 'all',
    width: '100%',
    height: '15%',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 0xc1cae0,
    onClick: onClick,
  });

  _button.add(new UIKit.Text({
    text: name,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: 0x101010,
    width: '100%',
  }));

  _button.addEventListener('pointerenter', () => {
    _button.setProperties({ backgroundColor: 0x2f3342, borderColor: 0x697185 });
  });

  _button.addEventListener('pointerleave', () => {
    _button.setProperties({ backgroundColor: 0xffffff, borderColor: 0xc1cae0 });
  });

  mainContainer.add(_button);
  return _button;
}

function onPlayGame() {
  EventBus.instance.send('game:start');

  if (titleScreen && titleScreen.root) {
    removeTitleScreen();
  }
}

function removeTitleScreen() {
  if (titleScreen.root) {
    UIKitPointerEvents.unregisterRoot(titleScreen.root);
    if (titleScreen.root.parent) {
      titleScreen.root.parent.remove(titleScreen.root);
    }
    titleScreen.root.dispose();
    titleScreen.root = null;
  }
  UIKitPointerEvents.deinitialize();
}

this.dispose = function () {
  removeTitleScreen();
}

this.onStop = function () {
  removeTitleScreen();
}