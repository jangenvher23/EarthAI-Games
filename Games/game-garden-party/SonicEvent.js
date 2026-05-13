let game;
let object;
let physics;
let behaviorId;
let multiplayerState;
let npcMovementBehaviour;

let action = () => {};

// Attributes
let requiredCompletions;
let giveCoinInterval;
let coinAmount;
let sonicCooldown;
let maxEventDuration;

let completedRequests = 0;
let isReady = true;
let isActive = false;
let processing = false;
let currencyType = 'playcoin';
let eventElapsed = 0;
let giveCoinElapsed = 0;
let cooldownElapsed = 0;
let isCooldown = false;

const idlePosition = new THREE.Vector3(0, -45, 0);
const eventStartPosition = new THREE.Vector3(20.1788, 0, 70);
this.init = function (_game) {
	game = _game;
	physics = _game.physics;
	multiplayerState = _game.multiplayerState;

	requiredCompletions = this.attributes.requiredCompletions;
	coinAmount = this.attributes.coinAmount;
	giveCoinInterval = this.attributes.giveCoinInterval;
	sonicCooldown = this.attributes.sonicCooldown;
	maxEventDuration = this.attributes.maxEventDuration;
}
this.onStart = function () {
	object = this.target;
	behaviorId = this.id;

	object.visible = false;
	object.position.copy(idlePosition);
	physics.setOrigin(object.uuid, idlePosition);
	setEventListeners();

}

this.onStop = function () {
	removeEventListeners();
}

//#region Events
function setEventListeners() {
	if ( multiplayerState ) {
		multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
	}
	object.addEventListener('npc:movement:onReachEnd', onReachEnd);
    EventBus.instance.subscribe("sonic.register-completion", onRegisterCompletionEvent);
}

function removeEventListeners() {
	object.removeEventListener('npc:movement:onReachEnd', onReachEnd);
    EventBus.instance.unsubscribe("sonic.register-completion", onRegisterCompletionEvent);
}

this.update = function (deltaTime) {
	if ( isCooldown ) {
		cooldownElapsed += deltaTime;
		if ( cooldownElapsed >= sonicCooldown ) {
			EventBus.instance.unsubscribe("sonic.register-completion", onRegisterCompletionEvent);
			EventBus.instance.subscribe("sonic.register-completion", onRegisterCompletionEvent);
			isCooldown = false;
		}
	}

	if ( isActive ) {
		eventElapsed += deltaTime;

		if ( eventElapsed >= maxEventDuration ) {
			onReachEnd(null);
		}
	}
	action(deltaTime);
}

this.onStateUpdated = function(key, value) {
	if (multiplayerState.isHost())
		return;

	if (key === "SonicEvent") {
		if ( value.toLowerCase() !== 'true' ) return; // do nothing when false (it is handled client-side for now)
		completedRequests = 0;
		toggleSonic(true);
	}
}

function spawnSonic() {
	object.scale.set(1, 1, 1);
	object.position.copy(eventStartPosition);
	physics.setOrigin(object.uuid, eventStartPosition);
	object.dispatchEvent( {type: 'npc:movement:switchAction', action: 'idle', reset: true} );
	action = giveCoins;
}

function onReachEnd(data) {
	finishSonic();
	EventBus.instance.unsubscribe("sonic.register-completion", onRegisterCompletionEvent);
	object.position.copy(idlePosition);
	physics.setOrigin(object.uuid, idlePosition);
	object.dispatchEvent( {type: 'npc:movement:switchAction', action: 'none', reset: true} );
	isCooldown = true;
	eventElapsed = 0;
	action = () => {};
}

function giveCoins(dt) {
	giveCoinElapsed += dt;
	if ( giveCoinElapsed < giveCoinInterval) return;

	addCurrency();
	giveCoinElapsed = 0;
}

function onRegisterCompletionEvent(event, data) {
    if (!isReady)
        return;

    completedRequests++;
    checkCompletions();
}
//#endregion
let eventCallCount = 0;
function checkCompletions() {
    if (completedRequests >= requiredCompletions) {
        
		completedRequests = 0;

		if ( multiplayerState && !multiplayerState.isHost() ) {
			eventCallCount++;
			multiplayerState.setPlayerData(object.name, `${eventCallCount}`); // to host
			return;
		} else if ( multiplayerState && multiplayerState.isHost() ) {
			multiplayerState.setBehaviorData(object, behaviorId, "SonicEvent", 'true');
		}

		toggleSonic(true);
	}
}

function toggleSonic(toggle) {
    isActive = toggle;
    isReady = !toggle;
    // TODO: SONIC LOGIC
	object.visible = isActive;
	if ( isActive ) spawnSonic();
}

function finishSonic() {
    toggleSonic(false);
	if ( multiplayerState && multiplayerState.isHost() ) {
		multiplayerState.setBehaviorData(object, behaviorId, "SonicEvent", 'false');
	}
}

function onUpdateUserCurrency(response) {
    game.player.dispatchEvent({ type: "update-user-currency", userData: response.data });
    processing = false;
}

//#region Fetch
function addCurrency() {
    if (processing)
        return;

    processing = true;
    game.player.userData.sendWsMessage("api:user:addCurrency", { type: currencyType, amount: coinAmount }, onUpdateUserCurrency); 
}

function onPlayerDataChanged(_player, _key) {
	if ( !multiplayerState.isHost() ) return;

	if ( _key === object.name ) {
		multiplayerState.setBehaviorData(object, behaviorId, "SonicEvent", 'true');
		completedRequests = 0;
		toggleSonic(true);
	}
}