//#region Variables
let game;
let scene;
let spatialHashGridBehaviour;

let object;
let isBaseGrowthModelChange;
let isCropGrowthModelChange;
let plantInstanceId;
let gameTick = 0;
let plantTickEvent = new Map();
const plantTick = `plant-tick-${Date.now() + (Math.random() * 1000)}`;
const waterPlantDuration = 5;

let interactable = true;

let basePlant; // 1 object
let crops = []; // Array of crop

let cropName = 'Fruit';

let cropType;
let harvestType;
let basePlantGrowthType;
let cropGrowthType;

let initialSeed;
let basePlantStages = []; // will contain the THREE.Mesh
let cropStages = new Map(); // will contain (index, array) where the array is a THREE.Mesh

let harvested = false;
let isFullGrown = true;
let isBasePlantGrown = false;
let isPlantClimbable = false;

let cropCount = 0; // Same type of plant may produce the different number of crops
let growthTimer = 0;
let basePlantGrowthTime;
let cropGrowthTime;
let growthMultiplier = 1;
let buffGrowthMultiplier = 1;

let instantGrowthMultiplier = 1;
let isInstantGrowthApplied = false;

let currentGrowthTime = 0; // basePlantGrowthTime | cropGrowthTime
let currentGrowthType = undefined; //basePlantGrowthType | cropGrowthType;
let currentStages = []; // basePlantStages | cropStages.get(cropIndex)
let stageIndex = 0;

let interactableUUIDs = new Set();

let plantSize = 0;
let targetScale = 1;

let plantPhysicsAnchorOffset = 0;

let proxyInitialSeed;

// Array of Pets that buffs variant chance
let variantChancePets = [];
// Map that will contain the pet instance id (string) as KEY, and buff (Object) as the VALUE
let petBuffMap = new Map();

let waterBuffMap = new Map();
let waterPlantStart = 0;

let addedThisSession = false;

let growOnStart = false;
//#endregion

// Custom weather mutation metadata
this.init = function (_game) {
  game = _game;
  scene = _game.scene;

  
}

this.onAdded = function () {

  object = this.target;
  object.visible = false;
  object.userData.displayInfo = false;
  object.userData.plantId = this.attributes.plantId;
  object.userData.poolId = this.attributes.plantId;
  isBaseGrowthModelChange = this.attributes.isBaseGrowthModelChange;
  isCropGrowthModelChange = this.attributes.isCropGrowthModelChange;
  cropName = this.attributes.cropName.length > 0 ? this.attributes.cropName : object.name;

  growOnStart = this.attributes?.growOnStart ?? false;

  isPlantClimbable = Array.isArray(object.userData.tags) && object.userData.tags.includes("climbable");

  if (growOnStart) {
    const localProperties = {
      id: object.uuid,
      cropGrowthTime: this.attributes.cropGrowthTime,
      growthMultiplier: this.attributes.growthMultiplier,
      isSingleHarvest: this.attributes.isSingleHarvest,
      growthTime: this.attributes.plantGrowthTime,
      fruitCount: THREE.MathUtils.randFloat(this.attributes.minFruitCount, this.attributes.maxFruitCount),
      crops: this.attributes.crops,
      size: this.attributes.size,
      rarity: this.attributes.rarity,
      initialSeed: undefined,
    }
    spawnNewPlant({ setting: localProperties });
  } else {
    object.removeEventListener('plant.start-plant', spawnNewPlant);
    object.addEventListener('plant.start-plant', spawnNewPlant);
  
    object.removeEventListener('plant.spawn-plant', spawnExistingPlant);
    object.addEventListener('plant.spawn-plant', spawnExistingPlant);
  }

  //Added for fix (workaround) the selectable issue in Plant System
  object.traverse(o => o.userData.isSelectable = true);

}

this.onRemoved = function () {

  globalThis.gameLoops.delete(plantTick);
  object.removeEventListener('plant.start-plant', spawnNewPlant);
  object.removeEventListener('action.harvest-crop', tryHarvest);
  object.removeEventListener('action.remove-plant', tryRemovePlant);
  object.removeEventListener('action.water-plant', tryWaterPlant);
  object.removeEventListener('plant.spawn-plant', spawnExistingPlant);
  object.removeEventListener('batchHarvest:done', onBatchHarvestDone);
  object.removeEventListener('plant:instantGrowth', triggerInstantGrowth);
  object.removeEventListener('plant:remove', onRemovePlant);
  object.removeEventListener('coop:harvest-crop', onCoopHarvestCrop);
  EventBus.instance.unsubscribe('item.enable-selectable', toggleSelectable);

}

this.update = function (deltaTime) {

  if (!interactable) return;

  growPlant(deltaTime);
  if (!!objectToStretch) stretchAnimation(deltaTime);

}

function growPlant(deltaTime) {

  if (isFullGrown) {
    if (isInstantGrowthApplied) disableInstantGrowth();
    return;
  }

  const multipliers = growthMultiplier * buffGrowthMultiplier * game.globalMultiplier * instantGrowthMultiplier;
  const validatedMultiplier = isNaN(multipliers) ? 1 : multipliers;
  growthTimer += (deltaTime * validatedMultiplier);

  // This is to display updated growth percentage
  setPlantInformationData(true);
  currentGrowthType?.plantGrowth(deltaTime);
}

const tickThreshold = 5;
function onPlantTick() {

  gameTick++;
  for (const fn of plantTickEvent.values()) {
    waterBuffMap.forEach((v, k, m) => {
      fn(k, v);
    });
  }

}

function initPlant() {
  object.growthMultiplierMap = new Map();
  object.recomputeGrowthMultiplier = recomputeGrowthMultiplier;

  const spatialHashGridObject = scene.getObjectByName('Spatial Hash Grid');
  const spatialHashGridBehaviours = game.behaviorManager.getTargetBehaviorsById(spatialHashGridObject, "nico.spatialhashgrid");
  spatialHashGridBehaviour = spatialHashGridBehaviours[0];
  if (spatialHashGridBehaviour)
    spatialHashGridBehaviour.insert(object, object.position);

  addedThisSession = true;
}

function setupPlant(plantSetting) {

  const { id, rarity, size } = plantSetting;
  //game.app.physics.updateObjectCollisionShape?.(object);
  plantInstanceId = id;
  // Store plant ID in userData for coop mode
  if (plantInstanceId) object.userData._id = plantInstanceId;
  
  object.isPlant = true;
  object.userData.rarity = rarity;
  object.userData.customMutationMetadata = {};

  const { isSingleCrop, isSingleHarvest } = assignPlantAttributes(plantSetting);
  setPlantTypes(isSingleCrop, isSingleHarvest);

  // Reset to default scale to fix multiple play bug with Frozen VFX
  setSize(object, size);
  plantSize = object.scale.x;
  object.updateMatrixWorld(true);
  plantPhysicsAnchorOffset = object.userData.physics.anchorOffset.y;

  setPlantedListener();
  setInitialSeedTransform();
}

function spawnNewPlant(data) {
  const plantSetting = data.setting;
  initPlant();

  removeProxyInitialSeed(plantSetting.initialSeed);
  assignBasePlantAndCrops(1, 2);
  scaleChildrenToSameHeight();
  setupPlant(plantSetting);

  initializePlant(plantSetting);
  resetPlantGrowthStatus();

  currentStages = basePlantStages;
  currentGrowthType = basePlantGrowthType;
  currentGrowthTime = basePlantGrowthTime;

  object.userData.displayInfo = true;
  setPlantInformationData();

  EventBus.instance.send("toggle-item-info", { toggle: true, informationData: object.userData.informationData });
  EventBus.instance.send("quest:onProgress", { targetName: cropName, type: 'plant-seed', progress: 1 });

  currentGrowthType.computeStageDuration();

  globalThis.gameLoops.set(plantTick, onPlantTick);

  initScale();
  object.visible = true;
}

function spawnExistingPlant(data) {

  const plantSetting = data.setting;
  initPlant();
  assignBasePlantAndCrops(1, 2);
  scaleChildrenToSameHeight();
  setupPlant(plantSetting);

  interactable = plantSetting.interactable;

  const { newStatus, excessTime } = updateBasePlantStatus(plantSetting);
  const statusOver100 = newStatus / 100;

  const clampedStageNumber = THREE.MathUtils.clamp(Math.floor(basePlant.children.length * statusOver100), 0, basePlant.children.length);
  const stageNumber = isBaseGrowthModelChange ? clampedStageNumber - 1 : 0;

  initializePlant(plantSetting, stageNumber, false);

  if (harvestType.type === 'SingleHarvest') {
    const sizeBasedOnStatus = THREE.MathUtils.lerp(0.1, plantSize, statusOver100);
    setSize(object, sizeBasedOnStatus);
  }

  setToStage(basePlantStages, stageNumber);

  if (stageNumber > -1) adjustGroupScaleForChild(stageNumber);
  else initScale();
  
  stageIndex = Math.max(0, Number(stageNumber) || 0);

  globalThis.gameLoops.set(plantTick, onPlantTick);

  object.userData.displayInfo = true;
  object.visible = true;

  if (trySetBasePlantAsGrowing(statusOver100)) { // returns true if BasePlant is not full grown
    setPlantInformationData();
    return;
  }

  initialSeed.visible = false;
  isBasePlantGrown = true;
  setPlantInformationData();

  if (plantSetting.isSingleHarvest) {
    onCropFullGrown(basePlantStages[basePlantStages.length - 1], false);
    isFullGrown = true;
  } else setExistingCrop(plantSetting, excessTime);

}

function updateBasePlantStatus(plantSetting) {
  const {status, crops, isSingleHarvest, lastUpdated, growthTime} = plantSetting;

  if (status >= 100 && (crops.length > 0 || isSingleHarvest)) return { newStatus: 100, excessTime: 0 };

  const statusInTime = growthTime * (status / 100);
  const _lastUpdated = lastUpdated ?? Date.now();
  const elapsedAfterLogOut = (Date.now() - _lastUpdated) / 1000; // ms to s
  const totalTimeElapsed = THREE.MathUtils.clamp(statusInTime + elapsedAfterLogOut, 0, growthTime); // Includes additional multiplier
  const newStatus = THREE.MathUtils.clamp(totalTimeElapsed / growthTime, 0, 1) * 100;
  const excessTime = Math.abs(growthTime - (statusInTime + elapsedAfterLogOut));

  if (status < 100) updatePlantInDB(newStatus); // Update only when not DB status is not 100 yet

  return { newStatus, excessTime };
}

async function updateCropStatus(plantSetting, index) {
  const { crops, cropGrowthTime } = plantSetting;
  const currentStatus = crops[index].status;

  const statusInTime = cropGrowthTime * (currentStatus / 100);
  const lastUpdated = crops[index].lastUpdated ?? Date.now();
  const elapsedAfterLogOut = (Date.now() - lastUpdated) / 1000; // ms to s
  const excessTime = Math.abs(cropGrowthTime - (statusInTime + elapsedAfterLogOut));
  if (currentStatus >= 100) return { newStatus: 100, excessTime: excessTime };

  const totalTimeElapsed = THREE.MathUtils.clamp(statusInTime + elapsedAfterLogOut, 0, cropGrowthTime); // Includes additional multiplier
  const newStatus = THREE.MathUtils.clamp(totalTimeElapsed / cropGrowthTime, 0, 1) * 100;

  await updatePlantInDB(newStatus, crops[index].index);

  return { newStatus, excessTime };
}

//#region SETUP PLANT 
function assignBasePlantAndCrops(basePlantIndex = 0, cropStart = 1) {
  initialSeed = object.children[0];
  basePlant = object.children[basePlantIndex];
  crops = object.children.length > 1 ? object.children.slice(cropStart) : [];
}

function assignPlantAttributes(plantSetting) {
  const {fruitCount, isSingleHarvest, growthTime, cropGrowthTime: _cropGrowthTime, growthMultiplier: _growthMultiplier} = plantSetting;
  const isSingleCrop = fruitCount === 1;

  basePlantGrowthTime = growthTime;
  cropGrowthTime = _cropGrowthTime;
  growthMultiplier = isNaN(_growthMultiplier) ? 1 : _growthMultiplier;
  cropCount = Math.floor(Math.min(fruitCount, crops.length));
  return { isSingleCrop, isSingleHarvest };
}

function setPlantTypes(isSingleCrop, isSingleHarvest) {
  harvestType = isSingleHarvest ? SingleHarvest : MultiHarvest;
  basePlantGrowthType = isBaseGrowthModelChange ? growthModelChange : growthResize;
  cropGrowthType = isCropGrowthModelChange ? growthModelChange : growthResize;
}

function setPlantedListener() {

  object.removeEventListener('weather.add-mutation', handleMutation);
  object.addEventListener('weather.add-mutation', handleMutation);

  object.removeEventListener('action.remove-plant', tryRemovePlant);
  object.addEventListener('action.remove-plant', tryRemovePlant);

  object.removeEventListener('plant:remove', onRemovePlant);
  object.addEventListener('plant:remove', onRemovePlant);

  object.removeEventListener('coop:harvest-crop', onCoopHarvestCrop);
  object.addEventListener('coop:harvest-crop', onCoopHarvestCrop);

  object.removeEventListener('action.water-plant', tryWaterPlant);
  object.addEventListener('action.water-plant', tryWaterPlant);

  EventBus.instance.unsubscribe('item.enable-selectable', toggleSelectable);
  EventBus.instance.subscribe('item.enable-selectable', toggleSelectable);

  object.removeEventListener('plant.start-plant', spawnNewPlant);

  object.removeEventListener('action.harvest-crop', tryHarvest);
  object.addEventListener('action.harvest-crop', tryHarvest);

  object.removeEventListener('batchHarvest:done', onBatchHarvestDone);
  object.addEventListener('batchHarvest:done', onBatchHarvestDone);

  object.removeEventListener('plant.increaseSize', increasePlantSize);
  object.addEventListener('plant.increaseSize', increasePlantSize);

  object.removeEventListener('plant.increaseVariantChance', increaseVariantChance);
  object.addEventListener('plant.increaseVariantChance', increaseVariantChance);

  object.removeEventListener('plant:instantGrowth', triggerInstantGrowth);
  object.addEventListener('plant:instantGrowth', triggerInstantGrowth);
}

function initializePlant(plantSetting, stageNumber = 0, announce = true) {

  basePlantGrowthType.init(basePlant, basePlantStages);

  let index = 0;
  crops.forEach(crop => {
    const stageArray = [];
    cropGrowthType.init(crop, stageArray);
    cropStages.set(index, stageArray);
    ++index;
  });

  harvestType.init(plantSetting, stageNumber, announce);

}
//#endregion

//#region HARVEST TYPES
function buildHarvestNotifPayload(visuals, defaultName, overrides = {}) {
  const fallbackName = (typeof defaultName === "string" && defaultName.trim().length)
    ? defaultName
    : "Crop";
  const visualName = (typeof visuals?.name === "string" && visuals.name.trim().length)
    ? visuals.name
    : fallbackName;
  const safeName = (typeof visualName === "string" && visualName.trim().length)
    ? visualName
    : fallbackName;
  const iconSrc = (typeof visuals?.icon === "string" && visuals.icon.trim().length)
    ? visuals.icon
    : undefined;
  const containerSrc = (typeof visuals?.container === "string" && visuals.container.trim().length)
    ? visuals.container
    : undefined;

  return {
    id: safeName.toLowerCase(),
    icon: iconSrc,
    container: containerSrc,
    item: safeName,
    count: 1,
    ...overrides,
  };
}

const SingleHarvest = {

  init(plantSetting, stageNumber = 0, announce = true) {

    const crops = plantSetting.crops;
    this.type = 'SingleHarvest';

    harvested = false;
    this.cropIndex = -1;

    const growthMutation = crops[0].growthMutation;
    const environmentMutations = crops[0].environmentMutations;

    const mesh = stageNumber >= 0 ? basePlantStages[stageNumber] : basePlantStages[0];

    if (basePlantGrowthType.type === 'GrowthResize') {
      targetScale = plantSize;
    }

    initializeMutations(mesh, growthMutation, environmentMutations, announce);
  },
  async harvest(data) {

    // Single-Harvest
    const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === basePlantStages[basePlantStages.length - 1].uuid);
    if (idx !== -1)
      globalThis.interactables.splice(idx, 1);

    game?.player?.userData?.playHarvestAudio?.();

    EventBus.instance.send('effect.hide', { plant: basePlantStages[0].parent, hide: true });

    if (data.isBatchHarvest) {
      const harvestData = {
        plant: object,
        crop: data.crop,
        stages: undefined,
        stageIndex: -1,
        cropData: {
          id: plantInstanceId,
          plotIndex: object.userData.plotIndex,
          cropIndex: -1,
          sellImmediately: data.sellImmediately,
          valueMultiplier: 1,
          replantChance: computeReplantChance()
        }
      }
      EventBus.instance.send('batchHarvest:add', harvestData);
    } else if (!data.sellImmediately) {
      asyncQueue.enqueue(async () => {
        const result = await harvestCrop();
        this.processHarvest(result, data.crop)
      }
      );
    } else {
      await harvestCrop(-1, true, data.valueMultiplier, data.seller);
    }
  },
  async processHarvest(result, crop) {
    if (!result || !result.success) {

      if (result.code === "INVENTORY_FULL") {
        object.visible = true;
        basePlantStages[basePlantStages.length - 1].parent.visible = true;
        globalThis.interactables.push(basePlantStages[basePlantStages.length - 1]);
        EventBus.instance.send('effect.hide', { plant: basePlantStages[0].parent, hide: false });
        game.player.userData.announceFullInventory();
      }
      return;
    }

    const notifPayload = buildHarvestNotifPayload(result?.data?.visuals, cropName);
    EventBus.instance.send("show-item-get-notif", notifPayload);
    EventBus.instance.send("quest:onProgress", { targetName: cropName, type: 'harvest-crop', progress: 1 });

    // re-pool
    EventBus.instance.send('plant:pool:add', { toPool: object });
    EventBus.instance.send("gardenDensity:reduce", { density: result.data.density });
    EventBus.instance.send('effect.disable', basePlantStages[0].parent);

    adjustListenersOnHarvest();
    game.player.dispatchEvent({ type: 'action.harvested', plantId: object.userData.plantId, crop: crop });

    isFullGrown = false;

    if (globalThis.ftueProgress[0] < 5)
      EventBus.instance.send('ftue.harvest');

    spatialHashGridBehaviour.detach(object, object.position);

    // Store plant ID before removing obj
    const plantIdToBroadcast = object.userData._id || object.userData.plantId || plantInstanceId;
    game.removeObject(object);

    // Broadcast harvest to other players in cooperative mode (use MPsetplayarerDATa)
    if (game.multiplayerState) {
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
          // Broadcast plant change via multiplayer
          const changeData = {
            action: 'harvest',
            plantId: plantIdToBroadcast,
            timestamp: Date.now()
          };
          game.multiplayerState.setPlayerData('CoopPlantChange', JSON.stringify(changeData));
          console.log('>>>[Plant System] Broadcasted harvest:', plantIdToBroadcast);
        }
      }
    }
  },
  async startGrowingCrops() {
    // For single harvest, if this is called, 
    // it means it is full grown since,
    // there are no crops other than the base plant.
    isBasePlantGrown = true;
    isFullGrown = true;
    object.removeEventListener('action.harvest-crop', tryHarvest);
    object.addEventListener('action.harvest-crop', tryHarvest);

    return undefined;

  },
  async handleMutation(mutation, chance, metadata) {
    const result = await tryAddWeatherMutation(mutation, chance, metadata);
    if (!result || !result.success) return;
    if (result.data.length <= 0) return;

    const newMutation = result.data[0].mutation;
    const mutationMetadata = metadata ?? result.data[0].metadata ?? null;
    const mesh = isFullGrown ? basePlantStages[basePlantStages.length - 1] : basePlantStages[Math.max(0, stageIndex - 1)]; // stageIndex is ahead by 1, so we subtract 1

    const mat = mesh.material;
    mutate(newMutation, mesh, mat, true, mutationMetadata);
  }
}

const MultiHarvest = {

  init(plantSetting, stageNumber = 0) {
    this.type = 'MultiHarvest';
    harvested = false;
    this.cropsToGrow = []; // cropIndex of to grow
    this.fullGrownCrops = []; // cropIndex of fullGrown
    this.cropIndex = -1;
    this.isAddingCrops = false;
    this.isHarvestingCrops = false;
    this.queuedHarvest = new Map();
    object.removeEventListener('action.harvest-crop', tryHarvest);
    object.addEventListener('action.harvest-crop', tryHarvest);

    for (let i = 0; i < cropCount; ++i) this.cropsToGrow.push(i);

  },
  async harvest(data) {

    for (let i = 0; i < cropStages.size; ++i) {
      const stages = cropStages.get(i);
      const stageIndex = stages.indexOf(data.crop);

      if (stageIndex < 0) continue;

      // Multi Harvest
      const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === stages[stages.length - 1].uuid);
      if (idx !== -1)
        globalThis.interactables.splice(idx, 1);

      game?.player?.userData?.playHarvestAudio?.();

      EventBus.instance.send('effect.hide', { plant: stages[stageIndex].parent, hide: true });

      if (data.isBatchHarvest) {
        const harvestData = {
          plant: object,
          crop: data.crop,
          stages: stages,
          stageIndex: stageIndex,
          cropData: {
            id: plantInstanceId,
            plotIndex: object.userData.plotIndex,
            cropIndex: i,
            sellImmediately: data.sellImmediately,
            valueMultiplier: 1,
            replantChance: computeReplantChance()
          }
        }
        EventBus.instance.send('batchHarvest:add', harvestData);
      } else if (!data.sellImmediately) {
        this.queuedHarvest.set(stageIndex, async () => {
          const result = await harvestCrop(i);
          this.processHarvest(result, data.crop, i, stages, stageIndex)
        }
        );
        asyncQueue.enqueue(this.queuedHarvest.get(stageIndex));
        this.queuedHarvest.delete(stageIndex);
      } else {
        await harvestCrop(-1, true, data.valueMultiplier, data.seller);
      }
      return;
    }
  },
  async processHarvest(result, crop, cropIndex, stages, stageIndex) {
    if (!result || !result.success) {
      if (result.code === "INVENTORY_FULL") {
        this.isHarvestingCrops = false;
        revertHarvest(crop.parent, stages, stageIndex);
        game.player.userData.announceFullInventory();
      }
      return;
    }

    if (result.data.replanted) {
      this.isHarvestingCrops = false;
      revertHarvest(crop.parent, stages, stageIndex);
      const notifPayload = buildHarvestNotifPayload(result?.data?.visuals, cropName, { source: `A Pet has re-grown the crop: ` });
      EventBus.instance.send("show-item-get-notif", notifPayload);
      return;

    } else {
      const notifPayload = buildHarvestNotifPayload(result?.data?.visuals, cropName);
      EventBus.instance.send("show-item-get-notif", notifPayload);
      EventBus.instance.send("quest:onProgress", { targetName: cropName, type: 'harvest-crop', progress: 1 });
    }

    const fullGrownCropsIndex = this.fullGrownCrops.indexOf(cropIndex);
    if (fullGrownCropsIndex >= 0) this.fullGrownCrops.splice(fullGrownCropsIndex, 1);
    this.cropsToGrow.push(cropIndex);

    const parent = stages[stageIndex].parent;

    parent.parent.userData.environmentMutations = new Set();
    parent.parent.userData.growthMutation = undefined;
    setMutationInfo(parent.parent.userData);

    isFullGrown = false;

    game.player.dispatchEvent({ type: 'action.harvested', plantId: object.userData.plantId, crop: crop });

    EventBus.instance.send('effect.disable', stages[stageIndex].parent);

    this.isHarvestingCrops = false;

    // COOP MODE: Broadcast crop harvest
    if (game.multiplayerState) {
      (async () => {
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
              // Broadcast crop harvest (not entire plant removal)
              const plantIdToBroadcast = object.userData._id || object.userData.plantId || plantInstanceId;
              const changeData = {
                action: 'harvestCrop',
                plantId: plantIdToBroadcast,
                cropIndex: cropIndex,
                timestamp: Date.now()
              };
              game.multiplayerState.setPlayerData('CoopPlantChange', JSON.stringify(changeData));
              console.log('>>>[Plant System] Broadcasted crop harvest:', plantIdToBroadcast, 'cropIndex:', cropIndex);
            }
          }
        } catch (error) {
          console.error('>>>[Plant System] Error broadcasting crop harvest:', error);
        }
      })();
    }

    if (globalThis.ftueProgress[0] < 5)
      EventBus.instance.send('ftue.harvest');

    requestAnimationFrame(async () => {
      if (currentStages.length <= 0) {
        await harvestType.startGrowingCrops();
        resetGrowthTimeAndStageIndex();
      }
    });

  },
  async startGrowingCrops() {
    if (this.fullGrownCrops.length >= cropCount || this.cropsToGrow.length <= 0) {
      isFullGrown = true;
      currentStages = [];
      this.cropIndex = -1;
      return;
    }

    // To make sure that update won't call addCrops multiple times
    if (this.isAddingCrops) return;

    isBasePlantGrown = true;
    this.isAddingCrops = true;
    currentStages = [];

    const variantChanceMultiplier = variantChanceMultiplierCalculation();
    let result;

    if (!growOnStart) {
      result = await addCrops(this.cropsToGrow[0], variantChanceMultiplier);
      if ((!result || !result.success) ) {
        this.isAddingCrops = false;
        console.warn('CURRENT STAGES: ', currentStages.length);
        return;
      }
    } else {
      result = {
        data: {
          growthMutation: Math.random() < 0.1 ? "gold" : undefined,
          scale: {
            x: Math.random() + 1,
          }
        }
      }
    }

    const crop = result.data;
    this.cropIndex = this.cropsToGrow.shift();

    if (this.fullGrownCrops.indexOf(this.cropIndex) === -1)
      this.fullGrownCrops.push(this.cropIndex);

    currentStages = cropStages.get(this.cropIndex);

    initializeMutations(currentStages[0], crop.growthMutation, undefined);

    targetScale = crop.scale?.x ?? 1;

    currentGrowthTime = cropGrowthTime;
    currentGrowthType = cropGrowthType;
    currentGrowthType.reset(currentStages[0].parent);

    currentGrowthType.computeStageDuration();
    this.isAddingCrops = false;

    return result;
  },
  async handleMutation(mutation, chance, metadata) {

    const result = await tryAddWeatherMutation(mutation, chance, metadata);
    if (!result || !result.success) return;

    for (let i = 0; i < result.data.length; i++) {

      const cropIndex = result.data[i].cropIndex;
      const crop = cropStages.get(cropIndex);

      if (result.data.length <= 0) return;

      const newMutation = result.data[i].mutation;
      const mutationMetadata = metadata ?? result.data[i].metadata ?? null;
      const mesh = crop[0];

      const newMat = mesh.material.clone();
      mutate(newMutation, mesh, newMat, true, mutationMetadata);

      mesh.material = newMat;

    }

  }
}
//#endregion

//#region GROWTH TYPES
const growthResize = {
  init(plant, stages) {
    this.type = 'GrowthResize';
    this.isFullGrown = false;
    this.lastStage = 0;
    this.stageDuration = currentGrowthTime / 4;
    const basePlant = plant.children;

    if (basePlant.length < 1) return;
    const plantMesh = basePlant[0].children[0].isMesh ? basePlant[0].children[0] : basePlant[0].children[0].children[0];

    // To avoid sharing material with other parts
    const mat = plantMesh.material.clone();
    plantMesh.material = mat;

    const toReset = crops.length > 0 ? plantMesh.parent : object;
    this.reset(toReset);
    addToStages(plantMesh, stages);
  },
  async plantGrowth(deltaTime) {
    if (currentStages.length <= 0) return;
    if (!currentStages[0].parent.visible) currentStages[0].parent.visible = true;
    if (!currentStages[0].visible) currentStages[0].visible = true;

    let currentResizeTarget = undefined;
    if (harvestType.type === 'SingleHarvest') {
      currentResizeTarget = object;
    } else {
      currentResizeTarget = currentStages[0].parent;
    }

    if (currentResizeTarget.scale.x >= targetScale) { // If basePlant / crop is full size
      this.lastStage = 0;
      currentGrowthType = undefined;
      await onCropFullGrown(currentStages[0]);
      return;
    } else {
      const scaleGrowth = Math.min((growthTimer / currentGrowthTime) * targetScale, targetScale);
      setSize(currentResizeTarget, scaleGrowth);

      if (harvestType.type === 'SingleHarvest') {
        const seedScaleY = 0.02 / object.scale.y;
        const seedScaleXZ = 0.2 / object.scale.x;
        initialSeed.scale.set(seedScaleXZ, seedScaleY, seedScaleXZ);
      }

      const stage = Math.floor(growthTimer / this.stageDuration);
      if (stage > this.lastStage) {
        EventBus.instance.send('effect.update-transform', currentStages[0].parent);
        this.lastStage = stage;
      }
    }

  },
  computeStageDuration() {
    this.stageDuration = currentGrowthTime / 4;
  },
  reset(target) {
    setSize(target, 0.01);
  }
}

const growthModelChange = {
  init(plant, stages) {
    this.type = 'GrowthModelChange';
    this.isFullGrown = false;
    this.lastStage = 0;
    this.stageDuration = 0;
    // To avoid sharing material with other parts
    const baseStages = plant.children;
    let mat;
    traverseBreakable(baseStages[0], c => {
      if (c && c.isMesh) {
        mat = c.material.clone();
        return false;
      }
    });
    for (let i = 0; i < baseStages.length; ++i) {
      const plantMesh = baseStages[i].children[0].isMesh ? baseStages[i].children[0] : baseStages[i].children[0].children[0];
      plantMesh.material = mat;
      addToStages(plantMesh, stages);
    }
  },
  async plantGrowth(deltaTime) {
    if (currentStages.length <= 0) return;

    const stage = Math.floor(growthTimer / this.stageDuration);

    if (stage > this.lastStage) {

      setToStage(currentStages, stageIndex);

      adjustGroupScaleForChild(stageIndex);

      EventBus.instance.send('effect.update-transform', currentStages[stageIndex].parent);
      ++stageIndex;
      this.lastStage = stage;
      if (stageIndex > currentStages.length - 1) {
        this.lastStage = 0;
        currentGrowthType = undefined;
        await onCropFullGrown(currentStages[currentStages.length - 1]);
        return;
      }
    }
  },
  computeStageDuration() {
    this.stageDuration = currentGrowthTime / currentStages.length;
  },
  reset(plantMesh) { }
}
//#endregion

//#region HELPER functions
function removeProxyInitialSeed(proxyInitialSeed) {
  if (!proxyInitialSeed) return;
  proxyInitialSeed.visible = false;
  game.removeObject(proxyInitialSeed);
}

function resetPlantGrowthStatus() {
  isFullGrown = false;
  stageIndex = 0;
  growthTimer = 0;
}

function initScale() {
  object.scale.y = 0.01;
  object.userData.physics.anchorOffset.y = -0.2;
  initialSeed.scale.y = 0.02 / object.scale.y;
}

function setSize(obj, size) {
  if (!obj.isObject3D) return;
  obj.scale.set(size, size, size);
}

function setInitialSeedTransform() {
  const seedScale = initialSeed.scale.x;
  const newScale = seedScale / object.scale.x;
  const newScaleY = initialSeed.scale.y / object.scale.y;
  initialSeed.scale.set(newScale, newScaleY, newScale);
  initialSeed.position.set(0, 0.19, 0); // Just increased from 0.12 to 0.19 to prevent pixelation
  const pos = object.worldToLocal(initialSeed.position);
  initialSeed.position.set(0, pos.y, 0);
}

function addToStages(mesh, stages) {
  stages.push(mesh);
  mesh.parent.visible = false;
}

function setToStage(stages, stageIndex) {
  for (const stage of stages) {
    stage.parent.visible = false;
  }

  if (stageIndex >= 0 && stages.length > 0)
    stages[stageIndex].parent.visible = true;
}

function initializeMutations(mesh, growthMutation, environmentMutations, announce = true) {

  if (!!growthMutation) mutate(growthMutation, mesh, mesh.material, announce);
  else mesh.parent.parent.userData.growthMutation = undefined;

  if (!mesh.parent.parent.userData.environmentMutations) mesh.parent.parent.userData.environmentMutations = new Set();
  if (!!environmentMutations) environmentMutations.forEach((mutation) => { mutate(mutation, mesh, mesh.material, announce); });

}

function mutate(mutation, mesh, mat, announce = true, metadata = null) {

  if (typeof mutation !== 'string') {

    console.error(`mutation is not a String! value: ${mutation} - type: ${typeof mutation}`);
    return;

  }

  let allowAnnounce = false;
  const plant = mesh.parent.parent;
  const mutationKey = mutation.toLowerCase();
  let currentCustomMetadata = null;
  if (metadata && mutationKey.startsWith('custom')) {
    setCustomMutationMetadata(plant, mutationKey, metadata);
    currentCustomMetadata = metadata;
  }
  
  // Preserve gold color and emissive if gold is the growth mutation (unless applying gold itself)
  const isGoldGrowthMutation = plant.userData.growthMutation === 'gold' && mutationKey !== 'gold';
  const isCustomMutation = mutationKey.startsWith('custom');
  const hasGold = plant.userData.growthMutation === 'gold';
  
  // Reset colors for custom mutations to ensure they replace --->>(not additive)
  // Only reset ifs a custom mutation and there's no gold (gold -->priority)
  if (isCustomMutation && !hasGold) {
    mat.emissive.set(0x000000);
    mat.color.set(0xffffff);
  } else if (!isCustomMutation) {
    // For non-custom mutations, reset colors unless gold is present
    mat.emissive.set(0x000000);
    if (!isGoldGrowthMutation) {
      mat.color.set(0xffffff);
    }
  }
  switch (mutationKey) {

    case 'wet':

      if (plant.userData.environmentMutations.has('frozen')) return;
      if (plant.userData.environmentMutations.has('chilled')) {

        mutate('frozen', mesh, mat, announce);
        return;

      }

      // For wet mutation, set blue color but preserve gold if present
      if (isGoldGrowthMutation) {
        // Keep gold color and emissive
        mat.color.set(0xFFC125);
        mat.emissive.set(0xf5c125);
      } else {
        mat.color.set(0x3385e8);
      }
      plant.userData.environmentMutations.add('wet');
      EventBus.instance.send('effect.wet', mesh.parent);
      allowAnnounce = true;
      break;

    case 'chilled':

      if (plant.userData.environmentMutations.has('frozen')) return;
      if (plant.userData.environmentMutations.has('wet')) {

        mutate('frozen', mesh, mat, announce);
        return;

      }

      // For chilled, use emissive, but if gold is present, preserve it ---prio gold
      if (isGoldGrowthMutation) {
        mat.color.set(0xFFC125);
        mat.emissive.set(0xf5c125);
      } else {
        mat.emissive.set(0x7dd1ff);
      }
      plant.userData.environmentMutations.add('chilled');
      EventBus.instance.send('effect.chilled', mesh.parent);
      allowAnnounce = true;
      break;

    case 'frozen':

      if (plant.userData.environmentMutations.has('frozen')) return;
      plant.userData.environmentMutations.add('frozen');
      plant.userData.environmentMutations.delete('chilled');
      plant.userData.environmentMutations.delete('wet');

      // For frozen, preserve gold color and emissive if gold is the growth mutation
      if (isGoldGrowthMutation) {
        mat.color.set(0xFFC125);
        mat.emissive.set(0xf5c125);
      } else {
        mat.color.set(0x68BACA);
      }
      EventBus.instance.send('effect.frozen', mesh.parent);
      allowAnnounce = true;
      break;

    case 'moonlit':
      // Preserve gold color and emissive if gold is the growth mutation
      if (isGoldGrowthMutation) {
        mat.color.set(0xFFC125);
        mat.emissive.set(0xf5c125);
      } else {
        mat.emissive.set(0x360866);
      }
      plant.userData.environmentMutations.add('moonlit');
      allowAnnounce = true;
      break;

    case 'gold':
      mat.color.set(0xFFC125);
      mat.emissive.set(0xf5c125);
      plant.userData.growthMutation = 'gold';
      EventBus.instance.send('effect.gold', mesh.parent);
      allowAnnounce = true;
      break;

    default:
      // Handle custom mutations (both 'custom_halo' and 'customhalo' formats)
      if (mutationKey.startsWith('custom')) {
        if (!currentCustomMetadata) {
          currentCustomMetadata = getCustomMutationMetadata(plant, mutationKey);
        }
        if (!currentCustomMetadata) {
          console.warn('[CustomWeather] Custom mutation received but no metadata available');
          return;
        }

        // Parse and apply custom color
        // Custom weather mutations replace colors instead of being additive
        try {
          // Preserve gold if it's the growth mutation (gold -->priority)
          if (isGoldGrowthMutation) {
            mat.color.set(0xFFC125);
            mat.emissive.set(0xf5c125);
          } else {
            // Apply custom color (replaces, not additive)
            const color = new THREE.Color(currentCustomMetadata.color);
            if (currentCustomMetadata.emissive) {
              mat.emissive.set(color);
            } else {
              mat.color.set(color);
            }
          }
          plant.userData.environmentMutations.add(mutationKey);
          allowAnnounce = true;
        } catch (error) {
          console.error('[CustomWeather] Failed to apply custom color:', error);
          return;
        }
        break;
      }
      return;

  }

  if (announce && allowAnnounce) {
    // Use custom display name if available
    const displayName = (mutationKey.startsWith('custom') && currentCustomMetadata)
      ? currentCustomMetadata.displayName
      : mutationKey;

    const announcementId = plant.parent.name.toLowerCase().replace(/\s+/g, "-") + mutation.toLowerCase();
    EventBus.instance.send("show-announcement-notif", {
      id: announcementId,
      notif: `Your ${cropName} mutated to <b>${displayName}</b>`,
      type: 'default',
      isStackable: false
    });
  }
  setMutationInfo(plant.userData);
  setCropInteractableData(mesh);

}

function setMutationInfo(data) {
  const { growthMutation, environmentMutations } = data;
  const customMetadata = data.customMutationMetadata;

  let builtInfo = "";
  // Growth Mutation
  if (growthMutation) {
    const growth = globalThis.capitalizeFirstLetter(growthMutation);

    if (builtInfo)
      builtInfo += " + ";

    builtInfo += `<span class="mutation-info ${growth.toLowerCase()}">${growth}</span>`;
  }

  // Environment Mutations
  if (environmentMutations) {
    const environment = [...environmentMutations];
    for (let i = 0; i < environment.length; i++) {
      let displayName;
      const mutationType = environment[i];
      const mutationKey = mutationType.toLowerCase();
      const metadata = mutationKey.startsWith('custom') ? customMetadata?.[mutationKey] : undefined;

      if (metadata?.displayName) {
        displayName = metadata.displayName;
      } else {
        displayName = globalThis.capitalizeFirstLetter(mutationType);
      }

      if (builtInfo)
        builtInfo += " + ";

      builtInfo += `<span class="mutation-info ${mutationType.toLowerCase()}">${displayName}</span>`;
    }
  }

  data.mutationInfo = builtInfo;
}

function setCropInteractableData(plant) {
  const mutationInfo = plant.parent.parent.userData.mutationInfo ?? "";
  plant.userData.interactableData = {
    name: cropName,
    action: "Collect",
    target: plant.parent.parent,
    info: mutationInfo,
    isCrop: true,
    rarity: object.userData.rarity
  }
  EventBus.instance.send("refresh-prompt-data");
}

function setPlantInformationData(updateData = false) {
  let info = null;
  if (!isBasePlantGrown) {
    const growthPercentage = THREE.MathUtils.clamp(Math.floor((growthTimer / basePlantGrowthTime) * 100), 0, 100);
    info = `<span class="growth-timer">${growthPercentage}% Grown</span>`;
  }
  object.userData.informationData = {
    name: object.name,
    target: object,
    rarity: object.userData.rarity,
    info: info
  }

  if (updateData) {
    EventBus.instance.send("update-item-info", { informationData: object.userData.informationData });
  }
}

async function onCropFullGrown(plant, updateDB = true, updateImmediately = true) {
  const p = new Set(basePlantStages);

  if (!p.has(plant) || harvestType.type === 'SingleHarvest') {
    plant.userData.canHarvest = true;
    plant.userData.interactable = true;
    setCropInteractableData(plant);

    const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === plant.uuid);
    if (idx === -1 && interactable)
      globalThis.interactables.push(plant);

    interactableUUIDs.add(plant.uuid);
    if (globalThis.ftueProgress[0] === 2)
      EventBus.instance.send('ftue.onFullGrown');

    // Remove Parent Object from Interactables List
    if (harvestType.type === "SingleHarvest") {
      object.userData.displayInfo = false;
    }
  }

  objectToStretch = plant;
  plantSize = plant.scale.x;
  targetScale = 1;

  if (initialSeed) {
    initialSeed.visible = false;
  }

  if (updateDB) await updatePlantInDB(100, harvestType.cropIndex);
  if (updateImmediately) await harvestType.startGrowingCrops();
  resetGrowthTimeAndStageIndex();
}

function removePlant(density = 0) {

  isFullGrown = false;

  //todo: re-pool
  EventBus.instance.send('plant:pool:add', { toPool: object });
  if (density > 0) EventBus.instance.send("gardenDensity:reduce", { density: density });

  if (harvestType.type === 'SingleHarvest') {
    EventBus.instance.send('effect.disable', basePlantStages[0].parent);

    const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === basePlantStages[basePlantStages.length - 1].uuid);
    if (idx !== -1)
      globalThis.interactables.splice(idx, 1);
  } else {

    cropStages.forEach(c => {
      EventBus.instance.send('effect.disable', c[c.length - 1].parent);

    });
    interactableUUIDs.forEach(u => {
      const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === u);
      if (idx !== -1)
        globalThis.interactables.splice(idx, 1);
    })
  }

  const basePlantIdx = globalThis.interactables.findIndex(interactable => interactable.uuid === object.uuid);
  if (basePlantIdx !== -1)
    globalThis.interactables.splice(basePlantIdx, 1);

  adjustListenersOnHarvest();

  spatialHashGridBehaviour.detach(object, object.position);

  game.removeObject(object);

  // COOP MODE: Broadcast plant removal to other players
  if (game.multiplayerState) {
    (async () => {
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
              action: 'remove',
              plantId: object.userData._id || object.userData.plantId || plantInstanceId,
              timestamp: Date.now()
            };
            game.multiplayerState.setPlayerData('CoopPlantChange', JSON.stringify(changeData));
            console.log('>>>[Plant System] Broadcasted plant removal:', changeData.plantId);
          }
        }
      } catch (error) {
        console.error('>>>[Plant System] Error broadcasting plant removal:', error);
      }
    })();
  }

}

function resetGrowthTimeAndStageIndex() {
  growthTimer = 0;
  stageIndex = 0;
}

function adjustListenersOnHarvest() {

  globalThis.gameLoops.delete(plantTick);

  object.removeEventListener('plant.start-plant', spawnNewPlant);
  object.addEventListener('plant.start-plant', spawnNewPlant);

  object.removeEventListener('action.harvest-crop', tryHarvest);
  object.removeEventListener('weather.add-mutation', handleMutation);
  EventBus.instance.unsubscribe('item.enable-selectable', toggleSelectable);
  object.removeEventListener('action.remove-plant', tryRemovePlant);
  object.removeEventListener('action.water-plant', tryWaterPlant);

}

let stretchTime = 0;
let objectToStretch;
function stretchAnimation(deltaTime) {

  const stretchedScale = 0.15 * Math.sin((4 * Math.PI * stretchTime) - (Math.PI / 2)) + 1.15;
  objectToStretch.scale.set(plantSize, stretchedScale * plantSize, plantSize);
  stretchTime += deltaTime;

  if (stretchTime >= 0.5) {

    objectToStretch.scale.set(plantSize, plantSize, plantSize);
    objectToStretch = undefined;
    stretchTime = 0;

  }

}

function traverseBreakable(object, callback) {
  if (callback(object) === false) return false;
  for (let i = 0; i < object?.children?.length; i++) {
    if (traverseBreakable(object.children[i], callback) === false) return false;
  }
}

function variantChanceMultiplierCalculation() {
  let variantChanceMultiplier = 1;
  for (let i = 0; i < variantChancePets.length; i++) {
    const pet = variantChancePets[i];
    const petData = petBuffMap.get(pet.userData._id);
    if (object?.position.distanceToSquared(pet.position) <= petData?.distance) {
      variantChanceMultiplier *= petData.variantChanceMultiplier;
    } else {
      // IF outside the distance, remove from the buff list
      petBuffMap.delete(pet.userData._id);
      const newPets = new Set(variantChancePets);
      newPets.delete(pet);
      variantChancePets = [...newPets];
    }
  }

  return variantChanceMultiplier;
}

function recomputeGrowthMultiplier() {
  let multiplier = 0;
  object.growthMultiplierMap.forEach(m => {
    multiplier += (m - 1); // assuming m === 1.x, so we'll only add the .x to multiplier;
  });

  buffGrowthMultiplier = 1;
  buffGrowthMultiplier += multiplier;
}

let tallestChildIndex;
function scaleChildrenToSameHeight() {
  const childHeights = basePlant.children.map((child) => {
    const box = new THREE.Box3().setFromObject(child);
    return box.max.y - box.min.y;
  });

  let maxHeight = 0;
  tallestChildIndex = -1;
  for (let i = 0; i < basePlant.children.length; ++i) {
    const height = childHeights[i];

    if (height > maxHeight) {
      maxHeight = height;
      tallestChildIndex = i;
    }
  }

  // Scale other children to be the same height
  if (tallestChildIndex >= 0) {
    for (let i = 0; i < basePlant.children.length; ++i) {
      if (i === tallestChildIndex) {
        continue;
      }

      const height = childHeights[i];
      basePlant.children[i].scale.y = maxHeight / height;
    }
  }
}

function adjustGroupScaleForChild(childIndex) {
  if (basePlant.children.length < 1) return;
  const childScaleY = basePlant.children[childIndex].scale.y;
  const scale = tallestChildIndex === childIndex ? plantSize : plantSize / childScaleY;
  object.scale.y = scale;
  object.userData.physics.anchorOffset.y = plantPhysicsAnchorOffset / childScaleY;
  initialSeed.scale.y = 0.02 / object.scale.y;
}

function revertHarvest(parent, stages, index) {
  parent.visible = true;
  globalThis.interactables.push(stages[stages.length - 1]);
  EventBus.instance.send('effect.hide', { plant: stages[index].parent, hide: false });
}

//#endregion

//#region EVENT functions

function onRemovePlant(data) {
  removePlant();
}

// Handle cooperative crop harvest
function onCoopHarvestCrop(event) {
  const cropIndex = event.cropIndex;

  // Only handle for multi-harvest plants
  if (harvestType.type !== 'MultiHarvest') {
    console.log('>>>[Plant System] onCoopHarvestCrop: Not a multi-harvest plant');
    return;
  }

  // Get the crop stages for this crop index
  const stages = cropStages.get(cropIndex);
  if (!stages || stages.length === 0) {
    console.log('>>>[Plant System] onCoopHarvestCrop: No stages found for cropIndex:', cropIndex);
    return;
  }

  // Get the last stage (the harvestable crop)
  const cropMesh = stages[stages.length - 1];
  if (!cropMesh) {
    console.log('>>>[Plant System] onCoopHarvestCrop: No crop mesh found for cropIndex:', cropIndex);
    return;
  }

  // Remove from interactables
  const idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === cropMesh.uuid);
  if (idx > -1) {
    globalThis.interactables.splice(idx, 1);
  }

  // Remove from interactableUUIDs if it exists
  if (interactableUUIDs && interactableUUIDs.has(cropMesh.uuid)) {
    interactableUUIDs.delete(cropMesh.uuid);
  }

  // Hide crop
  cropMesh.parent.visible = false;
  cropMesh.visible = false;

  // Disable effcs
  EventBus.instance.send('effect.disable', cropMesh.parent);
  EventBus.instance.send('effect.hide', { plant: cropMesh.parent, hide: true });

  // Remove from fullGrownCrops if present
  if (harvestType.fullGrownCrops) {
    const fullGrownIndex = harvestType.fullGrownCrops.indexOf(cropIndex);
    if (fullGrownIndex >= 0) {
      harvestType.fullGrownCrops.splice(fullGrownIndex, 1);
    }
  }

  // Add back to cropsToGrow so it can regrow
  if (harvestType.cropsToGrow && harvestType.cropsToGrow.indexOf(cropIndex) === -1) {
    harvestType.cropsToGrow.push(cropIndex);
  }

  console.log('>>>[Plant System] Removed crop via coop broadcast:', cropIndex, 'Plant:', object.name);
}

// Handle cooperative crop harvest (remove specific crop, not entire plant)
function onCoopHarvestCrop(event) {
  const cropIndex = event.cropIndex;

  // Only handle for multi-harvest plants
  if (harvestType.type !== 'MultiHarvest') {
    console.error('[Plant System] onCoopHarvestCrop: Not a multi-harvest plant');
    return;
  }

  // Get the crop stages for this crop index
  const stages = cropStages.get(cropIndex);
  if (!stages || stages.length === 0) {
    console.error('[Plant System] onCoopHarvestCrop: No stages found for cropIndex:', cropIndex);
    return;
  }

  // Get the last stage (the harvestable crop)
  const cropMesh = stages[stages.length - 1];
  if (!cropMesh) {
    console.error('[Plant System] onCoopHarvestCrop: No crop mesh found for cropIndex:', cropIndex);
    return;
  }

  // Remove from interactables
  const idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === cropMesh.uuid);
  if (idx > -1) {
    globalThis.interactables.splice(idx, 1);
  }

  // Remove from interactableUUIDs if it exists
  if (interactableUUIDs && interactableUUIDs.has(cropMesh.uuid)) {
    interactableUUIDs.delete(cropMesh.uuid);
  }

  // Hide the crop
  cropMesh.parent.visible = false;
  cropMesh.visible = false;

  // Disable effects
  EventBus.instance.send('effect.disable', cropMesh.parent);
  EventBus.instance.send('effect.hide', { plant: cropMesh.parent, hide: true });

  // Remove from fullGrownCrops if present
  if (harvestType.fullGrownCrops) {
    const fullGrownIndex = harvestType.fullGrownCrops.indexOf(cropIndex);
    if (fullGrownIndex >= 0) {
      harvestType.fullGrownCrops.splice(fullGrownIndex, 1);
    }
  }

  // Add back to cropsToGrow so it can regrow
  if (harvestType.cropsToGrow && harvestType.cropsToGrow.indexOf(cropIndex) === -1) {
    harvestType.cropsToGrow.push(cropIndex);
  }

  console.log('>>>[Plant System] Removed crop via coop broadcast:', cropIndex, 'Plant:', object.name);
}

function tryHarvest(data) {

  if (harvestType.type === 'SingleHarvest') {
    object.visible = false;
  } else {
    data.crop.parent.visible = false;
  }
  harvestType.harvest(data);

}

function tryRemovePlant(event) {
  const onConfirmRemove = async () => {
    // coopmode- get coop data first
    let inviteCode = null;
    if (game.multiplayerState) {
      try {
        const tempInviteCode = await game.multiplayerState.getInviteCode();
        if (tempInviteCode) {
          const coopResponse = await new Promise((resolve) => {
            game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
              inviteCode: tempInviteCode
            }, (response) => {
              resolve(response);
            });
          });
          if (coopResponse?.data?.isEnabled) {
            inviteCode = tempInviteCode;
          }
        }
      } catch (error) {
      }
    }

    const body = {
      action: `remove-plant`,
      actionData: {
        plantInstanceId: plantInstanceId,
        inviteCode: inviteCode
      }
    }

    performGameAction(body).then(result => {

      if (!result.success) return;

      game?.player?.userData?.playShovelAudio?.();
      removePlant(result.data.density);

    });
  }

  if (object.userData.rarity === "common" || object.userData.rarity === "uncommon") {
    onConfirmRemove();
    return;
  }

  const confirmationData = {
    plantName: object.name,
    rarity: object.userData.rarity,
    onConfirm: onConfirmRemove
  }
  EventBus.instance.send("toggle-shovel-confirmation", { toggle: true, confirmationData: confirmationData })
}

function tryWaterPlant(event) {

  const body = {
    action: `water-plant`,
    actionData: {
      plantInstanceId: plantInstanceId,
      inventoryItemId: event.inventoryItemId
    }
  }
  performGameAction(body).then(result => {

    if (!result.success) return;

    growthMultiplier *= 1.15;
    //still used the multiplier instead of addition (+=1.5) for 15% boost based on requirement
    waterPlantStart = gameTick;
    const key = waterPlantStart + Date.now().toString(36) + Math.random().toString(36).slice(2); // randomized key

    waterBuffMap.set(key, waterPlantStart);
    plantTickEvent.set(`water.plant-${key}`, (key, waterPlantStart) => { onWaterEffectEnds(key, waterPlantStart) });

    if (result.data)
      globalThis.updateUserWholeInventory(result.data);

    // Move to WaterPlant BE
    const boostedDuration = 5 * (1 - (1 / growthMultiplier));
    const newStatus = ((growthTimer + boostedDuration) / currentGrowthTime) * 100;
    updatePlantInDB(newStatus, harvestType.cropIndex);
  });

}

function onWaterEffectEnds(key, start) {

  if (gameTick - start < waterPlantDuration) return;

  growthMultiplier /= 1.15;
  growthMultiplier = Math.max(1, growthMultiplier);

  plantTickEvent.delete(`water.plant-${key}`);
  waterBuffMap.delete(key);
}

function handleMutation(data) {

  const chance = data.chance ?? -1;

  // Store custom mutation metadata if present
  let metadata = null;
  if (data.isCustomWeather && data.customColor) {
    const mutationKey = data.mutation?.toLowerCase();

    const detail = {
      displayName: data.mutationDisplayName || 'Custom Mutation',
      color: data.customColor,
      emissive: data.emissive ?? false,
      eventId: data.eventId
    };

    if (mutationKey?.startsWith('custom')) {
      setCustomMutationMetadata(object, mutationKey, detail);
    }
    metadata = detail;
  }

  harvestType.handleMutation(data.mutation, chance, metadata);

}

function setCustomMutationMetadata(plant, mutationKey, detail) {
  if (!plant?.userData) return;
  if (!plant.userData.customMutationMetadata)
    plant.userData.customMutationMetadata = {};
  plant.userData.customMutationMetadata[mutationKey] = detail;
}

function getCustomMutationMetadata(plant, mutationKey) {
  return plant?.userData?.customMutationMetadata?.[mutationKey];
}

// For add/remove outline
function toggleSelectable(event, data) {

  object.userData.isSelectable = data.isEquipped;

}

function increasePlantSize(data) {
  if (harvestType?.type === 'SingleHarvest' && currentGrowthType?.type === 'GrowthModelChange') {
    if (!currentGrowthType?.isFullGrown) {
      setSize(object, plantSize * data.sizeIncrease);
      plantSize = object.scale.x;
      increasePlantSizeInDB(plantSize);
    }
  } else if (currentGrowthType?.type === 'GrowthResize') {
    if (!currentStages[0]) return;

    if (currentStages[0].parent.scale.x < targetScale) {
      targetScale *= data.sizeIncrease;
      const cIndex = harvestType.type === 'SingleHarvest' ? -1 : harvestType.cropIndex;
      increasePlantSizeInDB(targetScale, cIndex);
    }
  }

}

function increaseVariantChance(data) {

  if (!variantChancePets.includes(data.pet))
    variantChancePets.push(data.pet);

  petBuffMap.set(data.pet.userData._id, { variantChanceMultiplier: data.multiplier, distance: data.distance });
}

function onBatchHarvestDone(data) {
  if (harvestType.type === 'SingleHarvest') {
    harvestType.processHarvest(data);
  } else {
    harvestType.processHarvest(data, data.crop, data.cropIndex, data.stages, data.stageIndex);
  }
}

function triggerInstantGrowth(data) {
  instantGrowthMultiplier = 999999;
  isInstantGrowthApplied = true;
}

function disableInstantGrowth() {
  instantGrowthMultiplier = 1;
  isInstantGrowthApplied = false;
}

//#endregion

//#region FETCH functions
async function addCrops(cropIndex, variantChanceMultiplier) {
  if (!interactable) return;

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:farm:addCrop", {
      id: plantInstanceId,
      plotIndex: frontendPlotIndex,
      cropIndex: cropIndex,
      variantChanceMultiplier: variantChanceMultiplier,
      inviteCode: inviteCode,
      gardenId: gardenId
    }, (response) => {
      if (response.code === "FARM_CROP_EXISTS") {
        console.warn(response);
      } else if (!response.success) {
        console.error(response);
      }

      resolve(response);
    })
  })
}

async function performGameAction(body) {
  if (!interactable) return;
  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:game:action", body, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    })
  });
}

async function tryAddWeatherMutation(mutation, chance, metadata) {
  if (!interactable) return;

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  return new Promise((resolve, reject) => {
    const payload = {
      id: plantInstanceId,
      plotIndex: frontendPlotIndex,
      newMutation: mutation,
      chance: chance,
      inviteCode: inviteCode,
      gardenId: gardenId
    };

    if (metadata) {
      payload.metadata = metadata;
    }

    game.player.userData.sendWsMessage("api:farm:applyWeather", payload, (response) => {
      if (!response.success) {
        if (response.code === "WEATHER_NO_MUTATION") {
          console.info(
            `[NO MUTATION] No mutation applied for plant ${plantInstanceId}`,
            response
          );
        } else {
          console.error(
            `[MUTATION ERROR] Failed to apply mutation for plant ${plantInstanceId}:`,
            response
          );
        }
      }
      resolve(response);
    });
  });
}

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
    console.error('>>>[Plant System] Error checking cooperative mode:', error);
    return false;
  }
}

// Helper function to get gardenId from plotIndex (for cooperative mode)
function getGardenIdFromPlotIndex(plotIndex, isCoopMode) {
  if (!isCoopMode) return undefined;
  return Math.floor(plotIndex / 6) + 1;
}

async function harvestCrop(cropIndex = -1, sellImmediately = false, value = 1, seller = undefined) {
  if (!interactable) return;
  const chance = computeReplantChance();

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  return new Promise((resolve) => {
    game.player.userData.sendWsMessage("api:farm:harvestCrop", {
      id: plantInstanceId,
      plotIndex: frontendPlotIndex,
      cropIndex: cropIndex,
      sellImmediately: sellImmediately,
      valueMultiplier: value,
      replantChance: chance,
      inviteCode: inviteCode,
      gardenId: gardenId
    }, (response) => {
      if (!response.success) {
        console.error(response);
        return resolve(response);
      }
      if (!sellImmediately) {
        processSuccesfulHarvest(response);
      } else {
        game.player.dispatchEvent({ type: "update-user-currency", userData: response.data });
        if (seller) {
          const food = {
            itemData: {
              name: cropName,
              customData: {
                mass: response.data.mass,
              },
              rarity: object.userData.rarity,
            }
          }
          seller.dispatchEvent({ type: 'pet:addFood', food: food, inventoryItemId: undefined });
        }
      }

      resolve(response);
    });
  });
}


function computeReplantChance() {
  let chance = 0;

  if (game.player.petBuff.replantChance > 0) {

    const replantArray = game.player.petBuff.replantArray;

    if (replantArray.includes(object.name.toLowerCase())) {
      chance = game.player.petBuff.replantChance;
    }

  }

  return chance;
}
async function updatePlantInDB(status, cropIndex = -1) {
  if (!interactable) return;
  if (!status || status <= 0) return undefined;
  if (status > 100) status = 100;

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:farm:updatePlant", {
      id: plantInstanceId,
      status: status,
      plotIndex: frontendPlotIndex,
      cropIndex: cropIndex,
      inviteCode: inviteCode,
      gardenId: gardenId
    }, (response) => {
      if (!response.success) {
        if (response.code === "FARM_PLANT_STATUS_IS_LOWER") {
          console.info(
            `[FARM_PLANT_STATUS_IS_LOWER] Status not updated for plant ${plantInstanceId}:`,
            response
          );
        } else {
          console.error(
            `[Update Plant Error] Failed to update plant ${plantInstanceId}:`,
            response
          );
        }
      }
      resolve(response);
    });
  });
}


async function increasePlantSizeInDB(size, cropIndex = -1) {
  if (!interactable) return;

  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
  const frontendPlotIndex = object.userData.plotIndex;
  const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);

  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:farm:increasePlantSize", {
      id: plantInstanceId,
      size: size,
      plotIndex: frontendPlotIndex,
      cropIndex: cropIndex,
      inviteCode: inviteCode,
      gardenId: gardenId
    }, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    })
  })
}
//#endregion

//#region INVENTORY
function processSuccesfulHarvest(result) {

  if (result.data?.inventory) {

    globalThis.updateUserWholeInventory(result.data.inventory);

  }

}
//#endregion

//#region SPAWN EXISTING PLANT
function trySetBasePlantAsGrowing(status) {

  if (status >= 1) return false;

  currentGrowthType = basePlantGrowthType;
  currentGrowthTime = basePlantGrowthTime;
  currentStages = basePlantStages;

  currentGrowthType.computeStageDuration();

  growthTimer = status * currentGrowthTime;
  isFullGrown = false;

  return true;
}

async function setExistingCrop(plantSetting, excessTime) {
  const {crops} = plantSetting;

  currentGrowthType = cropGrowthType;
  currentGrowthTime = cropGrowthTime;
  let cropIndex = -1;
  let newStatus = 0;
  let newExcessTime = 0;
  let cropsLength = crops.length;

  if (cropsLength === 0) {

    addCropOnExcessTime(excessTime, crops.length);

  } else {
    for (let i = 0; i < cropsLength; ++i) {
      const crop = crops[i];
      if (!crop || !('index' in crop)) continue;

      const result = await updateCropStatus(plantSetting, i);
      newStatus = result.newStatus;

      const mesh = setCropProperties(crop.index, newStatus, crop.scale, crop.growthMutation, crop.environmentMutations, crop.environmentMutationDetails);

      if (newStatus >= 100) {
        onCropFullGrown(mesh, false, false);
        harvestType.fullGrownCrops.push(crop.index);
        if (i + 1 >= cropsLength) {
          newExcessTime = result.excessTime;
          addCropOnExcessTime(newExcessTime, harvestType.cropsToGrow.length);
        }
      } else {
        cropIndex = crop.index;
      }
    }
  }

  if (harvestType.cropsToGrow.length <= 0 && newStatus >= 100) isFullGrown = true;
  else {
    isFullGrown = false;
    growthTimer = (newStatus / 100) * cropGrowthTime;
    harvestType.cropIndex = cropIndex;
    if (cropIndex >= 0)
      currentStages = cropStages.get(cropIndex);
    else
      harvestType.startGrowingCrops();
  }
}

function setCropProperties(index, status, scale, growthMutation = 'None', environmentMutations = [], environmentMutationDetails = []) {
  const cropStageNumber = isCropGrowthModelChange ? THREE.MathUtils.clamp(Math.floor((crops.children[0].length - 1) * (status)), 0, crops.children[0].length - 1) : 0;

  targetScale = scale?.x ?? 1;
  const statusOver100 = status / 100;
  const cropScale = isCropGrowthModelChange ? 1 : THREE.MathUtils.lerp(0.1, targetScale, statusOver100);
  const stage = cropStages.get(index);
  const mesh = stage[cropStageNumber];
  setSize(mesh.parent, cropScale);
  mesh.parent.visible = true;

  const idx = harvestType.cropsToGrow.indexOf(index);
  harvestType.cropsToGrow.splice(idx, 1);

  mutate(growthMutation, mesh, mesh.material, false);
  setupEnvironmentMutations(environmentMutations, mesh, false, environmentMutationDetails);

  return mesh;
}

function setupEnvironmentMutations(environmentMutations, mesh, announce = true, mutationDetails = []) {
  if (!mesh.parent.parent.userData.environmentMutations) mesh.parent.parent.userData.environmentMutations = new Set();

  const detailsMap = {};
  for (let i = 0; i < mutationDetails.length; ++i) {
    const detail = mutationDetails[i];
    if (detail && detail.type) {
      const key = detail.type.toLowerCase();
      detailsMap[key] = detail;
    }
  }

  for (let i = 0; i < environmentMutations.length; ++i) {
    const mutationType = environmentMutations[i];
    const mutationKey = mutationType.toLowerCase();
    let metadataForMutation;

    // Handle both 'custom_halo' and 'customhalo' formats
    const isCustom = mutationKey.startsWith('custom_') || mutationKey.startsWith('custom');
    if (isCustom && detailsMap[mutationKey]) {
      const detail = detailsMap[mutationKey];
      setCustomMutationMetadata(mesh.parent.parent, mutationKey, {
        color: detail.color,
        emissive: detail.emissive ?? false,
        displayName: detail.displayName || 'Custom Mutation',
        eventId: detail.eventId
      });
      metadataForMutation = detail;
    }

    mutate(mutationType, mesh, mesh.material, announce, metadataForMutation);
  }
}

async function addCropOnExcessTime(excessTime, length) {
  const newLength = length === 0 ? 1 : length;
  for (let i = 0; i < newLength; i++) {
    if (cropGrowthTime - excessTime <= 0) {
      excessTime -= cropGrowthTime;
      const crop = await harvestType.startGrowingCrops();
      if (!crop) break;
      const mesh = setCropProperties(crop.data.index, 100, crop.data.scale);
      await updatePlantInDB(100, crop.data.index);
      onCropFullGrown(mesh, false, false);
      continue;
    } else {
      excessTime = 0;
      const crop = await harvestType.startGrowingCrops();
      if (!crop) break;
      const status = excessTime / cropGrowthTime;
      setCropProperties(crop.data.index, status * 100, crop.data.scale);
      await updatePlantInDB(status, crop.data.index);
      break;
    }
  }
}
//#endregion

class AsyncQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
  }

  enqueue(asyncFn) {
    this.queue.push(asyncFn);
    this.process();
  }

  async process() {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {

      const fn = this.queue.shift();
      try {
        await fn();
      } catch (err) {
        console.error('AsyncQueue error:', err);
      }
    }

    this.processing = false;
  }
}

const asyncQueue = new AsyncQueue();