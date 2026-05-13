/*
Player Sphere Controller (Sphere Brawl)

Player is frozen until the match starts (brawl:startMatch). Movement is handled by the
engine's character behavior. This script handles: spawn/teleport, team color, and
goal-pause freeze.

attributes = {
	ballObjectName: string,
	blueGoalName: string,
	redGoalName: string,
	playerTeamColor: number,
	blueTeamColor: number,
	redTeamColor: number,
	blueSpawnName: string,
	redSpawnName: string
}
*/

const defaults = {
	ballObjectName: 'SoccerBall',
	blueGoalName: 'BlueGoal',
	redGoalName: 'RedGoal',
	blueTeamColor: 0x4488FF,
	redTeamColor: 0xE04444,
	blueSpawnName: 'BlueSpawn',
	redSpawnName: 'RedSpawn'
};

let gameManager;
let _behavior;
let matchActive = false;
let startMatchToken = null;
let playerSpawnPositionToken = null;
let resetAfterGoalToken = null;
let goalToken = null;
let stateChangedToken = null;
let _playerTeam = 'blue';
let _goalPauseActive = false;
let _playerTotalTime = 0;
let _mpPlayerDataToken = null;
let _colorScanTimer = 0;
let _lastTeamByUuid = {};
let _kickCooldown = 0;
let _wasNearBall = false;
let _lastPlayerPos = null;
let _ballNearState = 0;

function setPlayerColor(obj, hex) {
	if (!obj || !hex) return;
	obj.traverse(function(child) {
		if (!child.material) return;
		var mat = child.material;
		// Clone materials so player recolors don't leak to other players.
		if (Array.isArray(mat)) {
			for (var j = 0; j < mat.length; j++) {
				if (!mat[j] || !mat[j].color) continue;
				var m = (typeof mat[j].clone === 'function') ? mat[j].clone() : mat[j];
				if (m !== mat[j]) child.material[j] = m;
				m.color.setHex(hex);
			}
		} else if (mat.color) {
			var m1 = (typeof mat.clone === 'function') ? mat.clone() : mat;
			if (m1 !== mat) child.material = m1;
			m1.color.setHex(hex);
		}
	});
}

function resolveTeamHex(team) {
	var self = _behavior;
	if (team === 'red')
		return (self.attributes.redTeamColor != null) ? self.attributes.redTeamColor : defaults.redTeamColor;
	return (self.attributes.blueTeamColor != null) ? self.attributes.blueTeamColor : defaults.blueTeamColor;
}

function applyTeamToObject(obj, team) {
	if (!obj) return;
	if (obj.userData) obj.userData.team = team;
	var hex = resolveTeamHex(team);
	if (hex) setPlayerColor(obj, hex);
}

function getMpPlayers(game) {
	var ms = game && game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return null;
	try { return ms.getPlayers(); } catch (e) { return null; }
}

function applyAllPlayerColorsFromMp() {
	if (!gameManager || !gameManager.scene) return;
	var ms = gameManager.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return;
	var players = getMpPlayers(gameManager);
	if (!players || typeof players.forEach !== 'function') return;
	var scene = gameManager.scene;
	if (!scene.getObjectByProperty || typeof scene.getObjectByProperty !== 'function') return;
	var myPlayer = getRealPlayer();
	var myUuid = myPlayer && myPlayer.uuid;

	players.forEach(function(p) {
		if (!p || !p.uuid) return;
		var team = null;
		try { team = (p.data && typeof p.data.get === 'function') ? p.data.get('BrawlTeam') : null; } catch (e) { team = null; }
		if (team !== 'red' && team !== 'blue') team = null;

		var obj = null;
		if (p.uuid === myUuid) obj = myPlayer;
		else obj = scene.getObjectByProperty('uuid', p.uuid);
		if (!obj) return;

		var last = _lastTeamByUuid[p.uuid];
		if (team && last !== team) {
			_lastTeamByUuid[p.uuid] = team;
			applyTeamToObject(obj, team);
		}
	});
}

function getRealPlayer() {
	if (gameManager && gameManager.player) return gameManager.player;
	return _behavior && _behavior.target ? _behavior.target : null;
}

function teleportPlayerToPosition(pos) {
	if (!gameManager || !pos) return;
	var realPlayer = getRealPlayer();
	if (!realPlayer) return;
	var x = pos.x != null ? pos.x : realPlayer.position.x;
	var y = pos.y != null ? pos.y : realPlayer.position.y;
	var z = pos.z != null ? pos.z : realPlayer.position.z;
	var physics = gameManager.physics || (gameManager.app && gameManager.app.physics);
	if (physics && typeof physics.setPlayerPosition === 'function') {
		physics.setPlayerPosition(realPlayer.uuid, { x: x, y: y, z: z });
	} else {
		realPlayer.position.set(x, y, z);
	}
	if (realPlayer.body && realPlayer.body.velocity) {
		realPlayer.body.velocity.set(0, 0, 0);
		if (realPlayer.body.angularVelocity) realPlayer.body.angularVelocity.set(0, 0, 0);
	}
	if (realPlayer.velocity && realPlayer.velocity.set) realPlayer.velocity.set(0, 0, 0);
}

function teleportPlayerToSpawn(team, data) {
	if (!gameManager || !getRealPlayer()) return;
	var scene = gameManager.scene;
	if (!scene || !scene.getObjectByName) return;
	var blueSpawnName = _behavior.attributes.blueSpawnName || defaults.blueSpawnName;
	var redSpawnName = _behavior.attributes.redSpawnName || defaults.redSpawnName;
	var spawn = scene.getObjectByName(team === 'red' ? redSpawnName : blueSpawnName);
	if (!spawn) return;
	var pos = spawn.position;
	if (spawn.getWorldPosition && typeof spawn.getWorldPosition === 'function') {
		var w = typeof THREE !== 'undefined' ? new THREE.Vector3() : { x: 0, y: 0, z: 0 };
		spawn.getWorldPosition(w);
		pos = w;
	}
	teleportPlayerToPosition(pos);
}

function getBall() {
	var scene = gameManager && gameManager.scene;
	if (!scene || !scene.getObjectByName) return null;
	var name = _behavior.attributes.ballObjectName || defaults.ballObjectName;
	return scene.getObjectByName(name);
}

function getMs() {
	return gameManager ? gameManager.multiplayerState : null;
}

function nextRev() {
	return Date.now() + Math.random();
}

function sendBallKickIntent(playerObj, ballObj) {
	var ms = getMs();
	if (!ms || typeof ms.setPlayerData !== 'function') return;
	if (!playerObj || !ballObj) return;

	// Direction: player -> ball. Strength: player horizontal speed.
	var pvx = 0, pvz = 0;
	if (playerObj.body && playerObj.body.velocity) { pvx = playerObj.body.velocity.x; pvz = playerObj.body.velocity.z; }
	else if (playerObj.velocity) { pvx = playerObj.velocity.x; pvz = playerObj.velocity.z; }

	var dx = (ballObj.position.x - playerObj.position.x);
	var dz = (ballObj.position.z - playerObj.position.z);
	var len = Math.sqrt(dx * dx + dz * dz) || 1;
	dx /= len; dz /= len;

	var speedH = Math.sqrt(pvx * pvx + pvz * pvz);
	// If physics velocity is unavailable/zero, approximate speed from position delta.
	if (speedH <= 0.01 && _lastPlayerPos && playerObj.position) {
		var ddx = playerObj.position.x - _lastPlayerPos.x;
		var ddz = playerObj.position.z - _lastPlayerPos.z;
		var dt = 0.016;
		speedH = Math.sqrt(ddx * ddx + ddz * ddz) / dt;
	}
	// Ensure even slow bumps generate a meaningful kick on host.
	var strength = Math.max(5.5, Math.min(12.5, speedH * 1.2));
	var ix = dx * strength;
	var iy = 0.18;
	var iz = dz * strength;

	var payload = { rev: nextRev(), ix: ix, iy: iy, iz: iz, fromUuid: playerObj.uuid || null, at: Date.now() };
	try { ms.setPlayerData('BrawlBallKickRequest', JSON.stringify(payload)); } catch (e2) {}
}

function getOpponentGoal() {
	var scene = gameManager && gameManager.scene;
	if (!scene || !scene.getObjectByName) return null;
	var redGoal = _behavior.attributes.redGoalName != null ? _behavior.attributes.redGoalName : defaults.redGoalName;
	var blueGoal = _behavior.attributes.blueGoalName != null ? _behavior.attributes.blueGoalName : defaults.blueGoalName;
	var name = (_playerTeam === 'blue') ? redGoal : blueGoal;
	return scene.getObjectByName(name);
}

this.init = function(game) {
	gameManager = game;
	_behavior = this;
	matchActive = false;
	_playerTotalTime = 0;
	_lastTeamByUuid = {};
	_colorScanTimer = 0;
	_kickCooldown = 0;
	_wasNearBall = false;
	_lastPlayerPos = null;

	// In MP: keep local + remote player colors consistent with per-player BrawlTeam data.
	var ms = gameManager && gameManager.multiplayerState;
	if (ms && typeof ms.addOnPlayerDataChangedListener === 'function') {
		try {
			_mpPlayerDataToken = ms.addOnPlayerDataChangedListener(function(player, key) {
				if (key !== 'BrawlTeam') return;
				// Force a rescan next update to apply colors to any player object that exists now.
				_colorScanTimer = 999;
			});
		} catch (e) {}
	}

	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		var self = this;
		startMatchToken = EventBus.instance.subscribe('brawl:startMatch', function(msg, data) {
			matchActive = true;
			_playerTotalTime = 0;
			var team = (data && data.playerTeam) ? data.playerTeam : 'blue';
			_playerTeam = team;
			teleportPlayerToSpawn(team, data);
			var forcedHex = (self.attributes.playerTeamColor != null) ? self.attributes.playerTeamColor : null;
			var teamHex = resolveTeamHex(team);
			var hex = (forcedHex != null) ? forcedHex : teamHex;
			var rp = getRealPlayer();
			if (hex && rp) setPlayerColor(rp, hex);
			if (rp && rp.userData) rp.userData.team = team;
			// Also try to correct any remote player colors right as the match starts.
			_colorScanTimer = 999;
		});
		playerSpawnPositionToken = EventBus.instance.subscribe('brawl:playerSpawnPosition', function(msg, data) {
			if (data && data.position) teleportPlayerToPosition(data.position);
		});
		resetAfterGoalToken = EventBus.instance.subscribe('brawl:resetAfterGoal', function() {
			_goalPauseActive = false;
			teleportPlayerToSpawn(_playerTeam, {});
		});
		goalToken = EventBus.instance.subscribe('brawl:goal', function(msg, data) {
			_goalPauseActive = true;
			var t = getRealPlayer();
			if (t) {
				if (t.body && t.body.velocity) {
					t.body.velocity.set(0, 0, 0);
					if (t.body.angularVelocity) t.body.angularVelocity.set(0, 0, 0);
				}
				if (t.velocity && t.velocity.set) t.velocity.set(0, 0, 0);
				var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
				if (physics && typeof physics.setLinearVelocity === 'function')
					physics.setLinearVelocity(t.uuid, { x: 0, y: 0, z: 0 });
			}
		});
		stateChangedToken = EventBus.instance.subscribe('brawl:matchStateChanged', function(msg, data) {
			if (data && data.state === 'endGame') {
				matchActive = false;
				var t = getRealPlayer();
				if (t) {
					if (t.body && t.body.velocity) {
						t.body.velocity.set(0, 0, 0);
						if (t.body.angularVelocity) t.body.angularVelocity.set(0, 0, 0);
					}
					if (t.velocity && t.velocity.set) t.velocity.set(0, 0, 0);
					var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
					if (physics && typeof physics.setLinearVelocity === 'function')
						physics.setLinearVelocity(t.uuid, { x: 0, y: 0, z: 0 });
				}
			}
		});
	}
};

this.dispose = function() {
	var ms = gameManager && gameManager.multiplayerState;
	if (ms && _mpPlayerDataToken && typeof ms.removeOnPlayerDataChangedListener === 'function') {
		try { ms.removeOnPlayerDataChangedListener(_mpPlayerDataToken); } catch (e) {}
	}
	_mpPlayerDataToken = null;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (startMatchToken != null) { EventBus.instance.unsubscribe(startMatchToken); startMatchToken = null; }
		if (playerSpawnPositionToken != null) { EventBus.instance.unsubscribe(playerSpawnPositionToken); playerSpawnPositionToken = null; }
		if (resetAfterGoalToken != null) { EventBus.instance.unsubscribe(resetAfterGoalToken); resetAfterGoalToken = null; }
		if (goalToken != null) { EventBus.instance.unsubscribe(goalToken); goalToken = null; }
		if (stateChangedToken != null) { EventBus.instance.unsubscribe(stateChangedToken); stateChangedToken = null; }
	}
};

this.update = function(deltaTime) {
	var realPlayer = getRealPlayer();
	_colorScanTimer += (deltaTime || 0);
	_kickCooldown = Math.max(0, _kickCooldown - (deltaTime || 0));
	if (_colorScanTimer >= 1) {
		_colorScanTimer = 0;
		applyAllPlayerColorsFromMp();
	}
	if (!matchActive) {
		if (realPlayer) {
			if (realPlayer.body && realPlayer.body.velocity) {
				realPlayer.body.velocity.set(0, 0, 0);
				if (realPlayer.body.angularVelocity) realPlayer.body.angularVelocity.set(0, 0, 0);
			}
			if (realPlayer.velocity && realPlayer.velocity.set) realPlayer.velocity.set(0, 0, 0);
		}
		return;
	}
	if (_goalPauseActive) {
		if (realPlayer) {
			if (realPlayer.body && realPlayer.body.velocity) {
				realPlayer.body.velocity.set(0, 0, 0);
				if (realPlayer.body.angularVelocity) realPlayer.body.angularVelocity.set(0, 0, 0);
			}
			if (realPlayer.velocity && realPlayer.velocity.set) realPlayer.velocity.set(0, 0, 0);
		}
		return;
	}
	_playerTotalTime += deltaTime || 0;

	// Multiplayer kick detection (reliable even when collision callbacks don't fire).
	if (_kickCooldown <= 0) {
		var ms = getMs();
		if (ms && typeof ms.setPlayerData === 'function') {
			var ball = getBall();
			if (realPlayer && ball && ball.position && realPlayer.position) {
				var dx = ball.position.x - realPlayer.position.x;
				var dz = ball.position.z - realPlayer.position.z;
				var d2 = (dx * dx + dz * dz);
				// Hysteresis to prevent jitter spam: enter smaller radius, exit larger radius.
				var enterR = 1.05;
				var exitR = 1.35;
				var near = (_ballNearState === 1) ? (d2 <= exitR * exitR) : (d2 <= enterR * enterR);
				var entered = near && _ballNearState === 0;
				_ballNearState = near ? 1 : 0;

				// Only send a kick when we ENTER the radius AND we are actually moving a bit.
				if (entered) {
					var speedH = 0;
					if (_lastPlayerPos && realPlayer.position) {
						var ddx = realPlayer.position.x - _lastPlayerPos.x;
						var ddz = realPlayer.position.z - _lastPlayerPos.z;
						var dt0 = (typeof deltaTime === 'number' && deltaTime > 0) ? deltaTime : 0.016;
						speedH = Math.sqrt(ddx * ddx + ddz * ddz) / dt0;
					}
					if (speedH >= 0.35) {
						_kickCooldown = 0.45;
						sendBallKickIntent(realPlayer, ball);
					}
				}
			}
		}
	}

	// Track last player position (for speed approxS).
	if (realPlayer && realPlayer.position) {
		_lastPlayerPos = { x: realPlayer.position.x, y: realPlayer.position.y, z: realPlayer.position.z };
	}
};
