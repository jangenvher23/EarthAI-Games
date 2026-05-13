let game;
let camera;
let scene;
let renderer;
let object;
// Called only once when the behavior is instantiated
this.init = function(_game) {
	game = _game;
	scene = game.scene;
	camera = game.camera;
	renderer = _game.renderer;
}

let attachPoint;
let harvestables;
const harvestablesMap = new Map();
let effects;
const effectsMap = new Map();
const raycaster = new THREE.Raycaster();
// Called when the behavior is added to the target
this.onAdded = function() {

	object = this.target;

	document.addEventListener('keydown', onKeyDown);
	game.objectPicker.callbacks.set("custom", new Set);
   	// game.objectPicker.on("custom", onObjectPicked);

}

// Called when the behavior is removed from the target
this.onRemoved = function() {

	document.removeEventListener('keydown', onKeyDown);
	// game.objectPicker.off("custom", onObjectPicked);

}

let a = 0,b = 0,c = 0;
function onKeyDown(event) {

	if ( event.code === 'KeyE' )
		tryAction();

}


function tryAction() {

	console.log(`##### ACTION!!!`);
	if ( game.objectPicker.mouseMoved ) {

		game.objectPicker.mouseMoved = false;

		const rect = renderer.domElement.getBoundingClientRect();
		raycaster.setFromCamera( {
			x: ((game.objectPicker.mouseMoveX - rect.left) / rect.width) * 2 - 1,
			y: -((game.objectPicker.mouseMoveY - rect.top) / rect.height) * 2 + 1 }, camera );

		const intersects = raycaster.intersectObjects( scene.children )[0];
		const origin = intersects.object;
		// Harvesting
		if ( !!origin.userData.canHarvest || !!origin.parent.children[0].userData.canHarvest ) { // second checker is for frozen

			origin.traverseAncestors(o => { // Find highest parent object in Scene

				if ( !!o.parent && o.parent.isScene ) {

					o.dispatchEvent( { type: 'action.harvest-crop', crop: origin } );
					return;

				}

			});

		}

		// Talking
		if (origin.userData.canTalk || origin.parent.userData.canTalk) {
			origin.dispatchEvent( {type: 'action.talk' } )
			origin.parent.dispatchEvent({ type: `action.talk` });
		}

	}

	// game.objectPicker.mouseMoved = false;
	// game.objectPicker.pickObject("custom", game.objectPicker.mouseMoveX, game.objectPicker.mouseMoveY);
}

function onObjectPicked(origin, obj) {

	//console.log(obj);
	// if ( !!origin.userData.canHarvest || !!origin.parent.children[0].userData.canHarvest ) { // second checker is for frozen
	// 	obj.dispatchEvent( {type: 'action.harvest-crop', crop: origin } );
	// }

	// Talking
	// if (obj.userData.canTalk || origin.parent.userData.canTalk) {
	// 	obj.dispatchEvent( {type: 'action.talk' } )
    //     origin.parent.dispatchEvent({ type: `action.talk` });
	// }

}