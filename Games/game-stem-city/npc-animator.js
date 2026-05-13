/*
attributes = {
	walkAnimation: string,   // animation name for walking (default: 'walk')
	runAnimation:  string,   // animation name for running (default: 'run')
	idleAnimation: string,   // animation name for idle (default: 'idle')
	walkSpeedMultiplier: number, // multiplier for the walk speed received from walker (default: 1.0)
	runSpeedMultiplier: number,  // multiplier for the run speed received from walker (default: 1.0)
	idleSpeed:     number,   // playback speed for idle/wait (default: 1.0)
	fadeDuration:  number,   // blend time between animations in seconds (default: 0.3)
}
*/

const script = this;

const EVENTS = {
	WALK: 'npc:walk',
	RUN: 'npc:run',
	IDLE: 'npc:idle',
	WAIT: 'npc:wait',
};

const defaults = {
	walkAnimation: 'walk',
	runAnimation: 'run',
	idleAnimation: 'idle',
	walkSpeedMultiplier: 1.0,
	runSpeedMultiplier: 1.0,
	idleSpeed: 1.0,
	fadeDuration: 0.3,
};

let gameManager = null;
let currentAnimation = null;

script.init = function(game) {
	gameManager = game;
};

script.onEvent = function(msg, data) {
	if (msg === EVENTS.WALK) {
		const walkerSpeed = data?.speed || 1.0;
		const finalSpeed = walkerSpeed * attr('walkSpeedMultiplier', defaults.walkSpeedMultiplier);
		playNpcAnimation(attr('walkAnimation', defaults.walkAnimation), finalSpeed);
	} else if (msg === EVENTS.RUN) {
		const walkerSpeed = data?.speed || 1.0;
		const finalSpeed = walkerSpeed * attr('runSpeedMultiplier', defaults.runSpeedMultiplier);
		playNpcAnimation(attr('runAnimation', defaults.runAnimation), finalSpeed);
	} else if (msg === EVENTS.IDLE || msg === EVENTS.WAIT) {
		playNpcAnimation(attr('idleAnimation', defaults.idleAnimation), attr('idleSpeed', defaults.idleSpeed));
	}
};

function playNpcAnimation(name, speed) {
	if (!name || !gameManager?.animationController) return;
	if (currentAnimation === name) return;

	currentAnimation = name;
	gameManager.animationController.playAnimation(
		script.target,
		name,
		speed,
		false,
		attr('fadeDuration', defaults.fadeDuration),
	);
}

function attr(key, fallback) {
	const val = script.attributes?.[key];
	return val !== undefined && val !== null ? val : fallback;
}
