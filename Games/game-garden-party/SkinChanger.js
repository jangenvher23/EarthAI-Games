// Game Properties
let scene;

// Attributes
let bodyMeshName;
let skinColor;

let bodyPart;

let object;

// Called only once when the behavior is instantiated
this.init = function(game) {
    skinColor = this.attributes.skinColor;
    bodyMeshName = this.attributes.bodyMeshName;
}

// Called when the behavior is added to the target
this.onStart = function() {
    object = this.target;
    applySkinColor();
}

function applySkinColor() {
    bodyPart = object.getObjectByName(bodyMeshName);
    bodyPart.material.color.set(skinColor);
}
