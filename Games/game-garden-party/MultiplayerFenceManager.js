//Attributes
let fenceGroupNum;
let fenceGroupPrefix;

// Game Properties
let player;
let scene;
let ms;

const fenceGroups = [];
const playerFenceMap = new Map();
let selfKey;


// Called only once when the behavior is instantiated
this.init = function (game) {
  player = game.player;
  scene = game.scene;
  ms = game.multiplayerState;

  fenceGroupNum = this.attributes.fenceGroupNum;
  fenceGroupPrefix = this.attributes.fenceGroupPrefix;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  getFenceGroups();
  setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  removeEventListeners();
}

//#region Events
function setEventListeners() {
  EventBus.instance.subscribe("fencemanager.update-fence", onUpdateFenceEvent);
  EventBus.instance.subscribe("fencemanager.get-multiplayer-fences", onGetMultiplayerFencesEvent);
  EventBus.instance.subscribe("account:switch:cleanup:fence", onAccountSwitchCleanup);

  if (ms) {
    ms.addOnPlayerDataChangedListener(onPlayerDataChanged);
    ms.addOnPlayerRemovedListener(onPlayerRemoved);
  }
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("fencemanager.update-fence", onUpdateFenceEvent)
  EventBus.instance.unsubscribe("fencemanager.get-multiplayer-fences", onGetMultiplayerFencesEvent);
  EventBus.instance.unsubscribe("account:switch:cleanup:fence", onAccountSwitchCleanup);
}

function onUpdateFenceEvent(event, data) {
  if (!ms)
    return;

  const { key, texture, color } = data;
  selfKey = key;
  const textureSettings = JSON.stringify({
    texture: texture,
    color: color
  });

  ms.setPlayerData(key, textureSettings);
}

function onGetMultiplayerFencesEvent(event, data) {
  getAllMultiplayerFences();
}
//#endregion

//#region Multiplayer
function onPlayerDataChanged(_player, _key) {
  if (player.uuid === _player.uuid)
    return;

  if (!_key.includes("PlayerFences_"))
    return;

  // Extract fieldId from key
  const fenceKeyMatch = _key.match(/^PlayerFences_(\d+)$/);
  if (fenceKeyMatch) {
    const fenceFieldId = parseInt(fenceKeyMatch[1]);

    // Get current player's fieldId
    let currentPlayerFieldId;
    if (ms) {
      const slot = ms.getSlot();
      currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : parseInt(localStorage.getItem('fieldId'));
    } else {
      currentPlayerFieldId = parseInt(localStorage.getItem('fieldId'));
    }

    // If this fence belongs to the current player, don't update!!!
    if (!isNaN(currentPlayerFieldId) && currentPlayerFieldId > 0 && fenceFieldId === currentPlayerFieldId) {
      return;
    }
  }

  const value = _player.data.get(_key);
  if (!value)
    return;

  const { texture, color } = JSON.parse(value);
  if (!texture)
    return;

  const fenceGroup = findFenceGroup(_key);
  if (!fenceGroup)
    return;

  const group = playerFenceMap.get(_player.uuid) ?? [];
  group.push(fenceGroup);
  playerFenceMap.set(_player.uuid, group);
  fenceGroup.userData.changeFenceTexture(texture, color, false);
}

function onPlayerRemoved(_player) {
  const fenceGroup = playerFenceMap.get(_player.uuid);

  if (!fenceGroup) return;

  if (fenceGroup.length <= 0)
    return;

  for (let i = 0; i < fenceGroup.length; i++) {
    fenceGroup[i].userData.changeFenceTexture("default", "no-color", false);
  }

  playerFenceMap.delete(_player.uuid);
}

function onAccountSwitchCleanup() {
  // Clear all other players' fences (from playerFenceMap)
  playerFenceMap.forEach((fenceGroup, playerUuid) => {
    if (fenceGroup && fenceGroup.length > 0) {
      for (let i = 0; i < fenceGroup.length; i++) {
        fenceGroup[i].userData.changeFenceTexture("default", "no-color", false);
      }
    }
  });

  playerFenceMap.clear();

  // Clear local player's own fence (not in playerFenceMap)
  let fieldId;
  if (ms) {
    const slot = ms.getSlot();
    fieldId = (slot !== null && slot !== undefined) ? (slot + 1) : Number(localStorage.getItem('fieldId'));
  } else {
    fieldId = Number(localStorage.getItem('fieldId'));
  }

  if (fieldId) {
    const localPlayerFenceGroup = scene.getObjectByName(`PlayerFences_${fieldId}`);
    if (localPlayerFenceGroup && localPlayerFenceGroup.userData.changeFenceTexture) {
      localPlayerFenceGroup.userData.changeFenceTexture("default", "no-color", false);
      console.log(`>>>[MultiplayerFenceManager] Local player fence (field ${fieldId}) cleared for account switch`);
    }
  }
}

function getAllMultiplayerFences() {
  if (!ms)
    return;

  // Get current player's fieldId
  let currentPlayerFieldId;
  if (ms) {
    const slot = ms.getSlot();
    currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : parseInt(localStorage.getItem('fieldId'));
  } else {
    currentPlayerFieldId = parseInt(localStorage.getItem('fieldId'));
  }

  const playersInRoom = ms.getPlayers();
  playersInRoom.forEach(p => {
    let foundFenceGroup = undefined;
    let fenceTexture = undefined;
    let fenceColor = undefined;

    let fenceUpdatedCount = 0;
    for (let i = 0; i < fenceGroups.length; i++) {
      const fenceGroupName = fenceGroups[i].name;

      // Extract fieldId from fence group_nmae
      const fenceKeyMatch = fenceGroupName.match(/^PlayerFences_(\d+)$/);
      if (fenceKeyMatch && !isNaN(currentPlayerFieldId) && currentPlayerFieldId > 0) {
        const fenceFieldId = parseInt(fenceKeyMatch[1]);

        // If this fence belongs to the current player, don't update!!!
        if (fenceFieldId === currentPlayerFieldId) {
          continue;
        }
      }

      const value = p.data.get(fenceGroupName);
      if (!value)
        continue;

      const { texture, color } = JSON.parse(value);
      if (texture) {
        foundFenceGroup = fenceGroups[i];
        fenceTexture = texture;
        fenceColor = color;

        foundFenceGroup.userData.changeFenceTexture(fenceTexture, fenceColor, false);

        const group = playerFenceMap.get(p.uuid) ?? [];
        group.push(foundFenceGroup);
        playerFenceMap.set(p.uuid, group);

        fenceUpdatedCount++;
      }

      if (fenceUpdatedCount >= 2) break; // Own and Garden Elder Fence should be the only two(2) fence groups to update
    }
  });
}

//#endregion

function getFenceGroups() {
  for (let i = 0; i < fenceGroupNum; i++) {
    const fenceGroup = scene.getObjectByName(`${fenceGroupPrefix}${i + 1}`);
    if (!fenceGroup)
      continue;

    fenceGroups.push(fenceGroup);
  }
}

function findFenceGroup(groupName) {
  return fenceGroups.find((fenceGroup) => { return fenceGroup.name === groupName });
}