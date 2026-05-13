const giftNotificationStyle = `

    @media (max-width: 767px) and (orientation: portrait) {
      #ui-gift-notification {
        transform-origin: center !important;
        transform: scale(0.5) !important;
        top: 30% !important;
        right: 1% !important;
      }
    }
    
    @media (min-width: 768px) and (max-width: 1024px) and (orientation: portrait) {
      #ui-gift-notification {
        transform-origin: center !important;
        transform: scale(1) !important;
        top: 40% !important;
        right: 30% !important;
      }
    }

    .gift-notification-wrapper {
      position: relative;
      width: 400px;
      height: 250px;
      pointer-events: all;
      transition: transform 180ms ease;
    }

    .gift-notification {
      position: absolute;
      left: 0;
      top: 0;
      display: flex;
      flex-direction: column;
      height: 250px;
      width: 400px;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      box-shadow: 0px 4px 0px 2px #1F171440;
      border-radius: 16px;
      margin-bottom: 10px;
      transition: transform 300ms cubic-bezier(.22,.9,.25,1), opacity 300ms ease;
      will-change: transform, opacity;
      background: transparent;
      overflow: hidden;
      opacity: 0;
      transform: translateX(40px) scale(.98);
    }

    .gift-notification.peeked {
      transform: translateX(18px) scale(.985);
      opacity: 0.95;
      box-shadow: 0px 2px 0px 1px #1F171420;
    }

    .gift-notification.peeked.first-peek {
      transform: translateX(18px) scale(.985);
    }

    .gift-notification.peeked.second-peek {
      transform: translateX(36px) scale(.97);
    }

    .gift-notification.hidden {
      opacity: 0;
      transform: translateX(40px) scale(.98);
      pointer-events: none;
    }

    .gift-notification.front {
      z-index: 50;
      transform: translateX(0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }

    .gift-notification .header {
      position: relative;
      display: flex;
      flex-direction: row;
      background: #358747;
      height: 70px;
      width: 100%;
      border-top-left-radius: 16px;
      border-top-right-radius: 16px;
      border: 1px solid #1A4424;
      border-bottom: none;
      align-items: center;
      padding: 6px;
      box-sizing: border-box;
      column-gap: 4px;
    }

    .gift-notification .header .text {
      font-size: 28px;
      font-weight: 700;
      font-family: var(--default-font-family);
      color: var(--brown-100);
      line-height: 100%;
      -webkit-text-stroke: 1.5px #1A4424;
      paint-order: stroke fill;
      text-align: center;
      width: 100%;
    }

    .gift-notification .body {
      display: flex;
      flex-direction: column;
      row-gap: 4px;
      background: var(--Shops-Brown-600, #683F26);
      width: 100%;
      height: 100%;
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
      border: 1px solid var(--Shops-Brown-700, #4E2F1C);
      border-top: none;
      padding: 10px;
      box-sizing: border-box;
      color: var(--brown-100);
      font-weight: 700;
      line-height: 100%;
      -webkit-text-stroke: 1.5px #342013;
      paint-order: stroke fill;
      font-size: 24px;
      text-align: center;
    }

    .gift-content {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 60px;
      font-weight: 400;
      font-size: 28px;
      border-radius: 6px;
      box-sizing: border-box;
      padding: 8px;
      text-align: center;
      margin: 10px 0;
      column-gap: 8px;
    }

    .gift-icon {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 90px;
      height: 90px;
      margin-right: -4px;
    }

    .gift-icon img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 8px;
      background: transparent;
    }

    .gift-details {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      flex-grow: 1;
      height: 100%;
      text-align: center;
      margin-left: -4px;
    }

    .item-name {
      font-family: var(--default-font-family);
      font-weight: bold;
      font-size: 28px;
      margin-bottom: 6px;
      color: #FFFFFF;
    }

    .item-details {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      gap: 6px;
      font-family: var(--default-font-family);
      font-size: 24px;
      color: #FFFFFF;
    }

    .gift-buttons {
      display: flex;
      flex-direction: row;
      column-gap: 10px;
      width: 100%;
      height: 65px;
      justify-content: center;
      align-items: center;
      margin-top: 15px;
    }

    .gift-button {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 170px;
      height: 100%;
      font-family: var(--default-font-family);
      cursor: pointer;
      border-radius: 14px;
      font-size: 28px;
      font-weight: 700;
      -webkit-text-stroke: 1px;
      color: #FFFFFF;
      transition: all 0.15s ease;
      position: relative;
    }

    .gift-button:hover {
      transform: translateY(-4px);
      box-shadow: 0px 6px 0px 0px #1F171466, 0px -3px 0px 0px inset;
    }

    .decline-button {
      background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
      -webkit-text-stroke-color: #79342C;
      box-shadow: 0px 3px 0px 0px #5A281F, 0px -3px 0px 0px #A2453A inset;
      border: 1px solid #A2453A;
      border-bottom: none;
    }

    .accept-button {
      background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
      -webkit-text-stroke-color: #286535;
      box-shadow: 0px 3px 0px 0px #1A4424, 0px -3px 0px 0px #42A959 inset;
      border: 1px solid var(--Shops-Green-600, #358747);
      border-bottom: none;
    }

    .accept-button.disabled {
      background: linear-gradient(0deg, #1a3d1f 0%, #1f4a25 30%, #2a5d32 75%);
      -webkit-text-stroke-color: #1a3d1f;
      box-shadow: 0px 3px 0px 0px #0f2412, 0px -3px 0px 0px #2a5d32 inset;
      border: 1px solid #1f4a25;
      border-bottom: none;
      opacity: 0.6;
      cursor: not-allowed;
    }

    .accept-button.disabled:hover {
      transform: none;
      box-shadow: 0px 3px 0px 0px #0f2412, 0px -3px 0px 0px #2a5d32 inset;
    }

    .gift-revealed-edge {
      position: absolute;
      right: -18px;
      top: 0;
      width: 18px;
      height: 100%;
      pointer-events: none;
      z-index: 10;
      opacity: 0.95;
      border-top-right-radius: 16px;
      border-bottom-right-radius: 8px;
      box-shadow: inset -6px 0 12px -8px rgba(0,0,0,0.5);
    }

`;

let giftNotifications = new Map();
let notificationTimeouts = new Map();
let notificationContainer;
let playerLoggedIn = false;
let multiplayerState;
let game;
let player;

let giftStack = [];
let stackIndex = -1;

// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  multiplayerState = _game.multiplayerState;
  player = _game.player;
  
  if(multiplayerState){
    setupEventListeners();
  }
};

// Called when the behavior is added to the target
this.onStart = function () {

};

this.onRemoved = function () {
  removeEventListeners();
  cleanupNotifications();
};

function setupEventListeners() {
  EventBus.instance.subscribe('login.success', onLoginSuccess);
  if (game && game.player) {
    game.player.userData.handleGiftNotification = handleGiftNotification;
  }
  EventBus.instance.subscribe("gift.notification", handleGiftNotification);
  EventBus.instance.subscribe("gift.statusUpdate", handleGiftStatusUpdate);
  EventBus.instance.subscribe("inventory.updated", updateGiftAcceptButtons);
  EventBus.instance.subscribe("toggle-hud", onToggleHudEvent);
  multiplayerState.addOnPlayerDataChangedListener(onGiftNotificationReceived);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe('login.success', onLoginSuccess);
  EventBus.instance.unsubscribe("gift.notification", handleGiftNotification);
  EventBus.instance.unsubscribe("gift.statusUpdate", handleGiftStatusUpdate);
  EventBus.instance.unsubscribe("inventory.updated", updateGiftAcceptButtons);
  EventBus.instance.unsubscribe("toggle-hud", onToggleHudEvent);
  multiplayerState.removeOnPlayerDataChangedListener(onGiftNotificationReceived);
}

function onLoginSuccess(event, data) {
  playerLoggedIn = true;
  initializeSystemIfReady();
}

function initializeSystemIfReady() {
  if (playerLoggedIn && multiplayerState) {
    initializeNotificationSystem();
    loadPendingGifts();
  }
}

function initializeNotificationSystem() {
  if (document.getElementById("ui-gift-notification")) return;

  const style = document.createElement("style");
  style.id = "gift-notification-style";
  style.textContent = giftNotificationStyle;
  document.head.appendChild(style);

  drawUI();
}

function onGiftNotificationReceived(_player, _key) {
  //FOR RECEIVER!!
  if (_key === "giftNotification") {
    try {
      const giftDataString = _player.data.get(_key);
      
      if (!giftDataString || typeof giftDataString !== 'string' || giftDataString.trim() === '') {
        return;
      }
      
      const giftData = JSON.parse(giftDataString);
      
      const currentUserEmail = globalThis.userModel?.email || globalThis.userModel?.name;
      if (giftData.receiverEmail && giftData.receiverEmail !== currentUserEmail) {
        return;
      }
      
      if (giftData && Date.now() - giftData.timestamp < 30000) {
        console.log(">>>  GIFT STATUS: RECEIVER NOTIFICATION RECEIVED!: ", giftData);
        
        if (!giftNotifications.has(giftData.giftId)) {
          // push to stack (new ones on top)
          enqueueGiftNotification({
            giftId: giftData.giftId,
            senderName: giftData.senderName,
            itemData: giftData.itemData
          });
        }
      }
    } catch (error) {
      console.error(">>>  GIFT STATUS: ERROR PROCESSING RECEIVER NOTIFICATION: ", error);
    }
  }
  
  // FOR SENDERRRR
  if (_key === "giftStatusNotification") {
    try {
      const statusDataString = _player.data.get(_key);
      
      if (!statusDataString || typeof statusDataString !== 'string' || statusDataString.trim() === '') {
        return;
      }
      
      const statusData = JSON.parse(statusDataString);
      const currentUserName = globalThis.userModel?.name;
      if (statusData.senderName && statusData.senderName !== currentUserName) {
        return;
      }
      
      if (statusData && Date.now() - statusData.timestamp < 60000) {
        console.log(">>>  GIFT STATUS: SENDER NOTIFICATION RECEIVED! ", statusData);
        
        let message = "";
        let notifType = "update";
        
        if (statusData.status === 'accepted') {
          message = `${statusData.receiverName} accepted your gift!`;
          notifType = "update";
        } else if (statusData.status === 'declined') {
          message = `${statusData.receiverName} declined your gift.`;
          notifType = "error";
        } else if (statusData.status === 'expired') {
          message = `Gift request has expired.`;
          notifType = "error";
        }
        
        if (message) {
          EventBus.instance.send("show-announcement-notif", {
            id: `gift-status-${statusData.giftId}`,
            notif: message,
            type: notifType,
            isStackable: true
          });
        }
        // Refresh inventory
        if (typeof globalThis.forceRefreshInventoryAndHotbar === 'function') {
          globalThis.forceRefreshInventoryAndHotbar(false);
        }
        
        // After inventory refresh, re-evaluate accept button state
        if (statusData.status === 'accepted' || statusData.status === 'declined' || statusData.status === 'expired') {
          setTimeout(() => {
            updateGiftAcceptButtons();
          }, 300);
        }
      }
    } catch (error) {
      console.error(">>>  GIFT STATUS: ERROR PROCESSING RECEIVER NOTIFICATION: ", error);
    }
  }
}

function loadPendingGifts() {
  if (!game || !game.player || !playerLoggedIn || !multiplayerState) return;

  game.player.userData.sendWsMessage("api:gift:getPending", {}, (response) => {
    if (response.success && response.data) {
      response.data.forEach(gift => {
        if (!giftNotifications.has(gift.giftId)) {
          enqueueGiftNotification(gift);
        }
      });
    }
  });
}

function handleGiftNotification(event, data) {
  if (!playerLoggedIn || !multiplayerState) return;
  if (!giftNotifications.has(data.giftId)) {
    enqueueGiftNotification(data);
  }
}

function handleGiftStatusUpdate(event, data) {
  if (!playerLoggedIn || !multiplayerState) return;
  
  const { giftId, status, itemData } = data;
  
  let message = "";
  switch (status) {
    case 'accepted':
      message = `${itemData.name} gift was accepted!`;
      break;
    case 'declined':
      message = `${itemData.name} gift was declined.`;
      break;
    case 'expired':
      message = `${itemData.name} gift has expired.`;
      break;
  }
  
  if (message) {
    EventBus.instance.send("show-announcement-notif", {
      id: `gift-status-${giftId}`,
      notif: message,
      type: status === 'accepted' ? 'update' : 'error',
      isStackable: true
    });
  }
}

function updateGiftAcceptButtons() {
  if (!game || !game.player || !playerLoggedIn) return;
  
  setTimeout(() => {
    // Update accept button stats for all existing gift notifications
    giftNotifications.forEach((notificationElement, giftId) => {
      if (!notificationElement) return;
      
      const acceptBtn = notificationElement.querySelector(".accept-button");
      if (!acceptBtn) return;
      
      const giftData = giftStack.find(g => g.giftId === giftId);
      if (giftData) {
        const notificationId = `gift-notification-${giftId}`;
        updateAcceptButtonState(acceptBtn, giftData, notificationId);
      }
    });
  }, 100);
}

function updateAcceptButtonState(acceptBtn, giftData, notificationId) {
  if (!acceptBtn || !giftData) return;
  
  const isInventoryFull = game?.player?.userData?.isInventoryFull || false;
  
  if (isInventoryFull) {
    acceptBtn.classList.add("disabled");
    acceptBtn.onclick = () => {
      if (game?.player?.userData?.announceFullInventory) {
        game.player.userData.announceFullInventory();
      }
    };
  } else {
    acceptBtn.classList.remove("disabled");
    acceptBtn.onclick = () => acceptGift(giftData.giftId, notificationId, giftData.senderName, giftData.itemData);
  }
}

function drawUI() {
  const element = document.createElement("div")
  element.id = "ui-gift-notification";
  element.classList.add("hud");
  element.style.cssText = `
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-end;
    position: absolute;
    right: 48px;
    top: 320px;
    width: 400px;
    pointer-events: all;
    gap: 10px;
  `;

  const position = globalThis.isMobile 
        ? { top: 320, right: 48, anchor: "right top" }
        : { top: 680, right: 48, anchor: "right top" };
    
  globalThis.registerHudElement(element.id, element, position);

  const wrapper = document.createElement("div");
  wrapper.id = "ui-gift-notification-wrapper";
  wrapper.className = "gift-notification-wrapper";
  wrapper.style.cssText = "position: relative; width: 400px; height: 250px;";

  element.appendChild(wrapper);

  notificationContainer = wrapper;
}

function enqueueGiftNotification(giftData) {
  // prevent dups
  if (giftNotifications.has(giftData.giftId)) return;

  giftNotifications.set(giftData.giftId, null);
  giftStack.push(giftData);
  stackIndex = giftStack.length - 1;

  renderStack();

  const timeoutId = setTimeout(() => {
    const idx = giftStack.findIndex(g => g.giftId === giftData.giftId);
    if (idx !== -1) {
      const notificationId = `gift-notification-${giftData.giftId}`;
      handleGiftExpiration(giftData.giftId, notificationId, giftData.senderName, giftData.itemData);
    }
  }, 30000);
  notificationTimeouts.set(giftData.giftId, timeoutId);
}

function renderStack() {
  if (!notificationContainer) return;
  
  const currentGiftIds = new Set(giftStack.map(g => g.giftId));
  Array.from(giftNotifications.keys()).forEach(giftId => {
    if (!currentGiftIds.has(giftId)) {
      const el = giftNotifications.get(giftId);
      if (el && el.parentNode) {
        el.classList.add('hidden');
        setTimeout(() => {
          try { el.remove(); } catch(e) {}
        }, 320);
      }
      giftNotifications.delete(giftId);
    }
  });

  // Show the most recent gifts: newest at the front, then 2 peeked behind it
  const totalGifts = giftStack.length;
  
  for (let i = 0; i < giftStack.length; i++) {
    const giftData = giftStack[i];
    const notificationId = `gift-notification-${giftData.giftId}`;
    let notificationElement = document.getElementById(notificationId);

    // create el if not exists
    if (!notificationElement) {
      notificationElement = document.createElement("div");
      notificationElement.id = notificationId;
      notificationElement.className = "gift-notification hidden";
      notificationElement.style.zIndex = 100 + i;

      notificationElement.innerHTML = `
      <section class="header">
        <span class="text">Gift from ${giftData.senderName}</span>
      </section>
      
      <section class="body">
        <div class="gift-content">
          <div class="gift-icon" id="gift-icon-${giftData.giftId}">
          </div>
          <div class="gift-details">
            <span class="item-name">${giftData.itemData?.name || "Unknown Item"}</span>
            <div class="item-details">
              <span class="mutation-detail">${getMutationsText(giftData.itemData) ? `[${getMutationsText(giftData.itemData)}]` : ""}</span>
              <span class="mass-detail">${getMassText(giftData.itemData) ? `[${getMassText(giftData.itemData)}]` : ""}</span>
              <span class="uses-detail">[x${giftData.itemData?.uses || 1}]</span>
            </div>
          </div>
        </div>

        <section class="gift-buttons">
          <span class="gift-button decline-button">
            DECLINE
          </span>
          <span class="gift-button accept-button">
            ACCEPT
          </span>
        </section>
      </section>
      `;

      setTimeout(() => {
        const acceptBtn = notificationElement.querySelector(".accept-button");
        const declineBtn = notificationElement.querySelector(".decline-button");
        
        // added state for realtme checking
        if (acceptBtn) {
          updateAcceptButtonState(acceptBtn, giftData, notificationId);
        }
        if (declineBtn) declineBtn.onclick = () => declineGift(giftData.giftId, notificationId, giftData.senderName);
      }, 0);

      notificationContainer.appendChild(notificationElement);
      giftNotifications.set(giftData.giftId, notificationElement);

      loadGiftIcon(giftData, giftData.giftId);
    } else {
      notificationElement.style.zIndex = 100 + i;
      const acceptBtn = notificationElement.querySelector(".accept-button");
      const declineBtn = notificationElement.querySelector(".decline-button");
      
      // added update state for realtme checking
      if (acceptBtn) {
        updateAcceptButtonState(acceptBtn, giftData, notificationId);
      }
      if (declineBtn) declineBtn.onclick = () => declineGift(giftData.giftId, notificationId, giftData.senderName);
      const nameEl = notificationElement.querySelector(".item-name");
      if (nameEl) nameEl.textContent = giftData.itemData?.name || "Unknown Item";
      const mutationEl = notificationElement.querySelector(".mutation-detail");
      if (mutationEl) mutationEl.textContent = getMutationsText(giftData.itemData) ? `[${getMutationsText(giftData.itemData)}]` : "";
      const massEl = notificationElement.querySelector(".mass-detail");
      if (massEl) massEl.textContent = getMassText(giftData.itemData) ? `[${getMassText(giftData.itemData)}]` : "";
      const usesEl = notificationElement.querySelector(".uses-detail");
      if (usesEl) usesEl.textContent = `[x${giftData.itemData?.uses || 1}]`;
    }

    // Stack logic: show max 3 gifts (1 front + 2 peeked)
    // Newest gifts at the end of the array to be visible
    const positionFromEnd = totalGifts - 1 - i;
    
    if (positionFromEnd === 0) {
      // This is the newest card (front)
      notificationElement.classList.remove("peeked", "first-peek", "second-peek");
      setTimeout(() => {
        notificationElement.classList.remove("hidden");
        notificationElement.classList.add("front");
      }, 20);
      notificationElement.style.pointerEvents = "auto";
      const existingEdge = notificationElement.querySelector(".gift-revealed-edge");
      if (existingEdge) existingEdge.remove();
    } else if (positionFromEnd === 1) {
      // first peeked here
      notificationElement.classList.remove("front", "second-peek");
      notificationElement.classList.remove("hidden");
      notificationElement.classList.add("peeked", "first-peek");
      notificationElement.style.pointerEvents = "none";

      if (!notificationElement.querySelector(".gift-revealed-edge")) {
        const edge = document.createElement("div");
        edge.className = "gift-revealed-edge";
        notificationElement.appendChild(edge);
      }
    } else if (positionFromEnd === 2) {
      // second peeked here
      notificationElement.classList.remove("front", "first-peek");
      notificationElement.classList.remove("hidden");
      notificationElement.classList.add("peeked", "second-peek");
      notificationElement.style.pointerEvents = "none";

      if (!notificationElement.querySelector(".gift-revealed-edge")) {
        const edge = document.createElement("div");
        edge.className = "gift-revealed-edge";
        notificationElement.appendChild(edge);
      }
    } else {
      // Hidden cards (Max 2 peeked)
      notificationElement.classList.remove("front", "peeked", "first-peek", "second-peek");
      notificationElement.classList.add("hidden");
      notificationElement.style.pointerEvents = "none";
      const existingEdge = notificationElement.querySelector(".gift-revealed-edge");
      if (existingEdge) existingEdge.remove();
    }
  }
}

function clearNotificationTimeout(notificationIdOrGiftId) {
  const giftId = notificationIdOrGiftId?.toString().replace?.('gift-notification-', '') || notificationIdOrGiftId;

  if (notificationTimeouts.has(giftId)) {
    clearTimeout(notificationTimeouts.get(giftId));
    notificationTimeouts.delete(giftId);
    console.log(`Cleared timeout for ${giftId}`);
  }
}

function removeNotification(notificationId) {
  console.log(`Removing notification: ${notificationId}`);
  
  const giftId = notificationId.replace('gift-notification-', '');
  clearNotificationTimeout(giftId);
  
  const element = document.getElementById(notificationId);
  if (element) {
    // Animate out then remove
    element.classList.add("hidden");
    setTimeout(() => {
      try { element.remove(); } catch(e){}
    }, 320);
  }

  giftNotifications.delete(giftId);

  const idx = giftStack.findIndex(g => g.giftId === giftId);
  if (idx !== -1) {
    giftStack.splice(idx, 1);
    if (giftStack.length === 0) {
      stackIndex = -1;
    } else {
      // Always show the most recent gift after removal
      stackIndex = giftStack.length - 1;
    }
  }
  // Render immediately to update the stack
  renderStack();
}

function notifySenderOfGiftStatus(giftId, senderName, receiverName, status, itemData = null) {
  if (!multiplayerState) return;
  let senderPlayer = null;
  multiplayerState.players.forEach((player) => {
    const playerName = player.data.get('PlayerName');
    if (playerName === senderName) {
      senderPlayer = player;
    }
  });
  
  if (senderPlayer) {
    const statusData = {
      giftId: giftId,
      receiverName: receiverName,
      senderName: senderName,
      status: status,
      itemData: itemData,
      timestamp: Date.now(),
      targetPlayerName: senderName
    };
    
    multiplayerState.setPlayerData("giftStatusNotification", JSON.stringify(statusData));
    console.log(">>> GIFT STATUS: SENT TO SENDER!: ", senderName, status, statusData);
  } else {
    console.warn(">>>  GIFT STATUS: SENDER NOT FOUND ON MP: ", senderName);
    console.log(">>>  GIFT STATUS: AVAILABLE PLAYERS: ", Array.from(multiplayerState.players.values()).map(p => p.data.get('PlayerName')));
  }
}


function getMutationsText(itemData) {
  if (!itemData || !itemData.customData) return "";
  
  const customData = itemData.customData;
  const mutations = [];
  const seenEventIds = new Set();
  
  const detailsMap = {};
  if (customData.environmentMutationDetails) {
    for (let i = 0; i < customData.environmentMutationDetails.length; i++) {
      const detail = customData.environmentMutationDetails[i];
      if (detail && detail.type) {
        detailsMap[detail.type.toLowerCase()] = detail;
      }
    }
  }
  
  if (customData.growthMutation && customData.growthMutation !== "None") {
    mutations.push(customData.growthMutation);
    seenEventIds.add(customData.growthMutation);
  }
  
  if (customData.environmentMutations && customData.environmentMutations.length > 0) {
    for (let i = 0; i < customData.environmentMutations.length; i++) {
      const mutation = customData.environmentMutations[i];
      const mutationKey = mutation.toLowerCase();
      
      let displayName;
      let uniqueKey;
      
      if (mutationKey.startsWith('custom') && detailsMap[mutationKey]) {
        displayName = detailsMap[mutationKey].displayName;
        uniqueKey = detailsMap[mutationKey].eventId || displayName;
      } else {
        displayName = mutation;
        uniqueKey = mutationKey;
      }
      
      if (!seenEventIds.has(uniqueKey)) {
        mutations.push(displayName);
        seenEventIds.add(uniqueKey);
      }
    }
  }
  
  return mutations.length > 0 ? mutations.join(", ") : "";
}

function getMassText(itemData) {
  if (!itemData || !itemData.customData || !itemData.customData.mass) return "";
  return `${itemData.customData.mass}kg`;
}

function getItemDetailsText(itemData) {
  const mutationsText = getMutationsText(itemData);
  const massText = getMassText(itemData);
  const usesText = itemData?.uses ? `x${itemData.uses}` : "";
  
  const details = [];
  if (mutationsText) details.push(`[${mutationsText}]`);
  if (massText) details.push(`[${massText}]`);
  if (usesText) details.push(`[${usesText}]`);
  
  return details.length > 0 ? ` ${details.join(" ")}` : "";
}

function cleanupNotifications() {
  // toggleGiftNotification(false);
  try { toggleGiftNotification && toggleGiftNotification(false); } catch(e){/*noop*/}

  giftStack.forEach(g => {
    const t = notificationTimeouts.get(g.giftId);
    if (t) clearTimeout(t);
  });
  giftStack = [];
  stackIndex = -1;

  giftNotifications = new Map();
  notificationTimeouts = new Map();
  
  const style = document.getElementById("gift-notification-style");
  if (style) {
    style.remove();
  }
}

function getItemIconUrl(itemData) {
  if (!itemData) return null;
  
  const itemName = itemData.name;
  const itemType = itemData.type;
  const itemRarity = itemData.rarity;
  const itemId = itemData.itemId;
  
  if (!itemName) return null;
  
  console.log(">>> Getting icon for:", { itemName, itemType, itemRarity, itemId, fullItemData: itemData });
  
  const typeFolders = {
    'crop': 'crops',
    'tool': 'items',
    'pet': 'pets', 
    'egg': 'eggs'
  };
  
  const folder = typeFolders[itemType] || 'items';
  
  if (itemType === 'pet') {
    const petFileName = itemName.toLowerCase().replace(/\s+/g, '_');
    return `${globalThis.endpointUrl}/images/${folder}/${petFileName}.png`;
  }
  
  if (itemType === 'egg' && itemRarity) {
    return `${globalThis.endpointUrl}/images/${folder}/${itemRarity.toLowerCase()}.png`;
  }
  
  let fileName = itemName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
  
  if (itemId) {
    const match = itemId.match(/[a-zA-Z]+([0-9]+)/);
    if (!match) {
      fileName = itemId.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    }
  }
  //console.log(`${globalThis.endpointUrl}/images/${folder}/${fileName}.png`);
  return `${globalThis.endpointUrl}/images/${folder}/${fileName}.png`;
}

async function loadImageAsBase64(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error or image null.. status: ${response.status}`);
    }
    
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.warn(">>> Failed to load gift icon:", error);
    return null;
  }
}

async function loadGiftIcon(giftData, notificationId) {
  const iconUrl = getItemIconUrl(giftData.itemData);
  
  if (!iconUrl) {
    showFallbackIcon(notificationId, giftData.itemData?.name || 'Item');
    return;
  }

  try {
    const base64Image = await loadImageAsBase64(iconUrl);
    
    if (base64Image) {
      showActualIcon(notificationId, base64Image, giftData.itemData?.name || 'Item');
    } else {
      showFallbackIcon(notificationId, giftData.itemData?.name || 'Item');
    }
  } catch (error) {
    showFallbackIcon(notificationId, giftData.itemData?.name || 'Item');
  }
}

function showActualIcon(notificationId, base64Image, itemName) {
  const iconElement = document.getElementById(`gift-icon-${notificationId}`);
  if (iconElement) {
    // fade effect
    iconElement.innerHTML = `
      <img 
        src="${base64Image}" 
        alt="${itemName}" 
        class="revealed-item-icon"
        style="width: 90px; height: 90px; object-fit: contain; border-radius: 8px; background: transparent;"
      />
    `;
    
    // highlight effect
    let count = 0;
    const maxCount = 5;
    
    function doHighlight() {
      if (count < maxCount) {
        setTimeout(() => {
          iconElement.style.transform = 'scale(1.2)';
          setTimeout(() => {
            iconElement.style.transform = 'scale(1)';
            iconElement.style.transition = 'transform 0.3s ease';
            count++;
            setTimeout(() => {
              doHighlight();
            }, 3000);
          }, 300);
        }, 100);
      }
    }
    doHighlight();
  }
}

function showFallbackIcon(notificationId, itemName) {
  const iconElement = document.getElementById(`gift-icon-${notificationId}`);
  if (iconElement) {
    iconElement.innerHTML = `
      <svg width="128" height="129" viewBox="0 0 128 129" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M64.9943 72.6139C65.0639 72.713 65.1425 72.8121 65.2298 72.9102C65.1513 72.8967 65.0739 72.8823 65.0009 72.8678C64.9644 72.8606 64.9301 72.8534 64.8958 72.8472C64.866 72.84 64.8372 72.8338 64.8085 72.8276C64.7753 72.8203 64.7432 72.8131 64.7122 72.8059C61.0581 72.0791 57.4041 71.3522 53.75 70.6264C51.7681 70.2321 49.7862 69.8377 47.8054 69.4433H47.8043C40.6819 68.0268 33.5596 66.6113 26.4372 65.1948C26.4339 65.1948 26.4294 65.1938 26.4261 65.1928C24.2065 64.7509 21.9868 64.31 19.7671 63.8682C19.7406 63.8589 19.7107 63.8485 19.6798 63.8372C19.442 63.7525 19.087 63.607 18.6921 63.3674C18.2763 63.1155 17.8151 62.7583 17.4015 62.2607C16.4481 61.1136 16.3265 59.9098 16.3044 59.4731V44.283C16.3121 43.9506 16.3696 43.1752 16.8496 42.3513C17.3915 42.1118 18.0695 41.8785 18.8724 41.7381C20.1609 41.514 21.237 41.6224 21.9016 41.7381C36.3422 44.5793 50.7816 47.4216 65.2221 50.2628C65.2519 50.2556 65.2807 50.2473 65.3106 50.2401C65.2166 50.3289 65.1281 50.4301 65.0485 50.5457C64.6868 51.0692 64.6979 51.6019 64.7122 51.7981C64.6182 58.2115 64.5253 64.6249 64.4313 71.0373C64.4601 71.3595 64.5607 71.9934 64.9943 72.6139Z" fill="#BD782A"/>
      <path d="M111.687 42.0209V57.5342C111.637 57.9585 111.451 58.9785 110.591 59.8912C110.124 60.3847 109.62 60.6779 109.264 60.8472C109.113 60.8916 108.962 60.936 108.811 60.9804C98.5712 63.9972 88.3322 67.0129 78.0932 70.0297C76.7307 70.4313 75.367 70.8329 74.0045 71.2345C72.2261 71.7579 70.4477 72.2824 68.6693 72.8059C68.6295 72.8151 68.5886 72.8244 68.5466 72.8337H68.5455C68.489 72.8461 68.4293 72.8585 68.3685 72.8699C68.3221 72.8792 68.2745 72.8885 68.2247 72.8967C68.1628 72.9081 68.0986 72.9194 68.0334 72.9297C67.9803 72.938 67.925 72.9463 67.8686 72.9535C67.8067 72.9618 67.7425 72.97 67.6784 72.9772C67.6131 72.9845 67.5468 72.9917 67.4793 72.9979C67.424 73.003 67.3687 73.0072 67.3112 73.0113C67.2294 73.0175 67.1453 73.0227 67.0601 73.0258C67.0546 73.0268 67.048 73.0268 67.0414 73.0268C66.9861 73.0289 66.9296 73.0309 66.8721 73.032C66.8124 73.033 66.7516 73.034 66.6896 73.034H66.6786C66.61 73.034 66.5426 73.033 66.4762 73.0309C66.4253 73.0299 66.3744 73.0278 66.3236 73.0258C66.1676 73.0196 66.0172 73.0092 65.8735 72.9958C65.8336 72.9917 65.7938 72.9876 65.7551 72.9834C65.6832 72.9752 65.6136 72.9669 65.545 72.9587C65.4996 72.9525 65.4554 72.9463 65.4112 72.939C65.3492 72.9297 65.2895 72.9205 65.2298 72.9101C65.1424 72.8121 65.0639 72.7129 64.9942 72.6138C64.5607 71.9933 64.46 71.3594 64.4313 71.0373C64.5253 64.6249 64.6182 58.2115 64.7122 51.798C64.6978 51.6019 64.6868 51.0691 65.0484 50.5457C65.128 50.43 65.2165 50.3289 65.3105 50.2401C79.3595 46.6379 93.4107 43.0368 107.46 39.4357C107.893 39.3521 108.498 39.2963 109.184 39.4357C109.871 39.5751 110.435 39.8683 110.886 40.2049C111.411 40.9472 111.607 41.6523 111.687 42.0209Z" fill="#F2B11C"/>
      <path d="M110.886 40.2049C110.435 39.8683 109.871 39.5751 109.184 39.4358C108.498 39.2964 107.893 39.3521 107.46 39.4358C93.4108 43.0369 79.3596 46.638 65.3106 50.2401C65.2807 50.2473 65.2519 50.2556 65.2221 50.2628C50.7816 47.4216 36.3422 44.5793 21.9016 41.7381C21.237 41.6224 20.1609 41.514 18.8724 41.7381C18.0695 41.8785 17.3915 42.1118 16.8496 42.3513C16.9315 42.2109 17.0255 42.0685 17.1338 41.927C17.6868 41.2053 18.3581 40.8244 18.7286 40.6478C31.1054 37.7013 43.4822 34.7558 55.8601 31.8102C57.424 31.5088 59.4125 31.26 61.7162 31.2878C63.7036 31.3126 65.4389 31.5377 66.8523 31.8102C80.4124 33.8937 93.9715 35.9782 107.532 38.0616C108.012 38.1617 109.331 38.5004 110.417 39.6371C110.597 39.825 110.752 40.016 110.886 40.2049Z" fill="#F7C01C"/>
      <path d="M108.913 71.0724L108.903 71.0755C108.99 78.9416 109.078 86.8087 109.165 94.6747C109.113 95.2993 108.929 96.1552 108.369 97.0183C107.899 97.7421 107.33 98.217 106.926 98.4988C103.462 99.747 99.999 100.995 96.5352 102.243C95.7223 102.537 94.9105 102.829 94.0976 103.122C92.5117 103.694 90.9246 104.265 89.3387 104.837H89.3376C88.6762 105.075 88.0148 105.314 87.3535 105.552C84.3674 106.628 81.3824 107.705 78.3963 108.781C76.504 109.463 74.6106 110.146 72.7172 110.828C71.8722 111.132 71.0284 111.436 70.1834 111.741C70.0253 111.798 69.866 111.855 69.7079 111.912C69.166 112.073 68.5212 112.223 67.7901 112.316C67.726 112.324 67.6619 112.331 67.5988 112.339C67.1951 112.146 66.8047 111.867 66.4984 111.461C66.1655 111.019 66.0328 110.561 65.9797 110.222C65.6733 98.568 65.3681 86.914 65.064 75.2599C65.0429 74.4629 65.0219 73.6648 65.0009 72.8678C65.0739 72.8822 65.1513 72.8967 65.2299 72.9101C65.2896 72.9204 65.3493 72.9297 65.4112 72.939C65.4555 72.9462 65.4997 72.9524 65.5451 72.9586C65.6136 72.9669 65.6833 72.9752 65.7552 72.9834C65.7939 72.9875 65.8337 72.9917 65.8735 72.9958C66.0173 73.0092 66.1677 73.0195 66.3236 73.0257C66.3734 73.0288 66.4243 73.0299 66.4763 73.0309C66.5426 73.033 66.6101 73.034 66.6787 73.034H66.6897C66.7517 73.034 66.8125 73.033 66.8722 73.0319C66.9297 73.0309 66.9861 73.0288 67.0414 73.0268C67.0481 73.0268 67.0547 73.0268 67.0602 73.0257C67.1454 73.0226 67.2294 73.0175 67.3113 73.0113C67.3688 73.0072 67.4241 73.003 67.4794 72.9979C67.5468 72.9917 67.6132 72.9844 67.6784 72.9772C67.7426 72.97 67.8067 72.9617 67.8687 72.9535C67.9251 72.9462 67.9804 72.938 68.0335 72.9297C68.0987 72.9194 68.1629 72.908 68.2248 72.8967C68.2746 72.8884 68.3221 72.8791 68.3686 72.8698C68.4294 72.8585 68.4891 72.8461 68.5455 72.8337H68.5466C68.5887 72.8244 68.6296 72.8151 68.6694 72.8058C70.4478 72.2824 72.2262 71.7579 74.0045 71.2345C75.3671 70.8329 76.7307 70.4313 78.0933 70.0296C80.9831 69.1779 83.8719 68.3272 86.7618 67.4764C87.5094 67.2555 88.257 67.0356 89.0058 66.8147C90.5928 66.347 92.181 65.8793 93.7691 65.4116C94.582 65.1721 95.3949 64.9325 96.2078 64.693C100.408 63.4562 104.61 62.2183 108.811 60.9804C108.812 61.0516 108.812 61.1229 108.814 61.1941C108.816 61.3335 108.817 61.4729 108.818 61.6123C108.825 62.177 108.831 62.7417 108.837 63.3065C108.951 73.5296 109.063 83.7516 109.176 93.9747C109.184 94.1234 109.188 94.3278 109.172 94.5735C109.087 86.7395 108.999 78.9054 108.913 71.0724Z" fill="#F2B11C"/>
      <path d="M67.5988 112.339C66.463 112.465 65.4753 112.412 64.7122 112.316C63.614 112.027 62.5158 111.738 61.4176 111.45C59.0077 110.816 56.5978 110.182 54.1879 109.548C51.1111 108.738 48.0332 107.929 44.9565 107.12C44.148 106.907 43.3395 106.695 42.5311 106.482H42.53C40.4619 105.938 38.3926 105.393 36.3244 104.85C35.4408 104.617 34.556 104.385 33.6724 104.152C29.9895 103.183 26.3056 102.215 22.6227 101.246C22.2666 101.005 21.6041 100.485 21.1352 99.6067C20.7348 98.855 20.6497 98.1695 20.632 97.772C20.413 89.9566 20.194 82.1411 19.9739 74.3256C19.9463 73.3045 19.9175 72.2835 19.8888 71.2624C19.8423 69.6095 19.7959 67.9555 19.7494 66.3026C19.7273 65.5427 19.7063 64.7818 19.6853 64.022C19.6831 63.96 19.682 63.8991 19.6797 63.8372C19.7107 63.8485 19.7406 63.8588 19.7671 63.8681C21.9868 64.31 24.2064 64.7509 26.4261 65.1927C26.4294 65.1938 26.4339 65.1948 26.4372 65.1948C28.2863 65.5623 30.1366 65.9299 31.9858 66.2985C32.8672 66.4729 33.7487 66.6485 34.6301 66.824C36.6927 67.2338 38.7553 67.6437 40.818 68.0536C41.5225 68.194 42.2259 68.3344 42.9304 68.4738L47.8043 69.4432H47.8054C49.7862 69.8376 51.7681 70.232 53.75 70.6264C57.404 71.3522 61.0581 72.079 64.7122 72.8059C64.7432 72.8131 64.7753 72.8203 64.8084 72.8275C64.8372 72.8337 64.866 72.8399 64.8958 72.8472C64.9301 72.8533 64.9644 72.8606 65.0009 72.8678C65.0219 73.6648 65.0429 74.4629 65.0639 75.2599C65.3681 86.914 65.6733 98.568 65.9797 110.222C66.0327 110.561 66.1655 111.019 66.4984 111.461C66.8047 111.867 67.1951 112.147 67.5988 112.339Z" fill="#BD782A"/>
      <path d="M108.739 43.9206V57.3556C108.696 57.7232 108.536 58.6069 107.79 59.3967C107.387 59.8242 106.95 60.0781 106.641 60.2247C106.511 60.2629 106.38 60.3011 106.25 60.3404C97.3823 62.9524 88.5147 65.5645 79.6482 68.1775C78.4682 68.5255 77.287 68.8734 76.1069 69.2213C74.5663 69.6746 73.0268 70.1288 71.4862 70.5821C71.452 70.5903 71.4166 70.5986 71.3801 70.6058C71.3314 70.6161 71.2794 70.6275 71.2263 70.6368C71.1865 70.645 71.1445 70.6533 71.1014 70.6605C71.0483 70.6708 70.9919 70.6801 70.9355 70.6894C70.889 70.6967 70.8415 70.7039 70.7928 70.7101C70.7397 70.7173 70.6833 70.7245 70.628 70.7307C70.5716 70.7369 70.5141 70.7431 70.4555 70.7483C70.4079 70.7524 70.3593 70.7565 70.3095 70.7596C70.2387 70.7648 70.1657 70.77 70.0916 70.772C70.0872 70.772 70.0806 70.772 70.075 70.772C70.0275 70.7741 69.9788 70.7751 69.9279 70.7762C69.876 70.7762 69.824 70.7782 69.7698 70.7782H69.7598C69.7001 70.7782 69.6415 70.7782 69.5851 70.7751C69.5409 70.7751 69.4966 70.772 69.4524 70.771C69.3175 70.7658 69.1869 70.7565 69.0631 70.7452C69.0288 70.7421 68.9945 70.738 68.9602 70.7349C68.8983 70.7276 68.8375 70.7204 68.7777 70.7132C68.7379 70.708 68.7003 70.7029 68.6616 70.6967C68.6085 70.6884 68.5566 70.6801 68.5046 70.6719C68.4294 70.5872 68.3608 70.5015 68.3011 70.4148C67.9262 69.8779 67.8388 69.3287 67.8134 69.0499C67.8952 63.4965 67.9748 57.9431 68.0567 52.3886C68.0445 52.2183 68.0345 51.7578 68.3475 51.3046C68.4161 51.2044 68.4935 51.1167 68.5743 51.0403C80.7409 47.9213 92.9087 44.8023 105.075 41.6834C105.45 41.6111 105.974 41.5626 106.568 41.6834C107.163 41.8042 107.651 42.0581 108.043 42.3493C108.497 42.9925 108.668 43.6027 108.736 43.9217L108.739 43.9206Z" fill="#F7C01C"/>
      <path d="M106.043 45.5374V57.2018C106.005 57.5208 105.866 58.2879 105.219 58.9745C104.869 59.3451 104.489 59.5661 104.222 59.693C104.109 59.7261 103.995 59.7601 103.881 59.7932C96.1812 62.0614 88.4826 64.3286 80.784 66.5969C79.7599 66.8984 78.7347 67.2009 77.7095 67.5023C76.3724 67.8957 75.0353 68.2901 73.6982 68.6834C73.6683 68.6907 73.6373 68.6979 73.6064 68.7041C73.5644 68.7134 73.519 68.7227 73.4737 68.7309C73.4383 68.7381 73.4029 68.7454 73.3653 68.7516C73.3188 68.7598 73.2702 68.7691 73.2215 68.7763C73.1817 68.7825 73.1397 68.7887 73.0976 68.7939C73.0512 68.8001 73.0025 68.8063 72.955 68.8114C72.9063 68.8166 72.8565 68.8228 72.8057 68.8269C72.7636 68.8311 72.7227 68.8342 72.6796 68.8373C72.6177 68.8424 72.5546 68.8455 72.4905 68.8486C72.486 68.8486 72.4816 68.8486 72.4761 68.8486C72.4341 68.8507 72.392 68.8517 72.3489 68.8527C72.3036 68.8527 72.2582 68.8548 72.2118 68.8548H72.2029C72.1509 68.8548 72.1012 68.8548 72.0503 68.8527C72.0116 68.8527 71.974 68.8507 71.9353 68.8486C71.818 68.8434 71.7052 68.8362 71.5968 68.8259C71.567 68.8228 71.5371 68.8197 71.5084 68.8166C71.4542 68.8104 71.4022 68.8042 71.3502 68.798C71.3159 68.7929 71.2828 68.7887 71.2496 68.7836C71.2031 68.7763 71.1578 68.7691 71.1135 68.7619C71.0483 68.6886 70.9886 68.6132 70.9366 68.5389C70.6103 68.0722 70.5351 67.5952 70.513 67.3537C70.5838 62.5322 70.6535 57.7097 70.7242 52.8873C70.7132 52.7396 70.7054 52.3391 70.9775 51.9457C71.0372 51.859 71.1036 51.7826 71.1744 51.7155C81.7374 49.0074 92.3026 46.2994 102.867 43.5913C103.193 43.5283 103.648 43.486 104.163 43.5913C104.679 43.6966 105.103 43.9165 105.443 44.1695C105.837 44.728 105.984 45.2576 106.044 45.5354L106.043 45.5374Z" fill="#FCDA3F"/>
      <path d="M62.0247 70.7286C62.0855 70.8153 62.1552 70.902 62.2315 70.9888C62.163 70.9774 62.0944 70.964 62.0302 70.9516C61.9982 70.9454 61.9683 70.9392 61.9385 70.933C61.9119 70.9268 61.8876 70.9217 61.8621 70.9155C61.8334 70.9093 61.8046 70.9031 61.7781 70.8969C58.573 70.2588 55.3668 69.6218 52.1618 68.9848C50.4232 68.639 48.6846 68.2931 46.9472 67.9472C40.6996 66.7042 34.4509 65.4632 28.2034 64.2202C28.2 64.2202 28.1967 64.2202 28.1934 64.2181C26.2458 63.8309 24.2993 63.4438 22.3517 63.0566C22.3285 63.0484 22.302 63.0391 22.2754 63.0298C22.0664 62.9555 21.7556 62.8274 21.4094 62.6178C21.0445 62.3969 20.6397 62.083 20.2769 61.6474C19.4408 60.6407 19.3336 59.5856 19.3148 59.2026V45.8781C19.3214 45.5869 19.3723 44.9065 19.7925 44.1838C20.2681 43.9732 20.8631 43.7688 21.5665 43.646C22.6968 43.4498 23.6402 43.5448 24.2241 43.646C36.8918 46.1382 49.5583 48.6315 62.226 51.1238C62.2525 51.1176 62.2769 51.1104 62.3034 51.1042C62.2205 51.1816 62.1431 51.2704 62.0734 51.3726C61.756 51.8321 61.7659 52.2987 61.7781 52.4711C61.6951 58.0968 61.6144 63.7236 61.5315 69.3482C61.5569 69.6311 61.6454 70.1866 62.0247 70.7317V70.7286Z" fill="#F1AF1D"/>
      <path d="M58.7688 68.6617C58.8208 68.735 58.8794 68.8093 58.9436 68.8816C58.885 68.8713 58.8275 68.861 58.7733 68.8506C58.7456 68.8455 58.7202 68.8403 58.6947 68.8352C58.6726 68.83 58.6516 68.8248 58.6295 68.8207C58.6052 68.8155 58.5808 68.8104 58.5576 68.8042C55.8447 68.2642 53.1307 67.7243 50.4177 67.1853C48.9457 66.8921 47.4748 66.5999 46.0039 66.3067C40.7152 65.2547 35.4265 64.2037 30.1367 63.1516C30.1344 63.1516 30.1311 63.1516 30.1289 63.1506C28.481 62.8223 26.832 62.495 25.1842 62.1667C25.1643 62.1595 25.1421 62.1522 25.1189 62.144C24.942 62.081 24.6787 61.9726 24.3857 61.795C24.0771 61.6082 23.7342 61.3428 23.4268 60.9732C22.719 60.1215 22.6283 59.2274 22.6117 58.9032V47.6229C22.6172 47.3761 22.6604 46.8 23.0165 46.1889C23.419 46.0113 23.9223 45.8378 24.5184 45.7335C25.475 45.5673 26.2746 45.6479 26.7679 45.7335C37.4913 47.8438 48.2136 49.9541 58.937 52.0634C58.9591 52.0582 58.9801 52.052 59.0022 52.0468C58.9325 52.1129 58.8662 52.1883 58.8076 52.274C58.5388 52.6622 58.5477 53.0586 58.5576 53.2042C58.4879 57.9668 58.4194 62.7294 58.3486 67.4909C58.3696 67.7305 58.4448 68.2012 58.7666 68.6617H58.7688Z" fill="#F7C01C"/>
      <path d="M63.9967 108.698C63.0312 108.806 62.1928 108.76 61.5436 108.679C60.6102 108.433 59.6779 108.187 58.7445 107.943C56.6973 107.404 54.6491 106.866 52.602 106.327C43.6614 103.976 34.723 101.624 25.7824 99.2732C25.4794 99.0678 24.9165 98.6269 24.5183 97.8805C24.1777 97.2414 24.1058 96.6591 24.0903 96.3215C23.9045 89.6809 23.7187 83.0403 23.5307 76.3998C23.5075 75.5325 23.4831 74.6643 23.4588 73.797C23.419 72.3929 23.3803 70.9878 23.3405 69.5826C23.3217 68.9374 23.304 68.2901 23.2863 67.6448C23.2841 67.5921 23.283 67.5405 23.2819 67.4879C23.3084 67.4971 23.3338 67.5064 23.356 67.5137C25.2416 67.8895 27.1284 68.2632 29.014 68.639C29.0174 68.639 29.0207 68.6411 29.0229 68.6411C35.0747 69.8449 41.1265 71.0477 47.1772 72.2504C48.8605 72.586 50.5438 72.9205 52.2281 73.256C55.3326 73.8724 58.4381 74.4898 61.5425 75.1082C61.5691 75.1144 61.5956 75.1206 61.6244 75.1268C61.6487 75.1319 61.673 75.1371 61.6985 75.1433C61.7272 75.1485 61.7571 75.1547 61.7881 75.1609C61.8058 75.8381 61.8235 76.5164 61.8412 77.1937C62.0999 87.0957 62.3587 96.9977 62.6197 106.9C62.6651 107.188 62.7779 107.577 63.0599 107.953C63.3198 108.298 63.6516 108.535 63.9945 108.698H63.9967Z" fill="#F1AF1D"/>
      <path d="M61.2096 105.882C60.3768 105.974 59.6524 105.935 59.0928 105.865C58.2877 105.654 57.4825 105.441 56.6763 105.23C54.909 104.766 53.1416 104.3 51.3743 103.835C43.658 101.807 35.9429 99.777 28.2266 97.7473C27.9656 97.5697 27.4801 97.1898 27.1361 96.5445C26.843 95.9932 26.78 95.4904 26.7667 95.1992C26.6064 89.4682 26.446 83.7362 26.2845 78.0052C26.2646 77.2567 26.2436 76.5071 26.2226 75.7586C26.1883 74.5466 26.154 73.3335 26.1208 72.1214C26.1042 71.5639 26.0888 71.0064 26.0733 70.4488C26.0722 70.4034 26.0711 70.359 26.0688 70.3136C26.0921 70.3219 26.1131 70.3291 26.133 70.3363C27.761 70.6605 29.3889 70.9836 31.0158 71.3078C31.018 71.3078 31.0213 71.3089 31.0236 71.3089C36.247 72.3475 41.4693 73.3861 46.6928 74.4247C48.1449 74.7138 49.5993 75.0029 51.0525 75.292C53.7322 75.8247 56.412 76.3574 59.0917 76.8902C59.1149 76.8953 59.1382 76.9005 59.1625 76.9056C59.1835 76.9098 59.2045 76.9149 59.2266 76.9201C59.2521 76.9242 59.2764 76.9304 59.3041 76.9356C59.3195 77.5199 59.335 78.1053 59.3505 78.6897C59.5739 87.2361 59.7973 95.7826 60.0218 104.328C60.0605 104.577 60.1579 104.912 60.4023 105.236C60.6268 105.534 60.9132 105.739 61.2096 105.88V105.882Z" fill="#F7C01C"/>
      <path d="M105.831 73.2746L105.823 73.2767C105.898 80.0318 105.972 86.788 106.047 93.5432C106.003 94.0801 105.844 94.8141 105.364 95.5554C104.96 96.1769 104.473 96.5847 104.124 96.8274C95.9578 99.7708 87.7914 102.713 79.6239 105.657C77.9992 106.243 76.3735 106.83 74.7477 107.415C74.0222 107.676 73.2967 107.937 72.5712 108.199C72.4352 108.248 72.2991 108.298 72.1631 108.346C71.6975 108.485 71.1434 108.613 70.5163 108.693C70.461 108.7 70.4057 108.706 70.3515 108.713C70.0053 108.547 69.6702 108.307 69.407 107.959C69.1206 107.579 69.0067 107.186 68.9613 106.895C68.6981 96.8862 68.436 86.8789 68.175 76.8705C68.1573 76.186 68.1385 75.5005 68.1208 74.816C68.1838 74.8284 68.2502 74.8408 68.3177 74.8521C68.3685 74.8614 68.4205 74.8697 68.4736 74.8769C68.5112 74.8831 68.5488 74.8883 68.5886 74.8945C68.6472 74.9017 68.707 74.9079 68.7689 74.9151C68.8021 74.9193 68.8363 74.9223 68.8706 74.9265C68.9934 74.9378 69.1228 74.9461 69.2566 74.9513C69.2997 74.9544 69.3429 74.9554 69.3882 74.9564C69.4446 74.9575 69.5032 74.9585 69.5619 74.9585H69.5707C69.6238 74.9585 69.6769 74.9574 69.7278 74.9574C69.7775 74.9564 69.8262 74.9544 69.8726 74.9523C69.8793 74.9523 69.8848 74.9523 69.8892 74.9513C69.9622 74.9492 70.0341 74.9451 70.1049 74.9389C70.1547 74.9358 70.2022 74.9327 70.2498 74.9275C70.3073 74.9223 70.3637 74.9162 70.4201 74.91C70.4754 74.9038 70.5307 74.8965 70.5838 74.8893C70.6324 74.8831 70.68 74.8759 70.7253 74.8697C70.7806 74.8604 70.8359 74.8511 70.889 74.8408C70.9321 74.8336 70.9731 74.8263 71.0129 74.8181C71.0649 74.8077 71.1168 74.7974 71.1644 74.7871H71.1655C71.202 74.7788 71.2374 74.7706 71.2717 74.7634C72.7979 74.3132 74.3252 73.8631 75.8526 73.4129C77.0227 73.0681 78.1939 72.7233 79.364 72.3784C88.1575 69.7881 96.9499 67.1988 105.743 64.6074C105.744 64.6683 105.744 64.7302 105.746 64.7911C105.748 64.9109 105.749 65.0307 105.75 65.1504C105.756 65.6357 105.761 66.1199 105.765 66.6051C105.864 75.3849 105.96 84.1626 106.057 92.9423C106.064 93.0693 106.067 93.2448 106.053 93.4565C105.98 86.7282 105.905 80.0009 105.831 73.2746Z" fill="#F7C01C"/>
      <path d="M103.382 75.0235L103.376 75.0256C103.441 80.8981 103.506 86.7715 103.571 92.644C103.533 93.1096 103.394 93.7487 102.976 94.394C102.626 94.9339 102.201 95.288 101.899 95.4987C94.7988 98.058 87.6997 100.615 80.6005 103.175C79.1871 103.685 77.7737 104.194 76.3602 104.703C75.7298 104.93 75.0995 105.157 74.4691 105.384C74.3507 105.426 74.2324 105.47 74.114 105.512C73.7093 105.633 73.2282 105.744 72.6818 105.814C72.6343 105.82 72.5867 105.825 72.5392 105.831C72.2383 105.688 71.9464 105.478 71.7174 105.176C71.4697 104.846 71.3702 104.503 71.3303 104.251C71.1014 95.5503 70.8736 86.85 70.6469 78.1497C70.6314 77.554 70.6159 76.9583 70.5993 76.3636C70.6546 76.374 70.7121 76.3853 70.7707 76.3956C70.815 76.4029 70.8603 76.4101 70.9057 76.4173C70.9388 76.4225 70.972 76.4266 71.0063 76.4318C71.0572 76.438 71.1091 76.4442 71.1633 76.4504C71.1921 76.4535 71.222 76.4566 71.2507 76.4597C71.3591 76.469 71.4708 76.4772 71.5869 76.4813C71.6245 76.4844 71.6621 76.4844 71.7008 76.4855C71.7506 76.4865 71.8015 76.4875 71.8524 76.4875H71.8601C71.9066 76.4875 71.9519 76.4865 71.9972 76.4865C72.0393 76.4855 72.0813 76.4844 72.1233 76.4824C72.1277 76.4824 72.1333 76.4824 72.1377 76.4813C72.2007 76.4793 72.2638 76.4751 72.3246 76.471C72.3677 76.4679 72.4087 76.4648 72.4496 76.4607C72.5004 76.4566 72.5502 76.4504 72.5989 76.4452C72.6464 76.44 72.694 76.4338 72.7404 76.4277C72.7825 76.4225 72.8245 76.4163 72.8632 76.4101C72.913 76.4018 72.9605 76.3936 73.007 76.3853C73.0435 76.3791 73.0789 76.3719 73.1143 76.3657C73.1596 76.3564 73.2038 76.3471 73.2459 76.3378H73.247C73.2779 76.3316 73.3089 76.3244 73.3388 76.3172C74.6659 75.9269 75.9942 75.5346 77.3213 75.1443C78.3388 74.8449 79.3563 74.5445 80.3738 74.2451C88.0182 71.9923 95.6615 69.7416 103.307 67.4889C103.308 67.5426 103.308 67.5952 103.308 67.6489C103.31 67.7532 103.311 67.8564 103.311 67.9607C103.317 68.3819 103.321 68.8042 103.326 69.2254C103.411 76.8582 103.495 84.4888 103.579 92.1216C103.585 92.2321 103.588 92.3849 103.576 92.5686C103.513 86.7199 103.447 80.8712 103.382 75.0235Z" fill="#FCDA3F"/>
      <path d="M76.776 16.5871C79.0211 16.5871 81.2242 17.2416 82.7095 18.7263C83.8896 19.9053 84.3519 21.3414 84.5255 22.4203C85.4368 22.2851 86.3647 22.219 87.2849 22.219C91.7098 22.219 95.9567 23.7532 97.2861 26.5655C98.6121 29.3685 96.8658 33.0791 94.332 36.0339C98.7316 36.7101 103.132 37.3864 107.532 38.0626C108.012 38.1628 109.331 38.5014 110.417 39.6381C110.597 39.826 110.752 40.017 110.886 40.2059C111.411 40.9483 111.607 41.6534 111.687 42.022V57.5352C111.637 57.9596 111.451 58.9796 110.591 59.8923C110.124 60.3858 109.62 60.679 109.264 60.8483C109.113 60.8927 108.962 60.9371 108.811 60.9815C108.812 61.0527 108.812 61.124 108.813 61.1952C108.816 61.3346 108.817 61.474 108.818 61.6133C108.825 62.1781 108.831 62.7428 108.837 63.3075C108.951 73.5306 109.063 83.7527 109.176 93.9758C109.184 94.1245 109.188 94.3289 109.172 94.5746C109.087 86.7406 108.999 78.9065 108.913 71.0735L108.903 71.0766C108.99 78.9426 109.078 86.8097 109.165 94.6758C109.113 95.3004 108.929 96.1563 108.369 97.0194C107.899 97.7431 107.33 98.2181 106.926 98.4999C103.462 99.7481 99.999 100.996 96.5351 102.245C95.7222 102.538 94.9105 102.83 94.0976 103.123C92.5116 103.695 90.9246 104.266 89.3387 104.838H89.3375C88.6762 105.076 88.0148 105.315 87.3534 105.553C84.3674 106.629 81.3824 107.706 78.3963 108.782C76.504 109.464 74.6106 110.147 72.7172 110.829C71.8722 111.133 71.0284 111.437 70.1834 111.742C70.0253 111.799 69.866 111.856 69.7079 111.913C69.1659 112.074 68.5212 112.224 67.7901 112.317C67.726 112.325 67.6618 112.332 67.5988 112.34C67.1232 112.392 66.6731 112.414 66.2539 112.414C65.6744 112.414 65.1546 112.373 64.7122 112.317C63.614 112.028 62.5158 111.739 61.4176 111.451C59.0077 110.817 56.5978 110.183 54.1879 109.549C51.1111 108.74 48.0333 107.93 44.9565 107.121C44.148 106.908 43.3396 106.696 42.5311 106.483C42.5167 106.479 42.4924 106.472 42.4603 106.464C42.4437 106.46 42.426 106.455 42.4061 106.45C42.3652 106.439 42.3177 106.427 42.2635 106.412C42.2369 106.405 42.2082 106.398 42.1783 106.39C41.9969 106.342 41.7636 106.281 41.5092 106.214C41.4661 106.203 41.4229 106.191 41.3798 106.18C41.3367 106.169 41.2924 106.157 41.2482 106.145C41.204 106.134 41.1597 106.122 41.1144 106.11C41.0701 106.099 41.0248 106.086 40.9806 106.075C40.8921 106.052 40.8025 106.028 40.7129 106.005C40.6731 105.994 40.6333 105.984 40.5935 105.974C40.4375 105.932 40.2871 105.893 40.1478 105.856C40.0316 105.826 39.9244 105.797 39.8292 105.772C39.6235 105.719 39.4764 105.679 39.4278 105.667C39.2619 105.624 37.9137 105.27 37.0433 105.04C37.0057 105.03 36.967 105.021 36.9305 105.01C36.894 105.001 36.8586 104.992 36.8243 104.983C36.5678 104.915 36.3809 104.866 36.3245 104.851C35.4408 104.618 34.556 104.386 33.6724 104.153C29.9895 103.184 26.3056 102.216 22.6227 101.247C22.2666 101.006 21.6041 100.486 21.1352 99.6077C20.7348 98.8561 20.6497 98.1706 20.632 97.7731C20.413 89.9576 20.194 82.1421 19.9739 74.3266C19.9463 73.3056 19.9175 72.2845 19.8888 71.2634C19.8423 69.6105 19.7959 67.9566 19.7494 66.3036C19.7273 65.5438 19.7063 64.7829 19.6853 64.023C19.6831 63.9611 19.682 63.9002 19.6798 63.8382C19.442 63.7536 19.087 63.608 18.6921 63.3685C18.2763 63.1165 17.8151 62.7593 17.4015 62.2617C16.4481 61.1147 16.3265 59.9109 16.3044 59.4741V44.284C16.3121 43.9516 16.3696 43.1762 16.8496 42.3524C16.9315 42.2119 17.0255 42.0695 17.1338 41.928C17.6868 41.2064 18.3581 40.8254 18.7286 40.6489C23.1093 39.6061 27.4901 38.5633 31.8719 37.5206C29.1213 33.7915 27.5133 28.5498 30.2616 25.2626C31.9659 23.2246 35.0227 22.3233 38.2676 22.3233C40.0891 22.3233 41.9704 22.6072 43.7023 23.1347C44.1016 22.3336 44.8923 21.2795 46.4208 20.6445C47.3597 20.2553 48.4403 20.0808 49.575 20.0808C52.6694 20.0808 56.1742 21.3734 58.3386 23.1265C60.869 25.1748 61.38 27.697 61.6675 29.1187C61.8378 29.9612 61.8611 30.6488 61.8423 31.2909C62.7912 31.3064 63.6815 31.3684 64.5065 31.4582C65.6401 28.7026 65.2895 27.091 66.38 24.3293C67.0259 22.6918 68.1728 19.7886 71.0538 18.08C72.6586 17.1291 74.7344 16.5871 76.776 16.5871ZM76.776 13.4898C74.0875 13.4898 71.4243 14.1908 69.2754 15.4648C65.4444 17.7362 63.9735 21.4663 63.2668 23.2586C63.2104 23.4011 63.1573 23.5405 63.1075 23.6778C62.4893 22.7032 61.6532 21.71 60.5129 20.786C57.6595 18.4764 53.3662 16.9835 49.5761 16.9835C47.9171 16.9835 46.4031 17.2633 45.0748 17.8136C43.9102 18.2978 43.0122 18.9338 42.3221 19.6028C40.9783 19.354 39.6081 19.2249 38.2676 19.2249C36.1807 19.2249 34.2508 19.5274 32.531 20.1252C30.4905 20.8335 28.8471 21.9206 27.6471 23.3557C25.7946 25.5723 25.1332 28.4745 25.736 31.7493C25.9616 32.9779 26.3686 34.2468 26.9293 35.5001C23.9233 36.2156 20.9162 36.9311 17.9102 37.6466L17.5519 37.7322L17.2223 37.8892C16.1175 38.4157 15.1553 39.189 14.4375 40.1254C14.2561 40.3618 14.088 40.6127 13.9376 40.8719C13.3448 41.8898 13.0175 43.0461 12.9898 44.2169V44.251V44.2851V59.5485L12.9931 59.6218C13.0761 61.2602 13.712 62.8729 14.7826 64.1614C15.2537 64.7282 15.8012 65.2299 16.4139 65.6584C16.4205 65.902 16.4282 66.1447 16.4349 66.3883L16.5046 68.8651L16.5742 71.345C16.603 72.365 16.6317 73.3851 16.6594 74.4051C16.8795 82.2237 17.0984 90.0392 17.3174 97.8546V97.8784L17.3196 97.9021C17.3683 98.9841 17.6525 100.022 18.1668 100.987C18.7497 102.079 19.6167 103.035 20.6751 103.753L21.1551 104.078L21.7258 104.228L23.7165 104.751C26.7358 105.545 29.7551 106.339 32.7743 107.134L33.2532 107.26C33.9765 107.45 34.7009 107.64 35.4242 107.831L35.4364 107.834L35.4485 107.837C35.474 107.843 35.5271 107.858 35.6012 107.877L35.9164 107.96C35.9529 107.969 35.9894 107.98 36.027 107.989C36.0535 107.996 36.0811 108.003 36.1088 108.011L36.1176 108.013L36.1276 108.016L36.1453 108.021C37.0179 108.251 38.3694 108.605 38.5364 108.65L38.5474 108.653L38.5585 108.656C38.5773 108.661 38.6138 108.67 38.6636 108.684C38.7354 108.702 38.8295 108.727 38.9401 108.756L39.0518 108.786C39.1159 108.803 39.1834 108.821 39.253 108.839C39.3338 108.86 39.4178 108.882 39.5041 108.905L39.691 108.954L39.6998 108.956L39.7087 108.958L39.8193 108.987C39.9144 109.012 40.0106 109.038 40.1046 109.062L40.1444 109.072C40.1666 109.078 40.1887 109.083 40.2108 109.09C40.255 109.101 40.2982 109.112 40.3413 109.124C40.38 109.134 40.4198 109.144 40.4585 109.155L40.4829 109.161L40.6123 109.195C40.8158 109.249 41.0071 109.299 41.1697 109.341L41.2692 109.367C41.2913 109.373 41.3123 109.379 41.3333 109.384L41.3433 109.387H41.3477L41.3566 109.39C41.4163 109.405 41.4694 109.42 41.5169 109.432C41.5402 109.438 41.5623 109.445 41.5833 109.45L41.5944 109.453L41.6309 109.462C42.1717 109.605 42.7125 109.747 43.2533 109.89L44.0606 110.101L48.6769 111.315L53.2921 112.53L60.5218 114.431C61.6155 114.718 62.706 115.005 63.7976 115.292L63.8164 115.298L64.042 115.356L64.2743 115.385C64.9323 115.468 65.6003 115.51 66.2595 115.51C66.8379 115.51 67.4218 115.478 67.9947 115.414H68.0014L68.008 115.413L68.0279 115.411C68.0987 115.403 68.1706 115.395 68.2425 115.385C69.0797 115.279 69.9136 115.103 70.7187 114.864L70.8116 114.836L70.9034 114.803L71.1467 114.715L71.379 114.632L71.9353 114.431C72.5944 114.194 73.2536 113.956 73.9127 113.719C75.8094 113.035 77.7028 112.353 79.5962 111.671C81.0882 111.133 82.5812 110.595 84.0743 110.057C85.5673 109.519 87.0593 108.981 88.5523 108.443L89.9602 107.935L90.5386 107.727C91.3316 107.441 92.1235 107.156 92.9164 106.87C93.7105 106.584 94.5035 106.298 95.2976 106.012L96.5152 105.573L97.7351 105.133L102.93 103.261L108.124 101.39L108.549 101.237L108.914 100.983C109.842 100.337 110.614 99.5437 111.211 98.6259C111.931 97.516 112.369 96.2337 112.479 94.9164L112.49 94.7801V94.7553C112.509 94.4662 112.512 94.1823 112.499 93.8912C112.386 83.6856 112.273 73.4811 112.16 63.2755C112.159 63.1083 112.157 62.941 112.155 62.7738C112.487 62.5219 112.798 62.2441 113.084 61.9427C114.434 60.5107 114.865 58.9393 114.99 57.8728L115.01 57.7046V41.7133L114.945 41.4097C114.719 40.3629 114.287 39.3841 113.66 38.4983C113.43 38.1731 113.173 37.8634 112.899 37.5763C111.691 36.3127 110.044 35.4124 108.262 35.0397L108.17 35.0201L108.077 35.0056L101.477 33.9907L99.7756 33.7295C101.262 30.6839 101.48 27.7518 100.326 25.3132C99.3564 23.2607 97.4431 21.5975 94.7943 20.5041C92.6023 19.5987 90.0078 19.1207 87.2915 19.1207C87.1699 19.1207 87.0471 19.1207 86.9254 19.1238C86.4698 18.1874 85.8704 17.3408 85.1404 16.6108C83.1243 14.5976 80.157 13.4898 76.7827 13.4898H76.776Z" fill="#2B241B"/>
      <path d="M36.1983 102.012C36.2404 102.958 36.2824 103.905 36.3244 104.85C35.4407 104.617 34.556 104.385 33.6723 104.152C33.6303 103.207 33.5883 102.261 33.5462 101.315C33.513 100.583 33.481 99.8524 33.4478 99.1204C33.0386 89.9297 32.6294 80.738 32.2191 71.5474C32.1848 70.7844 32.1516 70.0204 32.1173 69.2574C32.0731 68.2715 32.0289 67.2845 31.9857 66.2985C31.6738 59.312 31.3631 52.3266 31.0512 45.3402C31.0468 45.0656 31.0799 44.5236 31.4261 43.9671C32.0587 42.9491 33.2178 42.7116 33.4168 42.6745C41.9383 40.4744 50.4586 38.2753 58.9789 36.0752C59.0817 36.2745 59.1857 36.4727 59.2886 36.6719C51.5391 38.6728 43.7885 40.6736 36.038 42.6745C35.8389 42.7116 34.6798 42.9491 34.0472 43.9671C33.7011 44.5236 33.6679 45.0656 33.6723 45.3402C33.9919 52.5011 34.3105 59.6631 34.6301 66.824C34.6743 67.81 34.7174 68.797 34.7617 69.7829C34.796 70.5459 34.8303 71.3099 34.8634 72.0729C35.276 81.3213 35.6885 90.5698 36.101 99.8183C36.1331 100.549 36.1652 101.281 36.1983 102.012Z" fill="#AF2E24"/>
      <path d="M42.531 106.482C42.2955 106.42 39.6677 105.729 39.4266 105.666C39.191 105.604 36.5644 104.913 36.3244 104.85C36.2823 103.905 36.2403 102.958 36.1983 102.012C36.1651 101.281 36.1331 100.549 36.101 99.8183C35.6885 90.5698 35.2759 81.3213 34.8634 72.0728C34.8302 71.3099 34.7959 70.5459 34.7617 69.7829C34.7174 68.797 34.6743 67.81 34.63 66.824C34.3104 59.6631 33.9919 52.5011 33.6723 45.3402C33.6679 45.0656 33.701 44.5235 34.0472 43.9671C34.6798 42.9491 35.8389 42.7116 36.0379 42.6745C43.7885 40.6736 51.5391 38.6728 59.2885 36.6719C59.9112 37.8716 60.5338 39.0713 61.1565 40.271C54.8647 41.895 48.5729 43.519 42.2811 45.144C42.0809 45.1812 40.9219 45.4187 40.2904 46.4366C39.9442 46.9931 39.911 47.5351 39.9154 47.8098C40.2163 54.5577 40.516 61.3057 40.8179 68.0536C40.861 69.0406 40.9053 70.0276 40.9495 71.0136C40.9838 71.7765 41.017 72.5405 41.0524 73.3035C41.1099 74.6054 41.1674 75.9073 41.226 77.2092C41.5854 85.29 41.946 93.3698 42.3065 101.451C42.322 101.789 42.3862 103.224 42.405 103.645C42.4304 104.212 42.5067 105.923 42.531 106.482Z" fill="#8D1E1C"/>
      <path d="M96.5351 102.243C95.7222 102.537 94.9104 102.829 94.0975 103.122L94.0743 100.449C94.0688 99.7408 94.0621 99.0336 94.0555 98.3254C93.9748 88.9788 93.8929 79.6322 93.8111 70.2857C93.8056 69.5661 93.7989 68.8475 93.7923 68.1279C93.7845 67.2225 93.7768 66.317 93.7691 65.4116C93.7116 58.7813 93.6529 52.15 93.5954 45.5198C93.6109 45.2121 93.6264 44.1147 92.7936 43.0864C92.0582 42.1768 91.0937 41.8588 90.7553 41.7638C81.5228 39.9478 72.2913 38.1317 63.0588 36.3157C63.0643 36.2352 63.0709 36.1557 63.0765 36.0751V35.3215C73.1164 37.2965 83.1563 39.2715 93.1962 41.2466C93.5346 41.3416 94.499 41.6595 95.2345 42.5691C96.0672 43.5974 96.0518 44.6949 96.0363 45.0025C96.0938 51.5657 96.1513 58.1299 96.2077 64.693C96.2166 65.5984 96.2243 66.5039 96.232 67.4093C96.2387 68.1289 96.2442 68.8475 96.2508 69.5671C96.3316 78.86 96.4134 88.1539 96.4942 97.4468C96.4997 98.155 96.5063 98.8622 96.5119 99.5705L96.5351 102.243Z" fill="#D23827"/>
      <path d="M94.0975 103.122C92.5116 103.694 90.9245 104.265 89.3386 104.837C89.3309 103.946 89.322 103.056 89.3143 102.165C89.3087 101.456 89.3021 100.749 89.2966 100.04C89.2125 90.5894 89.1307 81.1396 89.0477 71.6888C89.0411 70.9692 89.0356 70.2506 89.0289 69.531L89.0057 66.8147C88.9504 60.5489 88.8951 54.2841 88.8409 48.0183C88.8564 47.7106 88.8719 46.6132 88.0402 45.5849C87.3036 44.6753 86.3392 44.3583 86.0019 44.2623C78.2713 42.7416 70.5406 41.2208 62.8099 39.7C62.8929 38.5726 62.9747 37.4431 63.0588 36.3157C72.2913 38.1318 81.5228 39.9478 90.7553 41.7639C91.0937 41.8588 92.0582 42.1768 92.7936 43.0864C93.6264 44.1147 93.6109 45.2122 93.5954 45.5198C93.6529 52.1501 93.7116 58.7814 93.7691 65.4116C93.7768 66.3171 93.7845 67.2225 93.7923 68.1279C93.7989 68.8475 93.8056 69.5661 93.8111 70.2857C93.8929 79.6323 93.9748 88.9788 94.0555 98.3254C94.0621 99.0337 94.0688 99.7409 94.0743 100.449L94.0975 103.122Z" fill="#AF2E24"/>
      <path d="M89.3375 104.837C88.6762 105.075 88.0148 105.314 87.3534 105.552C87.3402 104.663 87.3258 103.775 87.3125 102.886C87.3015 102.179 87.2904 101.474 87.2794 100.768C87.1323 91.2925 86.9841 81.8158 86.837 72.3402C86.8259 71.6227 86.8148 70.9041 86.8038 70.1866C86.7894 69.2832 86.775 68.3798 86.7618 67.4764C86.6556 60.7079 86.5505 53.9403 86.4455 47.1717C86.4167 46.9373 86.3039 46.3014 85.7531 45.7242C85.2798 45.2287 84.7312 45.0346 84.4835 44.9633C77.2328 43.5675 69.981 42.1706 62.7303 40.7737C62.7569 40.4155 62.7834 40.0583 62.81 39.7C70.5406 41.2208 78.2713 42.7415 86.002 44.2623C86.3393 44.3583 87.3037 44.6753 88.0403 45.5849C88.8719 46.6131 88.8564 47.7106 88.841 48.0183C88.8952 54.2841 88.9505 60.5489 89.0058 66.8147L89.029 69.531C89.0356 70.2506 89.0411 70.9692 89.0478 71.6888C89.1307 81.1396 89.2126 90.5894 89.2966 100.04C89.3022 100.748 89.3088 101.456 89.3143 102.164C89.322 103.056 89.3298 103.946 89.3375 104.837Z" fill="#8D1E1C"/>
      <path d="M44.9564 107.12C44.148 106.907 43.3395 106.695 42.531 106.482C42.5034 105.88 42.4315 104.257 42.4039 103.645C42.3839 103.189 42.3231 101.815 42.3065 101.451C41.946 93.3698 41.5854 85.29 41.226 77.2092C41.1674 75.9073 41.1088 74.6054 41.0513 73.3035C41.017 72.5406 40.9827 71.7766 40.9495 71.0136C40.9053 70.0276 40.861 69.0406 40.8179 68.0547C40.516 61.3057 40.2163 54.5577 39.9154 47.8098C39.911 47.5352 39.9442 46.9931 40.2904 46.4367C40.9219 45.4187 42.0809 45.1812 42.2811 45.1441C48.5729 43.519 54.8647 41.895 61.1565 40.271C61.2439 40.4382 61.3301 40.6065 61.4175 40.7738C55.5028 42.4246 49.5882 44.0745 43.6735 45.7243C43.5717 45.7418 43.4059 45.7769 43.2156 45.8533C43.0243 45.9297 42.8086 46.0474 42.6062 46.2291C41.9548 46.8145 41.967 47.5971 41.9714 47.7313C42.291 54.6455 42.6107 61.5597 42.9303 68.4738C42.9756 69.4608 43.021 70.4468 43.0674 71.4338C43.1028 72.1978 43.1371 72.9608 43.1725 73.7248C43.6093 83.157 44.0451 92.5903 44.4808 102.023C44.5151 102.755 44.5483 103.486 44.5826 104.218C44.6158 104.944 44.6501 105.67 44.6832 106.397C44.6899 106.523 44.7242 106.826 44.9564 107.12Z" fill="#6C1D13"/>
      <path d="M61.6487 36.0752C62.32 35.2916 63.2988 34.0196 64.1294 32.2996C65.7208 29.0051 65.1833 27.3584 66.38 24.3272C67.0259 22.6898 68.1727 19.7876 71.0538 18.0789C74.4236 16.0812 79.8727 15.8923 82.7095 18.7252C84.8163 20.8293 84.6338 23.7532 84.6139 24.004C84.1395 30.0592 75.3648 33.9979 70.1303 35.3215C66.6122 36.2104 63.5686 36.2022 61.6476 36.0752H61.6487Z" fill="#AF2E24"/>
      <path d="M66.2606 35.6447C66.7705 35.049 67.5137 34.0836 68.1441 32.7776C69.3529 30.276 68.9437 29.0258 69.8528 26.7245C70.3438 25.4815 71.2142 23.2772 73.4018 21.9805C75.961 20.4639 80.0984 20.3203 82.2517 22.4709C83.8509 24.0691 83.7127 26.2888 83.6972 26.4788C83.3366 31.0762 76.6743 34.0671 72.7006 35.0717C70.0297 35.7469 67.7183 35.7397 66.2606 35.6436V35.6447Z" fill="#8D1E1C"/>
      <path d="M69.9932 34.9581C70.3559 34.5348 70.8846 33.8482 71.3325 32.9191C72.1918 31.1402 71.9009 30.2513 72.5479 28.6149C72.8963 27.7311 73.5157 26.1639 75.0717 25.2409C76.891 24.162 79.834 24.0598 81.3646 25.5898C82.5027 26.7265 82.4031 28.3051 82.3932 28.4404C82.1366 31.709 77.3998 33.8369 74.5729 34.5513C72.674 35.0314 71.0306 35.0262 69.9932 34.9581Z" fill="#6C1D13"/>
      <path d="M63.8297 39.3469C63.3254 38.5736 62.6209 37.3471 62.1652 35.814C61.2915 32.8777 62.2017 31.7514 61.6687 29.1176C61.3811 27.696 60.8702 25.1738 58.3397 23.1254C55.3813 20.7302 49.919 19.1929 46.4219 20.6435C43.8251 21.7203 43.3584 24.0123 43.3219 24.2095C42.4526 28.9793 50.4365 34.2467 55.4299 36.5996C58.7854 38.1813 61.8611 38.9525 63.8308 39.3459L63.8297 39.3469Z" fill="#AF2E24"/>
      <path d="M59.2665 37.8376C58.8838 37.2501 58.3485 36.3189 58.0024 35.1553C57.3388 32.9263 58.03 32.0704 57.6253 30.0706C57.4063 28.9907 57.0192 27.0766 55.0981 25.5207C52.8519 23.7016 48.7035 22.5349 46.0492 23.6355C44.0772 24.4532 43.7222 26.1938 43.6957 26.3435C43.0354 29.9653 49.0983 33.9649 52.8895 35.751C55.4377 36.9517 57.7735 37.5371 59.2676 37.8365L59.2665 37.8376Z" fill="#8D1E1C"/>
      <path d="M55.65 36.3571C55.3779 35.939 54.9974 35.2772 54.7508 34.4492C54.2786 32.8644 54.7707 32.2553 54.4832 30.8336C54.3272 30.0655 54.0518 28.7037 52.686 27.598C51.0879 26.3044 48.1394 25.4743 46.2504 26.2579C44.848 26.8391 44.5959 28.077 44.5771 28.1834C44.107 30.7593 48.4192 33.6026 51.1144 34.8735C52.926 35.7273 54.5871 36.1434 55.65 36.3561V36.3571Z" fill="#6C1D13"/>
      <path d="M54.3273 38.1049C63.0865 37.8375 68.3818 35.3195 71.7329 32.4163C75.7696 28.9215 75.7796 25.9161 79.9258 23.8223C85.7885 20.8634 95.1837 22.1178 97.2861 26.5634C99.1375 30.4774 95.0023 36.1568 91.096 39.0837C81.2828 46.4377 65.6125 41.8929 61.0183 40.5611C58.1384 39.7259 55.8469 38.7874 54.3262 38.1049H54.3273Z" fill="#D23827"/>
      <path d="M58.2612 39.8353C64.8704 39.6329 68.8651 37.7333 71.3944 35.5435C74.4403 32.9067 74.448 30.6384 77.5767 29.0599C81.9995 26.8277 89.0887 27.7734 90.6757 31.1278C92.0726 34.0805 88.9527 38.3662 86.0053 40.5745C78.6009 46.1228 66.7782 42.6941 63.311 41.6885C61.1378 41.0587 59.4092 40.3505 58.2612 39.8353Z" fill="#AF2E24"/>
      <path d="M63.8297 40.8956C68.6064 40.749 71.494 39.3759 73.3222 37.7942C75.523 35.8884 75.5286 34.2489 77.7902 33.108C80.9876 31.4944 86.1104 32.1778 87.2573 34.603C88.267 36.737 86.0119 39.8343 83.8819 41.4304C78.5312 45.4404 69.9855 42.9626 67.4805 42.2357C65.91 41.7804 64.6603 41.2683 63.8308 40.8967L63.8297 40.8956Z" fill="#8D1E1C"/>
      <path d="M64.7443 36.2507C61.3202 36.2156 56.7593 35.6261 53.5144 32.7663C50.6322 30.2265 51.2571 28.0739 48.6979 25.7778C44.2497 21.7875 33.9997 20.7912 30.2616 25.2616C26.9525 29.2189 29.9596 36.0123 33.6723 39.5845C36.2481 42.0623 39.1413 42.9688 42.2635 43.9475C45.1235 44.8436 51.9185 46.9735 58.3629 44.3439C59.8958 43.7183 62.6452 42.5527 63.9978 39.8673C64.7167 38.4395 64.7841 37.0932 64.7443 36.2507Z" fill="#D23827"/>
      <path d="M62.2282 38.4694C59.6071 38.4425 56.1156 37.9914 53.6305 35.8016C51.4241 33.8575 51.903 32.2087 49.9432 30.4516C46.5379 27.3966 38.6901 26.6336 35.8278 30.0561C33.2941 33.0863 35.5967 38.2866 38.439 41.0215C40.4109 42.9181 42.6262 43.6129 45.0162 44.3614C47.206 45.048 52.4084 46.6782 57.3421 44.665C58.5155 44.1859 60.6212 43.2939 61.6564 41.2373C62.2072 40.144 62.2581 39.1136 62.2282 38.4684V38.4694Z" fill="#AF2E24"/>
      <path d="M59.4755 40.1822C57.6263 40.1636 55.1644 39.8446 53.4126 38.3011C51.8565 36.93 52.1938 35.7675 50.8125 34.5276C48.4103 32.3739 42.8772 31.835 40.8589 34.2488C39.0727 36.386 40.6952 40.0531 42.7003 41.9817C44.0905 43.3197 45.6532 43.8091 47.3387 44.3377C48.8826 44.8219 52.5511 45.971 56.0304 44.5514C56.8577 44.2138 58.343 43.584 59.0729 42.1345C59.4611 41.3633 59.4976 40.6365 59.4755 40.1822Z" fill="#8D1E1C"/>
      </svg>
    `;
  }
}

// rev accept/decline to work with stack logic,,.
function acceptGift(giftId, notificationId, senderName, itemData) {
  if (!game || !game.player || !playerLoggedIn || !multiplayerState) return;
  
  clearNotificationTimeout(giftId);

  game.player.userData.sendWsMessage("api:gift:accept", { giftId }, (response) => {
    if (response.success) {
      const currentUserName = globalThis.userModel?.name || "Someone";
      
      EventBus.instance.send("show-announcement-notif", {
        id: `gift-accepted-${giftId}`,
        notif: `You accepted ${senderName}'s gift!`,
        type: "update",
        isStackable: false
      });

      // Notify the sender!
      notifySenderOfGiftStatus(giftId, senderName, currentUserName, 'accepted', itemData);

      const itemName = itemData?.name || "Item";
      const itemCount = itemData?.uses || 1;
      const itemDetails = getItemDetailsText(itemData);
      const fullItemName = itemName + itemDetails;
      
      EventBus.instance.send("show-item-get-notif", { 
        id: itemName.toLowerCase(), 
        source: undefined, 
        icon: undefined, 
        item: fullItemName, 
        count: undefined 
      });

      if (typeof globalThis.forceRefreshInventoryAndHotbar === 'function') {
        globalThis.forceRefreshInventoryAndHotbar(false);
      }

      if (response.data && response.data.inventory) {
        globalThis.updateUserWholeInventory(response.data.inventory);
      }

    } else {
      console.error(">>>  GIFT STATUS: ERROR ACCEPTING GIFT: ", response.message);
    }
    
    removeNotification(notificationId);
  });
}

function declineGift(giftId, notificationId, senderName) {
  if (!game || !game.player || !playerLoggedIn || !multiplayerState) return;
  
  clearNotificationTimeout(giftId);

  game.player.userData.sendWsMessage("api:gift:decline", { giftId }, (response) => {
    if (response.success) {
      EventBus.instance.send("show-announcement-notif", {
        id: `gift-declined-${giftId}`,
        notif: `You declined ${senderName}'s gift.`,
        type: "update",
        isStackable: false
      });
      // Notify the sender!
      const currentUserName = globalThis.userModel?.name || "Someone";
      notifySenderOfGiftStatus(giftId, senderName, currentUserName, 'declined');
    } else {
      console.error(">>>  GIFT STATUS: ERROR DECLINING GIFT: ", response.message);
    }
    
    removeNotification(notificationId);
  });
}

function handleGiftExpiration(giftId, notificationId, senderName, itemData) {
  //console.log(`Gift ${giftId} expired - auto closing notification`);
  
  // Show expiration announcement to receiver
  EventBus.instance.send("show-announcement-notif", {
    id: `gift-expired-${giftId}`,
    notif: `Gift from ${senderName} has expired.`,
    type: "error",
    isStackable: true
  });

  // Notify sender that gift expired
  notifySenderOfGiftStatus(giftId, senderName, "Receiver", 'expired', itemData);

  // Remove the notification
  removeNotification(notificationId);
}

function onToggleHudEvent(event, data) {
  const { enable } = data;
  
  // hide gift notifications when HUD is disabled (avatar modal open)
  if (!enable) {
    if (notificationContainer) {
      notificationContainer.style.display = 'none';
    }
  } else {
    if (notificationContainer) {
      notificationContainer.style.display = 'flex';
    }
  }
}

