
const systemModalStyle = `
    #ui-system-modal {
      display: flex;
      justify-content: center;
      position: absolute;
      width: 640px;
      height: 495px;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
    }

    .system-modal {
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        background: #291F1B;
        padding: 32px;
        height: 100%;
        width: 100%;
        -webkit-text-stroke: var(--stroke-dark-800);
        paint-order: var(--paint-fill-outer-stroke);
        color: var(--brown-100);
        font-size: 36px;
        font-weight: 700;
        line-height: 100%;
        box-shadow: 0px 4px 0px 2px #1F171440;
        box-sizing: border-box;
        row-gap: 32px;
        border-radius: 20px;
        pointer-events: all;
        
        .header {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 43px;
          font-family: var(--default-font-family);
        }
        
        .info-display {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          height: 228px;
          font-weight: 400;
          font-size: 36px;
          border: solid #5C524E 2px;
          border-right: none;
          border-left: none;
          box-sizing: border-box;
          padding: 28px 0;
          text-align: center;
          
            .main-info {
                display: flex;
                justify-content: center;
                align-items: center;
                font-family: var(--default-font-family);
                width: 100%;
                flex-grow: 1;
            }
            
            .sub-info {
                display: flex;
                justify-content: center;
                align-items: center;
                font-family: var(--default-font-family);
                width: 100%;
                flex-grow: 1;
            }

            .loading-display {
                display: none;
                flex-direction: column;
                width: 100%;
                height: 100%;
                align-items: center;
                justify-content: center;
                row-gap: 8px;
                
                .loading-text {
                    font-family: var(--default-font-family);
                }
                
                .loading-icon {
                    height: 64px;
                    width: 64px;
                    transform-origin: center center;
                    animation: spin 1s linear infinite;
                }
            }
        }
        
        .buttons-group {
          display: flex;
          flex-direction: row;
          column-gap: 16px;
          width: 100%;
          
          .system-button {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 96px;
            font-family: var(--default-font-family);
            cursor: pointer;
            border-radius: 20px;
          }
          
          .system-button.from-settings {
            font-size: 28px;
          }
          
          .negative-option {
            background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
            -webkit-text-stroke: 5px #79342C;
            box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #79342C inset;
            border: 4px solid #A2453A;
            border-bottom: none;
          }
          
          .positive-option {
            background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
            -webkit-text-stroke: 5px #358747;
            box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
            border: 4px solid var(--Shops-Green-600, #358747);
            border-bottom: none;
          }
          
          .disabled-btn {
            cursor: auto;
            opacity: 50%;
          }
        }
    }
`;

const systemModalHtml = `
    <div id="system-modal" class="system-modal">
        <span class="header">Disconnected</span>
        <section class="info-display">
          <span class="main-info">Are you sure you want to quit the game?</span>
          <span class="sub-info">Your progress will be saved.</span>
          <section class="loading-display">
            <span class="loading-text">Loading</span>
            <svg class="loading-icon" viewBox="0 0 128 128" fill="none">
              <mask id="path-1-inside-1_1_54" fill="white">
              <path d="M123.812 63.8116C123.812 96.9487 96.9493 123.812 63.8123 123.812C30.6752 123.812 3.81226 96.9487 3.81226 63.8116C3.81226 30.6746 30.6752 3.81165 63.8123 3.81165C96.9493 3.81165 123.812 30.6746 123.812 63.8116Z"/>
              </mask>
              <g clip-path="url(#paint0_angular_1_54_clip_path)" data-figma-skip-parse="true" mask="url(#path-1-inside-1_1_54)"><g transform="matrix(0 0.06 -0.06 0 63.8123 63.8116)"><foreignObject x="-1133.33" y="-1133.33" width="2266.67" height="2266.67"><div xmlns="http://www.w3.org/1999/xhtml" style="background:conic-gradient(from 90deg,rgba(247, 240, 231, 0) 0deg,rgba(247, 240, 231, 0) 70.9502deg,rgba(247, 240, 231, 1) 360deg);height:100%;width:100%;opacity:1"></div></foreignObject></g></g><path d="M123.812 63.8116H115.812C115.812 92.5304 92.5311 115.812 63.8123 115.812V123.812V131.812C101.368 131.812 131.812 101.367 131.812 63.8116H123.812ZM63.8123 123.812V115.812C35.0934 115.812 11.8123 92.5304 11.8123 63.8116H3.81226H-4.18774C-4.18774 101.367 26.2569 131.812 63.8123 131.812V123.812ZM3.81226 63.8116H11.8123C11.8123 35.0928 35.0934 11.8116 63.8123 11.8116V3.81165V-4.18835C26.2569 -4.18835 -4.18774 26.2563 -4.18774 63.8116H3.81226ZM63.8123 3.81165V11.8116C92.5311 11.8116 115.812 35.0928 115.812 63.8116H123.812H131.812C131.812 26.2563 101.368 -4.18835 63.8123 -4.18835V3.81165Z" data-figma-gradient-fill="{&quot;type&quot;:&quot;GRADIENT_ANGULAR&quot;,&quot;stops&quot;:[{&quot;color&quot;:{&quot;r&quot;:0.96862745285034180,&quot;g&quot;:0.94117647409439087,&quot;b&quot;:0.90588235855102539,&quot;a&quot;:0.0},&quot;position&quot;:0.0},{&quot;color&quot;:{&quot;r&quot;:0.96862745285034180,&quot;g&quot;:0.94117647409439087,&quot;b&quot;:0.90588235855102539,&quot;a&quot;:0.0},&quot;position&quot;:0.19708383083343506},{&quot;color&quot;:{&quot;r&quot;:0.96862745285034180,&quot;g&quot;:0.94117647409439087,&quot;b&quot;:0.90588235855102539,&quot;a&quot;:1.0},&quot;position&quot;:1.0}],&quot;stopsVar&quot;:[{&quot;color&quot;:{&quot;r&quot;:0.96862745285034180,&quot;g&quot;:0.94117647409439087,&quot;b&quot;:0.90588235855102539,&quot;a&quot;:0.0},&quot;position&quot;:0.0},{&quot;color&quot;:{&quot;r&quot;:0.96862745285034180,&quot;g&quot;:0.94117647409439087,&quot;b&quot;:0.90588235855102539,&quot;a&quot;:0.0},&quot;position&quot;:0.19708383083343506},{&quot;color&quot;:{&quot;r&quot;:0.96862745285034180,&quot;g&quot;:0.94117647409439087,&quot;b&quot;:0.90588235855102539,&quot;a&quot;:1.0},&quot;position&quot;:1.0}],&quot;transform&quot;:{&quot;m00&quot;:2.9049272752892930e-14,&quot;m01&quot;:-119.99999237060547,&quot;m02&quot;:123.81224822998047,&quot;m10&quot;:119.99999237060547,&quot;m11&quot;:2.9049272752892930e-14,&quot;m12&quot;:3.81164550781250},&quot;opacity&quot;:1.0,&quot;blendMode&quot;:&quot;NORMAL&quot;,&quot;visible&quot;:true}" mask="url(#path-1-inside-1_1_54)"/>
              <defs>
              <clipPath id="paint0_angular_1_54_clip_path"><path d="M123.812 63.8116H115.812C115.812 92.5304 92.5311 115.812 63.8123 115.812V123.812V131.812C101.368 131.812 131.812 101.367 131.812 63.8116H123.812ZM63.8123 123.812V115.812C35.0934 115.812 11.8123 92.5304 11.8123 63.8116H3.81226H-4.18774C-4.18774 101.367 26.2569 131.812 63.8123 131.812V123.812ZM3.81226 63.8116H11.8123C11.8123 35.0928 35.0934 11.8116 63.8123 11.8116V3.81165V-4.18835C26.2569 -4.18835 -4.18774 26.2563 -4.18774 63.8116H3.81226ZM63.8123 3.81165V11.8116C92.5311 11.8116 115.812 35.0928 115.812 63.8116H123.812H131.812C131.812 26.2563 101.368 -4.18835 63.8123 -4.18835V3.81165Z" mask="url(#path-1-inside-1_1_54)"/></clipPath></defs>
            </svg>
          </section>
        </section>
        <section class="buttons-group">
          <span class="system-button negative-option disabled-btn">CANCEL</span>
          <span class="system-button positive-option">CONFIRM</span>
        </section>
    </div>
`;

const systemModalUi = {
    main: undefined,
    header: undefined,
    mainInfo: undefined,
    subInfo: undefined,
    loadingDisplay: undefined,
    positiveButton: undefined,
    negativeButton: undefined
}

let onConfirm;
let onCancel;
let reconnectTimeout;

let processingConfirm = false;
let processingCancel = false;
let showLoading = false;

let buttonClickAudio;
let openUiAudio;
let closeAudio;

let multiplayerState;
let inputManager;
let toggleInput = false;
const SYSTEM_MODAL_BLUR_OVERLAY_NUMBER = 2;
let isBlurredOverlayActive = false;

this.init = function(game) {
    inputManager = game.inputManager;
	multiplayerState = game.multiplayerState;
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
    EventBus.instance.subscribe("toggle-system-modal", onToggleSystemModal);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-system-modal", onToggleSystemModal);
}

function onToggleSystemModal(event, data) {
    const { toggle, toggleBlurred = false, toggleInput = true, header, mainInfo, subInfo, confirmData = null, cancelData = null, showLoadingDisplay = true, fromSettings = false } = data;
    showLoading = showLoadingDisplay;
    toggleSystemModal(toggle, toggleBlurred, toggleInput, true);

    if (toggle)
      setInfo(header, mainInfo, subInfo, confirmData, cancelData, fromSettings);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div")
    element.id = "ui-system-modal";
    element.classList.add("hud");
    element.classList.add("system");
    element.innerHTML = systemModalHtml;

    systemModalUi.main = element.querySelector("#system-modal");
    systemModalUi.header = systemModalUi.main.querySelector(".header");
    systemModalUi.mainInfo = systemModalUi.main.querySelector(".main-info");
    systemModalUi.subInfo = systemModalUi.main.querySelector(".sub-info");
    systemModalUi.loadingDisplay = systemModalUi.main.querySelector(".loading-display");
    systemModalUi.positiveButton = systemModalUi.main.querySelector(".positive-option");
    systemModalUi.negativeButton = systemModalUi.main.querySelector(".negative-option");

    systemModalUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = systemModalUi.main.id;
    });

    systemModalUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    });

    systemModalUi.positiveButton.addEventListener("click", () => {
		if (processingConfirm) return;
		if (processingCancel) return;

		buttonClickAudio?.stop();
		buttonClickAudio?.play();

		processingConfirm = true;

		if (onConfirm) onConfirm();

		if (showLoading) {
			systemModalUi.positiveButton.classList.add("disabled-btn");
			systemModalUi.mainInfo.style.display = "none";
			systemModalUi.subInfo.style.display = "none";
			systemModalUi.loadingDisplay.style.display = "flex";
			startReconnectTimeout();
		}
	});


    systemModalUi.negativeButton.addEventListener("click", () => {
		if (processingConfirm) return;
		if (processingCancel) return;

		buttonClickAudio?.stop();
		buttonClickAudio?.play();

		processingCancel = true;

        if (onCancel)
            onCancel();
    });

    // Append UI to Container
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleSystemModal(false);
    toggleInput = true;

    const style = document.createElement("style");
    style.id = "system-modal-style";
    style.textContent = systemModalStyle;
    document.head.appendChild(style);
}

function toggleSystemModal(toggle, toggleBlurred = false, toggleInput = false, playAudio = false) {
    systemModalUi.main.style.display = toggle ? "flex" : "none";

    if (toggleInput) {
        if (toggle) {
          if (globalThis.userModel)
            inputManager.pause();
        } else {
          if (globalThis.userModel)
            inputManager.resume();
        }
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

    if (toggle && toggleBlurred) {
        setSystemModalBlurredOverlay(true);
    } else if (!toggle && (isBlurredOverlayActive || toggleBlurred)) {
        setSystemModalBlurredOverlay(false);
    }
}

function setSystemModalBlurredOverlay(shouldEnable) {
    if (shouldEnable === isBlurredOverlayActive)
        return;

    EventBus.instance.send("toggle-blurred-overlay", {
        toggle: shouldEnable,
        number: SYSTEM_MODAL_BLUR_OVERLAY_NUMBER
    });

    isBlurredOverlayActive = shouldEnable;
}

function setInfo(header, mainInfo, subInfo, confirmData, cancelData, fromSettings = false) {
    systemModalUi.header.textContent = header;

    systemModalUi.mainInfo.style.display = "flex";
    systemModalUi.mainInfo.textContent = mainInfo;
    
    systemModalUi.subInfo.style.display = subInfo ? "flex" : "none";
    systemModalUi.subInfo.textContent = subInfo ?? "";

    systemModalUi.loadingDisplay.style.display = "none";

    processingConfirm = false;
	processingCancel = false;
    systemModalUi.positiveButton.textContent = confirmData?.text?.toUpperCase() ?? "CONFIRM";
    systemModalUi.positiveButton.classList.remove("disabled-btn");
    onConfirm = confirmData?.action;

    if (cancelData) {
      systemModalUi.negativeButton.style.display = "flex";
      systemModalUi.negativeButton.textContent = cancelData?.text?.toUpperCase()  ?? "CANCEL";
      onCancel = cancelData?.action;
	  
	  // Enable negative/quit button if there is a cancel action
      if ( onCancel ) systemModalUi.negativeButton.classList.remove("disabled-btn");
	  else systemModalUi.negativeButton.classList.add("disabled-btn");

      if (fromSettings) {
        systemModalUi.negativeButton.replaceWith(systemModalUi.negativeButton.cloneNode(true));
        systemModalUi.negativeButton = systemModalUi.main.querySelector(".negative-option");
        
        // Smaller font size for both buttons if from settings(quit)
        systemModalUi.positiveButton.classList.add("from-settings");
        systemModalUi.negativeButton.classList.add("from-settings");
        
        systemModalUi.negativeButton.addEventListener("click", () => {
            if (onCancel) {
                buttonClickAudio?.stop();
                buttonClickAudio?.play();
                onCancel();
            }
        });
      }
    } else {
      systemModalUi.negativeButton.style.display = "none";
    }
}

function detachUI() {
    const styleTag = document.querySelector("#system-modal-style");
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
        globalThis.loadSound("SFX_BUTTON_CLICK_SYSTEM_MODAL", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_SYSTEM_MODAL", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_SYSTEM_MODAL", "UI_1_2", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}

//Added Reconnection Timeout. If player still disconnected after 5 seconds of trying to recon
function startReconnectTimeout() {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = setTimeout(() => {
        systemModalUi.loadingDisplay.style.display = "none";
        systemModalUi.mainInfo.style.display = "flex";
        systemModalUi.subInfo.style.display = "flex";
        systemModalUi.positiveButton.classList.remove("disabled-btn");
        processingConfirm = false; // Allow retry
    }, 5000);
}