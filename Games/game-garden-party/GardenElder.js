let scene;
let physics;
let player;
let multiplayerState;
let behaviorManager;

let object;
let behaviorId;

let hasGardenElderSetup = false;
let isGardenElderEnabled = false;
let elderData;
let startPosition;
let fieldSystemBehavior;
let billboards = [];

let plotHitArea;
const elderFieldIds = [6, 5, 4, 3, 2, 1];
const occupiedSlot = [];
let elderFieldId = 6;
let playerLimitToRemove;
let playerLimitToAdd;
let onHostChangedListener, onPlayerAddedListener, onPlayerRemovedListener;

const elderAccounts = [
  "eggs@kitchen.com",
  "cheese@kitchen.com",
  "pickle@kitchen.com",
  "knife@kitchen.com",
]

this.init = function (_game) {
  scene = _game.scene;
  physics = _game.physics;
  player = _game.player;
  multiplayerState = _game.multiplayerState;
  behaviorManager = _game.behaviorManager;

  playerLimitToRemove = this?.attributes?.playerLimitToRemove ?? 3;
  playerLimitToAdd = this?.attributes?.playerLimitToAdd ?? 3;
  plotHitArea = this.attributes.plotHitArea;

}

let field = {};
this.onStart = function () {
  object = this.target;
  behaviorId = this.id;

  object.visible = false;
  object.userData.variable = 'Guest';
  globalThis.interactables.push(object);
  EventBus.instance.subscribe('login.success', onElderStart);
  EventBus.instance.subscribe('account:switch:cleanup:elder', onAccountSwitchCleanup);
  EventBus.instance.subscribe('account:switch:load:elder', onAccountSwitchLoad);

  if (multiplayerState) {
    onHostChangedListener = multiplayerState.addOnHostChangedListener(() => {
      if (multiplayerState.isHost()) {
        console.warn(`[Host Change] You are now the new host`);
        setupEventListeners();
      }
    });
  }
}

function setupEventListeners() {
  if (onPlayerAddedListener) {
    multiplayerState.removeOnPlayerAddedListener(onPlayerAddedListener);
    onPlayerRemovedListener = undefined;
  }

  if (onPlayerRemovedListener) {
    multiplayerState.removeOnPlayerRemovedListener(onPlayerRemovedListener);
    onPlayerRemovedListener = undefined;
  }

  onPlayerRemovedListener = multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
  onPlayerAddedListener = multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe('login.success', onElderStart);
  EventBus.instance.unsubscribe('account:switch:cleanup:elder', onAccountSwitchCleanup);
  EventBus.instance.unsubscribe('account:switch:load:elder', onAccountSwitchLoad);

  if (onHostChangedListener) {
    multiplayerState.removeOnHostChangedListener(onHostChangedListener);
    onHostChangedListener = undefined;
  }

  if (onPlayerAddedListener) {
    multiplayerState?.removeOnPlayerAddedListener(onPlayerAddedListener);
    onPlayerRemovedListener = undefined;
  }

  if (onPlayerRemovedListener) {
    multiplayerState?.removeOnPlayerRemovedListener(onPlayerRemovedListener);
    onPlayerRemovedListener = undefined;
  }
}

async function onAccountSwitchCleanup() {
  // Clear elder fence on private account switch -- must be local onlyyy!
  if (elderFieldId) {
    const playerFenceGroup = scene.getObjectByName(`PlayerFences_${elderFieldId}`);
    if (playerFenceGroup && playerFenceGroup.userData.changeFenceTexture) {
      playerFenceGroup.userData.changeFenceTexture("default", "no-color", false);
    }
  }
  removeAvatar();
}

async function onAccountSwitchLoad(event, data) {
  let isPrivate = false;
  if (data && typeof data.isPrivate === 'boolean') {
    isPrivate = data.isPrivate;
  } else {
    // Fallback
    if (globalThis.isPrivateInstance) {
      const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
      isPrivate = await globalThis.isPrivateInstance(inviteCode);
    }
  }

  if (isPrivate) {
    // Keep disabled (already removed by cleanup)
    return;
  }

  // Public instance - restore elde
  console.log('>>>[GardenElder] Public instance - restoring Garden Elder');
  onElderStart();
}

this.update = function (deltaTime) { }
this.onStop = function () { }

this.onStateUpdated = function (key, value) {
  if (multiplayerState.isHost())
    return;
  if (!value) return;

  if (key === "gardenElder") {
    const data = JSON.parse(value);
    if (data.isEnabled) {
      elderData = data;
      setAvatar(data.origin);
    } else {
      removeAvatar();
    }
  }
}

async function onElderStart(event, data) {
  if (!multiplayerState) return;
  if (hasGardenElderSetup) return;

  // Check if in private instance - disable elder completely
  if (globalThis.isPrivateInstance) {
    const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
    const isPrivate = await globalThis.isPrivateInstance(inviteCode);
    if (isPrivate) {
      console.log('>>[GardenElder] Private instance detected - disabling Garden Elder');
      removeAvatar();
      return;
    }
  }

  if (!multiplayerState.isHost()) {
    tryInitialSyncOnMultiplayer();
    return;
  }

  setupEventListeners();
  field = getField();
  setupElder();
}

function getField() {
  const fieldSystem = scene.getObjectByName("FieldSystem");
  const fieldSystemBehaviors = behaviorManager.getTargetBehaviorsById(fieldSystem, "nico.fieldsystem");
  fieldSystemBehavior = fieldSystemBehaviors[0];

  const field = {
    fieldId: elderFieldId,
    fieldCoordinates: fieldSystemBehavior.fieldCoordinates[Math.max(0, elderFieldId - 1)],
  }

  return field;
}
function setupElder() {
  if (hasGardenElderSetup) return;
  // load elder account
  const elder = elderAccounts[THREE.MathUtils.randInt(0, elderAccounts.length - 1)];
  getElderData(elder);
  hasGardenElderSetup = true;
}

function getElderData(email) {
  const username = email.split("@")[0];
  player.userData.sendWsMessage("api:user:getByEmail", { email: email, username: username, isGuest: false }, onElderDataReceived);
}

function onElderDataReceived(response) {
  const { data } = response;

  elderData = data;

  globalThis.gardenElderData = {
    isEnabled: true,
    name: data.name,
    playcoins: data.playcoins
  }

  const plots = fieldSystemBehavior.getPlots([`Plot${elderFieldId}.1`, `Plot${elderFieldId}.2`]);
  //const _plotHitArea = scene.getObjectByProperty('uuid', plotHitArea); 
  const _plotHitArea = scene.getObjectByName("plotHitBox_merged.glb 1");

  if (!plots || !_plotHitArea) {
    console.error('[GARDEN ELDER] NO PLOT FOUND');
    return;
  }

  elderData.plotTargets = fieldSystemBehavior.createPlotTarget(_plotHitArea, plots);
  // set plants
  EventBus.instance.send('gardenElder:load', elderData);

  billboards = [`Billboard${elderFieldId}.0`, `Billboard${elderFieldId}.1`];
  for (let i = 0; i < billboards.length; i++) {
    const billboard = scene.getObjectByName(billboards[i]);
    if (!billboard) continue;
    billboard.dispatchEvent({ type: "gardenElder:load", elderData: elderData });
  }

  setFenceData(elderData, elderFieldId);

  // set avatar
  startPosition = new THREE.Vector3(field.fieldCoordinates.x, 1, field.fieldCoordinates.z);
  setAvatar(startPosition);
}

function setFenceData(userData, fieldId) {
  if (typeof userData.fenceTexture === 'string' || userData.fenceTexture instanceof String)
    userData.fenceTexture = { texture: "default", color: "no-color" };

  userData ??= {};
  userData.fenceTexture ??= { texture: "default", color: "no-color" };
  userData.fenceTexture.texture ??= "default";
  userData.fenceTexture.color ??= "no-color";

  const playerFenceGroup = scene.getObjectByName(`PlayerFences_${fieldId}`);

  playerFenceGroup.userData.changeFenceTexture(userData.fenceTexture.texture, userData.fenceTexture.color, true);
}

function onPlayerAdded(_player) {
  if (!multiplayerState) return;
  if (!multiplayerState.isHost()) return;
  const playersInRoom = multiplayerState.getPlayers();

  if (!isGardenElderEnabled || playersInRoom.size < playerLimitToRemove) return;

  // remove garden elder
  EventBus.instance.send('gardenElder:remove');
  setFenceData({}, elderFieldId);
  removeAvatar();
}

function removeBillboards() {
  for (let i = 0; i < billboards.length; i++) {
    const billboard = scene.getObjectByName(billboards[i]);
    billboard.dispatchEvent({ type: "gardenElder:remove" });
  }
}

function removeGrowAndHarvestAll() {
  const harvestAll = scene.getObjectByName(`Harvest All${elderFieldId}`);
  if (harvestAll) {
    harvestAll.dispatchEvent({ type: "gardenElder:remove" });
  }

  const growAll = scene.getObjectByName(`Grow All${elderFieldId}`);
  if (growAll) {
    growAll.dispatchEvent({ type: "gardenElder:remove" });
  }
}

async function onPlayerRemoved(_player) {

  if (!multiplayerState) return;
  if (!multiplayerState.isHost()) return;

  // Check if in private instance - don't enable elderrrrrr
  if (globalThis.isPrivateInstance) {
    const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
    const isPrivate = await globalThis.isPrivateInstance(inviteCode);
    if (isPrivate) {
      console.log('>>[GardenElder] Private instance - keeping Garden Elder disabled');
      return;
    }
  }

  const playersInRoom = multiplayerState.getPlayers();
  if (isGardenElderEnabled || playersInRoom.size > playerLimitToAdd) return;

  playersInRoom.forEach(p => {
    occupiedSlot.push(p.slot);
  });

  const available = elderFieldIds.filter(n => !occupiedSlot.includes(n));
  elderFieldId = available?.length ? Math.max(...available) : null;
  field = getField();
  setupElder();
}

function tryInitialSyncOnMultiplayer() {
  const gardenElderData = multiplayerState.getBehaviorData(object, behaviorId, "gardenElder");
  if (!gardenElderData) return;
  const data = JSON.parse(gardenElderData);

  if (data.isEnabled) {
    elderData = data;
    setAvatar(data.origin);
  } else {
    removeAvatar();
  }

}

function updateGardenElderInMultiplayer(isEnabled) {
  if (!multiplayerState || !multiplayerState.isHost()) return;
  if (!elderData) return; // Guard against undefined elderData

  const data = {
    isEnabled: isEnabled,
    appearance: elderData.appearance,
    name: elderData.name,
    playcoins: elderData.playcoins,
    origin: startPosition
  }
  multiplayerState.setBehaviorData(object, behaviorId, "gardenElder", JSON.stringify(data));
}


function setAvatar(_origin) {
  object.userData.setCustomizableAvatarData(elderData.appearance);
  physics.setOrigin(object.uuid, _origin);
  object.dispatchEvent({ type: 'npc:movement:switchAction', action: 'roam', reset: false });
  object.visible = true;
  isGardenElderEnabled = true;
  globalThis.gardenElderData = {
    isEnabled: true,
    name: elderData.name,
    playcoins: elderData.playcoins
  }
  updateGardenElderInMultiplayer(isGardenElderEnabled);
  EventBus.instance.send("avatarInfo:gardenElderName:toggle", { toggle: true, obj: object });

  const harvestAll = scene.getObjectByName(`Harvest All${elderFieldId}`);
  if (harvestAll) {
    harvestAll.dispatchEvent({ type: "gardenElder:load" });
  }

  const growAll = scene.getObjectByName(`Grow All${elderFieldId}`);
  if (growAll) {
    growAll.dispatchEvent({ type: "gardenElder:load" });
  }

}

const hiddenPosition = new THREE.Vector3(0, -40, 0);
function removeAvatar() {
  object.dispatchEvent({ type: 'npc:movement:switchAction', action: 'none', reset: false });
  object.visible = false;
  isGardenElderEnabled = false;
  globalThis.gardenElderData = {
    isEnabled: false,
    name: 'Guest',
    playcoins: 0
  }
  // Only update multiplayer if elderData exists (was previously set)
  if (elderData) {
    updateGardenElderInMultiplayer(isGardenElderEnabled);
  }
  EventBus.instance.send("avatarInfo:gardenElderName:toggle", { toggle: false, obj: object });
  setTimeout(() => {
    physics.setOrigin(object.uuid, hiddenPosition);
  }, 2000);

  removeBillboards();
  removeGrowAndHarvestAll();
  hasGardenElderSetup = false;
}