
const avatarInformationStyle = `
    #ui-avatar-information {
      display: flex;
      justify-content: center;
      position: absolute;
      min-width: 283px;
      min-height: 77px;
    }

    .avatar-information {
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
        font-size: 22px;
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

const avatarInformationHtml = `
    <div id="avatar-information" class="avatar-information">
      <section class="info-data">
        <span class="name">Guest Player</span>
      </section>
    </div>
`;

const avatarInformationUi = {
  main: undefined,
  name: undefined,
}

let game;
let scene;
let player;
let multiplayerState;

let cssObj;
let div;
let object;

let timeToDisappear;
let xScale;
let yScale;
let zScale;

let target = undefined
let mapOfObjUi = new Map();
const offsets = {
  x: 0,
  y: 0,
  z: 0
};

let startDisappearTimer = false;
let disappearTimer;

let activeId;

// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  player = _game.player;
  multiplayerState = _game.multiplayerState;
}

this.update = function (deltaTime) {
  setPromptPosition();
}

// Called when the behavior is added to the target
this.onStart = function () {
  object = this.target;
  xScale = this.attributes.xScale;
  yScale = this.attributes.yScale;
  zScale = this.attributes.zScale;

  setEventListeners();
  if (multiplayerState) {
    multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
    multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
  }
  game.player.userData.setAvatarInformation = setAvatarInformation;
  //draw3DUI();
}

function onLoginSuccess(event, data) {
  initialSync();
}

function setAvatarInformation() {
  const syncData = JSON.stringify({ name: globalThis.userModel.name });
	multiplayerState?.setPlayerData(object.name, syncData);
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  removeEventListeners();
  detachUI();
}

//#region Events
function setEventListeners() {
  // EventBus.instance.subscribe("toggle-avatar-info", toggleAvatarInformationEvent)
  // EventBus.instance.subscribe("update-avatar-info", updateAvatarInfoEvent);
  EventBus.instance.subscribe("login.success", onLoginSuccess);
  EventBus.instance.subscribe("avatarInfo:gardenElderName:toggle", toggleGardenElderName);
}

function removeEventListeners() {
  // EventBus.instance.unsubscribe("toggle-avatar-info", toggleAvatarInformationEvent)
  // EventBus.instance.unsubscribe("update-avatar-info", updateAvatarInfoEvent);
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
  EventBus.instance.unsubscribe("avatarInfo:gardenElderName:toggle", toggleGardenElderName);
}

function toggleAvatarInformationEvent(event, data) {
  const { toggle, informationData } = data;
  toggleAvatarInformation(toggle);

  if (!toggle)
    return;

  target = informationData.target;
  if (informationData.offsetPos) {
    const { x, y, z } = informationData.offsetPos;
    setOffsetPos(x, y, z);
  } else {
    setOffsetPos(0, 0, 0);
  }

  setPromptPosition();
  setPromptInfo(informationData);
}

function updateAvatarInfoEvent(event, data) {
  const { informationData } = data;

  if (!target)
    return;

  if (informationData.target.uuid !== target?.uuid)
    return;

  setPromptInfo(informationData);
}
//#endregion

//#region UI
function draw3DUI(uuid) {
  const _div = document.createElement('div');
  _div.id = `ui-avatar-information-${uuid}`;
  //div.classList.add("css-obj");
  _div.innerHTML = avatarInformationHtml;

  // The main element is the div we just created, not a child element
  const _main = _div;
  const _name = _main.querySelector(".name");

  const _cssObj = new CSS3DSprite(_div);
  globalThis.registerWorldSpaceElement(_cssObj);

  const newObj = new THREE.Object3D();
  newObj.add(_cssObj);
  _cssObj.position.set(0, 0, 0);
  _cssObj.scale.set(xScale, yScale, 1);

  //toggleAvatarInformation(false);

  if (!document.querySelector("#avatar-information-style")) {
    const style = document.createElement("style");
    style.id = "avatar-information-style";
    style.textContent = avatarInformationStyle;
    document.head.appendChild(style);
  }

  return { objUi: newObj, mainUi: _main, nameUi: _name };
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

  const { name } = data;

  if (avatarInformationUi.name) {
    avatarInformationUi.name.innerHTML = name;
  }
}

function toggleAvatarInformation(toggle) {
  cssObj.visible = toggle;
  div.style.display = toggle ? "flex" : "none";
  if (!toggle) {
    target = undefined;
    setOffsetPos(0, 0, 0);
  }
}

function detachUI() {
  scene.remove(cssObj);

  if ( cssObj ) {
    cssObj.element.remove();

    cssObj.element = null;
    cssObj = null;
  }

  if (!document.querySelector("#avatar-information-style"))
    return;

  const styleTag = document.querySelector('#avatar-information-style');
  if (styleTag)
    styleTag.remove();
}

function toggleGardenElderName(event, data) {
  const { toggle, obj } = data;

  if ( toggle ) {
    addNameplate(obj, "garden-elder", globalThis.gardenElderData.name);
  } else {
    const nameplateData = mapOfObjUi.get("garden-elder");
    if (nameplateData && nameplateData.objUi) {
      nameplateData.objUi.visible = false;
      if (nameplateData.mainUi) {
        nameplateData.mainUi.style.display = "none";
      }
    }
  }
}

function addNameplate(_newPlayer, _uuid, _name) {

  let data;
  if ( !mapOfObjUi.has(_uuid) ) {
    data = draw3DUI(_uuid);
  } else {
    data = mapOfObjUi.get(_uuid);
  }

  const { objUi, mainUi, nameUi } = data;
  _newPlayer.add(objUi);
  objUi.visible = true;
  objUi.position.y = 1.75;
  mainUi.style.display = "flex";
  nameUi.innerHTML = _name;
  mapOfObjUi.set(_uuid, { objUi, nameUi, mainUi, _name });
}
//#endregion

//#region MULTIPLAYER

function onPlayerDataChanged(_player, _key) {
  if (player.uuid === _player.uuid) return;
  if (object.name !== _key) return;

  const newPlayer = game.scene.getObjectByProperty('uuid', _player.uuid);
  const value = _player.data.get(_key);
  if (!value) return;

  const { name } = JSON.parse(value);
  if ( name ) {
    addNameplate(newPlayer, _player.uuid, name);
  }
}

function onPlayerRemoved(_player) {
  if (player.uuid === _player.uuid) return;

  const playerInRoom = multiplayerState.getPlayers();

  let disconnectedPlayerUuid;
  for (const [key, value] of playerInRoom) {
    if (key.uuid === player.uuid) continue;
    disconnectedPlayerUuid = key.uuid;
    if (disconnectedPlayerUuid) break;
  }

  if (disconnectedPlayerUuid) {
    const target = mapOfObjUi.get(disconnectedPlayerUuid);
    if (target) game.removeObject(target.objUi);
  }
}

function initialSync() {
  if (multiplayerState) {
    const playerInRoom = multiplayerState.getPlayers();

    playerInRoom.forEach(p => {
      if (p.uuid === player.uuid) return;
      const newPlayer = game.scene.getObjectByProperty('uuid', p.uuid);
      const value = p.data.get(object.name);
      if (value) {
        const { name } = JSON.parse(value);

        if (name) {
          addNameplate(newPlayer, p.uuid, name);
        }
      }
    });
  }
}
//#endregion