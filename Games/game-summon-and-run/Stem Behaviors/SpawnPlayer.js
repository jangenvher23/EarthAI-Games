let game;
let scene;
let player;
let camera;
let physics;
let multiplayerState;

let playerNumber = 0;
const spawnPositions = [];
const roundSpawnPositions = [];

let summoningAltar = undefined;
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  player = _game.player;
  camera = _game.camera;
  physics = _game.physics;
  multiplayerState = _game.multiplayerState;

  getSpawnPositions(this.attributes.spawnPositions, spawnPositions);
  getSpawnPositions(this.attributes.roundSpawnPositions, roundSpawnPositions);
  summoningAltar = scene.getObjectByProperty('uuid', this.attributes.summoningAltar);
}

this.onStart = function () {
  EventBus.instance.subscribe(EVENTS.START_GAME, onGameStart);
  //EventBus.instance.subscribe(EVENTS.ROUND_START, onRoundStart);
  EventBus.instance.subscribe(EVENTS.TAKE_DAMAGE, onPlayerTakeDamage);
}

function onGameStart(event, data) {
  playerNumber = multiplayerState?.getSlot() ?? 0;
  spawn(playerNumber, spawnPositions);
  rotateCamera();
  game.player.userData.stats.health = 100;
}

function rotateCamera() {
  let theta, phi;
  const playerNumber = multiplayerState?.getSlot() ?? 0;
  
  switch(playerNumber) {
    case 0:
      phi = 1.23;
      theta = 6.42;
      break;
    case 1:
      phi = 1.37;
      theta = 7.22;
      break;
    case 2:
      phi = 1.47;
      theta = 5.69;
      break;
    case 3:
      phi = 1.44; 
      theta = 5.31;
      break;
  }

  game.cameraControl.targetSpherical.theta = theta;
  game.cameraControl.targetSpherical.phi = phi;
}

function getSpawnPositions(spawnUuids, spawnPositionArray) {
  // reset array
  spawnPositionArray.length = 0;

  // iterate over all assigned spawn position
  // then assign push to the spawnPositions array
  for (let i = 0; i < spawnUuids.length; i++) {
    const spawn = scene.getObjectByProperty('uuid', spawnUuids[i]);
    if (!spawn) continue;

    spawnPositionArray.push(spawn.position.clone());
  }
}

function spawn(index, spawnPositionArray) {
  // get spawn position using player slot in multiplayer
  const position = spawnPositionArray[index];
  player.position.copy(position);
  physics.setPlayerPosition(player.uuid, position);
}

function onPlayerTakeDamage() {
  spawn(playerNumber, roundSpawnPositions);
}