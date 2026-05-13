let hotbarInitialized = false;
const hotbarStyle = `
    #ui-hotbar {
      display: flex;
      justify-content: center;
      position: absolute;
      height: 120px;
      bottom: 46px;
      left: 50%;
      transform: translateX(-50%);
    }

    @media (orientation: landscape) {
      #ui-hotbar {
        width: 660px;
      }

      #ui-hotbar #bag {
        display: none;
      }
    }

    @media (max-width: 767px) and (orientation: portrait) {
      #ui-hotbar {
        width: 660px;
      }

      #ui-hotbar #bag {
        .icon {
          display: flex;
          height: 64px;
          width: 64px;
        }
        
        .icon.active {
          display: flex;
        }
        
        .icon.inactive {
          display: none;
        }
      }

      #ui-hotbar #emote-button {
        display: none;
      }
    }

    @media (min-width: 768px) and (max-width: 1024px) and (orientation: portrait) {
      #ui-hotbar {
        width: auto;
      }

      #ui-hotbar #bag {
        .icon {
          display: flex;
          height: 64px;
          width: 64px;
        }
        
        .icon.active {
          display: flex;
        }
        
        .icon.inactive {
          display: none;
        }
      }

      #ui-hotbar #emote-button {
        display: none;
      }
    }

    .hotbar {
      position: relative;
      display: flex;
      column-gap: 12px;
      height: 100%;
      width: 100%;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      pointer-events: all;
      font-weight: 400;
      font-size: 13px;
      
      .emote-button {
        position: absolute;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 96px;
        height: 96px;
        right: -110px;
        background: #1F1714CC;
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 999px;
        cursor: pointer;
        
        .icon {
          width: 64px;
          height: 64px;
        }
        
        .icon.inactive {
          display: none;
        }
        
        .icon.active {
          display: flex;
        }
      }
      
      .hotbar-box {
        display: flex;
        flex-direction: column;
        position: relative;
        background: #291F1BE5;
        height: 96px;
        width: 96px;
        cursor: pointer;
        border: 2px solid var(--Dark-600, #291F1B);
        border-radius: var(--corner-large);
        font-weight: 400;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 16px 0px;
        color: white;
        text-shadow: var(--text-outline);
        text-align: center;
        letter-spacing: 1px;
        line-height: 120%;
        box-shadow: 0px 2px 0px 2px #1F171440;
      }
      
      .hotbar-data {
        display: flex;
        justify-content: center;
        align-items: center;
        text-align: center;
        font-family: var(--default-font-family);
        font-weight: 700;
      }
      
      .secondary-info {
        font-family: var(--default-font-family);
      }
      
      .header-info {
        font-family: var(--default-font-family);
      }
      
      .hotbar-number {
        position: absolute;
        left: 5px;
        top: 2.5px;
        font-family: var(--default-font-family);
        font-size: 16px;
        color: var(--dark-200);
        text-shadow: none;
        line-height: 100%;
      }
  
      .selected-slot {
        background: var(--yellow-900, #332707);
        border: 3px solid var(--yellow-400, #FFCE4E);
        box-sizing: border-box;
        
        .hotbar-number {
          color: var(--yellow-500, #FFC222);
        }
      }

      .locked-box {
        background: #444 !important;
        border: 2px solid #888 !important;
        cursor: not-allowed !important;
        position: relative;
      }

      .locked-box::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.3);
          border-radius: inherit;
      }

      .lock-indicator {
          position: absolute;
          top: 5px;
          right: 5px;
          color: #ffce4e;
          z-index: 10;
      }

    }
`;

const hotbarHtml = `
    <div id="hotbar" class="hotbar">
      <span id="hotbar-1" class="hotbar-box">
        <span class="header-info"></span>
        <span class="hotbar-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
        <span class="hotbar-number">1</span>
      </span>
      <span id="hotbar-2" class="hotbar-box">
        <span class="header-info"></span>
        <span class="hotbar-data">Strawberry Seeds</span>
        <span class="secondary-info">[x5]</span>
        <span class="hotbar-number">2</span>
      </span>
      <span id="hotbar-3" class="hotbar-box">
        <span class="header-info">[Golden, Wet, Shocked, ...]</span>
        <span class="hotbar-data">Carrot</span>
        <span class="secondary-info">[1.2 kg]</span>
        <span class="hotbar-number">3</span>
      </span>
      <span id="hotbar-4" class="hotbar-box">
        <span class="header-info"></span>
        <span class="hotbar-data">Strawberry Seeds</span>
        <span class="secondary-info">[x1]</span>
        <span class="hotbar-number">4</span>
      </span>
      <span id="hotbar-5" class="hotbar-box">
        <span class="header-info"></span>
        <span class="hotbar-data">Strawberry Seeds</span>
        <span class="secondary-info">[x1]</span>
        <span class="hotbar-number">5</span>
      </span>
      <span id="hotbar-6" class="hotbar-box">
        <span class="header-info"></span>
        <span class="hotbar-data">Strawberry Seeds</span>
        <span class="secondary-info">[x1]</span>
        <span class="hotbar-number">6</span>
      </span>
      <div id="bag" class="hotbar-box">
        <svg id="inactive" class="icon active" viewBox="0 0 128 128" fill="none">
          <path d="M29 117.667C26.8 117.667 24.9169 116.883 23.3507 115.316C21.7836 113.75 21 111.867 21 109.667V41.6667C21 36.7778 22.5111 32.5333 25.5333 28.9333C28.5556 25.3333 32.3778 23.0889 37 22.2V15C37 13.8667 37.3836 12.9164 38.1507 12.1493C38.9169 11.3831 39.8667 11 41 11H46.3333C47.4667 11 48.4169 11.3831 49.184 12.1493C49.9502 12.9164 50.3333 13.8667 50.3333 15V21.6667H77V15C77 13.8667 77.3836 12.9164 78.1507 12.1493C78.9169 11.3831 79.8667 11 81 11H86.3333C87.4667 11 88.4169 11.3831 89.184 12.1493C89.9502 12.9164 90.3333 13.8667 90.3333 15V22.2C94.9556 23.0889 98.7778 25.3333 101.8 28.9333C104.822 32.5333 106.333 36.7778 106.333 41.6667V109.667C106.333 111.867 105.55 113.75 103.984 115.316C102.417 116.883 100.533 117.667 98.3333 117.667H29ZM29 109.667H98.3333V41.6667C98.3333 38.2889 97.1778 35.4444 94.8667 33.1333C92.5556 30.8222 89.7111 29.6667 86.3333 29.6667H41C37.7004 29.6667 34.8756 30.8222 32.5253 33.1333C30.1751 35.4444 29 38.2889 29 41.6667V109.667ZM82.3333 73.6667V80.3333C82.3333 81.4667 82.7191 82.4164 83.4907 83.1827C84.2613 83.9498 85.2169 84.3333 86.3573 84.3333C87.4969 84.3333 88.4445 83.9498 89.2 83.1827C89.9556 82.4164 90.3333 81.4667 90.3333 80.3333V69.6667C90.3333 68.5333 89.9502 67.5831 89.184 66.816C88.4169 66.0498 87.4667 65.6667 86.3333 65.6667H41C39.8667 65.6667 38.9169 66.0524 38.1507 66.824C37.3836 67.5947 37 68.5502 37 69.6907C37 70.8302 37.3836 71.7778 38.1507 72.5333C38.9169 73.2889 39.8667 73.6667 41 73.6667H82.3333Z" fill="#F7F0E7"/>
        </svg>
        <svg id="active" class="icon inactive" viewBox="0 0 128 128" fill="none">
          <path d="M29.8749 117C27.7093 117 25.8556 116.229 24.3138 114.686C22.7712 113.144 21.9999 111.291 21.9999 109.125V42.1875C21.9999 37.375 23.4874 33.1969 26.4624 29.6531C29.4374 26.1094 33.1999 23.9 37.7499 23.025V15.9375C37.7499 14.8219 38.1274 13.8865 38.8826 13.1314C39.6368 12.3771 40.5718 12 41.6874 12H46.9374C48.053 12 48.9884 12.3771 49.7435 13.1314C50.4978 13.8865 50.8749 14.8219 50.8749 15.9375V22.5H77.1249V15.9375C77.1249 14.8219 77.5024 13.8865 78.2576 13.1314C79.0118 12.3771 79.9468 12 81.0624 12H86.3124C87.428 12 88.3634 12.3771 89.1185 13.1314C89.8727 13.8865 90.2499 14.8219 90.2499 15.9375V23.025C94.7999 23.9 98.5624 26.1094 101.537 29.6531C104.512 33.1969 106 37.375 106 42.1875V109.125C106 111.291 105.229 113.144 103.687 114.686C102.145 116.229 100.29 117 98.1249 117H29.8749ZM82.3749 73.6875V80.25C82.3749 81.3656 82.7546 82.3006 83.5141 83.0548C84.2728 83.8099 85.2134 84.1875 86.336 84.1875C87.4577 84.1875 88.3905 83.8099 89.1342 83.0548C89.878 82.3006 90.2499 81.3656 90.2499 80.25V69.75C90.2499 68.6344 89.8727 67.699 89.1185 66.9439C88.3634 66.1896 87.428 65.8125 86.3124 65.8125H41.6874C40.5718 65.8125 39.6368 66.1922 38.8826 66.9517C38.1274 67.7104 37.7499 68.651 37.7499 69.7736C37.7499 70.8954 38.1274 71.8281 38.8826 72.5719C39.6368 73.3156 40.5718 73.6875 41.6874 73.6875H82.3749Z" fill="#F7F0E7"/>
        </svg>
      </div>
      <div id="emote-button" class="emote-button">
        <svg id="inactive-icon" class="icon active" viewBox="0 0 128 128" fill="none">
          <path d="M107 64C107 40.804 88.196 22 65 22C41.804 22 23 40.804 23 64C23 87.196 41.804 106 65 106V112C38.4903 112 17 90.5097 17 64C17 37.4903 38.4903 16 65 16C91.5097 16 113 37.4903 113 64C113 90.5097 91.5097 112 65 112V106C88.196 106 107 87.196 107 64Z" fill="#F7F0E7"/>
          <path d="M79.0625 50.875C79.0625 48.1136 80.8534 45.875 83.0625 45.875C85.2716 45.875 87.0625 48.1136 87.0625 50.875V60.875C87.0625 63.6364 85.2716 65.875 83.0625 65.875C80.8534 65.875 79.0625 63.6364 79.0625 60.875V50.875Z" fill="#F7F0E7"/>
          <path d="M50.0625 50.875C50.0625 48.1136 48.2716 45.875 46.0625 45.875C43.8534 45.875 42.0625 48.1136 42.0625 50.875V60.875C42.0625 63.6364 43.8534 65.875 46.0625 65.875C48.2716 65.875 50.0625 63.6364 50.0625 60.875V50.875Z" fill="#F7F0E7"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M81.9051 81.6421C82.5213 82.0812 82.6929 82.9276 82.1947 83.4971C82.0236 83.6926 81.8488 83.8783 81.6765 84.0538L81.6614 84.0674C77.2517 88.4092 70.5302 90.0077 64.5032 89.9988C64.5019 89.9988 64.5006 89.999 64.4994 89.9994C64.4981 89.9998 64.4968 90 64.4955 90C58.4689 90.0086 51.748 88.4089 47.3386 84.0674L47.3235 84.0538C47.1512 83.8783 46.9764 83.6926 46.8053 83.4971C46.3071 82.9276 46.4787 82.0812 47.0949 81.6421C47.626 81.2636 48.345 81.294 48.9022 81.6328C49.0407 81.717 49.1841 81.8004 49.332 81.8839C53.9108 84.3346 59.1266 84.8468 64.5 84.8797C69.8731 84.8468 75.0882 84.3342 79.6668 81.8839C79.8149 81.8002 79.9587 81.7167 80.0975 81.6324C80.6549 81.2939 81.374 81.2636 81.9051 81.6421Z" fill="#F7F0E7"/>
          <path d="M79.2734 79.8027C80.2985 79.2694 81.656 79.1615 82.8193 79.8525L83.0654 80.0137L83.1953 80.1104C84.5092 81.1505 85.0681 83.2511 83.7002 84.8145C83.4981 85.0454 83.2955 85.2595 83.1035 85.4551L83.0615 85.4971L83.0176 85.5371L83.0029 85.5508C78.0734 90.3592 70.7861 92.0027 64.5264 91.998C64.517 91.9982 64.5074 92 64.498 92C58.2326 92.0089 50.9329 90.3653 45.9971 85.5508L45.9824 85.5371L45.9385 85.4971L45.8965 85.4551C45.7045 85.2595 45.5019 85.0454 45.2998 84.8145C43.8878 83.2007 44.5294 81.0151 45.9346 80.0137L46.1807 79.8525C47.3439 79.1615 48.7015 79.2691 49.7266 79.8027L49.9414 79.9238L50.2959 80.1309C54.4208 82.3321 59.2159 82.8458 64.5 82.8789C69.7829 82.8458 74.5767 82.3311 78.7012 80.1309C78.8286 80.0587 78.9483 79.9904 79.0596 79.9229L79.2734 79.8027ZM81.9053 81.6426C81.3741 81.2641 80.6551 81.2942 80.0977 81.6328C79.9589 81.7171 79.8151 81.8002 79.667 81.8838C75.0884 84.3341 69.8731 84.847 64.5 84.8799L63.4941 84.8672C58.4769 84.7748 53.6245 84.1813 49.332 81.8838C49.1842 81.8004 49.0408 81.717 48.9023 81.6328C48.3451 81.294 47.6259 81.2641 47.0947 81.6426C46.4788 82.0818 46.3075 82.9277 46.8057 83.4971C46.9767 83.6925 47.1511 83.8783 47.3232 84.0537L47.3389 84.0674C51.6106 88.2731 58.0512 89.906 63.9287 89.9961L64.4951 90C64.4963 90 64.4978 89.9994 64.499 89.999C64.5002 89.9987 64.5017 89.9991 64.5029 89.999C70.5299 90.0079 77.2514 88.409 81.6611 84.0674L81.6768 84.0537C81.7629 83.966 81.8499 83.876 81.9365 83.7832L82.1943 83.4971C82.6925 82.9277 82.5212 82.0818 81.9053 81.6426ZM50.0625 50.875C50.0625 48.1136 48.2716 45.875 46.0625 45.875C43.8534 45.875 42.0625 48.1136 42.0625 50.875V60.875C42.0625 63.6364 43.8534 65.875 46.0625 65.875C48.2716 65.875 50.0625 63.6364 50.0625 60.875V50.875ZM87.0625 50.875C87.0625 48.1136 85.2716 45.875 83.0625 45.875C80.8534 45.875 79.0625 48.1136 79.0625 50.875V60.875C79.0625 63.6364 80.8534 65.875 83.0625 65.875C85.2716 65.875 87.0625 63.6364 87.0625 60.875V50.875ZM52.0625 60.875C52.0625 64.3015 49.7696 67.875 46.0625 67.875C42.3554 67.875 40.0625 64.3015 40.0625 60.875V50.875C40.0625 47.4485 42.3554 43.875 46.0625 43.875C49.7696 43.875 52.0625 47.4485 52.0625 50.875V60.875ZM89.0625 60.875C89.0625 64.3015 86.7696 67.875 83.0625 67.875C79.3554 67.875 77.0625 64.3015 77.0625 60.875V50.875C77.0625 47.4485 79.3554 43.875 83.0625 43.875C86.7696 43.875 89.0625 47.4485 89.0625 50.875V60.875Z" fill="#F7F0E7"/>
        </svg>
        <svg id="active-icon" class="icon inactive" viewBox="0 0 128 128" fill="none">
          <path d="M65 16C91.5097 16 113 37.4903 113 64C113 90.5097 91.5097 112 65 112C38.4903 112 17 90.5097 17 64C17 37.4903 38.4903 16 65 16ZM83.0654 80.0137C81.8516 79.1487 80.3718 79.2313 79.2734 79.8027L79.0596 79.9229C78.9482 79.9905 78.8288 80.0596 78.7012 80.1318C74.5768 82.3319 69.7827 82.8458 64.5 82.8789C59.2161 82.8458 54.4207 82.3329 50.2959 80.1318L49.9414 79.9238L49.7266 79.8027C48.6282 79.231 47.1484 79.1487 45.9346 80.0137C44.5294 81.0151 43.8879 83.2007 45.2998 84.8145C45.5019 85.0454 45.7045 85.2595 45.8965 85.4551L45.9385 85.4971L45.9824 85.5371L45.9971 85.5508C50.9329 90.3653 58.2326 92.0089 64.498 92C64.5074 92 64.517 91.9982 64.5264 91.998C70.7861 92.0027 78.0734 90.3592 83.0029 85.5508L83.0176 85.5371L83.0615 85.4971L83.1035 85.4551C83.2955 85.2595 83.4981 85.0454 83.7002 84.8145C85.1122 83.2007 84.4706 81.0151 83.0654 80.0137ZM46.0625 43.875C42.3554 43.875 40.0625 47.4485 40.0625 50.875V60.875C40.0625 64.3015 42.3554 67.875 46.0625 67.875C49.7696 67.875 52.0625 64.3015 52.0625 60.875V50.875C52.0625 47.4485 49.7696 43.875 46.0625 43.875ZM83.0625 43.875C79.3554 43.875 77.0625 47.4485 77.0625 50.875V60.875C77.0625 64.3015 79.3554 67.875 83.0625 67.875C86.7696 67.875 89.0625 64.3015 89.0625 60.875V50.875C89.0625 47.4485 86.7696 43.875 83.0625 43.875Z" fill="#F7F0E7"/>
        </svg>
      </div>
    </div>
`;

let object;
let hotbarData;

let player;

const hotbarUi = {
  main: undefined,
  emoteButton: {
    main: undefined,
    activeIcon: undefined,
    inactiveIcon: undefined,
  },
  hotbarSlots: [],
  bag: {
    main: undefined,
    activeIcon: undefined,
    inactiveIcon: undefined,
  },
};

const HOTBAR_SLOTS = 6;

// Called only once when the behavior is instantiated
this.init = function(game) {
  player = game.player;

  globalThis.blockHotbarKeys = false;
}

// Called when the behavior is disposed
this.dispose = function() {
}

// Called when the behavior is added to the target
this.onAdded = function() {
  object = player;

  setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
  removeElementListeners(true);
  removeEventListeners();
  detachUI();
}

//#region Event Listeners
function setEventListeners() {
  object.addEventListener('fill-hotbar', fillHotbar);
  // document.addEventListener("keyup", evaluateHotbarKeyPress);
  EventBus.instance.subscribe('hotbar.toggleVisiblity', toggleVisiblity);
  EventBus.instance.subscribe("toggle-hud", onToggleHudEvent);
  EventBus.instance.subscribe("update-emote-button-state", onUpdateEmoteButtonState);
  EventBus.instance.subscribe("secondary-btns.update-icons", onUpdateIconEvent)
}

function removeEventListeners() {
  object.removeEventListener('fill-hotbar', fillHotbar);
  document.removeEventListener("keyup", evaluateHotbarKeyPress);
  EventBus.instance.unsubscribe('hotbar.toggleVisiblity', toggleVisiblity);
  EventBus.instance.unsubscribe("toggle-hud", onToggleHudEvent);
  EventBus.instance.unsubscribe("update-emote-button-state", onUpdateEmoteButtonState);
  EventBus.instance.unsubscribe("secondary-btns.update-icons", onUpdateIconEvent)
}

function onToggleHudEvent(event, data) {
  toggleVisiblity(event, data);
}

function onUpdateEmoteButtonState(event, data) {
  const { wheelOpen = false } = data;
  updateEmoteButtonState(wheelOpen)
}
//#endregion

//#region
function fillHotbar(event) {
  hotbarData = event.hotbar
  if (!hotbarInitialized)
    drawUI();
  updateUiBasedOnInventoryData();
}
//#endregion

//#region Hotbar Controls
function evaluateHotbarKeyPress(event) {
  if (globalThis.blockHotbarKeys)
    return;

  if (!/[1-6]/.test(event.key))
    return;

  const slot = Number(event.key);
  const hotbarIdx = slot - 1;
  // Prevent equip when locked
  const hotbarItemId = hotbarData.content[hotbarIdx];
  
  if (hotbarItemId) {
    object.dispatchEvent({ type: "get-inventory-item-data", id: hotbarItemId });
    const itemData = object.userData.retrievedItemData;
    
    if (itemData && itemData.locked === true) {
      EventBus.instance.send("show-announcement-notif", { 
        id: "hotbar-item-locked", 
        notif: "This item is locked and cannot be used", 
        type: "error", 
        isStackable: true 
      });
      object.userData.retrievedItemData = undefined;
      return;
    }
    object.userData.retrievedItemData = undefined;
  }

  object.dispatchEvent({ type: "set-active-hotbar-item", hotbarIdx: hotbarIdx });
}
//#endregion

//#region UI
function drawUI()
{
    console.log(`QQQ Drawing Hotbar UI`);
    const element = document.createElement('div');
    element.id = "ui-hotbar";
    element.classList.add("hud");
    element.innerHTML = hotbarHtml;

    // Store UI
    hotbarUi.main = element.querySelector("#hotbar");
    hotbarUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = hotbarUi.main.id;
    });
    hotbarUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    hotbarUi.bag.main = hotbarUi.main.querySelector("#bag");
    hotbarUi.bag.main.addEventListener("click", onInventoryClick);
    hotbarUi.bag.main.addEventListener("pointerenter", () => {
      globalThis.hoveredElement = hotbarUi.bag.main.id;
    });
    hotbarUi.bag.main.addEventListener("pointerleave", () => {
      globalThis.hoveredElement = undefined;
    });
    hotbarUi.bag.activeIcon = hotbarUi.bag.main.querySelector("#active");
    hotbarUi.bag.inactiveIcon = hotbarUi.bag.main.querySelector("#inactive");

    hotbarUi.emoteButton.main = hotbarUi.main.querySelector(".emote-button");
    hotbarUi.emoteButton.activeIcon = hotbarUi.emoteButton.main.querySelector("#active-icon");
    hotbarUi.emoteButton.inactiveIcon = hotbarUi.emoteButton.main.querySelector("#inactive-icon");
    
    for (let i = 0; i < HOTBAR_SLOTS; i++) {
      const hotbarSlot = hotbarUi.main.children[i];

      if (hotbarSlot.id === "emote-button" || hotbarSlot.id === "bag") {
        continue;
      }

      hotbarSlot.setAttribute("hotbarIdx", i);
      // Receiving Drag and Drop
      if (!globalThis.isMobile) {
        hotbarSlot.addEventListener("drop", (event) => {
          let inventoryItemId = event.dataTransfer.getData("inventory-item");
          if (!inventoryItemId)
            return;

          object.dispatchEvent({ type: "assign-item-to-hotbar", inventoryItemId: inventoryItemId, hotbarIdx: Number(hotbarSlot.getAttribute("hotbarIdx")) });
          event.preventDefault();
        })

        hotbarSlot.addEventListener("dragover", (event) => {
          event.preventDefault();
        });
      }
      // END

      // Click Events
      hotbarSlot.addEventListener("click", () => {

        const hotbarItemId = hotbarData.content[i];
        
        if (hotbarItemId) {
          object.dispatchEvent({ type: "get-inventory-item-data", id: hotbarItemId });
          const itemData = object.userData.retrievedItemData;
          
          if (itemData && itemData.locked === true) {
            EventBus.instance.send("show-announcement-notif", { 
              id: "hotbar-item-locked", 
              notif: "This item is locked and cannot be used", 
              type: "error", 
              isStackable: true
            });
            object.userData.retrievedItemData = undefined;
            return; 
            // Prevent equipping locked items
          }
          object.userData.retrievedItemData = undefined;
        }
        
        object.dispatchEvent({ type: "set-active-hotbar-item", hotbarIdx: i });
      })
      // END

      hotbarUi.hotbarSlots.push({
        main: hotbarSlot,
        headerInfo: hotbarSlot.querySelector(".header-info"),
        hotbarData: hotbarSlot.querySelector(".hotbar-data"),
        secondaryInfo: hotbarSlot.querySelector(".secondary-info"),
      })
    }

    // Drop Mobile
    if (globalThis.isMobile) {
      const onHotbarTouchEnd = (event) => {
        const draggedItemId = object.userData.draggedItemId;
        const ghost = object.userData.ghost;
        touchStartX = -1;
        touchStartY = -1;
        if (!ghost || !draggedItemId) return;

        const touch = event.changedTouches[0];
        ghost.style.display = 'none';
        const dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);
        ghost.style.display = 'flex';

        const slot = dropTarget?.closest('[hotbarIdx]');
        if (slot) {
          const hotbarIdx = Number(slot.getAttribute("hotbarIdx"));     
          if (object.userData.isDraggingItem) {
            object.dispatchEvent({
              type: "assign-item-to-hotbar",
              inventoryItemId: object.userData.draggedItemId,
              hotbarIdx
            });
          } else {
            // Only prevent selection/equipping if the slot contains a locked item
            const hotbarItemId = hotbarData.content[hotbarIdx];
            
            if (hotbarItemId) {
              object.dispatchEvent({ type: "get-inventory-item-data", id: hotbarItemId });
              const itemData = object.userData.retrievedItemData;
              
              if (itemData && itemData.locked === true) {
                EventBus.instance.send("show-announcement-notif", { 
                  id: "hotbar-item-locked", 
                  notif: "This item is locked and cannot be used", 
                  type: "error", 
                  isStackable: true
                });
                object.userData.retrievedItemData = undefined;
                ghost.remove();
                object.userData.ghost = null;
                object.userData.draggedItemId = null;
                return; 
                // Prevent equipping locked items
              }
              object.userData.retrievedItemData = undefined;
            }
            
            object.dispatchEvent({ type: "set-active-hotbar-item", hotbarIdx });
          }
        }
        ghost.remove();
        object.userData.ghost = null;
        object.userData.draggedItemId = null;
      };

      document.addEventListener("touchend", onHotbarTouchEnd);
      documentListeners.push({
        element: document,
        event: "touchend",
        action: onHotbarTouchEnd
      });
    }

    // Emote Button
    if (!globalThis.isMobile) {
      hotbarUi.emoteButton.main.addEventListener("click", () => {
        EventBus.instance.send("toggle-emote-wheel", { toggle: true });
        updateEmoteButtonState(true);
      });
      hotbarUi.emoteButton.main.addEventListener("pointerenter", () => {
        globalThis.hoveredElement = hotbarUi.emoteButton.main.id;
      });
      hotbarUi.emoteButton.main.addEventListener("pointerleave", () => {
        globalThis.hoveredElement = undefined;
      });
    } else {
      hotbarUi.emoteButton.main.style.display = "none";
    }

    globalThis.registerHudElement(element.id, element, { bottom: 46, isHorizontalCentered: true, anchor: "left bottom", minScale: 0.5 });

    const style = document.createElement("style");
    style.id = "hotbar-style";
    style.textContent = hotbarStyle;
    document.head.appendChild(style);

    document.addEventListener("keyup", evaluateHotbarKeyPress);
    hotbarInitialized = true;
}

function updateEmoteButtonState(active) {
  if (!hotbarInitialized)
    return;

  if (active) {
    hotbarUi.emoteButton.activeIcon.classList.replace("inactive", "active");
    hotbarUi.emoteButton.inactiveIcon.classList.replace("active", "inactive");
  } else {
    hotbarUi.emoteButton.activeIcon.classList.replace("active", "inactive");
    hotbarUi.emoteButton.inactiveIcon.classList.replace("inactive", "active");
  }
}

function toggleVisiblity( event, data ) {
  if (!hotbarInitialized)
    return;
  
  if ( data.enable ) {
    hotbarUi.main.classList.remove("off");
    hotbarUi.main.classList.add("on");
  } else {
    hotbarUi.main.classList.remove("on");
    hotbarUi.main.classList.add("off");
  }
}

const eventListeners = [];
const documentListeners = []
function removeElementListeners(includeDocument = false) {
  if (eventListeners.length <= 0)
    return;

  for (let i = 0; i < eventListeners.length; i++) {
    const data = eventListeners[i];
    const element = data.element;
    const event = data.event;

    element.removeEventListener(event, data.action);
  }
  
  eventListeners.length = 0;

  if (!includeDocument)
    return;

   for (let i = 0; i < documentListeners.length; i++) {
    const data = documentListeners[i];
    const element = data.element;
    const event = data.event;

    element.removeEventListener(event, data.action);
  }
  
  documentListeners.length = 0;
}

let touchStartX = -1;
let touchStartY = -1;
let touchStartTime = 0;

function updateUiBasedOnInventoryData() {
  removeElementListeners();
  for (let i = 0; i < HOTBAR_SLOTS; i++) {
    object.dispatchEvent({ type: "get-inventory-item-data", id: hotbarData.content[i] });
    const itemData = object.userData.retrievedItemData ? object.userData.retrievedItemData.itemData : undefined;
    const inventoryItemId = object.userData.retrievedItemData ? object.userData.retrievedItemData.inventoryItemId : undefined;
    const isLocked = object.userData.retrievedItemData ? object.userData.retrievedItemData.locked : false;

    const hotbarSlot = hotbarUi.hotbarSlots[i];
    
    if (!itemData && hotbarData.content[i]) {
        console.warn("Hotbar slot", i, "has invalid item data:", hotbarData.content[i]);
    }
    
    if (isLocked) {
        hotbarSlot.main.classList.add("locked-box");
        hotbarSlot.main.style.opacity = "0.6";
        hotbarSlot.main.style.cursor = "not-allowed";
        hotbarSlot.main.setAttribute("draggable", globalThis.isMobile);

        if (itemData) {
            hotbarSlot.hotbarData.textContent = itemData.name || "Locked Item";
        }
        
        let lockIndicator = hotbarSlot.main.querySelector(".lock-indicator");
        if (!lockIndicator) {
            lockIndicator = document.createElement("div");
            lockIndicator.className = "lock-indicator";
            lockIndicator.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="position: absolute; top: 3px; right: 3px;">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM15.1 8H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
            `;
            hotbarSlot.main.appendChild(lockIndicator);
        }

    } else {
        hotbarSlot.main.classList.remove("locked-box");
        hotbarSlot.main.style.opacity = "1";
        hotbarSlot.main.style.cursor = "pointer";
        const lockIndicator = hotbarSlot.main.querySelector(".lock-indicator");
        if (lockIndicator) {
            lockIndicator.remove();
        }
    }
      
    hotbarSlot.main.setAttribute("draggable", globalThis.isMobile);

    if (hotbarData.activeSlot === i)
      hotbarSlot.main.classList.add("selected-slot");
    else
      hotbarSlot.main.classList.remove("selected-slot");

    if (!itemData) {
      hotbarSlot.headerInfo.style.display = "none";
      hotbarSlot.secondaryInfo.style.display = "none";
      hotbarSlot.hotbarData.textContent = "";
      continue;
    }

    // Crop Related
    if (itemData.type === "crop" && itemData.customData) {
      const { growthMutation, environmentMutations = [], environmentMutationDetails } = itemData.customData;
      if (growthMutation === "None" && environmentMutations.length <= 0) {
        hotbarSlot.headerInfo.style.display = "none";
      } else {
        const detailsMap = {};
        if (environmentMutationDetails) {
          for (let i = 0; i < environmentMutationDetails.length; i++) {
            const detail = environmentMutationDetails[i];
            if (detail && detail.type) {
              detailsMap[detail.type.toLowerCase()] = detail;
            }
          }
        }

        const seenEventIds = new Set();
        const uniqueMutations = [];
        const MAX_MUTATION_DISPLAY = 2;
        const MUTATION_CHAR_LIMIT = 6;

        const addMutation = (displayName, uniqueKey) => {
          if (!displayName)
            return;
          const key = uniqueKey || displayName.toLowerCase();
          if (seenEventIds.has(key))
            return;
          seenEventIds.add(key);
          uniqueMutations.push(displayName);
        };

        if (growthMutation && growthMutation !== "None")
          addMutation(growthMutation, growthMutation);

        if (environmentMutations) {
          for (let i = 0; i < environmentMutations.length; i++) {
            const mutation = environmentMutations[i];
            if (!mutation)
              continue;

            const mutationKey = mutation.toLowerCase();
            let displayName;
            let uniqueKey;

            if (mutationKey.startsWith("custom") && detailsMap[mutationKey]) {
              displayName = detailsMap[mutationKey].displayName;
              uniqueKey = detailsMap[mutationKey].eventId || displayName;
            } else {
              displayName = mutation;
              uniqueKey = mutationKey;
            }

            addMutation(displayName, uniqueKey);
          }
        }

        if (uniqueMutations.length <= 0) {
          hotbarSlot.headerInfo.style.display = "none";
        } else {
          const truncatedMutations = [];
          for (let i = 0; i < uniqueMutations.length && i < MAX_MUTATION_DISPLAY; i++) {
            const displayName = uniqueMutations[i];
            truncatedMutations.push(
              displayName.length > MUTATION_CHAR_LIMIT
                ? `${displayName.slice(0, MUTATION_CHAR_LIMIT)}...`
                : displayName
            );
          }

          const remainingCount = Math.max(uniqueMutations.length - truncatedMutations.length, 0);
          let headerInfo = `[${truncatedMutations.join(", ")}`;
          if (remainingCount > 0) {
            if (truncatedMutations.length)
              headerInfo += ", ";
            headerInfo += `+${remainingCount}`;
          }
          headerInfo += "]";

          hotbarSlot.headerInfo.style.display = "flex";
          hotbarSlot.headerInfo.textContent = headerInfo;
        }
      }
    } else {
      hotbarSlot.headerInfo.style.display = "none";
    }

    // Secondary info
    let showSecondaryInfo = false;
    let infoText = "";

    if (itemData.isConsumable) {
      showSecondaryInfo = true;
      infoText = `[x${itemData.uses}]`;
    } else if (itemData.name === "Shovel") {
      showSecondaryInfo = true;
      infoText = "[Destroy Plants]";

      if ( globalThis.ftueProgress[0] === 4 && globalThis.showFtueShovelRipple ) {
        EventBus.instance.send("toggle-ripple", { toggle: true, parent: hotbarSlot.main });
      }

    } else if (itemData.type === "crop" && itemData.customData) {
      if (itemData.customData.mass) {
        showSecondaryInfo = true;
        infoText = `[${itemData.customData.mass} kg]`;
      }
    }
    
    if ( globalThis.ftueProgress[0] === 1 && globalThis.showFtueSeedRipple && itemData.type === "seed" ) {
      EventBus.instance.send("toggle-ripple", { toggle: true, parent: hotbarSlot.main });
    }

    hotbarSlot.secondaryInfo.style.display = showSecondaryInfo ? "flex" : "none";
    hotbarSlot.secondaryInfo.textContent = infoText;

    // General Data
    hotbarSlot.hotbarData.textContent = itemData.name;

    //Hotbar Drag Events
    if (!globalThis.isMobile) {
      //Revised old native HTML5 drag event with custom drag event on desktop..
      let ghost = null;
      let dragging = false;
      let startX = 0, startY = 0;
      const DRAG_THRESHOLD = 4;

      const copyComputedStyles = (sourceEl, targetEl) => {
        const computed = window.getComputedStyle(sourceEl);
        for (const key of computed) {
          try {
            targetEl.style[key] = computed.getPropertyValue(key);
          } catch (e) {}
        }
      };

      const moveGhost = (e) => {
        if (!ghost) return;
        ghost.style.left = `${e.clientX + 12}px`;
        ghost.style.top = `${e.clientY + 12}px`;
      };

      const onPointerDown = (e) => {
        if (!inventoryItemId) return;
        startX = e.clientX;
        startY = e.clientY;
        dragging = false;

        const onPointerMove = (ev) => {
          if (!dragging) {
            const dx = Math.abs(ev.clientX - startX);
            const dy = Math.abs(ev.clientY - startY);
            if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
              dragging = true;

              ghost = hotbarSlot.main.cloneNode(true);
              ghost.classList.add("ghost");
              copyComputedStyles(hotbarSlot.main, ghost);
              for (let ci = 0; ci < hotbarSlot.main.children.length; ci++) {
                copyComputedStyles(hotbarSlot.main.children[ci], ghost.children[ci]);
              }

              ghost.style.position = "fixed";
              ghost.style.pointerEvents = "none";
              ghost.style.opacity = "0.9";
              ghost.style.zIndex = "1000";
              ghost.style.margin = "0";
              ghost.style.transform = "scale(0.95)";
              document.body.appendChild(ghost);

              document.body.style.cursor = "copy";
            }
          }
          if (dragging) moveGhost(ev);
        };

        const onPointerUp = (ev) => {
          if (dragging) {
            const dropTarget = document.elementFromPoint(ev.clientX, ev.clientY);
            const slot = dropTarget ? dropTarget.closest("[hotbarIdx]") : null;

            if (slot) {
              const hotbarIdx = Number(slot.getAttribute("hotbarIdx"));
              //console.log("Dropped on slot:", hotbarIdx, "with item:", inventoryItemId);
              object.dispatchEvent({
                type: "assign-item-to-hotbar",
                inventoryItemId,
                hotbarIdx
              });
            } else {
              //console.log("Dropped outside slot. must ignore this...");
            }

            if (ghost) ghost.remove();
            ghost = null;
            document.body.style.cursor = "";
          }

          document.removeEventListener("pointermove", onPointerMove);
          document.removeEventListener("pointerup", onPointerUp);
        };

        document.addEventListener("pointermove", onPointerMove);
        document.addEventListener("pointerup", onPointerUp);
      };

      hotbarSlot.main.addEventListener("pointerdown", onPointerDown);
      eventListeners.push({ element: hotbarSlot.main, event: "pointerdown", action: onPointerDown });
    } else {
      let draggedItemId = null;
      let ghost = null;

      const copyComputedStyles = (sourceEl, targetEl) => {
        const computed = window.getComputedStyle(sourceEl);
        for (const key of computed) {
          targetEl.style[key] = computed.getPropertyValue(key);
        }
      }

      const moveGhost = (touch) => {
        if (object.userData.isDraggingItem)
          ghost.style.display = "flex";
        ghost.style.left = `${touch.pageX}px`;
        ghost.style.top = `${touch.pageY}px`;
      }

      const onTouchStart = (event) => {
        event.preventDefault();
        draggedItemId = inventoryItemId;
        const touch = event.touches[0];
        object.userData.isDraggingItem = false;
        touchStartTime = Date.now();
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;

        ghost = hotbarSlot.main.cloneNode(true);
        ghost.classList.add("ghost");
        copyComputedStyles(hotbarSlot.main, ghost);
        ghost.style.display = "none";
        ghost.style.position = "absolute";
        ghost.style.pointerEvents = "none";
        ghost.style.opacity = "0.7";

        const sourceChildren = hotbarSlot.main.children;
        const ghostChildren = ghost.children;

        for (let i = 0; i < sourceChildren.length; i++)
          copyComputedStyles(sourceChildren[i], ghostChildren[i]);
        
        // hudContainer.appendChild(ghost);
        globalThis.appendToWrapperOnly(ghost)

        object.userData.ghost = ghost;
        object.userData.draggedItemId = draggedItemId;

        moveGhost(event.touches[0]);
      }
      hotbarSlot.main.addEventListener("touchstart", onTouchStart);
      eventListeners.push({
        element: hotbarSlot.main,
        event: "touchstart",
        action: onTouchStart
      });

      const onTouchMove = (event) => {
        if (touchStartX === -1 || touchStartY === -1)
          return;
        
        const touch = event.touches[0];
        const dx = Math.abs(touch.clientX - touchStartX);
        const dy = Math.abs(touch.clientY - touchStartY);

        if (dx > 10 || dy > 10) {
          object.userData.isDraggingItem = true;
        }

        if (ghost && object.userData.isDraggingItem)
          moveGhost(event.touches[0]);
      }
      document.addEventListener("touchmove", onTouchMove, { passive: false });
      eventListeners.push({
        element: document,
        event: "touchmove",
        action: onTouchMove
      });
    }
  }
  object.userData.retrievedItemData = undefined;
}

// Added forGifting locking logic
function isHotbarItemLocked(hotbarItemId) {
    if (!hotbarItemId || !object.userData.getInventoryItemData) return false;
    
    object.dispatchEvent({ type: "get-inventory-item-data", id: hotbarItemId });
    const itemData = object.userData.retrievedItemData;
    
    return itemData ? itemData.locked === true : false;
}

function detachUI() {
  const styleTag = document.querySelector('#hotbar-style');
  if (styleTag)
    styleTag.remove();
}
//#endregion

function onInventoryClick(event) {
  EventBus.instance.send("open-inventory");
}

function onUpdateIconEvent(event, data) {
    const { button, active } = data;

    let inactiveIcon;
    let activeIcon;
    switch (button) {
      case "bag":
        inactiveIcon = hotbarUi.bag.inactiveIcon;
        activeIcon = hotbarUi.bag.activeIcon;
        break;
    }

    if (!inactiveIcon || !activeIcon)
      return;

    // Inactive Icon
    const lastInactiveIndex = inactiveIcon.classList.length - 1;
    const lastinactiveClass = inactiveIcon.classList.item(lastInactiveIndex);
    inactiveIcon.classList.replace(lastinactiveClass, active ? "inactive" : "active");

    // Active Icon
    const lastActiveIndex = activeIcon.classList.length - 1;
    const lastActiveClass = activeIcon.classList.item(lastActiveIndex);
    activeIcon.classList.replace(lastActiveClass, active ? "active" : "inactive");
}