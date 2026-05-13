/*
attributes = {
    duration: number,        // Time in seconds the player needs to stay in the zone (default: 3.0)
    text: string,            // Text to display above the progress bar (default: "Activating...")
    events: string[],        // Array of event names to dispatch locally (default: ["teleport:activate"])
    color: string            // Color of the progress bar (default: "#00aaff")
}
*/

const script = this;

const defaults = {
    duration: 3.0,
    text: "Activating...",
    events: [],
    color: "#00aaff"
};

let gameManager = null;
let timer = 0;
let uiContainer = null;
let progressBar = null;
let textLabel = null;
let isComplete = false;
let cooldownTimer = 0;

const box = new THREE.Box3();
const playerPos = new THREE.Vector3();

script.init = function(game) {
    gameManager = game;
    createUI();
};

script.dispose = function() {
    removeUI();
    gameManager = null;
};

script.update = function(deltaTime) {
    if (!gameManager?.player || !script.target) return;

    if (cooldownTimer > 0) {
        cooldownTimer -= deltaTime;
        if (cooldownTimer <= 0) {
            timer = 0; // Reset timer when cooldown finished
        }
        return;
    }

    // Update object bounding box bounding box
    box.setFromObject(script.target);
    
    // Get player's world position
    gameManager.player.getWorldPosition(playerPos);
    
    // playerPos is usually at the feet. Increase Y slightly to ensure it's inside the standard bounding boxes.
    playerPos.y += 1.0; 

    // Check if player is inside bounds
    const isInside = box.containsPoint(playerPos);

    if (isInside) {
        timer += deltaTime;
        const duration = script.attributes?.duration ?? defaults.duration;

        if (timer >= duration && !isComplete) {
            isComplete = true;
            timer = duration;
            updateUI(1.0);
            triggerEvent();
            
            // Set a cooldown to prevent instant re-triggering
            cooldownTimer = 2.0; 
            hideUI();
        } else if (!isComplete) {
            updateUI(timer / duration);
            showUI();
        }
    } else {
        // Player stepped out, reset progress
        timer = 0;
        isComplete = false;
        hideUI();
    }
};

function triggerEvent() {
    const eventsToSend = script.attributes?.events;
    if (!eventsToSend || !Array.isArray(eventsToSend) || eventsToSend.length === 0) {
        return;
    }
    
    for (const eventName of eventsToSend) {
        gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, eventName, {
            player: gameManager.player,
            source: script,
        });
    }
}

function createUI() {
    if (uiContainer) return;

    // Main container
    uiContainer = document.createElement('div');
    uiContainer.style.position = 'fixed';
    uiContainer.style.bottom = '15%';
    uiContainer.style.left = '50%';
    uiContainer.style.transform = 'translateX(-50%)';
    uiContainer.style.width = '300px';
    uiContainer.style.display = 'none';
    uiContainer.style.flexDirection = 'column';
    uiContainer.style.alignItems = 'center';
    uiContainer.style.gap = '8px';
    uiContainer.style.zIndex = '9999';
    uiContainer.style.pointerEvents = 'none'; // So it doesn't block mouse clicks
    uiContainer.style.fontFamily = 'system-ui, sans-serif';

    // Text Label
    textLabel = document.createElement('div');
    textLabel.style.color = '#ffffff';
    textLabel.style.fontSize = '18px';
    textLabel.style.fontWeight = 'bold';
    textLabel.style.textShadow = '0px 2px 4px rgba(0,0,0,0.8)';
    
    // Progress bar background
    const barBg = document.createElement('div');
    barBg.style.width = '100%';
    barBg.style.height = '14px';
    barBg.style.backgroundColor = 'rgba(0,0,0,0.5)';
    barBg.style.borderRadius = '7px';
    barBg.style.overflow = 'hidden';
    barBg.style.border = '2px solid rgba(255,255,255,0.3)';
    barBg.style.boxShadow = '0px 2px 4px rgba(0,0,0,0.5)';

    // The actual progress bar
    progressBar = document.createElement('div');
    progressBar.style.width = '0%';
    progressBar.style.height = '100%';
    progressBar.style.transition = 'width 0.1s linear';
    
    barBg.appendChild(progressBar);
    uiContainer.appendChild(textLabel);
    uiContainer.appendChild(barBg);
    
    document.body.appendChild(uiContainer);
}

function updateUI(progress) {
    if (!uiContainer) return;
    
    const text = script.attributes?.text ?? defaults.text;
    const color = script.attributes?.color ?? defaults.color;
    
    textLabel.innerText = text;
    progressBar.style.backgroundColor = color;
    
    // Clamp between 0 and 100
    const percentage = Math.min(Math.max(progress * 100, 0), 100);
    progressBar.style.width = `${percentage}%`;
}

function showUI() {
    if (uiContainer && uiContainer.style.display !== 'flex') {
        uiContainer.style.display = 'flex';
    }
}

function hideUI() {
    if (uiContainer && uiContainer.style.display !== 'none') {
        uiContainer.style.display = 'none';
    }
}

function removeUI() {
    if (uiContainer && uiContainer.parentElement) {
        uiContainer.parentElement.removeChild(uiContainer);
    }
    uiContainer = null;
    textLabel = null;
    progressBar = null;
}
