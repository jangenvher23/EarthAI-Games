/* Arena setup: forwards brawl:goalScored to MatchManager, brawl:boostApply to targets. Attach to Arena root. */

const EVENTS = {
	GOAL_SCORED: 'brawl:goalScored',
	BOOST_APPLY: 'brawl:boostApply'
};

const defaults = {
	goalBlueObjectName: 'BlueGoal',
	goalRedObjectName: 'RedGoal',
	boostPadTag: 'BoostPad'
};

let gameManager;
let goalBlue;
let goalRed;
let boostPads = [];
let matchManagerObject;

function findInScene(root, name) {
	if (!root || !name) return null;
	if (root.getObjectByName && typeof root.getObjectByName === 'function') {
		var found = root.getObjectByName(name);
		if (found) return found;
	}
	var found = null;
	if (root.traverse && typeof root.traverse === 'function') {
		root.traverse(function(obj) {
			if (obj.name === name && !found) found = obj;
		});
	}
	return found;
}

this.init = function(game) {
	gameManager = game;
	if (gameManager.scene) {
		goalBlue = findInScene(gameManager.scene, this.attributes.goalBlueObjectName || defaults.goalBlueObjectName);
		goalRed = findInScene(gameManager.scene, this.attributes.goalRedObjectName || defaults.goalRedObjectName);
		matchManagerObject = findInScene(gameManager.scene, 'MatchManager');
	}
};

this.onEvent = function(msg, data) {
	if (msg === EVENTS.GOAL_SCORED) {
		var team = data && data.team;
		if (!matchManagerObject && gameManager.scene) matchManagerObject = findInScene(gameManager.scene, 'MatchManager');
		if (matchManagerObject && gameManager.behaviorManager) {
			gameManager.behaviorManager.sendEventToObjectBehaviors(matchManagerObject, 'brawl:goalScored', { team: team });
		}
	} else if (msg === EVENTS.BOOST_APPLY) {
		gameManager.behaviorManager.sendEventToObjectBehaviors(data.target, 'brawl:boostApply', data);
	}
};
