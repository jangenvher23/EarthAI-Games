/* 
fires events to weapon holder using input from the player

attributes = {
	triggerFireBeginEvent: 'fireWeaponBegin',
	triggerFireEndEvent: 'fireWeaponEnd',
	triggerReloadEvent: 'reloadWeapon',
	triggerAimBeginEvent: 'aimBegin',
	triggerAimEndEvent: 'aimEnd'
}
*/

const script = this;

const defaults = {
	triggerFireBeginEvent: 'weapon:fireBegin',
	triggerFireEndEvent: 'weapon:fireEnd',
	triggerReloadEvent: 'weapon:reload',
	triggerAimBeginEvent: 'weapon:aimBegin',
	triggerAimEndEvent: 'weapon:aimEnd'
};

let gameManager;

script.init = function(game) {
	console.warn("-------------------WeaponController script initialized with attributes:", script.attributes);
	gameManager = game;
	document.addEventListener('mousedown', onMouseDown);
	document.addEventListener('mouseup', onMouseUp);
	document.addEventListener('keydown', onKeyDown);
}

script.dispose = function() {
	console.warn("-------------------WeaponController script disposed");
	document.removeEventListener('mousedown', onMouseDown);
	document.removeEventListener('mouseup', onMouseUp);
	document.removeEventListener('keydown', onKeyDown);
}

function onMouseDown(e) {
	if (e.button === 0) { // Left Click
		sendEvent(script.attributes.triggerFireBeginEvent || defaults.triggerFireBeginEvent);
	} else if (e.button === 2) { // Right Click
		sendEvent(script.attributes.triggerAimBeginEvent || defaults.triggerAimBeginEvent);
	}
}

function onMouseUp(e) {
	if (e.button === 0) {
		sendEvent(script.attributes.triggerFireEndEvent || defaults.triggerFireEndEvent);
	} else if (e.button === 2) {
		sendEvent(script.attributes.triggerAimEndEvent || defaults.triggerAimEndEvent);
	}
}

function onKeyDown(e) {
	if (e.key.toLowerCase() === 'r') {
		sendEvent(script.attributes.triggerReloadEvent || defaults.triggerReloadEvent);
	}
}

function sendEvent(eventName) {
	// console.warn("Weapon Controller sending event:", eventName);
	gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, eventName, null);
}

