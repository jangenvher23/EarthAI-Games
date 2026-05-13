let object;
let player;
let selectedPlant = null;
let isHarvestToolEquipped = false;
let harvestToolUses = 0;

this.init = function (_game) {
	player = _game.player;
};

this.onStart = function () {
	object = this.target;
	this.checkHarvestToolEquipped = checkHarvestToolEquipped;
	this.selectPlantForHarvest = selectPlantForHarvest;
	this.clearPlantSelection = clearPlantSelection;
	globalThis.harvestTool = this;
};

this.onStop = function () {
	if (globalThis.harvestTool === this) globalThis.harvestTool = null;
};

function checkHarvestToolEquipped() {
    try {
        let activeItem = null;
        if (typeof globalThis.getActiveInventoryItem === 'function') {
            const activeInventoryItem = globalThis.getActiveInventoryItem();
            if (activeInventoryItem && activeInventoryItem.inventoryItemId) {
                activeItem = activeInventoryItem.inventoryItemId;
            }
        }
        
        if (activeItem) {
            object.dispatchEvent({ 
                type: "get-inventory-item-action", 
                id: activeItem 
            });
            
            const action = object.userData.retrievedItemAction;
            
            if (action && action.action === "harvest-tool") {
                isHarvestToolEquipped = true;
                harvestToolUses = action.uses || 0;
                return true;
            }
        }
        
        isHarvestToolEquipped = false;
        harvestToolUses = 0;
        return false;
        
    } catch (error) {
        console.warn('HarvestTool: Error checking harvest tool equipped:', error);
        isHarvestToolEquipped = false;
        harvestToolUses = 0;
        return false;
    }
}
function selectPlantForHarvest(plant) {
    clearPlantSelection();
    
    if (!plant || !plant.isPlant) {
        console.warn('HarvestTool: Invalid plant provided to selectPlantForHarvest');
        return;
    }
    
    const harvestableCrops = getHarvestableCrops(plant);
    
    if (harvestableCrops.length === 0) {
        EventBus.instance.send("show-announcement-notif", {
            id: "harvest-tool:no-crops",
            notif: "No crops available to harvest from this plant",
            type: "error",
            isStackable: true,
        });
        clearPlantSelection();
        return;
    }
    
    selectedPlant = plant;
    showHarvestConfirmation(plant, harvestableCrops);
}


function clearPlantSelection() {
    selectedPlant = null;
    
    if (globalThis.harvestTool) {
        globalThis.harvestTool.selectedPlant = null;
    }
}

function getHarvestableCrops(plant) {
    const harvestableCrops = [];
    
    if (!plant || !plant.traverse) {
        console.warn('HarvestTool: Invalid plant provided to getHarvestableCrops');
        return harvestableCrops;
    }
    
    plant.traverse((child) => {
        if (child.userData && 
            child.userData.interactableData && 
            child.userData.interactableData.isCrop && 
            child.userData.canHarvest &&
            child.visible &&
            globalThis.interactables.includes(child)) {
            harvestableCrops.push(child);
        }
    });
    
    return harvestableCrops;
}

function showHarvestConfirmation(plant, harvestableCrops) {
	const cropCount = harvestableCrops.length;
	const plantName = getPlantDisplayName(plant);
	
	checkHarvestToolEquipped();
	
	EventBus.instance.send("toggle-harvest-tool-modal", {
		toggle: true,
		plantName,
		cropCount,
		toolCharges: harvestToolUses,
		onConfirm: () => confirmHarvest(plant, harvestableCrops),
		onCancel: () => cancelHarvest(),
	});
}

function getPlantDisplayName(plant) {
	if (!plant || !plant.name) return "Plant";
	
	return plant.name
		.replace(/([A-Z])/g, " $1")
		.replace(/^./, (s) => s.toUpperCase())
		.replace(/_/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

function confirmHarvest(plant, harvestableCrops) {
	EventBus.instance.send("toggle-harvest-tool-modal", {
	  toggle: false
	});
	
	// Check if inventory is full before proceeding
	if (player && player.userData && player.userData.isInventoryFull) {
		if (typeof player.userData.announceFullInventory === 'function') {
			player.userData.announceFullInventory();
		} else {
			EventBus.instance.send("show-announcement-notif", {
				id: "harvest-tool:inventory-full",
				notif: "Max backpack space. Go sell!",
				type: "error",
				isStackable: true,
			});
		}
		clearPlantSelection();
		return;
	}
	
	setTimeout(() => {
	  harvestAllCropsOnPlant(plant, harvestableCrops);
	}, 100);
}

function cancelHarvest() {
	EventBus.instance.send("toggle-harvest-tool-modal", {
	  toggle: false
	});
	
	setTimeout(() => {
	  clearPlantSelection();
	}, 100);
}
  

function harvestAllCropsOnPlant(plant, harvestableCrops) {
    if (!plant || !harvestableCrops || harvestableCrops.length === 0) {
        console.warn('HarvestTool: No harvestable crops found');
        clearPlantSelection();
        return;
    }
    
    let activeInventoryItem = null;
    if (typeof globalThis.getActiveInventoryItem === 'function') {
        const activeItem = globalThis.getActiveInventoryItem();
        if (activeItem && activeItem.inventoryItemId) {
            activeInventoryItem = activeItem.inventoryItemId;
        }
    }
    
    if (!activeInventoryItem) {
        console.warn('HarvestTool: No active inventory item found, cannot consume harvest tool');
        harvestAllCrops(plant, harvestableCrops);
        return;
    }
    
    const actionData = {
        inventoryItemId: activeInventoryItem,
    };
    
    const data = {
        action: "harvest-tool",
        actionData: actionData,
    };
    
    player.userData.sendWsMessage("api:game:action", data, (response) => {
        if (response.success && response.data?.inventory) {
            globalThis.updateUserWholeInventory(response.data.inventory);
        }
        harvestAllCrops(plant, harvestableCrops);
    });
}

function harvestAllCrops(plant, harvestableCrops) {
    harvestableCrops.forEach((crop) => {
        plant.dispatchEvent({
            type: "action.harvest-crop",
            crop: crop,
            isBatchHarvest: true,
            sellImmediately: false,
            valueMultiplier: 1
        });
    });
    
    requestAnimationFrame(() => {
        EventBus.instance.send("batchHarvest:harvest", { isPurchased: false });
        
        setTimeout(() => {
            clearPlantSelection();
        }, 500);
    });
}