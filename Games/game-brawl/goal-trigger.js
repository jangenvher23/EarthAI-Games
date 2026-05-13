/* Goal trigger: when ball enters, fire brawl:goalScored (ball in blue goal = red scored). Attach to goal object. */

const EVENTS = {
	GOAL_SCORED: 'brawl:goalScored'
};

const defaults = {
	team: 'blue',
	ballObjectName: 'SoccerBall',
	goalCooldownSeconds: 1
};

let gameManager;
let ballObject;
let arenaOrMatchManager;
let lastGoalTime = -999;

function getTimeSeconds() {
	if (gameManager && typeof gameManager.getTotalTime === 'function') return gameManager.getTotalTime();
	return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
}

function fireGoalScored(team, cooldownSeconds) {
	var cooldown = cooldownSeconds != null ? cooldownSeconds : defaults.goalCooldownSeconds;
	var now = getTimeSeconds();
	if (now - lastGoalTime < cooldown) return;
	lastGoalTime = now;
	if (arenaOrMatchManager && gameManager.behaviorManager) {
		gameManager.behaviorManager.sendEventToObjectBehaviors(arenaOrMatchManager, EVENTS.GOAL_SCORED, { team: team });
	} else if (typeof EventBus !== 'undefined' && EventBus.instance) {
		EventBus.instance.send(EVENTS.GOAL_SCORED, { team: team });
	}
}

this.init = function(game) {
	gameManager = game;
	if (gameManager.scene && gameManager.scene.getObjectByName) {
		ballObject = gameManager.scene.getObjectByName(this.attributes.ballObjectName || defaults.ballObjectName);
		arenaOrMatchManager = gameManager.scene.getObjectByName('Arena') || gameManager.scene.getObjectByName('MatchManager');
	}
};

// this.onTriggerEnter = function(other) {
// 	if (!other || !ballObject) return;
// 	if (other.uuid === ballObject.uuid || other.name === (this.attributes.ballObjectName || defaults.ballObjectName)) {
// 		var team = this.attributes.team || defaults.team;
// 		if (typeof console !== 'undefined' && console.log) console.log('[goal-trigger] ball in goal, team scored:', team);
// 		fireGoalScored(team, this.attributes.goalCooldownSeconds);
// 	}
// };
