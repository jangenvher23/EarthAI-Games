let game;
let physics;
let object;

const loadConfirmation = {
  loggedIn: false,
  pooled: false,
}

let petMap = new Map();
this.init = function (_game) {
  game = _game;
  physics = _game.physics;

  loadConfirmation.loggedIn = false;
  loadConfirmation.pooled = false;
}

this.onAdded = function () {

  object = this.target;
  EventBus.instance.subscribe('login.success', tryUpdateField);
  EventBus.instance.subscribe('account:switch:reload-objects', onAccountSwitchReload);
  EventBus.instance.subscribe('account:switch:cleanup:pets', onAccountSwitchCleanup);
  EventBus.instance.subscribe('pool.pet', savePetPool);
  EventBus.instance.subscribe('use-item.place-pet', onPlacePet);
  EventBus.instance.subscribe('pool.remove-pet', onPetRemove);
}

this.update = function (deltaTime) { }

this.onRemoved = function () {
  EventBus.instance.unsubscribe('login.success', tryUpdateField);
  EventBus.instance.unsubscribe('account:switch:reload-objects', onAccountSwitchReload);
  EventBus.instance.unsubscribe('account:switch:cleanup:pets', onAccountSwitchCleanup);
  EventBus.instance.unsubscribe('pool.pet', savePetPool);
  EventBus.instance.unsubscribe('use-item.place-pet', onPlacePet);
  EventBus.instance.unsubscribe('pool.remove-pet', onPetRemove);
}
function savePetPool(event, data) {
  petMap = new Map(data);
  loadConfirmation.pooled = true;
  processUpdateField();

  EventBus.instance.unsubscribe('pool.pet', savePetPool);
}

function onPlacePet(event, data) {

  const pet = petMap.get(data.petId);

  if (pet.pool.length <= 0) { // If pool is empty

    console.warn('Pet Current Limit Reached...Pooling 3 more');

    const toPool = pet.baseObject; //scene.getObjectByProperty('uuid', plant.baseObjectUUID);
    poolObject(toPool, 3).then((pooled) => {

      pet.pool = pooled;
      placePet(data, pet);

    });

    return;

  }

  placePet(data, pet);

}

async function placePet(data, pet) {

  const petObj = pet.pool.shift();
  if (!petObj) return;

  pet.planted.push(petObj);

  console.log(`### EVENT RECEIVED. PLACING PET AT: (${data.position.x}, ${data.position.y}, ${data.position.z})`);

  await game.addObject(petObj);

  petObj.position.set(data.position.x, data.position.y + 0.5, data.position.z);
  physics.setOrigin(petObj.uuid, petObj.position);
  petObj.rotation.set(0, 0, 0);
  petObj.scale.set(data.scale.x, data.scale.y, data.scale.z);
  petObj.updateMatrixWorld(true);
  petObj.visible = true;
  
  // Store plot target center position for pet movement (if plotIndex is available)
  if (data.plotIndex !== undefined && game.player.userData.plotTarget) {
    const plotTargetArray = game.player.userData.plotTarget;
    if (plotTargetArray && Array.isArray(plotTargetArray) && data.plotIndex < plotTargetArray.length) {
      const plotCenter = new THREE.Vector3(0, 0.5, 0);
      plotTargetArray[data.plotIndex].localToWorld(plotCenter);
      petObj.userData.plotTargetCenter = plotCenter;
      petObj.userData.plotTargetIndex = data.plotIndex;
    }
  }
  
  globalThis.interactables.push(petObj);

  petObj.userData.interactable = true;
  petObj.userData.interactableData = {
    name: petObj.name,
    action: "Pick Up",
    target: getPetMesh(petObj),
    offsetPos: {
      x: 0,
      y: 0.5,
      z: 0
    }
  }
  petObj.userData.canPickup = true;
  petObj.userData._id = data.id;
  petObj.userData.rarity = data?.rarity;
  petObj.userData.buff = data?.buff;

  const petData = {
    age: data.age,
    exp: data.exp,
    food: data.food,
    normalizedExp: data.normalizedExp,
    normalizedToNextAge: data.normalizedToNextAge,
    totalFood: data.totalFood ?? 1000,
    lastUpdated: data.lastUpdated,
  }

  petObj.dispatchEvent({ type: 'pet.on-placed', petData: petData });
}

function onPetRemove(event, data) {

  const pet = petMap.get(data.petObj.userData.poolId);
  pet.pool.push(data.petObj);

  const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === data.petObj.uuid);
  if (idx !== -1)
    globalThis.interactables.splice(idx, 1);

  removePet(data.petObj.userData._id)
  EventBus.instance.send("show-item-get-notif", { id: data.petObj.name.toLowerCase(), source: undefined, icon: undefined, item: data.petObj.name, count: 1 });
  game.removeObject(data.petObj);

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
  
  // Check if cooperative mode is enabled
  const cooperativeAccountId = await globalThis.getCooperativeAccountId();
  const isCoopMode = !!cooperativeAccountId;

  const result = await getPetsInField(isCoopMode);
  if (!result.success) return;
  const pets = result.data;
  const storedPosition = localStorage.getItem('farmPosition');
  let farmPosition;
  if (storedPosition) {
    const obj = JSON.parse(storedPosition);
    farmPosition = new THREE.Vector3(obj.x, obj.y, obj.z);
  }

  const plotTargetArray = game.player.userData.plotTarget;
  
  for (let i = 0; i < pets.length; i++) {
    const petData = pets[i];
    const pet = petMap.get(petData.petId);
    if (!pet) {
      console.error(`[${object.name}] Object not found. Skipping clone of the missing object`);
      continue;
    }
    const toClone = pet.baseObject;
    const petObj = await game.cloneObject(toClone);

    petObj.userData.physics.type = "rigidBody";
    petObj.userData.templateType = "uuid";
    petObj.userData.template = pet.baseObjectUUID;
    petObj.userData.synchronizeChildren = true;

    await game.addObject(petObj);

    pet.planted.push(petObj);

    // Calculate position based on gardenId and plotIndex
    let frontendPlotIndex = i; // Default for non-coop mode
    if (isCoopMode && petData.gardenId !== undefined && petData.plotIndex !== undefined) {
      // In coop mode, use gardenId and plotIndex to calculate frontend plot index
      const gardenId = petData.gardenId;
      const localPlotIndex = petData.plotIndex;
      const frontendPlotBase = (gardenId - 1) * 6;
      frontendPlotIndex = frontendPlotBase + localPlotIndex;
    }

    // Position pet on the correct plot target
    if (plotTargetArray && Array.isArray(plotTargetArray) && frontendPlotIndex < plotTargetArray.length) {
      // Use plot target center position
      position.set(0, 0.5, 0);
      plotTargetArray[frontendPlotIndex].localToWorld(position);
      petObj.position.set(position.x, position.y, position.z);
      
      // Store plot target center position for pet movement
      petObj.userData.plotTargetCenter = position.clone();
      petObj.userData.plotTargetIndex = frontendPlotIndex;
    } else {
      // Fallback to circle pos if plotTargetArray is invalid
      console.warn(`[PetPool] Invalid plot index ${frontendPlotIndex} or plotTargetArray, using fallback position`);
      const numberOfPoints = 360 / 3;
      const theta = i * numberOfPoints;
      const thetaRad = theta * (Math.PI / 180);
      const x = Math.cos(thetaRad) + farmPosition.x;
      const y = farmPosition.y + 1;
      const z = Math.sin(thetaRad) + farmPosition.z;
      petObj.position.set(x, y, z);
    }
    
    physics.setOrigin(petObj.uuid, petObj.position);
    petObj.scale.set(petData.scale.x, petData.scale.y, petData.scale.z);
    petObj.visible = true;
    petObj.updateMatrixWorld(true);
    globalThis.interactables.push(petObj);
    petObj.userData.interactable = true;
    petObj.userData.interactableData = {
      name: petObj.name,
      action: "Pick Up",
      target: getPetMesh(petObj),
      offsetPos: {
        x: 0,
        y: 0.5,
        z: 0
      }
    }
    const _petData = {
      age: petData?.age ?? 1,
      exp: petData?.exp ?? 0,
      food: petData?.food ?? 1000,
      normalizedExp: petData?.normalizedExp ?? 0,
      normalizedToNextAge: petData?.normalizedToNextAge ?? 20,
      totalFood: petData?.totalFood ?? 1000,
      lastUpdated: petData?.lastUpdated ?? Date.now()
    }

    petObj.userData.buff = petData?.buff ?? 'buff';
    petObj.userData.rarity = petData?.rarity ?? 'common';
    petObj.userData.canPickup = true;
    petObj.userData._id = petData._id;
    petObj.dispatchEvent({ type: 'pet.on-placed', petData: _petData });
  }
  EventBus.instance.unsubscribe('login.success', tryUpdateField);
}

function onAccountSwitchReload() {
  tryUpdateField();
}

function onAccountSwitchCleanup() {
  if (!petMap) return;

  // remove pets
  petMap.forEach((pet, petId) => {
    if (pet.planted && Array.isArray(pet.planted)) {
      pet.planted.forEach(petObj => {
        if (petObj && petObj.uuid) {
          // Remove from interactables
          const idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === petObj.uuid);
          if (idx > -1) {
            globalThis.interactables.splice(idx, 1);
          }
          game.removeObject(petObj);
        }
      });
      pet.planted = [];
    }
  });

  console.log('[PetPool] Pets cleaned up');
}

function getPetMesh(petObj) {
  let petMesh = undefined;
  petObj.traverse(child => {
    if (petMesh)
      return;

    if (child.isSkinnedMesh)
      petMesh = child;
  })
  return petMesh;
}

async function getPetsInField(includeInviteCode = false) {
  return new Promise(async (resolve, reject) => {
    const data = {};
    if (includeInviteCode && game.multiplayerState) {
      try {
        const inviteCode = await game.multiplayerState.getInviteCode();
        if (inviteCode) {
          data.inviteCode = inviteCode;
        }
      } catch (error) {
        console.error('>>>[PetPool] Error getting inviteCode:', error);
      }
    }

    game.player.userData.sendWsMessage("api:farm:getPets", data, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    });
  });
}

async function removePet(id) {
  // Check if cooperative mode is enabled
  const cooperativeAccountId = await globalThis.getCooperativeAccountId();
  const isCoopMode = !!cooperativeAccountId;
  const inviteCode = isCoopMode && game.multiplayerState ? await game.multiplayerState.getInviteCode() : null;

  return new Promise((resolve, reject) => {
    const data = { id: id };
    if (inviteCode) {
      data.inviteCode = inviteCode;
    }

    game.player.userData.sendWsMessage("api:farm:removePet", data, (response) => {
      if (!response.success) {
        console.error(response);
        resolve(response);
      }

      processAddPetToInventory(response)
      resolve(response);
    })
  });
}

function processAddPetToInventory(response) {

  if (response.data.inventory) {

    globalThis.updateUserWholeInventory(response.data.inventory);

  }

}