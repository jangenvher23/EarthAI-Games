/* Leaderboard UI: loads top 20.
   Backend module: GameProgress
   - leaderboard sorted by `ranking` (wins)
   Requires login (backend session).
*/

const EVENTS = {
	OPEN: 'brawl:leaderboardOpen',
	CLOSE: 'brawl:leaderboardClose',
};


const COLORS = {
	overlay: 0x0f0c18,
	card: 0x0c0c12,
	cardBorder: 0x1d1d2a,
	row: 0x0b0b11,
	rowBorder: 0x151522,
	text: 0xffffff,
	textDim: 0xa0a0b0,
	textMuted: 0x7a7a92,
	green: 0x33d17a,
};

// SVG icons
var SVG_TROPHY = '<svg width="30" height="30" viewBox="0 0 76.875 76.875" xmlns="http://www.w3.org/2000/svg"><defs><style>.cls-1{fill:#f08000}.cls-2{fill:#f4c23f}.cls-3{fill:#f4a93f}.cls-4{fill:#4d4c78}.cls-5{fill:#323150}.cls-6{fill:#de3226}.cls-7{fill:#b11a31}.cls-8{fill:#f8881b}.cls-9{fill:#fad564}.cls-10{fill:#f44533}.cls-11{fill:#64639c}</style></defs><path class="cls-1" d="M28.031 41.858h-5.869a14.775 14.775 0 0 1 -14.786 -14.786v-10.47a0.75 0.75 0 0 1 0.75 -0.75h16.185a0.75 0.75 0 0 1 0 1.5H8.876v9.72a13.278 13.278 0 0 0 13.286 13.286h5.869a0.75 0.75 0 0 1 0 1.5"/><path class="cls-1" d="M54.713 41.858h-5.974a0.75 0.75 0 0 1 0 -1.5h5.974a13.278 13.278 0 0 0 13.286 -13.286v-9.72H55.917a0.75 0.75 0 0 1 0 -1.5h12.832a0.75 0.75 0 0 1 0.75 0.75v10.47a14.775 14.775 0 0 1 -14.786 14.786"/><path class="cls-2" d="M35.359 43.38h6.158v13.951H35.359z"/><path class="cls-2" d="M28.958 23.58c0.593 -0.814 -0.158 -2.344 0.161 -3.322s1.823 -1.736 1.823 -2.779 -1.519 -1.841 -1.823 -2.783 0.431 -2.509 -0.161 -3.322 -2.288 -0.578 -3.113 -1.177 -1.099 -2.276 -2.077 -2.595 -2.164 0.877 -3.21 0.877 -2.265 -1.185 -3.206 -0.877 -1.267 2.002 -2.081 2.595 -2.513 0.356 -3.113 1.177 0.158 2.344 -0.158 3.322 -1.823 1.736 -1.823 2.783 1.515 1.838 1.823 2.779 -0.431 2.509 0.158 3.322c0.263 0.36 0.739 0.518 1.256 0.63l-1.384 3.079a0.563 0.563 0 0 0 0.634 0.784l1.961 -0.42a0.564 0.564 0 0 1 0.607 0.274l0.99 1.748a0.563 0.563 0 0 0 1.005 -0.049l1.05 -2.333c0.743 -0.247 1.556 -0.818 2.28 -0.818s1.538 0.57 2.28 0.818l1.05 2.333a0.566 0.566 0 0 0 1.009 0.049l0.986 -1.748a0.564 0.564 0 0 1 0.611 -0.274l1.961 0.42a0.566 0.566 0 0 0 0.634 -0.784l-1.388 -3.079c0.521 -0.113 0.994 -0.27 1.256 -0.63"/><path class="cls-3" d="M35.359 45.986a19.56 19.56 0 0 0 6.157 0V43.38H35.359Z"/><path class="cls-2" d="M20.959 12.457h31.5a3.462 3.462 0 0 1 3.461 3.461v11.145a17.478 17.478 0 0 1 -17.482 17.479 17.478 17.478 0 0 1 -17.479 -17.479z"/><path class="cls-3" d="M43.631 41.824c-9.652 0 -17.479 -7.826 -17.479 -17.479V12.457h-5.194v14.606c0 9.652 7.826 17.479 17.479 17.479a17.388 17.388 0 0 0 10.579 -3.566 17.4 17.4 0 0 1 -5.385 0.848"/><path class="cls-4" d="M48.739 60.491H28.136l1.826 -2.636a1.218 1.218 0 0 1 1.001 -0.525H45.912a1.218 1.218 0 0 1 1.001 0.525Z"/><path class="cls-5" d="m30.015 59.82 1.725 -2.49h-0.776a1.218 1.218 0 0 0 -1.001 0.525l-1.826 2.636H48.738l-0.465 -0.671Z"/><path class="cls-4" d="M24.296 60.491h28.282a2.076 2.076 0 0 1 2.078 2.077v4.677a2.076 2.076 0 0 1 -2.078 2.077H24.296a2.076 2.076 0 0 1 -2.078 -2.077v-4.677a2.076 2.076 0 0 1 2.078 -2.077"/><path class="cls-5" d="M53.449 68.006H25.17a2.082 2.082 0 0 1 -2.081 -2.077v-4.676a2.04 2.04 0 0 1 0.041 -0.401 2.076 2.076 0 0 0 -0.911 1.721v4.672a2.082 2.082 0 0 0 2.077 2.081h28.283a2.076 2.076 0 0 0 2.036 -1.68 2.04 2.04 0 0 1 -1.166 0.36"/><path class="cls-3" d="M38.558 35.306a0.754 0.754 0 0 1 -0.75 -0.75V20.269l-2.576 1.965a0.754 0.754 0 0 1 -0.911 -1.196l3.784 -2.88a0.75 0.75 0 0 1 1.204 0.596v15.802a0.75 0.75 0 0 1 -0.75 0.75"/><path class="cls-3" d="M42.881 36.034H34.148a0.75 0.75 0 0 1 0 -1.5h8.734a0.75 0.75 0 0 1 0 1.5"/><path class="cls-1" d="M38.933 35.306a0.754 0.754 0 0 1 -0.75 -0.75V20.269l-2.576 1.965a0.754 0.754 0 0 1 -0.911 -1.196l3.784 -2.88a0.75 0.75 0 0 1 1.204 0.596v15.802a0.75 0.75 0 0 1 -0.75 0.75"/><path class="cls-1" d="M43.256 36.034H34.523a0.75 0.75 0 0 1 0 -1.5h8.734a0.75 0.75 0 0 1 0 1.5"/><path class="cls-2" d="M30.941 17.479c0 1.043 -1.519 1.838 -1.823 2.779s0.431 2.509 -0.161 3.322 -2.288 0.578 -3.113 1.177 -1.099 2.276 -2.077 2.595 -2.164 -0.877 -3.21 -0.877 -2.265 1.185 -3.206 0.877 -1.267 -2.002 -2.081 -2.595 -2.513 -0.356 -3.113 -1.177 0.158 -2.344 -0.158 -3.322 -1.823 -1.736 -1.823 -2.779 1.515 -1.841 1.823 -2.783 -0.431 -2.509 0.158 -3.322 2.291 -0.578 3.113 -1.177 1.102 -2.276 2.081 -2.595 2.16 0.877 3.206 0.877 2.265 -1.185 3.21 -0.877 1.264 2.002 2.077 2.595 2.513 0.356 3.113 1.177 -0.158 2.344 0.161 3.322 1.823 1.736 1.823 2.783"/></svg>';
var SVG_CLOSE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
var SVG_REFRESH = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';

let overlayEl = null;
let modalEl = null;
let listEl = null;
let rows = [];
	let openToken = null;
	let closeToken = null;
	let gameManager = null;
	let rootRef = null;

function toCssHexColor(c) {
	if (c == null) return undefined;
	if (typeof c === 'string') return c;
	if (typeof c === 'number' && isFinite(c)) {
		var hex = (c >>> 0).toString(16).padStart(6, '0').slice(-6);
		return '#' + hex;
	}
	return undefined;
}

this.init = function init(game) {
	gameManager = game;
	UIKitPointerEvents.initialize(game);
	game.renderer.localClippingEnabled = true;
	game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

	this.root = new UIKit.Fullscreen(game.renderer, {
		flexDirection: 'column',
		padding: 0,
		alignItems: 'center',
		justifyContent: 'center',
		pointerEvents: 'none',
		renderOrder: 1,
		'*': { renderOrder: 1 },
	});
	game.uiCamera.add(this.root);
	UIKitPointerEvents.registerRoot(this.root);
	rootRef = this.root;
};

this.onStart = function onStart() {
	if (!this.root || typeof UIKit === 'undefined') return;
	var self = this;

	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		openToken = EventBus.instance.subscribe(EVENTS.OPEN, function() { show(); });
		closeToken = EventBus.instance.subscribe(EVENTS.CLOSE, function() { hide(); });
	}

	overlayEl = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		positionType: 'absolute',
		inset: 0,
		backgroundColor: COLORS.overlay,
		backgroundOpacity: 0.6,
		pointerEvents: 'none',
		visibility: 'hidden',
		zIndex: 1100,
		renderOrder: 1,
		'*': { renderOrder: 1 },
		onClick: function() { hide(); },
	});

	modalEl = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'stretch',
		padding: 18,
		backgroundColor: COLORS.card,
		backgroundOpacity: 0.98,
		borderRadius: 14,
		borderWidth: 1,
		borderColor: COLORS.cardBorder,
		width: 680,
		maxHeight: 420,
		pointerEvents: 'auto',
		renderOrder: 1,
		onClick: function(e) { e && e.stopPropagation && e.stopPropagation(); },
	});

	var header = new UIKit.Container({
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		width: '100%',
	});
	var headerLeft = new UIKit.Container({ flexDirection: 'row', alignItems: 'center', gap: 10 });
	headerLeft.add(new UIKit.Svg({ content: SVG_TROPHY, width: 18, height: 18, renderOrder: 1, pointerEvents: 'none' }));
	headerLeft.add(new UIKit.Text({ text: 'Leaderboard', fontSize: 16, fontWeight: 'bold', color: COLORS.text }));
	header.add(headerLeft);

	var headerRight = new UIKit.Container({ flexDirection: 'row', alignItems: 'center', gap: 10 });
	var refreshBtn = iconButton(function() { fetchLeaderboard(); }, SVG_REFRESH, COLORS.green);
	var closeBtn = iconButton(function() { hide(); }, SVG_CLOSE, 0xff3501);
	headerRight.add(refreshBtn);
	headerRight.add(closeBtn);
	header.add(headerRight);
	modalEl.add(header);

	var tableHeader = new UIKit.Container({
		flexDirection: 'row',
		padding: 10,
		backgroundColor: COLORS.row,
		borderRadius: 10,
		marginTop: 10,
		gap: 10,
	});
	tableHeader.add(makeCell(36, '#', COLORS.textMuted, true, 'center'));
	tableHeader.add(makeCell(340, 'Player', COLORS.textMuted, true, 'left'));
	tableHeader.add(makeCell(90, 'Wins', COLORS.textMuted, true, 'center'));
	tableHeader.add(makeCell(90, 'Goals', COLORS.textMuted, true, 'center'));
	tableHeader.add(makeCell(90, 'Matches', COLORS.textMuted, true, 'center'));
	modalEl.add(tableHeader);

	listEl = new UIKit.Container({
		flexDirection: 'column',
		gap: 6,
		marginTop: 10,
		width: '100%',
		height: 280,
		overflow: 'scroll',
	});
	modalEl.add(listEl);
	overlayEl.add(modalEl);
};

this.update = function update(deltaTime) {
	UIKitPointerEvents.update(deltaTime);
};

this.dispose = function dispose() {
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (openToken != null) { EventBus.instance.unsubscribe(openToken); openToken = null; }
		if (closeToken != null) { EventBus.instance.unsubscribe(closeToken); closeToken = null; }
	}
	if (this.root) {
		UIKitPointerEvents.unregisterRoot(this.root);
		if (this.root.parent) this.root.parent.remove(this.root);
		this.root.dispose();
		this.root = null;
	}
	overlayEl = null;
	modalEl = null;
	listEl = null;
	UIKitPointerEvents.deinitialize();
};

function iconButton(onClick, svgSrc, svgColor) {
	var b = new UIKit.Container({
		width: 18,
		height: 18,
		padding: 0,
		backgroundOpacity: 0,
		borderWidth: 0,
		alignItems: 'center',
		justifyContent: 'center',
		cursor: 'pointer',
		overflow: 'visible',
		onClick: onClick,
	});
	if (svgSrc && typeof UIKit !== 'undefined' && UIKit.Svg) {
		try {
			b.setProperties({ flexDirection: 'row', gap: 6 });
			b.add(new UIKit.Svg({
				content: svgSrc,
				width: 18,
				height: 18,
				color: toCssHexColor(svgColor != null ? svgColor : COLORS.textDim),
				renderOrder: 1,
				pointerEvents: 'none',
			}));
		} catch (e) {
			// Fallback: icon-only button (no label)
		}
	} else {
		// No SVG available; keep button empty.
	}
	return b;
}

function makeCell(width, text, textColor, isHeader, align) {
	align = align || 'center'; // 'center' | 'left'
	var c = new UIKit.Container({
		width: width || 60,
		padding: 2,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: align === 'left' ? 'flex-start' : 'center',
	});
	c.add(new UIKit.Text({
		text: text != null ? String(text) : '',
		fontSize: isHeader ? 11 : 12,
		color: textColor != null ? textColor : COLORS.text,
		textAlign: align === 'left' ? 'left' : 'center',
	}));
	return c;
}

function clearList() {
	if (!listEl) return;
	while (listEl.children && listEl.children.length > 0) {
		var child = listEl.children[0];
		listEl.remove(child);
		if (child && child.dispose) child.dispose();
	}
}

function showLoading() {
	if (!listEl) return;
	clearList();
	var loader = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		width: '100%',
		height: 200,
	});
	loader.add(new UIKit.Text({ text: 'Loading...', fontSize: 14, color: COLORS.textDim }));
	listEl.add(loader);
}

function renderRows() {
	if (!listEl) return;
	clearList();
	if (!rows || rows.length === 0) {
		var empty = new UIKit.Container({ padding: 16, width: '100%' });
		empty.add(new UIKit.Text({ text: 'No data yet', fontSize: 12, color: COLORS.textDim }));
		listEl.add(empty);
		return;
	}
	for (var i = 0; i < rows.length; i++) {
		var r = rows[i];
		var rank = i + 1;
		var playerName = String(r.username || 'Player');
		var wins = r.wins || 0;
		var goals = r.goals || 0;
		var matches = r.matches || 0;

		var row = new UIKit.Container({
			flexDirection: 'row',
			padding: 10,
			backgroundColor: COLORS.row,
			backgroundOpacity: 0.92,
			borderRadius: 10,
			borderWidth: 1,
			borderColor: COLORS.rowBorder,
			gap: 10,
			alignItems: 'center',
		});
		row.add(makeCell(36, rank, COLORS.textDim, false, 'center'));

		var playerCell = new UIKit.Container({ flexDirection: 'row', gap: 10, alignItems: 'center', width: 340 });
		var initial = (playerName.charAt(0) || '?').toUpperCase();
		var avatar = new UIKit.Container({
			width: 30,
			height: 30,
			borderRadius: 15,
			backgroundColor: pickAvatarColor(r.userId || playerName),
			alignItems: 'center',
			justifyContent: 'center',
		});
		avatar.add(new UIKit.Text({ text: initial, fontSize: 12, fontWeight: 'bold', color: 'white' }));
		playerCell.add(avatar);
		playerCell.add(new UIKit.Text({ text: playerName, fontSize: 12, color: COLORS.text }));
		row.add(playerCell);

		row.add(makeCell(90, wins, wins > 0 ? COLORS.green : COLORS.textDim, false, 'center'));
		row.add(makeCell(90, goals, goals > 0 ? COLORS.green : COLORS.textDim, false, 'center'));
		row.add(makeCell(90, matches, COLORS.textDim, false, 'center'));
		listEl.add(row);
	}
}

function getSendWs() {
	if (gameManager && gameManager.player && gameManager.player.userData && gameManager.player.userData.sendWsMessage)
		return gameManager.player.userData.sendWsMessage;
	if (typeof globalThis !== 'undefined' && globalThis.sendWsMessage) return globalThis.sendWsMessage;
	return null;
}

function isLoggedIn() {
	return (typeof globalThis !== 'undefined' && globalThis.sessionUser && globalThis.sessionUser._id);
}

function fetchLeaderboard() {
	showLoading();
	var sendWs = getSendWs();
	if (!sendWs) {
		rows = [];
		renderRows();
		return;
	}
	sendWs('api:gameProgress:getLeaderboard', { limit: 20, sortBy: 'ranking' }, function(resp) {
		if (!resp || !resp.success || !Array.isArray(resp.data)) {
			rows = [];
			renderRows();
			return;
		}
		rows = resp.data.map(function(p) {
			var meta = (p && p.metadata) ? p.metadata : {};
			var wins = meta.wins != null ? meta.wins : (p.ranking != null ? p.ranking : 0);
			var goals = meta.goals != null ? meta.goals : 0;
			var matches = meta.matches != null ? meta.matches : 0;
			var username = meta.username || meta.playerName || meta.name || (p.userId ? String(p.userId).slice(0, 6) : 'Player');
			return {
				userId: p.userId,
				username: username,
				wins: parseInt(wins, 10) || 0,
				goals: parseInt(goals, 10) || 0,
				matches: parseInt(matches, 10) || 0,
			};
		});
		rows.sort(function(a, b) { return (b.wins || 0) - (a.wins || 0); });
		renderRows();
	});
}

function show() {
	if (!overlayEl || !modalEl || !listEl) return;
	if (!isLoggedIn()) return; // gated by login
	// Ensure overlay is attached.
	if (rootRef && (!overlayEl.parent || overlayEl.parent !== rootRef)) {
		try { rootRef.add(overlayEl); } catch (e) {}
	}
	if (rootRef) rootRef.setProperties({ pointerEvents: 'auto' });

	var doShow = function() {
		if (!overlayEl || !modalEl || !listEl) return;
		overlayEl.setProperties({ visibility: 'visible', pointerEvents: 'auto' });
		showLoading();
		fetchLeaderboard();
	};
	if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(doShow);
	else setTimeout(doShow, 0);
}

function hide() {
	if (!overlayEl) return;
	overlayEl.setProperties({ visibility: 'hidden', pointerEvents: 'none' });
	if (rootRef) rootRef.setProperties({ pointerEvents: 'none' });
	try {
		if (overlayEl.parent && overlayEl.parent.remove) overlayEl.parent.remove(overlayEl);
	} catch (e) {}
}

function pickAvatarColor(seed) {
	var colors = [0x5865F2, 0xBB86FC, 0x03A9F4, 0x4CAF50, 0xE91E63, 0xFF9800, 0x9C27B0, 0x00BCD4];
	var s = String(seed || '');
	var h = 0;
	for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
	return colors[Math.abs(h) % colors.length];
}
