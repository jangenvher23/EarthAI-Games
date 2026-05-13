/*
Match Manager

Owns match state: Waiting, Countdown, Active, GoalPause, EndGame.
Handles: timer, score (blue/red), kickoff positions, reset after goal, countdown.
Emit events so HUD and arena can react.

attributes = {
	matchDurationSeconds: number,  // e.g. 300 for 5 min (default: 300)
	goalPauseSeconds: number,     // 2-3 sec celebration (default: 2.5)
	countdownSeconds: number      // 3, 2, 1 go (default: 3)
}
*/

const STATES = {
	WAITING: 'waiting',
	COUNTDOWN: 'countdown',
	ACTIVE: 'active',
	GOAL_PAUSE: 'goalPause',
	END_GAME: 'endGame'
};

const EVENTS = {
	STATE_CHANGED: 'brawl:matchStateChanged',
	SCORE_CHANGED: 'brawl:scoreChanged',
	TIMER_TICK: 'brawl:timerTick',
	GOAL: 'brawl:goal',
	KICKOFF: 'brawl:kickoff',
	RESET_AFTER_GOAL: 'brawl:resetAfterGoal'
};

const defaults = {
	matchDurationSeconds: 300,
	goalPauseSeconds: 2.5,
	countdownSeconds: 3
};

let gameManager;
let state = STATES.WAITING;
let scoreBlue = 0;
let scoreRed = 0;
let matchTimeRemaining = 0;
let countdownRemaining = 0;
let goalPauseRemaining = 0;
let startMatchToken = null;
let resetAfterGoalToken = null;
let matchEndTime = 0;
let playerTeam = 'blue';
let goalsForPlayerTeam = 0;
let progressSavedForMatch = false;
let mpMatchToken = null;
let mpHostChangedToken = null;
let lastMpRev = 0;
let lastSyncedState = null;
let lastSyncedScoreBlue = 0;
let lastSyncedScoreRed = 0;
let kickoffAt = 0;
let matchDurationSeconds = 0;
let hostTimeOffsetSeconds = 0;
let pauseEndsAtHost = 0;
let _lastTimerTickEmitAt = 0;

var MP_KEYS = (typeof BRAWL_MP_KEYS !== 'undefined') ? BRAWL_MP_KEYS : null;
var MP_MATCH_SYNC_KEY = (MP_KEYS && MP_KEYS.MATCH_SYNC) ? MP_KEYS.MATCH_SYNC : 'BrawlMatchSync';

function getTimeSeconds() {
	if (gameManager && typeof gameManager.getTotalTime === 'function') return gameManager.getTotalTime();
	return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
}

function getMs() {
	return gameManager ? gameManager.multiplayerState : null;
}

function isHostOrSinglePlayer() {
	var ms = getMs();
	if (!ms || typeof ms.isHost !== 'function') return true;
	try { return ms.isHost(); } catch (e) { return false; }
}

function safeJsonParse(str) {
	if (!str || typeof str !== 'string') return null;
	try { return JSON.parse(str); } catch (e) { return null; }
}

function nextRev() {
	return Date.now() + Math.random();
}

function buildMatchSyncPayload() {
	return {
		rev: nextRev(),
		state: state,
		scoreBlue: scoreBlue,
		scoreRed: scoreRed,
		matchTimeRemaining: matchTimeRemaining,
		countdownRemaining: countdownRemaining,
		goalPauseRemaining: goalPauseRemaining,
		kickoffAt: kickoffAt,
		matchDurationSeconds: matchDurationSeconds,
		hostNow: getTimeSeconds(),
		pauseEndsAtHost: pauseEndsAtHost
	};
}

function broadcastMatchSync() {
	var ms = getMs();
	if (!ms || typeof ms.setPlayerData !== 'function') return;
	if (!isHostOrSinglePlayer()) return;
	try { ms.setPlayerData(MP_MATCH_SYNC_KEY, JSON.stringify(buildMatchSyncPayload())); } catch (e) {}
}

function applyRemoteMatchSync(sync) {
	if (!sync) return;
	if (typeof sync.rev === 'number' && sync.rev <= lastMpRev) return;
	if (typeof sync.rev === 'number') lastMpRev = sync.rev;

	var prevState = state;
	var prevBlue = scoreBlue;
	var prevRed = scoreRed;

	if (sync.state) state = sync.state;
	if (typeof sync.scoreBlue === 'number') scoreBlue = sync.scoreBlue;
	if (typeof sync.scoreRed === 'number') scoreRed = sync.scoreRed;
	if (typeof sync.matchTimeRemaining === 'number') matchTimeRemaining = sync.matchTimeRemaining;
	if (typeof sync.countdownRemaining === 'number') countdownRemaining = sync.countdownRemaining;
	if (typeof sync.goalPauseRemaining === 'number') goalPauseRemaining = sync.goalPauseRemaining;
	if (typeof sync.kickoffAt === 'number') kickoffAt = sync.kickoffAt;
	if (typeof sync.matchDurationSeconds === 'number') matchDurationSeconds = sync.matchDurationSeconds;
	if (typeof sync.pauseEndsAtHost === 'number') pauseEndsAtHost = sync.pauseEndsAtHost;

	// Compute offset between host clock and local clock so we can evaluate host timestamps locally.
	if (typeof sync.hostNow === 'number') {
		hostTimeOffsetSeconds = sync.hostNow - getTimeSeconds();
	}

	if (kickoffAt > 0 && matchDurationSeconds > 0) {
		matchEndTime = kickoffAt + matchDurationSeconds;
	}

	// Emit local events so HUD / controllers behave identically on non-host.
	if (prevState !== state) sendEvent(EVENTS.STATE_CHANGED, { state: state });
	if (prevBlue !== scoreBlue || prevRed !== scoreRed) sendEvent(EVENTS.SCORE_CHANGED, { blue: scoreBlue, red: scoreRed });
	// Timer ticks are computed locally; avoid spamming UI work here.

	// Detect a goal by score change and emit the same goal event that host would.
	if ((scoreBlue !== prevBlue) || (scoreRed !== prevRed)) {
		var team = null;
		if (scoreBlue > prevBlue) team = 'blue';
		if (scoreRed > prevRed) team = 'red';
		if (team) sendEvent(EVENTS.GOAL, { team: team, scoreBlue: scoreBlue, scoreRed: scoreRed });
	}

	// Mirror the host's derived events.
	if (prevState === STATES.COUNTDOWN && state === STATES.ACTIVE) {
		sendEvent(EVENTS.KICKOFF, {});
	}
	if (prevState === STATES.GOAL_PAUSE && state === STATES.ACTIVE) {
		sendEvent(EVENTS.RESET_AFTER_GOAL, {});
	}
}

function doStartMatch(data) {
	scoreBlue = 0;
	scoreRed = 0;
	playerTeam = (data && (data.playerTeam === 'red' || data.playerTeam === 'blue')) ? data.playerTeam : 'blue';
	goalsForPlayerTeam = 0;
	progressSavedForMatch = false;
	countdownRemaining = this.attributes.countdownSeconds ?? defaults.countdownSeconds;
	var durationMin = data && data.durationMinutes != null ? data.durationMinutes : (this.attributes.matchDurationSeconds ?? defaults.matchDurationSeconds) / 60;
	matchDurationSeconds = durationMin * 60;
	matchTimeRemaining = matchDurationSeconds;
	setState(STATES.COUNTDOWN);
	broadcastTimer(matchTimeRemaining);
	broadcastMatchSync();
}

function getSendWs() {
	if (gameManager && gameManager.player && gameManager.player.userData && gameManager.player.userData.sendWsMessage)
		return gameManager.player.userData.sendWsMessage;
	if (typeof globalThis !== 'undefined' && globalThis.sendWsMessage) return globalThis.sendWsMessage;
	return null;
}

function sendWs(action, payload, callback) {
	var send = getSendWs();
	if (!send) {
		if (callback) callback({ success: false, message: 'sendWsMessage not available' });
		return;
	}
	send(action, payload || {}, callback || function() {});
}

function getSessionUser() {
	return (typeof globalThis !== 'undefined' && globalThis.sessionUser) ? globalThis.sessionUser : null;
}

function saveMatchProgressIfLoggedIn() {
	if (progressSavedForMatch) return;
	progressSavedForMatch = true;

	var user = getSessionUser();
	if (!user || !user._id) return;

	var didWin = false;
	if (scoreBlue !== scoreRed) {
		var winnerTeam = scoreBlue > scoreRed ? 'blue' : 'red';
		didWin = (winnerTeam === playerTeam);
	}

	var winDelta = didWin ? 1 : 0;
	var matchGoals = goalsForPlayerTeam || 0;
	var username = String(user.name || user.username || 'Player').trim() || 'Player';

	sendWs('api:gameProgress:get', {}, function(resp) {
		var existing = resp && resp.success && resp.data ? resp.data : null;
		var meta = (existing && existing.metadata) ? existing.metadata : {};
		var prevWins = (meta.wins != null) ? parseInt(meta.wins, 10) : 0;
		var prevMatches = (meta.matches != null) ? parseInt(meta.matches, 10) : 0;
		var prevGoals = (meta.goals != null) ? parseInt(meta.goals, 10) : 0;
		if (isNaN(prevWins)) prevWins = 0;
		if (isNaN(prevMatches)) prevMatches = 0;
		if (isNaN(prevGoals)) prevGoals = 0;

		var newWins = prevWins + winDelta;
		var newMatches = prevMatches + 1;
		var newGoals = prevGoals + matchGoals;

		sendWs('api:gameProgress:update', {
			ranking: newWins, // leaderboard uses ranking sort; treat ranking as wins
			metadata: {
				username: username,
				wins: newWins,
				matches: newMatches,
				goals: newGoals
			}
		});
	});
}

this.init = function(game) {
	gameManager = game;
	matchDurationSeconds = this.attributes.matchDurationSeconds ?? defaults.matchDurationSeconds;
	matchTimeRemaining = matchDurationSeconds;
	kickoffAt = 0;
	hostTimeOffsetSeconds = 0;
	pauseEndsAtHost = 0;
	_lastTimerTickEmitAt = 0;
	broadcastState();
	broadcastScore();
	var self = this;

	// Multiplayer: non-host clients mirror host match state via playerData.
	var ms = getMs();
	if (ms && typeof ms.addOnPlayerDataChangedListener === 'function') {
		try {
			mpMatchToken = ms.addOnPlayerDataChangedListener(function(player, key) {
				if (key !== MP_MATCH_SYNC_KEY) return;
				if (isHostOrSinglePlayer()) return;
				var raw = player && player.data && player.data.get ? player.data.get(key) : null;
				var sync = safeJsonParse(raw);
				if (sync) applyRemoteMatchSync(sync);
			});
		} catch (e) {}
	}

	if (ms && typeof ms.addOnHostChangedListener === 'function') {
		try {
			mpHostChangedToken = ms.addOnHostChangedListener(function() {
				if (!isHostOrSinglePlayer()) return;
				// When OTHERS become host mid-match, re-derive the absolute end time from remaining time.
				if (state === STATES.ACTIVE) matchEndTime = getTimeSeconds() + Math.max(0, matchTimeRemaining || 0);
				// Immediately publish current authoritative snapshot.
				broadcastMatchSync();
			});
		} catch (e) {}
	}

	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		startMatchToken = EventBus.instance.subscribe('brawl:startMatch', function(msg, data) {
			// Host starts authoritative match; non-host waits for MP sync to avoid drift.
			if (isHostOrSinglePlayer()) doStartMatch.call(self, data);
		});
		resetAfterGoalToken = EventBus.instance.subscribe(EVENTS.RESET_AFTER_GOAL, function() {
			if (!isHostOrSinglePlayer()) return;
			if (state === STATES.GOAL_PAUSE) {
				state = STATES.ACTIVE;
				broadcastState();
				broadcastMatchSync();
			}
		});
	}
};

this.dispose = function() {
	var ms = getMs();
	if (ms && mpMatchToken && typeof ms.removeOnPlayerDataChangedListener === 'function') {
		try { ms.removeOnPlayerDataChangedListener(mpMatchToken); } catch (e) {}
	}
	if (ms && mpHostChangedToken && typeof ms.removeOnHostChangedListener === 'function') {
		try { ms.removeOnHostChangedListener(mpHostChangedToken); } catch (e) {}
	}
	mpMatchToken = null;
	mpHostChangedToken = null;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (startMatchToken != null) { EventBus.instance.unsubscribe(startMatchToken); startMatchToken = null; }
		if (resetAfterGoalToken != null) { EventBus.instance.unsubscribe(resetAfterGoalToken); resetAfterGoalToken = null; }
	}
};

this.update = function(deltaTime) {
	var dt = deltaTime;
	if (state === STATES.COUNTDOWN) {
		// Only host decides when countdown completes (authoritative state transition).
		if (isHostOrSinglePlayer()) {
			countdownRemaining -= dt;
			if (countdownRemaining <= 0) {
				kickoffAt = getTimeSeconds();
				matchEndTime = kickoffAt + Math.max(0, matchDurationSeconds || matchTimeRemaining || 0);
				setState(STATES.ACTIVE);
				sendEvent(EVENTS.KICKOFF, {});
				broadcastMatchSync();
			}
		}
		broadcastTimer(matchTimeRemaining);
	} else if (state === STATES.ACTIVE) {
		// Compute remaining time from host kickoff anchor using host<->local offset.
		if (kickoffAt > 0 && matchDurationSeconds > 0) {
			var hostNow = getTimeSeconds() + hostTimeOffsetSeconds;
			matchTimeRemaining = Math.max(0, (kickoffAt + matchDurationSeconds) - hostNow);
		} else {
			matchTimeRemaining = Math.max(0, matchEndTime - getTimeSeconds());
		}
		broadcastTimer(matchTimeRemaining);
		// Only host finalizes endGame transition (authoritative).
		if (isHostOrSinglePlayer() && matchTimeRemaining <= 0) {
			setState(STATES.END_GAME);
			broadcastMatchSync();
		}
	} else if (state === STATES.GOAL_PAUSE) {
		// Freeze match timer during goal pause. Host drives pause end; non-host uses pauseEndsAtHost.
		if (isHostOrSinglePlayer()) {
			goalPauseRemaining -= dt;
			if (goalPauseRemaining <= 0) {
				pauseEndsAtHost = 0;
				sendEvent(EVENTS.RESET_AFTER_GOAL, {});
				setState(STATES.ACTIVE);
				broadcastMatchSync();
			}
		} else if (pauseEndsAtHost > 0) {
			var hostNow2 = getTimeSeconds() + hostTimeOffsetSeconds;
			if (hostNow2 >= pauseEndsAtHost) {
				sendEvent(EVENTS.RESET_AFTER_GOAL, {});
				state = STATES.ACTIVE;
				broadcastState();
			}
		}
		broadcastTimer(matchTimeRemaining);
	} else if (state === STATES.END_GAME) {
		broadcastTimer(0);
	}
};

this.onEvent = function(msg, data) {
	if (msg === 'brawl:goalScored') {
		if (!isHostOrSinglePlayer()) return;
		if (state !== STATES.ACTIVE) return;
		var team = data && data.team;
		if (team === 'blue') scoreBlue++;
		else if (team === 'red') scoreRed++;
		if (team === playerTeam) goalsForPlayerTeam++;
		broadcastScore();
		sendEvent(EVENTS.GOAL, { team: team, scoreBlue: scoreBlue, scoreRed: scoreRed });
		setState(STATES.GOAL_PAUSE);
		goalPauseRemaining = this.attributes.goalPauseSeconds ?? defaults.goalPauseSeconds;
		pauseEndsAtHost = getTimeSeconds() + goalPauseRemaining;
		broadcastMatchSync();
	} else if (msg === 'brawl:startMatch') {
		if (isHostOrSinglePlayer()) doStartMatch.call(this, data);
	}
};

function setState(s) {
	state = s;
	broadcastState();
	if (state === STATES.END_GAME) {
		saveMatchProgressIfLoggedIn();
	}
}

function broadcastState() {
	sendEvent(EVENTS.STATE_CHANGED, { state: state });
	broadcastMatchSync();
}

function broadcastScore() {
	sendEvent(EVENTS.SCORE_CHANGED, { blue: scoreBlue, red: scoreRed });
	broadcastMatchSync();
}

function broadcastTimer(seconds) {
	var now = getTimeSeconds();
	if (seconds > 0 && (now - _lastTimerTickEmitAt) < 0.2) return; // ~5Hz
	_lastTimerTickEmitAt = now;
	sendEvent(EVENTS.TIMER_TICK, { secondsRemaining: seconds });
}

function sendEvent(eventName, data) {
	if (typeof EventBus === 'undefined' || !EventBus.instance) return;
	EventBus.instance.send(eventName, data);
}

this.getState = function() { return state; };
this.getScore = function() { return { blue: scoreBlue, red: scoreRed }; };
this.getTimeRemaining = function() { return matchTimeRemaining; };
