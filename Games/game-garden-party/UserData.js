let userData;
let object;
let game;
let behaviorId;
let multiplayerState;

const fashionPartsNames = ["Body_v0", "Shirt_v0", "Overalls_v0", "Shoes_v0", "Body_v0_2", "Elon_Shirt", "Elon_Pants", "Elon_Shoe", "Body_v0_3", "Kim_Shirt", "Kim_Pants", "Kim_Gloves", "Kim_Boots", "Body_v0_1", "Trump_Suit", "Trump_Pants", "Trump_Shoes", "Body_v0_4", "Fashion_v4_Clothes", "Fashion_v4_Shoes", "Body_v0_5", "Fashion_v5_Shirt", "Fashion_v5_Pants", "Fashion_v5_Socks", "Fashion_v5_Shoes", "Body_v0_6", "Fashion_v6_Clothes", "Fashion_v6_Shoes", "Body_v0_7", "Fashion_v7_Shirt", "Fashion_v7_Pants", "Fashion_v7_Pocket", "", "Fashion_v7_Shoes", "Body_v0_8", "Fashion_v8_Clothes", "", "", "", "Fashion_v8_Shoes", "Body_v0_9", "Fashion_v9_Clothes", "", "", "", "Fashion_v9_Shoes", "Body_v0_10", "Fashion_v10_clothes", "", "", "", "Fashion_v10_Shoes", "Body_v0_11", "Fashion_v11_Clothes", "Fashion_v11_Legs", "Fashion_v11_Shoes", "Body_v0_12", "Fashion_12_Clothes", "Fashion_12_Shoes", "Body_v0_13", "Fashion_v13_Clothes", "Fashion_v13_Shoes", "Body_v0_14", "Fashion_v14_Clothes", "Fashion_v14_Shoes", "Fashion_v15_Clothes", "Fashion_v15_Gloves", "Fashion_v15_Shoes", "", "Fashion_v16_Clothes", "Fashion_v16_Shoes", "Body_v0_15", "Fashion_v17_Clothes", "Fashion_v17_Shoes", "Body_v0_9_1", "Body_v0_8_1"]
const glassesPartsNames = ["Glass_v0_Clear", "Glass_v0_Tinted", "Glass_v1_Clear", "Glass_v1_Tinted", "Glass_v2_Clear", "Glass_v2_Tinted", "Glass_v3_Clear", "Glass_v3_Tinted", "Glass_v4_Clear", "Glass_v4_Tinted", "Glass_v5_Clear", "Glass_v5_Tinted", "Mask_v1", "Mask_v2", "Mask_v3"];
const beardsPartsNames = ["Beard_v0", "Beard_v1", "Beard_v2", "Beard_v4", "Beard_v5", "Beard_v6"];
const hairPartsNames = ["Hair_v0", "Hair_v1", "Hair_v2", "Hair_v3", "Hair_v4", "Hair_v5", "Hair_v6", "Hair_v7", "Hair_v8", "Hair_v9", "Hair_v10", "Hair_v11", "Hair_v12", "Hair_v13", "Hair_v14", "Hair_v15", "Hair_v16", "Hair_v17", "Hair_v18", "Hair_v20", "Hair_v21", "Hair_v22", "Hair_v23", "Hair_v24", "Hair_v30", "Hat_v0", "Hat_v1", "Hat_v2", "Hat_v3", "Hat_v4", "Hat_v5", "Hat_v6", "Hat_v7", "Hat_v8", "Hat_v9", "Hat_v10", "Hat_v11", "Hat_v12", "Hat_v13", "Hat_v14", "Hat_v15", "Hat_v16"]
const customizationPartsNames = [...fashionPartsNames, ...glassesPartsNames, ...beardsPartsNames, ...hairPartsNames];
// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  multiplayerState = _game.multiplayerState;
  globalThis.userModel = undefined;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  object = game.player;
  const uuidMap = [];

  for (const part of customizationPartsNames) {
    if (part.length < 1) continue;
    const _part = object.getObjectByName(part);
    if (!_part) continue;
    uuidMap.push(_part.uuid);
  }

  object.userData.synchronizeChildren = true;
  behaviorId = this.id;


  object.petBuff = {
    eggHatchMultiplier: 1,
    eggHatchMultiplierMap: new Map(),
    replantChance: 0,
    replantChanceMap: new Map(),
    replantArray: [],
    replantArrayMap: new Map(),
    refundChanceMap: new Map(),
    refundChance: 0,
    variantChanceMultiplierMap: new Map(),
    fastgrowthMultiplierMap: new Map(),
  }

  object.addEventListener("set-user-data", setUserDataEvent);
  object.addEventListener("update-user-currency", updateUserCurrencyEvent);

  object.userData.updateAppearanceData = updateAppearanceData;

  if (multiplayerState) {
    multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
    multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
    multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
    setupInteractablePlayersInRoom();
  }

  // Subscribe to account switch events
  EventBus.instance.subscribe("account:switch:clear:interactables", onClearOldSlotInteractables);
  EventBus.instance.subscribe("account:switch:reload:interactables", onReloadNewSlotInteractables);
}

function setupInteractablePlayersInRoom() {
  const playerInRoom = multiplayerState.getPlayers();

  playerInRoom.forEach(p => {
    if (p.uuid === game.player.uuid) return;
    const newPlayer = setupPlayerInteractableData(p);
    if (!newPlayer) return;
    globalThis.interactables.push(newPlayer);
  });
}

function setupPlayerInteractableData(_player) {
  const newPlayer = game.scene.getObjectByProperty('uuid', _player.uuid);
  if (!newPlayer) return undefined;
  newPlayer.userData.interactableData = {
    name: _player.data.get('PlayerName') ?? 'PLAYER',
    action: "Gift (unavailable)",
    interactable: false,
    target: newPlayer,
    offsetPos: {
      x: 0,
      y: 2.7,
      z: 0
    }
  }

  return newPlayer;
}


this.onRemoved = function () {
  object.removeEventListener("set-user-data", setUserDataEvent);
  object.removeEventListener("update-user-currency", updateUserCurrencyEvent);

  // Unsubscribe from account switch events
  EventBus.instance.unsubscribe("account:switch:clear:interactables", onClearOldSlotInteractables);
  EventBus.instance.unsubscribe("account:switch:reload:interactables", onReloadNewSlotInteractables);
}

function onPlayerAdded(_player) {
  playerToAssignToInteractables.add(_player.uuid);
}

const playerToAssignToInteractables = new Set();
function onPlayerDataChanged(_player) {

  if (!playerToAssignToInteractables.has(_player.uuid)) return;
  if (!_player.data.has('PlayerName')) return;

  const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === _player.uuid);
  if (idx === -1) {
    const newPlayer = setupPlayerInteractableData(_player);
    globalThis.interactables.push(newPlayer);
    //globalThis.interactables[idx].userData.interactableData.name = _player.data.get('PlayerName');
    playerToAssignToInteractables.delete(_player.uuid);
  }

}

function onPlayerRemoved(_player) {
  const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === _player.uuid);
  if (idx !== -1) {
    globalThis.interactables.splice(idx, 1);
  }
  playerToAssignToInteractables.delete(_player.uuid);
}

function setUserDataEvent(event) {
  userData = event.userData;
  updateGlobalUserData();
  object.userData.setCustomizableAvatarData(userData.appearance);
  EventBus.instance.send("login.success");
  object.dispatchEvent({ type: "fetch-inventory" });
  EventBus.instance.send("display-currencies");

  // Get fieldId from player slot in multiplayer or loc..
  // Fallback to localStorage if slot is not available yet
  let fieldId;
  if (multiplayerState) {
    const slot = multiplayerState.getSlot();
    fieldId = (slot !== null && slot !== undefined) ? (slot + 1) : localStorage.getItem('fieldId');
  } else {
    fieldId = localStorage.getItem('fieldId');
  }
  if (userData.name.includes("@")) {
    const truncatedName = userData.name.split("@")[0];
    userData.name = truncatedName;
  }

  const billboardCount = 2;
  for (let i = 0; i < billboardCount; i++) {
    const billboard = game.scene.getObjectByName(`Billboard${fieldId}.${i}`);
    if (!billboard) continue;
    billboard.userData.toggleCyclable(true);
  }

  const harvestAll = game.scene.getObjectByName(`Harvest All${fieldId}`);
  if (harvestAll) {
    harvestAll.userData.variable = 'HarvestAll';
    harvestAll.userData.enableHarvestAll();
    globalThis.interactables.push(harvestAll);
  }

  const growAll = game.scene.getObjectByName(`Grow All${fieldId}`);
  if (growAll) {
    growAll.userData.variable = 'GrowAll';
    growAll.userData.enableGrowAll();
    globalThis.interactables.push(growAll);
  }

  setFenceData(fieldId);

  // --- VIP Build --- Add currency
  const targetCurrency = 5_000_000_000_000;
  if (["mark@super.io","nico@dotearth.io"].includes(userData.email) && userData.playcoins < targetCurrency) {
    const addedCurrency = targetCurrency - userData.playcoins;
    game.player.userData.sendWsMessage("api:user:addCurrency", { type: 'playcoin', amount: addedCurrency }, (response) => {
      game.player.dispatchEvent({ type: "update-user-currency", userData: response.data });
    }); 
  }
  // ------------------------------ 

  if (multiplayerState) {
    multiplayerState.setPlayerData('PlayerName', userData.name);
    multiplayerState.setPlayerData('PlayCoins', String(userData.playcoins || 0));
    multiplayerState.setPlayerData('PlayerEmail', userData.email || userData.name || '');
    game.player.userData.setAvatarInformation();

    // Retry setting up interactables for existing players for interactable detection
    globalThis.rafDelay(1000).then(() => {
      setupInteractablePlayersInRoom();
    });
  }
}

//#region Fence Related
let playerFenceGroup;
function setFenceData(fieldId) {
  if (typeof userData.fenceTexture === 'string' || userData.fenceTexture instanceof String)
    userData.fenceTexture = {};

  userData.fenceTexture ??= {};
  userData.fenceTexture.texture ??= "default";
  userData.fenceTexture.color ??= "no-color";

  playerFenceGroup = game.scene.getObjectByName(`PlayerFences_${fieldId}`);

  const fenceEditPoint = game.scene.getObjectByName(`FenceEditPoint${fieldId}`);
  fenceEditPoint.userData.toggleInteractable(playerFenceGroup);

  playerFenceGroup.userData.updateFenceTexture(userData.fenceTexture);
  //object.userData.updateFenceTexture = updateFenceTexture;
  playerFenceGroup.userData.appendStoredTextureToModal();
  EventBus.instance.send("fencemanager.get-multiplayer-fences");
}

//#endregion

//#region Currency Related
function updateUserCurrencyEvent(event) {
  userData.playcoins = event.userData.playcoins;
  userData.playcash = event.userData.playcash;
  updateGlobalUserData();
  EventBus.instance.send("update-currency");
  if (multiplayerState) {
    multiplayerState.setPlayerData('PlayCoins', String(userData.playcoins || 0));
  }
}
//#endregion

function updateAppearanceData(apperanceData) {
  userData.appearance = apperanceData;
  updateGlobalUserData();
  object.userData.setCustomizableAvatarData(apperanceData);
}

function updateGlobalUserData() {
  globalThis.userModel = userData;

  // Initialize if AccountContext is available
  if (globalThis.initializeAccountContext && userData) {
    // Determine main accounID
    const mainAccountId = userData.isSubaccount ? globalThis.mainAccountUserId : (userData._id || userData.id);
    globalThis.initializeAccountContext(userData, mainAccountId);
  }
}

function updateInventoryContent(newContent) {
  object.userData.updateInventoryContent(newContent);
}

function updateWholeInventory(newInventory) {
  object.userData.updateWholeInventory(newInventory);
}

globalThis.updateUserInventoryContent = updateInventoryContent;
globalThis.updateUserWholeInventory = updateWholeInventory;


function onClearOldSlotInteractables(event, data) {
  const oldFieldId = data?.oldFieldId;
  if (!oldFieldId) return;

  console.log(`>>>[UserData] Clearing interactables for old slot: ${oldFieldId}`);

  // Clear Harvest All
  const harvestAll = game.scene.getObjectByName(`Harvest All${oldFieldId}`);
  if (harvestAll) {
    // Remove from interactables
    const harvestIdx = globalThis.interactables.findIndex(interactable => interactable.uuid === harvestAll.uuid);
    if (harvestIdx !== -1) {
      globalThis.interactables.splice(harvestIdx, 1);
    }
    // Hide and disable
    if (harvestAll.userData) {
      harvestAll.visible = false;
      harvestAll.userData.variable = undefined;
    }
  }

  // Clear Grow All
  const growAll = game.scene.getObjectByName(`Grow All${oldFieldId}`);
  if (growAll) {
    // Remove from interactables
    const growIdx = globalThis.interactables.findIndex(interactable => interactable.uuid === growAll.uuid);
    if (growIdx !== -1) {
      globalThis.interactables.splice(growIdx, 1);
    }
    // Hide and disable
    if (growAll.userData) {
      growAll.visible = false;
      growAll.userData.variable = undefined;
    }
  }

  // Clear Fence Edit Point
  const fenceEditPoint = game.scene.getObjectByName(`FenceEditPoint${oldFieldId}`);
  if (fenceEditPoint) {
    // Remove from aiInteractables
    const fenceIdx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === fenceEditPoint.uuid);
    if (fenceIdx !== -1) {
      globalThis.aiInteractables.splice(fenceIdx, 1);
    }
    // Disable interactable
    if (fenceEditPoint.userData) {
      fenceEditPoint.userData.interactable = false;
      fenceEditPoint.userData.canEditFence = false;
      fenceEditPoint.userData.aiInteractableData = undefined;
    }
  }

  // Clear Plot Sign (if it exists as an interactable)
  const plotSign = game.scene.getObjectByName(`PlotSignTeleport${oldFieldId}`);
  if (plotSign) {
    // Remove from interactables if present
    const plotSignIdx = globalThis.interactables.findIndex(interactable => interactable.uuid === plotSign.uuid);
    if (plotSignIdx !== -1) {
      globalThis.interactables.splice(plotSignIdx, 1);
    }
    // Remove from aiInteractables if present
    const plotSignAiIdx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === plotSign.uuid);
    if (plotSignAiIdx !== -1) {
      globalThis.aiInteractables.splice(plotSignAiIdx, 1);
    }
    // Disable interactable
    if (plotSign.userData) {
      plotSign.userData.interactable = false;
    }
  }

  console.log(`>>>[UserData] Cleared interactables for old slot: ${oldFieldId}`);
}

function onReloadNewSlotInteractables(event, data) {
  const newFieldId = data?.newFieldId;
  if (!newFieldId) return;

  console.log(`>>>[UserData] Reloading interactables for new slot: ${newFieldId}`);


  // Enable Harvest All
  const harvestAll = game.scene.getObjectByName(`Harvest All${newFieldId}`);
  if (harvestAll) {
    if (harvestAll.userData && harvestAll.userData.enableHarvestAll) {
      harvestAll.userData.variable = 'HarvestAll';
      harvestAll.userData.enableHarvestAll();

      // Add to interactables if not already present
      const harvestIdx = globalThis.interactables.findIndex(interactable => interactable.uuid === harvestAll.uuid);
      if (harvestIdx === -1) {
        globalThis.interactables.push(harvestAll);
      }
    }
  }

  // Enable Grow All
  const growAll = game.scene.getObjectByName(`Grow All${newFieldId}`);
  if (growAll) {
    if (growAll.userData && growAll.userData.enableGrowAll) {
      growAll.userData.variable = 'GrowAll';
      growAll.userData.enableGrowAll();

      // Add to interactables if not already present
      const growIdx = globalThis.interactables.findIndex(interactable => interactable.uuid === growAll.uuid);
      if (growIdx === -1) {
        globalThis.interactables.push(growAll);
      }
    }
  }

  // Enable Fence Edit Point
  const newPlayerFenceGroup = game.scene.getObjectByName(`PlayerFences_${newFieldId}`);
  const fenceEditPoint = game.scene.getObjectByName(`FenceEditPoint${newFieldId}`);
  if (fenceEditPoint && newPlayerFenceGroup) {
    if (fenceEditPoint.userData && fenceEditPoint.userData.toggleInteractable) {
      fenceEditPoint.userData.toggleInteractable(newPlayerFenceGroup);
    }
  }

  // Ensures newly switched players can detect existing players
  if (multiplayerState) {
    globalThis.rafDelay(500).then(() => {
      setupInteractablePlayersInRoom();
    });
  }

  console.log(`>>>[UserData] Reloaded interactables for new slot: ${newFieldId}`);
}
//#endregion