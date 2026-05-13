/*
attributes = {
    raidName: string,           // Name of the raid for store (default: "Boss Raid")
    raidPrefix: string,         // Prefix for global events and store key (default: "raid")
    activeDuration: number,     // Duration of the raid in minutes (default: 5.0)
    cooldownDuration: number,   // Cooldown time between raids in minutes (default: 10.0)
    timeOffset: number,         // Offset in minutes to stagger raids (default: 0)
    activeText: string,         // Text when raid is active (default: "Ends in")
    cooldownText: string,       // Text when raid is in cooldown (default: "Starts in")
    warningTime: number,        // Minutes before end to show warning color (default: 0.25)
    normalColor: string,        // (default: "#ffffff")
    warningColor: string,       // (default: "#ff0000")
    cooldownColor: string       // (default: "#aaaaaa")
}
*/

const script = this;

const defaults = {
    raidName: "Boss Raid",
    raidPrefix: "raid",
    activeDuration: 5.0,
    cooldownDuration: 10.0,
    timeOffset: 0.0,
    activeText: "Ends in",
    cooldownText: "Starts in",
    warningTime: 0.25,
    normalColor: "#ffffff",
    warningColor: "#ff0000",
    cooldownColor: "#aaaaaa"
};

let gameManager = null;
let uiContainer = null;
let textLabel = null;

let isPlayerInZone = false;
let eventTokens = [];
let raidPrefix = null;

const raid = {
    id: "",
    name: "",
    config: {
        activeMs: 0,
        cooldownMs: 0,
        offsetMs: 0
    },
    currentlyActiveState: null,
    
    getState: function() {
        const cycleLength = this.config.activeMs + this.config.cooldownMs;
        const currentTime = Date.now() - this.config.offsetMs; 
        const cyclePosition = currentTime % cycleLength;

        const isActive = cyclePosition < this.config.activeMs;
        const timeRemainingMs = isActive 
            ? (this.config.activeMs - cyclePosition) 
            : (cycleLength - cyclePosition);

        return {
            isActive: isActive,
            timeRemainingSeconds: timeRemainingMs / 1000,
            status: isActive ? 'in_progress' : 'waiting'
        };
    }
};

script.init = function (game) {
    gameManager = game;
    createUI();

    raidPrefix = script.attributes?.raidPrefix ?? defaults.raidPrefix;

    raid.id = raidPrefix;
    raid.name = script.attributes?.raidName ?? defaults.raidName;
    raid.config.activeMs = (script.attributes?.activeDuration ?? defaults.activeDuration) * 60000;
    raid.config.cooldownMs = (script.attributes?.cooldownDuration ?? defaults.cooldownDuration) * 60000;
    raid.config.offsetMs = (script.attributes?.timeOffset ?? defaults.timeOffset) * 60000;

    script.erth.store.set(raidPrefix, raid);

    // Subscribe to global enter/exit events for the raid zone
    eventTokens.push(EventBus.instance.subscribe(`${raidPrefix}:enter`, onZoneEnter));
    eventTokens.push(EventBus.instance.subscribe(`${raidPrefix}:exit`, onZoneExit));
    eventTokens.push(EventBus.instance.subscribe('player:kill', onPlayerKill));
};

script.dispose = function () {
    eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
    eventTokens = [];

    removeUI();
    gameManager = null;
};

function onZoneEnter(msg, data) {
    if (data && data.player && data.player !== gameManager.player) return;
    
    isPlayerInZone = true;
    showUI();
    
    checkStateTransition(true); 
}

function onZoneExit(msg, data) {
    if (data && data.player && data.player !== gameManager.player) return;
    
    isPlayerInZone = false;
    hideUI();
}

function onPlayerKill(msg, data) {
    if (data && data.player && data.player !== gameManager.player) return;
    
    if (isPlayerInZone) {
        EventBus.instance.send(`${raidPrefix}:exit`, { player: gameManager.player });
    }
}

script.update = function (deltaTime) {
    checkStateTransition(false);

    if (isPlayerInZone) {
        updateUI();
    }
};

function checkStateTransition(forceDispatch = false) {
    const state = raid.getState();
    
    if (raid.currentlyActiveState !== state.isActive || forceDispatch) {
        const wasActive = raid.currentlyActiveState;
        raid.currentlyActiveState = state.isActive;
        
        const eventName = state.isActive ? `${raidPrefix}:start` : `${raidPrefix}:end`;

        EventBus.instance.send(eventName, {
            source: script,
            raidName: raid.name,
            timeRemaining: state.timeRemainingSeconds
        });

        if (wasActive === true && state.isActive === false && isPlayerInZone && !forceDispatch) {
            EventBus.instance.send('player:kill', {
                source: script,
                player: gameManager.player
            });
        }
    }
}

// --- UI Methods --- //

function createUI() {
    if (uiContainer) return;
    uiContainer = document.createElement('div');
    uiContainer.style.position = 'fixed';
    uiContainer.style.top = '15%';
    uiContainer.style.left = '50%';
    uiContainer.style.transform = 'translateX(-50%)';
    uiContainer.style.display = 'none';
    uiContainer.style.flexDirection = 'column';
    uiContainer.style.alignItems = 'center';
    uiContainer.style.zIndex = '9999';
    uiContainer.style.pointerEvents = 'none';
    uiContainer.style.fontFamily = 'system-ui, sans-serif';

    textLabel = document.createElement('div');
    textLabel.style.color = '#ffffff';
    textLabel.style.fontSize = '32px';
    textLabel.style.fontWeight = 'bold';
    textLabel.style.textShadow = '0px 2px 4px rgba(0,0,0,0.8)';
    textLabel.style.textAlign = 'center';

    uiContainer.appendChild(textLabel);
    document.body.appendChild(uiContainer);
}

function updateUI() {
    if (!uiContainer) return;
    
    const state = raid.getState();
    const activeText = script.attributes?.activeText ?? defaults.activeText;
    const cooldownText = script.attributes?.cooldownText ?? defaults.cooldownText;
    const warningTimeSec = (script.attributes?.warningTime ?? defaults.warningTime) * 60;
    const normalColor = script.attributes?.normalColor ?? defaults.normalColor;
    const warningColor = script.attributes?.warningColor ?? defaults.warningColor;
    const cooldownColor = script.attributes?.cooldownColor ?? defaults.cooldownColor;

    const totalSeconds = Math.ceil(state.timeRemainingSeconds);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    const timeStr = m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `${s}`;

    if (state.isActive) {
        textLabel.innerText = activeText ? `${activeText} ${timeStr}` : timeStr;
        textLabel.style.color = state.timeRemainingSeconds <= warningTimeSec ? warningColor : normalColor;
    } else {
        textLabel.innerText = cooldownText ? `${cooldownText} ${timeStr}` : timeStr;
        textLabel.style.color = cooldownColor;
    }
}

function showUI() {
    if (uiContainer) uiContainer.style.display = 'flex';
}

function hideUI() {
    if (uiContainer) uiContainer.style.display = 'none';
}

function removeUI() {
    if (uiContainer && uiContainer.parentElement) {
        uiContainer.parentElement.removeChild(uiContainer);
    }
    uiContainer = null;
}
