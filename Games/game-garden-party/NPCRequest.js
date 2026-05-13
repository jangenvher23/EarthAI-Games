
// Game Properties
let player;

//Attributes
let npcName;
let npcId;
let requestsNumber;
let requestInterval;
let greetingDelay;
let dialogueDelay;
let questIds;
let cropNumber;
let cropType;
let cropMutations;
let dialogueChoices;
let eventPerChoice;

let object;
let gameLoopKey;

// Requests
const requests = [];
let requestData = undefined;
let baseRequestText = '';
let requestCooldown = 0;
let activeRequest = undefined;
let requestActive = false;
let requestsReady = false;
let playerLoggedIn = false;

// Dialogue
const PLAIN_TEXT_TYPE = "plain-text";
const INSTANT_TEXT_TYPE = "instant-text";
const FORMATTED_TEXT_TYPE = "formatted-text";
const greetingDump = [];
const requestFulfilledDump = [];
const missingCropsDump = [];
const emptyCropsDump = [];

// Called only once when the behavior is instantiated
this.init = function(game) {
    player = game.player;
    object = this.target;

    npcName = this.attributes.npcName;
	npcId = this.attributes.npcId;
    requestsNumber = this.attributes.requestsNumber;
    requestInterval = this.attributes.requestInterval;
    greetingDelay = this.attributes.greetingDelay;
    dialogueDelay = this.attributes.dialogueDelay;
	questIds = this.attributes.questIds;
    cropNumber = this.attributes.cropNumber;
    cropType = this.attributes.cropType;
    cropMutations = this.attributes.cropMutations;
    dialogueChoices = this.attributes.dialogueChoices;
    eventPerChoice = this.attributes.eventPerChoice;

    gameLoopKey = `npc-request-${object.uuid}`;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    console.log(`QQQ NPC Request`);
    setInteractableData();
    createDialogueDumps();
    parseAttributesToRequest();
	assignGameLoopToHandler();
    setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeGameLoopFromHandler();
    removeEventListeners();
}

//#region Events
function setEventListeners() {
	EventBus.instance.subscribe('login.success', onLogin);
    object.addEventListener("action.talk", onTalk);
    object.addEventListener("npc-request.fullfill-request", onFullfillRequestEvent);
    object.addEventListener("exit-conversation", onExitConversationEvent);
    EventBus.instance.subscribe('account:switch:cleanup:npc', onAccountSwitchCleanup);
    EventBus.instance.subscribe('account:switch:load:npc', onAccountSwitchLoad);
    
    checkPrivateInstanceAndDisable();
}

function removeEventListeners() {
	EventBus.instance.unsubscribe('login.success', onLogin);
    object.removeEventListener("action.talk", onTalk);
    object.removeEventListener("npc-request.fullfill-request", onFullfillRequestEvent);
    object.removeEventListener("exit-conversation", onExitConversationEvent);
    EventBus.instance.unsubscribe('account:switch:cleanup:npc', onAccountSwitchCleanup);
    EventBus.instance.unsubscribe('account:switch:load:npc', onAccountSwitchLoad);
}

// Store original before disabling
let originalNPCState = null;

async function checkPrivateInstanceAndDisable() {
    if (globalThis.isPrivateInstance) {
        const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
        const isPrivate = await globalThis.isPrivateInstance(inviteCode);
        if (isPrivate) {
            console.log('>>>[NPCRequest] Private instance detected - disabling NPC');
            disableNPC();
        }
    }
}

function disableNPC() {
    if (!object) return;
    
    // Save original state if not yt
    if (!originalNPCState) {
        originalNPCState = {
            visible: object.visible,
            canTalk: object.userData.canTalk,
            interactable: object.userData.interactable,
            wasInInteractables: globalThis.interactables?.includes(object) || false
        };
    }
    
    // disable NPC
    object.visible = false;
    object.userData.canTalk = false;
    object.userData.interactable = false;
    
    // Stop movement
    if (object.dispatchEvent) {
        object.dispatchEvent({ type: 'npc:movement:switchAction', action: 'none', reset: false });
    }
    
    // Remove from interactables
    if (globalThis.interactables) {
        const index = globalThis.interactables.indexOf(object);
        if (index > -1) {
            globalThis.interactables.splice(index, 1);
        }
    }
}

function enableNPC() {
    if (!object) return;
    
    // Restore original state or use defaults
    const state = originalNPCState || {
        visible: true,
        canTalk: true,
        interactable: true,
        wasInInteractables: true
    };
    
    //restore NPC
    object.visible = state.visible;
    object.userData.interactable = state.interactable;
    
    // Ensure interactableData exists and is properly initialized
    if (!object.userData.interactableData) {
        // If interactableData doesn't exist, create it
        object.userData.interactableData = {
            name: npcName,
            interactable: true,
            action: "Talk",
            target: object,
            offsetPos: {
                x: 1.35,
                y: 1.8,
                z: 0
            }
        };
    } else {
        // Ensure interactableData.interactable is set to true
        object.userData.interactableData.interactable = true;
        if (!object.userData.interactableData.name) {
            object.userData.interactableData.name = npcName;
        }
        if (!object.userData.interactableData.action) {
            object.userData.interactableData.action = "Talk";
        }
        if (!object.userData.interactableData.target) {
            object.userData.interactableData.target = object;
        }
        if (!object.userData.interactableData.offsetPos) {
            object.userData.interactableData.offsetPos = {
                x: 1.35,
                y: 1.8,
                z: 0
            };
        }
    }
    
    // Reset convo state
    isTalking = false;
    
    // Restore NPC movement
    if (object.dispatchEvent) {
        object.dispatchEvent({ type: 'npc:movement:switchAction', action: 'roam', reset: false });
    }
    
    // Add back to interactables
    if (state.wasInInteractables && globalThis.interactables && !globalThis.interactables.includes(object)) {
        globalThis.interactables.push(object);
    }
    
    // Fetch NPC quest to activate request
    if (player && player.userData && player.userData.sendWsMessage && playerLoggedIn && requestsReady) {
        fetchNpcQuest();
    } else {
        // temp cantalk set to true to allow conversation to start
        object.userData.canTalk = true;
    }
    
    originalNPCState = null;
}

async function onAccountSwitchCleanup() {
    disableNPC();
}

async function onAccountSwitchLoad(event, data) {
    let isPrivate = false;
    if (data && typeof data.isPrivate === 'boolean') {
        isPrivate = data.isPrivate;
    } else {
        if (globalThis.isPrivateInstance) {
            const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
            isPrivate = await globalThis.isPrivateInstance(inviteCode);
        }
    }
    
    if (isPrivate) {
        console.log('>>>[NPCRequest] Private instance - keeping NPC disabled');
        return;
    }
    
    // Public instance - restore NPC
    console.log('>>>[NPCRequest] Public instance - restoring NPC');
    enableNPC();
}

function onLogin(event, data) {
	playerLoggedIn = true;
}

function onFullfillRequestEvent(event) {
    fulfillRequest();
}

function onExitConversationEvent(event) {
    exitConversation();
}
//#endregion

//#region Game Loop
function gameLoop() {
	if (!playerLoggedIn)
		return;

    if (!requestsReady)
        return;

    if (requestActive)
        return;

    requestCooldown--;

    if (requestCooldown <= 0)
        activateRequest();
}

function assignGameLoopToHandler() {
    globalThis.gameLoops.set(gameLoopKey, gameLoop);
}

function removeGameLoopFromHandler() {
    globalThis.gameLoops.delete(gameLoopKey);
}
//#endregion

//#region Interactable
function setInteractableData() {
    object.userData.canTalk = false;
    object.userData.interactable = true;
    object.userData.interactableData = {
        name: npcName,
        interactable: true,
        action: "Talk",
        target: object,
        offsetPos: {
			x: 1.35,
			y: 1.8,
			z: 0
		}
    }

    globalThis.interactables.push(object);
}
//#endregion

//#region Requests
function parseAttributesToRequest() {
    for (let i = 0; i < requestsNumber; i++) {
        const request = {
            number: 0,
            type: "all",
            mutations: undefined,
            text: undefined
        }

        const number = cropNumber[i];
        const type = cropType[i]
        const mutations = cropMutations[i];

        request.number = number;
        request.type = type;
        request.mutations = mutations;
        request.text = buildRequestText(request);

        requests.push(request);
    }

    requestsReady = true;
}

function buildRequestText(request){
    const cropName = getCropNameFromRequest(request.type, request.number);
    const mutationsText = getMutationsTextFromRequest(request.mutations);

    let text = `${request.number} ${cropName}`;
    if (mutationsText)
        text += mutationsText;

    return text;
}

function getCropNameFromRequest(type, count) {
    let name = "";
    if (type === "any")
        name = "Crops"
    else
        name = globalThis.capitalizeFirstLetter(type);

    return count > 1 ? name : toSingular(name);
}

function getMutationsTextFromRequest(mutations) {
    let text;
    switch (mutations) {
        case "none":
            text = undefined;
            break;
        case "any":
            text = " with any Mutations";
            break;
        case "2":
            text = " with at least 2 Mutations";
            break;
    }

    return text;
}

async function fulfillRequest() {
    let success = false;
    let replyDump;

	const { number, type, mutations } = activeRequest;
    const toGive = checkForSuccessfulRequest();

    // When Request is successfully fulfilled
    if (toGive.length >= number) {
        replyDump = requestFulfilledDump;
        requestActive = false;

		EventBus.instance.send("show-quest-step", {
			id: "npc-quest-complete",
			type: "complete",
			name: `Give ${baseRequestText}`,
			text: `Complete!`,
			icon: "complete"
		});

        activeRequest = undefined;
        requestCooldown = requestInterval;
		baseRequestText = '';
        object.userData.canTalk = false;
        await removeItemsFromInventory(toGive);
		EventBus.instance.send("sonic.register-completion");
		updateNpcProgress( { progress: toGive.length } );

    } else if (toGive.length > 0) {
		activeRequest.number -= toGive.length;
		activeRequest.text = buildRequestText(activeRequest);
		missingCropsDump[1].data.text = `${activeRequest.text}`;
        replyDump = missingCropsDump;
		await removeItemsFromInventory(toGive);
		updateNpcProgress( { progress: toGive.length } );

		EventBus.instance.send("hide-quest-step", { stripId: 'strip-1' });

		const totalGiven = requestData.quest.targetCount - activeRequest.number;
		EventBus.instance.send("show-quest-step", {
			id: "npc-quest",
			type: "default",
			name: `Give ${baseRequestText}`,
			text: `[${totalGiven}/${requestData.quest.targetCount}]`,
		});

    } else {
		replyDump = emptyCropsDump;
	}

    object.dispatchEvent({ 
        type: "toggle-dialogue-box",
        toggle: true,
        autoHide: dialogueDelay,
        textDump: replyDump,
        onFinish: exitConversation
    });

    hideDialogueOptions();
}

function activateRequest() {
    // const idx = THREE.MathUtils.randInt(0, requestsNumber - 1);

	fetchNpcQuest();
}

function checkForSuccessfulRequest() {
    const { number, type, mutations } = activeRequest;

    const foundItems = [];

    const cropInventory = player.userData.getFilteredInventory("crop");

    // Early exit if there's no crops to fulfill the request
    if (cropInventory.length < 1)
        return [];

    for (let i = 0; i < cropInventory.length; i++) {
        const crop = cropInventory[i];
        const isProperType = evaluateRequestType(crop, type);
        const mutationsFulfilled = evaluateRequestMutations(crop, mutations);

        if (isProperType && mutationsFulfilled) {
            foundItems.push(crop.inventoryItemId);
		}

        if (foundItems.length === number) {
			break;
		}
    }

    return foundItems;
}

const flowerCrops = ["CROP1004", "CROP1007","CROP1027","CROP1028","CROP1029","CROP1030","CROP1031","CROP1032"]; // todo: should be a data from BE or userData
function evaluateRequestType(crop, type) {
    let isProperType = false;

    switch (type) {
        case "any":
            isProperType = true;
            break;
        case "apples":
            isProperType = crop.itemData.itemId === "CROP1010";
            break;
        case "strawberries":
            isProperType = crop.itemData.itemId === "CROP1002";
            break;
        case "watermelons":
            isProperType = crop.itemData.itemId === "CROP1008";
            break;
        case "grapes":
            isProperType = crop.itemData.itemId === "CROP1016";
            break;
        case "flowers":
            isProperType = flowerCrops.includes(crop.itemData.itemId);
            break;
        case "pumpkins":
            isProperType = crop.itemData.itemId === "CROP1009";
            break;
    }

    return isProperType;
}

function evaluateRequestMutations(crop, mutations) {
    let mutationsFulfilled = false;

    const growthMutation = crop.itemData.customData.growthMutation;
    const environmentMutations = crop.itemData.customData.environmentMutations;

    const mutationsNumber = environmentMutations.length + (growthMutation === "None" ? 0 : 1);

    switch (mutations) {
        case "none":
            mutationsFulfilled = true;
            break;
        case "any":
            mutationsFulfilled = mutationsNumber > 0;
            break;
        case "2":
            mutationsFulfilled = mutationsNumber >= 2;
            break;
    }

    return mutationsFulfilled;
}

function toggleExclamationPoint(toggle) {
    object.dispatchEvent({
        type: "toggle-exclamation-point",
        toggle: toggle
    });
}
//#endregion

//#region Dialogue
function createDialogueDumps() {
    // Greeting
    greetingDump.push({
        type: PLAIN_TEXT_TYPE,
        data: {
            text: ""
        }
    });

	greetingDump.push({
        type: FORMATTED_TEXT_TYPE,
        data: {
			format: { tag: '<span class="crop-request"></span>', selector: '.crop-request' },
            text: ""
        }
    });

	greetingDump.push({
        type: PLAIN_TEXT_TYPE,
        data: {
            text: ""
        }
    });

    // Request Fulfilled
    requestFulfilledDump.push({
        type: PLAIN_TEXT_TYPE,
        data: {
            text: "Perfect, just what I need. Here's your reward."
        }
    });
	
    // Crops Missing
    missingCropsDump.push({
        type: PLAIN_TEXT_TYPE,
        data: {
            text: "Thanks for the help. I still need "
        }
    });

	missingCropsDump.push({
        type: FORMATTED_TEXT_TYPE,
        data: {
			format: { tag: '<span class="crop-request"></span>', selector: '.crop-request' },
            text: ""
        }
    });

	emptyCropsDump.push({
        type: PLAIN_TEXT_TYPE,
        data: {
            text: "You don't have what I need. Come back when you do."
        }
    });
    
}

function hideDialogueOptions() {
    EventBus.instance.send("hide-dialogue-options");
}

let isTalking = false;
function onTalk(event) {
    if (event.talk) {
        toggleExclamationPoint(false);
        object.userData.interactableData.interactable = false;
        EventBus.instance.send("refresh-prompt-data");
        greetingDump[0].data.text = `Hey ${globalThis.userModel.name}, I could really use `;
		greetingDump[1].data.text = `${activeRequest.text}`;
		greetingDump[2].data.text = `. Bring them, and I can get you something nice.`;

        object.dispatchEvent({ 
            type: "toggle-dialogue-box",
            toggle: true,
            autoHide: greetingDelay,
            textDump: greetingDump,
            onFinish: openDialogueOptions
        })

		const totalGiven = requestData.quest.targetCount - activeRequest.number;
		EventBus.instance.send("show-quest-step", {
			id: "npc-quest",
			type: "default",
			name: `Give ${baseRequestText}`,
			text: `[${totalGiven}/${requestData.quest.targetCount}]`,
		});
		isTalking = true;
    } else {
		EventBus.instance.send("hide-quest-step", { stripId: 'strip-1' });
        hideDialogueOptions();
        exitConversation(event);
    }
}

function openDialogueOptions() {
    EventBus.instance.send("show-dialogue-options", { choices: dialogueChoices, eventPerChoice: eventPerChoice, targetUuid: object.uuid });
}

function exitConversation() {
    object.dispatchEvent({ type: "toggle-dialogue-box", toggle: false });
    
	if ( isTalking ) {
		globalThis.canInteract = true;
		isTalking = false;
	}
	
    object.userData.interactableData.interactable = true;
    EventBus.instance.send("refresh-prompt-data");
    if (requestActive)
        toggleExclamationPoint(true);
}
//#endregion

//#region Websocket
// TODO: Eventually this should be merged into 1 websocket call that removes items and gives items. For now this will do due to time constraints

function onFetchNpcQuest(response) {
	requestData = response.data;

	const isQuestExpired = Date.now() - requestData.started >= 3_600_000;
	const isQuestCompleted = requestData.isCompleted;
	const isAvailable = !isQuestExpired && !isQuestCompleted;
	
	let idx = questIds.findIndex(q => q === requestData.quest.questId);
	if ( idx < 0 ) {
		idx = 0;
		console.warning('[NPC QUEST] No Quest Found. Defaulting to First Quest in the list...');
	}
	
	const goal = requestData.quest.targetCount - requestData.quest.progress;
	activeRequest = requests[idx];

	if ( activeRequest.number !== goal) {
		activeRequest.number = goal;
		activeRequest.text = buildRequestText(activeRequest);
	}

	// const clonedActiveRequest = activeRequest;
	// clonedActiveRequest.number = requestData.quest.targetCount;
	// baseRequestText = buildRequestText(activeRequest);
	baseRequestText = activeRequest.text;

    requestActive = isAvailable;
    object.userData.canTalk = isAvailable;
    toggleExclamationPoint(isAvailable);

	if ( !isAvailable ) {
		const requestIntervalInMs = requestInterval * 1000;
		const IntervalElapsed = Date.now() - requestData.started;
		requestCooldown = Math.max( 1, requestIntervalInMs - IntervalElapsed );
	}
}

function onUpdateProgress(response) {

	if ( response.data.questData.isCompleted ) {
		onAddToInventory(response.data.inventory);
	}
}

function onRemovedFromInventory(response) {
    if (!response.success)
        return;

	globalThis.updateUserWholeInventory(response.data);
    //addSeedPackToInventory();
}

function onAddToInventory(inventory) {
	if ( !inventory) return;

    globalThis.updateUserWholeInventory(inventory);
    EventBus.instance.send("show-item-get-notif", { id: "PACK0001", source: undefined, icon: undefined, item: "Seed Pack", count: 1 });
}

function fetchNpcQuest() {
	player.userData.sendWsMessage("api:npcQuest:getOrUpdate", { npcId: npcId }, onFetchNpcQuest);
}

function updateNpcProgress(questData) {
	player.userData.sendWsMessage("api:npcQuest:update", { npcId: npcId, questData: questData }, onUpdateProgress);
}

async function removeItemsFromInventory(itemsToRemove) {
    player.userData.sendWsMessage("api:inventory:removeItems", { itemsToRemove: itemsToRemove }, onRemovedFromInventory)
}

function toSingular(word) {
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (word.endsWith('ses')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word; 
}

// function addSeedPackToInventory() {
//     player.userData.sendWsMessage("api:inventory:addItem", { itemId: 'PACK0001', itemType: 'seed-pack' }, onAddToInventory);
// }
//#endregion