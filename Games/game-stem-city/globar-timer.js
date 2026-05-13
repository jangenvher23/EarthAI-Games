/*
attributes = {
	duration: number,        // Time in minutes for the timer (default: 1.0)
	text: string,            // Text to display before the time (default: "")
	events: string[],        // Array of global event names to dispatch via EventBus
	warningTime: number,     // Time in minutes when the text turns red (default: 0.25)
	normalColor: string,     // Color of the text normally (default: "#ffffff")
	warningColor: string,    // Color of the text when time is low (default: "#ff0000")
	autoStart: boolean       // Whether to start the timer immediately (default: false)
}
*/

const script = this;

const defaults = {
	duration: 1.0,
	text: "",
	events: [],
	warningTime: 0.25,
	normalColor: "#ffffff",
	warningColor: "#ff0000",
	autoStart: false
};

// global and local event names
const EVENTS = {
	// incoming events to control the timer
	START: 'timer:start',
	STOP: 'timer:stop',
	RESET: 'timer:reset',

	// outgoing event when timer completes
	COMPLETE: 'timer:complete'
};

let gameManager = null;
let timer = 0;
let isActive = false;
let isComplete = false;

let uiContainer = null;
let textLabel = null;

let eventTokens = [];

script.init = function (game) {
	gameManager = game;
	createUI();

	const autoStart = script.attributes?.autoStart ?? defaults.autoStart;
	if (autoStart) {
		startTimer();
	}

	eventTokens.push(EventBus.instance.subscribe(EVENTS.START, (msg, data) => startTimer()));
	eventTokens.push(EventBus.instance.subscribe(EVENTS.STOP, (msg, data) => stopTimer()));
	eventTokens.push(EventBus.instance.subscribe(EVENTS.RESET, (msg, data) => resetTimer()));
};

script.dispose = function () {
	eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
	eventTokens = [];

	removeUI();
	gameManager = null;
};

script.onEvent = function (msg, data) {
	if (msg === EVENTS.START) {
		startTimer();
	} else if (msg === EVENTS.STOP) {
		stopTimer();
	} else if (msg === EVENTS.RESET) {
		resetTimer();
	}
};

script.update = function (deltaTime) {
	if (!isActive || isComplete) return;

	timer += deltaTime;
	const duration = (script.attributes?.duration ?? defaults.duration) * 60;

	if (timer >= duration) {
		timer = duration;
		isComplete = true;
		isActive = false;
		updateUI();
		triggerGlobalEvents();
		hideUI();
	} else {
		updateUI();
	}
};

function startTimer() {
	if (isComplete) {
		resetTimer();
	}
	isActive = true;
	showUI();
	updateUI();
}

function stopTimer() {
	isActive = false;
	hideUI();
}

function resetTimer() {
	timer = 0;
	isComplete = false;
	isActive = false;
	updateUI();
	hideUI();
}

function triggerGlobalEvents() {
	const eventsToSend = script.attributes?.events;
	if (!eventsToSend || !Array.isArray(eventsToSend)) {
		return;
	}

	for (const eventName of eventsToSend) {
		EventBus.instance.send(eventName, {
			source: script,
			player: gameManager.player,
			sourceObject: script.target
		});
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

	const duration = (script.attributes?.duration ?? defaults.duration) * 60;
	const warningTime = (script.attributes?.warningTime ?? defaults.warningTime) * 60;
	const text = script.attributes?.text ?? defaults.text;
	const normalColor = script.attributes?.normalColor ?? defaults.normalColor;
	const warningColor = script.attributes?.warningColor ?? defaults.warningColor;

	const remaining = Math.max(0, duration - timer);
	
	const totalSeconds = Math.ceil(remaining);
	const m = Math.floor(totalSeconds / 60);
	const s = totalSeconds % 60;
	// format as MM:SS if there are minutes, otherwise just SS
	const timeStr = m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `${s}`;

	textLabel.innerText = text ? `${text} ${timeStr}` : timeStr;
	textLabel.style.color = remaining <= warningTime ? warningColor : normalColor;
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
}