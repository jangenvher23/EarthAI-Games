let game;
let interactableTarget;
let object;
const interactableTargetDisplay = {
	name: '',
	action: '',
	offsetX: 0,
	offsetY: 1,
	offsetZ: 0
};

let interactableState = '';
let aiInteract;

this.init = function (_game) {
	game = _game;
}
this.onAdded = function () {
	object = this.target;

	interactableTarget = game.scene.getObjectByProperty('uuid', this.attributes.interactableTarget);
	interactableTargetDisplay.name = this.attributes.interactableTargetDisplayName;
	interactableTargetDisplay.action = this.attributes.interactableTargetDisplayAction;
	interactableTargetDisplay.offsetX = this.attributes.interactableTargetDisplayOffsetX;
	interactableTargetDisplay.offsetY = this.attributes.interactableTargetDisplayOffsetY;
	interactableTargetDisplay.offsetZ = this.attributes.interactableTargetDisplayOffsetZ;

	interactableState = this.attributes.interactableState;
	aiInteract = this.attributes.aiInteract;

	EventBus.instance.subscribe("login.success", onLoginSuccess);

}

function onLoginSuccess(event, data) {
	object.userData.interactable = interactableTarget.userData.interactable;
	
	if ( !object.userData.interactable ) return;
	if (!aiInteract) {
		globalThis.interactables.push(object);
		setInteractableInfo();
	} else {
		globalThis.aiInteractables.push(object);
		setAiInteractableInfo();
	}
	setInteractableListener();

	EventBus.instance.unsubscribe("login.success", onLoginSuccess);
}

function setInteractableInfo() {
	
	object.userData.interactableData = {
		name: interactableTargetDisplay.name,
		action: interactableTargetDisplay.action,
		target: object,
		offsetPos: {
			x: interactableTargetDisplay.offsetX,
			y: interactableTargetDisplay.offsetY,
			z: interactableTargetDisplay.offsetZ
		}
	}
}

function setAiInteractableInfo() {
	object.userData.aiInteractableData = {
		target: object,
		offsetPos: {
			x: interactableTargetDisplay.offsetX,
			y: interactableTargetDisplay.offsetY,
			z: interactableTargetDisplay.offsetZ
		}
	}
}

function setInteractableListener() {

	switch (interactableState) {
		case 'can-talk':
			object.userData.canTalk = true;
			break;
		case 'can-pickup':
			object.userData.canPickup = true;
			break;
		case 'can-harvest':
			object.userData.canHarvest = true;
			break;
		case 'can-change-image':
			object.userData.canChangeImage = true;
			object.removeEventListener("action.changeImage", onChangeImage);
			object.addEventListener("action.changeImage", onChangeImage);
			break;
		case 'can-hatch':
			object.userData.canHatch = true;
			break;
	}

}

this.update = function (deltaTime) {}
this.onRemoved = function () {
	removeListener();

	if (!aiInteract) {
		const idx = globalThis.interactables.findIndex(interactable => interactable.uuid === object.uuid);
		if (idx !== -1)
			globalThis.interactables.splice(idx, 1);
	} else {
		const idx = globalThis.aiInteractables.findIndex(interactable => interactable.uuid === object.uuid);
		if (idx !== -1)
			globalThis.aiInteractables.splice(idx, 1);
	}
}

function onChangeImage(event) {
	interactableTarget.dispatchEvent( { type: event.type } );
}

function removeListener() {
	EventBus.instance.unsubscribe("login.success", onLoginSuccess);
	object.removeEventListener("action.changeImage", onChangeImage);
}