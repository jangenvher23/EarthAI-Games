/*
 * Obstacle-Wall
 *
 * attributes (optional):
 *   obstacleTemplateName  default 'Obstacle-Wall'
 *   moveAmplitude        half travel distance (default 2)
 *   moveSpeed            radians per second (default 0.8)
 *   obstaclePositions    optional [ {x,z}, ... ] else 4 symmetric positions
 */

const EVENTS = { START_MATCH: 'brawl:startMatch' };
var SHARED_KEY = '__ObstacleWallSpawner_list';
var SHARED_TIME_KEY = '__ObstacleWallSpawner_moveTime';

var DEFAULT_POSITIONS = [
	{ x: -8, z: 3 },
	{ x: -8, z: -3 },
	{ x: 8, z: 3 },
	{ x: 8, z: -3 }
];

var DEFAULTS = {
	obstacleTemplateName: 'Obstacle-Wall',
	moveAmplitude: 2,
	moveSpeed: 0.8
};

var gameManager = null;
var startMatchToken = null;
var moveTime = 0;
var templateObject = null;
var _logOnce = true;

function applyDepthTestFalseToMaterials(root) {
	if (!root) return;
	function applyOnObj(obj) {
		if (!obj || !obj.material) return;
		var mat = obj.material;
		if (Array.isArray(mat)) {
			for (var i = 0; i < mat.length; i++) if (mat[i]) mat[i].depthTest = false;
		} else {
			mat.depthTest = false;
		}
	}
	applyOnObj(root);
	if (typeof root.traverse === 'function') root.traverse(applyOnObj);
}

function findInScene(root, name) {
	if (!root || !name) return null;
	if (typeof root.getObjectByName === 'function') {
		var o = root.getObjectByName(name);
		if (o) return o;
	}
	var out = null;
	if (typeof root.traverse === 'function') {
		root.traverse(function(obj) {
			if (obj.name === name && !out) out = obj;
		});
	}
	return out;
}

function getSpawnedList() {
	if (!gameManager) return [];
	var list = gameManager[SHARED_KEY];
	if (!Array.isArray(list)) return [];
	return list;
}

function setSpawnedList(list) {
	if (gameManager) gameManager[SHARED_KEY] = list;
}

function getMoveTime() {
	if (gameManager && gameManager[SHARED_TIME_KEY] != null) return gameManager[SHARED_TIME_KEY];
	return moveTime;
}

function setMoveTime(t) {
	moveTime = t;
	if (gameManager) gameManager[SHARED_TIME_KEY] = t;
}

function getPhysics() {
	if (!gameManager) return null;
	var p = gameManager.physics || (gameManager.app && gameManager.app.physics) || null;
	if (p && typeof p.setOrigin !== 'function' && p.physics) p = p.physics;
	if (p && typeof p.setOrigin !== 'function' && p.getPhysics && typeof p.getPhysics === 'function') p = p.getPhysics();
	return p;
}

async function onStartMatch(msg, data) {
	var scene = gameManager && gameManager.scene;
	if (!scene) return;

	var templateName = (this.attributes && this.attributes.obstacleTemplateName) || DEFAULTS.obstacleTemplateName;
	templateObject = findInScene(scene, templateName);
	if (!templateObject && this.target && this.target.name === templateName) templateObject = this.target;
	if (!templateObject) return;

	// Only the template object runs spawn; clones have this behavior too but must not spawn again
	if (this.target !== templateObject) return;

	// Disable obstacles
	if (data && data.obstaclesEnabled === false) {
		if (templateObject) {
			templateObject.visible = false;
			templateObject.position.set(0, -10000, 0);
		}
		var list = getSpawnedList();
		for (var i = 0; i < list.length; i++) {
			if (gameManager.removeObject) gameManager.removeObject(list[i]);
		}
		setSpawnedList([]);
		return;
	}

	if (!gameManager.cloneObject || !gameManager.addObject) return;

	var amplitude = (this.attributes && this.attributes.moveAmplitude != null) ? this.attributes.moveAmplitude : DEFAULTS.moveAmplitude;
	var speed = (this.attributes && this.attributes.moveSpeed != null) ? this.attributes.moveSpeed : DEFAULTS.moveSpeed;
	var positions = (this.attributes && this.attributes.obstaclePositions) || DEFAULT_POSITIONS;
	if (!Array.isArray(positions) || positions.length < 4) positions = DEFAULT_POSITIONS;

	var physics = getPhysics();
	var list = getSpawnedList();
	for (var i = 0; i < list.length; i++) {
		if (gameManager.removeObject) gameManager.removeObject(list[i]);
	}
	var spawned = [];

	var baseY = templateObject.position.y != null ? templateObject.position.y : 0;

	for (var j = 0; j < 4; j++) {
		var clone = gameManager.cloneObject(templateObject);
		if (!clone) continue;
		clone.visible = true;
		applyDepthTestFalseToMaterials(clone);
		clone.name = 'ObstacleWall_' + (j + 1);
		clone.userData.baseX = positions[j].x;
		clone.userData.baseZ = positions[j].z;
		clone.userData.baseY = baseY;
		clone.userData.moveAmplitude = amplitude;
		clone.userData.moveSpeed = speed;
		clone.userData.phaseOffset = j * (Math.PI / 2);
		clone.position.set(positions[j].x, baseY, positions[j].z);
		if (clone.quaternion && templateObject.quaternion) clone.quaternion.copy(templateObject.quaternion);
		spawned.push(clone);
		var addResult = gameManager.addObject(clone);
		if (addResult && typeof addResult.then === 'function') await addResult;
	}

	setSpawnedList(spawned);
	_logOnce = true;
	console.warn('[ObstacleWallSpawner] spawned', spawned.length, 'obstacles');

	if (templateObject.scale) templateObject.scale.set(0, 0, 0);
	templateObject.position.set(0, -10000, 0);
	if (physics && typeof physics.removeObject === 'function') physics.removeObject(templateObject);
	setMoveTime(0);
}

this.init = function(game) {
	gameManager = game;
	// Request every-frame updates --  smooth movement
	if (this.throttleConfig) this.throttleConfig.requiresConsistentUpdates = true;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		startMatchToken = EventBus.instance.subscribe(EVENTS.START_MATCH, onStartMatch.bind(this));
	}
};

function driveObstacles() {
	var list = getSpawnedList();
	var physics = getPhysics();
	var t = getMoveTime();
	if (_logOnce && (list.length > 0 || physics)) {
		console.warn('[ObstacleWallSpawner] driveObstacles once', {
			obstacles: list.length,
			hasPhysics: !!physics,
			setOrigin: !!(physics && typeof physics.setOrigin === 'function'),
			moveTime: t.toFixed(2)
		});
		_logOnce = false;
	}
	for (var i = 0; i < list.length; i++) {
		var obs = list[i];
		if (!obs || !obs.userData) continue;

		var baseX = obs.userData.baseX;
		var baseZ = obs.userData.baseZ;
		var baseY = obs.userData.baseY != null ? obs.userData.baseY : 0;
		var amp = obs.userData.moveAmplitude != null ? obs.userData.moveAmplitude : DEFAULTS.moveAmplitude;
		var spd = obs.userData.moveSpeed != null ? obs.userData.moveSpeed : DEFAULTS.moveSpeed;
		var phase = obs.userData.phaseOffset != null ? obs.userData.phaseOffset : i * (Math.PI / 2);

		var angle = t * spd + phase;
		var z = baseZ + amp * Math.sin(angle);
		var x = baseX;
		var y = baseY;

		obs.position.set(x, y, z);
		// Avoid forcing a full world-matrix update every frame; renderer will update world matrices as needed.
		if (typeof obs.updateMatrix === 'function') obs.updateMatrix();

		if (physics && typeof physics.setOrigin === 'function') {
			physics.setOrigin(obs.uuid, { x: x, y: y, z: z });
		}
	}

}

// requiresConsistentUpdates get small deltas every frame; cap as safety for big spikes.
var MAX_DELTA = 0.05;

this.update = function(deltaTime) {
	var dt = Math.min(deltaTime || 0, MAX_DELTA);
	setMoveTime(getMoveTime() + dt);
	driveObstacles();
};

this.dispose = function() {
	if (typeof EventBus !== 'undefined' && EventBus.instance && startMatchToken != null) {
		EventBus.instance.unsubscribe(startMatchToken);
		startMatchToken = null;
	}
	var list = getSpawnedList();
	for (var i = 0; i < list.length; i++) {
		if (gameManager && gameManager.removeObject) gameManager.removeObject(list[i]);
	}
	setSpawnedList([]);
	templateObject = null;
	gameManager = null;
};
