/*
Soccer Ball
Handles ball identity for match (scoring, reset). Optionally drives a trail effect TBD.
All attributes are optional; defaults are used if not set.

attributes = {
	enableTrail: boolean,      // show trail behind ball (default: true)
	trailLength: number,      // number of trailing dots (default: 20)
	trailDotRadius: number,   // radius of each dot in world units (default: 0.12)
	trailSpacing: number,     // min distance between samples (default: 0.2)
	trailEvent: string,       // event name for trail position (default: 'brawl:ballPosition')
	maxBallSpeed: number       // cap ball velocity magnitude for playability (default: 10)
}
*/

const EVENTS = {
	BALL_POSITION: 'brawl:ballPosition',
	BALL_RESET: 'brawl:ballReset',
	GOAL_SCORED: 'brawl:goalScored'
};

const defaults = {
	enableTrail: true,
	trailLength: 15,
	trailDotRadius: 0.12,
	trailSpacing: 0.2,
	trailEvent: EVENTS.BALL_POSITION,
	maxBallSpeed: 12,
	blueGoalName: 'BlueGoal',
	redGoalName: 'RedGoal',
	goalCooldownSeconds: 1
};

let gameManager;
let _goalBlue;
let _goalRed;
let _arenaOrMatchManager;
let _lastGoalTime = -999;
let _ballRef = null;
let resetAfterGoalToken = null;
let goalToken = null;
let stateChangedToken = null;
let startMatchToken = null;
let _goalPauseActive = false;
let _endGameActive = false;
let _ignoreGoalsUntilTime = 0;
var POST_RESET_GOAL_GRACE_SECONDS = 1.5;
let _trailPositions = [];
let _trailContainer = null;
let _trailMeshes = [];
let _lastTrailPos = null;
let _trailWorldTmp = null;

let _mpBallStateToken = null;
let _mpKickReqToken = null;
let _mpHostChangedToken = null;
let _lastBallRev = 0;
let _lastBallBroadcastTime = 0;
let _lastKickRevBySender = {};
let _remoteNetPos = null;
let _remoteNetVel = null;
let _remoteNetRecvAt = 0;
let _remoteHasState = false;
let _lastSentPos = null;
let _lastSentVel = null;

var MP_KEYS = (typeof BRAWL_MP_KEYS !== 'undefined') ? BRAWL_MP_KEYS : null;
var MP_BALL_STATE_KEY = (MP_KEYS && MP_KEYS.BALL_STATE) ? MP_KEYS.BALL_STATE : 'BrawlBallState';
var MP_BALL_KICK_KEY = (MP_KEYS && MP_KEYS.BALL_KICK_REQUEST) ? MP_KEYS.BALL_KICK_REQUEST : 'BrawlBallKickRequest';

function getTimeSeconds() {
	if (gameManager && typeof gameManager.getTotalTime === 'function') return gameManager.getTotalTime();
	return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
}

function isHostOrSinglePlayer() {
	var ms = gameManager && gameManager.multiplayerState;
	if (!ms || typeof ms.isHost !== 'function') return true;
	try { return ms.isHost(); } catch (e) { return false; }
}

function getMs() {
	return gameManager ? gameManager.multiplayerState : null;
}

function safeJsonParse(str) {
	if (!str || typeof str !== 'string') return null;
	try { return JSON.parse(str); } catch (e) { return null; }
}

function nextRev() {
	return Date.now() + Math.random();
}

function getLinearVelocity(obj) {
	if (!obj) return { x: 0, y: 0, z: 0 };
	if (obj.body && obj.body.velocity) return { x: obj.body.velocity.x, y: obj.body.velocity.y, z: obj.body.velocity.z };
	if (obj.velocity) return { x: obj.velocity.x, y: obj.velocity.y, z: obj.velocity.z };
	return { x: 0, y: 0, z: 0 };
}

function broadcastBallState(ball) {
	var ms = getMs();
	if (!ms || typeof ms.setPlayerData !== 'function') return;
	if (!isHostOrSinglePlayer()) return;
	if (!ball) return;

	// Rate limit to avoid spamming playerData every frame.
	var now = getTimeSeconds();
	if (now - _lastBallBroadcastTime < 0.1) return;

	var pos = ball.position ? { x: ball.position.x, y: ball.position.y, z: ball.position.z } : { x: 0, y: 0, z: 0 };
	var vel = getLinearVelocity(ball);
	// Only broadcast when state meaningfully changes, or once in a while as a heartbeat.
	var changed = false;
	if (!_lastSentPos) changed = true;
	else {
		var dx = pos.x - _lastSentPos.x, dy = pos.y - _lastSentPos.y, dz = pos.z - _lastSentPos.z;
		if (dx * dx + dy * dy + dz * dz > 0.0004) changed = true; // ~2cm
	}
	if (!changed) {
		if (!_lastSentVel) changed = true;
		else {
			var dvx = (vel.x || 0) - (_lastSentVel.x || 0);
			var dvy = (vel.y || 0) - (_lastSentVel.y || 0);
			var dvz = (vel.z || 0) - (_lastSentVel.z || 0);
			if (dvx * dvx + dvy * dvy + dvz * dvz > 0.09) changed = true;
		}
	}
	if (!changed && (now - _lastBallBroadcastTime) < 0.35) return;

	_lastBallBroadcastTime = now;
	_lastSentPos = { x: pos.x, y: pos.y, z: pos.z };
	_lastSentVel = { x: vel.x || 0, y: vel.y || 0, z: vel.z || 0 };

	var payload = {
		rev: nextRev(),
		pos: pos,
		vel: vel
	};
	try { ms.setPlayerData(MP_BALL_STATE_KEY, JSON.stringify(payload)); } catch (e) {}
}

function applyBallState(ball, state) {
	if (!ball || !state) return;
	if (typeof state.rev === 'number' && state.rev <= _lastBallRev) return;
	if (typeof state.rev === 'number') _lastBallRev = state.rev;

	var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
	if (!isHostOrSinglePlayer()) {
		if (state.pos) {
			_remoteHasState = true;
			_remoteNetPos = { x: state.pos.x || 0, y: state.pos.y || 0, z: state.pos.z || 0 };
			_remoteNetRecvAt = getTimeSeconds();
		}
		if (state.vel) _remoteNetVel = { x: state.vel.x || 0, y: state.vel.y || 0, z: state.vel.z || 0 };
	} else {
		if (state.pos && ball.position && typeof ball.position.set === 'function') {
			ball.position.set(state.pos.x || 0, state.pos.y || 0, state.pos.z || 0);
		}
		if (physics && typeof physics.setOrigin === 'function' && state.pos) {
			try { physics.setOrigin(ball.uuid, state.pos); } catch (e) {}
		}
		if (physics && typeof physics.setLinearVelocity === 'function' && state.vel) {
			try { physics.setLinearVelocity(ball.uuid, state.vel); } catch (e) {}
		}
		if (ball.body && ball.body.velocity && state.vel) {
			ball.body.velocity.set(state.vel.x || 0, state.vel.y || 0, state.vel.z || 0);
			if (ball.body.angularVelocity) ball.body.angularVelocity.set(0, 0, 0);
		}
		if (ball.velocity && ball.velocity.set && state.vel) {
			ball.velocity.set(state.vel.x || 0, state.vel.y || 0, state.vel.z || 0);
		}
	}
}

function sendKickRequest(fromObj, ball) {
	var ms = getMs();
	if (!ms || typeof ms.setPlayerData !== 'function') return;
	if (!fromObj || !ball) return;

	var fromVel = getLinearVelocity(fromObj);
	var impulseScale = 0.35;
	var ix = (fromVel.x || 0) * impulseScale;
	var iy = 0.12;
	var iz = (fromVel.z || 0) * impulseScale;

	var payload = {
		rev: nextRev(),
		ix: ix, iy: iy, iz: iz,
		fromUuid: fromObj.uuid || null,
		at: Date.now()
	};
	try { ms.setPlayerData(MP_BALL_KICK_KEY, JSON.stringify(payload)); } catch (e) {}
}

function applyKickImpulse(ball, ix, iy, iz) {
	if (!ball) return;
	if (typeof globalThis !== 'undefined' && globalThis.applyBallImpulseBrawl) {
		globalThis.applyBallImpulseBrawl(ball, ix, iy, iz, gameManager);
		return;
	}
	// Fallback: best effort direct velocity tweak
	var v = getLinearVelocity(ball);
	var nx = (v.x || 0) + (ix || 0);
	var ny = (v.y || 0) + (iy || 0);
	var nz = (v.z || 0) + (iz || 0);
	if (ball.body && ball.body.velocity) ball.body.velocity.set(nx, ny, nz);
	if (ball.velocity && ball.velocity.set) ball.velocity.set(nx, ny, nz);
	var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
	if (physics && typeof physics.setLinearVelocity === 'function') {
		try { physics.setLinearVelocity(ball.uuid, { x: nx, y: ny, z: nz }); } catch (e) {}
	}
}

function sendGoalScored(team, cooldownSeconds) {
	if (!_arenaOrMatchManager && gameManager && gameManager.scene) {
		_arenaOrMatchManager = findObjectByName(gameManager.scene, 'Arena') || findObjectByName(gameManager.scene, 'MatchManager');
	}
	var now = getTimeSeconds();
	var cooldown = cooldownSeconds != null ? cooldownSeconds : defaults.goalCooldownSeconds;
	if (now - _lastGoalTime < cooldown) return;
	_lastGoalTime = now;
	var payload = { team: team };
	if (_arenaOrMatchManager && gameManager.behaviorManager) {
		gameManager.behaviorManager.sendEventToObjectBehaviors(_arenaOrMatchManager, EVENTS.GOAL_SCORED, payload);
	}
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		EventBus.instance.send(EVENTS.GOAL_SCORED, payload);
	}
}

function findObjectByName(root, name) {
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

function clampBallSpeed(ball) {
	if (!ball || !gameManager) return;
	var maxSpeed = defaults.maxBallSpeed;
	if (this.attributes.maxBallSpeed != null) maxSpeed = this.attributes.maxBallSpeed;
	var vx = 0, vy = 0, vz = 0;
	if (ball.body && ball.body.velocity) {
		vx = ball.body.velocity.x; vy = ball.body.velocity.y; vz = ball.body.velocity.z;
	} else if (ball.velocity) {
		vx = ball.velocity.x; vy = ball.velocity.y; vz = ball.velocity.z;
	}
	var magSq = vx * vx + vy * vy + vz * vz;
	if (magSq <= maxSpeed * maxSpeed) return;
	var mag = Math.sqrt(magSq);
	var scale = maxSpeed / mag;
	vx *= scale; vy *= scale; vz *= scale;
	var physics = gameManager.physics || (gameManager.app && gameManager.app.physics);
	if (physics && typeof physics.setLinearVelocity === 'function') {
		physics.setLinearVelocity(ball.uuid, { x: vx, y: vy, z: vz });
	}
	if (ball.body && ball.body.velocity) {
		ball.body.velocity.set(vx, vy, vz);
	}
	if (ball.velocity && ball.velocity.set) ball.velocity.set(vx, vy, vz);
}

function getBallWorldPosition(ball) {
	if (!ball || !ball.position) return null;
	if (typeof THREE !== 'undefined' && ball.getWorldPosition && typeof ball.getWorldPosition === 'function') {
		var v = new THREE.Vector3();
		ball.getWorldPosition(v);
		return v;
	}
	return { x: ball.position.x, y: ball.position.y, z: ball.position.z };
}

function checkGoalCollision(ball) {
	if (!ball) return;
	var now = getTimeSeconds();
	if (now < _ignoreGoalsUntilTime) return;
	var scene = gameManager && gameManager.scene;
	if (!scene) return;

	if (!_goalBlue) _goalBlue = findObjectByName(scene, this.attributes.blueGoalName || defaults.blueGoalName);
	if (!_goalRed) _goalRed = findObjectByName(scene, this.attributes.redGoalName || defaults.redGoalName);
	if (!_goalBlue || !_goalRed) return;

	var ballWorld = getBallWorldPosition(ball);
	if (!ballWorld) return;

	if (typeof THREE !== 'undefined') {
		_goalBlue.updateMatrixWorld(true);
		_goalRed.updateMatrixWorld(true);
		var boxBlue = new THREE.Box3().setFromObject(_goalBlue);
		var boxRed = new THREE.Box3().setFromObject(_goalRed);
		var pt = ballWorld instanceof THREE.Vector3 ? ballWorld : new THREE.Vector3(ballWorld.x, ballWorld.y, ballWorld.z);
		var goalMouthSize = 1.5;
		if (boxBlue.isEmpty || (boxBlue.max.x - boxBlue.min.x) < 0.1) {
			var pos = new THREE.Vector3();
			_goalBlue.getWorldPosition(pos);
			boxBlue.setFromCenterAndSize(pos, new THREE.Vector3(goalMouthSize * 2, goalMouthSize * 2, goalMouthSize * 2));
		}
		if (boxRed.isEmpty || (boxRed.max.x - boxRed.min.x) < 0.1) {
			var pos = new THREE.Vector3();
			_goalRed.getWorldPosition(pos);
			boxRed.setFromCenterAndSize(pos, new THREE.Vector3(goalMouthSize * 2, goalMouthSize * 2, goalMouthSize * 2));
		}
		boxBlue.expandByScalar(0.5);
		boxRed.expandByScalar(0.5);
		if (boxBlue.containsPoint(pt)) {
			sendGoalScored('red', this.attributes.goalCooldownSeconds);
			return;
		}
		if (boxRed.containsPoint(pt)) {
			sendGoalScored('blue', this.attributes.goalCooldownSeconds);
			return;
		}
	} else {
		var bx = ballWorld.x, by = ballWorld.y, bz = ballWorld.z;
		function inBox(ox, oy, oz, sx, sy, sz) {
			var hx = (sx != null ? Math.abs(sx) : 2) * 0.5;
			var hy = (sy != null ? Math.abs(sy) : 1) * 0.5;
			var hz = (sz != null ? Math.abs(sz) : 1) * 0.5;
			return Math.abs(bx - ox) <= hx && Math.abs(by - oy) <= hy && Math.abs(bz - oz) <= hz;
		}
		var gb = _goalBlue.position, gr = _goalRed.position;
		var gbs = _goalBlue.scale, grs = _goalRed.scale;
		if (inBox(gb.x, gb.y, gb.z, gbs && gbs.x, gbs && gbs.y, gbs && gbs.z)) { sendGoalScored('red', this.attributes.goalCooldownSeconds); return; }
		if (inBox(gr.x, gr.y, gr.z, grs && grs.x, grs && grs.y, grs && grs.z)) { sendGoalScored('blue', this.attributes.goalCooldownSeconds); return; }
	}
}

function resetBallToCenter() {
	_goalPauseActive = false;
	var ball = _ballRef;
	if (!ball || !gameManager || !gameManager.scene) return;
	var scene = gameManager.scene;
	var pos = { x: 0, y: 1, z: 0 };
	var spawn = findObjectByName(scene, 'BallSpawn');
	if (spawn) {
		if (spawn.getWorldPosition && typeof THREE !== 'undefined') {
			var v = new THREE.Vector3();
			spawn.getWorldPosition(v);
			pos = { x: v.x, y: v.y, z: v.z };
		} else {
			pos = { x: spawn.position.x, y: spawn.position.y, z: spawn.position.z };
		}
	}
	ball.position.set(pos.x, pos.y, pos.z);
	var physics = gameManager.physics || (gameManager.app && gameManager.app.physics);
	if (physics && typeof physics.setOrigin === 'function') {
		physics.setOrigin(ball.uuid, pos);
	}
	if (physics && typeof physics.setLinearVelocity === 'function') {
		physics.setLinearVelocity(ball.uuid, { x: 0, y: 0, z: 0 });
	}
	if (ball.body) {
		if (ball.body.velocity) ball.body.velocity.set(0, 0, 0);
		if (ball.body.angularVelocity) ball.body.angularVelocity.set(0, 0, 0);
	}
	// Host broadcasts the new authoritative state after a reset.
	broadcastBallState(ball);
}

this.init = function(game) {
	gameManager = game;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		resetAfterGoalToken = EventBus.instance.subscribe('brawl:resetAfterGoal', function() {
			_ignoreGoalsUntilTime = getTimeSeconds() + POST_RESET_GOAL_GRACE_SECONDS;
			resetBallToCenter();
			_trailPositions = [];
			_lastTrailPos = null;
		});
		goalToken = EventBus.instance.subscribe('brawl:goal', function(msg, data) {
			_goalPauseActive = true;
			var ball = _ballRef;
			if (!ball) return;
			if (ball.body) {
				if (ball.body.velocity) ball.body.velocity.set(0, 0, 0);
				if (ball.body.angularVelocity) ball.body.angularVelocity.set(0, 0, 0);
			}
			var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
			if (physics && typeof physics.setLinearVelocity === 'function')
				physics.setLinearVelocity(ball.uuid, { x: 0, y: 0, z: 0 });
		});
		stateChangedToken = EventBus.instance.subscribe('brawl:matchStateChanged', function(msg, data) {
			if (data && data.state === 'endGame') {
				_endGameActive = true;
				var ball = _ballRef;
				if (ball) {
					if (ball.body) {
						if (ball.body.velocity) ball.body.velocity.set(0, 0, 0);
						if (ball.body.angularVelocity) ball.body.angularVelocity.set(0, 0, 0);
					}
					var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
					if (physics && typeof physics.setLinearVelocity === 'function')
						physics.setLinearVelocity(ball.uuid, { x: 0, y: 0, z: 0 });
				}
			}
		});
		startMatchToken = EventBus.instance.subscribe('brawl:startMatch', function() {
			_endGameActive = false;
			_trailPositions = [];
			_lastTrailPos = null;
		});
	}

	// Multiplayer sync (host broadcasts ball state; non-hosts apply it).
	var ms = getMs();
	if (ms && typeof ms.addOnPlayerDataChangedListener === 'function') {
		try {
			_mpBallStateToken = ms.addOnPlayerDataChangedListener(function(player, key) {
				if (key !== MP_BALL_STATE_KEY) return;
				// Non-host: accept latest ball state (rev-based)
				if (isHostOrSinglePlayer()) return;
				var raw = player && player.data && player.data.get ? player.data.get(key) : null;
				var st = safeJsonParse(raw);
				if (!_ballRef) {
					_ballRef = gameManager && gameManager.scene && gameManager.scene.getObjectByName ? gameManager.scene.getObjectByName('SoccerBall') : null;
				}
				if (_ballRef && st) applyBallState(_ballRef, st);
			});
		} catch (e) {}

		try {
			_mpKickReqToken = ms.addOnPlayerDataChangedListener(function(player, key) {
				if (key !== MP_BALL_KICK_KEY) return;
				if (!isHostOrSinglePlayer()) return;
				var sender = (player && player.sessionId != null) ? String(player.sessionId) : 'unknown';
				var raw = player && player.data && player.data.get ? player.data.get(key) : null;
				var req = safeJsonParse(raw);
				if (!req || typeof req.rev !== 'number') return;
				var last = _lastKickRevBySender[sender] || 0;
				if (req.rev <= last) return;
				_lastKickRevBySender[sender] = req.rev;

				if (!_ballRef) _ballRef = gameManager && gameManager.scene && gameManager.scene.getObjectByName ? gameManager.scene.getObjectByName('SoccerBall') : null;
				if (!_ballRef) return;

				var ix = req.ix || 0;
				var iy = req.iy || 0;
				var iz = req.iz || 0;
				// Slightly amplify to make non-host bumps feel like real kicks.
				var amp = 1.35;
				ix *= amp; iy *= amp; iz *= amp;
				applyKickImpulse(_ballRef, ix, iy, iz);
				broadcastBallState(_ballRef);
			});
		} catch (e) {}
	}

	if (ms && typeof ms.addOnHostChangedListener === 'function') {
		try {
			_mpHostChangedToken = ms.addOnHostChangedListener(function() {
				// If OTHERS became host, immediately publish ball state so non-hosts lock in quickly.
				if (!isHostOrSinglePlayer()) return;
				if (!_ballRef) _ballRef = gameManager && gameManager.scene && gameManager.scene.getObjectByName ? gameManager.scene.getObjectByName('SoccerBall') : null;
				if (_ballRef) broadcastBallState(_ballRef);
			});
		} catch (e) {}
	}

	if (this.attributes.enableTrail !== false && typeof THREE !== 'undefined' && gameManager && gameManager.scene) {
		var len = Math.max(4, Math.min(40, (this.attributes.trailLength != null ? this.attributes.trailLength : defaults.trailLength)));
		var dotRadius = (this.attributes.trailDotRadius != null ? this.attributes.trailDotRadius : defaults.trailDotRadius);
		_trailContainer = new THREE.Group();
		_trailContainer.name = 'BallTrail';
		var geom = new THREE.SphereGeometry(dotRadius, 8, 6);
		var mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
		for (var i = 0; i < len; i++) {
			var mesh = new THREE.Mesh(geom.clone(), mat.clone());
			mesh.visible = false;
			_trailContainer.add(mesh);
			_trailMeshes.push(mesh);
		}
		gameManager.scene.add(_trailContainer);
	}
};

this.dispose = function() {
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (resetAfterGoalToken != null) { EventBus.instance.unsubscribe(resetAfterGoalToken); resetAfterGoalToken = null; }
		if (goalToken != null) { EventBus.instance.unsubscribe(goalToken); goalToken = null; }
		if (stateChangedToken != null) { EventBus.instance.unsubscribe(stateChangedToken); stateChangedToken = null; }
		if (startMatchToken != null) { EventBus.instance.unsubscribe(startMatchToken); startMatchToken = null; }
	}
	var ms = getMs();
	if (ms) {
		if (_mpBallStateToken && typeof ms.removeOnPlayerDataChangedListener === 'function') {
			try { ms.removeOnPlayerDataChangedListener(_mpBallStateToken); } catch (e) {}
		}
		if (_mpKickReqToken && typeof ms.removeOnPlayerDataChangedListener === 'function') {
			try { ms.removeOnPlayerDataChangedListener(_mpKickReqToken); } catch (e) {}
		}
		if (_mpHostChangedToken && typeof ms.removeOnHostChangedListener === 'function') {
			try { ms.removeOnHostChangedListener(_mpHostChangedToken); } catch (e) {}
		}
	}
	_mpBallStateToken = null;
	_mpKickReqToken = null;
	_mpHostChangedToken = null;
	_lastKickRevBySender = {};
	if (_trailContainer && gameManager && gameManager.scene) {
		gameManager.scene.remove(_trailContainer);
		for (var i = 0; i < _trailMeshes.length; i++) {
			var m = _trailMeshes[i];
			if (m.geometry) m.geometry.dispose();
			if (m.material) m.material.dispose();
		}
		_trailMeshes = [];
		_trailContainer = null;
	}
	_trailPositions = [];
	_ballRef = null;
};


function updateTrail(ball) {
	if (!_trailContainer || !_trailMeshes.length || !ball || !ball.position) return;
	if (typeof THREE !== 'undefined' && !_trailWorldTmp) _trailWorldTmp = new THREE.Vector3();
	var x, y, z;
	if (ball.getWorldPosition && typeof ball.getWorldPosition === 'function' && _trailWorldTmp) {
		ball.getWorldPosition(_trailWorldTmp);
		x = _trailWorldTmp.x; y = _trailWorldTmp.y; z = _trailWorldTmp.z;
	} else {
		x = ball.position.x; y = ball.position.y; z = ball.position.z;
	}
	var spacing = (this.attributes.trailSpacing != null ? this.attributes.trailSpacing : defaults.trailSpacing);
	var needPush = !_lastTrailPos;
	if (_lastTrailPos) {
		var dx = x - _lastTrailPos.x, dy = y - _lastTrailPos.y, dz = z - _lastTrailPos.z;
		if (dx * dx + dy * dy + dz * dz >= spacing * spacing) needPush = true;
	}
	if (needPush) {
		_trailPositions.push({ x: x, y: y, z: z });
		_lastTrailPos = { x: x, y: y, z: z };
		var maxLen = _trailMeshes.length;
		if (_trailPositions.length > maxLen) _trailPositions.shift();
	}
	var n = _trailPositions.length;
	for (var i = 0; i < _trailMeshes.length; i++) {
		var mesh = _trailMeshes[i];
		if (i < n) {
			var p = _trailPositions[i];
			mesh.position.set(p.x, p.y, p.z);
			mesh.visible = true;
			var t = 1 - (n - 1 - i) / Math.max(1, n);
			var scale = 0.35 + 0.5 * t;
			mesh.scale.setScalar(scale);
			if (mesh.material && mesh.material.opacity != null) mesh.material.opacity = 0.15 + 0.25 * t;
		} else {
			mesh.visible = false;
		}
	}
}

this.update = function(deltaTime) {
	if (!this.target) return;
	if (!_ballRef) _ballRef = this.target;
	if (_endGameActive) {
		if (this.target.body) {
			if (this.target.body.velocity) this.target.body.velocity.set(0, 0, 0);
			if (this.target.body.angularVelocity) this.target.body.angularVelocity.set(0, 0, 0);
		}
		var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
		if (physics && typeof physics.setLinearVelocity === 'function')
			physics.setLinearVelocity(this.target.uuid, { x: 0, y: 0, z: 0 });
		return;
	}
	if (_goalPauseActive) {
		if (this.target.body) {
			if (this.target.body.velocity) this.target.body.velocity.set(0, 0, 0);
			if (this.target.body.angularVelocity) this.target.body.angularVelocity.set(0, 0, 0);
		}
		return;
	}

	// Multiplayer: only host runs authoritative ball logic (goal detection + clamping + sync).
	if (isHostOrSinglePlayer()) {
		clampBallSpeed.call(this, this.target);
		checkGoalCollision.call(this, this.target);
		broadcastBallState(this.target);
	} else if (_remoteHasState && _remoteNetPos && this.target && this.target.position) {
		var now = getTimeSeconds();
		var dtNet = Math.max(0, Math.min(0.2, now - (_remoteNetRecvAt || now)));
		var vx = _remoteNetVel ? (_remoteNetVel.x || 0) : 0;
		var vy = _remoteNetVel ? (_remoteNetVel.y || 0) : 0;
		var vz = _remoteNetVel ? (_remoteNetVel.z || 0) : 0;
		this.target.position.set(
			_remoteNetPos.x + vx * dtNet,
			_remoteNetPos.y + vy * dtNet,
			_remoteNetPos.z + vz * dtNet
		);
	}

	if (this.attributes.enableTrail !== false && typeof EventBus !== 'undefined' && EventBus.instance) {
		var pos = this.target.position;
		EventBus.instance.send(EVENTS.BALL_POSITION, {
			position: { x: pos.x, y: pos.y, z: pos.z }
		});
	}
	if (this.attributes.enableTrail !== false && _trailContainer) {
		updateTrail.call(this, this.target);
	}
};

this.onEvent = function(msg, data) {
	if (msg === EVENTS.BALL_RESET) {
		if (this.target && this.target.body) {
			this.target.body.velocity.set(0, 0, 0);
			this.target.body.angularVelocity.set(0, 0, 0);
		}
	}
};
