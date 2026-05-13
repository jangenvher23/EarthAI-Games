// Attributes
let materialColor;
let isDoubleSided;

let object;

// Called only once when the behavior is instantiated
this.init = function(game) {
    materialColor = this.attributes.materialColor;
    isDoubleSided  = this.attributes.isDoubleSided;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;

    swapMaterial();
}

function swapMaterial() {
    const noLightMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(materialColor),
        side: isDoubleSided ? THREE.DoubleSide : THREE.FrontSide, // optional, in case the camera sees the back
    });

    object.traverse(obj => {
        if (obj.material) {
            const oldMaterial = obj.material;
            obj.material = noLightMaterial;
            oldMaterial.dispose();
        }
    })
}
