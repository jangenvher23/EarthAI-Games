/* HUD for Sphere Brawl: score, timer, goal popup, game over. Shown when match is active. */

const EVENTS = {
	SCORE_CHANGED: 'brawl:scoreChanged',
	TIMER_TICK: 'brawl:timerTick',
	GOAL: 'brawl:goal',
	RESET_AFTER_GOAL: 'brawl:resetAfterGoal',
	STATE_CHANGED: 'brawl:matchStateChanged'
};

let scoreBlueEl, scoreRedEl, timerEl;
let goalPopupContainer, goalPopupText, goalTeamText;
let gameOverPopupContainer, gameOverScoreBlueEl, gameOverScoreRedEl, gameOverWinnerEl;
let scoreBlue = 0;
let scoreRed = 0;
let secondsRemaining = 0;
let eventTokens = [];
let startMatchToken = null;
let goalPauseTimeoutId = null;
var GOAL_PAUSE_SECONDS = 2.5;
var MINIMAP_FIELD_WIDTH = 32;
var MINIMAP_FIELD_DEPTH = 20;
var MINIMAP_PIXEL_W = 162;
var MINIMAP_PIXEL_H = 108;
var MINIMAP_MAX_BLUE = 10;
var MINIMAP_MAX_RED = 10;
var MINIMAP_BALL_DOT_SIZE = 8;
let minimapDotsContainer = null;
let minimapBallEl = null;
let minimapBlueEls = [];
let minimapRedEls = [];

this.init = function init(game) {
	this.gameManager = game;
	UIKitPointerEvents.initialize(game);
	game.renderer.localClippingEnabled = true;
	game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
	this.root = new UIKit.Fullscreen(game.renderer, {
		flexDirection: 'column',
		padding: 0,
		alignItems: 'stretch',
		justifyContent: 'space-between',
		pointerEvents: 'none'
	});
	game.uiCamera.add(this.root);
	UIKitPointerEvents.registerRoot(this.root);
	this.root.visible = false;
	try { UIKitPointerEvents.unregisterRoot(this.root); } catch (e) {}
};

this.onStart = function onStart() {
	if (!this.root || typeof UIKit === 'undefined') return;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		startMatchToken = EventBus.instance.subscribe('brawl:startMatch', function() {
			scoreBlue = 0;
			scoreRed = 0;
			updateScoreDisplay();
			if (this.root) {
				try { UIKitPointerEvents.registerRoot(this.root); } catch (e) {}
				this.root.visible = true;
			}
		}.bind(this));
		eventTokens.push(EventBus.instance.subscribe(EVENTS.SCORE_CHANGED, onEventScore));
		eventTokens.push(EventBus.instance.subscribe(EVENTS.TIMER_TICK, onEventTimer));
		eventTokens.push(EventBus.instance.subscribe(EVENTS.GOAL, onEventGoal));
		eventTokens.push(EventBus.instance.subscribe(EVENTS.RESET_AFTER_GOAL, onEventResetAfterGoal));
		eventTokens.push(EventBus.instance.subscribe(EVENTS.STATE_CHANGED, onEventStateChanged));
	}

	var topRow = new UIKit.Container({
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		positionType: 'absolute',
		positionTop: 12,
		width: '100%',
		gap: 16,
		pointerEvents: 'none'
	});
	var scoreBlueBox = new UIKit.Container({
		backgroundColor: 0x2196F3,
		backgroundOpacity: 0.95,
		padding: 12,
		minWidth: 48,
		alignItems: 'center',
		pointerEvents: 'none'
	});
	scoreBlueEl = new UIKit.Text({ text: '0', fontSize: 24, fontWeight: 'bold', color: 'white' });
	scoreBlueBox.add(scoreBlueEl);
	topRow.add(scoreBlueBox);

	var scoreRedBox = new UIKit.Container({
		backgroundColor: 0xF44336,
		backgroundOpacity: 0.95,
		padding: 12,
		minWidth: 48,
		alignItems: 'center',
		pointerEvents: 'none'
	});
	scoreRedEl = new UIKit.Text({ text: '0', fontSize: 24, fontWeight: 'bold', color: 'white' });
	scoreRedBox.add(scoreRedEl);
	topRow.add(scoreRedBox);

	timerEl = new UIKit.Text({ text: '5:00', fontSize: 20, color: 'white' });
	topRow.add(timerEl);
	this.root.add(topRow);

	var bottomLeft = new UIKit.Container({
		positionType: 'absolute',
		positionBottom: 12,
		positionLeft: 12,
		width: MINIMAP_PIXEL_W,
		height: MINIMAP_PIXEL_H,
		backgroundColor: 0x1A1A1A,
		backgroundOpacity: 0.8,
		borderRadius: 8,
		pointerEvents: 'none'
	});
	var minimapInner = new UIKit.Container({
		positionType: 'absolute',
		positionTop: 0,
		positionLeft: 0,
		positionRight: 0,
		positionBottom: 0,
		backgroundColor: 0x0d2a1a,
		backgroundOpacity: 0.95,
		borderRadius: 6,
		overflow: 'hidden'
	});
	var centerLine = new UIKit.Container({
		positionType: 'absolute',
		positionLeft: (MINIMAP_PIXEL_W / 2 - 1),
		positionTop: 0,
		width: 2,
		height: '100%',
		backgroundColor: 0xaaaaaa,
		backgroundOpacity: 0.12
	});
	minimapInner.add(centerLine);
	var centerCircle = new UIKit.Container({
		positionType: 'absolute',
		positionLeft: (MINIMAP_PIXEL_W / 2 - 10),
		positionTop: (MINIMAP_PIXEL_H / 2 - 10),
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: 0x666666,
		backgroundOpacity: 0
	});
	minimapInner.add(centerCircle);

	// Goal areas (thin rectangles)
	var goalH = 16;
	var goalW = 4;
	var goalTop = (MINIMAP_PIXEL_H - goalH) / 2;
	var goalLeft = new UIKit.Container({
		positionType: 'absolute',
		positionLeft: 0,
		positionTop: goalTop,
		width: goalW,
		height: goalH,
		borderRadius: 1,
		borderWidth: 1,
		borderColor: 0x777777,
		backgroundColor: 0xffffff,
		backgroundOpacity: 0.04
	});
	var goalRight = new UIKit.Container({
		positionType: 'absolute',
		positionLeft: MINIMAP_PIXEL_W - goalW,
		positionTop: goalTop,
		width: goalW,
		height: goalH,
		borderRadius: 1,
		borderWidth: 1,
		borderColor: 0x777777,
		backgroundColor: 0xffffff,
		backgroundOpacity: 0.04
	});
	minimapInner.add(goalLeft);
	minimapInner.add(goalRight);
	minimapDotsContainer = new UIKit.Container({
		positionType: 'absolute',
		positionTop: 0,
		positionLeft: 0,
		positionRight: 0,
		positionBottom: 0,
		pointerEvents: 'none'
	});
	minimapBallEl = new UIKit.Container({
		positionType: 'absolute',
		width: MINIMAP_BALL_DOT_SIZE,
		height: MINIMAP_BALL_DOT_SIZE,
		borderRadius: MINIMAP_BALL_DOT_SIZE / 2,
		backgroundColor: 0xffffff,
		backgroundOpacity: 1,
		visibility: 'hidden'
	});
	minimapDotsContainer.add(minimapBallEl);
	for (var b = 0; b < MINIMAP_MAX_BLUE; b++) {
		var el = new UIKit.Container({
			positionType: 'absolute',
			width: 6,
			height: 6,
			borderRadius: 3,
			backgroundColor: 0x2196F3,
			backgroundOpacity: 1,
			visibility: 'hidden'
		});
		minimapBlueEls.push(el);
		minimapDotsContainer.add(el);
	}
	for (var r = 0; r < MINIMAP_MAX_RED; r++) {
		var el = new UIKit.Container({
			positionType: 'absolute',
			width: 6,
			height: 6,
			borderRadius: 3,
			backgroundColor: 0xF44336,
			backgroundOpacity: 1,
			visibility: 'hidden'
		});
		minimapRedEls.push(el);
		minimapDotsContainer.add(el);
	}
	minimapInner.add(minimapDotsContainer);
	bottomLeft.add(minimapInner);
	this.root.add(bottomLeft);

	goalPopupContainer = new UIKit.Container({
		positionType: 'absolute',
		positionTop: 0,
		positionLeft: 0,
		positionRight: 0,
		positionBottom: 0,
		justifyContent: 'center',
		alignItems: 'center',
		pointerEvents: 'none',
		visibility: 'hidden'
	});
	var goalCard = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		gap: 8,
		padding: 32,
		backgroundColor: 0x1A1A1A,
		backgroundOpacity: 0.98,
		borderRadius: 20,
		borderWidth: 3,
		borderColor: 0xBB86FC
	});
	goalPopupText = new UIKit.Text({ text: 'GOAL!', fontSize: 36, fontWeight: 'bold', color: 0xBB86FC });
	goalTeamText = new UIKit.Text({ text: 'Blue scores!', fontSize: 20, color: 'white' });
	goalCard.add(goalPopupText);
	goalCard.add(goalTeamText);
	goalPopupContainer.add(goalCard);
	this.root.add(goalPopupContainer);

	// Game Over popup
	gameOverPopupContainer = new UIKit.Container({
		positionType: 'absolute',
		positionTop: 0,
		positionLeft: 0,
		positionRight: 0,
		positionBottom: 0,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: 0x000000,
		backgroundOpacity: 0.5,
		pointerEvents: 'auto',
		visibility: 'hidden'
	});
	var gameOverCard = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		gap: 20,
		padding: 40,
		paddingX: 48,
		minWidth: 320,
		backgroundColor: 0x1a1a1a,
		backgroundOpacity: 0.98,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: 0x2a2a2a,
		pointerEvents: 'auto'
	});
	gameOverCard.add(new UIKit.Text({ text: 'Game Over', fontSize: 28, fontWeight: 'bold', color: 'white', pointerEvents: 'none' }));
	var scoreRow = new UIKit.Container({ flexDirection: 'row', alignItems: 'center', gap: 12, pointerEvents: 'none' });
	gameOverScoreBlueEl = new UIKit.Text({ text: '0', fontSize: 42, fontWeight: 'bold', color: 0x42a5f5, pointerEvents: 'none' });
	scoreRow.add(gameOverScoreBlueEl);
	scoreRow.add(new UIKit.Text({ text: '-', fontSize: 36, fontWeight: 'bold', color: 'white', pointerEvents: 'none' }));
	gameOverScoreRedEl = new UIKit.Text({ text: '0', fontSize: 42, fontWeight: 'bold', color: 0xf44336, pointerEvents: 'none' });
	scoreRow.add(gameOverScoreRedEl);
	gameOverCard.add(scoreRow);
	gameOverWinnerEl = new UIKit.Text({ text: 'Red Team Wins!', fontSize: 18, color: 'white', pointerEvents: 'none' });
	gameOverCard.add(gameOverWinnerEl);
	var hudRootRef = this.root;
	function hideHudAndNavigate(sendFn) {
		if (gameOverPopupContainer) gameOverPopupContainer.setProperties({ visibility: 'hidden' });
		if (hudRootRef) {
			hudRootRef.setProperties({ pointerEvents: 'none' });
			hudRootRef.visible = false;
			try { UIKitPointerEvents.unregisterRoot(hudRootRef); } catch (e) {}
		}
		function doNavigate() {
			if (typeof EventBus !== 'undefined' && EventBus.instance) sendFn();
		}
		if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(doNavigate);
		else setTimeout(doNavigate, 16);
	}
	var btnRow = new UIKit.Container({ flexDirection: 'row', gap: 20, justifyContent: 'center', alignItems: 'stretch', pointerEvents: 'auto', minHeight: 60 });
	var homeBtn = new UIKit.Container({
		padding: 18,
		paddingX: 32,
		minWidth: 160,
		minHeight: 56,
		alignSelf: 'stretch',
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 0x2a2a2a,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: 0x444455,
		cursor: 'pointer',
		pointerEvents: 'auto',
		onClick: function() {
			if (typeof console !== 'undefined' && console.log) console.log('[Brawl] HOME clicked');
			hideHudAndNavigate(function() { EventBus.instance.send('brawl:leaveLobby', {}); });
		}
	});
	homeBtn.add(new UIKit.Text({ text: 'HOME', fontSize: 16, fontWeight: 'bold', color: 'white', pointerEvents: 'none' }));
	var lobbyBtn = new UIKit.Container({
		padding: 18,
		paddingX: 32,
		minWidth: 200,
		minHeight: 56,
		alignSelf: 'stretch',
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 0x7c4dff,
		backgroundOpacity: 1,
		borderRadius: 12,
		cursor: 'pointer',
		pointerEvents: 'auto',
		onClick: function() {
			if (typeof console !== 'undefined' && console.log) console.log('[Brawl] BACK TO LOBBY clicked');
			hideHudAndNavigate(function() { EventBus.instance.send('brawl:openLobby', {}); });
		}
	});
	lobbyBtn.add(new UIKit.Text({ text: 'BACK TO LOBBY', fontSize: 16, fontWeight: 'bold', color: 'white', pointerEvents: 'none' }));
	btnRow.add(homeBtn);
	btnRow.add(lobbyBtn);
	gameOverCard.add(btnRow);
	gameOverPopupContainer.add(gameOverCard);
	this.root.add(gameOverPopupContainer);
}

this.update = function update(deltaTime) {
	UIKitPointerEvents.update(deltaTime);
	updateTimerDisplay();
	if (minimapDotsContainer && this.gameManager && this.gameManager.scene) {
		var positions = getMinimapPositions(this.gameManager.scene, this.gameManager);
		updateMinimapDisplay(positions);
	}
};

this.dispose = function dispose() {
	if (goalPauseTimeoutId != null) {
		clearTimeout(goalPauseTimeoutId);
		goalPauseTimeoutId = null;
	}
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (startMatchToken != null) { EventBus.instance.unsubscribe(startMatchToken); startMatchToken = null; }
		eventTokens.forEach(function(t) { EventBus.instance.unsubscribe(t); });
		eventTokens = [];
	}
	if (this.root) {
		UIKitPointerEvents.unregisterRoot(this.root);
		if (this.root.parent) this.root.parent.remove(this.root);
		this.root.dispose();
		this.root = null;
	}
	UIKitPointerEvents.deinitialize();
};

function onEventScore(msg, data) {
	if (data) {
		scoreBlue = data.blue ?? 0;
		scoreRed = data.red ?? 0;
		updateScoreDisplay();
	}
}
function onEventTimer(msg, data) {
	if (data != null) {
		secondsRemaining = data.secondsRemaining ?? 0;
		updateTimerDisplay();
	}
}
function onEventGoal(msg, data) {
	if (!goalPopupContainer || !goalPopupText) return;
	if (goalPauseTimeoutId != null) {
		clearTimeout(goalPauseTimeoutId);
		goalPauseTimeoutId = null;
	}
	var team = (data && data.team) ? String(data.team) : '';
	var teamLabel = (team === 'red') ? 'RED SCORES!' : 'BLUE SCORES!';
	goalPopupText.setProperties({ text: 'GOAL!' });
	if (goalTeamText) goalTeamText.setProperties({ text: teamLabel });
	goalPopupContainer.setProperties({ visibility: 'visible' });
	goalPauseTimeoutId = setTimeout(function() {
		goalPauseTimeoutId = null;
		if (goalPopupContainer) goalPopupContainer.setProperties({ visibility: 'hidden' });
		if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send('brawl:resetAfterGoal', {});
	}, GOAL_PAUSE_SECONDS * 1000);
}
function onEventResetAfterGoal() {
	if (goalPauseTimeoutId != null) {
		clearTimeout(goalPauseTimeoutId);
		goalPauseTimeoutId = null;
	}
	if (goalPopupContainer) goalPopupContainer.setProperties({ visibility: 'hidden' });
}
function onEventStateChanged(msg, data) {
	if (!data || data.state !== 'endGame') return;
	if (gameOverScoreBlueEl) gameOverScoreBlueEl.setProperties({ text: String(scoreBlue) });
	if (gameOverScoreRedEl) gameOverScoreRedEl.setProperties({ text: String(scoreRed) });
	var winnerText = scoreBlue > scoreRed ? 'Blue Team Wins!' : (scoreRed > scoreBlue ? 'Red Team Wins!' : 'Draw!');
	if (gameOverWinnerEl) gameOverWinnerEl.setProperties({ text: winnerText });
	if (gameOverPopupContainer) gameOverPopupContainer.setProperties({ visibility: 'visible' });
	if (this.root) this.root.setProperties({ pointerEvents: 'auto' });
}

this.onEvent = function(msg, data) {
	if (msg === EVENTS.SCORE_CHANGED) onEventScore(msg, data);
	else if (msg === EVENTS.TIMER_TICK) onEventTimer(msg, data);
};

function updateScoreDisplay() {
	if (scoreBlueEl) scoreBlueEl.setProperties({ text: String(scoreBlue) });
	if (scoreRedEl) scoreRedEl.setProperties({ text: String(scoreRed) });
}

function updateTimerDisplay() {
	var m = Math.floor(secondsRemaining / 60);
	var s = Math.floor(secondsRemaining % 60);
	var str = m + ':' + (s < 10 ? '0' : '') + s;
	if (timerEl) timerEl.setProperties({ text: str });
}

function worldToMinimap(x, z) {
	var u = (x + MINIMAP_FIELD_WIDTH / 2) / MINIMAP_FIELD_WIDTH;
	var v = (z + MINIMAP_FIELD_DEPTH / 2) / MINIMAP_FIELD_DEPTH;
	u = Math.max(0, Math.min(1, u));
	v = Math.max(0, Math.min(1, v));
	// Match soccer camera view: left = -X, right = +X, top = -Z (forward), bottom = +Z (back)
	var left = u * MINIMAP_PIXEL_W;
	var top = v * MINIMAP_PIXEL_H;
	return { left: left, top: top };
}

function getWorldXZ(obj) {
	if (!obj || !obj.position) return null;
	if (obj.getWorldPosition && typeof obj.getWorldPosition === 'function' && typeof THREE !== 'undefined') {
		var v = new THREE.Vector3();
		obj.getWorldPosition(v);
		return { x: v.x, z: v.z };
	}
	return { x: obj.position.x, z: obj.position.z };
}

function getMinimapPositions(scene, gameManager) {
	var ball = null;
	var blue = [];
	var red = [];
	if (!scene || !scene.traverse) return { ball: ball, blue: blue, red: red };
	var ballObj = scene.getObjectByName ? scene.getObjectByName('SoccerBall') : null;
	if (ballObj) {
		var w = getWorldXZ(ballObj);
		if (w) ball = w;
	}
	var playerObj = (gameManager && gameManager.player) || (scene.getObjectByName ? (scene.getObjectByName('PlayerSphere') || scene.getObjectByName('Player')) : null);
	if (playerObj) {
		var w = getWorldXZ(playerObj);
		if (w) {
			var team = (playerObj.userData && playerObj.userData.team) ? playerObj.userData.team : 'blue';
			if (team === 'red') red.push(w); else blue.push(w);
		}
	}
	var ms = gameManager && gameManager.multiplayerState;
	var myUuid = playerObj && playerObj.uuid;
	var getByUuid = scene.getObjectByProperty && typeof scene.getObjectByProperty === 'function';
	if (ms && typeof ms.getPlayers === 'function' && getByUuid) {
		var players = ms.getPlayers();
		if (players && typeof players.forEach === 'function') {
			players.forEach(function(p, sid) {
				if (!p || !p.uuid || p.uuid === myUuid) return;
				var sceneObj = scene.getObjectByProperty('uuid', p.uuid);
				if (!sceneObj) return;
				var w = getWorldXZ(sceneObj);
				if (!w) return;
				var team = (p.data && typeof p.data.get === 'function') ? p.data.get('BrawlTeam') : null;
				if (team !== 'red' && team !== 'blue') team = 'blue';
				if (team === 'red') red.push(w); else blue.push(w);
			});
		}
	}
	scene.traverse(function(obj) {
		if (!obj.userData || obj.userData.isTemplate) return;
		if (obj === playerObj) return;
		var team = obj.userData.team;
		if (team !== 'blue' && team !== 'red') return;
		var w = getWorldXZ(obj);
		if (w) {
			if (team === 'blue') blue.push(w); else red.push(w);
		}
	});
	return { ball: ball, blue: blue, red: red };
}

function updateMinimapDisplay(positions) {
	if (!minimapBallEl || !minimapBlueEls.length || !minimapRedEls.length) return;
	var halfBall = MINIMAP_BALL_DOT_SIZE / 2;
	var halfDot = 3;
	if (positions.ball) {
		var p = worldToMinimap(positions.ball.x, positions.ball.z);
		minimapBallEl.setProperties({
			positionLeft: p.left - halfBall,
			positionTop: p.top - halfBall,
			visibility: 'visible'
		});
	} else {
		minimapBallEl.setProperties({ visibility: 'hidden' });
	}
	var i;
	for (i = 0; i < minimapBlueEls.length; i++) {
		if (i < positions.blue.length) {
			var p = worldToMinimap(positions.blue[i].x, positions.blue[i].z);
			minimapBlueEls[i].setProperties({
				positionLeft: p.left - halfDot,
				positionTop: p.top - halfDot,
				visibility: 'visible'
			});
		} else {
			minimapBlueEls[i].setProperties({ visibility: 'hidden' });
		}
	}
	for (i = 0; i < minimapRedEls.length; i++) {
		if (i < positions.red.length) {
			var p = worldToMinimap(positions.red[i].x, positions.red[i].z);
			minimapRedEls[i].setProperties({
				positionLeft: p.left - halfDot,
				positionTop: p.top - halfDot,
				visibility: 'visible'
			});
		} else {
			minimapRedEls[i].setProperties({ visibility: 'hidden' });
		}
	}
}

