let game;
// Called only once when the behavior is instantiated
this.init = function(_game) {
	game = _game;
}

// Called when the behavior is added to the target
this.onAdded = function() {

	document.addEventListener('keyup', onKeyUp);
	game.objectPicker.callbacks.set("talk", new Set);
    game.objectPicker.on("talk", onTalkPerformed);
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
	document.removeEventListener('keyup', onKeyUp);
}

function onKeyUp(event) {

	if ( event.code === 'KeyE' )
		tryTalk()
}

function tryTalk() {
	game.objectPicker.pickObject("talk", game.objectPicker.mouseMoveX, game.objectPicker.mouseMoveY);
}

function onTalkPerformed(origin, obj) {
	if (obj.userData.canTalk || origin.parent.userData.canTalk) {
		obj.dispatchEvent( {type: 'action.talk' } )
        origin.parent.dispatchEvent({ type: `action.talk` });
	}

}