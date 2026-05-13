// Generic login: engine onLoginPopup + getUserByEmail on success.
// No private room / subaccounts logic.

let inputManager;
let game;
let email;
let username;

// Called only once when the behavior is instantiated
this.init = function (_game) {
  inputManager = _game.inputManager;
  game = _game;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  removeEventListeners();
}

//#region Events
function setEventListeners() {
  EventBus.instance.subscribe("toggle-login", onToggleLogin);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-login", onToggleLogin);
  EventBus.instance.unsubscribe("game.loginSuccess", onLoginPopup);
}

function onToggleLogin(event, data) {
  const { toggle, autologin = false, onFail = undefined } = data;

  if (autologin) {
    attemptAutoLogin(onFail);
    return;
  }

  if (toggle) {
    game.showLoginPopup();
    EventBus.instance.subscribe("game.loginSuccess", onLoginPopup);
  }
}

function onLoginPopup(event, data) {
  // provider = guest | email | google | apple
  // token = has value for Google/Apple, null otherwise
  console.error('[GenericLogin] engine onLoginPopup response:', data);
  const { isGuest, email: popupEmail, username: popupUsername, provider, token } = data;

  globalThis.hasAuthToken = token !== null && token !== undefined;
  globalThis.isGuestUser = isGuest;

  if (isGuest) {
    loginAsGuest(popupEmail, popupUsername);
    return;
  }

  switch (provider.toLowerCase()) {
    case 'email':
    case 'google':
    case 'apple':
      attemptLogin(popupEmail, popupUsername);
      break;
    default:
      console.error('[GenericLogin] Unknown provider:', provider);
  }
}
//#endregion

// Server allows only letters, numbers, underscores, periods
function sanitizeUsername(value) {
  if (value == null || value === '') return '';
  const sanitized = String(value).replace(/[^a-zA-Z0-9_.]/g, '');
  return sanitized || 'user';
}

function attemptLogin(_email, _username) {
  if (!_email) {
    loginAsGuest(_email, _username);
    return;
  }

  if (!_username) {
    console.error('[GenericLogin] Username not found');
    game.showLoginPopup();
    return;
  }

  email = _email;
  username = sanitizeUsername(_username || email.split("@")[0]);

  console.log('[GenericLogin] Attempting login for:', email);

  EventBus.instance.send("login.start");
  getUserData(false);
}

function loginAsGuest(_email, _username) {
  globalThis.hasAuthToken = false;
  globalThis.isGuestUser = true;

  const guestUserData = game.app?.authManager?.user;
  const baseUsername = sanitizeUsername(_username || guestUserData?.username || 'guest');
  username = baseUsername + Math.random().toString(36).slice(2, 4) + Date.now().toString(36).slice(-2);
  email = username + '@erthguest.ai';

  console.log('[GenericLogin] Login as guest:', username);

  EventBus.instance.send("login.start");
  getUserData(true);
}

function attemptAutoLogin(onFail) {
  const _email = game.unifiedGameServices.currentUser.email;
  const _username = game.unifiedGameServices.currentUser.name;

  if (!_email) {
    if (!onFail) onToggleLogin(null, { toggle: true });
    else onFail();
    return;
  }

  globalThis.hasAuthToken = true;
  globalThis.isGuestUser = false;
  attemptLogin(_email, sanitizeUsername(_username || _email.split("@")[0]));
}

function onUserDataReceived(response) {
  console.log('[GenericLogin] User data received:', response?.success);
  console.error('[GenericLogin] response userData:', response?.data);//FOR DEBUGGING REMOVE LATER

  if (!response.success) {
    const errorMsg = response.message || 'Login failed. Please try again.';
    console.error('[GenericLogin] Login failed:', errorMsg);
    EventBus.instance.send("login.failed", { error: errorMsg });
    return;
  }

  const { data } = response;

  if (!data) {
    console.error('[GenericLogin] No user data in response');
    EventBus.instance.send("login.failed", { error: 'No user data' });
    return;
  }

  game.player.dispatchEvent({ type: "set-user-data", userData: data });

  globalThis.rafDelay(10000).then(() => {
    removeEventListeners();
  });

  EventBus.instance.send("login.finished");
}

function getUserData(isGuest) {
  console.log('[GenericLogin] Requesting user by email:', email);

  try {
    game.player.userData.sendWsMessage(
      "api:user:getByEmail",
      { email: email, username: username, isGuest: isGuest },
      onUserDataReceived
    );
  } catch (error) {
    console.error('[GenericLogin] getByEmail error:', error);
    EventBus.instance.send("login.failed", { error: error.message });
  }
}

globalThis.loginAsGuest = loginAsGuest;
