
const shovelConfirmationStyle = `
    #ui-shovel-confirmation {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 711px;
      height: 486px;
    }
    
    .shovel-confirmation {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      box-shadow: 0px 4px 0px 2px #1F171440;
      border-radius: 28px;
      
      .header {
        position: relative;
        display: flex;
        flex-direction: row;
        background: #358747;
        height: 56px;
        width: 100%;
        border-top-left-radius: 28px;
        border-top-right-radius: 28px;
        border: 2px solid #1A4424;
        border-width: 4px, 4px, 0px, 4px;
        border-bottom: none;
        align-items: center;
        padding: 20px;
        box-sizing: border-box;
        column-gap: 12px;
        
        .close-btn {
          position: absolute;
          display: flex;
          justify-content: center;
          align-items: center;
          right: 12px;
          height: 40px;
          width: 40px;
          background: var(--red-gradient);
          cursor: pointer;
          border: 2px solid var(--Red-600, #A2453A);
          border-radius: 14px;
          box-shadow: var(--button-shadows-red);
          color: var(--brown-100);
          z-index: 1;
          padding: 6px;
          box-sizing: border-box;
          box-shadow: var(--button-shadows-red);
          border-bottom: none;
        }
        
        .close-btn > .icon {
          width: 32px;
          height: 32px;
          flex-shrink: 0;
        }
      }
      
      .body {
        display: flex;
        flex-direction: column;
        row-gap: 32px;
        background: var(--Shops-Brown-600, #683F26);
        width: 100%;
        height: 100%;
        border-bottom-left-radius: 28px;
        border-bottom-right-radius: 28px;
        border: 2px solid var(--Shops-Brown-700, #4E2F1C);
        border-top: none;
        padding: 32px;
        box-sizing: border-box;
        color: var(--brown-100);
        font-weight: 700;
        line-height: 100%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        
        .question {
          display: flex;
          justify-content: center;
          align-items: center;
          font-family: var(--default-font-family);
          width: 100%;
          height: 43px;
          text-align: center;
        }
        
        .plant-info {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 163px;
          
          .plant-name {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 77px;
            font-size: 64px;
            color: #FCDB6E;
            font-family: var(--default-font-family);
            -webkit-text-stroke: 5px #14100E;
          }

          .plant-name.rare {
            color: var(--Shops-Blue-400, #71BBC4);
          }
    
          .plant-name.legendary {
            color: var(--Shops-Yellow-400, #FCDB6E);
          }
    
          .plant-name.mythical {
            color: var(--Red-500, #CA5649);
          }
    
          .plant-name.divine {
            color: #FB9F4A;
          }
    
          .plant-name.prismatic {
            color: var(--Shops-Purple-400, #A17BCD);
          }
          
          .valuable {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 86px;
            font-family: var(--default-font-family);
            text-align: center;
          }
        }
        
        .confirmation-buttons {
          display: flex;
          flex-direction: row-reverse;
          column-gap: 16px;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 96px;
          
          .confirmation-btn {
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 24px;
            font-family: var(--default-font-family);
            width: 315.5px;
            height: 96px;
            font-size: 36px;
          }
          
          .confirm {
            background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
            border: 4px solid var(--Shops-Green-600, #358747);
            border-bottom: none;
            box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
            -webkit-text-stroke: 5px #286535;
          }
          
          .cancel {
            background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
            border: 4px solid #A2453A;
            border-bottom: none;
            box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #79342C inset;
            -webkit-text-stroke: 5px #79342C;
          }
        }
      }
      
      .btn {
        cursor: pointer;
      }
    }
`;

const shovelConfirmationHtml = `
    <div id="shovel-confirmation" class="shovel-confirmation">
      <section class="header">
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
        <span class="question">Are you sure you want to shovel that?</span>
        <section class="plant-info">
          <span class="plant-name rare">Watermelon</span>
          <span class="valuable">is considered valuable, and removing this cannot be undone.</span>
        </section>
        <section class="confirmation-buttons">
          <div id="confirm-option" class="confirmation-btn confirm btn">CONFIRM</div>
          <div id="cancel-option" class="confirmation-btn cancel btn">CANCEL</div>
        </section>
      </section>
    </div>    
`;

const shovelConfirmationUi = {
    main: undefined,
    plantName: undefined,
}

let plantNameLastClassIdx;
let onConfirmAction = undefined;
let onCancelAction = undefined;

let inputManager;
let toggleInput = false;

let buttonClickAudio;
let openUiAudio;
let closeAudio;

this.init = function(_game) {
	inputManager = _game.inputManager;
}
// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
    loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("toggle-shovel-confirmation", onToggleShovelConfirmationEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-shovel-confirmation", onToggleShovelConfirmationEvent);
}

function onToggleShovelConfirmationEvent(event, data) {
    const { toggle, confirmationData } = data;
    toggleShovelConfirmation(toggle, true);
    setConfirmationData(confirmationData);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div")
    element.id = "ui-shovel-confirmation";
    element.classList.add("hud");
    element.classList.add("confirmation-modal");
    element.innerHTML = shovelConfirmationHtml;

    shovelConfirmationUi.main = element.querySelector("#shovel-confirmation");
    shovelConfirmationUi.plantName = shovelConfirmationUi.main.querySelector(".plant-name");
    plantNameLastClassIdx = shovelConfirmationUi.plantName.classList.length - 1;

    shovelConfirmationUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = shovelConfirmationUi.main.id;
    });
    shovelConfirmationUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    // Close btn
    shovelConfirmationUi.main.querySelector(".close-btn").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();

        if (onCancelAction)
            onCancelAction();

        toggleShovelConfirmation(false);
    });

    // Confirm
    shovelConfirmationUi.main.querySelector("#confirm-option").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();

        if (onConfirmAction)
            onConfirmAction();

        toggleShovelConfirmation(false);
    });

    // Cancel
    shovelConfirmationUi.main.querySelector("#cancel-option").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();

        if (onCancelAction)
            onCancelAction();

        toggleShovelConfirmation(false);
    });
    

    // Append UI to Container
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleShovelConfirmation(false);
    toggleInput = true;

    const style = document.createElement("style");
    style.id = "shovel-confirmation-style";
    style.textContent = shovelConfirmationStyle;
    document.head.appendChild(style);
}

function toggleShovelConfirmation(toggle, playAudio = false) {
    shovelConfirmationUi.main.style.display = toggle ? "flex" : "none";
    EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 2 });

    if (toggle) {
        if (toggleInput) {
          inputManager.pause();
          globalThis.canInteract = false;
        }
        if (playAudio) {
          openUiAudio?.stop();
          openUiAudio?.play();
        }
    } else {
        if (toggleInput) {
          inputManager.resume();
          globalThis.canInteract = true;
        }
        if (playAudio) {
          closeAudio?.stop();
          closeAudio?.play();
        }
    }
}

function setConfirmationData(data) {
    const { plantName, rarity, onConfirm = null, onCancel = null } = data;
    
    shovelConfirmationUi.plantName.textContent = plantName;

    const lastClass = shovelConfirmationUi.plantName.classList.item(plantNameLastClassIdx);
    shovelConfirmationUi.plantName.classList.replace(lastClass, rarity);

    onConfirmAction = onConfirm;
    onCancelAction = onCancel;
}

function detachUI() {
    const styleTag = document.querySelector("#shovel-confirmation-style");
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
        globalThis.loadSound("SFX_BUTTON_CLICK_SHOVEL_CONFIRMATION", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_SHOVEL_CONFIRMATION", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_SHOVEL_CONFIRMATION", "UI_1_2", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}
