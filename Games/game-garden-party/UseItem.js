let game;
let scene;
let camera;
let object;
let physics;
let objectPicker;
let renderer;
let player;

const detectionSphere = new THREE.Sphere();
let gearShop;
let plantDetectionRadius;
let eggDetectionRadius;
let waterDetectionRadius;
let initialSeed;
let wetEffectObject;
let lastWetEffect;
let stock = 0;

// Sounds
let plantAudio;
let wateringCanAudio;
let shovelAudio;

//multiplayer
let ms;

//For accidental touch prev
let pointerDownStartX = 0;
let pointerDownStartY = 0;
const TOUCH_MOVE_THRESHOLD = 5;

let wateringCanVFX; // Temporary
// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  camera = _game.camera;
  physics = _game.physics;
  objectPicker = _game.objectPicker;
  renderer = _game.renderer;
  player = _game.player;
  ms = game.multiplayerState;
};

// Called when the behavior is added to the target
this.onAdded = function () {
  object = player;
  subscribeListeners();
  setEventListeners();

  plantDetectionRadius = this.attributes.plantDetectionRadius;
  eggDetectionRadius = this.attributes.eggDetectionRadius;
  waterDetectionRadius = this.attributes.waterDetectionRadius;
  detectionSphere.radius = plantDetectionRadius;

  gearShop = scene.getObjectByProperty('uuid', this.attributes.gearShop);
  wateringCanVFX = scene.getObjectByProperty("uuid", this.attributes.wateringCanVFX);

  rect = renderer.domElement.getBoundingClientRect();

  initialSeed = scene.getObjectByProperty("uuid", this.attributes.initialSeed);
  //wetEffectObject = scene.getObjectByProperty("uuid", this.attributes.initialSeed);
  wetEffectObject = initialSeed;

  wetEffectObject = initialSeed.clone();
  wetEffectObject.visible = false;

  if (wetEffectObject.material) {
    wetEffectObject.material = wetEffectObject.material.clone();
    wetEffectObject.material.transparent = true;
    wetEffectObject.material.opacity = 0.7;
    //adjusted color - mud-like brown
    const hsl = {};
    wetEffectObject.material.color.getHSL(hsl);
    hsl.l -= 0.2;
    if (hsl.l < 0) hsl.l = 0;
    wetEffectObject.material.color.setHSL(hsl.h, hsl.s, hsl.l);
  }

  globalThis.blockItem = false;
  loadAudio();
};

// Called when the behavior is removed from the target
this.onRemoved = function () {
  unsubscribeListeners();
};

function setEventListeners() {
  //multiplayer
  if (ms) {
    ms.addOnPlayerDataChangedListener(onPlayerDataChanged);
    ms.addOnPlayerRemovedListener(onPlayerRemoved);
  }
}


function subscribeListeners() {
  object.removeEventListener("item.change-active-item", onItemChange);
  object.addEventListener("item.change-active-item", onItemChange);

  window.removeEventListener("resize", onScreenResize);
  window.addEventListener("resize", onScreenResize);

  document.removeEventListener("pointermove", onPointerMove);
  document.addEventListener("pointermove", onPointerMove);

  document.removeEventListener("pointerup", onMouseUp);
  document.addEventListener("pointerup", onMouseUp);

  document.removeEventListener("pointerdown", onPointerDown);
  document.addEventListener("pointerdown", onPointerDown);

  objectPicker.callbacks.set("cursor-pick", new Set());
  objectPicker.off("cursor-pick", onCursorPicked);
  objectPicker.on("cursor-pick", onCursorPicked);

}

function unsubscribeListeners() {
  object.removeEventListener("item.change-active-item", onItemChange);
  document.removeEventListener("pointermove", onPointerMove);
  document.removeEventListener("pointerup", onMouseUp);
  objectPicker.off("cursor-pick", onCursorPicked);
}

function onItemChange(data) {
  stock = data.activeItem?.itemData?.uses ?? 0;
}

const pointer = new THREE.Vector2();
function onPointerMove(event) {
  updatePointerCoords(event);
}

function onPointerDown(event) {
  if (event.pointerType === 'touch') {
    pointerDownStartX = event.clientX;
    pointerDownStartY = event.clientY;
  }
}

function isPointInElement(clientX, clientY, element) {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return (
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom
  );
}

let rect;
let resizeTimeout;
function onScreenResize() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    rect = renderer.domElement.getBoundingClientRect();
  }, 100);
}

function updatePointerCoords(event) {
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function onMouseUp(event) {
  updatePointerCoords(event);

  // Check if this was a tap on the harvest button
  if (globalThis.isMobile && event.pointerType === 'touch') {
    const harvestButton = document.getElementById('mobile-controls-button-2');
    if (harvestButton && isPointInElement(event.clientX, event.clientY, harvestButton)) {
      // This was a tap on the harvest button, don't use item
      return;
    }
  }

  // Check if this was a tap on the jump button
  if (globalThis.isMobile && event.pointerType === 'touch') {
    const jumpButton = document.getElementById('mobile-controls-button-0');
    if (jumpButton && isPointInElement(event.clientX, event.clientY, jumpButton)) {
      // This was a tap on the jump button, don't use item
      return;
    }
  }

  // Checki if this was a significant touch movement (likely joystick/camera control)
  if (globalThis.isMobile && event.pointerType === 'touch') {
    const moveX = Math.abs(event.clientX - pointerDownStartX);
    const moveY = Math.abs(event.clientY - pointerDownStartY);

    if (moveX > TOUCH_MOVE_THRESHOLD || moveY > TOUCH_MOVE_THRESHOLD) {
      // This was likely a joystick/camera movement, not a tap to use item (prevent accidental touch)
      return;
    }
  }

  if (event.button === 0) {
    if (globalThis.hoverUi) return;

    evaluateAction();

    // COOP MODE ---- Check for invisible plants BEFORE objectPicker
    object.dispatchEvent({
      type: "get-inventory-item-action",
      id: object.userData.activeInventoryItem,
    });
    const action = object.userData.retrievedItemAction;

    if (action?.action === "remove-plant") {
      const invisiblePlant = checkInvisiblePlantsForShovel(action);
      if (invisiblePlant) {
        // Found invisible plant, use it instead of objectPicker
        tryRemovePlant(action, invisiblePlant);
        return;
      }
    }

    objectPicker.pickObject(
      "cursor-pick",
      objectPicker.pointerX,
      objectPicker.pointerY
    );
  }
}

//#region Object Picker
function onCursorPicked(origin, obj) {
  if (globalThis.blockItem) return;

  object.dispatchEvent({
    type: "get-inventory-item-action",
    id: object.userData.activeInventoryItem,
  });
  const action = object.userData.retrievedItemAction;

  if (action?.action === "harvest-tool" && obj?.isPlant) {
    if (globalThis.harvestTool) {
      globalThis.harvestTool.selectPlantForHarvest(obj);
      return;
    }
  }

  if (!action?.action) {
    if (obj.isPlant && globalThis.harvestTool && globalThis.harvestTool.checkHarvestToolEquipped()) {
      globalThis.harvestTool.selectPlantForHarvest(obj);
      return;
    }
    tryDisplayInfo(origin, obj);
    return;
  }

  if (object.userData.isEmoting)
    object.userData.stopEmote();

  switch (action.action) {
    case "remove-plant":
      tryRemovePlant(action, obj);
      break;
    case "harvest-tool":
      if (globalThis.harvestTool && obj?.isPlant) {
        globalThis.harvestTool.selectPlantForHarvest(obj);
      }
      break;
    default:
      break;
  }
}

// COOP MODE----Check for invisible coop proxy plants and return the hit plant
function checkInvisiblePlantsForShovel(action) {
  if (!globalThis.interactables) return null;

  // Find invisible coop proxy plants
  const coopPlants = globalThis.interactables.filter(item =>
    item.isPlant && item.userData?.isCoopProxy
  );

  if (coopPlants.length === 0) return null;

  // Temporarily make visible for raycasting
  const visibilityMap = new Map();
  coopPlants.forEach(plant => {
    visibilityMap.set(plant, plant.visible);
    plant.visible = true;
    plant.traverse(child => {
      if (child.isMesh || child.isObject3D) {
        visibilityMap.set(child, child.visible);
        child.visible = true;
      }
    });
  });

  // Raycast
  raycaster.setFromCamera(pointer, camera);
  raycaster.layers.enableAll();
  const intersects = raycaster.intersectObjects(coopPlants, true);

  // Restore visibility immediately
  visibilityMap.forEach((wasVisible, obj) => {
    obj.visible = wasVisible;
  });

  if (intersects.length > 0) {
    let rootPlant = intersects[0].object;
    while (rootPlant && !rootPlant.isPlant && rootPlant.parent) {
      rootPlant = rootPlant.parent;
    }
    if (rootPlant && rootPlant.isPlant) {
      return rootPlant;
    }
  }

  return null;
}
//#endregion

function tryDisplayInfo(origin, obj) {
  // Check if it can display info
  if (!obj.userData.displayInfo && !origin.userData.displayInfo) return;

  let pick = undefined;

  if (obj.userData.displayInfo) pick = obj;
  else if (origin.userData.displayInfo) pick = origin;

  if (pick) {
    EventBus.instance.send("toggle-item-info", {
      toggle: true,
      informationData: pick.userData.informationData,
    });
  }
}

function evaluateAction() {
  if (globalThis.blockItem) return;

  // Additional mobile-specific check to prevent accidental item use
  if (globalThis.isMobile && globalThis.blockUseItemOnTouch) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now < globalThis._blockUseItemUntil) {
      return;
    }
  }

  object.dispatchEvent({
    type: "get-inventory-item-action",
    id: object.userData.activeInventoryItem,
  });
  const action = object.userData.retrievedItemAction;

  if (!action?.action) return;

  if (object.userData.isEmoting)
    object.userData.stopEmote();

  switch (action.action) {
    case "plant-seed":
      tryPlant(action);
      break;
    case "teleport-to-location":
      tryTeleport(action);
      break;
    case "place-egg":
      tryPlant(action);
      break;
    case "place-pet":
      tryPlacePet(action);
      break;
    case "water-plant":
      tryWaterPlant(action);
      break;
    case "roll-seed":
      tryRollSeed(action);
      break;
    default:
      break;
  }
}

function createDetectionSphere(position) { }
//#region Actions
const raycaster = new THREE.Raycaster();
const tempPos = [];
function tryPlant(action) {
  if (!object.userData.activeItemId) return;

  const filteredItemId = object.userData.activeItemId
    .match(/[A-Za-z]+/gm)[0]
    .toLowerCase();
  if (filteredItemId !== "seed" && filteredItemId !== "egg") return;

  raycaster.setFromCamera(pointer, camera);
  raycaster.layers.enableAll();
  const plotTargets = object.userData.plotTarget;
  const intersects = raycaster.intersectObjects(plotTargets, true);

  if (!intersects[0]) return;

  const worldCoord = intersects[0].point;

  detectionSphere.center.copy(worldCoord);

  const plantsAndEggs = getPlantsAndEggs();
  if (checkNearby(plantsAndEggs, tempPos, filteredItemId)) return; // IF THERE ARE PLANTS OR EGGS TOO CLOSE TO WHERE THE PLAYER CLICKED TO PLANT, RETURN

  tempPos.push({ position: worldCoord.clone() });

  const localCoord = intersects[0].object.worldToLocal(worldCoord.clone());

  // const fieldId = Number(localStorage.getItem('fieldId'));
  // if ( fieldId % 2 !== 0 ) flipX = -1;
  // localCoord.set(localCoord.x * flipX, localCoord.y, localCoord.z);

  if (action.action === "plant-seed") plant(action, intersects, worldCoord, localCoord, plotTargets);
  else placeEgg("place-egg", intersects, worldCoord, localCoord, plotTargets);
}

function getPlantsAndEggs() {
  const matches = [];

  scene.traverse((obj) => {
    if (!!obj.isPlant || !!obj.isEgg) {
      matches.push(obj);
    }
  });

  return matches;
}

function checkNearby(obj, tempPos, filteredItemId) {
  obj = obj.concat(tempPos);

  if (filteredItemId === "seed") detectionSphere.radius = plantDetectionRadius;
  else detectionSphere.radius = eggDetectionRadius;

  for (let i = 0; i < obj.length; ++i) {
    if (
      "position" in obj[i] &&
      detectionSphere.containsPoint(obj[i].position)
    ) {
      console.warn("Warning: Planting close to another plant ");
      return true;
    }
  }

  return false;
}
let inventoryTimeout;
let pendingPlants = 0; //  added to track how many plants are in-planting stage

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
    console.error('>>>[UseItem] Error checking cooperative mode:', error);
    return false;
  }
}

function getGardenIdFromPlotIndex(plotIndex, isCoopMode) {
  if (!isCoopMode) return undefined;
  return Math.floor(plotIndex / 6) + 1;
}

async function plant(action, intersects, worldCoord, localCoord, plotTargets) {
  const variantMap = player.petBuff.variantChanceMultiplierMap;
  const iterator = variantMap.entries();
  let variantChanceMultiplier = 1;

  for (let i = 0; i < variantMap.size; i++) {
    const data = iterator.next().value;
    const pet = data[0];
    const value = data[1];
    if (worldCoord.distanceToSquared(pet.position) <= (value.distance * value.distance)) {
      variantChanceMultiplier *= value.multiplier;
    }
  }

  const rotationY = Math.random() * (Math.PI * 2);
  const frontendPlotIndex = plotTargets.indexOf(intersects[0].object);

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  const actionData = {
    userId: globalThis.userModel._id,
    inventoryItemId: object.userData.activeInventoryItem,
    seedId: object.userData.activeItemId,
    plotIndex: frontendPlotIndex,
    plantCoordinates: { x: localCoord.x, y: localCoord.y, z: localCoord.z },
    plantRotation: { x: 0, y: rotationY, z: 0 },
    variantChanceMultiplier,
    inviteCode: inviteCode,
    gardenId: gardenId
  };

  const _data = { action: action.action, actionData };

  stock = stock ?? 0;

  // Prevent over-planting but allow instant planting UI (Spamming issue)
  if (stock - pendingPlants <= 0) {
    console.warn("Not enough seeds to plant");
    return;
  }

  pendingPlants++;
  stock--;

  const initialSeedClone = initialSeed.clone();
  game.addObject(initialSeedClone);
  initialSeedClone.visible = true;
  initialSeedClone.position.set(worldCoord.x, worldCoord.y + 0.02, worldCoord.z);

  plantAudio?.stop();
  plantAudio?.play();

  performGameAction(_data)
    .then((result) => {
      if (result.success) {
        const data = {
          id: result.data.plant._id.toString(),
          plantId: result.data.plant.plantId,
          name: result.data.plant.name,
          point: worldCoord,
          plantRotation: { x: 0, y: rotationY, z: 0 },
          size: result.data.plant.overgrowthFactor,
          plantGrowthTime: result.data.plant.plantGrowthTime,
          cropGrowthTime: result.data.plant.cropGrowthTime,
          growthMultiplier: 1,
          fruitCount: result.data.plant.maxCropCount,
          crops: result.data.plant.crops,
          isSingleHarvest: result.data.plant.isSingleHarvest,
          plotIndex: actionData.plotIndex,
          initialSeed: initialSeedClone,
          rarity: result.data.plant.rarity,
          density: result.data.plant.density
        };

        // Delay to avoid multiple updates if player spam plant
        // clearTimeout(inventoryTimeout);
        // inventoryTimeout = setTimeout(() => {
        //   globalThis.updateUserWholeInventory(result.data.inventory);
        // }, 100);

        if (result.data?.inventory) {
          globalThis.updateUserWholeInventory(result.data.inventory);
        }

        if (globalThis.ftueProgress) EventBus.instance.send("ftue.plantSeed");
        EventBus.instance.send("use-item.plant-seed", data);

        // Broadcast use setplayerData!
        if (game.multiplayerState && coopMode) {
          const changeData = {
            action: 'plant',
            plantId: result.data.plant._id?.toString() || data.id,
            timestamp: Date.now()
          };
          game.multiplayerState.setPlayerData('CoopPlantChange', JSON.stringify(changeData));
        }
      } else {
        if (result.code === 'FARM_PLANT_EXCEED_DENSITY_LIMIT') {
          EventBus.instance.send("show-announcement-notif", { id: "full-farm", notif: "Your garden is too full!", type: "error", isStackable: false });
        }
        initialSeedClone.visible = false;
        game.removeObject(initialSeedClone);
        stock++;
      }

      tempPos.length = 0;
    })
    .catch((err) => {
      initialSeedClone.visible = false;
      game.removeObject(initialSeedClone);
      stock++;
    })
    .finally(() => {
      pendingPlants--;
    });
}

let pendingEggs = 0;
async function placeEgg(action, intersects, worldCoord, localCoord, plotTargets) {

  const rotationY = Math.random() * (Math.PI * 2);
  const frontendPlotIndex = plotTargets.indexOf(intersects[0].object);

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  const actionData = {
    userId: globalThis.userModel._id,
    inventoryItemId: object.userData.activeInventoryItem,
    eggId: object.userData.activeItemId,
    position: { x: localCoord.x, y: localCoord.y, z: localCoord.z },
    rotation: { x: 0, y: rotationY, z: 0 },
    plotIndex: frontendPlotIndex,
    inviteCode: inviteCode,
    gardenId: gardenId
  };

  const _data = { action, actionData };

  stock = stock ?? 0;

  // Prevent egg spamming
  if (stock - pendingEggs <= 0) {
    console.warn("Not enough eggs to place");
    return;
  }

  pendingEggs++;
  stock--;


  performGameAction(_data)
    .then((result) => {
      if (result.success) {
        const data = {
          id: result.data.egg._id,
          eggId: result.data.egg.eggId,
          position: worldCoord,
          rotation: { x: 0, y: rotationY, z: 0 },
          scale: result.data.egg.scale,
          plotIndex: actionData.plotIndex,
          placedAt: result.data.egg.placedAt,
          rarity: result.data.egg.rarity,
          timeToHatch: result.data.egg.timeToHatch,
        };

        if (result.data?.inventory) {
          globalThis.updateUserWholeInventory(result.data.inventory);
        }

        EventBus.instance.send("use-item.place-egg", data);
      } else {
        stock++;
        if (result.code === 'PET_ADD_TO_FARM_FAILED') {
          EventBus.instance.send("show-announcement-notif", {
            id: "full-eggs",
            notif: "You already have max eggs (3/3) in your farm!",
            type: "error",
            isStackable: true
          });
        }
      }
    })
    .catch(() => {
      stock++;
    })
    .finally(() => {
      pendingEggs--;
      tempPos.length = 0;
    });
}

function tryPlacePet(action) {
  if (!object.userData.activeItemId) return;

  const filteredItemId = object.userData.activeItemId
    .match(/[A-Za-z]+/gm)[0]
    .toLowerCase();
  if (filteredItemId !== "pet") return;

  raycaster.setFromCamera(pointer, camera);
  raycaster.layers.enableAll();
  // Use plotTargets, not fieldArea
  const plotTargets = object.userData.plotTarget;
  const intersects = raycaster.intersectObjects(plotTargets, true);

  if (!intersects[0]) return;

  const worldCoord = intersects[0].point;

  detectionSphere.center.copy(worldCoord);

  // Get localCoord from the plot target object
  const localCoord = intersects[0].object.worldToLocal(worldCoord.clone());

  placePet(action, worldCoord, intersects, plotTargets, localCoord);
}

let pendingPets = 0;

async function placePet(action, worldCoord, intersects, plotTargets, localCoord) {

  // Get plotIndex if available (for cooperative mode)
  let frontendPlotIndex = undefined;
  let gardenId = undefined;
  let inviteCode = null;

  if (intersects && plotTargets && intersects[0]) {
    frontendPlotIndex = plotTargets.indexOf(intersects[0].object);
    const coopMode = await isCooperativeMode();
    inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
    gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);
  }

  const actionData = {
    userId: globalThis.userModel._id,
    inventoryItemId: object?.userData?.activeInventoryItem ?? null,
    id: !action.customData ? null : action?.customData?.id,
    scale: !action?.customData
      ? { x: 0.01, y: 0.01, z: 0.01 }
      : action.customData.scale,
    petId: object.userData?.activeItemId,
    age: action?.customData?.age ?? 1,
    exp: action?.customData?.exp ?? 0,
    food: action?.customData?.food ?? 1000,
    inviteCode: inviteCode,
    gardenId: gardenId,
    plotIndex: frontendPlotIndex
  };

  const _data = {
    action: action.action,
    actionData: actionData,
  };

  // Prevent pet spamming
  stock = stock ?? 0;
  if (stock - pendingPets <= 0) {
    console.warn("Not enough pets to place");
    return;
  }

  pendingPets++;
  stock--;

  performGameAction(_data)
    .then((result) => {
      if (result.success) {
        const data = {
          id: result.data?.petData?.pet?._id ?? `PET_INSTANCE_ID_NOT_FOUND_${Date.now()}`,
          petId: result.data?.petData?.pet?.petId ?? `PET_ID_NOT_FOUND_${Date.now()}`,
          position: { x: worldCoord.x, y: worldCoord.y, z: worldCoord.z },
          scale: result.data?.petData?.pet?.scale ?? { x: 0.0001, y: 0.0001, z: 0.0001 },
          age: result.data?.petData?.pet?.age ?? 1,
          exp: result.data?.petData?.pet?.exp ?? 0,
          food: result.data?.petData?.pet?.food ?? 1000,
          normalizedExp: result.data?.petData?.pet?.normalizedExp ?? 0,
          normalizedToNextAge: result.data?.petData?.pet?.normalizedToNextAge ?? 20,
          totalFood: result.data?.petData?.pet?.totalFood ?? 1000,
          lastUpdated: result.data?.petData?.pet?.lastUpdated ?? Date.now(),
          rarity: result.data?.petData?.pet?.rarity ?? 'common',
          buff: result.data?.petData?.pet?.buff ?? 'BUFF',
          plotIndex: frontendPlotIndex, // Pass plotIndex so pet can store plot center for movement (avoid wandering outside garden)
        };

        globalThis.updateUserWholeInventory(result.data.inventory);
        EventBus.instance.send("use-item.place-pet", data);
      } else {
        stock++;
        if (result.code === 'PET_ADD_TO_FARM_FAILED') {
          EventBus.instance.send("show-announcement-notif", {
            id: "full-pets",
            notif: "You already have max pets (3/3) in your farm!",
            type: "error",
            isStackable: true
          });
        }
      }
    })
    .catch(() => {
      stock++;
    })
    .finally(() => {
      pendingPets--;
    });
}

function tryRemovePlant(removalData, plantObj) {
  if (!plantObj.isPlant) return;

  plantObj.dispatchEvent({ type: "action.remove-plant" });
}

function tryWaterPlant(wateringData) {
  raycaster.setFromCamera(pointer, camera);
  raycaster.layers.enableAll();
  const plotTargets = object.userData.plotTarget;
  const intersects = raycaster.intersectObjects(plotTargets, true);

  if (!intersects[0]) return;

  const worldCoord = intersects[0].point;
  detectionSphere.center.copy(worldCoord);
  detectionSphere.radius = waterDetectionRadius * 0.275;

  const plants = scene.getObjectsByProperty("isPlant", true);
  let hasWateredAPlant = false;
  for (let i = 0; i < plants.length; i++) {
    if (
      "position" in plants[i] &&
      detectionSphere.containsPoint(plants[i].position)
    ) {
      plants[i].dispatchEvent({
        type: "action.water-plant",
        inventoryItemId: object.userData.activeInventoryItem,
      });
      hasWateredAPlant = true;
    }
  }

  if (hasWateredAPlant) {
    wateringCanVFX.visible = true;
    wateringCanVFX.dispatchEvent({ type: 'vfx.toggle', toggle: true });
    wateringCanAudio?.stop();
    wateringCanAudio?.play();
    rafDelayFunc(1000).then(() => {
      wateringCanVFX.visible = false;
      wateringCanVFX.dispatchEvent({ type: 'vfx.toggle', toggle: false });
      wateringCanAudio?.stop();
    });
    showWetEffect(worldCoord, detectionSphere.radius);
  }
}

function showWetEffect(worldCoord, radius) {
  if (!wetEffectObject) return;

  // Remove last effect to avoid spamming
  if (lastWetEffect) scene.remove(lastWetEffect);

  const effect = wetEffectObject.clone();
  effect.visible = true;
  effect.position.set(worldCoord.x, worldCoord.y + 0.02, worldCoord.z);
  const scaleValue = radius * 0.30;
  effect.scale.set(radius, 0.05, radius);

  scene.add(effect);
  lastWetEffect = effect;

  //multiplayer sync wet effect..
  if (ms) {
    const data = {
      position: { x: worldCoord.x, y: worldCoord.y, z: worldCoord.z },
      radius: radius
    };
    ms.setPlayerData("wetEffect", JSON.stringify(data));
  }

  setTimeout(() => {
    scene.remove(effect);
    if (lastWetEffect === effect) lastWetEffect = undefined;
  }, 2500);
}

function showWetEffectForMultiplayer(worldCoord, radius, playerId) {
  if (!wetEffectObject) return;

  const effectId = `wetEffect_${playerId}`;
  const existingEffect = scene.getObjectByName(effectId);
  if (existingEffect) scene.remove(existingEffect);

  const effect = wetEffectObject.clone();
  effect.name = effectId;
  effect.visible = true;
  effect.position.set(worldCoord.x, worldCoord.y + 0.02, worldCoord.z);
  const scaleValue = radius * 0.30;
  effect.scale.set(radius, 0.05, radius);

  scene.add(effect);

  setTimeout(() => {
    scene.remove(effect);
  }, 2500);
}

function onPlayerDataChanged(_player, _key) {
  if (_key === "wetEffect" && _player.uuid !== player.uuid) {
    const data = JSON.parse(_player.data.get(_key));
    showWetEffectForMultiplayer(data.position, data.radius, _player.uuid);
  }
}

function onPlayerRemoved(_player) {
  const effectId = `wetEffect_${_player.uuid}`;
  const effect = scene.getObjectByName(effectId);
  if (effect) {
    scene.remove(effect);
  }
}

function tryTeleport(teleportAction) {
  let point;
  let triggerInteract = false;
  switch (teleportAction.customData.location) {
    case "tool-shop":
      point = globalThis.toolTeleportPos;
      triggerInteract = true;
      break;
  }
  const { x, y, z } = point;
  scene.getObjectByProperty("uuid", object.uuid).position.set(x, y, z);
  const pos = new THREE.Vector3(x, y, z);
  physics.setPlayerPosition(object.uuid, pos);
  const characterBehaviors = game.behaviorManager.getTargetBehaviorsById(game.player, "character");
  const characterBehavior = characterBehaviors[0];
  characterBehavior.setAngle(Math.PI * 2);

  const currentAnimation =
    typeof object.userData.animation === "string"
      ? object.userData.animation
      : object.userData.animation?.action._clip.name;

  if (currentAnimation !== "Idle") {
    game.physics.setCurrentAnimation(playerUuid, "Idle");
    game.behaviorManager.sendEventToObjectBehaviors(game.player, "character.stopClimbing");
  }

  object.dispatchEvent({ type: "camera.rotate-to-tool" });

  if (triggerInteract) {
    globalThis.pendingTeleportInteract = true;
    globalThis.rafDelay(500).then(() => {
      //EventBus.instance.send("remote-interact");
      try {
        gearShop.dispatchEvent({ type: 'action.talk', talk: true });
        globalThis.canInteract = false;
        globalThis.pendingTeleportInteract = false;
      } catch (err) {
        console.warn('[Teleporting]: Gear Shop object might be missing in the Use Item Script Properties.', err);
      }
    });
  }

  const actionData = {
    inventoryItemId: object.userData.activeInventoryItem,
  };

  const data = {
    action: teleportAction.action,
    actionData: actionData,
  };

  performGameAction(data).then((result) => {
    if (!result.success) {
      console.error(result);
      return;
    }

    globalThis.updateUserWholeInventory(result.data);
  });
}

function tryRollSeed(action) {

  const actionData = {
    userId: globalThis.userModel._id,
    inventoryItemId: object.userData.activeInventoryItem,
    id: !action.customData ? 'PACK0001' : action.customData.id,
  };

  const _data = {
    action: action.action,
    actionData: actionData,
  };

  performGameAction(_data).then((result) => {
    if (result.success) {
      const data = {
        seeds: result.data.data.oddsData,
        reward: result.data.data.reward,
        inventory: result.data.data.inventory.addData
      };

      globalThis.updateUserWholeInventory(result.data.data.inventory.removeData);
      EventBus.instance.send("toggle-seed-pack", { toggle: true, data: data });
    }
  });

}

//#endregion

function onUseItem(response) {
  if (!response.success) {
    console.error(response);
    return;
  }

  return response;
}

//region API
async function performGameAction(body) {
  return new Promise((resolve, reject) => {
    player.userData.sendWsMessage("api:game:action", body, (response) => {
      if (!response.success && response.code !== "FARM_PLANT_EXCEED_DENSITY_LIMIT") console.error(response);

      resolve(response);
    });
  });
}
//#endregion

const rafDelayFunc = (ms) => {
  return new Promise((resolve) => {
    let start;
    function step(timestamp) {
      if (!start) start = timestamp;
      timestamp - start >= ms ? resolve() : requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
};

async function loadAudio() {
  const [
    plant,
    wateringCan,
    shovel
  ] = await Promise.all([
    globalThis.loadSound("SFX_PLANT", "Crop_Plant", "sfx", false),
    globalThis.loadSound("SFX_WATERING_CAN", "plant watering", "sfx", false),
    globalThis.loadSound("SFX_SHOVEL", "Trash Basket", "sfx", false)
  ]);

  plantAudio = plant;
  wateringCanAudio = wateringCan;
  shovelAudio = shovel;

  player.userData.playShovelAudio = () => {
    shovelAudio.stop();
    shovelAudio.play();
  }
}
