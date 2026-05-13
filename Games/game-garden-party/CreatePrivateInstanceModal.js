const settingsPanelSVG = `
<svg width="824" height="576" viewBox="0 0 824 576" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_1443_16668)">
<rect x="2" width="820" height="1220" rx="20" fill="#291F1B"/>
</g>
<defs>
<filter id="filter0_d_1443_16668" x="0" y="0" width="824" height="576" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_1443_16668"/>
<feOffset dy="4"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1443_16668"/>
<feBlend mode="normal" in2="SourceGraphic" in2="effect1_dropShadow_1443_16668" result="shape"/>
</filter>
</defs>
</svg>
`;

const clearInputSVG = `
<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M35.1998 9.8501C36.0045 9.85013 36.7342 10.1207 37.3066 10.6931C37.8791 11.2656 38.1496 11.9956 38.1497 12.8003C38.1496 13.605 37.8791 14.335 37.3066 14.9075L28.214 24.0001L37.3066 33.0928C37.8792 33.6653 38.1497 34.3955 38.1497 35.2003C38.1496 36.0051 37.8791 36.7346 37.3066 37.3071C36.7341 37.8796 36.0046 38.1501 35.1998 38.1501C34.395 38.1501 33.6648 37.8797 33.0923 37.3071L23.9996 28.2145L14.907 37.3071C14.3345 37.8796 13.6045 38.1501 12.7998 38.1501C11.9951 38.1501 11.2651 37.8796 10.6926 37.3071C10.1202 36.7346 9.84963 36.005 9.84961 35.2003C9.84961 34.3955 10.1201 33.6653 10.6926 33.0928L19.7853 24.0001L10.6926 14.9075C10.1202 14.335 9.84965 13.605 9.84961 12.8003C9.84964 11.9956 10.1201 11.2656 10.6926 10.6931C11.2651 10.1206 11.9951 9.85012 12.7998 9.8501C13.6045 9.85014 14.3345 10.1207 14.907 10.6931L23.9996 19.7858L33.0923 10.6931C33.6648 10.1206 34.395 9.8501 35.1998 9.8501Z" fill="#F7F0E7"/>
</svg>

`;

const createPrivateInstanceModalStyle = `
    #ui-create-private-instance {
      display: flex;
      position: fixed;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      height: 602px;
      z-index: 9999;
    }
    
    .create-private-instance-modal {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      background-color: #291F1B;
      border-radius: 20px;
      border: 2px solid #342013;
      box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.5);
      
      .header {
        position: relative;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        height: 96px;
        width: 100%;
        padding: 20px 16px 20px 20px;
        box-sizing: border-box;
        
        .text {
          font-size: 36px;
          font-weight: 700;
          font-family: var(--default-font-family);
          color: white;
          line-height: 100%;
          text-align: center;
          -webkit-text-stroke: 5px #342013;
          paint-order: stroke fill;
          margin-top: 21px;
        }
        
        .close-btn {
          position: absolute;
          display: flex;
          justify-content: center;
          align-items: center;
          right: 42px;
          top: 31px;
          height: 48px;
          width: 48px;
          background: var(--red-gradient);
          cursor: pointer;
          border: 2px solid var(--Red-600, #A2453A);
          border-radius: 16px;
          box-shadow: var(--button-shadows-red);
          color: var(--brown-100);
          z-index: 1;
          padding: 6px;
          box-sizing: border-box;
          box-shadow: var(--button-shadows-red);
          border-bottom: none;
        }
        
        .close-btn > .icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
        }
      }
      
      .body {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        padding: 16px 42px 42px 42px;
        box-sizing: border-box;
        color: var(--brown-100);
        font-weight: 700;
        line-height: 100%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        position: relative;
        gap: 15px;
      }

        .separator-line {
          width: 100%;
          height: 0.5px;
          background: #ADA9A7;
          margin-bottom: 10px;
          margin-top: 10px;
        }
      
      .name-label {
        font-size: 32px;
        font-weight: 700;
        color: #F7F0E7;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-family: var(--default-font-family);
      }
      
      .name-input {
        width: 100%;
        height: 64px;
        font-weight: 400;
        font-size: 40px;
        padding: 10px 50px 10px 10px;
        border-radius: 8px;
        box-sizing: border-box;
        font-family: var(--default-font-family);
        background: #F7F0E71A;
        color: var(--brown-100);
        border: 2px solid transparent;
        transition: border-color 0.3s ease;
        outline: none;
        position: relative;
      }
      
      .input-container {
        position: relative;
        width: 100%;
      }
      
      .clear-btn {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 50px;
        height: 50px;
        background: none;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.7;
        transition: opacity 0.3s ease;
      }
      
      .clear-btn:hover {
        opacity: 1;
      }
      
      .clear-btn svg {
        width: 50px;
        height: 50px;
      }
      
      .name-input:focus {
        border-color: #42A959;
      }
      
      .instance-info {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        padding: 10px 0;
        gap: 15px;
        margin-left: 0;
        margin-right: auto;
        width: fit-content;
        margin-top: 12px;
      }
      
      .instance-name {
        font-size: 40px;
        font-weight: bold;
        font-family: var(--default-font-family);
        color: #ADA9A7;
        -webkit-text-stroke: 5px #342013;
        text-align: left;
      }
      
      .instance-indicator {
        padding: 8px 16px;
        border-radius: 40px;
        font-weight: bold;
        font-size: 20px;
        color: white;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--default-font-family);
      }
      
      .private-indicator {
        background: linear-gradient(0deg, #533674 0%, #6E489A 30%, #8A5AC1 75%);
        border: 2px solid #533674;
        box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #533674 inset;
        -webkit-text-stroke: 5px #37244D;
        border-radius: 40px;
        width: 110px;
        height: 40px;
      }
      
      .cooperative-section {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        padding: 8px 0;
        gap: 15px;
        margin-top: 12px;
        height: 100px;
      }
      
      .toggle-info {
        display: flex;
        flex-direction: column;
        line-height: 100%;
        row-gap: 10px;
        height: 100%;
        flex-grow: 1;
      }
      
      .toggle-name {
        font-weight: 700;
        font-size: 32px;
        font-family: var(--default-font-family);
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        color: white;
      }
      
      .toggle-description {
        font-weight: 400;
        font-size: 28px;
        font-family: var(--default-font-family);
        color: #ADA9A7;
        letter-spacing: 1px;
        -webkit-text-stroke: 3px #342013;
        paint-order: stroke fill;
      }
      
      .toggle-switch {
          position: relative;
          width: 200px;
          height: 56px;
          background: #14100E;
          border: 2px solid #14100E;
          border-radius: 16px;
          cursor: pointer;
          overflow: hidden;
          box-shadow: inset 0px 2px 4px rgba(0, 0, 0, 0.3);
      }
      
        .toggle-slider {
          position: absolute;
          left: 2px;
          width: 96px;
          height: 50px;
          background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
          border: 2px solid #358747;
          border-radius: 12px;
          transition: transform 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 24px;
          color: #F7F0E7;
          -webkit-text-stroke: 2px #286535;
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.3), inset 0px 1px 2px rgba(255, 255, 255, 0.2);
        }
        
        .toggle-switch.off .toggle-slider {
          transform: translateX(0px);
          background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
          border: 2px solid #A2453A;
          -webkit-text-stroke: 2px #79342C;
        }
        
        .toggle-switch.on .toggle-slider {
          transform: translateX(98px);
          background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
          border: 2px solid #358747;
          -webkit-text-stroke: 2px #286535;
        }
      
      .button-container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
        align-items: center;
        margin-top: 20px;
      }
      
      .create-btn {
        background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
        border: 4px solid var(--Shops-Green-600, #358747);
        border-bottom: none;
        box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
        -webkit-text-stroke: 5px #286535;
        height: 96px;
        width: 100%;
        border-radius: 24px;
        font-family: var(--default-font-family);
        font-size: 36px;
        font-weight: 700;
        color: white;
        cursor: pointer;
        display: flex;
        justify-content: center;
        align-items: center;
        transition: all 0.3s ease;
      }
      
      .create-btn:disabled {
        background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
        border: 4px solid var(--Shops-Green-600, #358747);
        border-bottom: none;
        box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
        -webkit-text-stroke: 5px #286535;
        height: 96px;
        width: 100%;
        border-radius: 24px;
        font-family: var(--default-font-family);
        font-size: 36px;
        font-weight: 700;
        color: white;
        cursor: pointer;
        display: flex;
        justify-content: center;
        align-items: center;
        transition: all 0.3s ease;
        cursor: not-allowed;
        opacity: 0.7;
      }
      
      .error-message {
        color: #ff6b6b;
        font-size: 16px;
        font-weight: 400;
        margin-top: 5px;
        min-height: 20px;
        font-family: var(--default-font-family);
        font-style: italic;
        display: none;
      }
    }
`;

const createPrivateInstanceModalHtml = `
    <div id="create-private-instance-modal" class="create-private-instance-modal">
      <section class="header">
        <span class="text">Create New Private Garden</span>
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
        <div class="separator-line"></div>
        <span class="name-label">Name</span>
        <div class="input-container">
          <input type="text" class="name-input" id="instance-name-input" placeholder="JOHN23134" maxlength="50">
          <button class="clear-btn" id="clear-name-btn">
            ${clearInputSVG}
          </button>
        </div>
        <div class="error-message" id="error-message"></div>
        
        <!--
        <div class="instance-info">
          <div class="instance-name">Instance Status:</div>
          <div class="instance-indicator private-indicator">PRIVATE</div>
        </div>
        
        <div class="cooperative-section">
          <div class="toggle-info">
            <span class="toggle-name">Make New Garden Private</span>
            <span class="toggle-description">Only players with invite code can join</span>
          </div>
          <div class="toggle-switch on disabled" id="private-toggle">
            <div class="toggle-slider">ON</div>
          </div>
        </div>
        -->
        
        <div class="cooperative-section">
          <div class="toggle-info">
            <span class="toggle-name">Make Cooperative</span>
            <span class="toggle-description">Players plant and harvest anywhere</span>
          </div>
          <div class="toggle-switch off" id="cooperative-toggle">
            <div class="toggle-slider">OFF</div>
          </div>
        </div>
        
        <div class="button-container">
          <button class="create-btn" id="create-instance-btn">CREATE PRIVATE GARDEN</button>
        </div>
      </section>
    </div>
`;

let game;
let player;
let inputManager;
let buttonClickAudio;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
    player = _game.player;
    inputManager = _game.inputManager;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    if (!game.multiplayerState || !globalThis.activateNewLoginFlow) {
        return;
    }
    loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
}

//#region Events
function setEventListeners() {
}

function removeEventListeners() {
}
//#endregion

//#region UI
function showCreatePrivateInstanceModal(fromNewInstanceModal = false) {
    const element = document.createElement("div");
    element.id = "ui-create-private-instance";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = createPrivateInstanceModalHtml;

    const style = document.createElement("style");
    style.id = "create-private-instance-modal-style";
    style.textContent = createPrivateInstanceModalStyle;
    document.head.appendChild(style);

    const modal = element.querySelector("#create-private-instance-modal");
    const nameInput = modal.querySelector("#instance-name-input");
    const clearBtn = modal.querySelector("#clear-name-btn");
    const createBtn = modal.querySelector("#create-instance-btn");
    const closeBtn = modal.querySelector(".close-btn");
    const privateToggle = modal.querySelector("#private-toggle");
    const cooperativeToggle = modal.querySelector("#cooperative-toggle");
    const errorMessage = modal.querySelector("#error-message");

    // Check if user has auth token ->> disable create button if token is null
    const hasAuthToken = globalThis.hasAuthToken !== false;
    
    if (!hasAuthToken) {
        if (createBtn) {
            createBtn.disabled = true;
            createBtn.style.cursor = "not-allowed";
        }
        
        if (nameInput) {
            nameInput.disabled = true;
            nameInput.style.opacity = "0.5";
            nameInput.style.cursor = "not-allowed";
        }
        
        if (cooperativeToggle) {
            cooperativeToggle.style.opacity = "0.5";
            cooperativeToggle.style.cursor = "not-allowed";
            cooperativeToggle.style.pointerEvents = "none";
        }
    }

    function clearErrorMessage() {
        if (errorMessage) {
            errorMessage.style.display = 'none';
            errorMessage.textContent = '';
        }
    }

    // Set default placeholder
    const defaultName = generateRandomInstanceName();
    nameInput.placeholder = defaultName;

    // input validation (>5 & <=50 characters)
    function validateInstanceName() {
        const name = nameInput.value.trim() || nameInput.placeholder;
        const isValid = name.length >= 5 && name.length <= 50 && hasAuthToken;
        createBtn.disabled = !isValid;
        return isValid;
    }

    setTimeout(() => {
      inputManager.pause();
      globalThis.canInteract = false;
      globalThis.blockHotbarKeys = true;
      globalThis.blockItem = true;
      EventBus.instance.send("touchControls:disable");
    }, 500);


    nameInput.addEventListener("input", () => {
        clearErrorMessage();
        validateInstanceName();
    });
    nameInput.addEventListener("paste", () => {
        setTimeout(() => {
            clearErrorMessage();
            validateInstanceName();
        }, 10);
    });
    validateInstanceName();

    closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        hideCreatePrivateInstanceModal();
        // if opened from NewInstanceModal
        if (fromNewInstanceModal) {
            // if (globalThis.resetNewInstanceModalToggle) {
            //     globalThis.resetNewInstanceModalToggle();
            // }
        } else {
            // Show InstancesModal if opened from InstancesModal
            if (globalThis.showInstancesModal) {
                globalThis.showInstancesModal();
            }
        }

    });

    clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        nameInput.value = "";
        nameInput.focus();
    });

    createBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (createBtn.disabled) {
            return;
        }
        
      // Double-check auth token firsttt!
        if (!hasAuthToken) {
            if (errorMessage) {
                errorMessage.textContent = "Authentication required to create private gardens.";
                errorMessage.style.display = 'block';
            }
            return;
        }
        
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        
        // Clear any existing
        clearErrorMessage();
        
        const instanceName = nameInput.value.trim() || nameInput.placeholder;
        if (!instanceName) {
            console.log(">>>[CreatePrivateInstanceModal] No instance name provided");
            return;
        }
        
        if (!validateInstanceName()) {
            console.log(">>>[CreatePrivateInstanceModal] Instance name validation failed");
            return;
        }
        
        // Get cooperative state firstttt
        const shouldEnableCooperative = cooperativeToggle.classList.contains("on");
        createPrivateInstance(instanceName, fromNewInstanceModal, shouldEnableCooperative);
    });

    // Private toggle is disabled for now - always private
    // privateToggle.addEventListener("click", (e) => {
    //     e.preventDefault();
    //     e.stopPropagation();
    // });

    if (hasAuthToken) {
        cooperativeToggle.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (!globalThis.getMute()) {
                buttonClickAudio?.stop();
                buttonClickAudio?.play();
            }
            
            const slider = cooperativeToggle.querySelector('.toggle-slider');
            const isCurrentlyOn = cooperativeToggle.classList.contains("on");
            
            if (isCurrentlyOn) {
                // Turn off
                cooperativeToggle.classList.remove("on");
                cooperativeToggle.classList.add("off");
                slider.textContent = "OFF";
            } else {
                // Turn on
                cooperativeToggle.classList.remove("off");
                cooperativeToggle.classList.add("on");
                slider.textContent = "ON";
            }
        });
    }

    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });
    EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
}

function detachUI() {
    const styleTag = document.querySelector("#create-private-instance-modal-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

async function loadAudio() {
    const buttonClick = await globalThis.loadSound("SFX_BUTTON_CLICK_SETTINGS", "UI_2_3", "sfx", false);
    buttonClickAudio = buttonClick;
}

// LOGIC HEREEE

function generateRandomInstanceName() {
    let playerName = "PLAYER";
    
    // Check userModel first (when already logged in and in-game)
    if (globalThis.userModel?.name) {
        playerName = globalThis.userModel.name;
    } else if (game?.getUserData?.()?.name) {
        // Alternative way to get user data from game object
        playerName = game.getUserData().name;
    } else if (globalThis.currentUserData?.name) {
        // For splash screen flow
        playerName = globalThis.currentUserData.name;
    } else if (globalThis.pendingUserData?.name) {
        // For pending login flow
        playerName = globalThis.pendingUserData.name;
    } else if (globalThis.pendingUserData?.userData?.name) {
        // Alternative pending user data structure
        playerName = globalThis.pendingUserData.userData.name;
    }
    
    // Clean up the name remove @ symbol if present
    if (playerName && playerName.includes("@")) {
        playerName = playerName.split("@")[0];
    }
    
    const randomNumber = Math.floor(Math.random() * 90000) + 10000; // 5 digit random number
    return `${playerName.toUpperCase()}${randomNumber}`;
}


function hideCreatePrivateInstanceModal() {
    const element = document.getElementById("ui-create-private-instance");
    const style = document.getElementById("create-private-instance-modal-style");
    
    if (element) {
        element.remove();
    }
    if (style) {
        style.remove();
    }
    inputManager.resume();
    globalThis.canInteract = true;
    globalThis.blockHotbarKeys = false;
    globalThis.blockItem = false;
    EventBus.instance.send("touchControls:enable");
    
    EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 2 });
}

async function createPrivateInstance(instanceName, fromNewInstanceModal = false, enableCooperative = false) {
    
    try {
        hideCreatePrivateInstanceModal();
        globalThis.suppressSystemModal = true;
        
        // Show loader if enabling cooperative mode
        if (enableCooperative && globalThis.showAccountSwitchLoader) {
            globalThis.showAccountSwitchLoader();
        }
        
        const roomInfo = await game.multiplayerState.createPrivateRoom(instanceName);
        console.log('>>>[CreatePrivateInstanceModal] Room created:', roomInfo);
        
        // Use account switch manager
        if (globalThis.switchToInstance) {
            await globalThis.switchToInstance(roomInfo.inviteCode);
        } else {
            // Fallback to old flow
            if (globalThis.joinPrivateInstanceWithCode) {
                globalThis.joinPrivateInstanceWithCode(roomInfo.inviteCode);
            }
        }
        
        // Enable cooperative mode if requested
        if (enableCooperative) {
            try {
                await new Promise(resolve => setTimeout(resolve, 500)); // Small delay to ensure instance is fully loaded
                const result = await setCooperativeMode(true);
                
                if (result.success) {
                    // Reload field system for coop mode
                    await reloadFieldSystemForCooperativeMode();
                    
                    if (globalThis.hideAccountSwitchLoader) {
                        globalThis.hideAccountSwitchLoader();
                    }
                    
                    // EventBus.instance.send("show-announcement-notif", {
                    //     id: "cooperative-enabled",
                    //     notif: "Cooperative mode enabled! All players can now garden together.",
                    //     type: "success",
                    //     isStackable: false
                    // });
                } else {
                    if (globalThis.hideAccountSwitchLoader) {
                        globalThis.hideAccountSwitchLoader();
                    }
                    
                    EventBus.instance.send("show-announcement-notif", {
                        id: "cooperative-error",
                        notif: "Failed to enable cooperative mode.",
                        type: "error",
                        isStackable: false
                    });
                }
            } catch (coopError) {
                console.error('>>>[CreatePrivateInstanceModal] Error enabling cooperative mode:', coopError);
                if (globalThis.hideAccountSwitchLoader) {
                    globalThis.hideAccountSwitchLoader();
                }
                
                EventBus.instance.send("show-announcement-notif", {
                    id: "cooperative-error",
                    notif: "Error enabling cooperative mode. Please try again from settings.",
                    type: "error",
                    isStackable: false
                });
            }
        } else {
            if (globalThis.hideAccountSwitchLoader) {
                globalThis.hideAccountSwitchLoader();
            }
        }
        
        globalThis.suppressSystemModal = false;
    } catch (error) {
        if (globalThis.hideAccountSwitchLoader) {
            globalThis.hideAccountSwitchLoader();
        }
        showCreatePrivateInstanceModal(fromNewInstanceModal);
        console.error('>>>[CreatePrivateInstanceModal] Failed creating private instance:', error);
        globalThis.suppressSystemModal = false;
        
        // Show error message
        const errorMessage = document.getElementById('error-message');
        if (errorMessage) {
            errorMessage.textContent = 'Failed creating private instance.';
            errorMessage.style.display = 'block';
        }
    }
}

// Set cooperative mode (similar to SettingsModal)
async function setCooperativeMode(enabled) {
    const inviteCode = await game.multiplayerState.getInviteCode();
    return new Promise((resolve) => {
        game.player.userData.sendWsMessage("api:instance:setCooperativeMode", {
            inviteCode: inviteCode,
            enabled: enabled
        }, (response) => {
            resolve(response);
        });
    });
}

// Reload field system for cooperative mode
async function reloadFieldSystemForCooperativeMode() {
    try {
        console.log('>>>[CreatePrivateInstanceModal] Reloading field system for cooperative mode...');
        EventBus.instance.send("account:switch:cleanup:plants");
        EventBus.instance.send("account:switch:cleanup:pets");
        EventBus.instance.send("account:switch:cleanup:eggs");
        EventBus.instance.send("account:switch:cleanup:field");
        await new Promise(resolve => setTimeout(resolve, 300));

        EventBus.instance.send('field:reassign-after-reconnect');
        await new Promise(resolve => setTimeout(resolve, 200));
        
        EventBus.instance.send("account:switch:reload-objects");
        await new Promise(resolve => setTimeout(resolve, 300));
        
        console.log('>>>[CreatePrivateInstanceModal] Field system reloaded for cooperative mode');
    } catch (error) {
        console.error('>>>[CreatePrivateInstanceModal] Error reloading field system:', error);
        throw error;
    }
}

// Ppdate loader text -- future use
function updateLoaderText(text) {
    if (globalThis.updateAccountSwitchLoaderText) {
        globalThis.updateAccountSwitchLoaderText(text);
    }
}

globalThis.showCreatePrivateInstanceModal = showCreatePrivateInstanceModal;
