// Session stem: session lifecycle. On tab close / visibility hidden / heartbeat missed, send logout.
// Uses globalThis.sessionUser (set by Stem-GenericLogin). Add with other Session stem behaviors.

let game;
let player;
let sessionCleanupTimeout;
let isLoggingOut = false;
let lastCleanupRequest = 0;
const CLEANUP_COOLDOWN = 60000;
let isPageHidden = false;
let heartbeatMissed = 0;
const MAX_HEARTBEAT_MISSES = 3;

this.init = function (_game) {
  game = _game;
  player = _game.player;
  window.addEventListener("beforeunload", handleBeforeUnload);
  window.addEventListener("unload", handleUnload);
  window.addEventListener("pagehide", handlePageHide);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  if (globalThis.isMobile) {
    window.addEventListener("blur", handleMobileBlur);
    window.addEventListener("focus", handleMobileFocus);
    document.addEventListener("visibilitychange", handleMobileVisibilityChange);
    window.addEventListener("pagehide", handleMobilePageHide);
    window.addEventListener("beforeunload", handleMobileBeforeUnload);
    document.addEventListener("freeze", handleMobileFreeze);
    document.addEventListener("resume", handleMobileResume);
  }

  EventBus.instance.subscribe("login.finished", onLoginFinished);
  startHeartbeatMonitoring();
};

this.onRemoved = function () {
  EventBus.instance.unsubscribe("login.finished", onLoginFinished);
  window.removeEventListener("beforeunload", handleBeforeUnload);
  window.removeEventListener("unload", handleUnload);
  window.removeEventListener("pagehide", handlePageHide);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  if (globalThis.isMobile) {
    window.removeEventListener("blur", handleMobileBlur);
    window.removeEventListener("focus", handleMobileFocus);
    document.removeEventListener("visibilitychange", handleMobileVisibilityChange);
    window.removeEventListener("pagehide", handleMobilePageHide);
    window.removeEventListener("beforeunload", handleMobileBeforeUnload);
    document.removeEventListener("freeze", handleMobileFreeze);
    document.removeEventListener("resume", handleMobileResume);
  }
  stopHeartbeatMonitoring();
  cancelSessionCleanup();
};

this.cleanup = function () {
  this.onRemoved();
};

function onLoginFinished() {
  // sessionUser is set by Stem-GenericLogin; nothing else to do here
}

function sendLogoutMessage() {
  const user = globalThis.sessionUser;
  if (!user || !user._id) return;
  const sendWs = (player && player.userData && player.userData.sendWsMessage)
    ? player.userData.sendWsMessage
    : globalThis.sendWsMessage;
  if (sendWs) {
    try {
      sendWs("api:user:logout", { isRejoiningWithOtherDevice: false }, null, user._id);
    } catch (e) {
      // ignore
    }
  }
}

function handleBeforeUnload() {
  if (isLoggingOut) return;
  if (globalThis.sessionUser) {
    isLoggingOut = true;
    try {
      sendLogoutMessage();
      var t = Date.now();
      while (Date.now() - t < 100) {}
    } catch (e) {}
  }
}

function handleUnload() {}

function handlePageHide(event) {
  isPageHidden = true;
  if (event.persisted) {
    var delay = globalThis.isMobile ? 60000 : 120000;
    scheduleSessionCleanup("page_cached", delay);
  } else {
    handleBeforeUnload(event);
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    isPageHidden = true;
    var delay = globalThis.isMobile ? 90000 : 180000;
    scheduleSessionCleanup("page_hidden", delay);
  } else {
    isPageHidden = false;
    cancelSessionCleanup();
    heartbeatMissed = 0;
  }
}

function handleMobileBlur() {
  if (globalThis.isMobile) {
    isPageHidden = true;
    scheduleSessionCleanup("mobile_blur", 45000);
  }
}

function handleMobileFocus() {
  if (globalThis.isMobile) {
    isPageHidden = false;
    cancelSessionCleanup();
    heartbeatMissed = 0;
  }
}

function handleMobileVisibilityChange() {
  if (globalThis.isMobile && document.hidden && globalThis.sessionUser && !isLoggingOut) {
    isLoggingOut = true;
    sendLogoutMessage();
  }
}

function handleMobilePageHide() {
  if (globalThis.isMobile && globalThis.sessionUser && !isLoggingOut) {
    isLoggingOut = true;
    sendLogoutMessage();
  }
}

function handleMobileBeforeUnload() {
  if (globalThis.isMobile && globalThis.sessionUser && !isLoggingOut) {
    isLoggingOut = true;
    sendLogoutMessage();
  }
}

function handleMobileFreeze() {
  if (globalThis.isMobile && globalThis.sessionUser && !isLoggingOut) {
    isLoggingOut = true;
    sendLogoutMessage();
  }
}

function handleMobileResume() {
  if (globalThis.isMobile) {
    isLoggingOut = false;
    isPageHidden = false;
    cancelSessionCleanup();
    heartbeatMissed = 0;
  }
}

function canRequestCleanup() {
  return (Date.now() - lastCleanupRequest) >= CLEANUP_COOLDOWN;
}

function scheduleSessionCleanup(reason, delay) {
  if (!canRequestCleanup()) return;
  if (sessionCleanupTimeout) clearTimeout(sessionCleanupTimeout);
  sessionCleanupTimeout = setTimeout(function () {
    if (globalThis.sessionUser && !isLoggingOut && isPageHidden) {
      lastCleanupRequest = Date.now();
      sendLogoutMessage();
    }
  }, delay || 30000);
}

function cancelSessionCleanup() {
  if (sessionCleanupTimeout) {
    clearTimeout(sessionCleanupTimeout);
    sessionCleanupTimeout = null;
  }
}

function startHeartbeatMonitoring() {
  var interval = setInterval(function () {
    if (isLoggingOut) return;
    heartbeatMissed++;
    if (heartbeatMissed >= MAX_HEARTBEAT_MISSES && isPageHidden && canRequestCleanup()) {
      scheduleSessionCleanup("heartbeat_failure");
    }
  }, 30000);
  globalThis.stemHeartbeatCheckInterval = interval;
}

function stopHeartbeatMonitoring() {
  if (globalThis.stemHeartbeatCheckInterval) {
    clearInterval(globalThis.stemHeartbeatCheckInterval);
    globalThis.stemHeartbeatCheckInterval = null;
  }
}
