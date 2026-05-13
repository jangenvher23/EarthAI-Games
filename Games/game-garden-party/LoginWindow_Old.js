const loginStyle = `
#ui-login {
  display: flex;
  justify-content: center;
  position: absolute;
  min-height: 452px;
  width: 820px;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);

  .divider {
    width: 100%;
    background: #5c524e;
  }

  #email-container,
  #alt-login-container {
    width: 100%;
  }

  #divider-container {
    display: flex;
    flex-direction: row;
    column-gap: 30px;

    .divider {
      width: 305px;
    }
  }
}
.login {
  height: 100%;
  width: 100%;
  background: #291f1b;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 25px;
  pointer-events: all;
  box-shadow: 0px 4px 0px 2px #1f171440;
  color: #f7f0e7;
  padding: 48px;
  box-sizing: border-box;
}
.login-form {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  row-gap: 25px;
  width: 100%;
  height: 100%;
  font-size: 36px;
  font-weight: 700;
  line-height: 100%;
}

.login-header {
  font-family: var(--default-font-family);
}
.no-highlight {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}
.email-input {
  display: flex;
  flex-direction: column;
  row-gap: 5px;
  width: 100%;
  align-items: flex-start;
  justify-content: center;

  .label {
    font-family: var(--default-font-family);
    font-weight: 700;
  }
}
input[type="email"] {
  width: 100%;
  height: 64px;
  font-weight: 400;
  font-size: 40px;
  padding: 10px;
  border-radius: 8px;
  box-sizing: border-box;
  font-family: var(--default-font-family);
  background: #f7f0e71a;
  color: var(--brown-100);
  border: 2px solid transparent;
  transition: border-color 0.3s ease;
}

input[type="email"].error {
  border-color: #d32f2f;
}

input:-webkit-autofill {
  -webkit-box-shadow: #f7f0e71a;
  -webkit-text-fill-color: #f7f0e7;
  transition: background-color 5000s ease-in-out 0s;
}
.error-message {
  color: #ff6b6b;
  font-size: 16px;
  font-weight: 400;
  margin-top: 5px;
  min-height: 20px;
  font-family: var(--default-font-family);
}
.disabled-btn {
  cursor: auto;
  opacity: 50%;
}

.login-form .btn {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 96px;
  width: 100%;
  border-radius: 20px;
  font-family: var(--default-font-family);
  paint-order: var(--paint-fill-outer-stroke);
  box-sizing: border-box;
  cursor: pointer;
  font-size: 36px !important;
  pointer-events: all;
}

#submit-btn {
  background: linear-gradient(0deg, #286535 0%, #358747 30%, #42a959 75%);
  border: 4px solid var(--Shops-Green-600, #358747);
  box-shadow: 0px 6px 0px 0px #1f171440, 0px -8px 0px 0px #286535 inset;
  -webkit-text-stroke: 5px #286535;
}

#guest-btn {
  background: linear-gradient(0deg, #1a7498 0%, #239acb 30%, #2cc1fe 75%);
  border: 4px solid var(--Blue-600, #239acb);
  box-shadow: 0px 6px 0px 0px #1f171440, 0px -8px 0px 0px #1a7498 inset;
  -webkit-text-stroke: 5px #1a7498;
}
`;
const loginHtml = `
<div id="login" class="login"">
  <section class="login-form">
    <span class="login-header">Log In</span>
    <hr class="divider">
    <section id="email-container">
      <section class="email-input">
        <label class="label" for="email">Email:</label>
        <input type="email" id="email" class="email-field" name="email" placeholder="you@example.com" required="">
        <div class="error-message"></div>
      </section>
      <span id="submit-btn" class= "btn no-highlight">SUBMIT EMAIL</span>
    </section>
    <section id="divider-container">
      <hr class="divider">
      <span> OR </span>
      <hr class="divider">
    </section>
    <section id="alt-login-container">
      <span id="guest-btn" class="btn no-highlight">LOGIN AS GUEST</span>
    </section>
  </section>
</div>
`;

// Attributes
let autoLogin = false;
let inputManager;
let game;
let email;
let username;
let userData;
let buttonClickAudio;

// UI elements
let uiLogin;
let loginMain;
let emailInput;
let submitBtn;
let guestBtn;
let errorMessage;

const duplicateSessionText = {
  header: '',
  mainInfo: '',
};

// Called only once when the behavior is instantiated
this.init = function (_game) {
  inputManager = _game.inputManager;
  game = _game;
  userData = _game.getUserData();
  autoLogin = this.attributes.autoLogin;
  globalThis.activateNewLoginFlow = this.attributes.enablePrivateRoom;
  duplicateSessionText.header = this.attributes.duplicateHeader;
  duplicateSessionText.mainInfo = this.attributes.duplicateMainInfo;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  drawUI();
  setEventListeners();
  loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  detachUI();
  removeEventListeners();
}

//#region Events
function setEventListeners() {
  EventBus.instance.subscribe("toggle-login", onToggleLogin);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-login", onToggleLogin);
}

function onToggleLogin(event, data) {
  const { toggle } = data;
  toggleLoginModal(toggle);
}

//#endregion
//#region Error Handling
function showError(message) {
  console.error('[Login]', message);

  if (errorMessage) {
    errorMessage.textContent = message;
  }

  if (emailInput) {
    emailInput.classList.add('error');
  }

  // Re-enable the submit button
  enableSubmitButton();
}

function clearError() {
  if (errorMessage) {
    errorMessage.textContent = '';
  }

  if (emailInput) {
    emailInput.classList.remove('error');
  }
}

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

function enableSubmitButton() {
  if (submitBtn) {
    submitBtn.classList.remove("disabled-btn");
    submitBtn.classList.add("btn");
  }
}

function disableSubmitButton() {
  if (submitBtn) {
    submitBtn.classList.remove("btn");
    submitBtn.classList.add("disabled-btn");
  }
}

function attemptLogin() {
  clearError();

  buttonClickAudio?.stop();
  buttonClickAudio?.play();

  // Validate email
  const emailValue = emailInput.value.trim();
  const validation = validateEmail(emailValue);

  if (!validation.valid) {
    showError(validation.message);
    return;
  }

  // Disable submit button to prevent multiple submissions
  disableSubmitButton();

  email = emailValue;
  username = email.split("@")[0];

  console.log('[Login] Attempting login for:', email);

  toggleLoginModal(false);
  EventBus.instance.send("login.start");
  getUserData(false);

}

function loginAsGuest() {
  clearError();

  buttonClickAudio?.stop();
  buttonClickAudio?.play();

  // Validate email
  const guestUserData = game.app.authManager.user;

  username = guestUserData.username + `${Math.random().toString(36).slice(2, 4)}${Date.now().toString(36).slice(-2)}`;

  const emailValue = username + '@erthguest.ai';
  const validation = validateEmail(emailValue);

  if (!validation.valid) {
    showError(validation.message);
    username = undefined;
    return;
  }
  // Disable submit button to prevent multiple submissions
  disableSubmitButton();

  email = emailValue;

  console.log('[Login] Attempting login as Guest: ', username);

  toggleLoginModal(false);
  EventBus.instance.send("login.start");
  getUserData(true);
}

//#endregion
//#region UI
function drawUI() {
  uiLogin = document.createElement("div")
  uiLogin.id = "ui-login";
  uiLogin.classList.add("hud");
  uiLogin.classList.add("modal");
  uiLogin.innerHTML = loginHtml;
  loginMain = uiLogin.querySelector("#login");
  emailInput = uiLogin.querySelector("#email");
  submitBtn = uiLogin.querySelector("#submit-btn");
  guestBtn = uiLogin.querySelector("#guest-btn");
  const dividerContainer = uiLogin.querySelector("#divider-container");
  const altLoginContainer = uiLogin.querySelector("#alt-login-container");
  errorMessage = uiLogin.querySelector(".error-message");

  const toggleAltLogin = game?.app?.authManager?.user?.platform?.toLowerCase?.() === "anonymous";
  dividerContainer.style.display = toggleAltLogin ? "flex" : "none";
  altLoginContainer.style.display = toggleAltLogin ? "flex" : "none";

  loginMain.addEventListener("pointerenter", () => {
    globalThis.hoverUi = loginMain.id;
  });
  loginMain.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });
  // Clear error when user starts typing
  emailInput.addEventListener("input", () => {
    clearError();
  });
  const onEnterKeyPressed = (event) => {
    if (event.code === "Enter") {
      attemptLogin();
    }
  };
  submitBtn.addEventListener("click", attemptLogin);
  guestBtn.addEventListener("click", loginAsGuest);
  emailInput.addEventListener("keyup", onEnterKeyPressed);
  // Append UI to Container
  globalThis.registerHudElement('ui-login', uiLogin, { isHorizontalCentered: true, isVerticalCentered: true });
  const style = document.createElement("style");
  style.id = "login-style";
  style.textContent = loginStyle;
  document.head.appendChild(style);
  toggleLoginModal(false);
}

function toggleLoginModal(toggle) {
  // Ensure we have the latest userData
  if (!userData) {
    userData = game.getUserData() || null;
  }

  // Clear any previous errors when toggling
  if (toggle) {
    clearError();
  }

  // Check for user data if email exists, IF YES try login now, else show login window
  if (userData && userData.email && toggle && autoLogin) {
    attemptAutoLogin();
  } else {
    loginMain.style.display = toggle ? "flex" : "none";
  }
}

function attemptAutoLogin() {
  email = userData?.email;
  username = userData?.username ?? email.split("@")[0];

  console.log('[Login] Attempting auto-login for:', email);

  setTimeout(() => {
    const loadingDisplay = document.querySelector(".loading-display");
    if (loadingDisplay) {
      loadingDisplay.style.display = "flex";
    }

    EventBus.instance.send("login.start");
    game.player.userData.sendWsMessage("api:user:getByEmail", { email: email, username: username, isGuest: false }, onAutoLoginResponse);
  }, 500);
}

function onAutoLoginResponse(response) {
  const loadingDisplay = document.querySelector(".loading-display");
  if (loadingDisplay) {
    loadingDisplay.style.display = "none";
  }

  console.log('[Login] Auto-login response:', response);

  // Handle duplicate session
  if (!response.success && response.code === 'DUPLICATE_SESSION') {
    console.warn('[Login] Duplicate session detected');
    showDuplicateSessionModal(response.data);
    return;
  }

  // If auto-login fails, show login window with error
  if (!response.success) {
    const errorMsg = response.message || 'Auto-login failed. Please log in manually.';
    console.error('[Login] Auto-login failed:', errorMsg);
    loginMain.style.display = "flex";
    showError(errorMsg);
    return;
  }

  // Auto-login successful
  console.log('[Login] Auto-login successful');
  onUserDataReceived(response);
}

function removeUI() {
  if (uiLogin)
    uiLogin.remove();
}

function detachUI() {
  const styleTag = document.querySelector("#login-style");
  if (styleTag)
    styleTag.remove();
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

    // Show login window again with error
    loginMain.style.display = "flex";
    showError(errorMsg);

    EventBus.instance.send("login.failed", { error: errorMsg });
    return;
  }

  const { data } = response;

  if (!data) {
    console.error('[Login] No user data in response');
    loginMain.style.display = "flex";
    showError('Failed to retrieve user data. Please try again.');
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
    removeUI();
    detachUI();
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
    header: duplicateSessionText.header, //"Oops! You're already logged in.",
    mainInfo: duplicateSessionText.mainInfo, //"To keep your progress safe, We only allow one active session at a time. Rejoining here will logout the sesssion from the other device.",
    subInfo: null,
    confirmData: {
      action: () => {
        game.player.userData.sendWsMessage("api:user:logout", { isRejoiningWithOtherDevice: true }, null, userId);
        EventBus.instance.send("toggle-system-modal", { toggle: false, toggleBlurred: false });
        setTimeout(() => {
          if (autoLogin) attemptAutoLogin();
          else attemptLogin();
        }, 3000);
      },
      text: "Rejoin here"
    },
    cancelData: {
      action: () => {
        EventBus.instance.send("toggle-system-modal", { toggle: false, toggleBlurred: false });
        // Reset form and show login window
        resetLoginForm();
        loginMain.style.display = "flex";
      },
      text: "Back",
    },
  });
}

function resetLoginForm() {
  const loadingDisplay = document.querySelector(".loading-display");
  if (loadingDisplay) {
    loadingDisplay.style.display = "none";
  }

  clearError();

  if (emailInput) {
    emailInput.value = "";
  }

  enableSubmitButton();

  console.log('[Login] Login form reset');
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

    // Show error to user
    loginMain.style.display = "flex";
    showError('Connection error. Please try again.');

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