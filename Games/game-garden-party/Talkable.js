
let game;
let scene;
let object;
let shopMerchantUuid;

// Called only once when the behavior is instantiated
this.init = function(game) {
    game = game;
    scene = game.scene;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    object.userData.canTalk = true;
    shopMerchantUuid = this.attributes.shopMerchant;
    setEventListeners();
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
    const merchant = scene.getObjectByProperty('uuid', shopMerchantUuid);
    merchant.dispatchEvent({ type: "open-shop" });
}
//#endregion
