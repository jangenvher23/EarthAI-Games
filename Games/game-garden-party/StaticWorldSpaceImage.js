let scene;
let camera;
let object;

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

let imagePlane;

// Called only once when the behavior is instantiated
this.init = function(game) {
    scene = game.scene;
    camera = game.camera;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target
    
    width = this.attributes.width;
    height = this.attributes.height;
    flip = this.attributes.flip;
    xOffset = this.attributes.xOffset;
    yOffset = this.attributes.yOffset;
    zOffset = this.attributes.zOffset;
    xRotation = this.attributes.xRotation;
    yRotation = this.attributes.yRotation;
    zRotation = this.attributes.zRotation;

    texture = new THREE.TextureLoader().load(this.attributes.image);
    texture.colorSpace = THREE.SRGBColorSpace;
    
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.FrontSide });

    const geometry = new THREE.PlaneGeometry(width, height);
    imagePlane = new THREE.Mesh(geometry, material);

    object.add(imagePlane);
    imagePlane.position.set(xOffset, yOffset, zOffset);
    imagePlane.rotation.copy(object.rotation);
    imagePlane.rotation.set(object.rotation.x + xRotation, object.rotation.y + yRotation, object.rotation.z + zRotation)
    if (flip)
        imagePlane.rotation.y *= -1;

    toggleImageVisibility(this.attributes.startVisible);
    setEventListeners();
}

this.onRemoved = function() {
    removeEventListeners();
}

function toggleImageVisibility(toggle) {
    imagePlane.visible = toggle
}

//#region
function setEventListeners() {
    object.addEventListener("toggle-image", toggleImageEvent);
}

function removeEventListeners() {
    object.removeEventListener("toggle-image", toggleImageEvent);
}

function toggleImageEvent(event) {
    toggleImageVisibility(event.toggle);
}
//#endregion