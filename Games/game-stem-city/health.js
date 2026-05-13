/*
Health Behavior
Manages health points and visualizes health bar using CSS3D.

attributes = {
    maxHealth: number, // maximum health points (default: 100)
    currentHealth: number, // starting health points (default: maxHealth)
    isScreenUI: boolean, // true = fixed HUD, false = floating above object
    uiOffset: number, // vertical offset for floating health bar (default: 1.2)
    positionX: number, // screen HUD only: horizontal % 0–100 (default: 50, centered)
    positionY: number, // screen HUD only: vertical % 0–100 (default: 94, near bottom)
    showUI: boolean, // whether to show health bar (default: true)
    hideDelay: number, // if > 0, world UI is hidden until damage is taken, then auto-hides after N seconds (default: 0 = always visible)
    healthBarWidth: number, // width of health bar UI container
    destroyOnDeath: boolean // whether to remove object on zero health (default: true)
}
*/

const script = this;

const EVENTS = {
    DAMAGE: 'health:damage',
    HEAL: 'health:heal',
    DEATH: 'health:death',
    HEALTH_CHANGED: 'health:changed',
    MISSIONPROGRESS: "mission:progress",
};

const defaults = {
    maxHealth: 100,
    isScreenUI: false,
    uiOffset: 1.2,
    positionX: 50,
    positionY: 5,
    showUI: true,
    hideDelay: 0,
    healthBarWidth: 80,
    destroyOnDeath: true
};

let gameManager;
let currentHealth = 100;
let maxHealth = 100;
let hideTimer = 0; // countdown until UI is hidden again (0 = not counting)
let worldUiVisible = true;

const registeredEvents = [];
let onPlayerAddedListener = undefined;

// UI Elements
let healthUiContainer; // For both world and screen UI
let healthUiMesh; // unused, kept for legacy disposal path
let healthRootElement;
let healthFillElement;
let healthTextElement;

function tryParseJson(value) {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (!trimmed || trimmed === "undefined" || trimmed === "null") return null;
    try {
        return JSON.parse(trimmed);
    } catch (_error) {
        return null;
    }
}

script.init = function (game) {
    gameManager = game;

    maxHealth = script.attributes.maxHealth ?? defaults.maxHealth;
    currentHealth = script.attributes.currentHealth ?? maxHealth;

    if (script.attributes.showUI !== false) {
        if (script.attributes.isScreenUI) {
            createScreenUi();
        } else {
            createWorldUi();
            // Hide initially if hideDelay > 0, show always if hideDelay = 0
            const hideDelay = script.attributes.hideDelay ?? defaults.hideDelay;
            setUiVisible(hideDelay === 0);
        }
    }
}

script.onStart = function () {
    setListeners();
    console.error("HEALTH UPDATE!!!");
};

function setListeners() {
    onPlayerAddedListener = gameManager.multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
    registeredEvents.push(EventBus.instance.subscribe("game.loginSuccess", onLoginSuccess));
}

function onPlayerAdded() {
    if (!gameManager.multiplayerState.isHost()) return;
    const healthData = {
        health: currentHealth,
        isDead: currentHealth <= 0,
    }
    sendHealthUpdate('host', 'updateHealth', healthData);
}

function onLoginSuccess(event, data) {
    tryInitialSyncOnMultiplayer();
}

function tryInitialSyncOnMultiplayer() {
    if (!gameManager.multiplayerState || gameManager.multiplayerState.isHost()) return;
    const data = gameManager.multiplayerState.getBehaviorData(script.target, script.id, "host:updateHealth");
    const syncData = tryParseJson(data);
    if (syncData) {
        updateHealthFromMultiplayerData(syncData);
    }
}

script.dispose = function () {
    disposeUi();
    removeListeners();
}

function removeListeners() {
    if (onPlayerAddedListener) {
        gameManager.multiplayerState?.removeOnPlayerAddedListener(onPlayerAddedListener);
        onPlayerRemovedListener = undefined;
    }

    for (const e of registeredEvents) {
        EventBus.instance.unsubscribe(e);
    }
}

script.update = function (deltaTime) {
    if (healthUiContainer && !script.attributes.isScreenUI) {
        updateUiPosition();
    }

    if (hideTimer > 0) {
        hideTimer -= deltaTime;
        if (hideTimer <= 0) {
            hideTimer = 0;
            setUiVisible(false);
        }
    }
}

// Update is Host -> everyone,
// If the one that updates is the Client, it will be:
// Client -> Host -> everyone to keep the host as the source of truth
script.onStateUpdated = function (key, value) {
    if (gameManager.multiplayerState.isHost()) {
        // from client to host
        if (key === `client:updateHealth`) {
            const data = tryParseJson(value);
            if (!data) return;
            applyHealthChangeFromData(data);
        }
    } else {
        // from host to client
        if (key === `host:updateHealth`) {
            const data = tryParseJson(value);
            if (!data) return;
            updateHealthFromMultiplayerData(data);
        }
    }
}

script.onEvent = function (msg, data) {
    if (msg !== EVENTS.DAMAGE && msg !== EVENTS.HEAL) return;

    const updateHost = script.target.variable !== "Player" && gameManager.multiplayerState && !gameManager.multiplayerState.isHost();

    if (updateHost) {
        // currently only passes damage and/or heal ammount
        // If attacker is needed to be passed, 
        // only pass the UUID to prevent circular JSON error
        const healthData = {
            damage: data.damage ?? 0,
            amount: data.amount ?? 0,
        }
        sendHealthUpdate('client', msg, data);
    } else {
        const healthData = {
            ...data,
            msg,
        };
        applyHealthChangeFromData(healthData);
    }
}

/**
 * Apply Health Change (like damage and heal). Will call functions that will COMPUTE the health based on the damage or heal
 * @param {*} data - contains the damage or heal to apply to the current health
 */
function applyHealthChangeFromData(data) {
    if (data.msg === EVENTS.DAMAGE) {
        takeDamage(data.damage);
    } else if (data.msg === EVENTS.HEAL) {
        heal(data.amount);
    }
}

/**
 * Updates the health value DIRECTLY, and will call die() if owner is already dead
 * @param {*} data - contains current health and if the owner is dead
 */
function updateHealthFromMultiplayerData(data) {
    currentHealth = data.health;

    // For additional effect, comment out for now...
    // if (data.msg === EVENTS.DAMAGE) {
    // } else if (data.msg === EVENTS.HEAL) {
    // }

    if (data.isDead) {
        die(false);
    } else {
        notifyHealthChanged();
    }
}

function sendHealthUpdate(senderType, msg, data) {
    const healthData = {
        ...data,
        event: msg,
    }
    gameManager.multiplayerState.setBehaviorData(script.target, script.id, `${senderType}:updateHealth`, JSON.stringify(healthData));
}

script.onAttributesUpdated = function () {
    maxHealth = script.attributes.maxHealth ?? defaults.maxHealth;
    if (currentHealth > maxHealth) {
        currentHealth = maxHealth;
    }
    updateHealthUi();
    if (script.attributes.isScreenUI && healthUiContainer) {
        applyScreenHudPosition();
    }
}

function readPercentAttr(key, defaultValue) {
    const raw = script.attributes && script.attributes[key];
    const n = raw != null ? Number(raw) : NaN;
    if (!Number.isFinite(n)) return defaultValue;
    return Math.max(0, Math.min(100, n));
}

function applyScreenHudPosition() {
    if (!healthUiContainer || !script.attributes.isScreenUI) return;
    const x = readPercentAttr("positionX", defaults.positionX);
    const y = readPercentAttr("positionY", defaults.positionY);
    healthUiContainer.style.left = x + "%";
    healthUiContainer.style.top = y + "%";
}

function takeDamage(amount) {
    console.warn(`[Health] Taking damage: ${amount} on ${script.target?.name || 'unknown object'}`);
    if (amount <= 0 || currentHealth <= 0) return;

    currentHealth -= amount;
    if (currentHealth < 0) currentHealth = 0;

    const hideDelay = script.attributes.hideDelay ?? defaults.hideDelay;
    if (hideDelay > 0 && healthUiContainer) {
        setUiVisible(true);
        hideTimer = hideDelay;
    }

    notifyHealthChanged();

    // Update before die() to prevent object getting removed before the MP update is sent
    // Currently, for none players only
    if (script.target.variable !== "Player" && gameManager.multiplayerState && gameManager.multiplayerState.isHost()) {
        const healthData = {
            health: currentHealth,
            isDead: currentHealth <= 0,
        }
        sendHealthUpdate('host', EVENTS.DAMAGE, healthData);
    }

    if (currentHealth <= 0) {
        die();
    }
}

function heal(amount) {
    console.warn(`[Health] Healing: ${amount} on ${script.target?.name || 'unknown object'}`);
    if (amount <= 0 || currentHealth <= 0) return;

    currentHealth += amount;
    if (currentHealth > maxHealth) currentHealth = maxHealth;

    notifyHealthChanged();

    if (script.target.variable !== "Player" && gameManager.multiplayerState && gameManager.multiplayerState.isHost()) {
        const healthData = {
            health: currentHealth,
            isDead: false,
        }
        sendHealthUpdate('host', EVENTS.DAMAGE, healthData);
    }
}

function notifyHealthChanged() {
    updateHealthUi();

    gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, EVENTS.HEALTH_CHANGED, {
        current: currentHealth,
        max: maxHealth
    });
}

function die(updateMission = true) {
    gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, EVENTS.DEATH, {});

    if (script.attributes.destroyOnDeath !== false) {
        gameManager.removeObject(script.target);
    }

    if (!updateMission) return;

    const MODETYPE = script.erth.store.get("mission:modeType");
    const MISSIONTYPE = script.erth.store.get("mission:missionType");

    const progressData = {
        modeType: MODETYPE.EXTRACTION,
        missionType: MISSIONTYPE.KILL,
        tags: script.target.userData.tags,
        newProgress: 1,
    }

    EventBus.instance.send(EVENTS.MISSIONPROGRESS, progressData);
    console.warn("[Mission Update] Mission Progress Data:", progressData);
}

// UI Functions

function createWorldUi() {
    const barWidth = script.attributes.healthBarWidth ?? defaults.healthBarWidth;

    healthUiContainer = document.createElement('div');
    healthUiContainer.style.cssText = [
        'position:fixed',
        'z-index:90',
        'pointer-events:none',
        'transform:translate(-50%, -100%)'
    ].join(';');

    healthRootElement = document.createElement('div');
    healthRootElement.style.cssText = [
        'position:relative',
        'display:flex',
        'flex-direction:column',
        'align-items:center',
        'width:' + barWidth + 'px',
        'height:24px',
        'border:2px solid #ffffff',
        'border-radius:12px',
        'overflow:hidden',
        'background:rgba(0,0,0,0.5)',
        'pointer-events:none'
    ].join(';');

    healthUiContainer.appendChild(healthRootElement);
    createCommonElements();

    const container = (gameManager && gameManager.app && gameManager.app.container) || document.body;
    container.appendChild(healthUiContainer);

    updateHealthUi();
}

function createScreenUi() {
    const barWidth = script.attributes.healthBarWidth ?? defaults.healthBarWidth;

    healthUiContainer = document.createElement('div');
    const px = readPercentAttr("positionX", defaults.positionX);
    const py = readPercentAttr("positionY", defaults.positionY);
    healthUiContainer.style.cssText = [
        'position:fixed',
        'left:' + px + '%',
        'top:' + py + '%',
        'transform:translate(-50%, -50%)',
        'z-index:90',
        'pointer-events:none'
    ].join(';');

    healthRootElement = document.createElement('div');
    healthRootElement.style.cssText = [
        'position:relative',
        'display:flex',
        'flex-direction:column',
        'align-items:center',
        'width:' + barWidth + 'px',
        'height:24px',
        'border:2px solid #ffffff',
        'border-radius:12px',
        'overflow:hidden',
        'background:rgba(0,0,0,0.5)',
        'box-shadow: 0 0 10px rgba(0,0,0,0.5)'
    ].join(';');

    healthUiContainer.appendChild(healthRootElement);
    createCommonElements();

    // Font size and line height unified
    if (healthTextElement) {
        healthTextElement.style.fontSize = '14px';
        healthTextElement.style.lineHeight = '24px';
    }

    document.body.appendChild(healthUiContainer);

    updateHealthUi();
}

function createCommonElements() {
    healthFillElement = document.createElement('div');
    healthFillElement.style.cssText = [
        'position:absolute',
        'top:0',
        'left:0',
        'height:100%',
        'width:100%',
        'background:#42f54e',
        'transition:width 0.2s ease-out'
    ].join(';');
    healthRootElement.appendChild(healthFillElement);

    healthTextElement = document.createElement('div');
    healthTextElement.style.cssText = [
        'position:relative',
        'font-family:sans-serif',
        'font-size:14px',
        'color:white',
        'font-weight:bold',
        'text-shadow:1px 1px 1px black',
        'line-height:24px'
    ].join(';');
    healthRootElement.appendChild(healthTextElement);
}

function updateHealthUi() {
    if (!healthFillElement) return;

    const percentage = (currentHealth / maxHealth) * 100;
    healthFillElement.style.width = percentage + '%';

    // Change color based on health
    if (percentage < 25) {
        healthFillElement.style.background = '#f54242'; // Red
    } else if (percentage < 50) {
        healthFillElement.style.background = '#f5e342'; // Yellow
    } else {
        healthFillElement.style.background = '#42f54e'; // Green
    }

    if (healthTextElement) {
        healthTextElement.textContent = Math.ceil(currentHealth) + ' / ' + maxHealth;
    }
}

function updateUiPosition() {
    if (!healthUiContainer) return;

    const camera = gameManager.camera;
    if (!camera) return;

    const basePos = new THREE.Vector3();
    script.target.getWorldPosition(basePos);

    const offset = script.attributes.uiOffset ?? defaults.uiOffset;
    basePos.y += offset;

    basePos.project(camera);

    // Hide if behind camera
    if (basePos.z > 1) {
        healthUiContainer.style.display = 'none';
        return;
    }

    if (!worldUiVisible) return;

    const canvas = gameManager.renderer?.domElement;
    const rect = canvas
        ? canvas.getBoundingClientRect()
        : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };

    const x = (basePos.x * 0.5 + 0.5) * rect.width + rect.left;
    const y = (-basePos.y * 0.5 + 0.5) * rect.height + rect.top;

    healthUiContainer.style.display = 'block';
    healthUiContainer.style.left = x + 'px';
    healthUiContainer.style.top = y + 'px';
}

function disposeUi() {
    if (healthUiMesh && gameManager.scene) {
        gameManager.scene.remove(healthUiMesh);
        healthUiMesh = null;
    }
    if (healthUiContainer) {
        if (healthUiContainer.parentNode) {
            healthUiContainer.parentNode.removeChild(healthUiContainer);
        }
        healthUiContainer = null;
    }
}

function setUiVisible(visible) {
    worldUiVisible = visible;
    if (script.attributes.isScreenUI) {
        if (healthRootElement) {
            healthRootElement.style.display = visible ? 'flex' : 'none';
        }
    } else {
        if (healthUiContainer) {
            healthUiContainer.style.display = visible ? 'block' : 'none';
        }
    }
}
