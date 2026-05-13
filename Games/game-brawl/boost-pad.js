/* Boost pad: on trigger enter sends brawl:boostApply to player. Set boostType/duration/magnitude via attributes. */

const EVENTS = {
	BOOST_APPLY: 'brawl:boostApply'
};

const defaults = {
	boostType: 'speed',
	duration: 3,
	magnitude: 1.5
};

let gameManager;

this.init = function(game) {
	gameManager = game;
};

this.onTriggerEnter = function(other) {
	if (!other || !gameManager || !gameManager.behaviorManager) return;
	var type = this.attributes.boostType || defaults.boostType;
	var duration = this.attributes.duration ?? defaults.duration;
	var magnitude = this.attributes.magnitude ?? defaults.magnitude;
	gameManager.behaviorManager.sendEventToObjectBehaviors(other, EVENTS.BOOST_APPLY, {
		boostType: type,
		duration: duration,
		magnitude: magnitude,
		target: other
	});
};
