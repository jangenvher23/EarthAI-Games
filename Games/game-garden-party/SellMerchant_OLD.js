// Attributes
let sellType;

let object;
let game;

let dialogueDelay;
let currTime = 0;
let canSell = false;

let afterDelayAction;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    object.userData.canTalk = true;
    dialogueDelay = this.attributes.dialogueDelay;
    sellType = this.attributes.sellType;
    currTime = dialogueDelay;

    object.userData.interactable = true;
    object.userData.interactableData = {
        name: this.attributes.merchantName,
        action: "TALK",
        position: {
            x: 0.8,
            y: 1.25,
            z: 0
        }
    }
    globalThis.interactables.push(object);

	setEventListeners();
}

// Called every frame to update the behavior
this.update = function(deltaTime) {
    if (currTime >= dialogueDelay || currTime === -1 )
        return;

    currTime += deltaTime;
    if (currTime >= dialogueDelay) {
        afterDelayAction();
    }
}


// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    object.addEventListener("action.talk", onTalk);
}

function removeEventListeners() {
    object.removeEventListener("action.talk", onTalk);
}

function onTalk(event) {
    if ( event.talk ) {
        object.dispatchEvent({ type: "toggle-dialogue-box", toggle: true, autoHide: dialogueDelay, text: `What would you like to sell?` });
        currTime = 0;
        afterDelayAction = () => {
            toggleSellShop(true);
        }
    } else {
        //EventBus.instance.send("hide-dialogue-options");
        currTime = -1;
        toggleSellShop(false);
    }
}

function toggleSellShop(toggle) {
    EventBus.instance.send("display-shop", { transactionType: "sell", sellType: "crop", toggle: toggle });
}
//#endregion
