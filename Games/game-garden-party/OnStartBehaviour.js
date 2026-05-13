let object;
let game;
let isPlayer = false;
// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
	// try {
	// 	const STORAGE_KEY = 'app_safari_reloaded_v1';

	// 	const ua = navigator.userAgent || '';
	// 	const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua);

	// 	if (!isSafari) return;
	// 	if (sessionStorage.getItem(STORAGE_KEY)) return; 

	// 	sessionStorage.setItem(STORAGE_KEY, '1');

	// 	setTimeout(() => {
	// 	location.reload();
	// 	}, 120);
	// } catch (err) {
	// 	console.error('Safari auto-reload guard failed:', err);
  // 	}
}

// Called when the behavior is disposed
this.dispose = function() {

    EventBus.instance.unsubscribe( 'start.done', setPosition );
    EventBus.instance.unsubscribe("login.success", onLoginSuccess);
}

this.onResumend = function() {

}

this.onPaused = function() {
	if (!object) return;

	if (object.userData?.isEmoting && object.userData?.stopEmote) {
		object.userData.stopEmote();
	}

	const currentAnimation = typeof object.userData.animation === "string"
		? object.userData.animation
		: object.userData.animation?.action?._clip?.name;

	if (currentAnimation !== "Idle") {
		game.physics.setCurrentAnimation(object.uuid, "Idle");
	}
}

// Called when the behavior is added to the target
this.onAdded = function() {

    object = game.player;
	object.visible = false;
    isPlayer = this.attributes.isPlayer;
    //EventBus.instance.subscribe( 'start.done', setPosition );
	EventBus.instance.subscribe("login.success", onLoginSuccess);
	EventBus.instance.subscribe("ftue.isLoaded", onFtueLoaded);
    //setPosition(null, null)
}

// Called when the behavior is removed from the target
this.onRemoved = function() {

    //EventBus.instance.unsubscribe( 'start.done', setPosition );
	EventBus.instance.unsubscribe("login.success", onLoginSuccess);
	EventBus.instance.unsubscribe("ftue.isLoaded", onFtueLoaded);
}

// Called every frame to update the behavior
this.update = function(deltaTime) {
	if ( object.position.y < -0.15 ) {
		const pos = object.position.clone();
		pos.y = 1;
		game.physics.setOrigin(object.uuid, pos);
	}
}

function setPosition() {

    const {x, y, z} = object.userData.startPosition;
    const pos = new THREE.Vector3(x * 0.45, y, z);
    object.position.copy( pos );
    game.physics.setPlayerPosition(object.uuid, pos);
	
    //EventBus.instance.unsubscribe( 'start.done', setPosition );
	
}

function onLoginSuccess(event, data) {
	object.visible = true;
	setPosition();
	EventBus.instance.unsubscribe("login.success", onLoginSuccess);
}

function onFtueLoaded(event, data) {
	const angle = computePlayerRotationBasedOnAssignedFarm();
	setPlayerRotation(angle);
	EventBus.instance.unsubscribe("ftue.isLoaded", onFtueLoaded);
}

function computePlayerRotationBasedOnAssignedFarm() {
	// Get fieldId from player slot in multiplayer or loc..
	const fieldId = game.multiplayerState ? (game.multiplayerState.getSlot() + 1) : Number(localStorage.getItem('fieldId'));
	const invert = ( fieldId % 2 === 0 ) ? -1 : 1;
	return Math.PI / 2 * invert; // result is in Radians
}

function setPlayerRotation(angle) {
	const characterBehaviors = game.behaviorManager.getTargetBehaviorsById(game.player, "character");
    const characterBehavior = characterBehaviors[0]; 

	if ( globalThis.ftueProgress[0] <= 0 && globalThis.ftueProgress[1] <= 0 ) {
		characterBehavior.setAngle(-angle);
	} else {
		characterBehavior.setAngle(angle);
	}
}