const petMenuHtml = `
<div id="ui-pet-menu">
  <div id="pet-main-menu-box">
    <div class="upper-menu">
      <div id="pet-pickup-main" class="main-box">
        <div id="pet-pickup-btn" class="btn">
          <span class="default-text"> PICK UP </span>
        </div>
      </div>
    </div>
    <div class="middle-menu"> 
      <div id="pet-cancel-main">
        <div id="pet-cancel-btn" class="btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none">
<path fill-rule="evenodd" clip-rule="evenodd" d="M26.2003 0.849609C27.005 0.849638 27.7346 1.1202 28.3071 1.69263C28.8796 2.26512 29.1501 2.99507 29.1501 3.7998C29.1501 4.60452 28.8796 5.3345 28.3071 5.90698L19.2145 14.9996L28.3071 24.0923C28.8797 24.6648 29.1501 25.395 29.1501 26.1998C29.1501 27.0046 28.8796 27.7341 28.3071 28.3066C27.7346 28.8791 27.0051 29.1496 26.2003 29.1497C25.3955 29.1497 24.6653 28.8792 24.0928 28.3066L15.0001 19.214L5.90747 28.3066C5.33499 28.8791 4.60501 29.1496 3.80029 29.1497C2.99554 29.1496 2.26562 28.8791 1.69312 28.3066C1.12068 27.7341 0.850119 27.0045 0.850098 26.1998C0.850101 25.395 1.12059 24.6648 1.69312 24.0923L10.7858 14.9996L1.69312 5.90698C1.12067 5.33451 0.850141 4.6045 0.850098 3.7998C0.850128 2.99507 1.12062 2.26512 1.69312 1.69263C2.26562 1.12014 2.99555 0.84963 3.80029 0.849609C4.60499 0.849653 5.335 1.12018 5.90747 1.69263L15.0001 10.7853L24.0928 1.69263C24.6653 1.1201 25.3955 0.849609 26.2003 0.849609Z" fill="#F7F0E7"/>
</svg>
        </div>
      </div>
    </div>
    <div class="bottom-menu">
      <div id="pet-feed-main" class="main-box">
        <div id="pet-feed-btn" class="btn">
          <span class="default-text"> FEED </span>
        </div>
      </div>
      <div id="pet-view-main" class="main-box">
        <div id="pet-view-btn" class="btn">
          <span class="default-text"> VIEW </span>
        </div>
      </div>
    </div>
  </div>
</div>
`

const petMenuStyle = `
#ui-pet-menu {
  display: flex;
  position: absolute;
  justify-content: center;
  width: 360px;
  height: 248px;

  .default-text {
    color: var(--neutral-100, #f7f0e7);
    font-size: 32px;
    font-weight: 700;
    letter-spacing: 2px;
    text-align: center;
  }
}

#pet-main-menu-box {
  display: flex;
  flex-direction: column;
  gap: 50px;
  pointer-events: all;

  .upper-menu, .middle-menu {
    display: flex;
    flex-direction: row;
    justify-content: center;
  }

  .bottom-menu {
    display: flex;
    flex-direction: row;
    gap: 50px;
  }
  
  .main-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 200px;
    background: var(--Shops-Brown-500, #683f26);
    border-radius: 18px;
    padding: 2px 2px 8px 2px;
    box-shadow: 0px 4px 0px 2px #1f171440;
  }
  
  #pet-cancel-main {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    background: var(--Red-700, #79342C);
    border-radius: 18px;
    padding: 2px 2px 8px 2px;
    box-shadow: 0px 4px 0px 2px #1f171440;
  }
  
  .btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    background: var(--Shops-Brown-500, #824f2f);
    border-radius: 16px;
    padding: 5px 24px;
  }
  
  #pet-cancel-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: var(--Red-600, #A2453A);
    border-radius: 16px;
    padding: 4px 5px;
  }
  
  .btn:hover {
    cursor: pointer;
  }
  
  .disabled-btn {
    opacity: 50%;
    cursor: none;
    pointer-events: none;
  }
}

`

const petMenuUi = {
  main: undefined,
  pickup: undefined,
  view: undefined,
  feed: undefined,
  cancel: undefined
}
let game;
let scene;

let cssObj;
let element;
let target;
let object;

let xScale;
let yScale;
let zScale;

let petMenuUIOpen = false;

// AUDIO
let buyItemAudio;
let softTransactionAudio;
let buttonClickAudio;
let openUiAudio;
let closeAudio;

const menuCooldown = 0.25;
let cooldownTimer = 0;
let isCooldown = false;

const offsets = {
  x: 0,
  y: 0,
  z: 0
};

this.init = function (_game) {
  game = _game;
  scene = _game.scene;

  game.petMenu = {
    isOpen: false,
  };
}

this.onStart = function () {
  object = this.target;

  xScale = this.attributes.xScale;
  yScale = this.attributes.yScale;
  zScale = this.attributes.zScale;

  setEventListeners();
}

this.onRemoved = function () {
  detachUI();
  removeEventListeners();
}

this.update = function (deltaTime) {
  if (!petMenuUIOpen) {
    if (!isCooldown) return;

    cooldownTimer += deltaTime;

    if (cooldownTimer >= menuCooldown) {
      resetCooldown();
    }
    return;
  }

  setPromptPosition();
}

function setEventListeners() {
  EventBus.instance.subscribe("toggle-pet-menu", togglePetMenuEvent);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-pet-menu", togglePetMenuEvent);
}

function onFirstCall() {
  draw3DUI();
  loadAudio();
}

function draw3DUI() {
  element = document.createElement('div');
  element.id = "ui-pet-menu";
  element.classList.add("css-obj");
  element.innerHTML = petMenuHtml;

  petMenuUi.main = element.querySelector("#pet-main-menu-box");

  if (!petMenuUi.main) return;

  petMenuUi.pickup = petMenuUi.main.querySelector("#pet-pickup-main");
  addOnHoverListener(petMenuUi.pickup);
  petMenuUi.pickup.addEventListener("pointerdown", onPickupButtonClick);

  petMenuUi.feed = petMenuUi.main.querySelector("#pet-feed-main");
  addOnHoverListener(petMenuUi.feed);
  petMenuUi.feed.addEventListener("pointerdown", onFeedButtonClick);

  petMenuUi.view = petMenuUi.main.querySelector("#pet-view-main");
  addOnHoverListener(petMenuUi.view);
  petMenuUi.view.addEventListener("pointerdown", onViewButtonClick);

  petMenuUi.cancel = petMenuUi.main.querySelector("#pet-cancel-main");
  addOnHoverListener(petMenuUi.cancel);
  petMenuUi.cancel.addEventListener("pointerdown", onCancelButtonClick);

  cssObj = new CSS3DSprite(element);

  globalThis.registerWorldSpaceElement(cssObj);

  object.add(cssObj);
  cssObj.position.set(0, 0, 0);
  cssObj.scale.set(xScale, yScale, 1);

  const style = document.createElement("style");
  style.id = "pet-menu-style";
  style.textContent = petMenuStyle;
  document.head.appendChild(style);
}

function addOnHoverListener(elm) {
  elm.addEventListener("pointerenter", () => {
    globalThis.hoverUi = elm.id;
  });
  elm.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });
}

function togglePetMenuEvent(event, data) {
  const { toggle, pet, offsetPos } = data;
  if (toggle && isCooldown) return;

  const isOpeningSameTarget = petMenuUIOpen && target === pet;

  if (isOpeningSameTarget) return;

  target = pet;

  if (offsetPos) {
    const { x, y, z } = offsetPos;
    setOffsetPos(x, y, z);
  } else {
    setOffsetPos(0, 0, 0);
  }

  togglePetMenuUi(toggle, toggle);
}

function togglePetMenuUi(toggle, lookAtPlayerOnDisable = true) {

  if (!petMenuUi.main) {
    onFirstCall();
  }

  const movementBehaviours = game.behaviorManager.getTargetBehaviorsById(target, "nico.petmovement");
  let movementBehaviour;

  if (movementBehaviours?.length > 0) {
    movementBehaviour = movementBehaviours[0];
  }

  if (!toggle) {
    resetOnClose();
    startCooldown();
    if (!lookAtPlayerOnDisable) movementBehaviour?.switchAction('roam');
    return;
  }

  setPromptPosition();
  cssObj.visible = true;
  element.style.display = "flex";
  petMenuUIOpen = true;
  game.petMenu.isOpen = true;

  document.removeEventListener("pointerdown", onOutsideClick);
  document.addEventListener("pointerdown", onOutsideClick);
  movementBehaviour?.switchAction('lookAtPlayer');
}

function resetOnClose() {
  petMenuUIOpen = false;
  game.petMenu.isOpen = false;
  globalThis.hoverUi = undefined;
  cssObj.visible = false;
  element.style.display = "none";
  target = undefined;
  setOffsetPos(0, 0, 0);
  document.removeEventListener("pointerdown", onOutsideClick);
}

function setOffsetPos(x, y, z) {
  offsets.x = x;
  offsets.y = y;
  offsets.z = z;
}

const center = new THREE.Vector3();
function setPromptPosition() {
  if (!target)
    return;

  const worldPos = new THREE.Vector3();
  target.getWorldPosition(worldPos);
  const { x, y, z } = worldPos

  if (!petMenuUIOpen) {
    center.set(0, 0, 0);

    const mesh = target.isMesh ? target : target.children.find(m => m.isMesh);
    if (mesh?.geometry) {
      mesh.geometry.computeBoundingBox();

      const box = new THREE.Box3().setFromObject(mesh);
      box.getCenter(center);
    }
  }

  object.position.set(x + offsets.x, y + offsets.y + center.y, z + offsets.z);
}

function detachUI() {
  scene.remove(cssObj);
  cssObj.element.remove();

  cssObj.element = null;
  cssObj = null;

  if (!document.querySelector("#pet-menu-style"))
    return;

  const styleTag = document.querySelector('#pet-menu-style');
  if (styleTag)
    styleTag.remove();
}

function onPickupButtonClick(event) {
  const data = { petObj: target }

  if (game.player.userData.isInventoryFull) {
    game.player.userData.announceFullInventory();
  } else {
    EventBus.instance.send('pool.remove-pet', data);
  }

  closeAudio?.stop();
  closeAudio?.play();

  //togglePetStatus(true);
  togglePetMenuUi(false, false);
  target = undefined;
}

function onFeedButtonClick(event) {

  const inventoryItem = globalThis.getActiveInventoryItem();

  closeAudio?.stop();
  closeAudio?.play();

  if (inventoryItem && inventoryItem.itemData.type === 'crop')
    target.dispatchEvent({ type: 'pet:addFood', food: inventoryItem, inventoryItemId: inventoryItem.inventoryItemId });
  else
    EventBus.instance.send("show-announcement-notif", { id: "feed-pet-no-crop", notif: "You’re not holding a crop!", type: "error", isStackable: true });

  EventBus.instance.send("refresh-prompt-data", { forceRefresh: true });
  togglePetMenuUi(false, false);
  target = undefined;
}

function onViewButtonClick(event) {
  const data = { toggle: true, petObj: target }
  EventBus.instance.send('toggle-pet-view', data);

  EventBus.instance.send("refresh-prompt-data", { forceRefresh: true });
  togglePetMenuUi(false);
  target = undefined;
}

function onCancelButtonClick(event) {

  closeAudio?.stop();
  closeAudio?.play();

  globalThis.rafDelay(300).then(() => { // delay to prevent opening again
    EventBus.instance.send("refresh-prompt-data", { forceRefresh: true });
    togglePetMenuUi(false, false);
    target = undefined;
  });
}

function onOutsideClick(event) {
  if (!petMenuUi.main.contains(event.target)) {
    const pet = target;
    togglePetMenuUi(false, false);
    target = undefined;
    globalThis.rafDelay(300).then(() => {
      if (!petMenuUIOpen) EventBus.instance.send("refresh-prompt-data", { forceRefresh: true });
    }, 300);
  }
}

// Call this separately from togglePetMenuUi to prevent enabling it accidentally
function togglePetStatus(toggle, pet = target) {
  EventBus.instance.send("toggle-pet-status", {
    toggle: toggle,
    pet: pet,
    offsetPos: target?.userData?.interactableData?.offsetPos
  });
}

function startCooldown() {
  isCooldown = true;
  cooldownTimer = 0;
}

function resetCooldown() {
  isCooldown = false;
  cooldownTimer = 0;
}

async function loadAudio() {
  const [
    buyItem,
    softTransaction,
    buttonClick,
    openUi,
    close
  ] = await Promise.all([
    globalThis.loadSound("SFX_BUY_ITEM", "Money Prize", "sfx", false),
    globalThis.loadSound("SFX_SOFT_TRANSACTION", "Soft Transaction", "sfx", false),
    globalThis.loadSound("SFX_BUTTON_CLICK_SHOP", "UI_2_3", "sfx", false),
    globalThis.loadSound("SFX_OPEN_UI_SHOP", "UI_2_4", "sfx", false),
    globalThis.loadSound("SFX_CLOSE_UI_SHOP", "UI_1_2", "sfx", false),
  ]);

  buyItemAudio = buyItem;
  softTransactionAudio = softTransaction;
  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}