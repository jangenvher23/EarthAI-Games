
const itemInformationStyle = `
    #ui-item-information {
      display: flex;
      justify-content: center;
      position: absolute;
      min-width: 283px;
      min-height: 77px;
    }

    .item-information {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      align-items: flex-start;
      justify-content: center;
      pointer-events: all;
      box-sizing: border-box;
      flex-shrink: 0;
      font-weight: 400;
      font-size: 28px;
      row-gap: 8px;
      color: var(--brown-100);
      -webkit-text-stroke: var(--stroke-dark-800);
      paint-order: var(--paint-fill-outer-stroke);
      line-height: 100%;
      letter-spacing: 1.5px;
    }
    
    .info-data {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 66px;
      color: var(--brown-100);
      border-radius: 20px;
      box-sizing: border-box;
      line-height: 100%;
      font-weight: 700;
      
      .name {
        display: flex;
        align-items: center;
        font-family: var(--default-font-family);
        font-size: 36px;
        height: 43px;
        color: var(--brown-100);
      }

      .name.common {
        color: var(--brown-100, #F7F0E7);
      }

      .name.uncommon {
        color: var(--Green-400, #A4CD59);
      }

      .name.rare {
        color: var(--Shops-Blue-400, #71BBC4);
      }

      .name.legendary {
        color: var(--Shops-Yellow-400, #FCDB6E);
      }

      .name.mythical {
        color: var(--Red-500, #CA5649);
      }

      .name.divine {
        color: #FB9F4A;
      }

      .name.prismatic {
        color: var(--Shops-Purple-400, #A17BCD);
      }
      
      .info {
        display: flex;
        font-family: var(--default-font-family);
        font-size: 28px;
        text-align: center;
        white-space: pre;
        align-items: center;

        .icon {
          width: 34px;
          height: 34px;
          stroke: #14100E;
          stroke-width: 14;
        }
      }

      .growth-timer {
        font-family: var(--default-font-family);
        color: #8DC130;
      } 
    }
`;

const itemInformationHtml = `
    <div id="item-information" class="item-information">
      <section class="info-data">
        <span class="name common">Carrot</span>
        <span class="info">34% Grown</span>
      </section>
    </div>
`;

const itemInformationUi = {
    main: undefined,
    name: undefined,
    info: undefined
}

let scene;
let cssObj;
let div;
let object;

let timeToDisappear;
let xScale;
let yScale;
let zScale;

let target = undefined
const offsets = {
  x: 0,
  y: 0,
  z: 0
};

let startDisappearTimer = false;
let disappearTimer;

const gameLoopKey = `item-information-loop`;

let activeId;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    scene = _game.scene;
}

this.update = function (deltaTime) {
  setPromptPosition();
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    xScale = this.attributes.xScale;
    yScale = this.attributes.yScale;
    zScale = this.attributes.zScale;
    timeToDisappear = this.attributes.timeToDisappear;

    setEventListeners();
    draw3DUI();
    globalThis.gameLoops.set(gameLoopKey, gameLoop);
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
    detachUI();
    globalThis.gameLoops.delete(gameLoopKey);
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("toggle-item-info", toggleItemInformationEvent)
    EventBus.instance.subscribe("update-item-info", updateItemInfoEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-item-info", toggleItemInformationEvent)
    EventBus.instance.unsubscribe("update-item-info", updateItemInfoEvent);
}

function toggleItemInformationEvent(event, data) {
    const { toggle, informationData } = data;
    toggleItemInformation(toggle);
    
    if (!toggle)
        return;

    disappearTimer = 0;
    target = informationData.target;
    if (informationData.offsetPos) {
      const { x, y, z } = informationData.offsetPos; 
      setOffsetPos(x, y, z);
    } else {
      setOffsetPos(0, 0, 0);
    }

    setPromptPosition();
    setPromptInfo(informationData);
    startDisappearTimer = true;
}

function updateItemInfoEvent(event, data) {
    const { informationData } = data;

    if (!target)
        return;

    if (informationData.target.uuid !== target?.uuid)
        return;

    setPromptInfo(informationData);
}
//#endregion

//#region Game Loop
function gameLoop() {
    if (!startDisappearTimer)
        return;

    if (disappearTimer >= timeToDisappear) {
        startDisappearTimer = false;
        disappearTimer = 0;
        toggleItemInformation(false);
        return
    }

    disappearTimer++;
}
//#endregion

//#region UI
function draw3DUI() {
    div = document.createElement('div');
    div.id = "ui-item-information";
    div.classList.add("css-obj");
    div.innerHTML = itemInformationHtml;

    itemInformationUi.main = div.querySelector("#item-information");
    itemInformationUi.name = itemInformationUi.main.querySelector(".name");
    itemInformationUi.info = itemInformationUi.main.querySelector(".info");

    cssObj = new CSS3DSprite(div);

    globalThis.registerWorldSpaceElement(cssObj);
    
    object.add(cssObj);
    cssObj.position.set(0, 0, 0);
    cssObj.scale.set(xScale, yScale, 1);

    toggleItemInformation(false);

    if (document.querySelector("#item-information-style"))
        return;

    const style = document.createElement("style");
    style.id = "item-information-style";
    style.textContent = itemInformationStyle;
    document.head.appendChild(style);
}

function setPromptPosition() {
    if (!target)
        return;

    const worldPos = new THREE.Vector3();
    target.getWorldPosition(worldPos);
    const { x, y, z } = worldPos
    object.position.set(x + offsets.x, y + offsets.y, z + offsets.z);
}

function setOffsetPos(x, y, z) {
    offsets.x = x;
    offsets.y = y;
    offsets.z = z;
}

function setPromptInfo(data) {
    if (!data)
        return;

    const { name, info, rarity } = data;

    
    itemInformationUi.name.innerHTML = name;
    if (rarity) {
        const lastIndex = itemInformationUi.name.classList.length - 1;
        const lastClass = itemInformationUi.name.classList.item(lastIndex);
        itemInformationUi.name.classList.replace(lastClass, rarity);
    }

    itemInformationUi.info.innerHTML = info;
}

function toggleItemInformation(toggle) {
    cssObj.visible = toggle;
    div.style.display = toggle ? "flex" : "none";
    if (!toggle) {
      target = undefined;
      setOffsetPos(0, 0, 0);
    }
}

function detachUI() {
    scene.remove(cssObj);
    cssObj.element.remove();
    
    cssObj.element = null;
    cssObj = null;

    if (!document.querySelector("#item-information-style"))
        return;

    const styleTag = document.querySelector('#item-information-style');
    if (styleTag)
        styleTag.remove();
}
//#endregion
