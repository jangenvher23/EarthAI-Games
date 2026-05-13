let game;
const cropsDataToHarvest = new Map();

this.init = function(_game) {
	game = _game;
}

this.onStart = function() {
	setupEventListeners();
}

this.onStop = function() {
	removeEventListeners();
}

function setupEventListeners() {
	EventBus.instance.subscribe("batchHarvest:add", addCropToBatchHarvest);
	EventBus.instance.subscribe("batchHarvest:harvest", startBatchHarvest);
	EventBus.instance.subscribe("batchGrow:init", initBatchGrow);
}

function removeEventListeners() {
	EventBus.instance.unsubscribe("batchHarvest:add", addCropToBatchHarvest);
	EventBus.instance.unsubscribe("batchHarvest:harvest", startBatchHarvest);
	EventBus.instance.unsubscribe("batchGrow:init", initBatchGrow);
}

function addCropToBatchHarvest(event, data) {
	cropsDataToHarvest.set( data.crop.uuid, data );
}

async function startBatchHarvest(event, data) {

	try {

		let harvestsData;
		if ( !!data.isPurchased ) {
			const cropsData = [...cropsDataToHarvest.entries().map(([key, value]) => ( { id: key, data: value.cropData } ))];
			const buyHarvestAllResult = await buyPerk('PERKS0001', data.purchaseType ?? 'playcoin', cropsData);

			if ( !buyHarvestAllResult.success ) {
				console.warn('[BATCH HARVEST] No crop was harvested');
				resetHarvestAll();
				return;
			}

			harvestsData = buyHarvestAllResult.data.harvestData.data.harvestsData;
		} else {
			const batchHarvestResult = await harvestMultipleCrops();
			
			if ( !batchHarvestResult.success ) {
				console.warn('[BATCH HARVEST] No crop was harvested');
				resetHarvestAll();
				return;
			}

			harvestsData = batchHarvestResult.data.harvestsData;
		}

		for ( let i = 0; i < harvestsData.length; i++ ) {
			const harvestEntry = harvestsData[i];
			const dataToHarvest = cropsDataToHarvest.get(harvestEntry.id);
			const plant = dataToHarvest.plant;
			const crop = dataToHarvest.crop;
			const data = {
				replanted: harvestEntry.replanted, 
				density: harvestEntry.density ?? 0, 
				visuals: harvestEntry.visuals ?? null,
			}
			plant.dispatchEvent( { 	type: 'batchHarvest:done', 
									crop: crop, 
									cropIndex: dataToHarvest.cropData.cropIndex,
									stages: dataToHarvest.stages,
									stageIndex: dataToHarvest.stageIndex,
									data: data,
									success: harvestEntry.success,
								} );
		}

		cropsDataToHarvest.clear();
		const density = harvestsData.reduce((acc, obj) => acc + (obj.density ?? 0), 0);
		EventBus.instance.send("gardenDensity:reduce", { density: density });
		EventBus.instance.send("batchHarvest:done");
	} catch (err) {
		console.warn('[BATCH HARVEST] No crop was harvested. ', err);
		resetHarvestAll();
		return;
	}

}

async function initBatchGrow(event, data) {
	try {
		await buyPerk('PERKS0002', data.purchaseType ?? 'playcoin');
		EventBus.instance.send("batchGrow:start");
	} catch (err) {
		console.error('GrowAll Error: ', err);
		EventBus.instance.send("growAll:done", { isDone: true });
	}
}

async function isCooperativeMode() {
    if (!game.multiplayerState) return false;
    try {
        const inviteCode = await game.multiplayerState.getInviteCode();
        if (!inviteCode) return false;
        
        const response = await new Promise((resolve) => {
            game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
                inviteCode: inviteCode
            }, (response) => {
                resolve(response);
            });
        });
        return response?.data?.isEnabled || false;
    } catch (error) {
        console.error('>>>[PlantActions] Error checking cooperative mode:', error);
        return false;
    }
}

// Get gardenId from plotIndex for coop
function getGardenIdFromPlotIndex(plotIndex, isCoopMode) {
    if (!isCoopMode) return undefined;
    return Math.floor(plotIndex / 6) + 1;
}

async function harvestMultipleCrops() {
	const coopMode = await isCooperativeMode();
	const inviteCode = coopMode ? await game.multiplayerState.getInviteCode() : null;
	
	const cropsData = [...cropsDataToHarvest.entries().map(([key, value]) => {
		const cropData = value.cropData;
		const frontendPlotIndex = cropData.plotIndex;
		const gardenId = getGardenIdFromPlotIndex(frontendPlotIndex, coopMode);
		
		return {
			id: key,
			data: {
				...cropData,
				inviteCode: inviteCode,
				gardenId: gardenId
			}
		};
	})];
	
	return new Promise((resolve) => {
		game.player.userData.sendWsMessage("api:farm:harvestMultipleCrops", {
			cropsData: cropsData,
			inviteCode: inviteCode
		}, (response) => {

			if (!response.success) {
				console.error(response);
				return resolve(response);
			}

			if (response.data?.inventory) {
				globalThis.updateUserWholeInventory(response.data.inventory);
			}

			resolve(response);
		});
	});
}

async function buyPerk(perkId, purchaseType, data = []) {
	
	return new Promise((resolve) => {
		game.player.userData.sendWsMessage("api:perk:buy", {
			perkId: perkId,
			purchaseType: purchaseType,
			data: data,
		}, (response) => {

			if (!response.success) {
				console.error(response);
				return resolve(response);
			}

			if ( response?.data?.harvestData ) {
				const data = response.data.harvestData.data;
				if (data?.inventory) {
					globalThis.updateUserWholeInventory(data.inventory);
				}
			}

			processSuccessfulPurchase(response.data.perkData);
			resolve(response);
		});
	});
}

function resetHarvestAll() {
	cropsDataToHarvest.clear();
	EventBus.instance.send("harvestAll:done", { isDone: true });
}

function processSuccessfulPurchase(result) {
    if (result) {
        switch (result.currencyType) {
            case "playcoin":
                globalThis.userModel.playcoins = result.updatedCurrency;
                break;
            case "playcash":
                globalThis.userModel.playcash = result.updatedCurrency;
                break;
        }

        EventBus.instance.send("update-currency");
    }
}