/**
 * Brawl multiplayer helper.
 * Central keys, state shape, and utilities for create/join/lobby/kick.
 * Used by main-menu-ui.js and lobby-controller.js.
 */

var BRAWL_MP_KEYS = {
	LOBBY: 'BrawlLobby',
	LOBBY_REQUEST: 'BrawlLobbyRequest',
	IN_GAME: 'BrawlInGame',
	KICKED_SESSION: 'brawl:KickedSessionId',
	KICK_REQUEST: 'BrawlKickRequest',
	BALL_STATE: 'BrawlBallState',
	BALL_KICK_REQUEST: 'BrawlBallKickRequest',
	MATCH_SYNC: 'BrawlMatchSync',
	BOTS_STATE: 'BrawlBotsState'
};

var BRAWL_MAX_PLAYERS = 10;

// Default lobby state (host uses this shape).

function getDefaultLobbyState() {
	return {
		blueBots: [],
		redBots: [],
		durationMinutes: 6,
		obstaclesEnabled: true,
		playerTeams: {},
		inGame: false
	};
}


//Build initial lobby state from host's local values and current players.

function buildInitialLobbyState(game, durationMinutes, obstaclesEnabled, playerDisplayName) {
	var state = getDefaultLobbyState();
	state.durationMinutes = durationMinutes;
	state.obstaclesEnabled = obstaclesEnabled;
	var ms = game && game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return state;
	var players = ms.getPlayers();
	if (!players || typeof players.forEach !== 'function') return state;
	var list = [];
	players.forEach(function (p, sessionId) {
		list.push({ sessionId: sessionId, name: (p.data && p.data.get && p.data.get('PlayerName')) ? p.data.get('PlayerName') : 'Player' });
	});
	list.sort(function (a, b) { return a.sessionId.localeCompare(b.sessionId); });
	list.forEach(function (entry, index) {
		state.playerTeams[entry.sessionId] = index % 2 === 0 ? 'blue' : 'red';
	});
	return state;
}


//Parse lobby state from host's player data (safe)...
function parseLobbyState(json) {
	if (!json || typeof json !== 'string') return null;
	try {
		var o = JSON.parse(json);
		if (!o || typeof o !== 'object') return null;
		o.blueBots = Array.isArray(o.blueBots) ? o.blueBots : [];
		o.redBots = Array.isArray(o.redBots) ? o.redBots : [];
		o.playerTeams = o.playerTeams && typeof o.playerTeams === 'object' ? o.playerTeams : {};
		o.durationMinutes = typeof o.durationMinutes === 'number' ? o.durationMinutes : 6;
		o.obstaclesEnabled = o.obstaclesEnabled !== false;
		o.inGame = o.inGame === true;
		return o;
	} catch (e) {
		return null;
	}
}


//Get ownsessionId from multiplayer state (match by player uuid).
function getMySessionId(game) {
	var ms = game && game.multiplayerState;
	if (!ms || !game.player) return null;
	var myUuid = game.player.uuid;
	if (!myUuid) return null;
	var players = ms.getPlayers && ms.getPlayers();
	if (!players) return null;
	var out = null;
	players.forEach(function (p, sessionId) {
		if (p.uuid === myUuid) out = sessionId;
	});
	return out;
}


//Get my team from lobby state (by sessionId) or by slot (alternating).
function getMyTeam(game, lobbyState) {
	var sessionId = getMySessionId(game);
	if (lobbyState && lobbyState.playerTeams && sessionId && lobbyState.playerTeams[sessionId])
		return lobbyState.playerTeams[sessionId];
	var ms = game && game.multiplayerState;
	if (ms && typeof ms.getSlot === 'function') {
		var slot = ms.getSlot();
		return (slot % 2 === 0) ? 'blue' : 'red';
	}
	return 'blue';
}


//Generate a bot name.
function genBotName() {
	var n = Math.floor(Math.random() * 99) + 1;
	return 'Bot ' + (n < 10 ? '0' + n : String(n));
}

/**
 * Apply a kick impulse to the ball by directly updating its velocity.
 * Use this because in multiplayer the engine's physics.applyImpulseToRigidBody is not implemented (no-op).
 * Works in both single-player and multiplayer so the ball always moves when kicked.
 * @param {THREE.Object3D} ball - The ball mesh (with .body.velocity or .velocity)
 * @param {number} ix - Impulse x
 * @param {number} iy - Impulse y
 * @param {number} iz - Impulse z
 * @param {object} gameManager - Game manager (for physics.setLinearVelocity if available)
 */
function applyBallImpulse(ball, ix, iy, iz, gameManager) {
	if (!ball) return;
	var vx = 0, vy = 0, vz = 0;
	if (ball.body && ball.body.velocity) {
		vx = ball.body.velocity.x; vy = ball.body.velocity.y; vz = ball.body.velocity.z;
	} else if (ball.velocity) {
		vx = ball.velocity.x; vy = ball.velocity.y; vz = ball.velocity.z;
	}
	vx += ix; vy += iy; vz += iz;
	if (ball.body && ball.body.velocity) {
		ball.body.velocity.set(vx, vy, vz);
		if (ball.body.angularVelocity) ball.body.angularVelocity.set(0, 0, 0);
	}
	if (ball.velocity && ball.velocity.set) {
		ball.velocity.set(vx, vy, vz);
	}
	var physics = gameManager && (gameManager.physics || (gameManager.app && gameManager.app.physics));
	if (physics && typeof physics.setLinearVelocity === 'function') {
		physics.setLinearVelocity(ball.uuid, { x: vx, y: vy, z: vz });
	}
}

if (typeof globalThis !== 'undefined') {
	globalThis.genBotNameBrawl = genBotName;
	globalThis.applyBallImpulseBrawl = applyBallImpulse;
}
