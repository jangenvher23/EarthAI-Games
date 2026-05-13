
const changeConfirmationStyle = `
    #ui-change-confirmation {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 735px;
      height: 724px;
    }
    
    .change-confirmation {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      row-gap: 48px;
      height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      box-shadow: 0px 4px 0px 2px #1F171440;
      border-radius: 28px;
      box-sizing: border-box;
      padding: 48px;
      line-height: 100%;
      border: 1px solid var(--Primary-Purple-100, #CFD3FF);
      background: var(--Neutral-100, #F8F6FE);
      
      .close-icon {
        position: absolute;
        display: flex;
        top: 24px;
        right: 24px;
        width: 64px;
        height: 64px;
        fill: #484550;
        cursor: pointer;
      }
      
      .warning-icon {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 128px;
        height: 128px;
        border-radius: 999px;
        background: var(--Primary-Purple-300, #7B72F6);
        
        .icon {
          width: 100%;
          height: 100%;
        }
      }
      
      .warning-header {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 448px;
        height: 60px;
        font-family: var(--ai-font-family);
        color: #150833;
        font-size: 48px;
        font-weight: 900;
        line-height: 100%;
      }
      
      .change-warning {
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        align-items: center;
        width: 639px;
        height: 80px;
        
        .text {
          font-family: var(--ai-font-family);
          color: #161519;
          font-size: 32px;
          font-weight: 400;
        }
      }
      
      .confirmation-buttons {
        display: flex;
        flex-direction: column;
        row-gap: 24px;
        justify-content: center;
        align-items: center;
        width: 639px;
        height: 216px;
        
        .confirmation-btn {
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 20px;
          font-family: var(--ai-font-family);
          width: 100%;
          height: 96px;
          font-weight: 900;
          font-size: 48px;
          box-sizing: border-box;
          padding: 10px;
          letter-spacing: 0;
          box-shadow: 0px 4px 0px 2px #1F171440;
          -webkit-text-stroke: 5px #161519;
          paint-order: var(--paint-fill-outer-stroke);
          color: #F8F6FE;
          flex-shrink: 0;
          cursor: pointer;
        }
        
        .confirm {
          background: var(--Green, #42A959);
        }
        
        .cancel {
          background: var(--Red, #CA5649);
        }
      }
    }
`;

const changeConfirmationHtml = `
    <div id="change-confirmation" class="change-confirmation">
      <svg class="close-icon" viewBox="0 0 128 128">
        <path d="M115 36.0684L87.0674 63.999L115 91.9337L91.9337 115L63.999 87.0674L36.0684 115L13 91.9337L40.9326 63.999L13 36.0684L36.0684 13L63.999 40.9326L91.9337 13L115 36.0684Z"/>
      </svg>
      <div class="warning-icon">
        <svg class="icon" viewBox="0 0 128 128" fill="none">
          <path d="M55.6635 74.952C54.8955 69.9173 54.0848 64.712 53.2315 59.336C52.3782 53.96 51.6528 48.6267 51.0555 43.336C50.5435 37.96 50.2875 32.7547 50.2875 27.72V16.84H77.6795V27.72C77.6795 32.7547 77.3808 37.96 76.7835 43.336C76.2715 48.6267 75.5888 53.96 74.7355 59.336C73.8822 64.712 73.0715 69.9173 72.3035 74.952H55.6635ZM64.1115 110.408C60.1008 110.408 56.9862 109.299 54.7675 107.08C52.5488 104.861 51.4395 101.704 51.4395 97.608C51.4395 93.8533 52.5915 90.7813 54.8955 88.392C57.2848 86.0027 60.3568 84.808 64.1115 84.808C68.1222 84.808 71.2368 85.9173 73.4555 88.136C75.6742 90.3547 76.7835 93.512 76.7835 97.608C76.7835 101.363 75.5888 104.435 73.1995 106.824C70.8955 109.213 67.8662 110.408 64.1115 110.408Z" fill="#F8F6FE"/>
        </svg>
      </div>
      <span class="warning-header">Unsaved Changes</span>
      <section class="change-warning">
        <span class="text">Are you sure you want to close this?</span>
        <span class="text">Changes you made will not be saved.</span>
      </section>
      <section class="confirmation-buttons">
        <div id="confirm-option" class="confirmation-btn confirm btn">CONTINUE EDITING</div>
        <div id="cancel-option" class="confirmation-btn cancel btn">CLOSE</div>
      </section>
    </div>  
`;

const changeConfirmationUi = {
    main: undefined,
}

let onConfirmAction = undefined;
let onCancelAction = undefined;

let buttonClickAudio;
let openUiAudio;
let closeAudio;

this.init = function(_game) {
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
    EventBus.instance.subscribe("toggle-change-confirmation", onToggleChangeConfirmationEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-change-confirmation", onToggleChangeConfirmationEvent);
}

function onToggleChangeConfirmationEvent(event, data) {
    const { toggle, confirmationData } = data;
    toggleChangeConfirmation(toggle, true);
    setConfirmationData(confirmationData);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div")
    element.id = "ui-change-confirmation";
    element.classList.add("hud");
    element.classList.add("confirmation-modal");
    element.innerHTML = changeConfirmationHtml;

    changeConfirmationUi.main = element.querySelector("#change-confirmation");

    changeConfirmationUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = changeConfirmationUi.main.id;
    });
    changeConfirmationUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    // Close btn
    changeConfirmationUi.main.querySelector(".close-icon").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();

        if (onCancelAction)
            onCancelAction();

        toggleChangeConfirmation(false);
    });

    // Confirm
    changeConfirmationUi.main.querySelector("#confirm-option").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();

        if (onConfirmAction)
            onConfirmAction();

        toggleChangeConfirmation(false);
    });

    // Cancel
    changeConfirmationUi.main.querySelector("#cancel-option").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();

        if (onCancelAction)
            onCancelAction();

        toggleChangeConfirmation(false);
    });
    

    // Append UI to Container
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleChangeConfirmation(false);

    const style = document.createElement("style");
    style.id = "change-confirmation-style";
    style.textContent = changeConfirmationStyle;
    document.head.appendChild(style);
}

function toggleChangeConfirmation(toggle, playAudio = false) {
    changeConfirmationUi.main.style.display = toggle ? "flex" : "none";
    EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 2 });

    if (toggle) {
        if (playAudio) {
          openUiAudio?.stop();
          openUiAudio?.play();
        }
    } else {
        if (playAudio) {
          closeAudio?.stop();
          closeAudio?.play();
        }
    }
}

function setConfirmationData(data) {
    const { onConfirm = null, onCancel = null } = data;
    onConfirmAction = onConfirm;
    onCancelAction = onCancel;
}

function detachUI() {
    const styleTag = document.querySelector("#change-confirmation-style");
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
        globalThis.loadSound("SFX_BUTTON_CLICK_CHANGE_CONFIRMATION", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_CHANGE_CONFIRMATION", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_CHANGE_CONFIRMATION", "UI_1_2", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}
