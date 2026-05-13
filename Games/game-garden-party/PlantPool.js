let object;
let scene;
let game;
let multiplayerState;

let elderPlants = [];
const loadConfirmation = {
  loggedIn: false,
  pooled: false,
}
// Called only once when the behavior is instantiated
this.init = function (_game) {
  if (_game.plantPool) {
    this.update = () => {};
    this.onAdded = () => {};
    this.onRemoved = () => {};
    return;
  }

  _game.plantPool = this;

  game = _game;
  scene = game.scene;
  multiplayerState = _game.multiplayerState;

  loadConfirmation.loggedIn = false;
  loadConfirmation.pooled = false;
}

// Called when the behavior is disposed
this.dispose = function () { }

this.onResumend = function () { }

this.onPaused = function () { }

let plantMap;
// Called when the behavior is added to the target
this.onAdded = function () {

  object = this.target;

  EventBus.instance.subscribe('login.success', tryUpdateField);
  EventBus.instance.subscribe('account:switch:reload-objects', onAccountSwitchReload);
  EventBus.instance.subscribe('account:switch:cleanup:plants', onAccountSwitchCleanup);
  EventBus.instance.subscribe('pool.plant', savePlantPool);
  EventBus.instance.subscribe('use-item.plant-seed', onPlantSeed);
  EventBus.instance.subscribe('gardenElder:load', loadGardenElder);
  EventBus.instance.subscribe('plant:pool:add', addToPool);
  
  if (multiplayerState) {
    multiplayerState.addOnPlayerDataChangedListener(onCooperativePlantChange);
    
    if (multiplayerState.addOnPlayerAddedListener) {
      multiplayerState.addOnPlayerAddedListener(async () => {
        await CoopHandler.onPlayerJoin();
      });
    }
    
    if (multiplayerState.addOnPlayerRemovedListener) {
      multiplayerState.addOnPlayerRemovedListener(async () => {
        // Re-init in case owner left
        await new Promise(resolve => setTimeout(resolve, 300));
        await CoopHandler.init(true);
        await CoopHandler.onPlayerJoin();
      });
    }
  }
}

// Called when the behavior is removed from the target
this.onRemoved = function () {

  EventBus.instance.unsubscribe('login.success', tryUpdateField);
  EventBus.instance.unsubscribe('account:switch:reload-objects', onAccountSwitchReload);
  EventBus.instance.unsubscribe('account:switch:cleanup:plants', onAccountSwitchCleanup);
  EventBus.instance.unsubscribe('use-item.plant-seed', onPlantSeed);
  EventBus.instance.unsubscribe('pool.plant', savePlantPool);
  EventBus.instance.unsubscribe('gardenElder:load', loadGardenElder);
  EventBus.instance.unsubscribe('gardenElder:remove', removeGardenElder);
  EventBus.instance.unsubscribe('plant:pool:add', addToPool);
  
  if (multiplayerState) {
    multiplayerState.removeOnPlayerDataChangedListener(onCooperativePlantChange);
  }
}

// Called every frame to update the behavior
this.update = function (deltaTime) { }

// Called when attributes are updated
this.onAttributesUpdated = function () { }

function savePlantPool(event, data) {

  plantMap = data;
  loadConfirmation.pooled = true;
  processUpdateField();

  EventBus.instance.unsubscribe('pool.plant', savePlantPool);

}

function addToPool(event, data) {
  const toPool = data.toPool;
  if (!toPool?.isPlant) return;
  const plant = plantMap?.get(toPool.userData.plantId.toUpperCase());
  if (!plant) return;
  plant?.pool?.push(toPool);
}

async function poolObject(toPool, count) {

  const plantPool = [];
  for (let i = 0; i < count; i++) {

    const c = await game.cloneObject(toPool);
    
    c.userData.physics.type = "rigidBody";
    c.userData.templateType = "uuid";
    c.userData.template = toPool.uuid;
    c.userData.synchronizeChildren = true;

    plantPool.push(c);
    scene.remove(c);

  }

  return plantPool;

}

function onPlantSeed(event, data) {

  const plant = plantMap.get(data.plantId);

  if (plant.pool.length <= 0) { // If pool is empty

    console.warn('Plant Current Limit Reached...Pooling 10 more');

    const toPool = plant.baseObject; //scene.getObjectByProperty('uuid', plant.baseObjectUUID);
    poolObject(toPool, 10).then((pooled) => {

      plant.pool = pooled;
      plantSeed(data, plant);

    });

    return;

  }

  plantSeed(data, plant);

}

function plantSeed(data, plant) {

  const position = { x: data.point.x, y: data.point.y, z: data.point.z };
  const rotation = { x: data.plantRotation.x, y: data.plantRotation.y, z: data.plantRotation.z };
  const plantObj = plant.pool.shift();

  if (!plantObj) return;

  plant.planted.push(plantObj);

  const plantAttributes = {

    clonedPlantObject: plantObj,
    position: position,
    rotation: rotation,
    plotIndex: data.plotIndex,
    density: data.density

  }

  const plantSetting = {

    id: data.id,
    cropGrowthTime: data.cropGrowthTime,
    growthMultiplier: data.growthMultiplier,
    isSingleHarvest: data.isSingleHarvest,
    growthTime: data.plantGrowthTime,
    fruitCount: data.fruitCount,
    crops: data.crops,
    size: data.size,
    initialSeed: data.initialSeed,
    rarity: data.rarity
  }

  //console.log(`### EVENT RECEIVED. PLANTING SEED AT: (${position.x}, ${position.y}, ${position.z})`);
  addSeed(plantAttributes, plantSetting);

}

function addSeed(data, setting) {

  data.clonedPlantObject.position.set(data.position.x, data.position.y, data.position.z);
  data.clonedPlantObject.rotation.set(data.rotation.x, data.rotation.y, data.rotation.z);
  data.clonedPlantObject.visible = false;
  data.clonedPlantObject.userData.plotIndex = data.plotIndex;
  //data.clonedPlantObject.userData.startPlant();
  game.addObject(data.clonedPlantObject).then(async () => {
    object.dispatchEvent({ type: "gardenDensity:add", density: data.density });
    
    // COOP MODE: Check visibility before spawning plant
    const cooperativeAccountId = await globalThis.getCooperativeAccountId();
    if (cooperativeAccountId) {
      // Force re-initialization to ensure fresh player data
      await CoopHandler.init(true);
      const shouldBeVisible = await CoopHandler.shouldMakeVisible();
      if (!shouldBeVisible) {
        // Non-owner: make invisible before spawnng
        CoopHandler.makeInvisible(data.clonedPlantObject);
      }
    }
    
    data.clonedPlantObject.dispatchEvent({ type: 'plant.start-plant', setting: setting });
  });

}

const position = new THREE.Vector3();
const rotation = new THREE.Vector3();

// In cooperative mode, plants store localPlotIndex which indicates which plot (0-5) within the garden they belong to
function getLocalPlotIndexFromPlant(plantData, plantIndex) {
  // If plant has localPlotIndex stored (cooperative mode), use it
  if (plantData && plantData.localPlotIndex !== undefined && plantData.localPlotIndex !== null) {
    return plantData.localPlotIndex;
  }
  
  // Fallback: use plant index modulo 6 (for backward compatibility with existing plants)
  return plantIndex % 6;
}

function tryUpdateField() {
  loadConfirmation.loggedIn = true;
  processUpdateField();
}

async function processUpdateField() {
  if (!loadConfirmation.loggedIn || !loadConfirmation.pooled) return;

  requestAnimationFrame(async () => {
    const cooperativeAccountId = await globalThis.getCooperativeAccountId();
    const isCoopMode = !!cooperativeAccountId;
    const targetUserId = cooperativeAccountId || null;

    // Initialize CoopHandler
    if (isCoopMode) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await CoopHandler.init(true);
    }

    const result = await getPlantsInField(targetUserId);
    if (!result.success) return;

    const plots = result.data.plots;

    const promises = [];
    for (let i = 0; i < plots.length; i++) {

      let frontendPlotIndex = null; // null ==== use original logic (backend plot index i)
      if (isCoopMode) {
        const backendPlotIndex = i;
        const gardenId = i + 1;
        const frontendPlotBase = (gardenId - 1) * 6;

        for (let j = 0; j < plots[i].length; j++) {
          const plantData = plots[i][j].plant;
          const localPlotIndex = getLocalPlotIndexFromPlant(plantData, j);
          frontendPlotIndex = frontendPlotBase + localPlotIndex;

          promises.push(updateField(plots, i, j, null, true, frontendPlotIndex));
        }
      } else {
        // Non-cooperative mode: use original logic
        for (let j = 0; j < plots[i].length; j++) {
          promises.push(updateField(plots, i, j, null, true, null));
        }
      }

      await Promise.all(promises);

      await new Promise(requestAnimationFrame);

      promises.length = 0;
    }

    if (isCoopMode) {
      // Re-init again ---check
      await CoopHandler.init(true);
      await CoopHandler.onPlayerJoin();
    }

    object.dispatchEvent({ type: "gardenDensity:set", density: result.data.gardenDensity });
    EventBus.instance.send("plants.loaded");

    const activeItem = globalThis.getActiveInventoryItem();
    const isSeedEquipped = activeItem && activeItem.itemData.type === 'seed';
    EventBus.instance.send("gardenDensity:preview", { toggle: isSeedEquipped });
    
  });
}

let isRefreshing = false;
function onAccountSwitchReload() {
  if (isRefreshing) return;
  isRefreshing = true;
  
  // Clean up plants
  onAccountSwitchCleanup();
  setTimeout(() => {
    processUpdateField().finally(() => {
      isRefreshing = false;
    });
  }, 100);
}

// Add a specific plant ---not full reload!
async function addSpecificPlant(plantId) {
  if (!loadConfirmation.loggedIn || !loadConfirmation.pooled) return false;
  
  const cooperativeAccountId = await globalThis.getCooperativeAccountId();
  const isCoopMode = !!cooperativeAccountId;
  const targetUserId = cooperativeAccountId || null;

  if (isCoopMode) {
    // Force re-initialization to ensure fresh data
    await CoopHandler.init(true);
  }

  const result = await getPlantsInField(targetUserId);
  if (!result.success) return false;

  const plots = result.data.plots;
  const plantIdStr = plantId?.toString();
  
  for (let i = 0; i < plots.length; i++) {
    for (let j = 0; j < plots[i].length; j++) {
      const plantData = plots[i][j].plant;
      if (plantData._id?.toString() === plantIdStr) {
        // add
        let frontendPlotIndex = null;
        if (isCoopMode) {
          const gardenId = i + 1;
          const frontendPlotBase = (gardenId - 1) * 6;
          const localPlotIndex = getLocalPlotIndexFromPlant(plantData, j);
          frontendPlotIndex = frontendPlotBase + localPlotIndex;
        }
        
        await updateField(plots, i, j, null, true, frontendPlotIndex);
        
        // Handle visibility for coop mode - make invisible if not plannter
        if (isCoopMode) {
          const shouldBeVisible = await CoopHandler.shouldMakeVisible();
          if (!shouldBeVisible) {
            // Find the plant addedand make it invisible
            const plant = plantMap.get(plantData.plantId);
            if (plant && plant.planted && plant.planted.length > 0) {
              const lastPlant = plant.planted[plant.planted.length - 1];
              if (lastPlant && lastPlant.userData._id === plantIdStr) {
                CoopHandler.makeInvisible(lastPlant);
              }
            }
          }
        }
        
        // Update garden density
        object.dispatchEvent({ type: "gardenDensity:set", density: result.data.gardenDensity });
        
        return true;
      }
    }
  }
  
  return false;
}

// Cop plant changes via multiplayer broadcasts
async function onCooperativePlantChange(_player, _key) {
  // Ignore our own changes
  if (multiplayerState && multiplayerState.player && multiplayerState.player === _player) return;
  
  // Only listen for cooperative plant change broadcasts
  if (_key !== 'CoopPlantChange') return;
  
  const cooperativeAccountId = await globalThis.getCooperativeAccountId();
  if (!cooperativeAccountId) return;
  
  const value = _player.data.get(_key);
  if (!value) return;
  
  try {
    const changeData = JSON.parse(value);
    const { action, plantId, timestamp } = changeData;
    
    if (!plantId) return;
    
    // Debounce: ignore if this is an old message (older than 5 seconds)
    const messageAge = Date.now() - timestamp;
    if (messageAge > 5000) return;
    
    if (action === 'plant') {
      await addSpecificPlant(plantId);
    } else if (action === 'harvestCrop') {
      const cropIndex = changeData.cropIndex;
      await CoopHandler.handleHarvestCrop(plantId, cropIndex);
    } else if (action === 'harvest' || action === 'remove') {
      await CoopHandler.handleRemovePlant(plantId);
    }
  } catch (error) {
    console.error('[PlantPool] Error parsing cooperative plant change:', error);
  }
}

function onAccountSwitchCleanup() {
  if (!plantMap) return;

  // Get spatial hash
  let spatialHashGridBehaviour = null;
  try {
    const spatialHashGridObject = scene.getObjectByName('Spatial Hash Grid');
    if (spatialHashGridObject) {
      const spatialHashGridBehaviours = game.behaviorManager.getTargetBehaviorsById(spatialHashGridObject, "nico.spatialhashgrid");
      spatialHashGridBehaviour = spatialHashGridBehaviours?.[0];
    }
  } catch (error) {
    console.error('[PlantPool] Error getting spatial hash grid:', error);
  }

  // remove all plant objects
  plantMap.forEach((plant, plantId) => {
    if (plant.planted && Array.isArray(plant.planted)) {
      plant.planted.forEach(plantObj => {
        if (plantObj && plantObj.uuid) {
          // Remove all references from interactables (including crop stages)
          // Traverse all children to find crop stages
          if (plantObj.children && plantObj.children.length > 0) {
            plantObj.traverse((child) => {
              const idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === child.uuid);
              if (idx > -1) {
                globalThis.interactables.splice(idx, 1);
              }
            });
          }

          // Remove base plant from interactables
          const basePlantIdx = globalThis.interactables?.findIndex(interactable => interactable.uuid === plantObj.uuid);
          if (basePlantIdx > -1) {
            globalThis.interactables.splice(basePlantIdx, 1);
          }

          // Detach from spatial hash grid (with error handling to prevent physics warnings)
          if (spatialHashGridBehaviour && plantObj.position) {
            try {
              if (plantObj.userData && plantObj.userData.physics) {
                spatialHashGridBehaviour.detach(plantObj, plantObj.position);
              }
            } catch (error) {
            }
          }

          // Remove object from game
          try {
            game.removeObject(plantObj);
          } catch (error) {
          }
        }
      });
      plant.planted = [];
    }
  });

  console.log('[PlantPool] Plants cleaned up');
}

async function updateField(plots, i, j, customPlotTargets = null, interactable = true, frontendPlotIndex = null) {
  const plantData = plots[i][j].plant;
  const plant = plantMap.get(plantData.plantId);

  // Check if this plant already exists (prevent duplicates)
  const plantId = plantData._id?.toString();
  if (plantId && interactable) {
    // Check if plant with this ID already exists in the scene
    const existingPlant = plant.planted.find(p => p.userData._id === plantId);
    if (existingPlant) {
      // Plant already exists, skip creating duplicate
      return;
    }
  }

  if (plant.pool.length <= 0) {
    const toPool = plant.baseObject;
    const newPool = await poolObject(toPool, 10);
    plant.pool = newPool;
  }

  const plantObj = plant.pool.shift();

  // Store plant ID for duplicate prevention
  if (plantId) {
    plantObj.userData._id = plantId;
  }

  //await game.addObject(plantObj);

  if (interactable) {
    plant.planted.push(plantObj);
    globalThis.interactables.push(plantObj);
  }

  // Use provided frontendPlotIndex if available (cooperative mode) else(original logic)
  const actualFrontendPlotIndex = frontendPlotIndex !== null ? frontendPlotIndex : i;
  
  const fieldId = !customPlotTargets ? Number(localStorage.getItem('fieldId')) : 6;
  if (fieldId % 2 === 0) {
    const positionAdjustment = actualFrontendPlotIndex % 2 !== 0 ? 0.5 : -0.5;
    plantData.plantCoordinates.z += positionAdjustment;
    plantData.plantRotation.y += -(Math.PI);
  }

  position.copy(plantData.plantCoordinates);
  rotation.copy(plantData.plantRotation);

  // Get plot target array
  const plotTargetArray = !customPlotTargets ? game.player.userData.plotTarget : customPlotTargets;
  
  // don't exceed plotTarget array bounds
  if (!plotTargetArray || !Array.isArray(plotTargetArray)) {
    console.error(`[PlantPool] Plot target array is invalid`);
    return;
  }
  
  const safePlotIndex = Math.min(actualFrontendPlotIndex, plotTargetArray.length - 1);
  const plotTarget = plotTargetArray[safePlotIndex];

  if (!plotTarget) {
    console.error(`[PlantPool] Plot target not found for index ${actualFrontendPlotIndex} (safe: ${safePlotIndex}, array length: ${plotTargetArray.length})`);
    return;
  }

  plotTarget.localToWorld(position);
  plantObj.position.copy(position);
  plantObj.rotation.set(0, rotation.y, 0, 'XYZ');
  plantObj.visible = true;
  plantObj.userData.plotIndex = actualFrontendPlotIndex;

  await game.addObject(plantObj);

  const plantSetting = {

    id: plantData._id,
    cropGrowthTime: plantData.cropGrowthTime,
    growthMultiplier: plantData.growthMultiplier,
    isSingleHarvest: plots[i][j].isSingleHarvest,
    growthTime: plantData.plantGrowthTime,
    fruitCount: plantData.maxCropCount,
    crops: plantData.crops,
    size: plantData.overgrowthFactor,
    status: plantData.status,
    rarity: plots[i][j].rarity,
    plantedAt: plantData.plantedAt,
    lastUpdated: plantData.lastUpdated,
    interactable: interactable,
  }

  plantObj.dispatchEvent({ type: 'plant.spawn-plant', setting: plantSetting });
  if (!interactable) elderPlants.push(plantObj);
}

async function getPlantsInField(customUserId = null) {

  if (!customUserId) {
    await new Promise((resolve, reject) => {
      game.player.userData.sendWsMessage("api:farm:databaseCorrect", {}, (response) => {
        resolve();
      });
    });
  }

  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:farm:getPlants", {}, (response) => {
      if (!response.success) {
        console.error(response);
        resolve(undefined);
      }

      resolve(response);
    }, customUserId)
  });
}

async function loadGardenElder(event, data) {
  const result = await getPlantsInField(data._id);
  if (!result.success) return;

  EventBus.instance.subscribe('gardenElder:remove', removeGardenElder);
  const plots = result.data.plots;

  const promises = [];
  for (let i = 0; i < plots.length; i++) { // Iterate over all the player plots

    for (let j = 0; j < plots[i].length; j++) { // Iterate over all the plants in the plot

      promises.push(updateField(plots, i, j, data.plotTargets, false));

    }

    await Promise.all(promises);

    await new Promise(requestAnimationFrame);

    promises.length = 0;
  }

}

function removeGardenElder(event, data) {
  for (let i = 0; i < elderPlants.length; i++) {
    if (elderPlants[i]) {
      elderPlants[i].dispatchEvent({ type: 'plant:remove' });
    }
  }
  // clear elder objs
  elderPlants = [];
  console.log('>>>[PlantPool] Garden Elder plants cleared');
}

// ============================================================================
// COOP HANDLER - Manages plant visibility and synchronization in coop mode
// ============================================================================

const CoopHandler = {
  // Track which player is the owner (first player in room)
  ownerPlayerUuid: null,
  isInitialized: false,
  
  async init(forceReinit = false) {
    if (this.isInitialized && !forceReinit) return;
    
    const cooperativeAccountId = await globalThis.getCooperativeAccountId();
    if (!cooperativeAccountId || !multiplayerState) {
      this.isInitialized = true;
      this.ownerPlayerUuid = null;
      return; // Not in coop mode
    }
    
    const localUuid = game.player?.uuid;
    if (!localUuid) {
      console.error('[CoopHandler] No local player UUID found');
      this.isInitialized = true;
      return;
    }
    
    // Retry logic
    let allPlayers = [];
    let attempts = 0;
    const maxAttempts = 5;
    
    while (attempts < maxAttempts) {
      allPlayers = [];
      
      allPlayers.push(localUuid);
      
      // Add other players from the players Map
      if (multiplayerState.players && multiplayerState.players instanceof Map) {
        multiplayerState.players.forEach((player, uuid) => {
          const playerUuid = uuid || player?.uuid;
          if (playerUuid && playerUuid !== localUuid && !allPlayers.includes(playerUuid)) {
            allPlayers.push(playerUuid);
          }
        });
      }
      // falbback option
      if (multiplayerState.getPlayers && typeof multiplayerState.getPlayers === 'function') {
        try {
          const playersArray = multiplayerState.getPlayers();
          if (Array.isArray(playersArray)) {
            playersArray.forEach(p => {
              const playerUuid = (typeof p === 'string') ? p : (p?.uuid || p);
              if (playerUuid && playerUuid !== localUuid && !allPlayers.includes(playerUuid)) {
                allPlayers.push(playerUuid);
              }
            });
          }
        } catch (error) {
          console.error('>>>[CoopHandler] Error in getPlayers():', error);
        }
      }
      
      if (attempts === 0) {
        console.log('>>>[CoopHandler] Attempt', attempts + 1, '- Found players:', allPlayers.length, 'Local:', localUuid);
      }
      
      if (allPlayers.length > 1 || attempts === maxAttempts - 1) {
        break;
      }
      
      // Wait before retrying ---check
      await new Promise(resolve => setTimeout(resolve, 500));
      attempts++;
    }
    
    allPlayers.sort((a, b) => a.localeCompare(b));
    
    if (allPlayers.length > 0) {
      this.ownerPlayerUuid = allPlayers[0];
      console.log('>>>[CoopHandler] Owner determined:', this.ownerPlayerUuid, 'Local player:', localUuid, 'All players:', allPlayers, 'Attempts:', attempts + 1);
    } else {
      // Fallback: if no other players, owneer -
      this.ownerPlayerUuid = localUuid;
      console.log('>>>[CoopHandler] No other players found, local player is owner:', localUuid);
    }
    
    this.isInitialized = true;
  },
  
  isOwner() {
    if (!this.isInitialized) return true;
    if (!this.ownerPlayerUuid) return true;
    
    const localUuid = game.player?.uuid;
    return localUuid === this.ownerPlayerUuid;
  },
  
  async shouldMakeVisible() {
    const cooperativeAccountId = await globalThis.getCooperativeAccountId();
    if (!cooperativeAccountId) return true;
    
    // Force re-init to ensure fresh data
    await this.init(true);
    return this.isOwner();
  },
  

   //Make a plant object invisible (proxy mode for non-owners)
  
  makeInvisible(plantObj) {
    if (!plantObj) return;
    
    // children invisible too ---check
    plantObj.traverse((child) => {
      if (child.isMesh || child.isObject3D) {
        child.visible = false;
      }
    });
    plantObj.userData.isCoopProxy = true;
  },
  

   //Handle player join: re-initialize and adjust vis
 
  async onPlayerJoin() {
    const cooperativeAccountId = await globalThis.getCooperativeAccountId();
    if (!cooperativeAccountId) return; // Not in coop mode
    
    await this.init(true);
    if (!this.isOwner()) {
      // nonOwner joined - plants are invisible
      if (plantMap) {
        plantMap.forEach((plant) => {
          if (plant.planted && Array.isArray(plant.planted)) {
            plant.planted.forEach(plantObj => {
              if (plantObj && !plantObj.userData.isCoopProxy) {
                this.makeInvisible(plantObj);
              }
            });
          }
        });
      }
    } else {
      // Owner joined -plants are visible
      if (plantMap) {
        plantMap.forEach((plant) => {
          if (plant.planted && Array.isArray(plant.planted)) {
            plant.planted.forEach(plantObj => {
              if (plantObj && plantObj.userData.isCoopProxy) {
                plantObj.visible = true;
                plantObj.traverse((child) => {
                  if (child.isMesh || child.isObject3D) {
                    child.visible = true;
                  }
                });
                delete plantObj.userData.isCoopProxy;
              }
            });
          }
        });
      }
    }
  },
  
  // handle charvest
  async handleHarvestCrop(plantId, cropIndex) {
    if (!plantMap) {
      return;
    }
    
    const plantIdStr = plantId?.toString();
    if (!plantIdStr || cropIndex === undefined || cropIndex === null) {
      return;
    }
    
    let foundAndProcessed = false;
    
    plantMap.forEach((plant) => {
      if (plant.planted && Array.isArray(plant.planted)) {
        plant.planted.forEach((plantObj) => {
          if (!plantObj || !plantObj.userData) return;
          
          const pId1 = plantObj.userData._id?.toString();
          const pId2 = plantObj.userData.plantId?.toString();
          const pId3 = plantObj.userData.id?.toString();
          
          if (pId1 === plantIdStr || pId2 === plantIdStr || pId3 === plantIdStr) {
            foundAndProcessed = true;
            
            try {
              plantObj.dispatchEvent({ 
                type: 'coop:harvest-crop', 
                cropIndex: cropIndex 
              });
              console.log('>>>[CoopHandler] Dispatched crop harvest event:', plantIdStr, 'cropIndex:', cropIndex);
            } catch (error) {
              console.error('>>>[CoopHandler] Error dispatching crop harvest event:', error);
            }
          }
        });
      }
    });
    
    if (!foundAndProcessed) {
      console.log('>>>[CoopHandler] Plant not found for crop harvest:', plantIdStr, 'cropIndex:', cropIndex);
    }
  },
  
// plant removal broadcast
  async handleRemovePlant(plantId) {
    if (!plantMap) {
      return;
    }
    
    const plantIdStr = plantId?.toString();
    if (!plantIdStr) {
      return;
    }
    
    let foundAndRemoved = false;
    
    plantMap.forEach((plant) => {
      if (plant.planted && Array.isArray(plant.planted)) {
        // Find all plants with matching ID
        const plantsToRemove = [];
        plant.planted.forEach((p, index) => {
          if (!p || !p.userData) return;
          
          const pId1 = p.userData._id?.toString();
          const pId2 = p.userData.plantId?.toString();
          const pId3 = p.userData.id?.toString();
          
          if (pId1 === plantIdStr || pId2 === plantIdStr || pId3 === plantIdStr) {
            plantsToRemove.push({ plantObj: p, index: index });
          }
        });
        
        // Remove all matching plants
        plantsToRemove.reverse().forEach(({ plantObj, index }) => {
          foundAndRemoved = true;
          
          try {
            plantObj.dispatchEvent({ type: 'plant:remove' });
          } catch (error) {
            console.error('>>>[CoopHandler] Error dispatching plant:remove event:', error);
          }
          
          if (plantObj.children && plantObj.children.length > 0) {
            plantObj.traverse((child) => {
              if (child && child.uuid) {
                // Remove from interactables array
                let idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === child.uuid);
                while (idx > -1) {
                  globalThis.interactables.splice(idx, 1);
                  idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === child.uuid);
                }
              }
            });
          }
          
          // Remove base plant from interactables
          if (plantObj && plantObj.uuid) {
            let basePlantIdx = globalThis.interactables?.findIndex(interactable => interactable.uuid === plantObj.uuid);
            while (basePlantIdx > -1) {
              globalThis.interactables.splice(basePlantIdx, 1);
              basePlantIdx = globalThis.interactables?.findIndex(interactable => interactable.uuid === plantObj.uuid);
            }
          }
          try {
            const spatialHashGridObject = scene.getObjectByName('Spatial Hash Grid');
            if (spatialHashGridObject) {
              const spatialHashGridBehaviours = game.behaviorManager.getTargetBehaviorsById(spatialHashGridObject, "nico.spatialhashgrid");
              const spatialHashGridBehaviour = spatialHashGridBehaviours?.[0];
              if (spatialHashGridBehaviour && plantObj.position) {
                spatialHashGridBehaviour.detach(plantObj, plantObj.position);
              }
            }
          } catch (error) {
            console.error('>>>[CoopHandler] Error detaching from spatial hash:', error);
          }
          
          // Remove object from game
          try {
            game.removeObject(plantObj);
          } catch (error) {
            console.error('>>>[CoopHandler] Error removing plant object:', error);
          }
          
          // Remove from planted array
          plant.planted.splice(index, 1);
          
          console.log('[CoopHandler] Removed plant:', plantIdStr, 'Type:', plantObj.name, 'Children removed:', plantObj.children?.length || 0, 'Plant IDs:', {
            _id: plantObj.userData._id?.toString(),
            plantId: plantObj.userData.plantId?.toString(),
            id: plantObj.userData.id?.toString()
          });
        });
      }
    });
    
    if (!foundAndRemoved) {
      const allPlantIds = [];
      plantMap.forEach((plant) => {
        if (plant.planted && Array.isArray(plant.planted)) {
          plant.planted.forEach(p => {
            if (p && p.userData) {
              allPlantIds.push({
                _id: p.userData._id?.toString(),
                plantId: p.userData.plantId?.toString(),
                id: p.userData.id?.toString(),
                name: p.name
              });
            }
          });
        }
      });
    }
  },
  
  //plant updates
  async broadcastPlantChange(action, plantId) {
    if (!game.multiplayerState) return;
    
    const cooperativeAccountId = await globalThis.getCooperativeAccountId();
    if (!cooperativeAccountId) return;
    
    try {
      const inviteCode = await game.multiplayerState.getInviteCode();
      if (inviteCode) {
        const coopResponse = await new Promise((resolve) => {
          game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
            inviteCode: inviteCode
          }, (response) => {
            resolve(response);
          });
        });
        
        if (coopResponse?.data?.isEnabled) {
          const changeData = {
            action: action,
            plantId: plantId?.toString(),
            timestamp: Date.now()
          };
          game.multiplayerState.setPlayerData('CoopPlantChange', JSON.stringify(changeData));
        }
      }
    } catch (error) {
      console.error('[CoopHandler] Error broadcasting plant change:', error);
    }
  }
};