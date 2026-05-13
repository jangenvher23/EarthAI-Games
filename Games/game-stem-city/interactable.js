const script = this;

const EVENTS = {
	ACTIVATE: 'interactable:activate',
	DEACTIVATE: 'interactable:deactivate',
};

const INTERACTION_COOLDOWN = 0.5;
const SPRITE_HEIGHT = 0.4;

const defaults = {
	interactionText: 'Interact',
	interactionDistance: 5,
	interactionVerticalOffset: 1.5,
	events: ['onInteract'],
};

let gameManager = null;
let detector = null;
let isEnabled = true;
let wasEnabled = true;
let interactionCooldown = 0;
let wasPressed = false;

// region Lifecycle

script.init = function(game) {
	gameManager = game;
	detector = createRangeDetector(game, script.target);
	applyAttributes();
};

script.dispose = function() {
	detector?.dispose();
	detector = null;
};

script.onStart = function() {
	if (isEnabled) {
		detector?.setActive(true);
	}
};

script.onStop = function() {
	detector?.setActive(false);
};

script.update = function(deltaTime) {
	if (interactionCooldown > 0) {
		interactionCooldown -= deltaTime;
	}

	const isPressed = gameManager.player?.userData?.pressE ?? false;

	// On the frame isEnabled transitions false→true, sync wasPressed to current
	// input state so a held key doesn't produce a spurious rising edge
	if (isEnabled && !wasEnabled) {
		wasPressed = isPressed;
	}
	wasEnabled = isEnabled;

	if (detector && isEnabled) {
		detector.update();

		if (isPressed && !wasPressed && interactionCooldown <= 0 && detector.isInRange()) {
			interactionCooldown = INTERACTION_COOLDOWN;
			dispatchInteractionEvents();
		}
	}

	wasPressed = isEnabled ? isPressed : false;
};

script.onEvent = function(msg, data) {
	if (msg === 'trigger') {
		if (data?.actionType === 'activate') activate();
		else if (data?.actionType === 'deactivate') deactivate();
		return;
	}

	if (msg === EVENTS.ACTIVATE) {
		activate();
		return;
	}

	if (msg === EVENTS.DEACTIVATE) {
		deactivate();
		return;
	}
};

script.onAttributesUpdated = function() {
	applyAttributes();
};

// region Helper Functions

function applyAttributes() {
	const text = script.attributes?.interactionText ?? defaults.interactionText;
	const distance = script.attributes?.interactionDistance ?? defaults.interactionDistance;
	const verticalOffset = script.attributes?.interactionVerticalOffset ?? defaults.interactionVerticalOffset;

	detector.setText(text);
	detector.setKeyText('E');
	detector.setDistance(distance);
	detector.setVerticalOffset(verticalOffset);
}

function dispatchInteractionEvents() {
	if (!gameManager.behaviorManager) {
		return;
	}

	const configured = script.attributes?.events;
	const events = (Array.isArray(configured) ? configured : [])
		.filter(e => typeof e === 'string' && e.trim().length > 0);
	const eventsToSend = events.length > 0 ? events : defaults.events;

	for (const eventName of eventsToSend) {
		gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, eventName, {
			player: gameManager.player,
			source: script,
		});
	}
}

function activate() {
	isEnabled = true;
	detector?.setActive(true);
}

function deactivate() {
	isEnabled = false;
	detector?.setActive(false);
}

// region Range Detector

function createRangeDetector(game, target) {
	const self = {};

	let keyText = null;
	let text = null;
	let distanceThreshold = defaults.interactionDistance;
	let isTargetInRange = false;
	let player = null;
	let textMesh = null;
	let verticalOffset = defaults.interactionVerticalOffset;

	const pPos = new THREE.Vector3();
	const tPos = new THREE.Vector3();
	const labelPos = new THREE.Vector3();

	const buildSpriteTexture = () => {
		const label = keyText
			? `[${keyText}] ${text || defaults.interactionText}`
			: (text || defaults.interactionText);

		const canvas = document.createElement('canvas');
		const ctx = canvas.getContext('2d');
		const fontSize = 28;
		const padding = 16;

		ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
		const w = Math.ceil(ctx.measureText(label).width) + padding * 2;
		const h = fontSize + padding * 2;
		canvas.width = w;
		canvas.height = h;

		// Re-set font after canvas resize (resize resets context state)
		ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
		ctx.fillStyle = 'rgba(0,0,0,0.55)';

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

		ctx.fillStyle = 'white';
		ctx.textBaseline = 'middle';
		ctx.fillText(label, padding, h / 2);

		const texture = new THREE.CanvasTexture(canvas);
		texture.needsUpdate = true;
		return { texture, aspect: w / h };
	};

	const rebuildSprite = () => {
		if (!textMesh) return;
		const { texture, aspect } = buildSpriteTexture();
		textMesh.material.map?.dispose();
		textMesh.material.map = texture;
		textMesh.material.needsUpdate = true;
		textMesh.scale.set(SPRITE_HEIGHT * aspect, SPRITE_HEIGHT, 1);
	};

	const createUI = () => {
		if (textMesh) return;
		const { texture, aspect } = buildSpriteTexture();
		const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
		textMesh = new THREE.Sprite(material);
		textMesh.scale.set(SPRITE_HEIGHT * aspect, SPRITE_HEIGHT, 1);
		textMesh.userData.isTrigger = true;
		game.scene?.add(textMesh);
	};

	self.update = () => {
		player = player || game.player;
		if (!player || !target) return;

		player.getWorldPosition(pPos);
		target.getWorldPosition(tPos);

		const distance = pPos.distanceTo(tPos);
		isTargetInRange = distance <= distanceThreshold;

		if (isTargetInRange) {
			if (!textMesh) createUI();

			if (textMesh) {
				textMesh.visible = true;
				target.getWorldPosition(labelPos);
				labelPos.y += verticalOffset;
				textMesh.position.copy(labelPos);
			}
		} else if (textMesh) {
			textMesh.visible = false;
		}
	};

	self.dispose = () => {
		if (!textMesh) return;
		game.scene?.remove(textMesh);
		textMesh.material?.map?.dispose();
		textMesh.material?.dispose();
		textMesh = null;
	};

	self.setText = (val) => { text = val || defaults.interactionText; rebuildSprite(); };
	self.setKeyText = (val) => { keyText = val || 'E'; rebuildSprite(); };
	self.setDistance = (val) => { distanceThreshold = typeof val === 'number' ? val : defaults.interactionDistance; };
	self.setVerticalOffset = (val) => { verticalOffset = typeof val === 'number' ? val : defaults.interactionVerticalOffset; };
	self.setActive = (active) => { if (textMesh) textMesh.visible = active; };
	self.isInRange = () => isTargetInRange;

	return self;
}
