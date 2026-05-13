/*
attributes = {
    raidPrefix: string,         // Prefix for the raid in the store (default: "raid")
    showDistance: number,       // Distance to show the floating UI (default: 15)
    verticalOffset: number,     // Vertical offset of the UI (default: 2.0)
    activeText: string,         // (default: "Ends in")
    cooldownText: string,       // (default: "Starts in")
    warningTime: number,        // (default: 0.25)
    normalColor: string,        // (default: "#ffffff")
    warningColor: string,       // (default: "#ff0000")
    cooldownColor: string       // (default: "#aaaaaa")
}
*/

const script = this;

const SPRITE_HEIGHT = 0.4;
const defaults = {
    raidPrefix: "raid",
    showDistance: 15,
    verticalOffset: 2.5, // Сделаем чуть выше дефолтного interactable (1.5), чтобы они не наслаивались
    activeText: "Ends in",
    cooldownText: "Starts in",
    warningTime: 0.25,
    normalColor: "#ffffff",
    warningColor: "#ff0000",
    cooldownColor: "#aaaaaa"
};

let gameManager = null;
let textMesh = null;
let lastRenderedText = "";
let lastRenderedColor = "";
let wasActive = null;

const pPos = new THREE.Vector3();
const tPos = new THREE.Vector3();
const labelPos = new THREE.Vector3();

script.init = function(game) {
    gameManager = game;
};

script.dispose = function() {
    if (textMesh) {
        gameManager?.scene?.remove(textMesh);
        textMesh.material?.map?.dispose();
        textMesh.material?.dispose();
        textMesh = null;
    }
    gameManager = null;
};

script.update = function(deltaTime) {
    if (!gameManager || !script.target) return;

    const raidPrefix = script.attributes?.raidPrefix ?? defaults.raidPrefix;
    
    // Пытаемся получить объект рэйда из стора
    let raidObj = null;
    if (script.erth && script.erth.store) {
        raidObj = script.erth.store.get(raidPrefix);
    }

    if (!raidObj) {
        if (textMesh) textMesh.visible = false;
        return;
    }

    const state = raidObj.getState();

    // 1. Управление соседним скриптом interactable.js
    // Делаем это всегда, независимо от дистанции до игрока, чтобы объект был кликабельным/некликабельным
    if (wasActive !== state.isActive) {
        wasActive = state.isActive;
        const eventName = state.isActive ? 'interactable:activate' : 'interactable:deactivate';
        
        if (gameManager.behaviorManager) {
            gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, eventName, {
                source: script
            });
        }
    }

    // 2. Визуальная часть (Sprite) показывается только если игрок близко
    const player = gameManager.player;
    if (!player) return;

    player.getWorldPosition(pPos);
    script.target.getWorldPosition(tPos);

    const distanceThreshold = script.attributes?.showDistance ?? defaults.showDistance;
    const distance = pPos.distanceTo(tPos);

    if (distance <= distanceThreshold) {
        updateSpriteVisuals(state, raidObj.name);
        
        if (textMesh) {
            textMesh.visible = true;
            script.target.getWorldPosition(labelPos);
            labelPos.y += (script.attributes?.verticalOffset ?? defaults.verticalOffset);
            textMesh.position.copy(labelPos);
        }
    } else {
        if (textMesh) {
            textMesh.visible = false;
        }
    }
};

function updateSpriteVisuals(state, raidName) {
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

    let label = "";
    let color = "";

    if (state.isActive) {
        label = activeText ? `${raidName} ${activeText} ${timeStr}` : `${raidName} ${timeStr}`;
        color = state.timeRemainingSeconds <= warningTimeSec ? warningColor : normalColor;
    } else {
        label = cooldownText ? `${raidName} ${cooldownText} ${timeStr}` : `${raidName} ${timeStr}`;
        color = cooldownColor;
    }

    // Оптимизация: перерисовываем канвас только когда поменялся текст или цвет (раз в секунду)
    if (lastRenderedText !== label || lastRenderedColor !== color) {
        lastRenderedText = label;
        lastRenderedColor = color;
        renderCanvas(label, color);
    }
}

function renderCanvas(label, textColor) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const fontSize = 28;
    const padding = 16;

    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    const w = Math.ceil(ctx.measureText(label).width) + padding * 2;
    const h = fontSize + padding * 2;
    canvas.width = w;
    canvas.height = h;

    // После изменения размера ширина-высота сбрасываются, шрифты тоже нужно восстановить
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';

    // Фон (скопировано 1:1 из interactable.js)
    const r = 10;
    ctx.beginPath();
    ctx.moveTo(r, 0); ctx.lineTo(w - r, 0);
    ctx.quadraticCurveTo(w, 0, w, r);
    ctx.lineTo(w, h - r);
    ctx.quadraticCurveTo(w, h, w - r, h);
    ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
    ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();

    // Текст
    ctx.fillStyle = textColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, padding, h / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    if (!textMesh) {
        const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
        textMesh = new THREE.Sprite(material);
        textMesh.userData.isTrigger = true;
        gameManager.scene?.add(textMesh);
    } else {
        textMesh.material.map?.dispose();
        textMesh.material.map = texture;
        textMesh.material.needsUpdate = true;
    }
    
    const aspect = w / h;
    textMesh.scale.set(SPRITE_HEIGHT * aspect, SPRITE_HEIGHT, 1);
}