let game;
let uiRoot = undefined;
const hud = {
  panel: undefined,
  toolsContainer: undefined,
  zoneContainer: undefined,
  buildingsContainer: undefined,
}
this.init = function (_game) {
  game = _game;
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  uiRoot = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    padding: 20,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(uiRoot);
  UIKitPointerEvents.registerRoot(uiRoot);
}

this.onStart = function () {
  console.error("TOOLS HUD .", this.id);

  EventBus.instance.subscribe('game:start', onGameStart);
}

let isPaused = true;
function onGameStart(event, data) {
  isPaused = false;

  buildUI();
}

let hudIsVisible = true;
this.update = function (deltaTime) {
  // if (game.cameraEvents.isPanning && hudIsVisible) {
  //   console.error("IS PANNING");
  //   hud.panel.setProperties({ visibility: 'hidden' });
  //   hudIsVisible = false;
  //   return;
  // } else if (!game.cameraEvents.isPanning && !hudIsVisible) {
  //   hud.panel.setProperties({ visibility: 'visible' });
  //   hudIsVisible = true;
  // }

  UIKitPointerEvents.update(deltaTime);
}

function buildUI() {
  if (!uiRoot || typeof UIKit === 'undefined') return;

  hud.panel = new UIKit.Container({
    flexDirection: 'column',
    positionTop: 5,
    positionLeft: 5,
    backgroundColor: 0x1A1A1A,
    backgroundOpacity: 0.9,
    borderRadius: 12,
    padding: 20,
    gap: 16,
    width: 250,
    borderWidth: 2,
    borderColor: 0x333333,
  });
  uiRoot.add(hud.panel);

  hud.panel.addEventListener('pointerenter', () => {
    game.cameraEvents.onHud = true;
  });

  hud.panel.addEventListener('pointerleave', () => {
    game.cameraEvents.onHud = false;
  });

  hud.panel.add(new UIKit.Text({
    text: 'ISO CITY',
    fontSize: 16,
    fontWeight: 'bold',
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '100%',
  }));

  hud.panel.add(new UIKit.Container({ width: '100%', height: 2, backgroundColor: 0x333333 }));

  hud.toolsContainer = new UIKit.Container({ flexDirection: 'column', gap: 4, width: '100%' });
  hud.panel.add(hud.toolsContainer);
  hud.toolsContainer.add(new UIKit.Text({ text: 'Tools', fontSize: 14, color: 0x888888 }));
  const selectButton = addTileTypeButton('SELECT', hud.toolsContainer, () => { selectTileType('select') });
  const bulldoze = addTileTypeButton('BULLDOZE', hud.toolsContainer, () => { selectTileType('bulldoze') });
  const roadButton = addTileTypeButton('ROAD', hud.toolsContainer, () => { selectTileType('road') });

  // hud.zoneContainer = new UIKit.Container({ flexDirection: 'column', gap: 4, width: '100%' });
  // hud.panel.add(hud.zoneContainer);
  // hud.zoneContainer.add(new UIKit.Text({ text: 'Zone', fontSize: 14, color: 0x888888 }));

  hud.buildingsContainer = new UIKit.Container({ flexDirection: 'column', gap: 4, width: '100%' });
  hud.panel.add(hud.buildingsContainer);
  hud.buildingsContainer.add(new UIKit.Text({ text: 'Buildings', fontSize: 14, color: 0x888888 }));
  const houseButton = addTileTypeButton('HOUSE', hud.buildingsContainer, () => { selectTileType('house') });
  const officeButton = addTileTypeButton('OFFICE', hud.buildingsContainer, () => { selectTileType('office') });
  const parkButton = addTileTypeButton('PARK', hud.buildingsContainer, () => { selectTileType('park') });
  const utilityButton = addTileTypeButton('UTILITY', hud.buildingsContainer, () => { selectTileType('utility') });

  hud.panel.add(new UIKit.Container({ width: '100%', height: 2, backgroundColor: 0x333333 }));
}

function addTileTypeButton(name, mainContainer, onClick = () => { }) {
  const tileTypeButton = new UIKit.Container({
    backgroundColor: 0x212121,
    backgroundOpacity: 1,
    padding: 8,
    cursor: 'pointer',
    pointerEvents: 'all',
    onClick: onClick,
  });

  tileTypeButton.add(new UIKit.Text({
    text: name,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
    color: 0xFFFFFF,
    width: '100%',
  }));

  tileTypeButton.addEventListener('pointerenter', () => {
    tileTypeButton.setProperties({ backgroundColor: 0x808080 });
  });

  tileTypeButton.addEventListener('pointerleave', () => {
    tileTypeButton.setProperties({ backgroundColor: 0x212121 });
  });

  mainContainer.add(tileTypeButton);
  return tileTypeButton;
}

function selectTileType(type) {
  //console.error("SELECT: ", type);
  EventBus.instance.send('change:indicator', { indicator: type });
}
