let game;
let player;
let camera;
let scene;
let object;
let controller;
let multiplayerState;
// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  player = _game.player;
  scene = _game.scene;
  camera = _game.camera;
  controller = _game.animationController;
  multiplayerState = _game.multiplayerState;
}

let attachPoint;
let products;
const productsMap = new Map();
let tools;
const toolsMap = new Map();
const TOOL_PREFIX = ['tool', 'pack'];
let effects;
const effectsMap = new Map();
let eggs;
const eggMap = new Map();
let pets;
const petMap = new Map();
let activeItem = undefined;
let prevInventoryItemId = undefined;
const worldScale = new THREE.Vector3();

const activeEffects = [];

let mixer;
let blendedAction;

// Cloned items pool to avoid cloning every equip. Too expensiveeeee
const clonedItemsPool = new Map();

let animationItemHold = 'IdleHoldingItem';
// Called when the behavior is added to the target
this.onAdded = function () {

  object = game.player;

  console.log('EQUIP TEST');
  mixer = controller.getMixer(object);

  products = scene.getObjectByProperty('uuid', this.attributes.products);
  assignMap(products, productsMap);

  tools = scene.getObjectByProperty('uuid', this.attributes.tools);
  assignMap(tools, toolsMap);

  effects = scene.getObjectByProperty('uuid', this.attributes.effects);
  assignMap(effects, effectsMap);

  eggs = scene.getObjectByProperty('uuid', this.attributes.eggs);
  assignMap(eggs, eggMap);

  pets = scene.getObjectByProperty('uuid', this.attributes.pets);
  assignMap(pets, petMap);

  object.addEventListener('shop.sellItem', unequipAll);
  object.addEventListener('item.change-active-item', onEquip);
  //attachPoint = object.children[0].children[0].children[0].children[0].children[0].children[2].children[0].children[0].children[0];
  attachPoint = object.getObjectByName('ItemJoint');
  attachPoint.add(products);
  attachPoint.add(effects);
  attachPoint.add(tools);
  attachPoint.add(eggs);
  attachPoint.add(pets);

  products.position.set(0.15, 0, 0);
  products.rotation.set(0, 0, -1.5708);

  effects.position.set(0, 0, 0);
  effects.rotation.set(0, 0, 0);

  pets.position.set(0, 0, 0);
  pets.rotation.set(0, 0, 1.5708);

  tools.position.set(0, 0, 0);
  tools.rotation.set(0, 0, -1.5708);

  eggs.position.set(0.25, 0, 0);
  eggs.rotation.set(0, 0, 0);

  object.userData.toggledEquippedItem = toggleEquippedItemVisibility;

  object.animations = object._obj.animations;
}

// Called when the behavior is removed from the target
this.onRemoved = function () {

  object.removeEventListener('shop.sellItem', unequipAll);
  object.removeEventListener('item.change-active-item', onEquip);

}

let isFadeInToIdle = false;
let isFadeInToMoving = false;
this.update = function (deltaTime) {

  if (blendedAction) {
    const currentAnimation = typeof object.userData.animation === "string" ? object.userData.animation : object.userData.animation?.action._clip.name;
    if (!isFadeInToIdle && 'Idle' === currentAnimation) {
      blendedAction.setEffectiveWeight(10);
      blendedAction.fadeIn(0.5);
      isFadeInToIdle = true;
      isFadeInToMoving = false;
    } else if (!isFadeInToMoving && 'Idle' !== currentAnimation) {
      blendedAction.setEffectiveWeight(0.5);
      blendedAction.fadeIn(0.5);
      isFadeInToMoving = true;
      isFadeInToIdle = false;
    }
  }
}

function assignMap(obj, map) {
  for (let i = 0; i < obj.children.length; i++) {

    obj.children[i].visible = false;
    const tag = `${obj.children[i].userData.poolId}`.toUpperCase();
    map.set(tag, obj.children[i]);

    // cloning once into pool..
    if (!clonedItemsPool.has(tag)) {
      const c = game.cloneObject(obj.children[i]);
      c.userData.template = obj.children[i].uuid;
      c.userData.templateType = "uuid";
      c.userData.synchronizeChildren = true;
      clonedItemsPool.set(tag, c);
    }
  }
}

const center = new THREE.Vector3();
const size = new THREE.Vector3(1, 1, 1);
function onEquip(data) {

  if (!!prevInventoryItemId && !data.activeItem) {
    unequipAll(undefined);
    blendedAction?.fadeOut(0.25);
    blendedAction = null;
    object.userData.blendedAction = null;
    prevInventoryItemId = null;
    return;
  } else if ((!!prevInventoryItemId && prevInventoryItemId === data.activeItem?.inventoryItemId) || !data.activeItem) {
    return;
  }

  const itemId = data.activeItem.itemData.itemId;

  if (!!activeItem) unequipAll(undefined);

  prevInventoryItemId = data.activeItem.inventoryItemId;
  const prefix = itemId.match(/[A-Za-z]+/gm)[0].toLowerCase();

  if (TOOL_PREFIX.includes(prefix)) equipTools(itemId, data.activeItem.itemData.customData);
  else if (prefix === 'crop') equipProduct(itemId, data.activeItem.itemData.customData);
  else if (prefix === 'egg') equipEgg(itemId, data.activeItem.itemData.customData);
  else if (prefix === 'pet') equipPet(itemId, data.activeItem.itemData.customData);
  else if (prefix === 'seed') equipSeed(itemId, data.activeItem.itemData.customData);
  else {
    unequipAll(undefined);
    blendedAction?.fadeOut(0.25);
    blendedAction = null;
    object.userData.blendedAction = null;
  }

}

function equipTools(itemId, data) {

  if (!toolsMap.has(itemId)) return;

  animateHeldItem(animationItemHold);

  const clonedItem = clonedItemsPool.get(itemId);
  if (!clonedItem) return;

  activeItem = clonedItem;
  if (!object.userData.isEmoting)
    activeItem.visible = true;

  clearActiveEffects();

  const parentGroup = tools;
  clonedItem.position.copy(parentGroup.position);
  clonedItem.rotation.copy(parentGroup.rotation);
  clonedItem.scale.multiply(parentGroup.scale);

  // Adjust harvest_tool pos higher
  if (clonedItem.name == "HarvestTool.glb") {
    clonedItem.position.set(0.65, 0, 0);
  }

  attachPoint.add(clonedItem);
  if (multiplayerState) {
    multiplayerState.addChild(object, clonedItem);
  }
}

const box = new THREE.Box3();
function equipProduct(itemId, data) {

  if (!productsMap.has(itemId)) return;

  animateHeldItem(animationItemHold);

  const clonedItem = clonedItemsPool.get(itemId);
  if (!clonedItem) return;

  activeItem = clonedItem;

  const mesh = activeItem.children[0].children[0].isMesh ? activeItem.children[0].children[0] : activeItem.children[0].children[0].children[0];
  const productSize = (data.size / 1.85) * 1;
  //data.crop.parent.getWorldScale(worldScale);

  //activeItem.scale.copy(worldScale.divideScalar(2.5));
  activeItem.scale.set(productSize, productSize, productSize);
  if (!object.userData.isEmoting)
    activeItem.visible = true;

  mesh.material.color.set(0xffffff);
  mesh.material.emissive.set(0x000000);

  const parentGroup = products;
  clonedItem.position.copy(parentGroup.position);
  clonedItem.rotation.copy(parentGroup.rotation);
  clonedItem.scale.multiply(parentGroup.scale);

  attachPoint.add(clonedItem);
  if (multiplayerState) {
    multiplayerState.addChild(object, activeItem);
  }

  applyEffects(mesh, data);

  // Handle custom mutations
  if (data.environmentMutations && data.environmentMutationDetails) {
    for (let i = 0; i < data.environmentMutations.length; i++) {
      const mutation = data.environmentMutations[i];
      const mutationKey = mutation.toLowerCase();

      // Handle both 'custom_halo' and 'customhalo' formats
      if (mutationKey.startsWith('custom')) {
        // Find the matching detail for this mutation
        const detail = data.environmentMutationDetails.find(d => d.type?.toLowerCase() === mutationKey);

        if (detail && detail.color) {
          try {
            const color = new THREE.Color(detail.color);
            if (detail.emissive) {
              mesh.material.emissive.set(color);
            } else {
              mesh.material.color.set(color);
            }
          } catch (error) {
            console.error('[EquipItem] Failed to apply custom mutation color:', error);
          }
        }
        break; // Only apply the first custom mutation found
      }
    }
  }

}

function applyEffects(mesh, data) {
  let isGold = !!data.growthMutation && data.growthMutation.toLowerCase() === 'gold';
  if (isGold) mesh.material.emissive.set(0xf5c125);
  toggleActiveEffects(isGold, 'EFFECT0002');

  let isChilled = !!data.environmentMutations && data.environmentMutations.includes('Chilled');
  if (isChilled) mesh.material.emissive.set(0x7dd1ff);
  toggleActiveEffects(isChilled, 'EFFECT0003');
  
  let isWet = !!data.environmentMutations && data.environmentMutations.includes('Wet');
  if (isWet) mesh.material.color.set(0x3385e8);
  toggleActiveEffects(isWet, 'EFFECT0004');
  
  let isFrozen = !!data.environmentMutations && data.environmentMutations.includes('Frozen')
  if (isFrozen) {
    mesh.material.color.set(0x68BACA);
    if (isGold) mesh.material.emissive.set(0xf5c125);
  }

  const frozen = activeItem.children[1];
  frozen.visible = isFrozen;
}

function equipEgg(itemId, data) {

  if (!eggMap.has(itemId)) return;

  animateHeldItem(animationItemHold);

  const clonedItem = clonedItemsPool.get(itemId);
  if (!clonedItem) return;

  activeItem = clonedItem;
  if (!object.userData.isEmoting)
    activeItem.visible = true;

  activeItem.position.set(0, 0.35, 0);
  activeItem.rotation.set(3.1416, 1.54, 0);
  activeItem.scale.set(0.0065, 0.0065, 0.0065);

  clearActiveEffects();

  attachPoint.add(clonedItem);
  if (multiplayerState) {
    multiplayerState.addChild(object, clonedItem);
  }
}
function equipPet(itemId, data) {

  const playerActiveItem = petMap.get(itemId);

  animateHeldItem(animationItemHold);

  const clonedItem = clonedItemsPool.get(itemId);
  if (!clonedItem) return;

  activeItem = clonedItem;
  if (!object.userData.isEmoting)
    activeItem.visible = true;

  // activeItem.position.set( 0, 0.05, 0 );
  // activeItem.rotation.set( 3.1416, 1.54, 2 );
  // activeItem.scale.set( 0.0065, 0.0065, 0.0065 );

  clearActiveEffects();

  const parentGroup = tools;
  clonedItem.position.copy(parentGroup.position);
  clonedItem.rotation.copy(parentGroup.rotation);
  clonedItem.scale.set(0.0065, 0.0065, 0.0065);

  clonedItem.position.y += 0.05;
  clonedItem.position.x -= 0.20;
  clonedItem.position.z += 0.10;

  clonedItem.rotation.x += Math.PI * 1.5;
  clonedItem.rotation.y += Math.PI * 0.05;


  attachPoint.add(clonedItem);
  if (multiplayerState) {
    multiplayerState.addChild(object, activeItem);
  }
}

const densityData = {
  SEED001: 1,
  SEED002: 4,
  SEED003: 5,
  SEED004: 1,
  SEED005: 4,
  SEED006: 1,
  SEED007: 1,
  SEED008: 1,
  SEED009: 1,
  SEED010: 4,
  SEED011: 1,
  SEED012: 3,
  SEED013: 2,
  SEED014: 3,
  SEED015: 4,
  SEED016: 2,
  SEED017: 1,
  SEED018: 3,
  SEED019: 2,
  SEED020: 2,
  SEED021: 1,
  SEED022: 2,
  SEED023: 1,
  SEED024: 2,
  SEED025: 2,
  SEED026: 2,
  SEED027: 2,
  SEED028: 1,
  SEED029: 2,
  SEED030: 1,
  SEED031: 1,
  SEED032: 1
};
let isSeedEquipped = false;
let emptyObject = new THREE.Object3D();
function equipSeed(itemId, seed) {
  // run unequip logic since there is no seed item model
  unequipAll(undefined);
  blendedAction?.fadeOut(0.25);
  blendedAction = null;
  object.userData.blendedAction = null;

  activeItem = emptyObject; //to prevent it from being undefined / null...this should be an Object3D normally
  isSeedEquipped = true;
  // run garden density logic
  EventBus.instance.send("gardenDensity:preview", { toggle: true, density: densityData[itemId] });
}

function unequipAll(data) {

  if (isSeedEquipped) {
    EventBus.instance.send("gardenDensity:preview", { toggle: false, density: 0 });
    isSeedEquipped = false;
  }

  if (!activeItem) return;

  try {
    if (multiplayerState) {
      multiplayerState.removeChild(object, activeItem.uuid);
    }
  } catch (e) { }
  if (activeItem.parent) {
    try {
      activeItem.parent.remove(activeItem);
    } catch (e) { }
  }

  activeItem.visible = false;
  activeItem = undefined;
  prevInventoryItemId = undefined;

  effectsMap.forEach(e => {
    e.visible = false;
    e.dispatchEvent({ type: 'vfx.toggle', toggle: false });
  });
  clearActiveEffects();
}

function toggleEquippedItemVisibility(toggle) {
  if (!activeItem) return;

  activeItem.visible = toggle;

  for (const effectId of activeEffects) {
    const activeEffect = effectsMap.get(effectId);
    activeEffect.visible = toggle;
    activeEffect.dispatchEvent({ type: 'vfx.toggle', toggle: toggle });
  }

}

function toggleActiveEffects(toggle, effectId) {
  const vfx = effectsMap.get(effectId);
  const _toggle = object.userData.isEmoting ? false : toggle;
  vfx.visible = toggle;
  vfx.dispatchEvent({ type: 'vfx.toggle', toggle: _toggle });

  if (toggle) {
    if (!activeEffects.includes(effectId))
      activeEffects.push(effectId);
  } else {
    const idx = activeEffects.indexOf(effectId);
    if (idx !== -1)
      activeEffects.splice(idx, 1);
  }
}

function clearActiveEffects() {
  activeEffects.length = 0;
}

function onAddToInventory(response) {
  if (!response.success) {
    return;
  }

  processAddEgg(response.data);
}

async function addEgg() {
  player.userData.sendWsMessage("api:inventory:add", { itemId: "EGG0001", itemType: "egg" }, onAddToInventory);
}

function processAddEgg(result) {

  if (result) {

    globalThis.updateUserWholeInventory(result);

  }

}

function animateHeldItem(action) {
  //Revised for shorter fade-in and slightly faster playback for smoother equip transitions
  //Faster and more responsive animation when equipping items
  if (blendedAction && blendedAction._clip.name === action) {
    blendedAction.reset();
    blendedAction.play();
    return;
  }
  if (object.userData.blendedAction) {
    object.userData.blendedAction.stop();
  }
  blendedAction?.stop();

  blendedAction = mixer.clipAction(action);
  object.userData.blendedAction = blendedAction;

  if (!blendedAction || object.userData.isEmoting) return;

  blendedAction.enabled = true;
  blendedAction.reset();

  const currentAnimation = typeof object.userData.animation === "string"
    ? object.userData.animation
    : object.userData.animation?.action._clip.name;

  if ('Idle' === currentAnimation) {
    blendedAction.setEffectiveWeight(10);
    isFadeInToIdle = true;
    isFadeInToMoving = false;
  } else {
    blendedAction.setEffectiveWeight(0.6);
    isFadeInToMoving = true;
    isFadeInToIdle = false;
  }

  blendedAction.setEffectiveTimeScale(1.25);
  blendedAction.fadeIn(0.15);
  blendedAction.play();
  blendedAction.timeScale = 1.25;
  // blendedAction.setLoop(THREE.LoopOnce, 1);

}