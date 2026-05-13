
let shopId;
let object;

let welcomeDialogue;
let dialogueDelay;

const textDump = [];

// Called only once when the behavior is instantiated
this.init = function(game) {
    shopId = this.attributes.shopId;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    object.userData.canTalk = true;
    welcomeDialogue = this.attributes.welcomeDialogue;
    dialogueDelay = this.attributes.dialogueDelay;
    currTime = dialogueDelay;

    object.userData.interactable = true;
    object.userData.interactableData = {
        name: this.attributes.merchantName,
        interactable: true,
        merchantId: shopId,
        action: "Talk",
        target: object,
        offsetPos: {
			x: 1.2,
			y: 1.8,
			z: 0
		}
    }

    textDump.push({
        type: "plain-text",
        data: {
            text: welcomeDialogue
        }
    });

    globalThis.interactables.push(object);

	setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
}

function setEventListeners() {
    object.addEventListener("action.talk", onTalk);
}

function removeEventListeners() {
    object.removeEventListener("action.talk", onTalk);
}

function onTalk(event) {
    openShop(event.talk);

    if ( globalThis.ftueProgress[0] > 0 && globalThis.ftueProgress[0] < 5 ) {
        EventBus.instance.send( "ftue.generalTalk" );
    }

}

function toggleInteractability(toggle) {
    object.userData.interactableData.interactable = toggle;
}

function makeInteractable() {
    toggleInteractability(true);
    EventBus.instance.send("refresh-prompt-data");
}

function makeUninteractable() {
    toggleInteractability(false);   
    EventBus.instance.send("refresh-prompt-data");
}

function openShop(open){
    if (open) {
        makeUninteractable();
        object.dispatchEvent({ type: "toggle-dialogue-box", toggle: open, autoHide: dialogueDelay, textDump: textDump, onFinish: openGameShop });
    } else {
        object.dispatchEvent({ type: "toggle-dialogue-box", toggle: false });
        EventBus.instance.send("display-shop", { transactionType: "purchase", shopId: shopId, toggle: false, onClose: makeInteractable });
    }
}

function openGameShop() {
    if (globalThis.isSettingsOpen || globalThis.isAvaCustOpen) {
        return;
    }
    EventBus.instance.send("display-shop", { transactionType: "purchase", shopId: shopId, toggle: true, onClose: makeInteractable });
}
