let game;
let player;
let sessionCleanupTimeout;
let isLoggingOut = false;
let heartbeatMissed = 0;
const MAX_HEARTBEAT_MISSES = 3;
let lastCleanupRequest = 0;
const CLEANUP_COOLDOWN = 60000;
let isPageHidden = false;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
    player = _game.player;
    // Attach browser close/tab close detection
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("unload", handleUnload);
    window.addEventListener("pagehide", handlePageHide);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    
    if (globalThis.isMobile) {
        window.addEventListener("blur", handleMobileBlur);
        window.addEventListener("focus", handleMobileFocus);
        document.addEventListener("visibilitychange", handleMobileVisibilityChange);
        window.addEventListener("pagehide", handleMobilePageHide);
        
        // iOS Safari specific
        window.addEventListener("beforeunload", handleMobileBeforeUnload);
        
        // Android Chrome specific
        document.addEventListener("freeze", handleMobileFreeze);
        document.addEventListener("resume", handleMobileResume);
    }
    
    startHeartbeatMonitoring();
};

// Cleanup session management
this.cleanup = function() {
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
};

function sendLogoutMessage() {
    if (globalThis.userModel && player && player.userData && player.userData.sendWsMessage) {
        player.userData.sendWsMessage("api:user:logout", {}, null, globalThis.userModel._id);
    }
}

function handleBeforeUnload(event) {
    if (isLoggingOut) return;
    
    if (globalThis.userModel) {
        isLoggingOut = true;
        try {
            sendLogoutMessage();
            
            const startTime = Date.now();
            while (Date.now() - startTime < 100) {
            }
        } catch (error) {
            //console.warn("Failed to send logout message:", error);
        }
    }
}

function handleUnload() {
    // Cleanup on unload
}

function handlePageHide(event) {
    isPageHidden = true;
    if (event.persisted) {
        const delay = globalThis.isMobile ? 60000 : 120000;
        scheduleSessionCleanup("page_cached", delay);
    } else {
        handleBeforeUnload(event);
    }
}

function handleVisibilityChange() {
    if (document.hidden) {
        isPageHidden = true;
        const delay = globalThis.isMobile ? 90000 : 180000;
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
    if (globalThis.isMobile) {
        if (document.hidden) {
            if (globalThis.userModel && !isLoggingOut) {
                isLoggingOut = true;
                sendLogoutMessage();
            }
        }
    }
}

function handleMobilePageHide(event) {
    if (globalThis.isMobile) {
        if (globalThis.userModel && !isLoggingOut) {
            isLoggingOut = true;
            sendLogoutMessage();
        }
    }
}

function handleMobileBeforeUnload(event) {
    if (globalThis.isMobile) {
        if (globalThis.userModel && !isLoggingOut) {
            isLoggingOut = true;
            sendLogoutMessage();
        }
    }
}

function handleMobileFreeze() {
    if (globalThis.isMobile) {
        if (globalThis.userModel && !isLoggingOut) {
            isLoggingOut = true;
            sendLogoutMessage();
        }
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
    const now = Date.now();
    return (now - lastCleanupRequest) >= CLEANUP_COOLDOWN;
}

function scheduleSessionCleanup(reason = "inactivity", delay = 30000) {
    if (!canRequestCleanup()) {
        return;
    }
    
    if (sessionCleanupTimeout) {
        clearTimeout(sessionCleanupTimeout);
    }
    
    sessionCleanupTimeout = setTimeout(() => {
        if (globalThis.userModel && !isLoggingOut && isPageHidden) {
            lastCleanupRequest = Date.now();
            sendLogoutMessage();
        }
    }, delay);
}

function cancelSessionCleanup() {
    if (sessionCleanupTimeout) {
        clearTimeout(sessionCleanupTimeout);
        sessionCleanupTimeout = null;
    }
}

function startHeartbeatMonitoring() {
    const heartbeatCheckInterval = setInterval(() => {
        if (!isLoggingOut) {
            heartbeatMissed++;
            if (heartbeatMissed >= MAX_HEARTBEAT_MISSES) {
                if (isPageHidden && canRequestCleanup()) {
                    scheduleSessionCleanup("heartbeat_failure");
                }
            }
        }
    }, 30000);
    
    globalThis.heartbeatCheckInterval = heartbeatCheckInterval;
}

function stopHeartbeatMonitoring() {
    if (globalThis.heartbeatCheckInterval) {
        clearInterval(globalThis.heartbeatCheckInterval);
        globalThis.heartbeatCheckInterval = null;
    }
}
