let gameManager;
let camera;
let object;
//follow actual player object
function getFollowTarget() {
	if (gameManager && gameManager.player) return gameManager.player;
	var scene = gameManager && gameManager.scene;
	if (scene && scene.getObjectByName) {
		var p = scene.getObjectByName('PlayerSphere') || scene.getObjectByName('Player');
		if (p) return p;
	}
	return object || null;
}

const cameraPosition=new THREE.Vector3();
/**
 * @this {Behavior}
 * Called only once when the behavior is instantiated, target is not set yet.
 * If this function returns a promise, other behaviors will wait for it to resolve.
 * @param {GameManager} game - GameManager instance providing access to physics, player, scene, camera, etc.
 * @returns {void | Promise<void>}
 */
this.init=function(game) {
	gameManager=game;
	camera=game.camera;

	// Pause engine camera controls
	game.cameraControl.pause();

	const attr=this.attributes;
	cameraPosition.set(attr.cameraPosition.x,attr.cameraPosition.y,attr.cameraPosition.z);
};

/**
 * @this {Behavior}
 * Called when the behavior is disposed.
 * Clean up any resources, listeners, or timers here.
 * @returns {void}
 */
this.dispose=function() {

};

/**
 * @this {Behavior}
 * Called when the behavior is started.
 * If this function returns a promise, the behavior will not be fully started until the promise resolves.
 * @returns {void | Promise<void>}
 */
this.onStart=function() {
	object = this.target; 
	setupCamera();
};

/**
 * @this {Behavior}
 * Called when the behavior is stopped.
 * @returns {void}
 */
this.onStop=function() {

};

/**
 * @this {Behavior}
 * Called every frame to update the behavior.
 * @param {number} deltaTime - Time elapsed since last frame in seconds
 * @returns {void}
 */
this.update=function(deltaTime) {
	updateCameraPosition(); 
};

function setupCamera() {
	camera.position.copy(cameraPosition);
}

function updateCameraPosition() {
	const target = getFollowTarget();
	if (!target) return;
	const uX = target.position.x;
	const uY = target.position.y + cameraPosition.y;
	const uZ = target.position.z + cameraPosition.z;

	camera.position.set(uX, uY, uZ);
	camera.lookAt(target.position);
}

/**
 * @this {Behavior}
 * Called when the behavior is paused.
 * @returns {void}
 */
this.onPaused=function() {

};

/**
 * @this {Behavior}
 * Called when the behavior is resumed after being paused.
 * @returns {void}
 */
this.onResumed=function() {

};

/**
 * @this {Behavior}
 * Called when the behavior attributes are updated.
 * Use this to respond to changes in configuration.
 * @returns {void}
 */
this.onAttributesUpdated=function() {

};

/**
 * @this {Behavior}
 * Called when the game is started or resumed.
 * @returns {void}
 */
this.onReset=function() {

};

/**
 * @this {Behavior}
 * Called when multiplayer state is updated in GameManager.storage.
 * @param {string} key - State key that was updated
 * @param {string | undefined} value - New state value (undefined if deleted)
 * @returns {void}
 */
this.onStateUpdated=function(key,value) {

};

/**
 * @this {Behavior}
 * Called when an event is received.
 * @param {string} msg - Event message/type
 * @param {any} data - Event data payload
 * @returns {void}
 */
this.onEvent=function(msg,data) {

};

/**
 * @this {Behavior}
 * Called when the behavior is added to an object, target is set and you can access the object.
 * @deprecated This method is deprecated in favor of onStart
 * @returns {void | Promise<void>}
 */
this.onAdded=function() {

};

/**
 * @this {Behavior}
 * Called when the behavior is removed from an object.
 * @deprecated This method is deprecated, use onStop instead
 * @returns {void}
 */
this.onRemoved=function() {

};

/**
 * @this {Behavior}
 * Called when the behavior is added to the editor (editor mode only).
 * @param {any} editor - Editor instance
 * @returns {void}
 */
this.onEditorAdded=function(editor) {

};

/**
 * @this {Behavior}
 * Called when the behavior is removed from the editor (editor mode only).
 * Note: This is not called when editor is disposed, like when you switch to game mode.
 * @returns {void}
 */
this.onEditorRemoved=function() {

};

/**
 * @this {Behavior}
 * Called when the editor is disposed (editor mode only).
 * Called when you switch to game mode or close the editor.
 * Clean up any resources or listeners you added in onEditorAdded.
 * @returns {void}
 */
this.onEditorDispose=function() {

};

/**
 * @this {Behavior}
 * Called when the editor is updated (editor mode only).
 * @returns {void}
 */
this.onEditorUpdate=function() {

};

/**
 * @this {Behavior}
 * Called when the editor panel is shown (editor mode only).
 * @returns {void}
 */
this.onEditorPanelShown=function() {

};

/**
 * @this {Behavior}
 * Called when the editor panel is hidden (editor mode only).
 * @returns {void}
 */
this.onEditorPanelHidden=function() {

};

/**
 * @this {Behavior}
 * Called when the editor attributes are updated (editor mode only).
 * @returns {void}
 */
this.onEditorAttributesUpdated=function() {

};

/**
 * @this {Behavior}
 * Called when an event is received in editor mode (editor mode only).
 * @param {string} msg - Event message/type
 * @param {any} data - Event data payload
 * @returns {void}
 */
this.onEditorEvent=function(msg,data) {

};
