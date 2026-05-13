let player;
let object;

let currentGardenDensity = 0;
globalThis.maxGardenDensity = 150; // default: 150
this.init = function (_game) {
	player = _game.player;
}

this.onStart = function () {
	object = this.target;

	setupEventListeners();
}
this.update = function (deltaTime) {}
this.onStop = function () {}

function setupEventListeners() {
	object.addEventListener("gardenDensity:set", setDensity);
	object.addEventListener("gardenDensity:add", addDensity);
	EventBus.instance.subscribe("gardenDensity:reduce", reduceDensity);
	EventBus.instance.subscribe("gardenDensity:preview", previewDensity);
	EventBus.instance.subscribe("login.success", onLoginSuccess);
}

function removeEventListeners() {
	object.removeEventListeners("gardenDensity:set", setDensity);
	object.removeEventListeners("gardenDensity:add", addDensity);
	EventBus.instance.unsubscribe("gardenDensity:reduce", reduceDensity);
	EventBus.instance.unsubscribe("gardenDensity:preview", previewDensity);
	EventBus.instance.unsubscribe("login.success", onLoginSuccess);
}

function setDensity(data) {
	currentGardenDensity = data.density;
	EventBus.instance.send( "gardenDensityUi:adjust", { density: currentGardenDensity } );
}

function addDensity(data) {
	currentGardenDensity += data.density;
	EventBus.instance.send( "gardenDensityUi:adjust", { density: currentGardenDensity } );

	if ( !globalThis.getActiveInventoryItem() ) return;
	if ( globalThis.getActiveInventoryItem().itemData.type === 'seed' ) previewDensity(null, { toggle: true, density: currentPreviewDensityValue });
}

function reduceDensity(event, data) {
	currentGardenDensity -= data.density;
	EventBus.instance.send( "gardenDensityUi:adjust", { density: currentGardenDensity } );

	if ( !globalThis.getActiveInventoryItem() ) return;
	if ( globalThis.getActiveInventoryItem().itemData.type === 'seed' ) previewDensity(null, { toggle: true, density: currentPreviewDensityValue });
}

let currentPreviewDensityValue = 0;
function previewDensity(event, data) {

	if ( data.toggle ) currentPreviewDensityValue = isNaN(data.density) ? currentPreviewDensityValue : data.density;
	else currentPreviewDensityValue = 0;

	const previewDensity = currentGardenDensity + currentPreviewDensityValue;
	EventBus.instance.send( "gardenDensityUi:preview", { toggle: data.toggle, previewDensity: previewDensity } );
}

async function onLoginSuccess(event, data) {
	const result = await getMaxGardenDensity();
	globalThis.maxGardenDensity = result.data.maxGardenDensity;
}

async function getMaxGardenDensity() {
	return new Promise((resolve, reject) => {
		player.userData.sendWsMessage("api:farm:getMaxGardenDensity", {}, (response) => {
			if (!response.success)
				console.error(response);

			resolve(response);
		});
	});
}

