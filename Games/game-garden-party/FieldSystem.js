let field; // { fieldId, fieldCoordinates, ownerId, plantsInField: { plantInstanceId, plantCoordinates } }
let object;
let scene;
let game;

// Called only once when the behavior is instantiated
this.init = function(gameManager) {

	game = gameManager;
	scene = game.scene;
}

// Called when the behavior is disposed
this.dispose = function() {}

// const cellWidthCount = 2;
// const cellHeightCount = 3;
// const gridSize = 6;
// const offsetX = 40;
// const offsetY = 0;
// const tileSizeX = (Math.abs(offsetX) + 40) / 2;
// const tileSizeY = 200 / 3;

const fieldMap = new Set(); // { id, [ plot01, plot02, ... ] }
this.fieldCoordinates = [

	{ // 1

		x: 40.2216,
		y: -0.01,
		z: -47.277

	},

	{ // 2

		x: -39.5436,
		y: -0.01,
		z: -47.362

	},

	{ // 3

		x: 40.2216,
		y: -0.01,
		z: -0.8767

	},

	{ // 4

		x: -39.5436,
		y: -0.01,
		z: -0.9109

	},

	{ // 5

		x: 40.2216,
		y: -0.01,
		z: 45.4139

	},

	{ // 6

		x: -39.5436,
		y: -0.01,
		z: 45.3858

	},

];

let player;
let fieldSystemBehaviorInstance; // Store reference to 'this' for use in reassignFieldAfterReconnect

// Called when the behavior is added to the target
this.onAdded = function() {

	object = this.target;
	player = game.player;
	fieldSystemBehaviorInstance = this; // Store 'this' reference

	fieldArea = scene.getObjectByName('FieldArea');

    const override = this.attributes.override;
	field = getOwnedField.call(this, override);

	localStorage.setItem('fieldId', field.fieldId);
	
	const plotHitArea = scene.getObjectByProperty('uuid', this.attributes.plotHitArea);
	const plots = this.getPlots( generatePlots(field.fieldId) );
	player.userData.plotTarget = this.createPlotTarget(plotHitArea, plots);

	const coordinates = this.fieldCoordinates[ Math.max( 0, field.fieldId - 1 ) ];
	setupField(coordinates);

	setStartingPosition(coordinates);

	EventBus.instance.send( 'start.done' );
	EventBus.instance.subscribe('field:reassign-after-reconnect', reassignFieldAfterReconnect);
	
	//check coop
	checkAndEnableCooperativeMode();

}

// reassign field after reconnect 
function reassignFieldAfterReconnect() {
	if (!fieldSystemBehaviorInstance || !object) {
		console.error('>>>[FieldSystem] Cannot reassign field - behavior instance or object not available');
		return;
	}
	
	if (!player) player = game.player;
	if (!fieldArea) fieldArea = scene.getObjectByName('FieldArea');
	
	const override = fieldSystemBehaviorInstance.attributes?.override || -1;
	field = getOwnedField.call(fieldSystemBehaviorInstance, override);
	
	localStorage.setItem('fieldId', field.fieldId);
	
	const plotHitArea = scene.getObjectByProperty('uuid', fieldSystemBehaviorInstance.attributes.plotHitArea);
	const plots = fieldSystemBehaviorInstance.getPlots( generatePlots(field.fieldId) );
	player.userData.plotTarget = fieldSystemBehaviorInstance.createPlotTarget(plotHitArea, plots);
	
	const coordinates = fieldSystemBehaviorInstance.fieldCoordinates[ Math.max( 0, field.fieldId - 1 ) ];
	setupField(coordinates);
	
	setStartingPosition(coordinates);
	
	console.log(`>>>[FieldSystem] Field reassigned to fieldId ${field.fieldId} (slot ${field.fieldId - 1})`);
	
	checkAndEnableCooperativeMode();
}

async function checkAndEnableCooperativeMode() {
	if (!game.multiplayerState) return;
	
	try {
		const inviteCode = await game.multiplayerState.getInviteCode();
		if (!inviteCode) return;
		
		const response = await new Promise((resolve) => {
			game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
				inviteCode: inviteCode
			}, (response) => {
				resolve(response);
			});
		});
		
		if (response?.data?.isEnabled && response?.data?.cooperativeAccountId) {
			const originalFieldId = localStorage.getItem('fieldId');
			if (originalFieldId && originalFieldId !== 'ALL') {
				localStorage.setItem('assignedGardenId', originalFieldId);
			}
			
			// Store 'ALL' for interactions (access to all gardens)
			localStorage.setItem('fieldId', 'ALL');
			localStorage.setItem('isCooperativeMode', 'true');
			
			// Update include all gardens
			updatePlotsForCooperativeMode();
		}
	} catch (error) {
		console.error('[FieldSystem] Error checking cooperative mode:', error);
	}
}

// Update plots to include all gardens for cooperative mode
function updatePlotsForCooperativeMode() {
	if (!fieldSystemBehaviorInstance || !player) return;
	
	const plotHitArea = scene.getObjectByProperty('uuid', fieldSystemBehaviorInstance.attributes.plotHitArea);
	if (!plotHitArea) return;
	
	const allPlotNames = [];
	const _plots = [ "Plot1", "Plot2", "Plot3", "Plot4", "Plot5", "Plot6" ];
	for (let gardenId = 1; gardenId <= 6; gardenId++) {
		for (let plotNum = 1; plotNum <= 6; plotNum++) {
			allPlotNames.push(`${_plots[gardenId - 1]}.${plotNum}`);
		}
	}
	
	const plots = fieldSystemBehaviorInstance.getPlots(allPlotNames);
	player.userData.plotTarget = fieldSystemBehaviorInstance.createPlotTarget(plotHitArea, plots);
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
	EventBus.instance.unsubscribe('field:reassign-after-reconnect', reassignFieldAfterReconnect);
}

// let currentX = undefined;
// let currentY = undefined;

// Called every frame to update the behavior
this.update = function(deltaTime) {}

// Called when attributes are updated
this.onAttributesUpdated = function() {}

const _plots = [ "Plot1", "Plot2", "Plot3", "Plot4", "Plot5", "Plot6" ];
const plotCount = 2;

function generatePlots(id) {

	const plotNames = [];
	for ( let i = 0; i < plotCount; i++ ) {

		plotNames.push(`${_plots[id - 1]}.${i + 1}`);

	}

	//console.log(`### Done with assigning Plot Names. Length: ${plotNames.length}`);
	return plotNames;

}

function getOwnedField(override = -1) {

	if ( !game.multiplayerState )
        if ( override <= 0 )
		    return { fieldId: Math.floor((Math.random() * 6) + 1), fieldCoordinates: this.fieldCoordinates }; //, ownerId, plantsInField: { plantInstanceId, plantCoordinates } }
		else
            return { fieldId: Math.min(override, 6), fieldCoordinates: this.fieldCoordinates };
	else
		return { fieldId: game.multiplayerState.getSlot() + 1, fieldCoordinates: this.fieldCoordinates };

}

this.getPlots = function ( plotNames ) {

	const _plots = [];
	for ( let i = 0; i < plotNames.length; i++ ) {

		const plot = scene.getObjectByName(plotNames[i]);

		if ( !!plot ) _plots.push(plot);
		// console.log(plot);
	}

	//console.log(`### Done with assigning Plot Object. Length: ${_plots.length}`);
	return _plots;

}

this.createPlotTarget = function (plotHitArea, plots) {
	const clonedPlots = [];
	const worldPlotPosition = new THREE.Vector3();
	const worldPlotQuaternion = new THREE.Quaternion();

	const demoOffset = 8.105;
	for ( let i = 0; i < plots.length; i++ ) { 
		
		const p = plotHitArea.children[0].clone();
		
		plots[i].getWorldPosition(worldPlotPosition);

		plots[i].getWorldQuaternion(worldPlotQuaternion);
		p.quaternion.set(worldPlotQuaternion.x, worldPlotQuaternion.y, worldPlotQuaternion.z, worldPlotQuaternion.w);
		p.position.set(worldPlotPosition.x - demoOffset, worldPlotPosition.y + 0.1, worldPlotPosition.z + 0.23);
		
		scene.add(p);
		p.visible = false;
		clonedPlots.push(p);

	}
	
	return clonedPlots;
}

function setupField(coordinates) {
	fieldArea.position.set( coordinates.x, -0.0115, coordinates.z );
	player.userData.fieldArea = fieldArea;
}

function setStartingPosition(coordinates) {
	const positionData = { x: coordinates.x, y: -0.0115, z: coordinates.z };
	localStorage.setItem('farmPosition', JSON.stringify(positionData));
	player.userData.startPosition = { x: coordinates.x, y: -3, z: coordinates.z };
}