let game;
let scene;
let physics;
let multiplayerState;

const mp = {
  onAdded: undefined,
  onRemoved: undefined,
  onDataChanged: undefined,
  onHostChange: undefined,
}

const SUMMON_MP_EVENTS = {
  GEN_SUMMONS: 'SUMMON_SPAWN.GEN_SUMMONS',
  SUMMON_SPAWN: 'SUMMON_SPAWN.SPAWN_MONSTER',
}

let defaultSummon = undefined;
let currentSummon = undefined;
let genSummonHasLoaded = false;

const summonList = [];
const summonPositions = [];
const GEN_SUMMON_WAIT_TIME = 30000;
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  physics = _game.physics;
  multiplayerState = _game.multiplayerState;

  defaultSummon = scene.getObjectByProperty('uuid', this.attributes.defaultSummon);

  if (!defaultSummon) {
    console.error("[SUMMON] Default summon is not found.");
  }

  for (const uuid of this.attributes.summonPositions) {
    const summonPositionObj = scene.getObjectByProperty('uuid', uuid);
    summonPositions.push(summonPositionObj.position);
  }

}

this.onStart = function () {
  console.error("Summon Spawn .", this.id);

  currentSummon = defaultSummon;
  resetPosition(defaultSummon);

  summonList.length = 0;
  subscribeEventListeners();
}

this.update = function (deltaTime) {

}

function subscribeEventListeners() {
  EventBus.instance.subscribe(EVENTS.START_GAME, onGameStart);
  EventBus.instance.subscribe(EVENTS.ROUND_START, onRoundStart);
  EventBus.instance.subscribe(EVENTS.MONSTER_POOL, onMonsterPool);
  EventBus.instance.subscribe(EVENTS.WIN_GAME, onEndGame);
  EventBus.instance.subscribe(EVENTS.LOSE_GAME, onEndGame);

  EventBus.instance.subscribe(MP_EVENTS.SUMMON_SPAWN.SUMMON_GEN_CREEP, summonGenCreep);
  EventBus.instance.subscribe(MP_EVENTS.SUMMON_SPAWN.SPAWN_MONSTER, onSpawnMonster);
}

function onGameStart(event, data) {
  removeSummoned();
}

let genSummonTimer;
let genIndex = 0;
function onRoundStart(event, data) {
  const toSummon = getSummonFromList();
  if (!toSummon) {
    console.error("[SUMMON] No Monster to summon. Default summon is also not found.");
    return;
  }

  if (multiplayerState && multiplayerState.isHost()) {
    summon(toSummon);
  }

  genIndex = getGenIndex();
  genSummonTimer = setTimeout(trySummonGenCreep, GEN_SUMMON_WAIT_TIME);
}

function getGenIndex() {
  const playerCount = erth.store.get('playerCount');
  return THREE.MathUtils.randInt(0, playerCount - 1);
}

function trySummonGenCreep() {
  if (!multiplayerState) return;
  if (!multiplayerState.isHost()) return;

  const players = multiplayerState.getPlayers();
  let playerToSummon = genSummonHasLoaded ? game.player.uuid : undefined;

  players.forEach(p => {
    const num = p.data.get(SUMMON_MP_EVENTS.GEN_SUMMONS)?.number;
    if (num === genIndex) {
      playerToSummon = p.uuid;
    }
  });

  if (!playerToSummon) {
    clearTimeout(genSummonTimer);
    genSummonTimer = setTimeout(trySummonGenCreep, GEN_SUMMON_WAIT_TIME);
    return;
  }

  if (playerToSummon === game.player.uuid) {
    const toSummon = getSummonFromList();
    summon(toSummon);
  }
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: `SUMMON_GEN_CREEP`, data: { time: Date.now(), playerUuid: playerToSummon } });
  EventBus.instance.send(GEN_SUMMON_SPAWN);
}

function getSummonFromList() {
  if (summonList.length <= 0) {
    return defaultSummon;
  }

  const maxIndex = summonList.length - 1;
  const randIndex = THREE.MathUtils.randInt(0, maxIndex);
  const summon = (summonList.splice(randIndex, 1))[0] ?? defaultSummon; // use default summon if splice result is undefined
  if (summonList.length <= 0) {
    EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: SUMMON_MP_EVENTS.GEN_SUMMONS, data: { time: Date.now(), number: -1 } });
  }
  return summon;
}

function summonGenCreep(event, data) {
  const { currentPlayer, key } = data;
  const summonerUuid = currentPlayer.data.get(key).playerUuid;
  if (summonerUuid === game.player.uuid) {
    const toSummon = getSummonFromList();
    summon(toSummon);
  }

  if (currentSummon) {
    removeSummoned(currentSummon);
  }
}

function onSpawnMonster(event, data) {
  const { currentPlayer, key } = data;
  const summondData = currentPlayer.data.get(key);
  const summoned = scene.getObjectByProperty('uuid', summondData.uuid);
  if (!summoned) return;

  currentSummon = summoned;
  EventBus.instance.send(EVENTS.ADDED_SUMMON_TO_SCENE, { summon: summoned, isDefaultMonster: summondData.isDefaultMonster });
}

function onMonsterPool(event, data) {
  const { toPool } = data;
  summonList.push(toPool);
  removeSummoned(toPool);
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: SUMMON_MP_EVENTS.GEN_SUMMONS, data: { time: Date.now(), number: multiplayerState?.getSlot() } });
  genSummonHasLoaded = true;
}

async function summon(toSummon) {
  if (!toSummon) return;

  if (currentSummon) {
    removeSummoned(currentSummon);
  }

  currentSummon = toSummon;

  const isDefaultMonster = currentSummon?.uuid === defaultSummon?.uuid;
  if (isDefaultMonster) currentSummon.userData.physics.rotationLock = { x: true, y: false, z: true };

  await game.addObject(currentSummon);

  const positionIndex = THREE.MathUtils.randInt(0, summonPositions.length - 1);
  currentSummon.position.copy(summonPositions[positionIndex]);
  if (currentSummon.userData.physics) {
    physics.setOrigin(currentSummon.uuid, currentSummon.position);
  }

  EventBus.instance.send(EVENTS.ADDED_SUMMON_TO_SCENE, { summon: currentSummon, isDefaultMonster });
  EventBus.instance.send(EVENTS.BROADCAST_DATA, { mpKey: SUMMON_MP_EVENTS.SUMMON_SPAWN, data: { time: Date.now(), summonUuid: currentSummon.uuid, isDefaultMonster } });
  EventBus.instance.send(EVENTS.ENEMY_RESET);
}

function onEndGame(event, data) {
  resetPosition(currentSummon);
  clearTimeout(genSummonTimer);
  genSummonTimer = undefined;
  genSummonHasLoaded = false;
}

const despawnPosition = new THREE.Vector3(55, 1, 0);
async function removeSummoned(summon) {
  const toRemove = summon ?? currentSummon;
  if (!toRemove) return;
  resetPosition(toRemove);

  EventBus.instance.send(EVENTS.REMOVED_SUMMON_FROM_SCENE, { obj: toRemove });
  await game.removeObject(toRemove);

  if (currentSummon && toRemove.uuid === currentSummon.uuid) {
    currentSummon = undefined;
  }
}

function resetPosition(summon) {
  if (!summon) return;
  summon.position.copy(despawnPosition);
  if (summon.userData.physics) {
    physics.setOrigin(summon.uuid, summon.position);
  }
}