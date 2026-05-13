/* Main menu UI for Sphere Brawl: name, duration, mode, create room / join. */
/* Multiplayer: check existing private rooms (reuse or create), join via code, loading and errors. */

const EVENTS = {
	OPEN_LOBBY: 'brawl:openLobby'
};

function defaultPlayerName() {
	return 'Player' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
}

let playerName = '';
let durationMinutes = 3;
let mode = 'classic';
let leaveLobbyToken = null;
let openLobbyToken = null;
let isLoggedIn = false;
let loginFinishedToken = null;
let loginFailedToken = null;
let openLeaderboardAfterLogin = false;
var blurOverlayRef = null;
var loginBtnContainerRef = null;
var nameInputRef = null;
var errorModalRef = null;
var joinCodeInputRef = null;
var joinBtnRef = null;
var createRoomBtnRef = null;
var mpLoadingRef = null;
var mainMenuSelf = null;
var lastJoinCodeValue = '';
var pendingMpAction = null; // { type: 'create' | 'join' }

function resetJoinCodeInput() {
	if (joinCodeInputRef && joinCodeInputRef.element) {
		try { joinCodeInputRef.element.blur(); } catch (e) {}
		joinCodeInputRef.element.value = '';
		try { joinCodeInputRef.element.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
		try { joinCodeInputRef.element.focus(); } catch (e) {}
	}
}

function isUserLoggedInNow() {
	var sessionUser = (typeof globalThis !== 'undefined') ? globalThis.sessionUser : null;
	return !!(sessionUser && sessionUser._id);
}

function openLoginPopup(self) {
	hideBlurOverlay(self);
	blurOverlayRef = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'flex-start',
		justifyContent: 'flex-start',
		positionType: 'absolute',
		inset: 0,
		backgroundColor: 0x0f0c18,
		backgroundOpacity: 0.35,
		pointerEvents: 'auto',
		zIndex: 999,
		onClick: function() {
			if (self.gameManager && typeof self.gameManager.hideLoginPopup === 'function')
				self.gameManager.hideLoginPopup();
			hideBlurOverlay(self);
		}
	});
	self.root.add(blurOverlayRef);
	if (typeof EventBus !== 'undefined' && EventBus.instance)
		EventBus.instance.send('toggle-login', { toggle: true });
}

var PURPLE = 0xBB86FC;
var PURPLE_DARK = 0x6200EE;
var BLUE_SELECT = 0x3700B3;
var BORDER_LIGHT = 0xE0E0E0;
var BG_DARK = 0x1A1A1A;
var BG_INPUT = 0x2D2D2D;
var TEXT_WHITE = 0xFFFFFF;
var TEXT_MUTED = 0x888888;

this.init = function init(game) {
	this.gameManager = game;
	UIKitPointerEvents.initialize(game);
	game.renderer.localClippingEnabled = true;
	game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
	this.root = new UIKit.Fullscreen(game.renderer, {
		flexDirection: 'column',
		alignItems: 'stretch',
		justifyContent: 'flex-start',
		padding: 0,
		backgroundColor: 0x0f0c18,
		backgroundOpacity: 1
	});
	game.uiCamera.add(this.root);
	UIKitPointerEvents.registerRoot(this.root);
	this.root.setProperties({ pointerEvents: 'auto' });
};

function hideBlurOverlay(self) {
	if (!blurOverlayRef || !self || !self.root) return;
	try {
		if (blurOverlayRef.parent && blurOverlayRef.parent.remove) blurOverlayRef.parent.remove(blurOverlayRef);
		else self.root.remove(blurOverlayRef);
	} catch (e) {}
	try { if (blurOverlayRef.dispose) blurOverlayRef.dispose(); } catch (e) {}
	blurOverlayRef = null;
}

function showErrorModal(self, message) {
	if (errorModalRef && self && self.root) {
		try {
			if (errorModalRef.parent && errorModalRef.parent.remove) errorModalRef.parent.remove(errorModalRef);
			else self.root.remove(errorModalRef);
		} catch (e) {}
		try { if (errorModalRef.dispose) errorModalRef.dispose(); } catch (e) {}
		errorModalRef = null;
	}
	var overlay = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		positionType: 'absolute',
		inset: 0,
		backgroundColor: 0x000000,
		backgroundOpacity: 0.6,
		pointerEvents: 'auto',
		zIndex: 1000
	});
	var card = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		gap: 20,
		padding: 28,
		backgroundColor: BG_DARK,
		backgroundOpacity: 1,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: 0xE53935,
		width: 360,
		pointerEvents: 'auto'
	});
	var msgEl = new UIKit.Text({ text: message || 'Login failed. Please try again.', fontSize: 14, color: TEXT_WHITE });
	card.add(msgEl);
	var okBtn = new UIKit.Container({
		padding: 12,
		paddingX: 24,
		backgroundColor: PURPLE_DARK,
		borderRadius: 8,
		cursor: 'pointer',
		onClick: function() {
			if (!errorModalRef || !self || !self.root) return;
			try {
				if (errorModalRef.parent && errorModalRef.parent.remove) errorModalRef.parent.remove(errorModalRef);
				else self.root.remove(errorModalRef);
			} catch (e) {}
			try { if (errorModalRef.dispose) errorModalRef.dispose(); } catch (e) {}
			errorModalRef = null;
		}
	});
	okBtn.add(new UIKit.Text({ text: 'OK', fontSize: 14, fontWeight: 'bold', color: TEXT_WHITE }));
	card.add(okBtn);
	overlay.add(card);
	errorModalRef = overlay;
	self.root.add(overlay);
}

function hideMpLoading(self) {
	if (!mpLoadingRef || !self || !self.root) return;
	try {
		if (mpLoadingRef.parent && mpLoadingRef.parent.remove) mpLoadingRef.parent.remove(mpLoadingRef);
		else self.root.remove(mpLoadingRef);
	} catch (e) {}
	try { if (mpLoadingRef.dispose) mpLoadingRef.dispose(); } catch (e) {}
	mpLoadingRef = null;
	if (createRoomBtnRef) createRoomBtnRef.setProperties({ pointerEvents: 'auto', cursor: 'pointer' });
	if (joinBtnRef) joinBtnRef.setProperties({ pointerEvents: 'auto', cursor: 'pointer' });
}

function showMpLoading(self, text) {
	hideMpLoading(self);
	mpLoadingRef = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		positionType: 'absolute',
		inset: 0,
		backgroundColor: 0x0f0c18,
		backgroundOpacity: 0.85,
		pointerEvents: 'auto',
		zIndex: 998
	});
	mpLoadingRef.add(new UIKit.Text({ text: text || 'Connecting...', fontSize: 16, color: TEXT_WHITE }));
	self.root.add(mpLoadingRef);
	if (createRoomBtnRef) createRoomBtnRef.setProperties({ pointerEvents: 'none', cursor: 'default' });
	if (joinBtnRef) joinBtnRef.setProperties({ pointerEvents: 'none', cursor: 'default' });
}

function doCreateRoom(self) {
	if (!isUserLoggedInNow()) {
		pendingMpAction = { type: 'create' };
		openLoginPopup(self);
		return;
	}
	var game = self.gameManager;
	if (!game || !game.multiplayerState) {
		showErrorModal(self, 'Multiplayer is not available.');
		return;
	}
	var ms = game.multiplayerState;
	showMpLoading(self, 'Creating room...');
	(function run() {
		// Delete any existing private rooms for this client so every game gets a new room.
		ms.getPrivateRooms().then(function (rooms) {
			if (rooms && rooms.length > 0) {
				return Promise.all(rooms.map(function (r) {
					return r.inviteCode ? ms.deletePrivateRoom(r.inviteCode) : Promise.resolve();
				}));
			}
			return Promise.resolve();
		}).then(function () {
			return ms.createPrivateRoom('Brawl');
		}).then(function (roomInfo) {
			if (roomInfo && roomInfo.inviteCode) {
				return ms.reconnect(roomInfo.inviteCode, false);
			}
			return Promise.reject(new Error('Failed to create room'));
		}).then(function () {
			hideMpLoading(self);
			if (self.root) {
				try { UIKitPointerEvents.unregisterRoot(self.root); } catch (e) {}
				self.root.visible = false;
				self.root.setProperties({ pointerEvents: 'none' });
			}
			if (typeof EventBus !== 'undefined' && EventBus.instance) {
				EventBus.instance.send(EVENTS.OPEN_LOBBY, {
					name: playerName || 'Player',
					durationMinutes: durationMinutes,
					mode: mode,
					obstaclesEnabled: true
				});
			}
		}).catch(function (err) {
			hideMpLoading(self);
			var msg = (err && err.message) ? err.message : 'Failed to create room. Please try again.';
			if (String(msg).toLowerCase().indexOf('full') >= 0) msg = 'Room is full.';
			showErrorModal(self, msg);
		});
	})();
}

function doJoinByCode(self) {
	if (!isUserLoggedInNow()) {
		pendingMpAction = { type: 'join' };
		openLoginPopup(self);
		return;
	}
	var game = self.gameManager;
	if (!game || !game.multiplayerState) {
		showErrorModal(self, 'Multiplayer is not available.');
		return;
	}
	var code = String(lastJoinCodeValue || '').trim();
	if (!code) {
		showErrorModal(self, 'Please enter a room code.');
		return;
	}
	var ms = game.multiplayerState;
	showMpLoading(self, 'Joining room...');
	ms.getRoomInfo(code).then(function (roomInfo) {
		// NOTE: roomInfo.isRunning indicates the room exists/active on the MP server,
		// not whether the match has started. Match-start gate is enforced after connect
		// using the shared BrawlInGame playerData (handled in lobby-controller).
		return ms.reconnect(code, false);
	}).then(function () {
		if (!mpLoadingRef) return;
		hideMpLoading(self);
		if (self.root) {
			try { UIKitPointerEvents.unregisterRoot(self.root); } catch (e) {}
			self.root.visible = false;
			self.root.setProperties({ pointerEvents: 'none' });
		}
		if (typeof EventBus !== 'undefined' && EventBus.instance) {
			EventBus.instance.send(EVENTS.OPEN_LOBBY, {
				name: playerName || 'Player',
				durationMinutes: durationMinutes,
				mode: mode,
				obstaclesEnabled: true
			});
		}
	}).catch(function (err) {
		hideMpLoading(self);
		var msg = 'Failed to join room.';
		if (err && err.message) {
			var m = String(err.message);
			if (m.toLowerCase().indexOf('full') >= 0 || m.indexOf('max') >= 0) msg = 'Room is full.';
			else if (m.toLowerCase().indexOf('not found') >= 0 || m.toLowerCase().indexOf('invalid') >= 0) msg = 'Invalid or expired code.';
		}
		showErrorModal(self, msg);
	});
}

this.onStart = function onStart() {
	if (!this.root || typeof UIKit === 'undefined') return;
	var self = this;
	mainMenuSelf = this;
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		leaveLobbyToken = EventBus.instance.subscribe('brawl:leaveLobby', function() {
			durationMinutes = 3;
			mode = 'classic';
			if (self.root) {
				try { UIKitPointerEvents.registerRoot(self.root); } catch (e) {}
				self.root.visible = true;
				self.root.setProperties({ pointerEvents: 'auto' });
			}
			if (typeof globalThis !== 'undefined' && globalThis.brawlWasKicked) {
				globalThis.brawlWasKicked = false;
				showErrorModal(self, 'You were kicked from the room.');
			} else if (typeof globalThis !== 'undefined' && globalThis.brawlJoinInGameError) {
				globalThis.brawlJoinInGameError = false;
				showErrorModal(self, 'Game already in progress. You cannot join this room now.');
			}
		});
		openLobbyToken = EventBus.instance.subscribe('brawl:openLobby', function() {
			if (self.root) {
				try { UIKitPointerEvents.unregisterRoot(self.root); } catch (e) {}
				self.root.visible = false;
				self.root.setProperties({ pointerEvents: 'none' });
			}
		});
		loginFinishedToken = EventBus.instance.subscribe('login.finished', function(msg, data) {
			hideBlurOverlay(self);
			isLoggedIn = true;
			var user = (data && data.user) || (data && data.data);
			var name = (user && (user.name || user.username)) || playerName || 'Player';
			playerName = String(name).trim() || 'Player';
			if (loginBtnContainerRef) loginBtnContainerRef.setProperties({ visibility: 'hidden', pointerEvents: 'none' });
			if (nameInputRef) {
				nameInputRef.setProperties({ pointerEvents: 'none', defaultValue: playerName });
				nameInputRef.setProperties({ backgroundColor: 0x1a1a2e });
			}
			if (openLeaderboardAfterLogin) {
				openLeaderboardAfterLogin = false;
				if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send('brawl:leaderboardOpen', {});
			}
			if (pendingMpAction && pendingMpAction.type === 'create') {
				pendingMpAction = null;
				doCreateRoom(self);
			} else if (pendingMpAction && pendingMpAction.type === 'join') {
				pendingMpAction = null;
				doJoinByCode(self);
			}
		});
		loginFailedToken = EventBus.instance.subscribe('login.failed', function(msg, data) {
			hideBlurOverlay(self);
			var errMsg = (data && data.error) || 'Login failed. Please try again.';
			showErrorModal(self, errMsg);
		});
	}

	var contentColumn = new UIKit.Container({
		flexDirection: 'column',
		gap: 0,
		padding: 24,
		paddingTop: 16,
		alignItems: 'center',
		justifyContent: 'flex-start',
		width: '100%',
		flex: 1
	});

	var topBar = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
		height: 44
	});
	// Login button (top-left) — purple gradient like screenshot; hidden after successful login
	loginBtnContainerRef = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		visibility: isLoggedIn ? 'hidden' : 'visible',
		pointerEvents: isLoggedIn ? 'none' : 'auto'
	});
	var loginBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		padding: 10,
		paddingX: 16,
		backgroundColor: PURPLE_DARK,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: PURPLE,
		cursor: 'pointer',
		onClick: function() {
			hideBlurOverlay(self);
			blurOverlayRef = new UIKit.Container({
				flexDirection: 'column',
				alignItems: 'flex-start',
				justifyContent: 'flex-start',
				positionType: 'absolute',
				inset: 0,
				backgroundColor: 0x0f0c18,
				backgroundOpacity: 0.35,
				pointerEvents: 'auto',
				zIndex: 999,
				onClick: function() {
					if (self.gameManager && typeof self.gameManager.hideLoginPopup === 'function')
						self.gameManager.hideLoginPopup();
					hideBlurOverlay(self);
				}
			});
			self.root.add(blurOverlayRef);
			if (typeof EventBus !== 'undefined' && EventBus.instance)
				EventBus.instance.send('toggle-login', { toggle: true });
		}
	});
	loginBtn.add(new UIKit.Text({ text: 'LOGIN / REGISTER', fontSize: 12, fontWeight: 'bold', color: TEXT_WHITE }));
	loginBtnContainerRef.add(loginBtn);
	topBar.add(loginBtnContainerRef);
	var topBarRight = new UIKit.Container({ flexDirection: 'row', alignItems: 'center', gap: 10 });
	var leaderboardBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		padding: 10,
		paddingX: 14,
		backgroundColor: 0x252535,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: 0x444455,
		cursor: 'pointer',
		onClick: function() {
			var sessionUser = (typeof globalThis !== 'undefined') ? globalThis.sessionUser : null;
			if (!sessionUser || !sessionUser._id) {
				openLeaderboardAfterLogin = true;
				hideBlurOverlay(self);
				blurOverlayRef = new UIKit.Container({
					flexDirection: 'column',
					alignItems: 'flex-start',
					justifyContent: 'flex-start',
					positionType: 'absolute',
					inset: 0,
					backgroundColor: 0x0f0c18,
					backgroundOpacity: 0.35,
					pointerEvents: 'auto',
					zIndex: 999,
					onClick: function() {
						if (self.gameManager && typeof self.gameManager.hideLoginPopup === 'function')
							self.gameManager.hideLoginPopup();
						hideBlurOverlay(self);
					}
				});
				self.root.add(blurOverlayRef);
				if (typeof EventBus !== 'undefined' && EventBus.instance)
					EventBus.instance.send('toggle-login', { toggle: true });
				return;
			}
			if (typeof EventBus !== 'undefined' && EventBus.instance) EventBus.instance.send('brawl:leaderboardOpen', {});
		}
	});
	leaderboardBtn.add(new UIKit.Text({ text: 'LEADERBOARD', fontSize: 12, color: TEXT_WHITE }));
	topBarRight.add(leaderboardBtn);
	topBar.add(topBarRight);
	contentColumn.add(topBar);

	contentColumn.add(new UIKit.Container({ width: '100%', height: 16 }));

	var titleBlock = new UIKit.Container({ flexDirection: 'column', alignItems: 'center', gap: 4 });
	titleBlock.add(new UIKit.Text({ text: 'SPHERE BRAWL', fontSize: 36, fontWeight: 'bold', color: PURPLE }));
	titleBlock.add(new UIKit.Text({ text: '5v5 Multiplayer Soccer', fontSize: 12, color: TEXT_WHITE }));
	contentColumn.add(titleBlock);

	contentColumn.add(new UIKit.Container({ width: '100%', height: 40 }));

	var card = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'center',
		gap: 20,
		padding: 36,
		paddingBottom: 40,
		backgroundColor: BG_DARK,
		backgroundOpacity: 0.95,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: 0x3d3d50,
		width: 420,
		overflow: 'visible'
	});

	var nameSection = new UIKit.Container({ flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' });
	nameSection.add(new UIKit.Text({ text: 'YOUR NAME', fontSize: 11, color: TEXT_WHITE }));
	var defaultName = defaultPlayerName();
	playerName = defaultName;
	nameInputRef = new UIKit.Input({
		width: '100%',
		height: 44,
		placeholder: 'Enter your name...',
		placeholderColor: TEXT_MUTED,
		defaultValue: defaultName,
		fontSize: 14,
		color: 'white',
		backgroundColor: BG_INPUT,
		hover: { backgroundColor: 0x334155 },
		borderRadius: 8,
		borderWidth: 1,
		borderColor: BORDER_LIGHT,
		paddingX: 12,
		onValueChange: function(value) { playerName = value || ''; }
	});
	nameSection.add(nameInputRef);
	card.add(nameSection);

	var durOptions = [3, 5, 7, 10];
	var durLabelText = new UIKit.Text({ text: durationMinutes + ' Minutes', fontSize: 14, color: TEXT_WHITE });
	var dropdownClosed = true;
	var dropdownOptionsContainer = null;

	var durationSection = new UIKit.Container({ flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%', overflow: 'visible' });
	durationSection.add(new UIKit.Text({ text: 'MATCH DURATION', fontSize: 11, color: TEXT_WHITE }));

	var durationDropdownWrapper = new UIKit.Container({
		flexDirection: 'column',
		alignItems: 'stretch',
		width: '100%',
		positionType: 'relative',
		overflow: 'visible',
		zIndex: 10
	});

	var dropdownBtn = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		width: '100%',
		height: 44,
		paddingX: 12,
		backgroundColor: BG_INPUT,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: BORDER_LIGHT,
		cursor: 'pointer',
		onClick: function() {
			if (dropdownClosed) {
				dropdownClosed = false;
				dropdownOptionsContainer = new UIKit.Container({
					flexDirection: 'column',
					gap: 2,
					width: '100%',
					padding: 4,
					backgroundColor: BG_DARK,
					borderRadius: 8,
					borderWidth: 1,
					borderColor: BORDER_LIGHT,
					positionType: 'absolute',
					positionTop: 48,
					positionLeft: 0,
					positionRight: 0,
					zIndex: 100,
					overflow: 'visible'
				});
				durOptions.forEach(function(m) {
					var isSelected = (m === durationMinutes);
					var opt = new UIKit.Container({
						flexDirection: 'row',
						alignItems: 'center',
						gap: 8,
						padding: 10,
						paddingX: 12,
						backgroundColor: isSelected ? BLUE_SELECT : BG_INPUT,
						borderRadius: 6,
						cursor: 'pointer',
						onClick: function() {
							durationMinutes = m;
							durLabelText.setProperties({ text: m + ' Minutes' });
							if (dropdownOptionsContainer && dropdownOptionsContainer.parent) {
								dropdownOptionsContainer.parent.remove(dropdownOptionsContainer);
								dropdownOptionsContainer.dispose();
							}
							dropdownOptionsContainer = null;
							dropdownClosed = true;
						}
					});
					if (isSelected) opt.add(new UIKit.Text({ text: '*', fontSize: 12, color: TEXT_WHITE }));
					opt.add(new UIKit.Text({ text: m + ' Minutes', fontSize: 14, color: TEXT_WHITE }));
					dropdownOptionsContainer.add(opt);
				});
				durationDropdownWrapper.add(dropdownOptionsContainer);
			} else {
				if (dropdownOptionsContainer && dropdownOptionsContainer.parent) {
					dropdownOptionsContainer.parent.remove(dropdownOptionsContainer);
					dropdownOptionsContainer.dispose();
				}
				dropdownOptionsContainer = null;
				dropdownClosed = true;
			}
		}
	});
	dropdownBtn.add(durLabelText);
	dropdownBtn.add(new UIKit.Text({ text: 'v', fontSize: 12, color: TEXT_WHITE }));
	durationDropdownWrapper.add(dropdownBtn);
	durationSection.add(durationDropdownWrapper);
	card.add(durationSection);

	var modeSection = new UIKit.Container({ flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' });
	modeSection.add(new UIKit.Text({ text: 'MATCH MODE', fontSize: 11, color: TEXT_WHITE }));
	var modeRow = new UIKit.Container({ flexDirection: 'row', gap: 10, justifyContent: 'center' });
	var classicBtn = new UIKit.Container({
		padding: 12,
		paddingX: 20,
		backgroundColor: PURPLE_DARK,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: PURPLE,
		cursor: 'pointer',
		onClick: function() {
			mode = 'classic';
			classicBtn.setProperties({ backgroundColor: PURPLE_DARK, borderColor: PURPLE });
			chaosBtn.setProperties({ backgroundColor: 0x252535, borderColor: 0x444455 });
		}
	});
	classicBtn.add(new UIKit.Text({ text: 'CLASSIC', fontSize: 12, color: TEXT_WHITE }));
	var chaosBtn = new UIKit.Container({
		padding: 12,
		paddingX: 20,
		backgroundColor: 0x252535,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: 0x444455,
		cursor: 'default',
		onClick: function() {}
	});
	chaosBtn.add(new UIKit.Text({ text: 'CHAOS', fontSize: 12, color: TEXT_WHITE }));
	modeRow.add(classicBtn);
	modeRow.add(chaosBtn);
	modeSection.add(modeRow);
	card.add(modeSection);

	createRoomBtnRef = new UIKit.Container({
		padding: 16,
		backgroundColor: PURPLE_DARK,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: PURPLE,
		cursor: 'pointer',
		width: '100%',
		alignItems: 'center',
		justifyContent: 'center',
		onClick: function() { doCreateRoom(self); }
	});
	createRoomBtnRef.add(new UIKit.Text({ text: 'CREATE ROOM', fontSize: 16, fontWeight: 'bold', color: TEXT_WHITE }));
	card.add(createRoomBtnRef);

	card.add(new UIKit.Text({ text: 'or join existing', fontSize: 12, color: TEXT_MUTED }));

	var joinRow = new UIKit.Container({
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		width: '100%'
	});
	var joinInputWrap = new UIKit.Container({ flex: 1, minWidth: 0 });
	joinCodeInputRef = new UIKit.Input({
		width: '100%',
		height: 44,
		placeholder: 'Room code...',
		placeholderColor: TEXT_MUTED,
		defaultValue: '',
		fontSize: 14,
		color: 'white',
		backgroundColor: BG_INPUT,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: BORDER_LIGHT,
		paddingX: 12,
		onValueChange: function(value) { lastJoinCodeValue = value || ''; }
	});
	joinInputWrap.add(joinCodeInputRef);
	joinRow.add(joinInputWrap);
	joinBtnRef = new UIKit.Container({
		padding: 12,
		paddingX: 20,
		backgroundColor: 0x252535,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: 0x444455,
		cursor: 'pointer',
		alignItems: 'center',
		justifyContent: 'center',
		onClick: function() { doJoinByCode(self); }
	});
	joinBtnRef.add(new UIKit.Text({ text: 'JOIN', fontSize: 14, fontWeight: 'bold', color: TEXT_WHITE }));
	joinRow.add(joinBtnRef);
	card.add(joinRow);

	// var resetJoinCodeBtn = new UIKit.Container({
	// 	padding: 10,
	// 	paddingX: 16,
	// 	backgroundColor: 0x252535,
	// 	borderRadius: 8,
	// 	borderWidth: 1,
	// 	borderColor: 0x444455,
	// 	cursor: 'pointer',
	// 	alignItems: 'center',
	// 	justifyContent: 'center',
	// 	width: '100%',
	// 	onClick: function(e) {
	// 		if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
	// 		resetJoinCodeInput();
	// 	}
	// });
	// resetJoinCodeBtn.add(new UIKit.Text({ text: 'RESET CODE', fontSize: 12, fontWeight: 'bold', color: TEXT_MUTED }));
	// card.add(resetJoinCodeBtn);

	contentColumn.add(card);
	this.root.add(contentColumn);
};

this.update = function update(deltaTime) {
	UIKitPointerEvents.update(deltaTime);
};

this.dispose = function dispose() {
	if (typeof EventBus !== 'undefined' && EventBus.instance) {
		if (leaveLobbyToken != null) { EventBus.instance.unsubscribe(leaveLobbyToken); leaveLobbyToken = null; }
		if (openLobbyToken != null) { EventBus.instance.unsubscribe(openLobbyToken); openLobbyToken = null; }
		if (loginFinishedToken != null) { EventBus.instance.unsubscribe(loginFinishedToken); loginFinishedToken = null; }
		if (loginFailedToken != null) { EventBus.instance.unsubscribe(loginFailedToken); loginFailedToken = null; }
	}
	if (this.root) {
		UIKitPointerEvents.unregisterRoot(this.root);
		if (this.root.parent) this.root.parent.remove(this.root);
		this.root.dispose();
		this.root = null;
	}
	UIKitPointerEvents.deinitialize();
};

this.getPlayerName = function() { return playerName || 'Player'; };
this.getDuration = function() { return String(durationMinutes); };
this.getMode = function() { return mode; };
