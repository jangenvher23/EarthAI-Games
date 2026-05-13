const debugWindowHtml = `
<div id="debug-window">
  <section id="debug-header">
    <span class="text"> ADD ITEM DEBUG WINDOW </span>
  </section>
  <section id="debug-body">
    <div id="seed-container">
      <span id="seed-text" class="text"> Seeds: </span>
      <div class="seed-select-container">
        <select id="seed-select">
          <option value="none">none</option>
          <option value="SEED001">Carrot</option>
          <option value="SEED002">Strawberry</option>
          <option value="SEED003">Blueberry</option>
          <option value="SEED004">Orange Tulip</option>
          <option value="SEED005">Tomato</option>
          <option value="SEED006">Corn</option>
          <option value="SEED007">Daffodil</option>
          <option value="SEED008">Watermelon</option>
          <option value="SEED009">Pumpkin</option>
          <option value="SEED010">Apple</option>
          <option value="SEED011">Bamboo</option>
          <option value="SEED012">Coconut</option>
          <option value="SEED013">Cactus</option>
          <option value="SEED014">Dragon Fruit</option>
          <option value="SEED015">Mango</option>
          <option value="SEED016">Grape</option>
          <option value="SEED017">Mushroom</option>
          <option value="SEED018">Pepper</option>
          <option value="SEED019">Cacao</option>
          <option value="SEED020">Beanstalk</option>
          <option value="SEED021">Pear</option>
          <option value="SEED022">Raspberry</option>
          <option value="SEED023">Pineapple</option>
          <option value="SEED024">Peach</option>
          <option value="SEED025">Banana</option>
          <option value="SEED026">Passionfruit</option>
          <option value="SEED027">Rose</option>
          <option value="SEED028">Foxglove</option>
          <option value="SEED029">Lilac</option>
          <option value="SEED030">Pink Lily</option>
          <option value="SEED031">Purple Dahlia</option>
          <option value="SEED032">Sunflower</option>
        </select>
      </div>
      <div id="seed-item-input" class="item-input">
        <input id="seed-item-quantity" class="item-quantity" type="number" value="1">
      </div>
      <div id="seed-item-add" class="item-add">
        <button id="seed-add-button" class="add-button"> Add Seed(s) </button>
      </div>
    </div>
    <div id="egg-container">
      <span id="egg-text" class="text"> Eggs: </span>
      <div class="egg-select-container">
        <select id="egg-select">
          <option value="none">none</option>
          <option value="EGG0001">Common Egg</option>
          <option value="EGG0002">Uncommon Egg</option>
          <option value="EGG0003">Rare Egg</option>
          <option value="EGG0004">Legendary Egg</option>
        </select>
      </div>
      <div id="egg-item-input" class="item-input">
        <input id="egg-item-quantity" class="item-quantity" type="number" value="1">
      </div>
      <div id="egg-add" class="item-add">
        <button id="egg-add-button" class="add-button"> Add Egg(s) </button>
      </div>
    </div>
    <div id="pet-container">
      <span id="pet-text" class="text"> Pets: </span>
      <div class="pet-select-container">
        <select id="pet-select">
          <option value="none">none</option>
          <option value="PET0001">Bunny</option>
          <option value="PET0002">Dog</option>
          <option value="PET0003">Golden Lab</option>
          <option value="PET0004">Black Bunny</option>
          <option value="PET0005">Cat</option>
          <option value="PET0006">Chicken</option>
          <option value="PET0007">Deer</option>
          <option value="PET0008">Monkey</option>
          <option value="PET0009">Orange Tabby</option>
          <option value="PET0010">Pig</option>
          <option value="PET0011">Rooster</option>
          <option value="PET0012">Spotted Deer</option>
          <option value="PET0013">Cow</option>
          <option value="PET0014">Polar Bear</option>
          <option value="PET0015">Sea Otter</option>
          <option value="PET0016">Silver Monkey</option>
        </select>
      </div>
      <div id="pet-item-input" class="item-input">
        <input id="pet-item-quantity" class="item-quantity" type="number" value="1" disabled>
      </div>
      <div id="pet-item-add" class="item-add">
        <button id="pet-add-button" class="add-button"> Add Pet(s) </button>
      </div>
    </div>
	<div id="gear-container">
      <span id="gear-text" class="text"> Gears: </span>
      <div class="gear-select-container">
        <select id="gear-select">
          <option value="none">none</option>
          <option value="TOOL001">Shovel</option>
          <option value="TOOL002">Watering Can (x10)</option>
          <option value="TOOL003">Recall Wrench (x5)</option>
          <option value="TOOL004">Harvest Tool (x5)</option>
        </select>
      </div>
      <div id="gear-item-input" class="item-input">
        <input id="gear-item-quantity" class="item-quantity" type="number" value="1">
      </div>
      <div id="gear-item-add" class="item-add">
        <button id="gear-add-button" class="add-button"> Add Gears(s) </button>
      </div>
    </div>
	<div id="seedPack-container">
      <span id="seedPack-text" class="text"> Seed Pack: </span>
      <div class="seedPack-select-container">
        <select id="seedPack-select">
          <option value="none">none</option>
          <option value="PACK0001">Seed Pack</option>
        </select>
      </div>
      <div id="seedPack-item-input" class="item-input">
        <input id="seedPack-item-quantity" class="item-quantity" type="number" value="1">
      </div>
      <div id="seedPack-item-add" class="item-add">
        <button id="seedPack-add-button" class="add-button"> Add Seed Pack(s) </button>
      </div>
    </div>
    <div id="playcoin-container">
      <span id="playcoin-text" class="text"> Playcoins: </span>
      <div id="playcoin-item-input" class="item-input">
        <input id="playcoin-item-quantity" class="item-quantity" type="number" value="1000">
      </div>
      <div id="playcoin-item-add" class="item-add">
        <button id="playcoin-add-button" class="add-button"> Add Playcoin(s) </button>
      </div>
    </div>
    <div id="playcash-container">
      <span id="playcash-text" class="text"> Playcash: </span>
      <div id="playcash-item-input" class="item-input">
        <input id="playcash-item-quantity" class="item-quantity disable-component" type="number" value="1000" disabled>
      </div>
      <div id="playcash-item-add" class="item-add">
        <button id="playcash-add-button" class="add-button disable-component" disabled> Add Playcash </button>
      </div>
    </div>
  </section>
  <section id="debug-footer">
    <div id="close-container">
      <button id="close-button"> CLOSE DEBUG WINDOW </button>
    </div>
  </section>
</div>
`

const debugWindowStyle = `
#ui-add-item-debug-window {
  display: flex;
  position: absolute;
  justify-content: center;
  align-items: center;
  left: 50%;
  top: 50%;
  transform: scale(1) translate(-50%, -50%) !important;
  width: auto;
  height: auto;
  scale: 1 !important;
  z-index: 10000;
}

#ui-add-item-debug-window #debug-window {
  display: flex;
  flex-direction: column;
  background: #242424;
  width: 500px;
  height: 520px;
  pointer-events: all;
}

#ui-add-item-debug-window .text {
  color: white;
}

#ui-add-item-debug-window #debug-header {
  display: flex;
  justify-content: center;
  padding-top: 35px;
  font-size: 22px;
  font-weight: 700;
}

#ui-add-item-debug-window #debug-body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: 40px;
}

#ui-add-item-debug-window #seed-container, 
#ui-add-item-debug-window #pet-container, 
#ui-add-item-debug-window #egg-container,
#ui-add-item-debug-window #playcoin-container,
#ui-add-item-debug-window #playcash-container,
#ui-add-item-debug-window #gear-container,
#ui-add-item-debug-window #seedPack-container{
  display: flex;
  width: 75%;
  height: 50px;
  background: #202020;
  justify-content: flex-start;
  padding-left: 20px;
  align-items: center;
  gap: 10px;
}

#ui-add-item-debug-window .item-quantity {
  width: 40px;
  text-align: center;
}

#ui-add-item-debug-window #playcoin-container #playcoin-item-quantity,
#ui-add-item-debug-window #playcash-container #playcash-item-quantity{
  width: 100px !important;
  text-align: center;
}

#ui-add-item-debug-window .item-add {
  margin-left: auto;
  padding-right: 20px;
}

#ui-add-item-debug-window #debug-footer {
  display: flex;
  height: 100%;
  align-items: flex-end;
  padding-top: 30px;
}

#ui-add-item-debug-window #debug-footer #close-container {
  margin-left: auto;
  padding-right: 20px;
  padding-bottom: 18px;
}

.disable-component {
  opacity: 20;
  pointer-events: none;
}
`

let isDebugMode = false;
let game;
let inputManager;

const itemSelectTypeValue = {
	select: undefined,
	quantity: undefined,
	addBtn: undefined,
}

const itemInputTypeValue = {
	quantity: undefined,
	addBtn: undefined,
}

const debugWindowUi = {
	main: undefined,
	seed: { ...itemSelectTypeValue },
	egg: { ...itemSelectTypeValue },
	pet: { ...itemSelectTypeValue },
	gear: { ...itemSelectTypeValue },
	seedPack: { ...itemSelectTypeValue },
	playcoin: { ...itemInputTypeValue },
	playcash: { ...itemInputTypeValue },
	closeBtn: undefined,
}

this.init = function ( _game ) {
	game = _game;
  inputManager = _game.inputManager;
	isDebugMode = this.attributes.enabledDebugMode;

	Object.defineProperty(globalThis, 'enabledDebugMode', {
		value: isDebugMode,
		writable: false,   
		configurable: false, 
	});
	
}
this.onAdded = function() {
	subscribeListeners();
	drawUI();
}

this.onRemoved = function() {
	unsubscribeListeners();
}

function drawUI() {
	if (!globalThis.enabledDebugMode) return;
	const element = document.createElement('div');
	element.id = "ui-add-item-debug-window";
	element.classList.add("hud");
	element.classList.add("modal");
	element.innerHTML = debugWindowHtml;

	debugWindowUi.main = element;
	debugWindowUi.main.addEventListener("pointerenter", () => {
        globalThis.hoverUi = debugWindowUi.main.id;
    });
    debugWindowUi.main.addEventListener("pointerleave", () => {
        globalThis.hoverUi = undefined;
    });

	debugWindowUi.seed.select = debugWindowUi.main.querySelector("#seed-select");
	debugWindowUi.seed.quantity = debugWindowUi.main.querySelector("#seed-item-quantity");
	debugWindowUi.seed.addBtn = debugWindowUi.main.querySelector("#seed-add-button");
	debugWindowUi.seed.addBtn.addEventListener("click", () => { onAddItem("seed") });

	debugWindowUi.egg.select = debugWindowUi.main.querySelector("#egg-select");
	debugWindowUi.egg.quantity = debugWindowUi.main.querySelector("#egg-item-quantity");
	debugWindowUi.egg.addBtn = debugWindowUi.main.querySelector("#egg-add-button");
	debugWindowUi.egg.addBtn.addEventListener("click", () => { onAddItem("egg") });

	debugWindowUi.pet.select = debugWindowUi.main.querySelector("#pet-select");
	debugWindowUi.pet.quantity = debugWindowUi.main.querySelector("#pet-item-quantity");
	debugWindowUi.pet.addBtn = debugWindowUi.main.querySelector("#pet-add-button");
	debugWindowUi.pet.addBtn.addEventListener("click", () => { onAddItem("pet") });

	debugWindowUi.gear.select = debugWindowUi.main.querySelector("#gear-select");
	debugWindowUi.gear.quantity = debugWindowUi.main.querySelector("#gear-item-quantity");
	debugWindowUi.gear.addBtn = debugWindowUi.main.querySelector("#gear-add-button");
	debugWindowUi.gear.addBtn.addEventListener("click", () => { onAddItem("tool") });

	debugWindowUi.seedPack.select = debugWindowUi.main.querySelector("#seedPack-select");
	debugWindowUi.seedPack.quantity = debugWindowUi.main.querySelector("#seedPack-item-quantity");
	debugWindowUi.seedPack.addBtn = debugWindowUi.main.querySelector("#seedPack-add-button");
	debugWindowUi.seedPack.addBtn.addEventListener("click", () => { onAddItem("seed-pack") });

	debugWindowUi.playcoin.quantity = debugWindowUi.main.querySelector("#playcoin-item-quantity");
	debugWindowUi.playcoin.addBtn = debugWindowUi.main.querySelector("#playcoin-add-button");
	debugWindowUi.playcoin.addBtn.addEventListener("click", () => { onAddItem("playcoin") });

	debugWindowUi.playcash.quantity = debugWindowUi.main.querySelector("#playcash-item-quantity");
	debugWindowUi.playcash.addBtn = debugWindowUi.main.querySelector("#playcash-add-button");
	debugWindowUi.playcash.addBtn.addEventListener("click", () => { onAddItem("playcash") });

	debugWindowUi.closeBtn = debugWindowUi.main.querySelector("#close-button");
	debugWindowUi.closeBtn.addEventListener("click", onCloseBtnClicked);

	globalThis.registerHudElement('ui-add-item-debug-window', element, { isHorizontalCentered: true, isVerticalCentered: true, anchor: "left top" } );

	const style = document.createElement("style");
	style.id = "add-item-debug-window-style";
	style.textContent = debugWindowStyle;
	document.head.appendChild(style);

	toggleDebugWindow(false);
}

function subscribeListeners() {

	if (!globalThis.enabledDebugMode) return;
  inputManager.actions.set('debugShift', false);
  inputManager.bindings.bindKey("ShiftRight", true).toAction('debugShift');

}

function unsubscribeListeners() {}

function addSeedPackToInventory() {
	if (!globalThis.enabledDebugMode) return;
	game.player.userData.sendWsMessage("api:inventory:addItem", { itemId: 'PACK0001', itemType: 'seed-pack' }, onAddToInventory);
}

let isProcessing = false;
function onAddToInventory(response, inventory = undefined) {

	let inventoryData = inventory ?? response.data;
	if (!response.success) {
		isProcessing = false;
		return;
	}

	globalThis.updateUserWholeInventory(inventoryData);
	isProcessing = false;
}

function onCloseBtnClicked(event) {
	toggleDebugWindow(false);
}

async function onAddItem(type) {
	if (isProcessing) return;

	let debugItemUi = undefined;
	let itemId;
	let quantity;
	switch (type) {
		case 'seed':
			debugItemUi = debugWindowUi.seed;
			break;
		case 'egg':
			debugItemUi = debugWindowUi.egg;
			break;
		case 'pet':
			debugItemUi = debugWindowUi.pet;
			break;
		case 'tool':
			debugItemUi = debugWindowUi.gear;
			break;
		case 'seed-pack':
			debugItemUi = debugWindowUi.seedPack;
			break;
		case 'playcoin':
			debugItemUi = debugWindowUi.playcoin;
			break;
		case 'playcash':
			debugItemUi = debugWindowUi.playcash;
			break;
		default:
			return;
	}

	if (!debugItemUi) return;
	if ( debugItemUi?.select ) 
		itemId = debugItemUi.select.value;
	
	if ( debugItemUi?.quantity )
		quantity = Number(debugItemUi.quantity.value);
	else 
		quantity = 1;

	if ( type === "playcoin" || type === "playcash") {
		addCurrency(type, quantity);
	} else if ( type === "pet" ) {
		const result = await addPet(itemId, { x: 1, y: 1, z: 1});
		processPet(result, itemId);
	} else {
		debugAddToInventory(itemId, type, quantity);
	}

}

async function debugAddToInventory(itemId, type, quantity) {
	if (!type || !itemId || itemId === 'none') {
	  console.warn(`ItemId: ${itemId} --- type: ${type}`);
      return;
	}

	for (let i = 0; i < quantity; i++) {
		isProcessing = true;
    	game.player.userData.sendWsMessage("api:inventory:addItem", { itemId: itemId, itemType: type }, onAddToInventory);
		await waitUntilFalse(() => isProcessing);
  	}

}

async function addPet(id, scale) {
    return new Promise((resolve, reject) => {
        game.player.userData.sendWsMessage("api:farm:addPet", {
            petId: id,
            scale: scale
        }, (response) => {
            if (!response.success)
                console.error(response);

            resolve(response);
        })
    });
}

async function waitUntilFalse(checkFn, interval = 100) {
  while (checkFn()) {
    await new Promise(r => setTimeout(r, interval));
  }
}

function processPet(result, petId) {
	 if ( !result.success ) return;

    if ( !!result.data.inventory ) {
        onAddToInventory(result, result.data.inventory);
		console.warn("[DEBUG ADD PET] PET ADDED TO INVENTORY");
        return;
    }

    if ( result.data.petCount < 3 ) {

		const storedPosition = localStorage.getItem('farmPosition');
		let farmPosition;
		if ( storedPosition ) {
			const obj = JSON.parse(storedPosition);
			farmPosition = new THREE.Vector3(obj.x, obj.y, obj.z);
		}

        const data = { 
            id: result.data.pet._id,
            petId: petId,
            position: {
                x: farmPosition.x,
                y: farmPosition.y + 1,
                z: farmPosition.z
            },
            scale: {
                x: 1,
                y: 1,
                z: 1
            },
            age: result.data?.pet?.age ?? 1,
            exp: result.data?.pet?.exp ?? 0,
            food: result.data?.pet?.food ?? 1000,
			normalizedExp: result.data?.pet?.normalizedExp ?? 0,
			normalizedToNextAge: result.data?.pet?.normalizedToNextAge ?? 20,
			totalFood: result.data?.pet?.totalFood ?? 1000,
			lastUpdated: result.data?.pet?.lastUpdated ?? Date.now(),
			rarity: result.data?.pet?.rarity ?? 'common',
            buff: result.data?.pet?.buff ?? '',
            value: result.data?.pet?.value ?? 100
        };
        EventBus.instance.send('use-item.place-pet', data);

		console.warn("[DEBUG ADD PET] PET ADDED TO FARM");
    }
}
function toggleDebugWindow(toggle) {
	if (!globalThis.enabledDebugMode) return;
    if (debugWindowUi.main) debugWindowUi.main.style.display = toggle ? "flex" : "none";
}

function addCurrency(currencyType, currency = -1) {
    if (isProcessing)
        return;

	isProcessing = true;
	if ( currency < 0 ) currency = amount;
    game.player.userData.sendWsMessage("api:user:addCurrency", { type: currencyType, amount: currency }, onUpdateUserCurrency); 
}

function onUpdateUserCurrency(response) {
    game.player.dispatchEvent({ type: "update-user-currency", userData: response.data });
    isProcessing = false;
}

// window.showDebugWindow = () => {
// 	if (!globalThis.enabledDebugMode) return "Debug Mode is disabled";
// 	toggleDebugWindow(true);
// 	const warning = "[DEBUG WINDOW] Opening Add Item Debug Window";
// 	console.warn(warning);
// 	return warning;
// }

// window.closeDebugWindow = () => {
// 	if (!globalThis.enabledDebugMode) return "Debug Mode is disabled";
// 	toggleDebugWindow(false);
// 	const warning = "[DEBUG WINDOW] Closing Add Item Debug Window";
// 	console.warn(warning);
// 	return warning;
// }

Object.defineProperty(window, 'showDebugWindow', {
  get() {
	if (!globalThis.enabledDebugMode) return "Debug Mode is disabled";
	toggleDebugWindow(true);
	const warning = "[DEBUG WINDOW] Opening Add Item Debug Window";
	console.warn(warning);
	return warning;
  }
});

Object.defineProperty(window, 'closeDebugWindow', {
  get() {
	if (!globalThis.enabledDebugMode) return "Debug Mode is disabled";
	toggleDebugWindow(false);
	const warning = "[DEBUG WINDOW] Closing Add Item Debug Window";
	console.warn(warning);
	return warning;
  }
});

window.toggleDebugWindow = (t) => {
	if (!globalThis.enabledDebugMode) return "Debug Mode is disabled";
	toggleDebugWindow(!!t);
	const warning = "[DEBUG WINDOW] Toggling Add Item Debug Window";
	console.warn(warning);
	return warning;
}