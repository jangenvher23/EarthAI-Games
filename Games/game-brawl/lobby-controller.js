/* Lobby UI for Sphere Brawl: teams, add/kick bots, room code, start game, leave. */
/* Multiplayer: room code from getInviteCode(), BrawlLobby sync. Any player can kick/start for nmowww. */
const EVENTS = {
	ADD_BOT: 'brawl:addBot',
	KICK_BOT: 'brawl:kickBot',
	START_GAME: 'brawl:startGame',
	LEAVE: 'brawl:leave'
};

var BRAWL_LOBBY_KEY = (typeof BRAWL_MP_KEYS !== 'undefined' && BRAWL_MP_KEYS.LOBBY) ? BRAWL_MP_KEYS.LOBBY : 'BrawlLobby';
var BRAWL_LOBBY_REQUEST_KEY = (typeof BRAWL_MP_KEYS !== 'undefined' && BRAWL_MP_KEYS.LOBBY_REQUEST) ? BRAWL_MP_KEYS.LOBBY_REQUEST : 'BrawlLobbyRequest';
var BRAWL_IN_GAME_KEY = (typeof BRAWL_MP_KEYS !== 'undefined' && BRAWL_MP_KEYS.IN_GAME) ? BRAWL_MP_KEYS.IN_GAME : 'BrawlInGame';
var BRAWL_KICKED_KEY = (typeof BRAWL_MP_KEYS !== 'undefined' && BRAWL_MP_KEYS.KICKED_SESSION) ? BRAWL_MP_KEYS.KICKED_SESSION : 'brawl:KickedSessionId';
var BRAWL_TEAM_KEY = 'BrawlTeam';

let blueCountEl, redCountEl, durationEl, playersEl, obstaclesCheckEl, startGameBtn;
let playerNameBlueEl, playerNameRedEl;
let playerRowBlueEl, playerRowRedEl;
let blueCapsulesContainer, redCapsulesContainer;
let hostCapsuleBlueRef, hostCapsuleRedRef;
let blueBotListContainer, redBotListContainer;
let bluePanel, redPanel;
let addBotBlueEl, addBotRedEl;
let joinBlueBtn, joinRedBtn;
let blueOtherPlayersContainer, redOtherPlayersContainer;
let roomCodeTextEl = null;
let blueCount = 1;
let redCount = 0;
let blueBotList = [];
let redBotList = [];
let maxPerTeam = 5;
let durationMinutes = 6;
let obstaclesEnabled = true;
let playerDisplayName = 'Player';
let playerTeam = 'blue';
let lobbyEventTokens = [];
let openLobbyToken = null;
let lobbySelf = null;
let roomId = '';
let mpPlayerDataToken = null;
let mpPlayerAddedToken = null;
let mpPlayerRemovedToken = null;

let mpHostChangedToken = null;
let lastProcessedRequestId = 0;
let lastLobbyRev = 0;
let lastLobbyStateJson = '';

function genRoomId() {
	var s = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	var id = '';
	for (var i = 0; i < 6; i++) id += s[Math.floor(Math.random() * s.length)];
	return id;
}

function genBotName() {
	if (typeof globalThis !== 'undefined' && globalThis.genBotNameBrawl) return globalThis.genBotNameBrawl();
	var n = Math.floor(Math.random() * 99) + 1;
	return 'Bot ' + (n < 10 ? '0' + n : String(n));
}

function getPlayersMapIncludingSelf(game) {
	var ms = game && game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return null;
	var players = ms.getPlayers();
	if (!players) return null;
	// Clone into a mutable map
	var out = new Map();
	try {
		players.forEach(function(p, sessionId) { out.set(sessionId, p); });
	} catch (e) {
		return players;
	}
	try {
		if (ms.player && ms.player.sessionId && !out.has(ms.player.sessionId)) out.set(ms.player.sessionId, ms.player);
	} catch (e) {}
	return out;
}

function buildPlayerTeamsFromPlayers(game) {
	var ms = game && game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return {};
	var players = getPlayersMapIncludingSelf(game);
	if (!players) return {};
	var seen = {};
	var list = [];
	players.forEach(function (p, key) {
		var sid = (p && p.sessionId) ? String(p.sessionId) : String(key);
		if (seen[sid]) return;
		seen[sid] = true;
		list.push(sid);
	});
	list.sort(function (a, b) { return a.localeCompare(b); });
	var out = {};
	list.forEach(function (sid, index) { out[sid] = index % 2 === 0 ? 'blue' : 'red'; });
	return out;
}

function getDerivedTeamsMap(game) {
	var ms = game && game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return buildPlayerTeamsFromPlayers(game);
	var players = getPlayersMapIncludingSelf(game);
	if (!players) return buildPlayerTeamsFromPlayers(game);
	var fallback = buildPlayerTeamsFromPlayers(game);
	var out = {};
	players.forEach(function (p, key) {
		var sessionId = (p && p.sessionId) ? String(p.sessionId) : String(key);
		var t = null;
		try { t = p && p.data && p.data.get ? p.data.get(BRAWL_TEAM_KEY) : null; } catch (e) { t = null; }
		out[sessionId] = (t === 'red' || t === 'blue') ? t : (fallback[sessionId] || 'blue');
	});
	return out;
}

function normalizePlayerTeams(game, existing) {
	var ms = game && game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return existing || {};
	var players = getPlayersMapIncludingSelf(game);
	if (!players) return existing || {};
	var seen = {};
	var list = [];
	players.forEach(function (p, key) {
		var sid = (p && p.sessionId) ? String(p.sessionId) : String(key);
		if (seen[sid]) return;
		seen[sid] = true;
		list.push(sid);
	});
	list.sort(function (a, b) { return a.localeCompare(b); });
	var out = {};
	for (var i = 0; i < list.length; i++) {
		var sid = list[i];
		out[sid] = (existing && (existing[sid] === 'red' || existing[sid] === 'blue')) ? existing[sid] : (i % 2 === 0 ? 'blue' : 'red');
	}
	return out;
}

/**
 * Bots are free space: when a new player joins, team might be "full" with bots.
 * Remove excess bots from a team so (player + bots) <= maxPerTeam, making room for the actual player.
 */
function removeExcessBotsForNewHuman(game) {
	var playerTeams = normalizePlayerTeams(game, lobbySelf && lobbySelf._lastLobbyState ? lobbySelf._lastLobbyState.playerTeams : null);
	var blueHumans = 0;
	var redHumans = 0;
	for (var sid in playerTeams) {
		if (playerTeams[sid] === 'blue') blueHumans++;
		else if (playerTeams[sid] === 'red') redHumans++;
	}
	var blueTotal = blueHumans + blueBotList.length;
	var redTotal = redHumans + redBotList.length;
	if (blueTotal > maxPerTeam) {
		var removeBlue = blueTotal - maxPerTeam;
		blueBotList = blueBotList.slice(0, Math.max(0, blueBotList.length - removeBlue));
	}
	if (redTotal > maxPerTeam) {
		var removeRed = redTotal - maxPerTeam;
		redBotList = redBotList.slice(0, Math.max(0, redBotList.length - removeRed));
	}
}

function getLobbyStateJson(game, inGame) {
	// Team sync uses per-player BrawlTeam data; lobby state no longer owns teams.
	return JSON.stringify({
		blueBots: blueBotList.slice(),
		redBots: redBotList.slice(),
		durationMinutes: durationMinutes,
		obstaclesEnabled: obstaclesEnabled,
		playerTeams: {},
		rev: (lobbySelf && lobbySelf._lastLobbyState && typeof lobbySelf._lastLobbyState.rev === 'number') ? lobbySelf._lastLobbyState.rev : 0,
		inGame: inGame === true
	});
}

function applyRemoteLobbyState(game, state) {
	if (!state) return;
	if (typeof state.rev === 'number' && state.rev > 0 && state.rev < lastLobbyRev) return; // ignore older updates
	var wasInGame = !!(lobbySelf && lobbySelf._lastLobbyState && lobbySelf._lastLobbyState.inGame);
	try { console.log('[BRAWL][MP] recv BrawlLobby', { rev: state.rev, lastLobbyRev: lastLobbyRev, inGame: state.inGame, wasInGame: wasInGame, blueBots: state.blueBots.length, redBots: state.redBots.length, playerTeams: state.playerTeams }); } catch(e) {}
	if (state.blueBots && Array.isArray(state.blueBots)) blueBotList = state.blueBots.slice();
	if (state.redBots && Array.isArray(state.redBots)) redBotList = state.redBots.slice();
	if (typeof state.durationMinutes === 'number') durationMinutes = state.durationMinutes;
	if (state.obstaclesEnabled !== undefined) obstaclesEnabled = state.obstaclesEnabled !== false;
	// Player team comes from per-player BrawlTeam (or fallback alternating) not from BrawlLobby.
	if (game) {
		var myId = getMySessionIdSafe(game);
		var teams = getDerivedTeamsMap(game);
		playerTeam = (myId && teams[myId]) ? teams[myId] : 'blue';
	}
	if (lobbySelf) lobbySelf._lastLobbyState = state;
	if (typeof state.rev === 'number') lastLobbyRev = state.rev;
	computeCounts();
	refreshTeamBotList('blue');
	refreshTeamBotList('red');
	updateLobbyDisplay();
	refreshOtherPlayersRows();
	// Start match for everyone when inGame flips true.
	if (state.inGame && !wasInGame) {
		try { console.log('[BRAWL][MP] inGame -> startMatch (broadcast)'); } catch(e) {}
		if (typeof EventBus !== 'undefined' && EventBus.instance) {
			EventBus.instance.send('brawl:startMatch', {
				blueBots: blueBotList.length,
				redBots: redBotList.length,
				blueBotNames: blueBotList.map(function (b) { return b && b.name != null ? String(b.name) : ''; }),
				redBotNames: redBotList.map(function (b) { return b && b.name != null ? String(b.name) : ''; }),
				blueCount: blueCount,
				redCount: redCount,
				playerTeam: playerTeam,
				playerName: playerDisplayName || 'Player',
				durationMinutes: durationMinutes,
				obstaclesEnabled: obstaclesEnabled
			});
		}
		if (lobbySelf && lobbySelf.root) {
			lobbySelf.root.visible = false;
			lobbySelf.root.setProperties({ pointerEvents: 'none' });
			try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
		}
	}
}

function parseLobbyStateSafe(json) {
	if (!json || typeof json !== 'string') return null;
	try {
		var o = JSON.parse(json);
		if (!o || typeof o !== 'object') return null;
		o.blueBots = Array.isArray(o.blueBots) ? o.blueBots : [];
		o.redBots = Array.isArray(o.redBots) ? o.redBots : [];
		o.playerTeams = o.playerTeams && typeof o.playerTeams === 'object' ? o.playerTeams : {};
		o.rev = typeof o.rev === 'number' ? o.rev : 0;
		o.inGame = o.inGame === true;
		return o;
	} catch (e) { return null; }
}

function nextLobbyRev() {
	return Date.now() + Math.random();
}

function broadcastLobbyState(game, state) {
	var ms = game && game.multiplayerState;
	if (!ms || !ms.setPlayerData) return;
	if (!state) return;
	state.rev = nextLobbyRev();
	lastLobbyRev = state.rev;
	lastLobbyStateJson = JSON.stringify(state);
	try { console.log('[BRAWL][MP] broadcast BrawlLobby', { rev: state.rev, inGame: state.inGame, blueBots: (state.blueBots||[]).length, redBots: (state.redBots||[]).length, playerTeams: state.playerTeams }); } catch(e) {}
	ms.setPlayerData(BRAWL_LOBBY_KEY, lastLobbyStateJson);
}

function getMySessionIdSafe(game) {
	if (typeof getMySessionId === 'function') return getMySessionId(game);
	var ms = game && game.multiplayerState;
	if (!ms) return null;
	// Preferred: the MP client knows its own sessionId even if uuid isn't ready
	try {
		if (ms.player && ms.player.sessionId) return String(ms.player.sessionId);
	} catch (e) {}
	if (!game.player) return null;
	var myUuid = game.player.uuid;
	if (!myUuid) return null;
	var players = getPlayersMapIncludingSelf(game);
	if (!players) return null;
	var out = null;
	players.forEach(function (p, key) {
		var sid = (p && p.sessionId) ? String(p.sessionId) : String(key);
		if (p && p.uuid === myUuid) out = sid;
	});
	return out;
}

function refreshOtherPlayersRows() {
	if (!blueOtherPlayersContainer || !redOtherPlayersContainer || !lobbySelf || !lobbySelf.gameManager) return;
	var game = lobbySelf.gameManager;
	var ms = game.multiplayerState;
	if (!ms || typeof ms.getPlayers !== 'function') return;
	var mySessionId = getMySessionIdSafe(game);
	var players = getPlayersMapIncludingSelf(game);
	var isHost = ms.isHost && ms.isHost(); 

	while (blueOtherPlayersContainer.children && blueOtherPlayersContainer.children.length > 0) {
		var c = blueOtherPlayersContainer.children[0];
		if (c.dispose) c.dispose();
		blueOtherPlayersContainer.remove(c);
	}
	while (redOtherPlayersContainer.children && redOtherPlayersContainer.children.length > 0) {
		var c = redOtherPlayersContainer.children[0];
		if (c.dispose) c.dispose();
		redOtherPlayersContainer.remove(c);
	}

	var playerTeamsMap = getDerivedTeamsMap(game);
	players.forEach(function (p, key) {
		var sessionId = (p && p.sessionId) ? String(p.sessionId) : String(key);
		var name = (p.data && p.data.get) ? (p.data.get('PlayerName') || p.data.get('name')) : 'Player';
		if (!name) name = 'Player';
		var team = playerTeamsMap[sessionId] || 'blue';
		var container = team === 'blue' ? blueOtherPlayersContainer : redOtherPlayersContainer;
		var row = new UIKit.Container({
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			padding: 10,
			paddingX: 14,
			backgroundColor: team === 'blue' ? 0x1a2a40 : 0x2a1a1a,
			borderRadius: 10,
			gap: 10
		});
		var left = new UIKit.Container({ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 });
		left.add(new UIKit.Text({ text: name, fontSize: 13, color: 'white', flexShrink: 1 }));
		if (sessionId === mySessionId) {
			var youTag = new UIKit.Container({
				padding: 4,
				paddingX: 8,
				borderRadius: 12,
				backgroundColor: 0x03A9F4,
				backgroundOpacity: 0.9
			});
			youTag.add(new UIKit.Text({ text: 'YOU', fontSize: 11, fontWeight: 'bold', color: 'white' }));
			left.add(youTag);
		}
		row.add(left);
		if (sessionId !== mySessionId) {
			(function(targetSessionId){
				var kickBtn = new UIKit.Container({
					padding: 4,
					paddingX: 10,
					borderRadius: 12,
					backgroundColor: 0xE53935,
					cursor: 'pointer',
					onClick: function() {
						try { console.log('[BRAWL][MP] kick click', { targetSessionId: targetSessionId, by: mySessionId }); } catch(e) {}
						var g = lobbySelf && lobbySelf.gameManager;
						var mp = g && g.multiplayerState;
						if (mp && mp.setPlayerData) mp.setPlayerData(BRAWL_KICKED_KEY, String(targetSessionId));
					}
				});
				kickBtn.add(new UIKit.Text({ text: 'KICK', fontSize: 11, fontWeight: 'bold', color: 'white' }));
				row.add(kickBtn);
			})(sessionId);
		}
		container.add(row);
	});
}

function computeCounts() {
	var teams = lobbySelf && lobbySelf.gameManager ? getDerivedTeamsMap(lobbySelf.gameManager) : null;
	var blueHumans = 0;
	var redHumans = 0;
	if (teams) {
		for (var sid in teams) {
			if (teams[sid] === 'blue') blueHumans++;
			else if (teams[sid] === 'red') redHumans++;
		}
	} else {
		blueHumans = (playerTeam === 'blue' ? 1 : 0);
		redHumans = (playerTeam === 'red' ? 1 : 0);
	}
	blueCount = blueBotList.length + blueHumans;
	redCount = redBotList.length + redHumans;
}

this.init = function init(game) {
	this.gameManager = game;
	UIKitPointerEvents.initialize(game);
	game.renderer.localClippingEnabled = true;
	game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
	// roomId is set from getInviteCode() when lobby opens.
	this.root = new UIKit.Fullscreen(game.renderer, {
		flexDirection: 'column',
		alignItems: 'stretch',
		justifyContent: 'center',
		padding: 24,
		backgroundColor: 0x0f0f23,
		backgroundOpacity: 1
	});
	game.uiCamera.add(this.root);
	UIKitPointerEvents.registerRoot(this.root);
	this.root.visible = false;
	this.root.setProperties({ pointerEvents: 'none' });
	try { UIKitPointerEvents.unregisterRoot(this.root); } catch (e) {}
};

function addBotRow(container, team, bot, self) {
	var row = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: 10,
		paddingX: 14,
		backgroundColor: 0x252535,
		borderRadius: 10,
		gap: 12
	});
	row.add(new UIKit.Text({ text: bot.name, fontSize: 13, color: 'white' }));
	var labels = new UIKit.Container({ flexDirection: 'row', gap: 8, alignItems: 'center' });
	labels.add(new UIKit.Container({
		padding: 4,
		paddingX: 8,
		borderRadius: 12,
		backgroundColor: 0xE6B800,
		backgroundOpacity: 0.95
	}).add(new UIKit.Text({ text: 'BOT', fontSize: 11, fontWeight: 'bold', color: 0x1a1a1a })));
	var kickBtn = new UIKit.Container({
		padding: 4,
		paddingX: 10,
		borderRadius: 12,
		backgroundColor: 0xE53935,
		cursor: 'pointer',
		onClick: function() {
			var game = lobbySelf && lobbySelf.gameManager;
			var ms = game && game.multiplayerState;
			if (ms && ms.setPlayerData) {
				if (typeof EventBus !== 'undefined' && EventBus.instance)
					EventBus.instance.send(EVENTS.KICK_BOT, { team: team, botId: bot.id });
			} else {
				if (team === 'blue') blueBotList = blueBotList.filter(function(b) { return b.id !== bot.id; });
				else redBotList = redBotList.filter(function(b) { return b.id !== bot.id; });
				computeCounts();
				refreshTeamBotList(team);
				updateLobbyDisplay();
			}
		}
	});
	kickBtn.add(new UIKit.Text({ text: 'KICK', fontSize: 11, fontWeight: 'bold', color: 'white' }));
	labels.add(kickBtn);
	row.add(labels);
	container.add(row);
}

function refreshTeamBotList(team) {
	var list = team === 'blue' ? blueBotList : redBotList;
	var container = team === 'blue' ? blueBotListContainer : redBotListContainer;
	if (!container) return;
	while (container.children && container.children.length > 0) {
		var c = container.children[0];
		if (c.dispose) c.dispose();
		container.remove(c);
	}
	for (var i = 0; i < list.length; i++) {
		addBotRow(container, team, list[i], lobbySelf);
	}
}

function onAddBot(msg, data) {
	var game = lobbySelf && lobbySelf.gameManager;
	var ms = game && game.multiplayerState;
	var team = data && data.team;
	if (ms && ms.setPlayerData) {
		if (!lobbySelf._lastLobbyState) lobbySelf._lastLobbyState = parseLobbyStateSafe(lastLobbyStateJson) || parseLobbyStateSafe(getLobbyStateJson(game, false)) || { blueBots: [], redBots: [], durationMinutes: durationMinutes, obstaclesEnabled: obstaclesEnabled, playerTeams: {}, inGame: false, rev: 0 };
		lobbySelf._lastLobbyState.playerTeams = normalizePlayerTeams(game, lobbySelf._lastLobbyState.playerTeams);
		if (team === 'blue' && blueBotList.length < maxPerTeam) blueBotList.push({ id: Date.now() + Math.random(), name: genBotName() });
		if (team === 'red' && redBotList.length < maxPerTeam) redBotList.push({ id: Date.now() + Math.random(), name: genBotName() });
		lobbySelf._lastLobbyState.blueBots = blueBotList.slice();
		lobbySelf._lastLobbyState.redBots = redBotList.slice();
		lobbySelf._lastLobbyState.durationMinutes = durationMinutes;
		lobbySelf._lastLobbyState.obstaclesEnabled = obstaclesEnabled;
		broadcastLobbyState(game, lobbySelf._lastLobbyState);
		applyRemoteLobbyState(game, lobbySelf._lastLobbyState);
		return;
	}
	if (team === 'blue') {
		var maxBlue = maxPerTeam - (playerTeam === 'blue' ? 1 : 0);
		if (blueBotList.length < maxBlue) {
			blueBotList.push({ id: Date.now() + Math.random(), name: genBotName() });
			refreshTeamBotList('blue');
		}
	}
	if (team === 'red') {
		var maxRed = maxPerTeam - (playerTeam === 'red' ? 1 : 0);
		if (redBotList.length < maxRed) {
			redBotList.push({ id: Date.now() + Math.random(), name: genBotName() });
			refreshTeamBotList('red');
		}
	}
	computeCounts();
	updateLobbyDisplay();
}

function requestTeamChange(team) {
	var game = lobbySelf && lobbySelf.gameManager;
	var ms = game && game.multiplayerState;
	if (!team || (team !== 'blue' && team !== 'red')) return;
	if (ms && ms.setPlayerData) {
		var mySid = getMySessionIdSafe(game);
		if (!mySid) return;
		try { console.log('[BRAWL][MP] team switch click', { team: team, mySid: mySid }); } catch(e) {}
		// Team is stored per-player so it always syncs correctly.
		ms.setPlayerData(BRAWL_TEAM_KEY, team);
		playerTeam = team;
		computeCounts();
		updateLobbyDisplay();
		refreshOtherPlayersRows();
		return;
	}
	// Single player fallback
	playerTeam = team;
	computeCounts();
	updateLobbyDisplay();
	updateJoinButtons();
}

function onKickBot(msg, data) {
	var game = lobbySelf && lobbySelf.gameManager;
	var ms = game && game.multiplayerState;
	var botId = data && data.botId;
	var team = data && data.team;
	if (ms && ms.setPlayerData) {
		if (!lobbySelf._lastLobbyState) lobbySelf._lastLobbyState = parseLobbyStateSafe(lastLobbyStateJson) || parseLobbyStateSafe(getLobbyStateJson(game, false)) || { blueBots: [], redBots: [], durationMinutes: durationMinutes, obstaclesEnabled: obstaclesEnabled, playerTeams: {}, inGame: false, rev: 0 };
		if (botId != null) {
			blueBotList = blueBotList.filter(function(b) { return b.id !== botId; });
			redBotList = redBotList.filter(function(b) { return b.id !== botId; });
		}
		lobbySelf._lastLobbyState.blueBots = blueBotList.slice();
		lobbySelf._lastLobbyState.redBots = redBotList.slice();
		lobbySelf._lastLobbyState.durationMinutes = durationMinutes;
		lobbySelf._lastLobbyState.obstaclesEnabled = obstaclesEnabled;
		lobbySelf._lastLobbyState.playerTeams = normalizePlayerTeams(game, lobbySelf._lastLobbyState.playerTeams);
		broadcastLobbyState(game, lobbySelf._lastLobbyState);
		applyRemoteLobbyState(game, lobbySelf._lastLobbyState);
		return;
	}
}

function onStartGame(msg, data) {
	computeCounts();
	if (blueCount === 0 || redCount === 0) return;
	var game = lobbySelf && lobbySelf.gameManager;
	var ms = game && game.multiplayerState;
	if (ms && ms.setPlayerData) {
		if (!lobbySelf._lastLobbyState) lobbySelf._lastLobbyState = parseLobbyStateSafe(lastLobbyStateJson) || parseLobbyStateSafe(getLobbyStateJson(game, false)) || { blueBots: [], redBots: [], durationMinutes: durationMinutes, obstaclesEnabled: obstaclesEnabled, playerTeams: {}, inGame: false, rev: 0 };
		if (lobbySelf._lastLobbyState.inGame === true) return;
		try { console.log('[BRAWL][MP] start game click', { by: getMySessionIdSafe(game) }); } catch(e) {}
		lobbySelf._lastLobbyState.inGame = true;
		lobbySelf._lastLobbyState.blueBots = blueBotList.slice();
		lobbySelf._lastLobbyState.redBots = redBotList.slice();
		lobbySelf._lastLobbyState.durationMinutes = durationMinutes;
		lobbySelf._lastLobbyState.obstaclesEnabled = obstaclesEnabled;
		lobbySelf._lastLobbyState.playerTeams = normalizePlayerTeams(game, lobbySelf._lastLobbyState.playerTeams);
		ms.setPlayerData(BRAWL_IN_GAME_KEY, '1');
		broadcastLobbyState(game, lobbySelf._lastLobbyState);
	}
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		EventBus.instance.send('brawl:startMatch', {
			blueBots: blueBotList.length,
			redBots: redBotList.length,
			blueBotNames: blueBotList.map(function (b) { return b && b.name != null ? String(b.name) : ''; }),
			redBotNames: redBotList.map(function (b) { return b && b.name != null ? String(b.name) : ''; }),
			blueCount: blueCount,
			redCount: redCount,
			playerTeam: playerTeam,
			playerName: playerDisplayName || 'Player',
			durationMinutes: durationMinutes,
			obstaclesEnabled: obstaclesEnabled
		});
	}
	if (lobbySelf && lobbySelf.root) {
		lobbySelf.root.visible = false;
		lobbySelf.root.setProperties({ pointerEvents: 'none' });
		try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
	}
}

function onLeave(msg, data) {
	var game = lobbySelf && lobbySelf.gameManager;
	var ms = game && game.multiplayerState;
	if (ms && ms.disconnect) ms.disconnect();
	if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send('brawl:leaveLobby', {});
	if (lobbySelf && lobbySelf.root) {
		lobbySelf.root.visible = false;
		lobbySelf.root.setProperties({ pointerEvents: 'none' });
		try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
	}
}

this.onStart = function onStart() {
	if (!this.root || typeof UIKit === 'undefined') return;
	lobbySelf = this;

	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		openLobbyToken = EventBus.instance.subscribe('brawl:openLobby', function(msg, data) {
			if (data) {
				var sessionUser = typeof globalThis !== 'undefined' && globalThis.sessionUser;
				if (sessionUser && (sessionUser.name || sessionUser.username)) {
					playerDisplayName = String(sessionUser.name || sessionUser.username).trim() || 'Player';
				} else if (data.name != null) {
					playerDisplayName = (String(data.name).trim() || 'Player');
				}
				if (data.durationMinutes != null) durationMinutes = data.durationMinutes;
				if (data.obstaclesEnabled !== undefined) obstaclesEnabled = data.obstaclesEnabled !== false;
			}
			blueBotList = [];
			redBotList = [];
			playerTeam = 'blue';
			var game = lobbySelf && lobbySelf.gameManager;
			var ms = game && game.multiplayerState;
			if (ms && typeof ms.getInviteCode === 'function') {
				var code = ms.getInviteCode();
				roomId = (code && String(code).trim()) || '';
			} else {
				roomId = '';
			}
			if (roomCodeTextEl) roomCodeTextEl.setProperties({ text: roomId || '—' });
			// Refresh room code in case getInviteCode() becomes available shortly after connect
			if (ms && typeof ms.getInviteCode === 'function') {
				setTimeout(function() {
					if (!lobbySelf || !lobbySelf.root || !lobbySelf.root.visible) return;
					var code = ms.getInviteCode();
					if (code && String(code).trim()) {
						roomId = String(code).trim();
						if (roomCodeTextEl) roomCodeTextEl.setProperties({ text: roomId });
					}
				}, 400);
			}
			if (ms && ms.setPlayerData) {
				ms.setPlayerData('PlayerName', playerDisplayName || 'Player');
				// Hostless sync: adopt latest lobby state from any player (rev-based),
				// otherwise create a fresh lobby state and broadcast it.
				var bestState = null;
				var bestRev = 0;
				if (ms.getPlayers) {
					try {
						var players = getPlayersMapIncludingSelf(game) || ms.getPlayers();
						if (players && players.forEach) {
							players.forEach(function(p) {
								var raw = p && p.data && p.data.get ? p.data.get(BRAWL_LOBBY_KEY) : null;
								var st = parseLobbyStateSafe(raw);
								if (st && typeof st.rev === 'number' && st.rev >= bestRev) {
									bestState = st;
									bestRev = st.rev;
									lastLobbyStateJson = raw || '';
									lastLobbyRev = bestRev;
								}
							});
						}
					} catch (e) {}
				}
				try { console.log('[BRAWL][MP] openLobby', { mySessionId: getMySessionIdSafe(game), playersCount: players && players.size ? players.size : 'n/a', bestRev: bestRev, hasBestState: !!bestState }); } catch(e) {}
				// Ensure ownteam data exists early (even if UUID isn't ready yet).
				try {
					var mySid = getMySessionIdSafe(game);
					if (mySid && ms.player && ms.player.data && ms.player.data.get && !ms.player.data.get(BRAWL_TEAM_KEY)) {
						var fallbackTeams = buildPlayerTeamsFromPlayers(game);
						var t = fallbackTeams[mySid] || 'blue';
						ms.setPlayerData(BRAWL_TEAM_KEY, t);
					}
				} catch (e) {}

				if (bestState) {
					lobbySelf._lastLobbyState = bestState;
					applyRemoteLobbyState(game, bestState);
				} else {
					if (typeof buildInitialLobbyState === 'function') {
						lobbySelf._lastLobbyState = buildInitialLobbyState(game, durationMinutes, obstaclesEnabled, playerDisplayName);
					} else {
						lobbySelf._lastLobbyState = {
							blueBots: [],
							redBots: [],
							durationMinutes: durationMinutes,
							obstaclesEnabled: obstaclesEnabled,
							playerTeams: buildPlayerTeamsFromPlayers(game),
							inGame: false
						};
					}
					lobbySelf._lastLobbyState.playerTeams = normalizePlayerTeams(game, lobbySelf._lastLobbyState.playerTeams);
					lobbySelf._lastLobbyState.inGame = false;
					lobbySelf._lastLobbyState.rev = nextLobbyRev();
					lastLobbyRev = lobbySelf._lastLobbyState.rev;
					lastLobbyStateJson = JSON.stringify(lobbySelf._lastLobbyState);
					// reset in-game flag only when bootstrapping a brand new lobby state
					ms.setPlayerData(BRAWL_IN_GAME_KEY, '0');
					ms.setPlayerData(BRAWL_LOBBY_KEY, lastLobbyStateJson);
				}
			}
			computeCounts();
			refreshTeamBotList('blue');
			refreshTeamBotList('red');
			updateLobbyDisplay();
			refreshOtherPlayersRows();
			if (ms && typeof ms.addOnPlayerDataChangedListener === 'function') {
				if (mpPlayerDataToken) try { ms.removeOnPlayerDataChangedListener(mpPlayerDataToken); } catch (e) {}
				mpPlayerDataToken = ms.addOnPlayerDataChangedListener(function(player, key) {
					if (!lobbySelf || !lobbySelf.gameManager) return;
					var g = lobbySelf.gameManager;
					var mp = g.multiplayerState;
					if (key === BRAWL_KICKED_KEY) {
						var val = player.data && player.data.get ? player.data.get(key) : null;
						var myId = getMySessionIdSafe(g);
						try { console.log('[BRAWL][MP] recv kick key', { fromPlayer: player && player.sessionId, val: val, myId: myId }); } catch(e) {}
						if (val && myId && String(val) === String(myId)) {
							if (typeof globalThis !== 'undefined') globalThis.brawlWasKicked = true;
							if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send('brawl:leaveLobby', {});
							if (mp && mp.disconnect) mp.disconnect();
							if (lobbySelf.root) { lobbySelf.root.visible = false; lobbySelf.root.setProperties({ pointerEvents: 'none' }); try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {} }
							return;
						}
						refreshOtherPlayersRows();
						return;
					}
					if (key === 'PlayerName') {
						refreshOtherPlayersRows();
						return;
					}
					if (key === BRAWL_TEAM_KEY) {
						try {
							var val = player && player.data && player.data.get ? player.data.get(BRAWL_TEAM_KEY) : null;
							console.log('[BRAWL][MP] recv team change', { from: player && player.sessionId, team: val });
						} catch (e) {}
						// Update own team if it was own player, otherwise just refresh lists/counts
						var mySid = getMySessionIdSafe(g);
						if (mySid && player && player.sessionId && String(player.sessionId) === String(mySid)) {
							var v = player.data && player.data.get ? player.data.get(BRAWL_TEAM_KEY) : null;
							if (v === 'blue' || v === 'red') playerTeam = v;
						}
						computeCounts();
						updateLobbyDisplay();
						refreshOtherPlayersRows();
						return;
					}
					if (key === BRAWL_LOBBY_KEY) {
						var raw = player.data && player.data.get ? player.data.get(key) : null;
						var state = parseLobbyStateSafe(raw);
						if (state) applyRemoteLobbyState(g, state);
						return;
					}
				});
			}
			if (ms && typeof ms.addOnPlayerAddedListener === 'function') {
				if (mpPlayerAddedToken) try { ms.removeOnPlayerAddedListener(mpPlayerAddedToken); } catch (e) {}
				mpPlayerAddedToken = ms.addOnPlayerAddedListener(function() {
					if (!lobbySelf || !lobbySelf.gameManager) return;
					var g = lobbySelf.gameManager;
					var mp = g.multiplayerState;
					if (!mp || !mp.setPlayerData) {
						refreshOtherPlayersRows();
						return;
					}
					// Bots are free space --->can be replaced by player
					var beforeBlueBots = blueBotList.length;
					var beforeRedBots = redBotList.length;
					removeExcessBotsForNewHuman(g);
					if (!lobbySelf._lastLobbyState) lobbySelf._lastLobbyState = parseLobbyStateSafe(lastLobbyStateJson) || parseLobbyStateSafe(getLobbyStateJson(g, false)) || { blueBots: [], redBots: [], durationMinutes: durationMinutes, obstaclesEnabled: obstaclesEnabled, playerTeams: {}, inGame: false, rev: 0 };
					lobbySelf._lastLobbyState.playerTeams = normalizePlayerTeams(g, lobbySelf._lastLobbyState.playerTeams);
					lobbySelf._lastLobbyState.blueBots = blueBotList.slice();
					lobbySelf._lastLobbyState.redBots = redBotList.slice();
					lobbySelf._lastLobbyState.durationMinutes = durationMinutes;
					lobbySelf._lastLobbyState.obstaclesEnabled = obstaclesEnabled;
					// Only broadcast if bot trimming actually happened (avoid unnecessary spam)
					if (blueBotList.length !== beforeBlueBots || redBotList.length !== beforeRedBots) {
						broadcastLobbyState(g, lobbySelf._lastLobbyState);
					}
					computeCounts();
					refreshTeamBotList('blue');
					refreshTeamBotList('red');
					updateLobbyDisplay();
					refreshOtherPlayersRows();
				});
			}
			if (ms && typeof ms.addOnPlayerRemovedListener === 'function') {
				if (mpPlayerRemovedToken) try { ms.removeOnPlayerRemovedListener(mpPlayerRemovedToken); } catch (e) {}
				mpPlayerRemovedToken = ms.addOnPlayerRemovedListener(function() {
					if (!lobbySelf || !lobbySelf.gameManager) return;
					computeCounts();
					refreshTeamBotList('blue');
					refreshTeamBotList('red');
					updateLobbyDisplay();
					refreshOtherPlayersRows();
				});
			}
			if (lobbySelf && lobbySelf.root) {
				try { UIKitPointerEvents.registerRoot(lobbySelf.root); } catch (e) {}
				lobbySelf.root.visible = true;
				lobbySelf.root.setProperties({ pointerEvents: 'auto' });
			}
			if (ms && ms.getPlayers) {
				setTimeout(function() {
					if (!lobbySelf || !lobbySelf.root || !lobbySelf.root.visible) return;
					var players = ms.getPlayers();
					if (!players) return;
					var inGame = false;
					players.forEach(function(p) {
						if (p.data && p.data.get && p.data.get(BRAWL_IN_GAME_KEY) === '1') inGame = true;
					});
					if (inGame) {
						if (typeof globalThis !== 'undefined') globalThis.brawlJoinInGameError = true;
						if (ms.disconnect) ms.disconnect();
						if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send('brawl:leaveLobby', {});
				if (lobbySelf.root) { lobbySelf.root.visible = false; lobbySelf.root.setProperties({ pointerEvents: 'none' }); try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {} }
					}
				}, 600);
			}
		});
		lobbyEventTokens.push(EventBus.instance.subscribe('brawl:leaveLobby', function() {
			if (lobbySelf && lobbySelf.root) {
				lobbySelf.root.visible = false;
				lobbySelf.root.setProperties({ pointerEvents: 'none' });
			try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
			}
		}));
		lobbyEventTokens.push(EventBus.instance.subscribe(EVENTS.ADD_BOT, onAddBot));
		lobbyEventTokens.push(EventBus.instance.subscribe(EVENTS.KICK_BOT, onKickBot));
		lobbyEventTokens.push(EventBus.instance.subscribe(EVENTS.START_GAME, onStartGame));
		lobbyEventTokens.push(EventBus.instance.subscribe(EVENTS.LEAVE, onLeave));
	}
	computeCounts();

	var wrapper = new UIKit.Container({
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'stretch',
		width: '100%',
		flex: 1
	});
	var inner = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'stretch',
		width: 900,
		paddingTop: 28,
		paddingBottom: 28,
		paddingLeft: 20,
		paddingRight: 20,
		backgroundColor: 0x16162e,
		backgroundOpacity: 0.95,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: 0x2a2a4a,
		gap: 24
	});
	wrapper.add(inner);

	var header = new UIKit.Container({
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		width: '100%',
		paddingBottom: 8
	});
	header.add(new UIKit.Text({ text: 'Game Lobby', fontSize: 22, fontWeight: 'bold', color: 'white' }));
	var headerRight = new UIKit.Container({ flexDirection: 'row', alignItems: 'center', gap: 20 });
	var roomCapsule = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		padding: 8,
		paddingX: 14,
		backgroundColor: 0x1e1e3a,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: 0x3a3a5a
	});
	roomCodeTextEl = new UIKit.Text({ text: roomId || '—', fontSize: 12, color: 0xAAAAAA });
	roomCapsule.add(roomCodeTextEl);
	var copyBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		padding: 6,
		paddingX: 10,
		backgroundColor: 0x2a2a4a,
		borderRadius: 8,
		cursor: 'pointer',
		onClick: function() {
			if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText)
				navigator.clipboard.writeText(roomId);
		}
	});
	copyBtn.add(new UIKit.Text({ text: 'COPY INVITE CODE', fontSize: 11, fontWeight: 'bold', color: 'white' }));
	roomCapsule.add(copyBtn);
	headerRight.add(roomCapsule);
	header.add(headerRight);
	inner.add(header);

	var teamsRow = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'stretch',
		gap: 20,
		width: '100%',
		flex: 1,
		minHeight: 380
	});

	bluePanel = new UIKit.Container({
		flex: 1,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		flexDirection: 'column',
		alignItems: 'stretch',
		padding: 24,
		minWidth: 0,
		backgroundColor: 0x0d1a2d,
		backgroundOpacity: 0.95,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: 0x1565c0,
		gap: 14
	});
	blueCountEl = new UIKit.Text({ text: 'BLUE TEAM (1/5)', fontSize: 16, fontWeight: 'bold', color: 0x42a5f5 });
	bluePanel.add(blueCountEl);
	playerRowBlueEl = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: 12,
		paddingX: 14,
		backgroundColor: 0x1a2a40,
		borderRadius: 10,
		gap: 10
	});
	playerNameBlueEl = new UIKit.Text({ text: playerDisplayName, fontSize: 13, color: 'white', flexShrink: 1 });
	playerRowBlueEl.add(playerNameBlueEl);
	hostCapsuleBlueRef = new UIKit.Container({
		padding: 4,
		paddingX: 8,
		borderRadius: 12,
		backgroundColor: 0xE91E8C,
		backgroundOpacity: 0.9
	});
	hostCapsuleBlueRef.add(new UIKit.Text({ text: 'HOST', fontSize: 11, fontWeight: 'bold', color: 'white' }));
	var youCapsule = new UIKit.Container({
		padding: 4,
		paddingX: 8,
		borderRadius: 12,
		backgroundColor: 0x03A9F4,
		backgroundOpacity: 0.9
	});
	youCapsule.add(new UIKit.Text({ text: 'YOU', fontSize: 11, fontWeight: 'bold', color: 'white' }));
	blueCapsulesContainer = new UIKit.Container({ flexDirection: 'row', gap: 6, flexShrink: 0 });
	blueCapsulesContainer.add(hostCapsuleBlueRef);
	blueCapsulesContainer.add(youCapsule);
	playerRowBlueEl.add(blueCapsulesContainer);
	bluePanel.add(playerRowBlueEl);
	blueOtherPlayersContainer = new UIKit.Container({ flexDirection: 'column', gap: 6 });
	bluePanel.add(blueOtherPlayersContainer);
	blueBotListContainer = new UIKit.Container({ flexDirection: 'column', gap: 6, flex: 1, minHeight: 0 });
	bluePanel.add(blueBotListContainer);
	addBotBlueEl = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 10,
		padding: 14,
		paddingX: 16,
		width: '100%',
		backgroundColor: 0x2d2d3a,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: 0x505068,
		cursor: 'pointer',
		onClick: function() {
			if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send(EVENTS.ADD_BOT, { team: 'blue' });
		}
	});
	addBotBlueEl.add(new UIKit.Text({ text: '+', fontSize: 18, fontWeight: 'bold', color: 'white' }));
	addBotBlueEl.add(new UIKit.Text({ text: 'ADD BOT', fontSize: 13, color: 'white' }));
	bluePanel.add(addBotBlueEl);
	joinBlueBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		padding: 14,
		backgroundColor: 0x1565c0,
		backgroundOpacity: 0.95,
		borderRadius: 12,
		cursor: 'pointer',
		onClick: function() {
			requestTeamChange('blue');
		}
	});
	joinBlueBtn.add(new UIKit.Text({ text: 'JOIN BLUE', fontSize: 14, fontWeight: 'bold', color: 'white' }));
	bluePanel.add(joinBlueBtn);
	teamsRow.add(bluePanel);

	redPanel = new UIKit.Container({
		flex: 1,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		flexDirection: 'column',
		alignItems: 'stretch',
		padding: 24,
		minWidth: 0,
		backgroundColor: 0x1d0d0d,
		backgroundOpacity: 0.95,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: 0xc62828,
		gap: 14
	});
	redCountEl = new UIKit.Text({ text: 'RED TEAM (0/5)', fontSize: 16, fontWeight: 'bold', color: 0xf44336 });
	redPanel.add(redCountEl);
	playerRowRedEl = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: 12,
		paddingX: 14,
		backgroundColor: 0x2a1a1a,
		borderRadius: 10,
		gap: 10
	});
	playerNameRedEl = new UIKit.Text({ text: 'Empty Team', fontSize: 13, color: 0xB0B0B0, flexShrink: 1 });
	playerRowRedEl.add(playerNameRedEl);
	hostCapsuleRedRef = new UIKit.Container({
		padding: 4,
		paddingX: 8,
		borderRadius: 12,
		backgroundColor: 0xE91E8C,
		backgroundOpacity: 0.9
	});
	hostCapsuleRedRef.add(new UIKit.Text({ text: 'HOST', fontSize: 11, fontWeight: 'bold', color: 'white' }));
	var youCapsuleRed = new UIKit.Container({
		padding: 4,
		paddingX: 8,
		borderRadius: 12,
		backgroundColor: 0x03A9F4,
		backgroundOpacity: 0.9
	});
	youCapsuleRed.add(new UIKit.Text({ text: 'YOU', fontSize: 11, fontWeight: 'bold', color: 'white' }));
	redCapsulesContainer = new UIKit.Container({ flexDirection: 'row', gap: 6, flexShrink: 0 });
	redCapsulesContainer.add(hostCapsuleRedRef);
	redCapsulesContainer.add(youCapsuleRed);
	playerRowRedEl.add(redCapsulesContainer);
	redPanel.add(playerRowRedEl);
	redOtherPlayersContainer = new UIKit.Container({ flexDirection: 'column', gap: 6 });
	redPanel.add(redOtherPlayersContainer);
	redBotListContainer = new UIKit.Container({ flexDirection: 'column', gap: 6, flex: 1, minHeight: 0 });
	redPanel.add(redBotListContainer);
	addBotRedEl = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 10,
		padding: 14,
		paddingX: 16,
		width: '100%',
		backgroundColor: 0x2d2d3a,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: 0x505068,
		cursor: 'pointer',
		onClick: function() {
			if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send(EVENTS.ADD_BOT, { team: 'red' });
		}
	});
	addBotRedEl.add(new UIKit.Text({ text: '+', fontSize: 18, fontWeight: 'bold', color: 'white' }));
	addBotRedEl.add(new UIKit.Text({ text: 'ADD BOT', fontSize: 13, color: 'white' }));
	redPanel.add(addBotRedEl);
	joinRedBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		padding: 14,
		backgroundColor: 0xc62828,
		backgroundOpacity: 0.95,
		borderRadius: 12,
		cursor: 'pointer',
		onClick: function() {
			requestTeamChange('red');
		}
	});
	joinRedBtn.add(new UIKit.Text({ text: 'JOIN RED', fontSize: 14, fontWeight: 'bold', color: 'white' }));
	redPanel.add(joinRedBtn);
	teamsRow.add(redPanel);
	inner.add(teamsRow);

	var settingsRow = new UIKit.Container({
		flexDirection: 'column',
		gap: 12,
		padding: 20,
		backgroundColor: 0x1a1a2e,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: 0x2a2a4a
	});
	durationEl = new UIKit.Text({ text: 'DURATION ' + durationMinutes + ' min', fontSize: 13, color: 'white' });
	settingsRow.add(durationEl);
	playersEl = new UIKit.Text({ text: 'CLASSIC  ' + (blueCount + redCount) + '/10 PLAYERS', fontSize: 13, color: 0xAAAAAA });
	settingsRow.add(playersEl);
	// Obstacle/boostpad toggle removed from UI temporarily
	inner.add(settingsRow);

	var bottomRow = new UIKit.Container({
		flexDirection: 'row',
		justifyContent: 'space-between',
		width: '100%',
		alignItems: 'center',
		paddingTop: 8
	});
	var leaveBtn = new UIKit.Container({
		padding: 16,
		paddingX: 28,
		backgroundColor: 0x2a2a3a,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: 0x444455,
		cursor: 'pointer',
		onClick: function() {
			if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send(EVENTS.LEAVE, {});
		}
	});
	leaveBtn.add(new UIKit.Text({ text: 'LEAVE', fontSize: 14, color: 'white' }));
	startGameBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		padding: 18,
		paddingX: 36,
		backgroundColor: 0x7c4dff,
		backgroundOpacity: 1,
		borderRadius: 16,
		borderWidth: 0,
		cursor: 'pointer',
		onClick: function() {
			computeCounts();
			if (blueCount === 0 || redCount === 0) return;
			if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send(EVENTS.START_GAME, {});
		}
	});
	startGameBtn.add(new UIKit.Text({ text: 'START GAME', fontSize: 14, fontWeight: 'bold', color: 'white' }));
	bottomRow.add(leaveBtn);
	bottomRow.add(startGameBtn);
	inner.add(bottomRow);

	this.root.add(wrapper);
	refreshTeamBotList('blue');
	refreshTeamBotList('red');
	updateJoinButtons();
	updateLobbyDisplay();
};

function updateJoinButtons() {
	var blueFull = blueCount >= maxPerTeam;
	var redFull = redCount >= maxPerTeam;
	if (joinBlueBtn && joinBlueBtn.children && joinBlueBtn.children[0]) {
		var blueDisabled = blueFull && playerTeam !== 'blue';
		joinBlueBtn.children[0].setProperties({ text: blueDisabled ? 'TEAM FULL' : 'JOIN BLUE' });
		joinBlueBtn.setProperties({
			backgroundColor: blueDisabled ? 0x2a2a3a : (playerTeam === 'blue' ? 0x1565c0 : 0x1a3a5a),
			backgroundOpacity: 0.95,
			cursor: blueDisabled ? 'default' : 'pointer'
		});
	}
	if (joinRedBtn && joinRedBtn.children && joinRedBtn.children[0]) {
		var redDisabled = redFull && playerTeam !== 'red';
		joinRedBtn.children[0].setProperties({ text: redDisabled ? 'TEAM FULL' : 'JOIN RED' });
		joinRedBtn.setProperties({
			backgroundColor: redDisabled ? 0x2a2a3a : (playerTeam === 'red' ? 0xc62828 : 0x4a1a1a),
			backgroundOpacity: 0.95,
			cursor: redDisabled ? 'default' : 'pointer'
		});
	}
}

function updateLobbyDisplay() {
	computeCounts();
	var game = lobbySelf && lobbySelf.gameManager;
	var inGame = !!(lobbySelf && lobbySelf._lastLobbyState && lobbySelf._lastLobbyState.inGame);
	if (blueCountEl) blueCountEl.setProperties({ text: 'BLUE TEAM (' + blueCount + '/' + maxPerTeam + ')' });
	if (redCountEl) redCountEl.setProperties({ text: 'RED TEAM (' + redCount + '/' + maxPerTeam + ')' });
	// rRender players via the team list containers (blueOtherPlayersContainer/redOtherPlayersContainer).
	// Hide the old single-player rows to avoid confusion.
	if (playerRowBlueEl) playerRowBlueEl.setProperties({ visibility: 'hidden', height: 0, minHeight: 0, padding: 0, paddingX: 0, overflow: 'hidden' });
	if (playerRowRedEl) playerRowRedEl.setProperties({ visibility: 'hidden', height: 0, minHeight: 0, padding: 0, paddingX: 0, overflow: 'hidden' });
	if (hostCapsuleBlueRef) hostCapsuleBlueRef.setProperties({ visibility: 'hidden' });
	if (hostCapsuleRedRef) hostCapsuleRedRef.setProperties({ visibility: 'hidden' });
	// Add bot: always in panel just above Join. Collapse space when team is full.
	if (addBotBlueEl) {
		if (blueCount >= maxPerTeam) {
			addBotBlueEl.setProperties({ visibility: 'hidden', height: 0, minHeight: 0, padding: 0, paddingX: 0, overflow: 'hidden' });
		} else {
			addBotBlueEl.setProperties({ visibility: 'visible', height: 'auto', minHeight: 0, padding: 14, paddingX: 16 });
		}
	}
	if (addBotRedEl) {
		if (redCount >= maxPerTeam) {
			addBotRedEl.setProperties({ visibility: 'hidden', height: 0, minHeight: 0, padding: 0, paddingX: 0, overflow: 'hidden' });
		} else {
			addBotRedEl.setProperties({ visibility: 'visible', height: 'auto', minHeight: 0, padding: 14, paddingX: 16 });
		}
	}
	if (durationEl) durationEl.setProperties({ text: 'DURATION ' + durationMinutes + ' min' });
	if (playersEl) playersEl.setProperties({ text: 'CLASSIC  ' + (blueCount + redCount) + '/10 PLAYERS' });
	// obstaclesCheckEl removed
	var startReady = blueCount > 0 && redCount > 0;
	var canStart = startReady && !inGame;
	if (startGameBtn && startGameBtn.children && startGameBtn.children[0]) {
		startGameBtn.setProperties({
			visibility: 'visible',
			height: 'auto',
			padding: 18,
			paddingX: 36,
			cursor: canStart ? 'pointer' : 'default',
			backgroundColor: startReady ? 0x7c4dff : 0x3a3a4a,
			backgroundOpacity: canStart ? 1 : 0.7,
			pointerEvents: canStart ? 'auto' : 'none'
		});
	}
	updateJoinButtons();
}

this.update = function update(deltaTime) {
	UIKitPointerEvents.update(deltaTime);
};

this.dispose = function dispose() {
	var game = lobbySelf && lobbySelf.gameManager;
	var ms = game && game.multiplayerState;
	if (ms) {
		if (mpPlayerDataToken && ms.removeOnPlayerDataChangedListener) try { ms.removeOnPlayerDataChangedListener(mpPlayerDataToken); } catch (e) {}
		if (mpPlayerAddedToken && ms.removeOnPlayerAddedListener) try { ms.removeOnPlayerAddedListener(mpPlayerAddedToken); } catch (e) {}
		if (mpPlayerRemovedToken && ms.removeOnPlayerRemovedListener) try { ms.removeOnPlayerRemovedListener(mpPlayerRemovedToken); } catch (e) {}
		mpPlayerDataToken = null;
		mpPlayerAddedToken = null;
		mpPlayerRemovedToken = null;
	}
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (openLobbyToken != null) { EventBus.instance.unsubscribe(openLobbyToken); openLobbyToken = null; }
		lobbyEventTokens.forEach(function(t) { EventBus.instance.unsubscribe(t); });
		lobbyEventTokens = [];
	}
	lobbySelf = null;
	if (this.root) {
		UIKitPointerEvents.unregisterRoot(this.root);
		if (this.root.parent) this.root.parent.remove(this.root);
		this.root.dispose();
		this.root = null;
	}
	UIKitPointerEvents.deinitialize();
};
