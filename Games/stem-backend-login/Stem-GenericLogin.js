// Session stem: engine login popup + getByEmail. Sets globalThis.sessionUser; emits login.finished / login.failed.
// Attributes: autoShowLogin (default true), handleDuplicateSession (default true),

let game;
let email;
let username;
let autoShowLogin;
let handleDuplicateSession;
let duplicateSessionHeader;
let duplicateSessionMainInfo;
let multiplayerState;


this.init = function (_game) {
  game = _game;
  multiplayerState = _game.multiplayerState;
  var attrs = this.attributes || {};
  autoShowLogin = attrs.autoShowLogin !== false;
  handleDuplicateSession = true;
  //duplicateSessionHeader = attrs.duplicateSessionHeader || "Session already active";
  // duplicateSessionMainInfo = attrs.duplicateSessionMainInfo ||
  //   "This account is already signed in on another device. Rejoin here to use this device, or go back to sign in with a different account.";

  duplicateSessionHeader = "Session already active";
  duplicateSessionMainInfo = "This account is already signed in on another device. Rejoin here to use this device, or go back to sign in with a different account.";
  };

this.onAdded = function () {
  setEventListeners();
  if (autoShowLogin) {
    game.showLoginPopup();
    EventBus.instance.subscribe("game.loginSuccess", onLoginPopup);
  }
};

this.onRemoved = function () {
  removeEventListeners();
};

// --- Events ---

function setEventListeners() {
  EventBus.instance.subscribe("toggle-login", onToggleLogin);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-login", onToggleLogin);
  EventBus.instance.unsubscribe("game.loginSuccess", onLoginPopup);
}

function onToggleLogin(event, data) {
  var opts = data || {};
  if (opts.autologin) {
    attemptAutoLogin(opts.onFail);
    return;
  }
  if (opts.toggle) {
    game.showLoginPopup();
    EventBus.instance.subscribe("game.loginSuccess", onLoginPopup);
  }
}

function onLoginPopup(event, data) {
  var obj = data || {};
  var isGuest = obj.isGuest;
  var popupEmail = obj.email;
  var popupUsername = obj.username;
  var provider = obj.provider;
  var token = obj.token;

  globalThis.hasAuthToken = token != null;
  globalThis.isGuestUser = !!isGuest;

  if (isGuest) {
    loginAsGuest(popupEmail, popupUsername);
    return;
  }

  switch ((provider || "").toLowerCase()) {
    case "email":
    case "google":
    case "apple":
      attemptLogin(popupEmail, popupUsername);
      break;
    default:
      console.warn("[LOGIN] Unknown provider: ", provider);
  }
  //console.error("[LOGIN] onLoginPopup response: ", data);
}

// --- Login flow ---

function sanitizeUsername(value) {
  if (value == null || value === "") return "";
  var s = String(value).replace(/[^a-zA-Z0-9_.]/g, "");
  return s || "user";
}

function attemptLogin(_email, _username) {
  if (!_email) {
    loginAsGuest(_email, _username);
    return;
  }
  if (!_username) {
    console.error("[LOGIN] Username not found");
    game.showLoginPopup();
    return;
  }
  email = _email;
  username = sanitizeUsername(_username || _email.split("@")[0]);
  EventBus.instance.send("login.start");
  getUserData(false);
}

function loginAsGuest(_email, _username) {
  globalThis.hasAuthToken = false;
  globalThis.isGuestUser = true;
  var guestUserData = game.app && game.app.authManager && game.app.authManager.user;
  var base = sanitizeUsername(_username || (guestUserData && guestUserData.username) || "guest");
  username = base + Math.random().toString(36).slice(2, 4) + Date.now().toString(36).slice(-2);
  email = username + "@erthguest.ai";
  EventBus.instance.send("login.start");
  getUserData(true);
}

function attemptAutoLogin(onFail) {
  var u = game.unifiedGameServices && game.unifiedGameServices.currentUser;
  var _email = u && u.email;
  var _username = u && u.name;
  if (!_email) {
    if (onFail) onFail();
    else onToggleLogin(null, { toggle: true });
    return;
  }
  globalThis.hasAuthToken = true;
  globalThis.isGuestUser = false;
  attemptLogin(_email, sanitizeUsername(_username || _email.split("@")[0]));
}

// --- Get user by email (WS or REST) ---

function getByEmailUrl() {
  var base = globalThis.endpointUrl || "";
  return base ? base + "/users/get-by-email" : "/api/v1/users/get-by-email";
}

function getUserData(isGuest) {
  var payload = { email: email, username: username, isGuest: !!isGuest };
  
  // Try WebSocket first (required for session creation)
  try {
    if (game && game.player && game.player.userData && game.player.userData.sendWsMessage) {
      //console.error("[LOGIN] Using WebSocket for getByEmail");
      game.player.userData.sendWsMessage("api:user:getByEmail", payload, onUserDataReceived);
      return;
    }
  } catch (error) {
    console.error("[LOGIN] getByEmail WS error: ", error);
    EventBus.instance.send("login.failed", { error: error.message || "Request failed" });
    return;
  }
  
  // Check global fallback
  if (globalThis.sendWsMessage) {
    try {
      //console.error("[LOGIN] Using globalThis.sendWsMessage for getByEmail");
      globalThis.sendWsMessage("api:user:getByEmail", payload, onUserDataReceived);
      return;
    } catch (error) {
      console.error("[LOGIN] getByEmail global WS error: ", error);
    }
  }
  
  // If WebSocket not ready yet, wait for it (session must be created via WebSocket)
  if (globalThis.websocketEntryPoint) {
    console.warn("[LOGIN] WebSocket not ready, waiting...");
    getUserDataViaWsWhenReady(payload);
    return;
  }
  
  // Fallback to REST only if no WebSocket endpoint available
  console.warn("[LOGIN] No WebSocket endpoint, using REST fallback");
  doGetByEmailRest(payload);
}

// Wait for WebSocket to be ready then send getByEmail (so backend can create session)
function getUserDataViaWsWhenReady(payload) {
  var attempt = 0;
  var maxAttempts = 75;
  var delayMs = 200;
  var done = false;

  function trySend() {
    if (done) return;
    
    // Try game.player.userData.sendWsMessage first
    try {
      if (game && game.player && game.player.userData && game.player.userData.sendWsMessage) {
        console.warn("[LOGIN] WebSocket ready! Using game.player.userData.sendWsMessage");
        game.player.userData.sendWsMessage("api:user:getByEmail", payload, onUserDataReceived);
        done = true;
        EventBus.instance.unsubscribe("stem:websocket:ready", onWsReady);
        return;
      }
    } catch (error) {
      console.error("[LOGIN] getByEmail WS error: ", error);
      EventBus.instance.send("login.failed", { error: error.message || "Request failed" });
      done = true;
      EventBus.instance.unsubscribe("stem:websocket:ready", onWsReady);
      return;
    }
    
    // Try globalThis.sendWsMessage as fallback
    if (globalThis.sendWsMessage) {
      try {
        console.warn("[LOGIN] WebSocket ready! Using globalThis.sendWsMessage");
        globalThis.sendWsMessage("api:user:getByEmail", payload, onUserDataReceived);
        done = true;
        EventBus.instance.unsubscribe("stem:websocket:ready", onWsReady);
        return;
      } catch (error) {
        console.error("[LOGIN] getByEmail global WS error: ", error);
      }
    }
    
    attempt += 1;
    if (attempt < maxAttempts) {
      setTimeout(trySend, delayMs);
    } else {
      done = true;
      EventBus.instance.unsubscribe("stem:websocket:ready", onWsReady);
      console.warn("[LOGIN] WebSocket not ready after " + maxAttempts + " attempts; falling back to REST");
      doGetByEmailRest(payload);
    }
  }

  function onWsReady() {
    if (done) return;
    trySend();
  }

  EventBus.instance.subscribe("stem:websocket:ready", onWsReady);
  setTimeout(trySend, delayMs);
}

function doGetByEmailRest(payload) {
  var url = getByEmailUrl();
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(function (res) {
      return res.json().then(
        function (body) {
          onUserDataReceived(body);
        },
        function () {
          onUserDataReceived({ success: false, message: res.statusText || "Invalid response" });
        }
      );
    })
    .catch(function (err) {
      console.error("[LOGIN] getByEmail REST error: ", err);
      EventBus.instance.send("login.failed", { error: err.message || "Network error" });
      onUserDataReceived({ success: false, message: err.message || "Network error" });
    });
}

function onUserDataReceived(response) {
  if (!response.success && handleDuplicateSession && response.code === "DUPLICATE_SESSION") {
    showDuplicateSessionModal(response.data);
    return;
  }
  if (!response.success) {
    console.error("[LOGIN] getByEmail error:", response);
    var msg = response.message || "Login failed. Please try again.";
    EventBus.instance.send("login.failed", { error: msg });
    return;
  }

  var data = response.data;
  if (!data) {
    EventBus.instance.send("login.failed", { error: "No user data" });
    return;
  }

  //console.warn("[LOGIN] getByEmail response: ", response);
  globalThis.sessionUser = data;

  if (game.player && game.player.dispatchEvent) {
    game.player.dispatchEvent({ type: "set-user-data", userData: data });
  }
  if (globalThis.rafDelay) {
    globalThis.rafDelay(10000).then(removeEventListeners).catch(function () {});
  }
  EventBus.instance.send("login.finished", { user: data });
  EventBus.instance.send("login.success");

  //add multiplayerState player data
  if (multiplayerState) {
    multiplayerState.setPlayerData('PlayerName', data.name);
    multiplayerState.setPlayerData('PlayCoins', String(data.playcoins || 0));
    multiplayerState.setPlayerData('PlayerEmail', data.email || data.name || '');
  }

}

// --- Duplicate session modal ---

function showDuplicateSessionModal(duplicateData) {
  var userId = duplicateData && (typeof duplicateData === "string" ? duplicateData : duplicateData._id);

  EventBus.instance.send("toggle-session-modal", {
    toggle: true,
    toggleBlurred: false,
    header: duplicateSessionHeader,
    mainInfo: duplicateSessionMainInfo,
    confirmData: {
      action: function () {
        EventBus.instance.send("toggle-session-modal", { toggle: false, toggleBlurred: false });
        if (game.player?.userData?.sendWsMessage && userId) {
          try {
            game.player.userData.sendWsMessage("api:user:logout", { isRejoiningWithOtherDevice: true }, null, userId);
          } catch (e) {}
        }
        setTimeout(function () {
          attemptLogin(email, username);
        }, 3000);
      },
      text: "Rejoin here",
    },
    cancelData: {
      action: function () {
        EventBus.instance.send("toggle-session-modal", { toggle: false, toggleBlurred: false });
        game.showLoginPopup();
      },
      text: "Back",
    },
  });
}

// --- Globals ---

globalThis.loginAsGuest = loginAsGuest;

// Manual test: force duplicate-session flow. Call from console: testDuplicateSession()
globalThis.testDuplicateSession = function () {
  var userId = (globalThis.sessionUser && globalThis.sessionUser._id) || "test-duplicate-session-user-id";
  onUserDataReceived({ success: false, code: "DUPLICATE_SESSION", data: userId });
};
