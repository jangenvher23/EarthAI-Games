// width: 440px
const questStepStyle = `
    #ui-quest-step {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      position: absolute;
      height: 102px;
      width: fit-content; 
      left: auto;
      right: 0;
      bottom: 395px;
    }
    
    .quest-step {
      display: flex;
      justify-content: flex-start;
      flex-direction: row;
      column-gap: 8px;
      width: 100%;
      height: 100%;
      pointer-events: none;
      background: #2B241BB2;
      border-top-right-radius: 20px;
      border-bottom-right-radius: 20px;
      box-shadow: var(--drop-shadows-thick);
      box-sizing: border-box;
      padding: 10px 25px 10px 15px;
      
      .icon {
        height: 64px;
        width: 64px;
      }
      
      .quest-info {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: flex-start;
        color: var(--brown-100);
        
        .name {
          font-size: clamp(18px, 2vw, 32px);
          font-weight: 400;
          font-family: var(--default-font-family);
        }
        
        .step-name {
          font-size: clamp(20px, 3vw, 40px);
          font-weight: 700;
          font-family: var(--default-font-family);
          letter-spacing: 1px;
        }
      }
    }
      
    .quest-step.allow-transition {
      transition: transform 0.3s ease;
    }
    
    .quest-step.inactive {
      transform: translateX(-100%);
    }
    
    .quest-step.active {
      transform: translateX(0);
    }
`;

const questStepHtml = `
    <div id="quest-step" class="quest-step allow-transition inactive">
        <svg class="icon" width="128" height="128" viewBox="0 0 128 128" fill="none">
          <path class="p01" fill-rule="evenodd" clip-rule="evenodd" d="M104.235 21.4079C105.795 21.085 107.228 22.5125 106.689 24.0122C103.843 31.9332 99.6829 37.6305 94.4966 41.5908C96.1117 46.8724 99.6585 51.7135 105.496 56.0329C106.562 56.821 106.663 58.3981 105.564 59.1382C100.624 62.4651 92.9731 65.1118 87.5817 63.5294C66.776 57.4241 47.6917 49.1911 27.8298 63.1635V20.4741C38.2515 10.2173 58.5359 8.6991 82.3809 19.0832C91.1991 22.9227 99.0115 22.4891 104.235 21.4079Z" fill="#F7F0E7"/>
          <path class="p02" fill-rule="evenodd" clip-rule="evenodd" d="M39.8298 71.2369L37.9112 112.962C37.8592 116.83 29.6044 117.192 28.307 112.962L27.8298 77.82C28.1042 74.6537 38.9399 69.8805 39.8298 71.2369Z" fill="#F7F0E7"/>
        </svg>
        <section class="quest-info">
          <span class="name">Getting Started (2/4)</span>
          <span class="step-name">Harvest 5 crops</span>
        </section>
     </div>
`;

const p1_questIcon = "M104.235 21.4079C105.795 21.085 107.228 22.5125 106.689 24.0122C103.843 31.9332 99.6829 37.6305 94.4966 41.5908C96.1117 46.8724 99.6585 51.7135 105.496 56.0329C106.562 56.821 106.663 58.3981 105.564 59.1382C100.624 62.4651 92.9731 65.1118 87.5817 63.5294C66.776 57.4241 47.6917 49.1911 27.8298 63.1635V20.4741C38.2515 10.2173 58.5359 8.6991 82.3809 19.0832C91.1991 22.9227 99.0115 22.4891 104.235 21.4079Z";
const p2_questIcon = "M39.8298 71.2369L37.9112 112.962C37.8592 116.83 29.6044 117.192 28.307 112.962L27.8298 77.82C28.1042 74.6537 38.9399 69.8805 39.8298 71.2369Z";

const p1_questCompleteIcon = "M99.8663 31.333C102.042 31.3331 103.952 32.1819 105.485 33.7148C107.036 35.2654 107.866 37.2037 107.866 39.3994C107.866 41.5942 107.036 43.5317 105.487 45.082L56.5548 94.1494L56.5518 94.1523C55.0189 95.6852 53.1091 96.534 50.9337 96.5342C48.758 96.5342 46.8467 95.6854 45.3136 94.1523L22.38 71.2188C20.8103 69.6489 20.0002 67.6772 20.0675 65.4531C20.1331 63.2867 20.9827 61.3797 22.5147 59.8477C24.0653 58.2972 26.0036 57.466 28.1993 57.4658C30.3954 57.4659 32.3351 58.2969 33.8858 59.8477L33.8917 59.8545L50.9386 77.0205L94.2472 33.7148C95.7801 32.1819 97.6908 31.3332 99.8663 31.333Z";

const questStepUi = {
    main: undefined,
    questStep1: {
        main: undefined,
        name: undefined,
        text: undefined,
        icon: {
          path1: undefined,
          path2: undefined
        }
    },
}

const notifQueue = [];

let defaultTimeout = Number.MAX_VALUE;
let completeTimeout = 1.5;
let serverTimeout = 5;
const notifData = [];

let notif1Timer = 0
let notif2Timer = 0;

const gameLoopKey = "quest-step-loop";

this.init = function(game) {}
this.dispose = function() {}
this.onResumend = function() {}
this.onPaused = function() {}

// Called when the behavior is added to the target
this.onAdded = function() {
  drawUI();
  setEventListeners();

  completeTimeout = this.attributes.completeTimeout;
  serverTimeout = this.attributes.serverTimeout;
  assignGameLoopToHandler();
}

function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-quest-step";
    element.classList.add("hud");
    //element.classList.add("crucial-info");
    element.innerHTML = questStepHtml;

    questStepUi.main = element.querySelector("#quest-step");

    // Announcement Strips
    questStepUi.questStep1.main = questStepUi.main;//questStepUi.main.querySelector(".quest-info");
    questStepUi.questStep1.name = questStepUi.questStep1.main.querySelector(".name");
    questStepUi.questStep1.text = questStepUi.questStep1.main.querySelector(".step-name");
    questStepUi.questStep1.icon.path1 = questStepUi.questStep1.main.querySelector(".icon").querySelector(".p01");
    questStepUi.questStep1.icon.path2 = questStepUi.questStep1.main.querySelector(".icon").querySelector(".p02");

    notifData.push({
      stripId: "strip-1",
      strip: questStepUi.questStep1,
      active: false,
      id: undefined,
      count: 0
    });

    element.addEventListener("pointerenter", () => {
      globalThis.hoverUi = element.id;
    });
    element.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    globalThis.registerHudElement(element.id, element, { left: 0, top: 180, anchor: "left top" });

    const style = document.createElement("style");
    style.id = "quest-step-style";
    style.textContent = questStepStyle;
    document.head.appendChild(style);

}

function setEventListeners() {
    EventBus.instance.subscribe("show-quest-step", showQuestStepInfo);
    EventBus.instance.subscribe("hide-quest-step", hideQuestStepInfo);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("show-quest-step", showQuestStepInfo);
    EventBus.instance.unsubscribe("hide-quest-step", hideQuestStepInfo);
}

function showQuestStepInfo(event, data) {
    const { id, type, name, text, icon } = data;
    const existingId = notifQueue.findIndex((x) => { return x.id === id });
    const activeNotif = tryGetActiveNotif(id);
    if (existingId === -1 || activeNotif) {
        if (!activeNotif) // Non active notifs are sent to the bottom of the queue
            notifQueue.push({id, type, name, text, icon});
        else // Move active notif to front of queue
            notifQueue.unshift({id, type, name, text, icon});
    } else {
        const _notifData = notifQueue[existingId];
        if (name)
            _notifData.name = name;
        if (text)
            _notifData.text = text;
        if (type) 
            _notifData.type = type;
        if (icon)
            _notifData.icon = icon;
    }

    tryShowNotif();
}

function hideQuestStepInfo(event, data) {
    const { stripId } = data;
    hideNotif(stripId);
}

function tryShowNotif() {
    const notifData = notifQueue[0];
    if (!notifData)
      return;

    // Check if an active notif with the same id exists
    const activeNotif = tryGetActiveNotif(notifData.id);

    if (!activeNotif) {
        const stripId = "strip-1"; //tryGetInactiveStripId();

        if (!stripId)
            return;
    
        const notifStripData = getNotifDataFromId(stripId);
        showNewNotif(notifStripData, notifData);
    } else {
        updateExistingNotif(activeNotif, notifData);
    } 

    notifQueue.shift();
}

function gameLoop() {
    if (notif1Timer > 0) {
      notif1Timer--;
      if (notif1Timer <= 0)
        hideNotif("strip-1");
    }

    if (notif2Timer > 0) {
      notif2Timer--;
      if (notif2Timer <= 0)
        hideNotif("strip-2");
    }
}

function assignGameLoopToHandler() {
    globalThis.gameLoops.set(gameLoopKey, gameLoop);
}

function removeGameLoopFromHandler() {
    globalThis.gameLoops.delete(gameLoopKey);
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
  detachUI();
  removeEventListeners();
  //removeGameLoopFromHandler();
}

// Called every frame to update the behavior
this.update = function(deltaTime) {

}

// Called when attributes are updated
this.onAttributesUpdated = function() {

}

function showNewNotif(notifStripData, notifData) {
    const notifStrip = notifStripData.strip;
    const stripId = notifStripData.stripId;

    const isAlreadyActive = notifStrip.main.classList.contains("active");
    notifStrip.main.classList.add("allow-transition");
    notifStrip.main.classList.remove("inactive");
    notifStrip.main.classList.add("active");
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideOutEnd);
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideInEnd);

    notifStrip.main.addEventListener("transitionend", onNotifStripSlideInEnd);

    // Data Settings

    // Set Name
    let name = notifData.name;
    notifStrip.name.textContent = name;
    // Set Text
    let text = notifData.text;
    notifStrip.text.textContent = text;

    if ( isAlreadyActive ) {
      notifStrip.main.classList.remove("zoom-once");
      void notifStrip.text.offsetWidth; 
      notifStrip.main.classList.add("zoom-once");
    }

    if ( !notifData.icon || notifData.icon === 'quest' ) {
      notifStrip.icon.path1.setAttribute("d", p1_questIcon);
      notifStrip.icon.path2.setAttribute("d", p2_questIcon);
    } else { // if ( notifData.icon === 'complete' ) {
      notifStrip.icon.path1.setAttribute("d", p1_questCompleteIcon);
      notifStrip.icon.path2.setAttribute("d", "");
    }

    if (stripId === "strip-1")
      notif1Timer = determineTimeout(notifData.type);
    else
      notif2Timer = determineTimeout(notifData.type);

    // Strip Data Setting
    notifStripData.id = notifData.id;
    notifStripData.active = true;
}

function updateExistingNotif(notifStripData, notifData) {
    const notifStrip = notifStripData.strip;
    
    if (notifStripData.stripId === "strip-1")
      notif1Timer = determineTimeout(notifData.type); 
    else
      notif2Timer = determineTimeout(notifData.type);

    // Set Name
    let name = notifData.name;
    notifStrip.name.textContent = name;
    // Set Text
    let text = notifData.text;
    notifStrip.text.textContent = text;
}

function hideNotif(stripId) {
    const notifStripData = getNotifDataFromId(stripId);
    const notifStrip = notifStripData.strip;

    notifStripData.active = false;
    notifStripData.id = undefined,
    notifStripData.count = 0;

    notifStrip.main.classList.remove("active");
    notifStrip.main.classList.add("inactive");
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideInEnd);
    notifStrip.main.addEventListener("transitionend", onNotifStripSlideOutEnd);
}

function onNotifStripSlideInEnd(event) {
  const notifStripData = getNotifDataFromId(event.target.id);
  const notifStrip = notifStripData?.strip;

  if ( !notifStrip ) return;

  notifStrip.main.removeEventListener("transitionend", onNotifStripSlideInEnd);
  notifStrip.main.addEventListener("transitionend", onNotifStripSlideOutEnd);

  // zoom animation
  notifStrip.main.classList.remove("zoom-once");
  void notifStrip.text.offsetWidth; 
  notifStrip.main.classList.add("zoom-once");
}

function onNotifStripSlideOutEnd(event) {
    const notifStripData = getNotifDataFromId(event.target.id);
    const notifStrip = notifStripData.strip;

    notifStrip.main.classList.remove("allow-transition");
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideOutEnd);
    tryShowNotif();
}

function getNotifDataFromId(stripId) {
    //const data = notifData.find((x) => { return x.stripId === stripId; })
    const data = notifData[0];
    return data;
}

function tryGetActiveNotif(id) {
    return notifData.find((x) => { return x.id === id});
}

function tryGetInactiveStripId() {
    let stripId = undefined;
    if (notif1Timer <= 0)
      stripId = "strip-1";
    else if (notif2Timer <= 0)
      stripId = "strip-2";

    return stripId;
}

function detachUI() {
    const styleTag = document.querySelector('#quest-step-style');
    if (styleTag)
      styleTag.remove();
}

function determineTimeout(type) {
  switch (type) {
    case "server":
      return serverTimeout;
    case "error":
    case "complete":
    case "update":
      return completeTimeout;
    case "default":
    case "ftue":
      return defaultTimeout;
  }
}