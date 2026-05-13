// Attributes
let inputManager;
let game;
let email;
let username;
let userData;
let buttonClickAudio;

const duplicateSessionText = {
  header: '',
  mainInfo: '',
};

// Called only once when the behavior is instantiated
this.init = function (_game) {
  inputManager = _game.inputManager;
  game = _game;
  userData = _game.getUserData();
  globalThis.activateNewLoginFlow = this.attributes.enablePrivateRoom;
  duplicateSessionText.header = this.attributes.duplicateHeader;
  duplicateSessionText.mainInfo = this.attributes.duplicateMainInfo;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  setEventListeners();
  loadAudio();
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
  const { toggle } = data;

  if (toggle) {
    game.showLoginPopup();
    EventBus.instance.subscribe("game.loginSuccess", onLoginPopup);
  }

}

function onLoginPopup(event, data) {
  // provider = guest | email | google | apple
  // token = has value if you choose Google / Apple login, else it is null
  const { isGuest, email, username, provider, token } = data;

  //console.error('>>>[LoginWindow] Login popup data:', data);
  // Store token state globally ->>>> if token is null, some private room features will be disabled
  globalThis.hasAuthToken = token !== null && token !== undefined;
  globalThis.isGuestUser = isGuest;

  if (isGuest) {
    loginAsGuest(email, username);
    return;
  }

  switch (provider.toLowerCase()) {
    case 'email':
      attemptLogin(email, username);
      break;
    case 'google':
      attemptLogin(email, username);
      break;
    case 'apple':
      attemptLogin(email, username);
      break;
    default:
      console.error('[Login] Login Provider not found:', provider);
  }

  //console.error('loginData:', data);
}
//#endregion

function validateEmail(emailValue) {
  // Basic email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailValue || emailValue.trim() === '') {
    return { valid: false, message: 'Email is required' };
  }

  if (!emailRegex.test(emailValue)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }

  return { valid: true };
}

function attemptLogin(_email = undefined, _username = undefined) {

  buttonClickAudio?.stop();
  buttonClickAudio?.play();

  if (!_email) {
    loginAsGuest(_email, _username);
    return;
  }

  if (!_username) {
    console.error('[Login] Username not found');
    game.showLoginPopup();
    return;
  }

  email = _email;
  username = username ?? email.split("@")[0];

  console.log('[Login] Attempting login for:', email);

  EventBus.instance.send("login.start");
  getUserData(false);

}

function loginAsGuest(_email = undefined, _username = undefined) {

  buttonClickAudio?.stop();
  buttonClickAudio?.play();

  // Store token state globally - gues don't have auth tokens
  globalThis.hasAuthToken = false;
  globalThis.isGuestUser = true;

  // Validate email
  const guestUserData = game.app?.authManager?.user;

  // Determine username: use provided _username, or guestUserData username, or generate default
  // prevent undefined username
  const baseUsername = _username || guestUserData?.username || 'guest';
  username = baseUsername + `${Math.random().toString(36).slice(2, 4)}${Date.now().toString(36).slice(-2)}`;
  email = username + '@erthguest.ai';

  console.log('[Login] Attempting login as Guest: ', username);

  EventBus.instance.send("login.start");
  getUserData(true);
}

//#endregion
function onUserDataReceived(response) {
  console.log('[Login] User data received:', response);

  // Check if this is a duplicate session error
  if (!response.success && response.code === 'DUPLICATE_SESSION') {
    console.warn('[Login] Duplicate session detected');
    showDuplicateSessionModal(response.data);
    return;
  }

  // Handle general errors
  if (!response.success) {
    const errorMsg = response.message || 'Login failed. Please check your email and try again.';
    console.error('[Login] Login failed:', errorMsg);

    EventBus.instance.send("login.failed", { error: errorMsg });
    return;
  }

  const { data } = response;

  if (!data) {
    console.error('[Login] No user data in response');
    EventBus.instance.send("login.failed", { error: 'No user data' });
    return;
  }

  // Initialize account context for main account
  if (globalThis.initializeAccountContext) {
    const mainAccountId = data._id || data.id;
    globalThis.mainAccountUserId = mainAccountId;
    globalThis.initializeAccountContext(data, mainAccountId);
  }

  if (globalThis.activateNewLoginFlow && game.multiplayerState && !globalThis.isJoiningViaCode) {
    globalThis.loginUserData = data;
    if (globalThis.showInstancesModal) {
      globalThis.showInstancesModal();
    }
    return;
  }

  if (globalThis.isJoiningViaCode) {
    globalThis.loginUserData = data;
    globalThis.pendingUserData = data;
    EventBus.instance.send("login.finished");
    return;
  }

  // Old flow - proceed normally (both single player and multiplayer without new flow)
  game.player.dispatchEvent({ type: "set-user-data", userData: data });

  // Delay Remove to avoid causing some possible race condition issue
  globalThis.rafDelay(10000).then(() => {
    removeEventListeners();
  });

  EventBus.instance.send("login.finished");
}

function showDuplicateSessionModal(userId) {
  // Hide loading display
  const loadingDisplay = document.querySelector(".loading-display");
  if (loadingDisplay) {
    loadingDisplay.style.display = "none";
  }

  EventBus.instance.send("toggle-system-modal", {
    toggle: true,
    toggleBlurred: false,
    header: duplicateSessionText.header,
    mainInfo: duplicateSessionText.mainInfo,
    confirmData: {
      action: () => {

        if (loadingDisplay) {
          loadingDisplay.style.display = "flex";
        }

        game.player.userData.sendWsMessage("api:user:logout", { isRejoiningWithOtherDevice: true }, null, userId);
        EventBus.instance.send("toggle-system-modal", { toggle: false, toggleBlurred: false });
        setTimeout(() => {
          attemptLogin(email, username);
        }, 3000);
      },
      text: "Rejoin here"
    },
    cancelData: {
      action: () => {
        EventBus.instance.send("toggle-system-modal", { toggle: false, toggleBlurred: false });
        // Reset form and show login window
        game.showLoginPopup();
      },
      text: "Back",
    },
  });
}

//#region Websocket message
function getUserData(isGuest = false) {
  console.log('[Login] Requesting user data for:', email);

  try {
    game.player.userData.sendWsMessage(
      "api:user:getByEmail",
      { email: email, username: username, isGuest: isGuest },
      onUserDataReceived
    );
  } catch (error) {
    console.error('[Login] Error sending WebSocket message:', error);

    EventBus.instance.send("login.failed", { error: error.message });
  }
}

//#endregion
async function loadAudio() {
  try {
    buttonClickAudio = await globalThis.loadSound("SFX_BUTTON_CLICK_LOGIN", "UI_2_3", "sfx", false);
  } catch (error) {
    console.warn('[Login] Failed to load button click audio:', error);
  }
}

globalThis.loginAsGuest = loginAsGuest;