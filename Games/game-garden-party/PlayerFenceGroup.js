// Game Properties
let scene;
let player;
// Attributes
let fenceModelName;

let fenceGroup;
let textureLoader = new THREE.TextureLoader();
let defaultTexture;

let fencePreviewModel;
let fencePreviewMaterial;
let fencePreviewDefaultTexture;

let fenceMaterial = undefined;

let targetObj;
let interactableOnStart = false;
const textureSettings = {
  texture: undefined,
  color: undefined
}

// Called only once when the behavior is instantiated
this.init = function (game) {
  scene = game.scene;
  player = game.player;

  fenceModelName = this.attributes.fenceModelName;
  interactableOnStart = false;
}

// Called when the behavior is added to the target
this.onAdded = function () {

  const objectToEdit = scene.getObjectByProperty('uuid', this.attributes.targetObject);
  targetObj = objectToEdit ?? this.target;

  interactableOnStart = this.attributes.interactableOnStart;

  targetObj.userData.updateFenceTexture = updateFenceTexture;
  targetObj.userData.changeFenceTexture = changeFenceTexture;
  targetObj.userData.appendStoredTextureToModal = appendStoredTextureToModal;
  targetObj.userData.textureSettings = textureSettings;
  getFences();
  getFenceModelPreview();

  requestAnimationFrame(() => {
    if (interactableOnStart) this.target.userData.toggleInteractable(targetObj);
  });
}

function getFences() {
  targetObj.traverse(child => {
    if (child.isMesh && child.material) {
      const fenceObj = child;
      if (!fenceObj.isMesh) {
        fenceObj = fenceObj.children[0];
      }

      if (!fenceMaterial) {
        fenceMaterial = fenceObj.material;
      }

      fenceObj.material?.dispose();
      fenceObj.material = fenceMaterial;
    }
  })

  defaultTexture = fenceMaterial.map;
  fenceMaterial.emissiveIntensity = 0.2;
}

function getFenceModelPreview() {
  fencePreviewModel = scene.getObjectByName(fenceModelName);
  fencePreviewModel.traverse(child => {
    if (child.isMesh)
      fencePreviewMaterial = child.material;
  });

  if (fencePreviewMaterial)
    fencePreviewDefaultTexture = fencePreviewMaterial.map;

  targetObj.userData.fencePreviewModel = targetObj.uuid === fencePreviewModel.uuid ? targetObj.uuid : fencePreviewModel;
  targetObj.userData.fencePreviewDefaultTexture = fencePreviewDefaultTexture;
}

function appendStoredTextureToModal() {
  if (!textureSettings.texture?.includes("data:image/jpeg;base64"))
    return;

  EventBus.instance.send("append-generated-texture", { texture: textureSettings.texture });
}

function updateFenceTexture(textureData) {
  const updateFenceTextureInDB = () => {
    player.userData.sendWsMessage("api:fence:updateTexture", { textureSettings: textureData });
  };

  changeFenceTexture(textureData.texture, textureData.color, true, updateFenceTextureInDB);
}

function changeFenceTexture(texture, color, updateMultiplayer = false, onFinish = null) {
  if (texture === "default")
    resetTexture(updateMultiplayer);
  else
    applyTexture(texture, updateMultiplayer);

  applyColorOverlay(color, updateMultiplayer);

  // Update Multiplayer Fence Manager
  if (updateMultiplayer)
    EventBus.instance.send("fencemanager.update-fence", { key: targetObj.name, texture: texture, color: color });

  if (onFinish)
    onFinish();
}

function applyTexture(textureToLoad, updateFencePreview) {
  if (!fenceMaterial)
    return;

  const texture = textureLoader.load(textureToLoad);
  texture.colorSpace = THREE.SRGBColorSpace;
  fenceMaterial.map = texture;
  fenceMaterial.needsUpdate = true;

  textureSettings.texture = textureToLoad;

  // Apply to Fence Preview
  if (updateFencePreview) {
    fencePreviewMaterial.map = texture;
    fencePreviewMaterial.needsUpdate = true;
  }
}

function resetTexture(updateFencePreview) {
  fenceMaterial.map = defaultTexture;
  fenceMaterial.needsUpdate = true;

  textureSettings.texture = "default";

  // Apply to Fence Preview
  if (updateFencePreview) {
    fencePreviewMaterial.map = fencePreviewDefaultTexture;
    fencePreviewMaterial.needsUpdate = true;
  }
}

function applyColorOverlay(color, updateFencePreview) {
  if (!fenceMaterial)
    return;

  const hexColor = globalThis.getHexFromColor(color);
  fenceMaterial.emissive.set(hexColor);

  textureSettings.color = color;
  // Apply to Fence Preview
  if (updateFencePreview) {
    fencePreviewMaterial.emissive.set(hexColor);
  }
}