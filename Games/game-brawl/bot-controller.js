/* Bot sphere AI: defender/mid/forward roles, chase ball, kick toward goal, jump when close. */

const defaults = {
	ballObjectName: 'SoccerBall',
	blueGoalName: 'BlueGoal',
	redGoalName: 'RedGoal',
	moveSpeed: 6,
	kickRadius: 1.05,
	kickStrength: 6.5,
	kickCooldown: 0.5,
	defenderHoldDistance: 12,
	chaseRadius: 7,
	chaseRadiusDefender: 0.25,
	chaseRadiusMidfielder: 0.5,
	supportSpeedFactor: 0.78,
	maxVerticalVelocity: 18,
	gravity: 15,
	jumpImpulse: 4.5,
	jumpPushFactor: 0.55,
	jumpHorizontalSpeed: 5,
	jumpCooldown: 0.6,
	jumpBallDistMax: 3.5,
	jumpBallHeightMin: -0.5,
	jumpBallHeightMax: 1.5
};

let gameManager;
let matchActive = false;
let stateChangedToken = null;

function isHostOrSinglePlayer() {
	var ms = gameManager && gameManager.multiplayerState;
	if (!ms || typeof ms.isHost !== 'function') return true;
	try { return ms.isHost(); } catch (e) { return false; }
}

this.init = function(game) {
	gameManager = game;
	matchActive = false;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		stateChangedToken = EventBus.instance.subscribe('brawl:matchStateChanged', function(msg, data) {
			if (data && data.state === 'endGame' && this.target && this.target.userData) {
				this.target.userData.goalPause = true;
				if (this.target.body) {
					if (this.target.body.velocity) this.target.body.velocity.set(0, 0, 0);
					if (this.target.body.angularVelocity) this.target.body.angularVelocity.set(0, 0, 0);
				}
				var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
				if (physics && typeof physics.setLinearVelocity === 'function')
					physics.setLinearVelocity(this.target.uuid, { x: 0, y: 0, z: 0 });
			}
		}.bind(this));
	}
};

this.dispose = function() {
	if (typeof EventBus !== 'undefined' && EventBus.instance && stateChangedToken != null) {
		EventBus.instance.unsubscribe(stateChangedToken);
		stateChangedToken = null;
	}
};

function getTeam() {
	var t = this.target;
	if (t && t.userData && t.userData.team) return t.userData.team;
	return 'blue';
}

function getBall() {
	var scene = gameManager && gameManager.scene;
	if (!scene || !scene.getObjectByName) return null;
	var name = this.attributes.ballObjectName || defaults.ballObjectName;
	return scene.getObjectByName(name);
}

function getOurGoal() {
	var team = getTeam.call(this);
	var scene = gameManager && gameManager.scene;
	if (!scene || !scene.getObjectByName) return null;
	var name = (team === 'blue') ? (this.attributes.blueGoalName || defaults.blueGoalName) : (this.attributes.redGoalName || defaults.redGoalName);
	return scene.getObjectByName(name);
}

function getOpponentGoal() {
	var team = getTeam.call(this);
	var scene = gameManager && gameManager.scene;
	if (!scene || !scene.getObjectByName) return null;
	var name = (team === 'blue') ? (this.attributes.redGoalName || defaults.redGoalName) : (this.attributes.blueGoalName || defaults.blueGoalName);
	return scene.getObjectByName(name);
}

function botSeed(bot) {
	var n = (bot.userData.botIndex != null ? bot.userData.botIndex : 0) * 7 + (bot.name ? bot.name.length : 0);
	return 0.9 + (n % 21) / 105;
}

function getTeammateClosestToBall(scene, team, ballPos, excludeDefense) {
	if (!scene || !scene.traverse || !ballPos) return null;
	var best = null;
	var bestDistSq = Infinity;
	scene.traverse(function(obj) {
		if (!obj.userData || obj.userData.isTemplate) return;
		if (obj.userData.team !== team || obj.userData.botIndex == null) return;
		if (excludeDefense && obj.userData.botIndex === 0) return;
		var dx = ballPos.x - obj.position.x, dz = ballPos.z - obj.position.z;
		var dSq = dx * dx + dz * dz;
		if (dSq < bestDistSq) { bestDistSq = dSq; best = obj; }
	});
	return best;
}

this.update = function(deltaTime) {
	if (!this.target) return;
	// Multiplayer: only the host runs bot.
	if (!isHostOrSinglePlayer()) return;
	if (this.target.userData && this.target.userData.isTemplate) return;
	if (this.target.userData && this.target.userData.goalPause) {
		if (this.target.body && this.target.body.velocity) {
			this.target.body.velocity.set(0, 0, 0);
			if (this.target.body.angularVelocity) this.target.body.angularVelocity.set(0, 0, 0);
		}
		return;
	}
	if (!matchActive) {
		if (this.target.userData && this.target.userData.matchActive) matchActive = true;
		else return;
	}
	var bot = this.target;
	var ball = getBall.call(this);
	var ourGoal = getOurGoal.call(this);
	var oppGoal = getOpponentGoal.call(this);
	var physics = gameManager && gameManager.physics;
	if (!ball || !ball.position || !physics) return;

	if (!bot.userData._botTotalTime) bot.userData._botTotalTime = 0;
	if (bot.userData._botLastKickTime == null) bot.userData._botLastKickTime = 0;
	bot.userData._botTotalTime += deltaTime || 0;
	var totalTime = bot.userData._botTotalTime;
	var lastKickTime = bot.userData._botLastKickTime;
	var role = (bot.userData.botRole != null) ? bot.userData.botRole : 'midfielder';
	var phase = (bot.userData.phaseOffset != null) ? bot.userData.phaseOffset : 0.5;
	var seed = botSeed(bot);

	var bx = ball.position.x, by = ball.position.y, bz = ball.position.z;
	var px = bot.position.x, py = bot.position.y, pz = bot.position.z;
	var dx = bx - px, dy = by - py, dz = bz - pz;
	var distToBallSq = dx * dx + dy * dy + dz * dz;
	var distToBall = Math.sqrt(distToBallSq);

	var kickRadius = (this.attributes.kickRadius != null) ? this.attributes.kickRadius : defaults.kickRadius;
	var kickCooldown = (this.attributes.kickCooldown != null) ? this.attributes.kickCooldown : defaults.kickCooldown;
	var kickStrength = (this.attributes.kickStrength != null) ? this.attributes.kickStrength : defaults.kickStrength;
	var chaseRadius = (this.attributes.chaseRadius != null) ? this.attributes.chaseRadius : defaults.chaseRadius;
	var chaseDef = (this.attributes.chaseRadiusDefender != null) ? this.attributes.chaseRadiusDefender : defaults.chaseRadiusDefender;
	var chaseMid = (this.attributes.chaseRadiusMidfielder != null) ? this.attributes.chaseRadiusMidfielder : defaults.chaseRadiusMidfielder;
	var supportSpeedFactor = (this.attributes.supportSpeedFactor != null) ? this.attributes.supportSpeedFactor : defaults.supportSpeedFactor;
	kickCooldown *= (0.92 + phase * 0.16);

	var effectiveChaseRadius = chaseRadius * (role === 'defender' ? chaseDef : role === 'midfielder' ? chaseMid : 1);
	var isNearBall = distToBall <= effectiveChaseRadius;
	var teamSize = (bot.userData.botTeamSize != null) ? bot.userData.botTeamSize : 1;
	var isDesignatedDefense = (teamSize >= 2 && bot.userData.botIndex === 0);
	var scene = gameManager && gameManager.scene;
	var ballPos = { x: bx, y: by, z: bz };
	var closestToBall = getTeammateClosestToBall(scene, getTeam.call(this), ballPos, teamSize >= 2);
	var isChasing = !isDesignatedDefense && (teamSize === 1 || closestToBall === bot);
	var baseSpeed = (this.attributes.moveSpeed != null) ? this.attributes.moveSpeed : defaults.moveSpeed;
	var speed = baseSpeed * seed;

	if (distToBall < kickRadius && physics.applyImpulseToRigidBody && totalTime - lastKickTime >= kickCooldown) {
		var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
		var mult = kickStrength * (0.95 + phase * 0.1);
		physics.applyImpulseToRigidBody(ball.uuid, { x: (dx / len) * mult, y: (dy / len) * mult, z: (dz / len) * mult }, { x: 0, y: 0, z: 0 });
		bot.userData._botLastKickTime = totalTime;
	}

	var midX = 0, midZ = 0;
	var ox = 0, oz = 0;
	if (ourGoal && ourGoal.position && oppGoal && oppGoal.position) {
		midX = (ourGoal.position.x + oppGoal.position.x) * 0.5;
		midZ = (ourGoal.position.z + oppGoal.position.z) * 0.5;
		ox = ourGoal.position.x;
		oz = ourGoal.position.z;
	}
	var tx, tz;
	var ballToOurX = bx - ox, ballToOurZ = bz - oz;
	var segmentLen = Math.sqrt(ballToOurX * ballToOurX + ballToOurZ * ballToOurZ) || 1;
	var perpX = -ballToOurZ, perpZ = ballToOurX;
	var perpLen = Math.sqrt(perpX * perpX + perpZ * perpZ) || 1;

	if (isChasing) {
		tx = bx;
		tz = bz;
	} else {
		speed *= supportSpeedFactor;
		var lateralSpread = 5;
		var lateral = (phase - 0.5) * lateralSpread;
		var t = 0.5;
		if (isDesignatedDefense) {
			t = 0.38 + 0.14 * phase;
		} else if (role === 'midfielder') {
			t = 0.52 + 0.18 * phase;
		} else {
			t = 0.68 + 0.16 * phase;
		}
		tx = ox + (bx - ox) * t + (perpX / perpLen) * lateral;
		tz = oz + (bz - oz) * t + (perpZ / perpLen) * lateral;
	}

	var toTargetX = tx - px, toTargetZ = tz - pz;
	var distToTargetH = Math.sqrt(toTargetX * toTargetX + toTargetZ * toTargetZ) || 1;
	var vx = (toTargetX / distToTargetH) * speed;
	var vz = (toTargetZ / distToTargetH) * speed;
	var vy = 0;

	var jumpImpulse = (this.attributes.jumpImpulse != null) ? this.attributes.jumpImpulse : defaults.jumpImpulse;
	var jumpPushFactor = (this.attributes.jumpPushFactor != null) ? this.attributes.jumpPushFactor : defaults.jumpPushFactor;
	var jumpCooldown = (this.attributes.jumpCooldown != null) ? this.attributes.jumpCooldown : defaults.jumpCooldown;
	var jumpBallDistMax = (this.attributes.jumpBallDistMax != null) ? this.attributes.jumpBallDistMax : defaults.jumpBallDistMax;
	var jumpBallHeightMin = (this.attributes.jumpBallHeightMin != null) ? this.attributes.jumpBallHeightMin : defaults.jumpBallHeightMin;
	var jumpBallHeightMax = (this.attributes.jumpBallHeightMax != null) ? this.attributes.jumpBallHeightMax : defaults.jumpBallHeightMax;
	var ballHeightDiff = by - py;
	var didJump = false;
	var canJump = isChasing && isNearBall && jumpImpulse > 0 && distToBall <= jumpBallDistMax && ballHeightDiff >= jumpBallHeightMin && ballHeightDiff <= jumpBallHeightMax;
	if (canJump && physics.applyImpulseToRigidBody) {
		if (!bot.userData._botLastJumpTime) bot.userData._botLastJumpTime = 0;
		if (totalTime - bot.userData._botLastJumpTime >= jumpCooldown) {
			var dxn = distToBall > 0 ? dx / distToBall : 0;
			var dzn = distToBall > 0 ? dz / distToBall : 0;
			var push = jumpImpulse * jumpPushFactor;
			physics.applyImpulseToRigidBody(bot.uuid, { x: dxn * push, y: jumpImpulse, z: dzn * push }, { x: 0, y: 0, z: 0 });
			bot.userData._botLastJumpTime = totalTime;
			didJump = true;
		}
	}

	var jumpHorizontalSpeed = (this.attributes.jumpHorizontalSpeed != null) ? this.attributes.jumpHorizontalSpeed : defaults.jumpHorizontalSpeed;
	var maxVy = (this.attributes.maxVerticalVelocity != null) ? this.attributes.maxVerticalVelocity : defaults.maxVerticalVelocity;
	var gravity = (this.attributes.gravity != null) ? this.attributes.gravity : defaults.gravity;
	var curVy = 0;
	if (bot.body && bot.body.velocity) curVy = bot.body.velocity.y;
	else if (bot.velocity && bot.velocity.y != null) curVy = bot.velocity.y;

	if (didJump) {
		var jh = jumpHorizontalSpeed;
		var dxn = distToBall > 0 ? dx / distToBall : 0;
		var dzn = distToBall > 0 ? dz / distToBall : 0;
		vx = dxn * jh;
		vz = dzn * jh;
		vy = jumpImpulse;
	} else {
		var dt = typeof deltaTime === 'number' && deltaTime > 0 ? deltaTime : 0.016;
		vy = curVy - gravity * dt;
		if (vy > 0) vy = 0;
		if (vy < -maxVy) vy = -maxVy;
	}
	if (physics.setLinearVelocity) {
		physics.setLinearVelocity(bot.uuid, { x: vx, y: vy, z: vz });
	}
};
