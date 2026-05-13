let game;
let scene;
let player;
let physics;
let multiplayerState;

const spawnPositions = [];

let orbMaxSpawn = 2;
const orbs = new Map();
const inactiveOrbs = [];
const activeOrbs = new Map();
const occupiedSpawns = new Set();

let spawnTimeout = undefined;
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  player = _game.player;
  physics = _game.physics;
  multiplayerState = _game.multiplayerState;

  const attr = this.attributes;
  getSpawnPositions(attr.spawnPositions);
  poolOrbs(attr.orb);
  orbMaxSpawn = attr.orbMaxSpawn;
}

this.onStart = function () {
  console.error("Orb Spawn");
  subscribeEventListeners();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.ROUND_START, onRoundStart);
  EventBus.instance.subscribe(EVENTS.SPAWN_ORB, onSpawnOrb);
  EventBus.instance.subscribe(EVENTS.COLLECTED, onCollectOrb);
  EventBus.instance.subscribe(EVENTS.LOSE_GAME, onEndGame);
  EventBus.instance.subscribe(EVENTS.WIN_GAME, onEndGame);

  EventBus.instance.subscribe(MP_EVENTS.ORB_SPAWN.COLLECTED, onOrbSpawnCollected);
  EventBus.instance.subscribe(MP_EVENTS.ORB_SPAWN.SPAWN, onOrbSpawn);
}

async function poolOrbs(orbUuid) {
  const orb = scene.getObjectByProperty('uuid', orbUuid);
  const orbTargets = [];
  for (let i = 0; i < orbMaxSpawn; i++) {
    const orbClone = await game.cloneObject(orb);
    await game.addObject(orbClone);
    orbClone.position.set(-60, 1, i);
    orbClone.name = `Orb_${i}`;
    orbs.set(orbClone.name, orbClone);
    orbTargets.push(orbClone);
    inactiveOrbs.push(orbClone.name);
  }

  orb.name = `Orb_${orbMaxSpawn}`;
  orbs.set(orb.name, orb);
  inactiveOrbs.push(orb.name);
  orbTargets.push(orb);

  EventBus.instance.send(EVENTS.ADD_TO_TARGET, { targets: orbTargets });
}

function onRoundStart(event, data) {
  clearTimeout(spawnTimeout);
  spawnTimeout = undefined;
  occupiedSpawns.clear();
  spawnOrb(orbMaxSpawn);
}

function onOrbSpawnCollected(event, data) {
  const { currentPlayer, key } = data;
  const orbData = currentPlayer.data.get(key);
  const value = JSON.parse(orbData);
  const collected = orbs.get(value.name);
  collectOrb(collected);
}

function onOrbSpawn(event, data) {
  const { currentPlayer, key } = data;
  const orbData = currentPlayer.data.get(key);
  const value = JSON.parse(orbData);

  for (let i = 0; i < value.spawnData.length; i++) {
    const spawnData = value.spawnData[i];
    const orb = orbs.get(spawnData.name);
    const positionIndex = spawnData.positionIndex;
    placeOrb(orb, positionIndex);
    const index = inactiveOrbs.findIndex(o => o === spawnData.name);
    inactiveOrbs.splice(index, 1);
  }
}

function onSpawnOrb() {
  spawnOrb(1);
}

function onEndGame(event, data) {
  resetOrbPositions();
}

function getSpawnPositions(spawnUuids) {
  // reset array
  spawnPositions.length = 0;

  // iterate over all assigned spawn position
  // then assign push to the spawnPositions array
  for (let i = 0; i < spawnUuids.length; i++) {
    const spawn = scene.getObjectByProperty('uuid', spawnUuids[i]);
    if (!spawn) continue;

    spawnPositions.push(spawn.position.clone());
  }
}

function spawnOrb(spawnCount = 1) {
  if (!multiplayerState.isHost()) return;
  if (activeOrbs.size > orbMaxSpawn) return;

  let positionIndex = 0;
  const spawnData = [];
  for (let i = 0; i < spawnCount; i++) {
    do {
      positionIndex = THREE.MathUtils.randInt(0, spawnPositions.length - 1);
    } while (occupiedSpawns.has(positionIndex));

    const orbKey = inactiveOrbs.shift();
    const orb = orbs.get(orbKey);
    placeOrb(orb, positionIndex);

    spawnData.push({ name: orb.name, positionIndex });
  }

  const data = { spawnData, time: Date.now() };
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: MP_EVENTS.ORB_SPAWN.SPAWN, data });
}

function placeOrb(orb, positionIndex) {
  const position = spawnPositions[positionIndex];
  occupiedSpawns.add(positionIndex);
  orb.position.copy(position);
  orb.userData.isCollected = false;
  if (orb.userData.physics) physics.setPlayerPosition(orb.uuid, position);
  activeOrbs.set(orb.uuid, { orb, isEquipped: false, positionIndex });
}

function onCollectOrb(event, data) {
  const { collected } = data;
  collectOrb(collected);
  const collectData = { name: collected.name, time: Date.now() };
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: MP_EVENTS.ORB_SPAWN.COLLECTED, collectData });
}

function collectOrb(orb) {
  orb.position.set(-60, 1, 0);
  
  const activeOrb = activeOrbs.get(orb.uuid);
  const newInactive = activeOrb.orb;
  
  occupiedSpawns.delete(activeOrb.positionIndex);
  inactiveOrbs.push(newInactive.name);

  activeOrbs.delete(orb.uuid);
  clearTimeout(spawnTimeout);
  spawnTimeout = setTimeout(() => {
    spawnOrb(1);
  }, 5000);
  //activeOrbs.get(orb.uuid).isEquipped = true;
}

function resetOrbPositions() {
  inactiveOrbs.length = 0;
  activeOrbs.clear();
  
  let count = 0;
  for (const [key, orb] of orbs) {
    orb.position.set(-60, 1, count);
    count++;

    inactiveOrbs.push(orb.name);
  }
}