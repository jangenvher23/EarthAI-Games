let game;
let object;

const loadConfirmation = {
  loggedIn: false,
  pooled: false,
}

let eggMap = new Map();

this.init = function (_game) {
  game = _game;

  loadConfirmation.loggedIn = false;
  loadConfirmation.pooled = false;
}

this.onAdded = function () {

  object = this.target;
  EventBus.instance.subscribe('login.success', tryUpdateField);
  EventBus.instance.subscribe('account:switch:reload-objects', onAccountSwitchReload);
  EventBus.instance.subscribe('account:switch:cleanup:eggs', onAccountSwitchCleanup);
  EventBus.instance.subscribe('pool.egg', saveEggPool);
  EventBus.instance.subscribe('use-item.place-egg', onPlaceEgg);
}

this.update = function (deltaTime) { }

this.onRemoved = function () {
  EventBus.instance.unsubscribe('login.success', tryUpdateField);
  EventBus.instance.unsubscribe('account:switch:reload-objects', onAccountSwitchReload);
  EventBus.instance.unsubscribe('account:switch:cleanup:eggs', onAccountSwitchCleanup);
  EventBus.instance.unsubscribe('pool.egg', saveEggPool);
  EventBus.instance.unsubscribe('use-item.place-egg', onPlaceEgg);
}
function saveEggPool(event, data) {
  eggMap = new Map(data);
  loadConfirmation.pooled = true;
  processUpdateField();

  EventBus.instance.unsubscribe('pool.egg', saveEggPool);
}

function onPlaceEgg(event, data) {

  console.log('XXX ON PLACE EGG!!! XXX ');
  const egg = eggMap.get(data.eggId);

  if (egg.pool.length <= 0) { // If pool is empty

    console.warn('Egg Current Limit Reached...Pooling 3 more');

    const toPool = egg.baseObject; //scene.getObjectByProperty('uuid', plant.baseObjectUUID);
    poolObject(toPool, 3).then((pooled) => {

      egg.pool = pooled;
      placeEgg(data, egg);

    });

    return;

  }

  placeEgg(data, egg);

}

async function placeEgg(data, egg) {

  const eggObj = egg.pool.shift();
  console.log('### EGGOBJ: ', eggObj);
  if (!eggObj) return;

  egg.planted.push(eggObj);

  console.log(`### EVENT RECEIVED. PLACING EGG AT: (${data.position.x}, ${data.position.y}, ${data.position.z})`);

  await game.addObject(eggObj);

  eggObj.position.set(data.position.x, data.position.y, data.position.z);
  eggObj.rotation.set(data.rotation.x, data.rotation.y, data.rotation.z);
  eggObj.scale.set(data.scale.x * 0.01, data.scale.y * 0.01, data.scale.z * 0.01);
  eggObj.updateMatrixWorld(true);
  eggObj.userData._id = data.id;
  eggObj.userData.plotIndex = data.plotIndex;
  eggObj.visible = true;
  eggObj.userData.rarity = data.rarity;
  eggObj.dispatchEvent({ type: 'egg.place', placedAt: data.placedAt, showInfo: true, timeToHatch: data.timeToHatch });
}

async function poolObject(toPool, count) {

  const plantPool = [];
  for (let i = 0; i < count; i++) {

    const c = await game.cloneObject(toPool);
    plantPool.push(c);
    scene.remove(c);

  }

  return plantPool;

}

function tryUpdateField() {
  loadConfirmation.loggedIn = true;
  processUpdateField();
}

const position = new THREE.Vector3();
async function processUpdateField() {
  if (!loadConfirmation.loggedIn || !loadConfirmation.pooled) return;

  let result;

  // Check if coo mode is enabled
  const cooperativeAccountId = await globalThis.getCooperativeAccountId();
  const isCoopMode = !!cooperativeAccountId;

  result = await getEggsInField(isCoopMode);
  if (!result.success) return;
  const eggs = result.data;

  for (let i = 0; i < eggs.length; i++) {
    const plot = eggs[i];
    if (!plot || !Array.isArray(plot)) continue;

    for (let j = 0; j < plot.length; j++) {
      const eggData = plot[j];
      const egg = eggMap.get(eggData.eggId);
      if (!egg) continue;

      const toClone = egg.baseObject;
      const eggObj = await game.cloneObject(toClone);

      eggObj.userData.physics.type = "rigidBody";
      eggObj.userData.templateType = "uuid";
      eggObj.userData.template = egg.baseObjectUUID;
      eggObj.userData.synchronizeChildren = true;

      await game.addObject(eggObj);
      egg.planted.push(eggObj);

      let frontendPlotIndex = i;
      if (isCoopMode) {
        const gardenId = i + 1;
        const frontendPlotBase = (gardenId - 1) * 6;
        // Use stored localPlotIndex if available (coop mode), otherwise fallback to array indx
        const localPlotIndex = (eggData.localPlotIndex !== undefined && eggData.localPlotIndex !== null) 
          ? eggData.localPlotIndex 
          : (j % 6);
        frontendPlotIndex = frontendPlotBase + localPlotIndex;
      }

      // safety bound check
      const plotTargetArray = game.player.userData.plotTarget;
      if (!plotTargetArray || !Array.isArray(plotTargetArray) || frontendPlotIndex >= plotTargetArray.length) {
        console.error(`[EggPool] Invalid plot index ${frontendPlotIndex} (array length: ${plotTargetArray?.length || 0})`);
        continue;
      }

      position.copy(eggData.position);
      plotTargetArray[frontendPlotIndex].localToWorld(position);
      eggObj.position.copy(position);
      eggObj.rotation.set(eggData.rotation.x, eggData.rotation.y, eggData.rotation.z);
      eggObj.scale.set(eggData.scale.x * 0.01, eggData.scale.y * 0.01, eggData.scale.z * 0.01);
      eggObj.visible = true;
      eggObj.userData._id = eggData._id;
      eggObj.userData.plotIndex = frontendPlotIndex;
      eggObj.userData.rarity = eggData.rarity;
      eggObj.dispatchEvent({ type: 'egg.place', placedAt: eggData.placedAt, timeToHatch: eggData.timeToHatch });
    }
  }
  EventBus.instance.unsubscribe('login.success', tryUpdateField);
}

function onAccountSwitchReload() {
  tryUpdateField();
}

function onAccountSwitchCleanup() {
  console.log('[EggPool] Cleaning up all eggs...');
  if (!eggMap) return;

  // remove egss
  eggMap.forEach((egg, eggId) => {
    if (egg.planted && Array.isArray(egg.planted)) {
      egg.planted.forEach(eggObj => {
        if (eggObj && eggObj.uuid) {
          const idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === eggObj.uuid);
          if (idx > -1) {
            globalThis.interactables.splice(idx, 1);
          }
          game.removeObject(eggObj);
        }
      });
      egg.planted = [];
    }
  });

  console.log('[EggPool] Eggs cleaned up');
}

async function getEggsInField(includeInviteCode = false) {

  return new Promise(async (resolve, reject) => {
    const data = {};
    if (includeInviteCode && game.multiplayerState) {
      try {
        const inviteCode = await game.multiplayerState.getInviteCode();
        if (inviteCode) {
          data.inviteCode = inviteCode;
        }
      } catch (error) {
        console.error('>>>[EggPool] Error getting inviteCode:', error);
      }
    }

    game.player.userData.sendWsMessage("api:farm:getEggs", data, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    })
  })
}
