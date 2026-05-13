const aiCreateModalStyle = `
    #ui-ai-create-modal {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      height: 860px;
    }

    @media (orientation: landscape) {
      #ui-ai-create-modal {
        width: 1400px;
      }

      .options-carousel {
        width: 1168px;
      }
    }

    @media (orientation: portrait) {
      #ui-ai-create-modal {
        width: 1050px;
      }
      
      .options-carousel {
        width: 950px;
      }
    }

    .ai-create-modal {
      position: relative;
      display: flex;
      flex-direction: column;
      row-gap: 36px;
      width: 100%;
      height: 100%;
      padding: 127px 32px 48px 32px;
      pointer-events: all;
      background: var(--Neutral-100, #F8F6FE);
      border: 1px solid var(--Primary-Purple-100, #CFD3FF);
      box-shadow: 0px 4px 0px 2px #1F171440;
      border-radius: 20px;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      font-weight: 900;
      font-size: 48px;
      line-height: 100%;

      .ai-icon {
        stroke: #290F66;
        stroke-width: 6px;
        width: 48px;
        height: 48px;
        flex-shrink: 0;
      }

      .header {
        position: absolute;
        top: -62px;
        display: flex;
        flex-direction: row;
        column-gap: 7px;
        justify-content: center;
        width: 700px;
        height: 124px;
        align-items: center;
        background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
        border: 1.5px solid var(--Primary-Purple-800, #290F66);
        border-radius: 48px;

        .text {
          font-family: var(--ai-font-family);
          color: #F4F7FF;
          text-shadow: 0px 5px 0px #4D49734D;
          -webkit-text-stroke: 5px #290F66;
          paint-order: var(--paint-fill-outer-stroke);
        }
      }

      .close-btn {
        position: absolute;
        display: flex;
        justify-content: center;
        align-items: center;
        right: 24px;
        top: -48px;
        width: 96px;
        height: 96px;
        background: var(--Red, #CA5649);
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 20px;
        box-sizing: border-box;
        cursor: pointer;

        .icon {
          display: flex;
          width: 56px;
          height: 56px;
          stroke: #161519;
          stroke-width: 7px;
          flex-shrink: 0;
        }
      }

      .back-btn {
        position: absolute;
        display: none;
        justify-content: center;
        align-items: center;
        left: 24px;
        top: -48px;
        width: 96px;
        height: 96px;
        background: var(--Primary-Purple-500, #6726FF);
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 20px;
        box-sizing: border-box;
        cursor: pointer;

        .icon {
          display: flex;
          width: 56px;
          height: 56px;
          stroke: #161519;
          stroke-width: 7px;
          flex-shrink: 0;
        }
      }

      .options-carousel {
        display: flex;
        flex-direction: row;
        column-gap: 24px;
        justify-content: flex-start;
        align-items: center;
        height: 448px;
        overflow-x: auto;
        overflow-y: hidden;
        white-space: nowrap;
        padding: 8px 0 24px 0;

        .option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-direction: column;
          width: 320px;
          height: 415px;
          border-radius: 12px;
          padding: 30px;
          box-sizing: border-box;
          background: #919AFF;
          box-shadow: 0px 4px 0px 2px #1F171440;
          cursor: pointer;
          flex-shrink: 0;

          .name {
            font-family: var(--ai-font-family);
            color: #F7F0E7;
            -webkit-text-stroke: 5px #290F66;
            paint-order: var(--paint-fill-outer-stroke);
          }

          .icon {
            width: 300px;
            height: 300px;
          }
        }

        .sub-option {
          .icon {
            width: 200px;
            height: 200px;
          }

          .option-state {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 260px;
            height: 76px;
            background: #747EF5;
            border-radius: 20px;
            padding: 10px;
            box-sizing: border-box;
            -webkit-text-stroke: 5px #14100E;
            paint-order: var(--paint-fill-outer-stroke);
            font-family: var(--ai-font-family);
            font-size: 45px;
            color: #F7F0E7;
            font-weight: 700;
            line-height: 100%;
          }
        }

        .sub-option.edit {
          #edit-state {
            display: flex;
          }

          #create-state {
            display: none;
          }
        }

        .sub-option.create {
          #edit-state {
            display: none;
          }

          #create-state {
            display: flex;
          }
        }

        .option.selected {
          border: 8px solid var(--Primary-Purple-500, #6726FF);
        }

        .option.is-hidden {
          display: none;
        }
      }

      .options-area {
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 420px;
      }

      .options-carousel::-webkit-scrollbar {
        height: 16px;
      }

      .options-carousel::-webkit-scrollbar-track {
        background: transparent;
      }

      .options-carousel::-webkit-scrollbar-thumb {
        background-color: rgba(145, 154, 255, 0.5);
        border-radius: 99px;
        border: 2px solid #f0f0f0;
      }

      .options-carousel::-webkit-scrollbar-thumb:hover {
        background-color: rgba(145, 154, 255, 1);
      }

      #billboard-sub-menu .options-carousel {
        justify-content: center;
        width: 100%;
        overflow-x: hidden;
      }

      .menu-panel.active {
        display: flex;
      }

      .menu-panel.inactive {
        display: none;
      }

      #plot-sign-option .icon {
        scale: 0.6;
      }

    }
`;

const aiCreateModalHtml = `
    <div id="ai-create-modal" class="ai-create-modal">
      <div class="header">
        <span class="text">Create with AI</span>
        <svg class="ai-icon" viewBox="0 0 128 128" fill="none">
          <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
          <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
        </svg>
      </div>
      <div class="close-btn">
        <svg class="icon" viewBox="0 0 128 128" fill="none">
          <path d="M115 36.0684L87.0674 63.999L115 91.9337L91.9337 115L63.999 87.0674L36.0684 115L13 91.9337L40.9326 63.999L13 36.0684L36.0684 13L63.999 40.9326L91.9337 13L115 36.0684Z" fill="#F8F6FE"/>
        </svg>
      </div>
      <div class="back-btn">
        <svg class="icon" viewBox="0 0 128 128" fill="none">
          <path d="M97.6611 34.9121L68.5283 64L97.6611 93.0879L78.0664 112.652L29.3389 64L78.0664 15.3477L97.6611 34.9121Z" fill="#F8F6FE"/>
        </svg>
      </div>
      <div id="main-menu" class="menu-panel active">
        <section class="options-area">
          <div class="options-carousel">
            <div id="billboard-option" class="option">
              <span class="name">Signs</span>
              <img class="icon" src="">
            </div>
            <div id="fences-option" class="option">
              <span class="name">Fences</span>
              <img class="icon" src="">
            </div>
            <div id="avatar-option" class="option">
              <span class="name">Avatar</span>
              <img class="icon" src="">
            </div>
            <div id="event-option" class="option">
              <span class="name">Event</span>
              <img class="icon" src="">
            </div>
            <div id="remix-option" class="option">
              <span class="name">Remix</span>
              <img class="icon" src="">
            </div>
          </div>
        </section>
      </div>
      <div id="billboard-sub-menu" class="menu-panel inactive">
        <section class="options-area">
          <div class="options-carousel">
            <div id="plot-sign-option" class="option sub-option edit">
              <span class="name">Plot Sign</span>
              <img class="icon" src="">
              <span id="create-state" class="option-state">CREATE</span>
              <span id="edit-state" class="option-state">EDIT</span>
            </div>
            <div id="sub-billboard-option" class="option sub-option edit">
              <span class="name">Billboard</span>
              <img class="icon" src="">
              <span id="create-state" class="option-state">CREATE</span>
              <span id="edit-state" class="option-state">EDIT</span>
            </div>
          </div>
        </section>
      </div>
    </div>
`;


const EVENT_OPTION_ENABLED = true; 


// Game Properties
let game;
let inputManager;

// Attributes
let billboardImage;
let fencesImage;
let avatarImage;
let remixImage;
let plotSignImage;
let eventImage;

let buttonClickAudio;
let openUiAudio;
let closeAudio;

const aiCreateUi = {
  main: undefined,
  mainMenu: undefined,
  billboardSubMenu: undefined,
  backBtn: undefined
}


let isOpen = false

let selectedOption = undefined;
const optionBtns = []

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
    inputManager = game.inputManager;

    billboardImage = this.attributes.billboardImage;
    fencesImage = this.attributes.fencesImage;
    avatarImage = this.attributes.avatarImage;
    remixImage = this.attributes.remixImage;
    plotSignImage = this.attributes.plotSignImage;
    eventImage = this.attributes.eventImage;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    playerUuid = game.player.uuid;
    drawUI();
    setEventListeners();
    loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
}

//#region Event Listeners
function setEventListeners() {
  EventBus.instance.subscribe("toggle-ai-create-modal", onToggleAiCreateModalEvent);
  document.addEventListener("pointerup", onPointerUp);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-ai-create-modal", onToggleAiCreateModalEvent);
  document.removeEventListener("pointerup", onPointerUp);
}

function onToggleAiCreateModalEvent(_, data) {
    const { toggle } = data;
    toggleAiCreateModal(toggle);
}

function onPointerUp(event) {
  if (event.button === 0 && aiCreateUi.main) {
    if (globalThis.hoverUi !== aiCreateUi.main.id && isOpen)
      toggleAiCreateModal(false);
  }
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-ai-create-modal";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = aiCreateModalHtml;

    aiCreateUi.main = element.querySelector("#ai-create-modal");
    aiCreateUi.mainMenu = aiCreateUi.main.querySelector("#main-menu");
    aiCreateUi.billboardSubMenu = aiCreateUi.main.querySelector("#billboard-sub-menu");
    aiCreateUi.backBtn = aiCreateUi.main.querySelector(".back-btn");

    element.addEventListener("pointerenter", () => {
      globalThis.hoverUi = aiCreateUi.main.id;
    });
    element.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    // Main Menu Options
    let billboardOption;
    let fencesOption;
    let avatarOption;
    let remixOption;
    let eventOption;

    // Sub Menu Options
    let plotSignOption;
    let subBillboardOption;

    aiCreateUi.main.querySelectorAll(".option").forEach(element => {
      let image = undefined;
      switch (element.id) {
        case "billboard-option":
          billboardOption = element;
          image = billboardImage;
          break;
        case "fences-option":
          fencesOption = element;
          image = fencesImage;
          break;
        case "avatar-option":
          avatarOption = element;
          image = avatarImage;
          break;
        case "remix-option":
          image = remixImage;
          remixOption = element;
          break;
        case "event-option":
          image = eventImage;
          eventOption = element;
          if (!EVENT_OPTION_ENABLED) {
            element.classList.add("is-hidden");
          }
          break;
        case "plot-sign-option":
          image = plotSignImage;
          plotSignOption = element;
          break;
        case "sub-billboard-option":
          image = plotSignImage;
          subBillboardOption = element;
          break;
      }

      if (image) {
        element.querySelector(".icon").src = image;
        optionBtns.push(element);
      }
    });

    // Main Menu
    billboardOption.addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
        selectOptionBtn(billboardOption);
        switchPanel("billboard-sub-menu");
    });

    fencesOption.addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
        selectOptionBtn(fencesOption);
        toggleAiCreateModal(false);
        EventBus.instance.send("remote-teleport", { location: "fences" });
    });

    avatarOption.addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
        selectOptionBtn(avatarOption);
        toggleAiCreateModal(false);
        EventBus.instance.send("toggle-avatar-customization", { toggle: true });
    });

    remixOption.addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
        selectOptionBtn(remixOption);
        toggleAiCreateModal(false);
        window.open("https://next.erth.ai", "_blank");
    })

    if (EVENT_OPTION_ENABLED && eventOption) {
        eventOption.addEventListener("click", () => {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
            selectOptionBtn(eventOption);
            toggleAiCreateModal(false);
            EventBus.instance.send("toggle-event-create-modal", { toggle: true });
        });
    }

    // Sub Menu
    plotSignOption.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      selectOptionBtn(plotSignOption);
      toggleAiCreateModal(false);
      EventBus.instance.send("remote-teleport", { location: "plot-sign" });
    });

    subBillboardOption.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      selectOptionBtn(subBillboardOption);
      toggleAiCreateModal(false);
      EventBus.instance.send("remote-teleport", { location: "billboard" });
    })

    // Action Buttons
    aiCreateUi.main.querySelector(".close-btn").addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      toggleAiCreateModal(false);
    })

    aiCreateUi.backBtn.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      switchPanel("main-menu");
    })

    // UI Parent
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleAiCreateModal(false, false)

    const style = document.createElement("style");
    style.id = "ai-create-modal-style";
    style.textContent = aiCreateModalStyle;
    document.head.appendChild(style);
}

function switchPanel(panel) {
  deselectOptionBtns();
  switch (panel) {
    case "main-menu":
      aiCreateUi.mainMenu.classList.replace("inactive", "active");
      aiCreateUi.billboardSubMenu.classList.replace("active", "inactive");
      aiCreateUi.backBtn.style.display = "none";
      break;
    case "billboard-sub-menu":
      aiCreateUi.mainMenu.classList.replace("active", "inactive");
      aiCreateUi.billboardSubMenu.classList.replace("inactive", "active");
      aiCreateUi.backBtn.style.display = "flex";
      break;
  }
}

function scrollCardIntoView(element) {
  const container = element.closest('.options-carousel');
  if (!container) return;
  const buffer = 12; // ensure selected border isn’t clipped
  const elLeft = element.offsetLeft;
  const elWidth = element.offsetWidth;
  const cWidth = container.clientWidth;
  const maxScroll = Math.max(0, container.scrollWidth - cWidth);
  // center the card (with buffer), then clamp to valid range
  let target = elLeft - (cWidth - elWidth) / 2 - buffer;
  if (target < 0) target = 0;
  if (target > maxScroll) target = maxScroll;
  try {
    container.scrollTo({ left: target, behavior: 'smooth' });
  } catch (_) {
    container.scrollLeft = target;
  }
}

function selectOptionBtn(element) {
  deselectOptionBtns();
  element.classList.add("selected");
  selectedOption = element.id;
  scrollCardIntoView(element);
}

function deselectOptionBtns() {
  for (let i = 0; i < optionBtns.length; i++) {
    optionBtns[i].classList.remove("selected");
  }
}

function selectDefaultMainOption() {
  if (!aiCreateUi?.main) return;
  const el = aiCreateUi.main.querySelector('#billboard-option');
  if (el) selectOptionBtn(el);
}

function toggleAiCreateModal(toggle, playAudio = true) {
    if (!aiCreateUi?.main)
      return;

    const wasOpen = isOpen;
    aiCreateUi.main.style.display = toggle ? "flex" : "none";
    isOpen = toggle;

    if (toggle) {
      if (!wasOpen)
        lockGameplayInput();

      switchPanel("main-menu");
      // Ensure default selection when opening
      // Use rAF to run after layout so scrollIntoView computes correctly
      requestAnimationFrame(() => selectDefaultMainOption());
    } else if (wasOpen) {
      unlockGameplayInput();
    }

    if (playAudio) {
        if (toggle) {
            openUiAudio?.stop();
            openUiAudio?.play();
        } else {
            closeAudio?.stop();
            closeAudio?.play();
        }
    }
}

function lockGameplayInput() {
  inputManager?.pause?.();
  globalThis.canInteract = false;
  globalThis.blockHotbarKeys = true;
  globalThis.blockItem = true;
  EventBus.instance.send("touchControls:disable");
}

function unlockGameplayInput() {
  inputManager?.resume?.();
  globalThis.canInteract = true;
  globalThis.blockHotbarKeys = false;
  globalThis.blockItem = false;
  EventBus.instance.send("touchControls:enable");
}

function detachUI() {
    const styleTag = document.querySelector('#ai-create-modal-style');
    if (styleTag)
      styleTag.remove();
}
//#endregion

async function loadAudio() {
	const [
		buttonClick,
		openUi,
		close
	] = await Promise.all([
		globalThis.loadSound("SFX_BUTTON_CLICK_AI_CREATE_MODAL", "UI_2_3", "sfx", false),
		globalThis.loadSound("SFX_OPEN_UI_AI_CREATE_MODAL", "UI_2_4", "sfx", false),
		globalThis.loadSound("SFX_CLOSE_UI_AI_CREATE_MODAL", "UI_1_2", "sfx", false),
	]);

	buttonClickAudio = buttonClick;
	openUiAudio = openUi;
	closeAudio = close;
}