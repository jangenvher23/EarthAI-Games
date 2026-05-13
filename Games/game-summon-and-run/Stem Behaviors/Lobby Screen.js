let game;
let multiplayerState;

let object;
let behaviorId;
let erth;

const mp = {
  onAdded: undefined,
  onRemoved: undefined,
  onDataChanged: undefined,
  onHostChange: undefined,
}

const lobbyScreen = {
  root: undefined,
  main: undefined,
  playerListContainer: undefined,
  playerList: [],
  startGameBtn: undefined,
  startGameBtnText: undefined,
}

let playerDisplayName = undefined;
let playerCount = 0;
const cameraPosition = new THREE.Vector3();
this.init = function (_game) {
  game = _game;
  multiplayerState = game.multiplayerState;

  const cameraPosObj = game.scene.getObjectByProperty('uuid', this.attributes.cameraPosition);
  cameraPosition.copy(cameraPosObj.position);
}

this.onStart = function () {
  object = this.target;
  behaviorId = this.id;
  erth = this.erth;

  console.error("Lobby Screen");
  subscribeEventListeners();
}

let elapsed = 0;
const currentRotation = new THREE.Vector3();
const toRotation = new THREE.Vector3(0, 3.13, 0);
this.update = function (deltaTime) {
  if (hasEnteredLobby) {
    elapsed = THREE.MathUtils.clamp(elapsed + deltaTime, 0, 1);
    game.camera.position.lerp(cameraPosition, elapsed);
    currentRotation.lerp(toRotation, elapsed);
    game.camera.rotation.set(0, currentRotation.y, 0);
  }

  if (!lobbyScreen.root) return;
  UIKitPointerEvents.update(deltaTime);
}

this.onStateUpdate = function (key, value) {
  if (multiplayerState.isHost()) return;
  if (key !== EVENTS.START_GAME) return;

  startGame();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.ENTER_LOBBY, onEnterLobby);
  EventBus.instance.subscribe(MP_EVENTS.LOBBY_SCREEN.PLAYER_NAME_UPDATE, onPlayerNameUpdate);
  EventBus.instance.subscribe(MP_EVENTS.LOBBY_SCREEN.START_GAME, onLobbyScreenStartGame);
  EventBus.instance.subscribe(EVENTS.START_GAME, onStartGame);
  if (multiplayerState) {
    //mp.onAdded = multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
    mp.onRemoved = multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
    //mp.onDataChanged = multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
    mp.onHostChange = multiplayerState.addOnHostChangedListener(onHostChange);
  }
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(EVENTS.ENTER_LOBBY, onEnterLobby);
  EventBus.instance.unsubscribe(MP_EVENTS.LOBBY_SCREEN.PLAYER_NAME_UPDATE, onPlayerNameUpdate);
  EventBus.instance.unsubscribe(MP_EVENTS.LOBBY_SCREEN.START_GAME, onLobbyScreenStartGame);
  EventBus.instance.unsubscribe(EVENTS.START_GAME, onStartGame);
  if (multiplayerState) {
    //multiplayerState.removeOnPlayerAddedListener(mp.onAdded);
    multiplayerState.removeOnPlayerRemovedListener(mp.onRemoved);
    //multiplayerState.removeOnPlayerDataChangedListener(mp.onDataChanged);
    multiplayerState.removeOnHostChangedListener(mp.onHostChange);
  }
}

function onStartGame(event, data) {
  elapsed = 0;
  hasEnteredLobby = false;
  game.cameraControl.resume();
  game.inputManager.resume();
  removeLobbyScreen();
}

let hasEnteredLobby = false;
function onEnterLobby(event, data) {
  const rot = game.camera.rotation;
  currentRotation.set(rot.x, rot.y, rot.z);
  hasEnteredLobby = true;
  game.cameraControl.pause();
  game.inputManager.pause();

  if (!multiplayerState) {
    startGame();
    return;
  }

  initUI();

  playerDisplayName ??= data.playerDisplayName;
  const bg = new UIKit.Container({
    positionType: 'absolute',
    backgroundColor: 0x011701,
    opacity: 0.25,
    height: '100%',
    width: '100%',
  });
  lobbyScreen.root.add(bg);

  lobbyScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    height: '100%',
    width: '100%',
  });

  lobbyScreen.root.add(lobbyScreen.main);

  const code = multiplayerState.getInviteCode();
  const roomId = String(code).trim() || '';
  lobbyScreen.main.add(new UIKit.Text({
    text: `ROOM: ${roomId}`,
    fontSize: 72,
    fontWeight: 'bold',
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '100%',
    positionTop: '10%',
  }));

  lobbyScreen.playerListContainer = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    width: '50%',
    positionTop: '15%',
  });

  lobbyScreen.main.add(lobbyScreen.playerListContainer);
  buildPlayerList();

  const btnContainer = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    width: '10%',
    height: 126,
    paddingTop: 40,
    positionTop: '20%',
  });

  lobbyScreen.main.add(btnContainer);

  const { button, text } = addButton('Start Game', btnContainer, startGame);
  if (!multiplayerState.isHost()) {
    button.setProperties({ backgroundColor: 0x2f3342, borderColor: 0x697185, pointerEvents: 'none' });
    text.setProperties({ text: 'Waiting for Host' });
  }
  lobbyScreen.startGameBtn = button;
  lobbyScreen.startGameBtnText = text;

  updatePlayerListNames();
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: MP_EVENTS.LOBBY_SCREEN.PLAYER_NAME_UPDATE, data: playerDisplayName });
}

function initUI() {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  lobbyScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(lobbyScreen.root);
  UIKitPointerEvents.registerRoot(lobbyScreen.root);
}

const playerMap = new Map();

function onPlayerNameUpdate(event, data) {
  updatePlayerListNames();
}

function onLobbyScreenStartGame(event, data) {
  if (multiplayerState.isHost()) return;
  startGame();
}

function onPlayerRemoved() {
  updatePlayerListNames();
}

function onHostChange() {
  if (!lobbyScreen.startGameBtn || !lobbyScreen.startGameBtnText) return;
  if (multiplayerState.isHost()) {
    lobbyScreen.startGameBtn.setProperties({ backgroundColor: 0xffffff, borderColor: 0xc1cae0, pointerEvents: 'all' });
    lobbyScreen.startGameBtnText.setProperties({ text: 'Start Game' });
  } else {
    lobbyScreen.startGameBtn.setProperties({ tbackgroundColor: 0x2f3342, borderColor: 0x697185, pointerEvents: 'none' });
    lobbyScreen.startGameBtnText.setProperties({ text: 'Waiting for Host' });
  }
}

function buildPlayerList() {
  lobbyScreen.playerList.length = 0;

  for (let i = 0; i < 4; i++) {
    const playerEntry = new UIKit.Text({
      text: 'None',
      fontSize: 32,
      fontWeight: 'bold',
      color: 0xFFFFFF,
      textAlign: 'center',
      width: '100%',
      positionTop: 20 + (5 * i),
    });

    lobbyScreen.playerListContainer.add(playerEntry);
    lobbyScreen.playerList.push(playerEntry);
  }
}

function updatePlayerListNames() {
  const players = multiplayerState.getPlayers();

  const playerListNames = [];
  playerListNames.push(playerDisplayName);
  playerCount = 1;

  players.forEach(p => {
    const value = p.data.get(MP_EVENTS.LOBBY_SCREEN.PLAYER_NAME_UPDATE);
    const username = JSON.parse(value);
    playerListNames.push(username);
    playerCount++;
  });

  updatePlayerListUi(playerListNames);
}

function updatePlayerListUi(usernames) {
  for (let i = 0; i < 4; i++) {
    let name = usernames[i];
    let textColor = 0xffffff;
    if (!name) {
      name = 'None';
      textColor = 0x606060;
    }

    lobbyScreen.playerList[i].setProperties({ text: name, color: textColor });
  }
}

function addButton(text, mainContainer, onClick = () => { }) {
  const _button = new UIKit.Container({
    backgroundColor: 0xffffff,
    backgroundOpacity: 1,
    padding: 8,
    cursor: 'pointer',
    pointerEvents: 'all',
    width: '100%',
    height: '90%',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 0xc1cae0,
    onClick: onClick,
  });

  const _text = new UIKit.Text({
    text: text,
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

function startGame() {
  erth.store.set('playerCount', playerCount);
  removeLobbyScreen();

  if (multiplayerState && multiplayerState.isHost()) {
    const data = { state: 'startGame', time: Date.now() };
    EventBus.instance.send(EVENTS.BROADCAST_GAME_EVENT, { eventName: EVENTS.START_GAME, mpKey: MP_EVENTS.LOBBY_SCREEN.START_GAME, data });
    return;
  }

  EventBus.instance.send(EVENTS.START_GAME);
  EventBus.instance.send(EVENTS.ENEMY_RESET);
}

function removeLobbyScreen() {
  if (lobbyScreen.root) {
    UIKitPointerEvents.unregisterRoot(lobbyScreen.root);
    if (lobbyScreen.root.parent) {
      lobbyScreen.root.parent.remove(lobbyScreen.root);
    }
    lobbyScreen.root.dispose();
    lobbyScreen.root = null;
  }
  UIKitPointerEvents.deinitialize();
}