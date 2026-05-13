let group = null;
let spriteGroup = null;
const removeObjects = () => {
     group?.traverse(child => {
        if (child) {
            group.remove(child);
        }
    });
    group?.removeFromParent()
    spriteGroup?.traverse(child => {
        if (child) {
            spriteGroup.remove(child);
        }
    });
    spriteGroup?.removeFromParent()
}
const addObjectToGroup = () => {
    const material = new THREE.MeshStandardMaterial({
        color: 0x0fa0e3,
        opacity: 0.4
    });
    const geometry = new THREE.BoxGeometry(5, 0.001, 5);
    const meshPlane = new THREE.Mesh(geometry, material);
    group.add(meshPlane);
    // Create a div element for the black rounded object with text
    const div = document.createElement("div");
    div.style.width = "100px";
    div.style.height = "50px";
    div.style.backgroundColor = "black";
    div.style.borderRadius = "25px"; // Rounded corners
    div.style.display = "flex";
    div.style.alignItems = "center";
    div.style.justifyContent = "center";
    div.style.color = "white";
    div.innerText = "This is CSS3DObject"; // Text to be displayed
    const object = new CSS3DObject(div);
    object.position.set(3, 4, 3);
    object.scale.set(0.1, 0.1, 0.1);
    
    group.add(object);
}
const addSpriteObjectToGroup = () => {
    const material = new THREE.MeshStandardMaterial({
        color: 0x0fa0e3,
        opacity: 0.4
    });
    const geometry = new THREE.BoxGeometry(5, 0.001, 5);
    const meshPlane = new THREE.Mesh(geometry, material);
    spriteGroup.add(meshPlane);
    // Create a div element for the black rounded object with text
    const div = document.createElement("div");
    div.style.width = "100px";
    div.style.height = "50px";
    div.style.backgroundColor = "black";
    div.style.borderRadius = "25px"; // Rounded corners
    div.style.display = "flex";
    div.style.alignItems = "center";
    div.style.justifyContent = "center";
    div.style.color = "white";
    div.innerText = "This is CSS3DSprite"; // Text to be displayed
    const object = new CSS3DSprite(div);
    object.position.set(10, 3, 10);
    object.scale.set(0.1, 0.1, 0.1);
    
    spriteGroup.add(object);
}
// Called only once when the behavior is instantiated
this.init = function(game) {
}
// Called when the behavior is disposed
this.dispose = function() {
}
// Called when the behavior is resumed
this.onResumed = function() {
}
// Called when the behavior is paused
this.onPaused = function() {
}
// Called when the behavior is added to the target
this.onAdded = function() {
    group = new THREE.Group();
    spriteGroup = new THREE.Group();
    addObjectToGroup();
    //addSpriteObjectToGroup();
    // this.target.parent.add(group);
    this.target.add(group);
}
// Called when the behavior is removed from the target
this.onRemoved = function() {
    //removeObjects();
}
// Called every frame to update the behavior
this.update = function(deltaTime) {
   
}
// Called when attributes are updated
this.onAttributesUpdated = function() {
}