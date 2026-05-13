let scene;
let camera;
let object;
let player;
let multiplayerState;

let material;
let texture;

let width;
let height;
let flip;
let xOffset;
let yOffset;
let zOffset;
let xRotation;
let yRotation;
let zRotation;

let useAi;

let col = 0;
let row = 0;
let currentIndex = 0;

let imagePlane;
let currentImage;
let textData;

let startObjectVisible = true;
let billboardIndex = 0;
let billboardExists = true;

let isGardenElderBillboard = false;
// Called only once when the behavior is instantiated
this.init = function (game) {
  scene = game.scene;
  camera = game.camera;
  player = game.player;
  multiplayerState = game.multiplayerState;
}

// Called when the behavior is added to the target
this.onStart = function () {
  object = this.target
  behaviorId = this.id;

  billboardIndex = this.attributes.billboardIndex;

  width = this.attributes.width;
  height = this.attributes.height;
  flip = this.attributes.flip;
  xOffset = this.attributes.xOffset;
  yOffset = this.attributes.yOffset;
  zOffset = this.attributes.zOffset;
  xRotation = this.attributes.xRotation;
  yRotation = this.attributes.yRotation;
  zRotation = this.attributes.zRotation;

  col = this.attributes.col;
  row = this.attributes.row;

  useAi = this.attributes.useAi;

  texture = loadTexture(this.attributes.image);
  material = new THREE.MeshBasicMaterial({ map: texture, transparent: false, side: THREE.FrontSide });

  imagePlane = addImagePlane();

  // Doing this so the object is visible in Stem Studio
  startObjectVisible = this.attributes.startObjectVisible;
  toggleObjectVisiblityOnStart(startObjectVisible);

  toggleImageVisibility(this.attributes.startImageVisible);
  updateTexture(0);

  setEventListeners();

}

function onLoginSuccess(event, data) {
  loadOtherPlayerBillboard();
}

function loadTexture(image) {
  const _texture = new THREE.TextureLoader().load(image);
  _texture.colorSpace = THREE.SRGBColorSpace;
  _texture.wrapS = THREE.ClampToEdgeWrapping;
  _texture.wrapT = THREE.ClampToEdgeWrapping;

  return _texture;
}

function addImagePlane() {
  const geometry = new THREE.PlaneGeometry(width, height);
  const _imagePlane = new THREE.Mesh(geometry, material);
  object.add(_imagePlane);
  _imagePlane.position.set(xOffset, yOffset, zOffset);
  _imagePlane.rotation.copy(object.rotation);
  _imagePlane.rotation.set(object.rotation.x + xRotation, object.rotation.y + yRotation, object.rotation.z + zRotation)
  if (flip)
    _imagePlane.rotation.y *= -1;

  return _imagePlane;
}

function loadOtherPlayerBillboard() {
  if (multiplayerState) {
    const playerInRoom = multiplayerState.getPlayers();

    playerInRoom.forEach(p => {
      if (p.uuid === player.uuid) return;
      const value = p.data.get(object.name);
      if (value) {
        const { image, billboardExists } = JSON.parse(value);

        if (image) {
          if (useAi) {
            if (typeof image !== "string" || image.length <= 10) {
              currentIndex = 0;
              currentImage = 'noLink';
              material.map = texture;
              material.needsUpdate = true;
            } else {
              // Update currentImage when loading a valid image
              currentImage = image;
              currentIndex = 0;
              updateTexture(0, image);
            }
          } else {
            // For non-AI billboards, image is the index
            currentIndex = image;
            updateTexture(image);
          }

          if (!startObjectVisible) object.visible = billboardExists;
        }
      }
    });
  }
}

this.onStateUpdated = function (key, value) {

  if (key === object.name) {

    if (useAi) {
      updateTexture(0, value);
    } else {
      updateTexture(value);
    }
  }
}

this.onStop = function () {
  removeEventListeners();
}

function toggleObjectVisiblityOnStart(visible) {
  object.visible = visible;
}

function toggleImageVisibility(toggle) {
  imagePlane.visible = toggle

  if (imagePlane.visible) {
    const idx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === object.uuid);
    if (idx === -1)
      globalThis.aiInteractables.push(object);
  } else {
    const idx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === object.uuid);
    if (idx !== -1)
      globalThis.aiInteractables.splice(idx, 1);
  }

}

function setAsInteractable() {
  object.userData.canChangeImage = true;
  object.userData.interactable = true;

  object.userData.aiInteractableData = {
    target: imagePlane,
    offsetPos: {
      x: 0,
      y: -0.5,
      z: 0
    }
  }
}

function updateTexture(index, generatedImage = '') {

  if (useAi && generatedImage.length > 10) {
    const _texture = new THREE.TextureLoader().load(generatedImage);
    _texture.colorSpace = THREE.SRGBColorSpace;
    material.map = _texture;
    material.needsUpdate = true;
  } else {
    const _col = index % col;
    const _row = Math.floor(index / col);

    texture.repeat.set(1 / col, 1 / row);
    texture.offset.set(_col / col, 1 - (_row + 1) / row);
  }

  if (textData)
    object.userData.toggleText?.(true, textData?.topText, textData?.bottomText);
}

//#region
function setEventListeners() {
  object.addEventListener("toggle-image", toggleImageEvent);
  object.userData.toggleCyclable = toggleCyclable;

  if (multiplayerState) {
    multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
    multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
    multiplayerState.addOnPlayerAddedListener(onPlayerAdded);

    EventBus.instance.subscribe("login.success", onLoginSuccess);
    object.addEventListener("gardenElder:load", onGardenElderLoad);
  }

  EventBus.instance.subscribe("account:switch:cleanup:billboard", onAccountSwitchCleanup);
}

function removeEventListeners() {
  object.removeEventListener("toggle-image", toggleImageEvent);
  object.removeEventListener("action.changeImage", onChangeImage);
  object.removeEventListener("gardenElder:load", onGardenElderLoad);
  object.removeEventListener("gardenElder:remove", onGardenElderRemove);
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
  EventBus.instance.unsubscribe("account:switch:cleanup:billboard", onAccountSwitchCleanup);
}

function toggleImageEvent(event) {
  toggleImageVisibility(event.toggle);
}

let delayTimeout;
function onChangeImage(data) {

  const { image, topText, bottomText } = data;

  textData.topText = topText;
  textData.bottomText = bottomText;

  if (useAi) {
    currentImage = image;
    if (!currentImage) {
      currentIndex = 0;
      currentImage = 'noLink';
      material.map = texture;
      material.needsUpdate = true;
    }
    updateTexture(0, currentImage);
    updateTextureInDB(0, currentImage, topText, bottomText);
  } else {
    currentIndex = (currentIndex + 1) % 6;
    updateTexture(currentIndex);

    delayTimeout?.cancel();
    delayTimeout = rafDelayFunc(1000);
    delayTimeout.promise.then(() => {
      updateTextureInDB(currentIndex, topText, bottomText);
    });
  }

  if (multiplayerState)
    updateTextureInMultiplayer();
}

function openGenerateImageUi() {
  EventBus.instance.send("toggle-billboard-generation", { toggle: true, billboard: object });
  if (!billboardExists) {
    billboardExists = true;
    object.visible = true;
    updateTextureInDB(0, currentImage, textData.topText, textData.bottomText);
    updateTextureInMultiplayer();
  }
}

function toggleCyclable(toggle) {
  if (toggle) {
    if (useAi) {
      object.removeEventListener("action.changeImage", openGenerateImageUi);
      object.addEventListener("action.changeImage", openGenerateImageUi);

      object.removeEventListener("billboard:changeImage", onChangeImage);
      object.addEventListener("billboard:changeImage", onChangeImage);
    } else {
      object.removeEventListener("action.changeImage", onChangeImage);
      object.addEventListener("action.changeImage", onChangeImage);
    }

    setAsInteractable();

    getTextureInDB().then(result => {

      object.visible = loadBillboard(globalThis.userModel.name, result?.data);

      if (currentImage.length > 10) {
        EventBus.instance.send("billboard:addImageToSelection", { image: currentImage, textData: textData });
        updateTexture(0, currentImage);
      } else {
        currentImage = 'noLink';
        EventBus.instance.send("billboard:addImageToSelection", { image: undefined, textData: textData });
        updateTexture(currentIndex);
      }

      // This is needed after cleanup when switching instances (For interacability)
      if (imagePlane && imagePlane.visible) {
        const idx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === object.uuid);
        if (idx === -1) {
          globalThis.aiInteractables.push(object);
        }
      }

      if (multiplayerState) {
        //multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
        updateTextureInMultiplayer();
      }
    });

  } else {
    object.removeEventListener("action.changeImage", onChangeImage);
    const idx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === object.uuid);
    if (idx !== -1)
      globalThis.aiInteractables.splice(idx, 1);
  }
}

function loadBillboard(name, data) {
  currentImage = data?.image ?? 'noLink';
  currentIndex = data?.index ?? 0;
  textData = {
    topText: data?.topText ?? {
      text: `${name}'s`,
      color: "white",
      font: "baloo-2"
    },
    bottomText: data?.bottomText ?? {
      text: "Garden",
      color: "white",
      font: "baloo-2"
    }
  }

  if (billboardIndex === 1 && (!data?.topText || !data?.bottomText)) billboardExists = false;

  return billboardExists;
}

function onPlayerAdded(_player) { 
  if (player.uuid === _player.uuid) return;
  //if (isGardenElderBillboard) return;
  if (object.userData.interactable) return;
  
  const value = _player.data.get(object.name);
  if (value) {
    try {
      const { image, billboardExists } = JSON.parse(value);

      if (image) {
        if (useAi) {
          if (typeof image !== "string" || image.length <= 10) {
            currentIndex = 0;
            currentImage = 'noLink';
            material.map = texture;
            material.needsUpdate = true;
          } else {
            // Update currentImage when loading valid image
            currentImage = image;
            currentIndex = 0;
            updateTexture(0, image);
          }
        } else {
          currentIndex = image;
          updateTexture(image);
        }

        if (!startObjectVisible) object.visible = billboardExists;
      }
    } catch (error) {
      console.error('>>>[DynamicWorldSpaceImage] Error parsing billboard data from new player:', error);
    }
  }
}

function onPlayerRemoved(_player) {
  if (isGardenElderBillboard) return;
  if (object.userData.interactable) return;
  if (player.uuid === _player.uuid) return;

  const playerInRoom = multiplayerState.getPlayers();

  let hasObject = false;
  for (const [key, value] of playerInRoom) {
    if (key.uuid === player.uuid) continue;
    hasObject = value.data.has(object.name);
    if (hasObject) break;
  }

  if (!hasObject) {
    if (useAi) {
      updateTexture(0, 'noLink');
      material.map = texture;
      material.needsUpdate = true;
    } else {
      updateTexture(0);
    }

    if (!startObjectVisible) object.visible = false;
  }
}

function onPlayerDataChanged(_player, _key) {
  if (player.uuid === _player.uuid) return;
  if (object.name !== _key) return;

  const billboardNameMatch = object.name.match(/^Billboard(\d+)\.\d+$/);
  if (!billboardNameMatch) {
    return;
  }
  
  const billboardFieldId = parseInt(billboardNameMatch[1]);
  
  // Get current player's fieldId
  let currentPlayerFieldId;
  if (multiplayerState) {
    const slot = multiplayerState.getSlot();
    currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : parseInt(localStorage.getItem('fieldId'));
  } else {
    currentPlayerFieldId = parseInt(localStorage.getItem('fieldId'));
  }
  
  if (billboardFieldId === currentPlayerFieldId) {
    // This billboard belongs to the current player, don't update!!!
    return;
  }

  const value = _player.data.get(_key);
  const { image, billboardExists } = JSON.parse(value);
  if (useAi) {
    if (image.length <= 10) {
      currentIndex = 0;
      currentImage = 'noLink';
      material.map = texture;
      material.needsUpdate = true;
    }
    updateTexture(0, image);
  } else {
    updateTexture(image);
  }

  if (!startObjectVisible) object.visible = billboardExists;
}
//#endregion

function updateTextureInMultiplayer() {
  if (!multiplayerState) return;

  const data = {
    image: useAi ? currentImage : currentIndex,
    billboardExists: billboardExists
  }

  const payload = JSON.stringify(data);
  //multiplayerState.setBehaviorData(object, behaviorId, object.name, data);
  multiplayerState.setPlayerData(object.name, payload);
}

async function updateTextureInDB(index, imageLink = '', topText, bottomText) { // return not needed
  player.userData.sendWsMessage("api:billboard:updateImage", {
    billboardIndex: billboardIndex,
    index: index,
    image: imageLink,
    topText: topText,
    bottomText: bottomText
  }, (response) => {
    if (!response.success)
      console.error(response);
  });
}

async function getTextureInDB(userId = null) {
  return new Promise((resolve, reject) => {
    player.userData.sendWsMessage("api:billboard:getImage", { billboardIndex: billboardIndex }, (response) => {
      if (!response.success) {
        console.error(response);
        resolve(response);
      }

      resolve(response);
    }, userId);
  })
}

function rafDelayFunc(ms) {
  let rafId;
  const promise = new Promise((resolve) => {
    let start;
    function step(timestamp) {
      if (!start) start = timestamp;
      if (timestamp - start >= ms)
        resolve();
      else
        rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);
  });

  return {
    promise,
    cancel: () => {
      if (rafId) cancelAnimationFrame(rafId);
    }
  }
}

function onGardenElderLoad(data) {
  if (!multiplayerState) return;

  object.addEventListener("gardenElder:remove", onGardenElderRemove);

  const { elderData } = data;
  getTextureInDB(elderData._id).then(result => {
    object.visible = loadBillboard(elderData.username, result?.data);

    if (currentImage.length > 10) {
      updateTexture(0, currentImage);
    } else {
      currentImage = 'noLink';
      updateTexture(currentIndex);
    }

    billboardExists = true;
    object.visible = true;
    updateTextureInMultiplayer();
    isGardenElderBillboard = true;
  })
}

function onGardenElderRemove(data) {
  isGardenElderBillboard = false;
  currentImage = 'noLink';
  billboardExists = false;
  updateTexture(currentIndex);
  updateTextureInMultiplayer();
  object.visible = false;
}

function onAccountSwitchCleanup() {
  // cleanup boards after acc switch
  if (isGardenElderBillboard) {
    return;
  }
  
  // Get current player's fieldId
  let currentPlayerFieldId;
  if (multiplayerState) {
    const slot = multiplayerState.getSlot();
    currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : localStorage.getItem('fieldId');
  } else {
    currentPlayerFieldId = localStorage.getItem('fieldId');
  }
  
  const billboardNameMatch = object.name.match(/^Billboard(\d+)\.\d+$/);
  if (!billboardNameMatch) {
    // skip others boards -- imp!
    return;
  }
  
  const billboardFieldId = parseInt(billboardNameMatch[1]);
  const isCurrentPlayerBillboard = billboardFieldId === parseInt(currentPlayerFieldId);
  
  // Clean up current player's own billboards (interactable ones)
  if (isCurrentPlayerBillboard) {
    // Remove interactabless
    object.removeEventListener("action.changeImage", onChangeImage);
    object.removeEventListener("action.changeImage", openGenerateImageUi);
    object.removeEventListener("billboard:changeImage", onChangeImage);
    
    // Remove from interactables
    const idx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === object.uuid);
    if (idx !== -1) {
      globalThis.aiInteractables.splice(idx, 1);
    }
    
    // Reset userData properties that make it interactable
    object.userData.canChangeImage = true;
    object.userData.interactable = true;
    //object.userData.aiInteractableData = undefined;
    
    // Reset state
    isGardenElderBillboard = false;
    currentImage = 'noLink';
    currentIndex = 0;
    billboardExists = true;
    textData = undefined;
    
    if (useAi) {
      material.map = texture;
      material.needsUpdate = true;
    } else {
      updateTexture(0);
    }
    
    if (!startObjectVisible) {
      object.visible = false;
    }
    
    // Clear multiplayer data
    if (multiplayerState) {
      updateTextureInMultiplayer();
    }
    
    console.log(`>>>[DynamicWorldSpaceImage] Billboard ${billboardIndex} (${object.name}) cleaned up for account switch`);
  } else {
    if (!object.userData.interactable) {
      currentImage = 'noLink';
      currentIndex = 0;
      textData = undefined;
      
      // Reset texture
      if (useAi) {
        material.map = texture;
        material.needsUpdate = true;
      } else {
        updateTexture(0);
      }
      
      // Hide the billboard initially, but onPlayerAdded will show it if a player has data
      if (!startObjectVisible) {
        object.visible = false;
      }
      
      console.log(`>>>[DynamicWorldSpaceImage] Billboard ${billboardIndex} (${object.name}) - other player's billboard reset for account switch`);
    }
  }
}