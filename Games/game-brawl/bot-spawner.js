/* Bot spawner: on brawl:startMatch clones BotTemplate per team count, places at spawns, sets team/color; reset on goal. */

const EVENTS = {
	START_MATCH: 'brawl:startMatch',
	RESET_AFTER_GOAL: 'brawl:resetAfterGoal',
	GOAL: 'brawl:goal'
};

const defaults = {
	botTemplateName: 'BotTemplate',
	blueSpawnName: 'BlueSpawn',
	redSpawnName: 'RedSpawn',
	spawnOffsetStep: 1.2,
	blueColor: 0x4488FF,
	redColor: 0xE04444
};

// Role by position: first bots = defenders, middle = midfield, last = forward
function getRoleForIndex(index, teamSize) {
	if (teamSize <= 1) return 'midfielder';
	var third = Math.max(1, Math.floor(teamSize / 3));
	if (index < third) return 'defender';
	if (index >= teamSize - third) return 'forward';
	return 'midfielder';
}

// Alternating two-row (hex-style) formation: not a straight line
function getFormationOffsets(count, step) {
	var positions = [];
	var n0 = Math.ceil(count / 2);
	var n1 = count - n0;
	for (var i = 0; i < n0; i++) {
		positions.push({ x: (i - (n0 - 1) * 0.5) * step, z: 0 });
	}
	var row1Z = step * 0.866;
	for (var i = 0; i < n1; i++) {
		positions.push({ x: (i - (n1 - 1) * 0.5) * step + step * 0.5, z: row1Z });
	}
	return positions;
}

function applyFormationPosition(obj, spawn, offset) {
	if (typeof THREE !== 'undefined' && spawn.quaternion) {
		var right = new THREE.Vector3(1, 0, 0).applyQuaternion(spawn.quaternion);
		var fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(spawn.quaternion);
		obj.position.copy(spawn.position).add(right.multiplyScalar(offset.x)).add(fwd.multiplyScalar(offset.z));
	} else {
		obj.position.copy(spawn.position);
		obj.position.x += offset.x;
		obj.position.z += offset.z;
	}
}

function setObjectColor(obj, hex) {
	if (!obj || hex == null) return;
	obj.traverse(function(child) {
		if (!child.material) return;
		var mat = child.material;
		if (Array.isArray(mat)) {
			for (var j = 0; j < mat.length; j++) {
				if (mat[j].color) {
					var m = typeof mat[j].clone === 'function' ? mat[j].clone() : mat[j];
					if (m !== mat[j]) child.material[j] = m;
					m.color.setHex(hex);
				}
			}
		} else if (mat.color) {
			var m = typeof mat.clone === 'function' ? mat.clone() : mat;
			if (m !== mat) child.material = m;
			m.color.setHex(hex);
		}
	});
}

let gameManager;
let startMatchToken;
let resetAfterGoalToken;
let goalToken;
let spawnedBots = [];

function isHostOrSinglePlayer() {
	var ms = gameManager && gameManager.multiplayerState;
	if (!ms || typeof ms.isHost !== 'function') return true;
	try { return ms.isHost(); } catch (e) { return false; }
}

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

function resetBotsToFormation() {
	var scene = gameManager && gameManager.scene;
	if (!scene) return;
	var blueSpawnName = this.attributes.blueSpawnName || defaults.blueSpawnName;
	var redSpawnName = this.attributes.redSpawnName || defaults.redSpawnName;
	var blueSpawn = findInScene(scene, blueSpawnName);
	var redSpawn = findInScene(scene, redSpawnName);
	var physics = gameManager.physics || (gameManager.app && gameManager.app.physics);
	for (var i = 0; i < spawnedBots.length; i++) {
		var bot = spawnedBots[i];
		if (!bot || !bot.userData) continue;
		var spawnName = bot.userData.spawnName;
		var offset = bot.userData.formationOffset;
		if (!offset) continue;
		var spawn = spawnName === redSpawnName ? redSpawn : blueSpawn;
		if (!spawn) continue;
		applyFormationPosition(bot, spawn, offset);
		if (bot.quaternion && spawn.quaternion) bot.quaternion.copy(spawn.quaternion);
		var pos = bot.position;
		if (bot.getWorldPosition && typeof bot.getWorldPosition === 'function' && typeof THREE !== 'undefined') {
			var w = new THREE.Vector3();
			bot.getWorldPosition(w);
			pos = w;
		}
		if (physics && typeof physics.setOrigin === 'function') {
			physics.setOrigin(bot.uuid, { x: pos.x, y: pos.y, z: pos.z });
		}
		if (physics && typeof physics.setLinearVelocity === 'function') {
			physics.setLinearVelocity(bot.uuid, { x: 0, y: 0, z: 0 });
		}
		if (bot.body && bot.body.velocity) {
			bot.body.velocity.set(0, 0, 0);
			if (bot.body.angularVelocity) bot.body.angularVelocity.set(0, 0, 0);
		}
	}
}

this.init = function(game) {
	gameManager = game;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		startMatchToken = EventBus.instance.subscribe(EVENTS.START_MATCH, onStartMatch.bind(this));
		resetAfterGoalToken = EventBus.instance.subscribe(EVENTS.RESET_AFTER_GOAL, function() {
			for (var i = 0; i < spawnedBots.length; i++) {
				if (spawnedBots[i] && spawnedBots[i].userData) spawnedBots[i].userData.goalPause = false;
			}
			resetBotsToFormation.call(this);
		}.bind(this));
		goalToken = EventBus.instance.subscribe(EVENTS.GOAL, function() {
			var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
			for (var i = 0; i < spawnedBots.length; i++) {
				var bot = spawnedBots[i];
				if (!bot) continue;
				bot.userData.goalPause = true;
				if (bot.body && bot.body.velocity) {
					bot.body.velocity.set(0, 0, 0);
					if (bot.body.angularVelocity) bot.body.angularVelocity.set(0, 0, 0);
				}
				if (physics && typeof physics.setLinearVelocity === 'function')
					physics.setLinearVelocity(bot.uuid, { x: 0, y: 0, z: 0 });
			}
		});
	}
};

this.dispose = function() {
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (startMatchToken != null) { EventBus.instance.unsubscribe(startMatchToken); startMatchToken = null; }
		if (resetAfterGoalToken != null) { EventBus.instance.unsubscribe(resetAfterGoalToken); resetAfterGoalToken = null; }
		if (goalToken != null) { EventBus.instance.unsubscribe(goalToken); goalToken = null; }
	}
	spawnedBots = [];
};

async function onStartMatch(msg, data) {
	// IMPORTANT: host-spawned clones are not reliably replicated to non-host clients.
	// So every client spawns bots locally for visibility/minimap, but only the host runs bot AI/physics.

	var templateName = this.attributes.botTemplateName || defaults.botTemplateName;
	var blueSpawnName = this.attributes.blueSpawnName || defaults.blueSpawnName;
	var redSpawnName = this.attributes.redSpawnName || defaults.redSpawnName;
	var step = (this.attributes.spawnOffsetStep != null) ? this.attributes.spawnOffsetStep : defaults.spawnOffsetStep;
	var blueHex = (this.attributes.blueColor != null) ? this.attributes.blueColor : defaults.blueColor;
	var redHex = (this.attributes.redColor != null) ? this.attributes.redColor : defaults.redColor;
	var playerTeam = (data && data.playerTeam) ? data.playerTeam : 'blue';

	var scene = gameManager && gameManager.scene;
	if (!scene || !scene.getObjectByName) return;

	var template = scene.getObjectByName(templateName);
	if (!template) {
		console.warn('[BotSpawner] Template not found: ' + templateName);
		return;
	}

	var blueSpawn = scene.getObjectByName(blueSpawnName);
	var redSpawn = scene.getObjectByName(redSpawnName);
	if (!blueSpawn) console.warn('[BotSpawner] Blue spawn not found: ' + blueSpawnName);
	if (!redSpawn) console.warn('[BotSpawner] Red spawn not found: ' + redSpawnName);

	// Remove previously spawned bots (e.g. if match restarted)
	var i;
	for (i = 0; i < spawnedBots.length; i++) {
		if (gameManager.removeObject) gameManager.removeObject(spawnedBots[i]);
	}
	spawnedBots = [];

	// Prefer explicit bot counts (bots only). Fallback to total team counts (includes player).
	var blueToSpawn = (data && data.blueBots != null)
		? Math.max(0, data.blueBots)
		: ((data && data.blueCount != null) ? Math.max(0, data.blueCount - (playerTeam === 'blue' ? 1 : 0)) : 0);
	var redToSpawn = (data && data.redBots != null)
		? Math.max(0, data.redBots)
		: ((data && data.redCount != null) ? Math.max(0, data.redCount - (playerTeam === 'red' ? 1 : 0)) : 0);

	if (!gameManager.cloneObject || !gameManager.addObject) {
		console.warn('[BotSpawner] GameManager has no cloneObject or addObject');
		return;
	}

	// Formation: alternating two-row (hex-style), not a straight line
	var blueTotal = (playerTeam === 'blue') ? 1 + blueToSpawn : blueToSpawn;
	var redTotal = (playerTeam === 'red') ? 1 + redToSpawn : redToSpawn;
	var blueFormation = getFormationOffsets(blueTotal, step);
	var redFormation = getFormationOffsets(redTotal, step);

	var blueStart = (playerTeam === 'blue') ? 1 : 0;
	var redStart = (playerTeam === 'red') ? 1 : 0;
	var blueBotNames = (data && Array.isArray(data.blueBotNames)) ? data.blueBotNames : [];
	var redBotNames = (data && Array.isArray(data.redBotNames)) ? data.redBotNames : [];

	var isHost = isHostOrSinglePlayer();

	// Spawn blue bots in formation
	for (i = 0; i < blueToSpawn && blueSpawn; i++) {
		var clone = gameManager.cloneObject(template);
		if (!clone) continue;
		clone.visible = true;
		clone.name = 'BotBlue_' + (i + 1);
		clone.userData.team = 'blue';
		clone.userData.isTemplate = false;
		clone.userData.goalPause = false;
		clone.userData.matchActive = true;
		clone.userData.botIndex = i;
		if (blueBotNames[i]) clone.userData.displayName = String(blueBotNames[i]).trim() || undefined;
		clone.userData.botTeamSize = blueToSpawn;
		clone.userData.botRole = getRoleForIndex(i, blueToSpawn);
		clone.userData.isPrimaryChaser = (i === blueToSpawn - 1);
		clone.userData.phaseOffset = isHost ? Math.random() : ((i * 7) % 21) / 21;
		clone.userData.formationOffset = blueFormation[blueStart + i];
		clone.userData.spawnName = blueSpawnName;
		setObjectColor(clone, blueHex);
		applyFormationPosition(clone, blueSpawn, blueFormation[blueStart + i]);
		clone.quaternion.copy(blueSpawn.quaternion);
		spawnedBots.push(clone);
		var addResult = gameManager.addObject(clone);
		if (addResult && typeof addResult.then === 'function') await addResult;
	}

	// Spawn red bots in formation
	for (i = 0; i < redToSpawn && redSpawn; i++) {
		clone = gameManager.cloneObject(template);
		if (!clone) continue;
		clone.visible = true;
		clone.name = 'BotRed_' + (i + 1);
		clone.userData.team = 'red';
		clone.userData.isTemplate = false;
		clone.userData.goalPause = false;
		clone.userData.matchActive = true;
		clone.userData.botIndex = i;
		if (redBotNames[i]) clone.userData.displayName = String(redBotNames[i]).trim() || undefined;
		clone.userData.botTeamSize = redToSpawn;
		clone.userData.botRole = getRoleForIndex(i, redToSpawn);
		clone.userData.isPrimaryChaser = (i === redToSpawn - 1);
		clone.userData.phaseOffset = isHost ? Math.random() : ((i * 11) % 21) / 21;
		clone.userData.formationOffset = redFormation[redStart + i];
		clone.userData.spawnName = redSpawnName;
		setObjectColor(clone, redHex);
		applyFormationPosition(clone, redSpawn, redFormation[redStart + i]);
		clone.quaternion.copy(redSpawn.quaternion);
		spawnedBots.push(clone);
		addResult = gameManager.addObject(clone);
		if (addResult && typeof addResult.then === 'function') await addResult;
	}

	// Hide template and move it away so it doesn't collide; mark so its behavior doesn't run
	template.visible = false;
	template.position.set(0, -10000, 0);
	template.userData.isTemplate = true;
	var physics = gameManager.physics || (gameManager.app && gameManager.app.physics);
	if (physics && typeof physics.removeObject === 'function') physics.removeObject(template);

	// Send player spawn position AFTER startMatch so player has already teleported to spawn; this places them at formation slot 0 (correct location)
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		var playerSpawnPos, off;
		if (playerTeam === 'blue' && blueSpawn && blueFormation.length) {
			off = blueFormation[0];
			if (typeof THREE !== 'undefined' && blueSpawn.getWorldPosition) {
				var worldPos = new THREE.Vector3();
				var worldQuat = new THREE.Quaternion();
				blueSpawn.getWorldPosition(worldPos);
				blueSpawn.getWorldQuaternion(worldQuat);
				var right = new THREE.Vector3(1, 0, 0).applyQuaternion(worldQuat);
				var fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat);
				playerSpawnPos = worldPos.clone().add(right.multiplyScalar(off.x)).add(fwd.multiplyScalar(off.z));
			} else {
				playerSpawnPos = { x: blueSpawn.position.x + off.x, y: blueSpawn.position.y, z: blueSpawn.position.z + off.z };
			}
			EventBus.instance.send('brawl:playerSpawnPosition', { position: playerSpawnPos });
		} else if (playerTeam === 'red' && redSpawn && redFormation.length) {
			off = redFormation[0];
			if (typeof THREE !== 'undefined' && redSpawn.getWorldPosition) {
				worldPos = new THREE.Vector3();
				worldQuat = new THREE.Quaternion();
				redSpawn.getWorldPosition(worldPos);
				redSpawn.getWorldQuaternion(worldQuat);
				right = new THREE.Vector3(1, 0, 0).applyQuaternion(worldQuat);
				fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat);
				playerSpawnPos = worldPos.clone().add(right.multiplyScalar(off.x)).add(fwd.multiplyScalar(off.z));
			} else {
				playerSpawnPos = { x: redSpawn.position.x + off.x, y: redSpawn.position.y, z: redSpawn.position.z + off.z };
			}
			EventBus.instance.send('brawl:playerSpawnPosition', { position: playerSpawnPos });
		}
	}
}
