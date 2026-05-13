
const announcementNotifStyle = `
    #ui-announcement-notification {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      height: 140px;
      width: 983px;
      left: 50%;
      transform: translateX(-50%);
      top: 190x;
    }
    
    @media (orientation: portrait) {
      #ui-announcement-notification {
        padding: 200px 0px 0px 0px;
      }
    }

    .announcement-notif {
      display: flex;
      flex-direction: column;
      row-gap: 12px;
      align-items: center;
      pointer-events: none;

      .notif-strip {
        display: flex;
        justify-content: center;
        align-items: center;
        background: linear-gradient(90deg, rgba(31, 23, 20, 0) 0%, rgba(31, 23, 20, 0.7) 10%, #1F1714 50%, rgba(31, 23, 20, 0.7) 90%, rgba(31, 23, 20, 0) 100%);
        height: 59px;
        width: fit-content;
        white-space: nowrap;
        
        .notif-text {
          padding: 8px 80px;
          box-sizing: border-box;
          font-family: var(--default-font-family);
          color: var(--brown-100);
          text-shadow: var(--text-drop-shadows);
          font-size: 36px;
          font-weight: 400;
          letter-spacing: 2px;
          align-items: center;
          display: flex;
          white-space: pre;

          b {
            font-family: var(--default-font-family);
          }

          .notif-icon {
            width: 48px;
            height: 48px;
          }
        }
      }
      
      .notif-strip.allow-transition {
        transition: opacity 0.5s ease, transform 0.3s ease;
      }
      
      .notif-strip.inactive {
        opacity: 0;
      }
      
      .notif-strip.active {
        display: flex;
        opacity: 1;
      }
      
      .notif-strip.pre-move {
        transform: translateY(74px);
      }
      
      .notif-strip.move {
        transform: translateY(0);
      }
    }
`;

const announcementNotifHtml = `
    <div id="announcement-notif" class="announcement-notif">
      <div id="strip-1" class="notif-strip inactive">
        <span class="notif-text">Your carrot mutated to <b>gold</b>!</span>
      </div>
      <div id="strip-2" class="notif-strip inactive">
        <span class="notif-text">Your carrot mutated to <b>gold</b>!</span>
      </div>
    </div>
`;

const announcementNotifUi = {
    main: undefined,
    notifStrip1: {
        main: undefined,
        text: undefined
    },
    notifStrip2: {
        main: undefined,
        text: undefined
    }
}

const notifQueue = [];

let defaultTimeout;
let serverTimeout;

const notifsData = []

let notif1Timer = 0
let notif2Timer = 0;

const gameLoopKey = "announcement-notif-loop";

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
    assignGameLoopToHandler();
    defaultTimeout = this.attributes.defaultTimeout;
    serverTimeout = this.attributes.serverTimeout;
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
    removeGameLoopFromHandler();
}

//#region Game Loop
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
//#endregion

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("show-announcement-notif", showAnnouncementNotifEvent);
    EventBus.instance.subscribe("hide-announcement-notif", hideAnnouncementNotifEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("show-announcement-notif", showAnnouncementNotifEvent);
    EventBus.instance.unsubscribe("hide-announcement-notif", hideAnnouncementNotifEvent);
}

function showAnnouncementNotifEvent(event, data) {
    const { id, notif, type, isStackable } = data;
    const existingId = notifQueue.findIndex((x) => { return x.id === id });
    const activeNotif = tryGetActiveNotif(id);

    if (existingId === -1 || activeNotif) {
      if (activeNotif && isStackable)
        notifQueue.unshift({id, notif, type, isStackable, count: 1});
      else
        notifQueue.push({id, notif, type, isStackable, count: 1});
      // if (!activeNotif || !isStackable)
      //    notifQueue.push({id, notif, type, isStackable, count: 1});
      // else
      //    notifQueue.unshift({id, notif, type, isStackable, count: 1});
    } else if (isStackable) {
      const notifData = notifQueue[existingId]
      notifData.count++;
    }

    tryShowNotif();
}

function hideAnnouncementNotifEvent(event, data) {
    const { stripId } = data;
    hideNotif(stripId);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-announcement-notification";
    element.classList.add("hud");
    element.classList.add("crucial-info");
    element.innerHTML = announcementNotifHtml;

    announcementNotifUi.main = element.querySelector("#announcement-notif");

    // Announcement Strips
    announcementNotifUi.notifStrip1.main = announcementNotifUi.main.querySelector("#strip-1");
    announcementNotifUi.notifStrip1.text = announcementNotifUi.notifStrip1.main.querySelector(".notif-text");

    notifsData.push({
      stripId: "strip-1",
      strip: announcementNotifUi.notifStrip1,
      active: false,
      id: undefined,
      count: 0
    });

    announcementNotifUi.notifStrip2.main = announcementNotifUi.main.querySelector("#strip-2");
    announcementNotifUi.notifStrip2.text = announcementNotifUi.notifStrip2.main.querySelector(".notif-text");

    notifsData.push({
      stripId: "strip-2",
      strip: announcementNotifUi.notifStrip2,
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

    globalThis.registerHudElement(element.id, element, { top: 190, isHorizontalCentered: true, anchor: "left top" });

    const style = document.createElement("style");
    style.id = "announcement-notif-style";
    style.textContent = announcementNotifStyle;
    document.head.appendChild(style);
}

function tryShowNotif() {
    const notifData = notifQueue[0];
    if (!notifData)
      return;

    // Check if an active notif with the same id exists
    const activeNotif = tryGetActiveNotif(notifData.id);

    if (!activeNotif || !notifData.isStackable) {
      const stripId = notifData.type === 'ftue' ? "strip-1" : tryGetInactiveStripId();

      if (!stripId)
        return;

      const notifStripData = getNotifDataFromId(stripId);
      showNewNotif(notifStripData, notifData)
    } else {
      updateExistingNotif(activeNotif, notifData)
    }

    notifQueue.shift();
}

function showNewNotif(notifStripData, notifData) {
    const notifStrip = notifStripData.strip;
    const stripId = notifStripData.stripId;

    notifStrip.main.classList.add("allow-transition");
    notifStrip.main.classList.remove("inactive");
    notifStrip.main.classList.add("active");
    notifStrip.main.removeEventListener("transitionend", onNotifStripFadeOutEnd);
    notifStrip.main.removeEventListener("transitionend", onNotifStripFadeInEnd);

    notifStrip.main.addEventListener("transitionend", onNotifStripFadeInEnd);

    let notifText = notifData.notif;
    if (notifData.count > 1)
      notifText += ` x${notifData.count}`;

    notifStrip.text.innerHTML = notifText;

    if (stripId === "strip-1")
      notif1Timer = determineTimeout(notifData.type); 
    else
      notif2Timer = determineTimeout(notifData.type);

    notifStripData.id = notifData.id;
    notifStripData.active = true;
    notifStripData.count = 1;
}

function updateExistingNotif(notifStripData, notifData) {
    const notifStrip = notifStripData.strip;
    
     if (notifStripData.stripId === "strip-1")
      notif1Timer = defaultTimeout; 
    else
      notif2Timer = defaultTimeout;

    notifStripData.count++;
    notifStrip.text.innerHTML = `${notifData.notif} x${notifStripData.count}`;
}

function determineTimeout(type) {
  switch (type) {
    case "server":
      return serverTimeout;
    case "default":
    case "error":
    case "update":
      return defaultTimeout;
    case "ftue":
      return Number.MAX_VALUE;
  }
}

function hideNotif(stripId) {
    const notifStripData = getNotifDataFromId(stripId);
    const notifStrip = notifStripData.strip;

    notifStripData.active = false;
    notifStripData.id = undefined,
    notifStripData.count = 0;

    notifStrip.main.classList.remove("active");
    notifStrip.main.classList.add("inactive");
    notifStrip.main.addEventListener("transitionend", onNotifStripFadeOutEnd);
}

function onNotifStripFadeInEnd(event) {
  const notifStripData = getNotifDataFromId(event.target.id);
  const notifStrip = notifStripData.strip;

  notifStrip.main.removeEventListener("transitionend", onNotifStripFadeInEnd);
  notifStrip.main.addEventListener("transitionend", onNotifStripFadeOutEnd);
}

function onNotifStripFadeOutEnd(event) {
    const notifStripData = getNotifDataFromId(event.target.id);
    const notifStrip = notifStripData.strip;

    notifStrip.main.classList.remove("allow-transition");
    notifStrip.main.removeEventListener("transitionend", onNotifStripFadeOutEnd);
    tryShowNotif();
}

function getNotifDataFromId(stripId) {
    const data = notifsData.find((x) => { return x.stripId === stripId; })
    return data;
}

function tryGetActiveNotif(id) {
    return notifsData.find((x) => { return x.id === id});
}

function tryGetInactiveStripId() {
    let stripId = undefined;
    if ( !notifsData[0].active )
      stripId = "strip-1";
    else if ( !notifsData[1].active )
      stripId = "strip-2";

    return stripId;
}

function detachUI() {
    const styleTag = document.querySelector('#announcement-notif-style');
    if (styleTag)
      styleTag.remove();
}
//#endregion