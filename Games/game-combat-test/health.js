/*
Health Behavior
Manages health points and visualizes health bar using CSS3D.

attributes = {
    maxHealth: number, // maximum health points (default: 100)
    currentHealth: number, // starting health points (default: maxHealth)
    isScreenUI: boolean, // true = fixed HUD, false = floating above object
    uiOffset: number, // vertical offset for floating health bar (default: 1.2)
    showUI: boolean, // whether to show health bar (default: true)
    healthBarWidth: number, // width of health bar UI container
    destroyOnDeath: boolean // whether to remove object on zero health (default: true)
}
*/

const script = this;

const EVENTS = {
    DAMAGE: 'health:damage',
    HEAL: 'health:heal',
    DEATH: 'health:death',
    HEALTH_CHANGED: 'health:changed'
};

const defaults = {
    maxHealth: 100,
    isScreenUI: false,
    uiOffset: 1.2,
    showUI: true,
    healthBarWidth: 80,
    destroyOnDeath: true
};

let gameManager;
let currentHealth = 100;
let maxHealth = 100;

// UI Elements
let healthUiMesh; // For world space
let healthUiContainer; // For screen space
let healthRootElement;
let healthFillElement;
let healthTextElement;

script.init = function(game) {
    gameManager = game;
    
    maxHealth = script.attributes.maxHealth ?? defaults.maxHealth;
    currentHealth = script.attributes.currentHealth ?? maxHealth;

    if (script.attributes.showUI !== false) {
        if (script.attributes.isScreenUI) {
            createScreenUi();
        } else {
            createWorldUi();
        }
    }
}

script.dispose = function() {
    disposeUi();
}

script.update = function(deltaTime) {
    if (healthUiMesh) {
        updateUiPosition();
    }
}

script.onEvent = function(msg, data) {
    if (msg === EVENTS.DAMAGE) {
        takeDamage(data.damage);
    } else if (msg === EVENTS.HEAL) {
        heal(data.amount);
    }
}

script.onAttributesUpdated = function() {
    maxHealth = script.attributes.maxHealth ?? defaults.maxHealth;
    if (currentHealth > maxHealth) {
        currentHealth = maxHealth;
    }
    updateHealthUi();
}

function takeDamage(amount) {
    if (amount <= 0 || currentHealth <= 0) return;

    currentHealth -= amount;
    if (currentHealth < 0) currentHealth = 0;

    notifyHealthChanged();

    if (currentHealth <= 0) {
        die();
    }
}

function heal(amount) {
    if (amount <= 0 || currentHealth <= 0) return;

    currentHealth += amount;
    if (currentHealth > maxHealth) currentHealth = maxHealth;

    notifyHealthChanged();
}

function notifyHealthChanged() {
    updateHealthUi();
    
    gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, EVENTS.HEALTH_CHANGED, {
        current: currentHealth,
        max: maxHealth
    });
}

function die() {
    gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, EVENTS.DEATH, {});

    if (script.attributes.destroyOnDeath !== false) {
		gameManager.removeObject(script.target);
    }
}

// UI Functions

function createWorldUi() {
    if (typeof CSS3DObject === 'undefined') {
        console.error('Health UI: CSS3DObject is not defined.');
        return;
    }

    const barWidth = script.attributes.healthBarWidth ?? defaults.healthBarWidth;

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

    createCommonElements();

    healthUiMesh = new CSS3DObject(healthRootElement);
    healthUiMesh.scale.set(0.015, 0.015, 0.015);
    gameManager.scene?.add(healthUiMesh);
    
    // Disable camera collision for UI
    healthUiMesh.traverse(child => child.userData.disableCameraCollision = true);

    updateHealthUi();
}

function createScreenUi() {
    const barWidth = script.attributes.healthBarWidth ?? defaults.healthBarWidth;

    healthUiContainer = document.createElement('div');
    healthUiContainer.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'left:50%',
        'transform:translateX(-50%)',
        'z-index:1000',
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

    const container = (gameManager && gameManager.app && gameManager.app.container) || document.body;
    container.appendChild(healthUiContainer);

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
    if (!healthUiMesh) return;

    const camera = gameManager.camera;
    if (!camera) return;

    const basePos = new THREE.Vector3();
    script.target.getWorldPosition(basePos);

    const offset = script.attributes.uiOffset ?? defaults.uiOffset;
    healthUiMesh.position.copy(basePos);
    healthUiMesh.position.y += offset;
    healthUiMesh.lookAt(camera.position);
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
