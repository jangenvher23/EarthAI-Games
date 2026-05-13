let object;
let controller;
let eggId;
let eggTimer = 0;
let baseTimeToHatch = 0;
let timeToHatch = 0;
let pet;
let game;
let scene;
let eggTick;
let readyForHatch = false;

const timerIcon = `<svg class="icon" viewBox="0 0 128 128"><path d="M52.2737 21.5066C50.8809 21.5066 49.7477 21.0416 48.8742 20.1115C48.0007 19.1823 47.5639 18.0369 47.5639 16.6754C47.5639 15.3147 48.0007 14.1953 48.8742 13.3172C49.7477 12.4391 50.8809 12 52.2737 12H75.6118C77.0054 12 78.1385 12.4387 79.0113 13.316C79.8848 14.1934 80.3216 15.3269 80.3216 16.7167C80.3216 18.0774 79.8848 19.2159 79.0113 20.1322C78.1385 21.0485 77.0054 21.5066 75.6118 21.5066H52.2737ZM63.9382 75.1101C65.2683 75.1101 66.3843 74.66 67.2861 73.7597C68.1879 72.8595 68.6388 71.7443 68.6388 70.4141V53.2335C68.6388 51.9033 68.189 50.7881 67.2895 49.8878C66.3908 48.9876 65.2767 48.5374 63.9473 48.5374C62.6179 48.5374 61.5019 48.9876 60.5994 49.8878C59.6976 50.7881 59.2467 51.9033 59.2467 53.2335V70.4141C59.2467 71.7443 59.6965 72.8595 60.596 73.7597C61.4947 74.66 62.6088 75.1101 63.9382 75.1101ZM63.9164 116C57.7894 116 52.0557 114.842 46.7152 112.525C41.3747 110.208 36.7065 107.058 32.7107 103.076C28.7156 99.0928 25.5727 94.4341 23.2819 89.0997C20.9912 83.7661 19.8458 78.0392 19.8458 71.9191C19.8458 65.7998 20.9946 60.0695 23.2923 54.7282C25.5899 49.3862 28.7362 44.7104 32.7313 40.7008C36.7271 36.692 41.3953 33.5216 46.7358 31.1896C52.0763 28.8576 57.8119 27.6916 63.9427 27.6916C69.2115 27.6916 74.1748 28.5316 78.8326 30.2115C83.4905 31.8913 87.6138 34.2966 91.2027 37.4273L94.7533 33.8767C95.746 32.884 96.8913 32.3877 98.1894 32.3877C99.4875 32.3877 100.633 32.9031 101.626 33.9339C102.618 34.9648 103.115 36.1292 103.115 37.4273C103.115 38.7254 102.618 39.8708 101.626 40.8634L98.1894 44.2996C101.015 47.5066 103.382 51.3627 105.291 55.8678C107.2 60.373 108.154 65.7181 108.154 71.9031C108.154 78.0392 106.994 83.7814 104.672 89.1295C102.351 94.4777 99.187 99.1382 95.1805 103.111C91.174 107.083 86.4933 110.224 81.1382 112.534C75.7832 114.845 70.0426 116 63.9164 116Z" fill="#F7F0E7"/></svg>`
let placedAt;

let hatchAudio;

this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  controller = _game.animationController;
}

this.onAdded = function () {

  object = this.target;
  eggId = this.attributes.eggId;
  object.userData.eggId = this.attributes.eggId;
  object.userData.poolId = this.attributes.eggId;
  pet = scene.getObjectByProperty('uuid', this.attributes.pet);

  object.addEventListener('egg.place', onPlaceEgg);
  loadAudio();

  target.userData.hatchEgg = hatch;
}

this.onRemoved = function () {
  globalThis.gameLoops.delete(eggTick);
  object.removeEventListener('egg.place', onPlaceEgg);

}

this.dispose = function () {
  globalThis.gameLoops.delete(eggTick);
}

this.update = function (deltaTime) { }

function onEggTick() {
  if (readyForHatch)
    return;

  if (eggTimer >= timeToHatch) {
    markEggForHatch();
    return;
  }

  setHatchTime(eggTimer, timeToHatch, true);

  if (isNaN(game.player.petBuff.eggHatchMultiplier)) {
    game.player.petBuff.eggHatchMultiplier = 1;
  }

  eggTimer = eggTimer + (1 * game.player.petBuff.eggHatchMultiplier);
  // console.log(` *** Tick-Tock: ${eggTimer} *** `);
}

function markEggForHatch() {
  readyForHatch = true;

  object.userData.informationData = {
    name: object.name,
    target: object,
    rarity: object.userData.rarity,
    info: `Ready to Hatch`
  }

  object.userData.canHatch = true;
  object.userData.interactable = true;
  object.userData.interactableData = {
    name: object.name,
    action: "Hatch",
    target: object,
    rarity: object.userData.rarity
  }

  globalThis.interactables.push(object);
}

async function hatch() {
  object.userData.canHatch = false;

  const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === object.uuid);
  if (idx === -1)
    globalThis.interactables.splice(object, 1);

  console.log(` *** EGG HATCH *** `);
  globalThis.gameLoops.delete(eggTick);

  playAnimation('Hatch', 1, true);

  const eggResult = await hatchEgg();

  if (!eggResult.success) return;

  const petId = eggResult.data.petId;
  const scale = object.scale.x / 100;
  const result = await addPet(petId, { x: scale, y: scale, z: scale });

  EventBus.instance.send('effect.smoke', object);
  
  if (hatchAudio) {
    hatchAudio?.stop();
    hatchAudio?.play();
  }

  rafDelayFunc(1200).then(() => {
    EventBus.instance.send('effect.disableSmoke', object);
    hatchAudio?.stop();
  });

  if (!result.success) return;

  if (!!result.data.inventory) {
    processAddPetToInventory(result.data.inventory);
    EventBus.instance.send("show-announcement-notif", { id: "full-pets", notif: "You already have max pets (3/3) in your farm!", type: "error", isStackable: true });
    EventBus.instance.send("show-item-get-notif", { id: result.data.petName.toLowerCase(), source: undefined, icon: undefined, item: result.data.petName, count: 1 });

    rafDelayFunc(500).then(() => {
      game.removeObject(object);
    });

    return;
  }

  if (result.data.petCount < 3) {

    const data = {
      id: result.data.pet._id,
      petId: petId,
      position: {
        x: object.position.x,
        y: object.position.y + 1,
        z: object.position.z
      },
      scale: {
        x: scale,
        y: scale,
        z: scale
      },
      age: result.data?.pet?.age ?? 1,
      exp: result.data?.pet?.exp ?? 0,
      food: result.data?.pet?.food ?? 1000,
      normalizedExp: result.data?.pet?.normalizedExp ?? 0,
      normalizedToNextAge: result.data?.pet?.normalizedToNextAge ?? 20,
      totalFood: result.data?.pet?.totalFood ?? 1000,
      lastUpdated: result.data?.pet?.lastUpdated ?? Date.now(),
      rarity: result.data?.pet?.rarity ?? 'common',
      buff: result.data?.pet?.buff ?? '',
      value: result.data?.pet?.value ?? 100
    };
    EventBus.instance.send('use-item.place-pet', data);

  }

  game.removeObject(object);
}

// check coop mode
async function isCooperativeMode() {
  if (!game.multiplayerState) return false;
  try {
    const inviteCode = await game.multiplayerState.getInviteCode();
    if (!inviteCode) return false;

    const response = await new Promise((resolve) => {
      game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
        inviteCode: inviteCode
      }, (response) => {
        resolve(response);
      });
    });
    return response?.data?.isEnabled || false;
  } catch (error) {
    console.error('>>>[EggSystem] Error checking cooperative mode:', error);
    return false;
  }
}

// Get gardenId from plotIndex - coop
function getGardenIdFromPlotIndex(plotIndex, isCoopMode) {
  if (!isCoopMode) return undefined;
  return Math.floor(plotIndex / 6) + 1;
}

async function hatchEgg() {
  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:farm:hatchEgg", {
      id: object.userData._id,
      status: 100,
      plotIndex: frontendPlotIndex,
      inviteCode: inviteCode,
      gardenId: gardenId
    }, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    })
  })
}

async function addPet(id, scale) {
  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);
  
  return new Promise((resolve, reject) => {
    const data = {
      petId: id,
      scale: scale
    };
    
    if (coopMode && inviteCode) {
      data.inviteCode = inviteCode;
      if (gardenId) {
        data.gardenId = gardenId;
      }
    }
    
    game.player.userData.sendWsMessage("api:farm:addPet", data, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    })
  });
}

function processAddPetToInventory(data) {

  if (data) {

    globalThis.updateUserWholeInventory(data);

  }

}

function onPlaceEgg(data) {

  eggTick = `egg-tick-${Date.now() + Math.floor(Math.random() * 100_000)}`;

  object.isEgg = true;

  placedAt = data.placedAt;
  const elapsedTime = (Date.now() - data.placedAt) / 1000;

  baseTimeToHatch = data.timeToHatch;
  timeToHatch = THREE.MathUtils.clamp(baseTimeToHatch - elapsedTime, 0, baseTimeToHatch);

  object.userData.displayInfo = true;
  setHatchTime(elapsedTime, timeToHatch);
  if (data.showInfo)
    EventBus.instance.send("toggle-item-info", { toggle: true, informationData: object.userData.informationData });

  globalThis.gameLoops.set(eggTick, onEggTick);
}

function setHatchTime(elapsed, totalTime, updateData = false) {
  //const elapsed = (Date.now() - placedAt) / 1000;
  const hatchTime = globalThis.getRemainingTimeInMinutes(elapsed, totalTime / game.player.petBuff.eggHatchMultiplier);
  setInformationData(hatchTime, updateData);
}

function setInformationData(hatchTime, updateData) {
  object.userData.informationData = {
    name: object.name,
    target: object,
    rarity: object.userData.rarity,
    info: `${timerIcon}${hatchTime}`
  }

  if (updateData)
    EventBus.instance.send("update-item-info", { informationData: object.userData.informationData });
}

function playAnimation(animation, speed, playOnce) {

  if (animation === object.userData.animation?.action._clip.name) return;

  controller.playAnimation(object, animation, speed, playOnce);

}

const rafDelayFunc = (ms) => {
  return new Promise(resolve => {
    let start;
    function step(timestamp) {
      if (!start) start = timestamp;
      (timestamp - start >= ms) ? resolve() : requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

async function loadAudio() {
  hatchAudio = await globalThis.loadSound(`SFX_HATCH_${object.uuid}`, "Egg Shell hatch", "sfx", false);
}