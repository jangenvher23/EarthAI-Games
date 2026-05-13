let game;
let erth;
let multiplayerState;

const endScreen = {
  root: undefined,
  main: undefined,
  mainText: undefined,
  buttonContainer: undefined,
  retryGameBtn: undefined,
  returnToLobbyBtn: undefined,
  readyBtn: undefined,
  readyBtnText: undefined,
  statusText: undefined,
}

let background = undefined;
let playerCount = 0;
let isReady = false;
this.init = function (_game) {
  console.error("End Screen .", this.id);
  game = _game;
  multiplayerState = _game.multiplayerState;

  background = this.attributes.background;
}

this.update = function (deltaTime) {
  if (!endScreen.root) return;
  UIKitPointerEvents.update(deltaTime);
}

this.onStart = function () {
  erth = this.erth;

  subscribeEventListeners();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.LOSE_GAME, onLoseGame);
  EventBus.instance.subscribe(EVENTS.WIN_GAME, onWinGame);
  EventBus.instance.subscribe(EVENTS.START_GAME, onStartGame);

  EventBus.instance.subscribe(MP_EVENTS.END_SCREEN.SWITCH_SCREEN, onEndScreenSwitchScreen);
  EventBus.instance.subscribe(MP_EVENTS.END_SCREEN.READY, onEndScreenReady);
  EventBus.instance.subscribe(MP_EVENTS.END_SCREEN.INIT_SYNC, onEndScreenInitSync);
  EventBus.instance.subscribe(MP_EVENTS.END_SCREEN.CONFIRM_INIT_SYNC, onEndScreenConfirmInitSync);
}

function onStartGame() {
  removeEndScreen();
}

function onWinGame() {
  isReady = false;
  displayEndScreen(true);
}

function onLoseGame() {
  isReady = false;
  displayEndScreen(false);
}

function displayEndScreen(isVictory) {
  playerCount = erth.store.get('playerCount');
  resetPosition();
  buildUI(isVictory);
}

function resetPosition() {
  game.player.position.set(0, 1, 1.5);
  game.physics.setPlayerPosition(game.player.uuid, game.player.position);
}

function buildUI(isVictory) {
  if (endScreen.main) return;

  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  endScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(endScreen.root);
  UIKitPointerEvents.registerRoot(endScreen.root);

  let endText, endTextColor;
  if (isVictory) {
    endText = 'VICTORY';
    endTextColor = 0x43f143;
  } else {
    endText = 'DEFEAT';
    endTextColor = 0xf33d3d;
  }

  endScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 0x011701,
    backgroundOpacity: 1,
    gap: 16,
    height: '100%',
    width: '100%',
  });
  endScreen.root.add(endScreen.main);

  endScreen.mainText = new UIKit.Text({
    text: endText,
    fontSize: 128,
    fontWeight: 'bold',
    color: endTextColor, // #f33d3d #43f143
    textAlign: 'center',
    width: '100%',
    positionTop: '40%',
  });

  endScreen.main.add(endScreen.mainText);

  endScreen.statusText = new UIKit.Text({
    positionType: 'absolute',
    text: '',
    fontSize: 16,
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '50%',
    positionTop: '65%',
  });

  endScreen.main.add(endScreen.statusText);

  endScreen.buttonContainer = new UIKit.Container({
    positionType: 'absolute',
    flexDirection: 'column',
    gap: 16,
    width: '15%',
    height: '50%',
    positionTop: '70%',
    zIndex: 10,
  });


  //endScreen.retryGameBtn = addButton('Retry', endScreen.buttonContainer, onClickRetry);
  const readyBtnData = addButton(`Ready (0/${playerCount})`, endScreen.buttonContainer, onClickReady);
  endScreen.readyBtn = readyBtnData.button;
  endScreen.readyBtnText = readyBtnData.text;

  endScreen.returnToLobbyBtn = addButton('Return To Lobby', endScreen.buttonContainer, onClickReturnToLobby).button;
  endScreen.main.add(endScreen.buttonContainer);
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

  const _text = new UIKit.Text({
    text: name,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: 0x101010,
    width: '100%',
  });

  _button.add(_text);

  _button.addEventListener('pointerenter', () => {
    _button.setProperties({ backgroundColor: 0x2f3342, borderColor: 0x697185 });
  });

  _button.addEventListener('pointerleave', () => {
    _button.setProperties({ backgroundColor: 0xffffff, borderColor: 0xc1cae0 });
  });

  mainContainer.add(_button);
  return { button: _button, text: _text };
}

// function onClickRetry() {
//   broadcastGameState(EVENTS.START_GAME);
//   removeEndScreen();//onRetry();
// }

function onClickReady() {
  if (playerCount === 1) {
    retryGame();
    return;
  }

  isReady = !isReady;

  const allIsReady = toggleReadyPlayers();
  if (allIsReady) {
    requestSyncConfirmation();
    return;
  }

  const data = { isReady, time: Date.now() };
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: `END_SCREEN.READY`, data });
}

function onClickReturnToLobby() {
  broadcastGameState(EVENTS.ENTER_LOBBY);

  removeEndScreen();
}

function retryGame() {
  broadcastGameState(EVENTS.START_GAME);
}

function broadcastGameState(eventName) {
  const data = { state: eventName, time: Date.now() };
  EventBus.instance.send(EVENTS.BROADCAST_GAME_EVENT, { eventName, mpKey: `END_SCREEN.${eventName}`, data });
}

function requestSyncConfirmation() {
  if (!multiplayerState.isHost()) return;
  endScreen.statusText.setProperties({ text: 'Syncing with other players...' });
  multiplayerState.setPlayerData(MP_EVENTS.END_SCREEN.INIT_SYNC, `${Date.now()}`);
}

function removeEndScreen() {
  if (endScreen && endScreen.root) {
    UIKitPointerEvents.unregisterRoot(endScreen.root);
    if (endScreen.root.parent) {
      endScreen.root.parent.remove(endScreen.root);
    }
    endScreen.root.dispose();
    endScreen.root = null;
    endScreen.main = null;
  }
  UIKitPointerEvents.deinitialize();
}

function onEndScreenSwitchScreen(event, data) {
  if (multiplayerState.isHost()) return;
  const { currentPlayer, key } = data;
  const switchData = getData(currentPlayer.data.get(key));
  if (!switchData) {
    console.error(`[${key}] No data found.:`, switchData);
    return;
  }
  broadcastGameState(switchData.state);
  removeEndScreen();
}

function onEndScreenReady(event, data) {
  const allIsReady = toggleReadyPlayers();
  if (allIsReady) requestSyncConfirmation();
}

function onEndScreenInitSync(event, data) {
  if (multiplayerState.isHost()) return;
  multiplayerState.setPlayerData(MP_EVENTS.END_SCREEN.CONFIRM_INIT_SYNC, `${Date.now()}`);
  endScreen.statusText.setProperties({ text: 'Syncing with other players...' });
}

function onEndScreenConfirmInitSync(event, data) {
  if (!multiplayerState.isHost()) return;
  retryGame();
}

function toggleReadyPlayers() {
  const key = 'END_SCREEN.READY';
  const players = multiplayerState.getPlayers();

  let readyCount = isReady ? 1 : 0;
  players.forEach(p => {
    const _isReady = getData(p.data.get(key))?.isReady;
    //const _username = p.data.get('playerName');

    if (_isReady) readyCount++;
    updateReadyDisplay(readyCount);
  });

  if (!multiplayerState.isHost()) return false;
  if (playerCount > readyCount) return false;
  return true;
}

function updateReadyDisplay(readyCount) {
  endScreen.readyBtnText.setProperties({ text: `Ready (${readyCount}/${playerCount})` });
}

function getData(value) {
  if (!value) return undefined;
  return JSON.parse(value) ?? undefined;
}

this.dispose = function () {
  removeEndScreen();
}

this.onStop = function () {
  removeEndScreen();
}