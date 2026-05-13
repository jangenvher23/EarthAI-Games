
// Game Properties
let scene;
let player;

// Attributes
let defaultFenceTexture;

let object;
let targetObj;
let useAssignedTargetObject = false;

// Called only once when the behavior is instantiated
this.init = function (game) {
  scene = game.scene;
  player = game.player;

  defaultFenceTexture = this.attributes.defaultFenceTexture;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  object = this.target;

  object.userData.toggleInteractable = toggleInteractable;
  object.userData.editFence = editFence;
}

function editFence() {
  const model = typeof targetObj.userData.fencePreviewModel !== "string" ? targetObj.userData.fencePreviewModel : targetObj;
  EventBus.instance.send("toggle-texture-generation", {
    toggle: true,
    model: model,
    modelRotationOverrides: {
      x: 0,
      y: 90,
      z: 0
    },
    options: {
      defaultTexturePreview: defaultFenceTexture,
      defaultTexture: targetObj.userData.fencePreviewDefaultTexture,
      texture: targetObj.userData.textureSettings.texture,
      color: targetObj.userData.textureSettings.color
    },
    onSave: onSaveChanges
  })
}

function onSaveChanges(texture, color) {
  targetObj.userData.updateFenceTexture({texture, color});
}

//#region Interactable Data
function toggleInteractable(_target) {
  object.userData.canEditFence = true;

  object.userData.interactable = true;
  object.userData.aiInteractableData = {
    target: object,
    offsetPos: {
      x: 0,
      y: -0.15,
      z: 0
    }
  }

  targetObj = _target;

  globalThis.aiInteractables.push(object);
}
//#endregion