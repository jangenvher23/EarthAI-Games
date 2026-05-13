let player;

let currencyType;
let amount;

let processing = false;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    player = _game.player;

    currencyType = this.attributes.currencyType;
    amount = this.attributes.amount;
}

// Called when the behavior is added to the target
this.onAdded = function() {

	if ( !globalThis.enabledDebugMode ) return;
    document.addEventListener("keyup", onKeyUp);
	globalThis.addCurrency = (currency) => { addCurrency(currency) };

}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    document.removeEventListener("keyup", onKeyUp);
}

function onKeyUp(event) {
    if ( globalThis.enabledDebugMode && event.code === "Equal" )
        addCurrency()
}

function onUpdateUserCurrency(response) {
    player.dispatchEvent({ type: "update-user-currency", userData: response.data });
    processing = false;
}

//#region Fetch
function addCurrency(currency = -1) {
    if (processing)
        return;

	if ( currency < 0 ) currency = amount;
    processing = true;
    player.userData.sendWsMessage("api:user:addCurrency", { type: currencyType, amount: currency }, onUpdateUserCurrency); 
}
//#endregion