// Game Properties
let scene;

let object;

// Called only once when the behavior is instantiated
this.init = function(game) {

}

// Called when the behavior is added to the target
this.onStart = function() {
    object = this.target;

	const meshColor = this.attributes.meshColor; // Array
    const meshName = this.attributes.meshName; // Array

	for ( let i = 0; i < meshName.length; i++ ) {
    	applyColor(meshName[i], meshColor[i]);
	}
}

function applyColor(name, color) {
    const part = object.getObjectByName(name.trim());

	if ( !part ) {
		console.warn(`[Material Editor] Mesh: ${name} was not found. Skipping color application...`);
		return;
	}

    part.material.color.set(color);
}
