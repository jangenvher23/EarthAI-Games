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
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1443_16668" result="shape"/>
</filter>
</defs>
</svg>
`;

const toggleSwitchSVG = `
<svg width="200" height="56" viewBox="0 0 200 56" fill="none" xmlns="http://www.w3.org/2000/svg">
<g opacity="0.8">
<mask id="path-1-inside-1_1443_16729" fill="white">
<path d="M0 20C0 8.95431 8.95431 0 20 0H180C191.046 0 200 8.95431 200 20V36C200 47.0457 191.046 56 180 56H20C8.95431 56 0 47.0457 0 36V20Z"/>
</mask>
<path d="M0 20C0 8.95431 8.95431 0 20 0H180C191.046 0 200 8.95431 200 20V36C200 47.0457 191.046 56 180 56H20C8.95431 56 0 47.0457 0 36V20Z" fill="#14100E"/>
<path d="M20 0V2H180V0V-2H20V0ZM200 20H198V36H200H202V20H200ZM180 56V54H20V56V58H180V56ZM0 36H2V20H0H-2V36H0ZM20 56V54C10.0589 54 2 45.9411 2 36H0H-2C-2 48.1503 7.84974 58 20 58V56ZM200 36H198C198 45.9411 189.941 54 180 54V56V58C192.15 58 202 48.1503 202 36H200ZM180 0V2C189.941 2 198 10.0589 198 20H200H202C202 7.84974 192.15 -2 180 -2V0ZM20 0V-2C7.84974 -2 -2 7.84974 -2 20H0H2C2 10.0589 10.0589 2 20 2V0Z" fill="#14100E" mask="url(#path-1-inside-1_1443_16729)"/>
</g>
</svg>`;

const clearInputSVG = `
<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M35.1998 9.8501C36.0045 9.85013 36.7342 10.1207 37.3066 10.6931C37.8791 11.2656 38.1496 11.9956 38.1497 12.8003C38.1496 13.605 37.8791 14.335 37.3066 14.9075L28.214 24.0001L37.3066 33.0928C37.8792 33.6653 38.1497 34.3955 38.1497 35.2003C38.1496 36.0051 37.8791 36.7346 37.3066 37.3071C36.7341 37.8796 36.0046 38.1501 35.1998 38.1501C34.395 38.1501 33.6648 37.8797 33.0923 37.3071L23.9996 28.2145L14.907 37.3071C14.3345 37.8796 13.6225 38.1501 12.7998 38.1501C11.9951 38.1501 11.2651 37.8796 10.6926 37.3071C10.1202 36.7346 9.84963 36.005 9.84961 35.2003C9.84961 34.3955 10.1201 33.6653 10.6926 33.0928L19.7853 24.0001L10.6926 14.9075C10.1202 14.335 9.84965 13.605 9.84961 12.8003C9.84964 11.9956 10.1201 11.2656 10.6926 10.6931C11.2651 10.1206 11.9951 9.85012 12.7998 9.8501C13.6225 9.85014 14.3345 10.1207 14.907 10.6931L23.9996 19.7858L33.0923 10.6931C33.6648 10.1206 34.395 9.8501 35.1998 9.8501Z" fill="#F7F0E7"/>
</svg>
`;

const newInstanceModalStyle = `
    #ui-new-instance {
      display: flex;
      position: fixed;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      height: 604px;
      z-index: 10001;

      .divider {
        width: 100%;
        background: #5c524e;
      }
    }
    
    .new-instance-modal {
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
        row-gap: 20px;
      }

      .scrollable-content {
        flex: 1;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        row-gap: 7px;
        padding: 0 0 20px 0;
        box-sizing: border-box;
      }
        
      .separator-line {
        width: 100%;
        height: 0.5px;
        background: #ADA9A7;
        margin-bottom: 20px;
      }
      
      .code-label {
          font-size: 32px;
          font-weight: 700;
          color: white;
          -webkit-text-stroke: 2px #342013;
          paint-order: stroke fill;
          font-family: var(--default-font-family);
          margin-bottom: 12px;
          display: block;
          width: 100%;
      }
      
      .code-input {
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
        outline: none;
        position: relative;
        font-style: normal;
        letter-spacing: 3px;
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
      
      .code-input:focus {
        border-color: #42A959;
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
        
      .settings-option {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        border-radius: 20px;
        padding: 12px 0;
        box-sizing: border-box;
      }
        
      .toggle-option {
        flex-direction: row;
        height: 124px;
        justify-content: flex-start;
        column-gap: 12px;
      }
        
      .toggle-info {
        display: flex;
        flex-direction: column;
        line-height: 100%;
        row-gap: 4px;
        height: 100%;
        flex-grow: 1;
        
        .toggle-name {
          font-weight: 700;
          font-size: 32px;
          font-family: var(--default-font-family);
          -webkit-text-stroke: 5px #342013;
          paint-order: stroke fill;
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
        transform: translateX(96px);
      }
      
      .toggle-switch.disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      .button-container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
        align-items: center;
      }

        .join-via-code-btn {
        background: linear-gradient(0deg, #FFC222 0%, #FFDA7A 60%, #FFE7A7 90%);
        border: 4px solid #CC9B1B;
        box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #997414;
        border-bottom: none;
        box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #997414;
        -webkit-text-stroke: 5px #FFC222;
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
      }
      
      .create-private-btn {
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
      }
      
      .join-public-btn {
        background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
        border: 4px solid #239ACB;
        border-bottom: none;
        box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
        -webkit-text-stroke: 5px #1A7498;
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
      }
    }
`;

const newInstanceModalHtml = `
    <div id="new-instance-modal" class="new-instance-modal">
      <section class="header">
        <span class="text">Go to a Garden</span>
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
        <div class="separator-line"></div>
        
        <span class="code-label">HAVE A CODE?</span>
        <div class="input-container">
          <input type="text" class="code-input" id="new-instance-code-input" placeholder="Enter code here...">
          <button class="clear-btn" id="new-instance-clear-code-btn">
            ${clearInputSVG}
          </button>
        </div>
        <div class="error-message" id="new-instance-error-message"></div>
        
        <section class="settings-option toggle-option">
          <div class="toggle-info">
            <span class="toggle-name">Create Private Garden</span>
            <span class="toggle-description">Only players with invite code can join</span>
          </div>
          <div id="private-toggle-btn" class="toggle-switch off btn">
            <div class="toggle-slider">OFF</div>
          </div>
        </section>

        <div class="button-container">
          <button class="create-private-btn" id="create-private-garden-btn" style="display: none;">CREATE PRIVATE GARDEN</button>
          <button class="join-via-code-btn" id="join-via-code-btn" style="display: none;">JOIN GARDEN VIA CODE</button>
          <button class="join-public-btn" id="join-public-instance-btn">JOIN PUBLIC GARDEN</button>
        </div>
      </section>
    </div>
`;

let game;
let player;
let inputManager;
let buttonClickAudio;
let isEnabled = false;
let validationDisconnectToken = null;
let restoreDisconnectToken = null;

function cleanupDisconnectListeners() {
    if (validationDisconnectToken && game.multiplayerState) {
        game.multiplayerState.removeOnClientDisconnectedListener(validationDisconnectToken);
        validationDisconnectToken = null;
    }
    if (restoreDisconnectToken && game.multiplayerState) {
        game.multiplayerState.removeOnClientDisconnectedListener(restoreDisconnectToken);
        restoreDisconnectToken = null;
    }
}

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
    player = _game.player;
    inputManager = _game.inputManager;
}

// Called when the behavior is added to the target
this.onAdded = function() {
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
function showNewInstanceModal() {
    const element = document.createElement("div");
    element.id = "ui-new-instance";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = newInstanceModalHtml;

    const style = document.createElement("style");
    style.id = "new-instance-modal-style";
    style.textContent = newInstanceModalStyle;
    document.head.appendChild(style);

    const modal = element.querySelector("#new-instance-modal");
    const privateToggle = modal.querySelector("#private-toggle-btn");
    const joinPublicBtn = modal.querySelector("#join-public-instance-btn");
    const joinViaCodeBtn = modal.querySelector("#join-via-code-btn");
    const createPrivateBtn = modal.querySelector("#create-private-garden-btn");
    const closeBtn = modal.querySelector(".close-btn");
    const codeInput = modal.querySelector("#new-instance-code-input");
    const clearBtn = modal.querySelector("#new-instance-clear-code-btn");
    const errorMessage = modal.querySelector("#new-instance-error-message");

    // Hide any existing error
    if (errorMessage) {
        errorMessage.style.display = "none";
    }

    // Initialize toggle state to OFF
    isEnabled = false;
    setPrivateToggleState(false);
    
    // Initialize button visibility based on code input
    updateButtonVisibility();

    // Hide error message if typing starts and update button visibility
    codeInput.addEventListener("input", () => {
        if (errorMessage) {
            errorMessage.style.display = "none";
        }
        updateButtonVisibility();
    });
    setTimeout(() => {
        inputManager.pause();
        globalThis.canInteract = false;
        globalThis.blockHotbarKeys = true;
        globalThis.blockItem = true;
        EventBus.instance.send("touchControls:disable");
    }, 500);

    
    function updateButtonVisibility() {
        // If toggle is ON, hide all join buttons
        if (isEnabled) {
            joinPublicBtn.style.display = "none";
            joinViaCodeBtn.style.display = "none";
            return;
        }
        
        const hasCode = codeInput.value.trim().length > 0;
        
        if (hasCode) {
            // Show join v code btn
            joinPublicBtn.style.display = "none";
            joinViaCodeBtn.style.display = "flex";
        } else {
            // Show join v public btn
            joinPublicBtn.style.display = "flex";
            joinViaCodeBtn.style.display = "none";
        }
    }

    clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        codeInput.value = "";
        codeInput.focus();
        if (errorMessage) {
            errorMessage.style.display = "none";
        }
        updateButtonVisibility();
    });

    privateToggle.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        togglePrivate();
    });
    
    createPrivateBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        hideNewInstanceModal();
        if (globalThis.showCreatePrivateInstanceModal) {
            globalThis.showCreatePrivateInstanceModal(true);
        }
    });
    
    joinViaCodeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        const inviteCode = codeInput.value.trim();
        if (!inviteCode) {
            return;
        }
        handleJoinViaCode(inviteCode);
    });

    joinPublicBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        handleJoinPublicInstance();
    });

    closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        hideNewInstanceModal();
        //globalThis.showJoinNewInstanceModal();
    });

    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });
    
    EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
}

function togglePrivate() {
  const wasEnabled = isEnabled;
  isEnabled = !isEnabled;
  setPrivateToggleState(isEnabled);
}

function setPrivateToggleState(enabled) {
  const toggleSwitch = document.querySelector("#private-toggle-btn");
  if (!toggleSwitch) return;
  
  const slider = toggleSwitch.querySelector('.toggle-slider');
  const codeInput = document.querySelector("#new-instance-code-input");
  const clearBtn = document.querySelector("#new-instance-clear-code-btn");
  const joinPublicBtn = document.querySelector("#join-public-instance-btn");
  const joinViaCodeBtn = document.querySelector("#join-via-code-btn");
  const createPrivateBtn = document.querySelector("#create-private-garden-btn");
  
  if (enabled) {
      toggleSwitch.classList.remove("off");
      toggleSwitch.classList.add("on");
      slider.textContent = "ON";
      
      // Disable code input and clear btnn
      if (codeInput) {
          codeInput.disabled = true;
          codeInput.style.opacity = "0.5";
          codeInput.style.cursor = "not-allowed";
      }
      if (clearBtn) {
          clearBtn.disabled = true;
          clearBtn.style.opacity = "0.5";
          clearBtn.style.cursor = "not-allowed";
      }
      
      // Hide join btns
      if (joinPublicBtn) {
          joinPublicBtn.style.display = "none";
      }
      if (joinViaCodeBtn) {
          joinViaCodeBtn.style.display = "none";
      }
      
      // Show CREATE PRIVATE GARDEN btn
      if (createPrivateBtn) {
          createPrivateBtn.style.display = "flex";
      }
  } else {
      toggleSwitch.classList.remove("on");
      toggleSwitch.classList.add("off");
      slider.textContent = "OFF";
      
      // Enable code input and clear button
      if (codeInput) {
          codeInput.disabled = false;
          codeInput.style.opacity = "1";
          codeInput.style.cursor = "text";
      }
      if (clearBtn) {
          clearBtn.disabled = false;
          clearBtn.style.opacity = "0.7";
          clearBtn.style.cursor = "pointer";
      }
      
      // Hide CREATE PRIVATE GARDEN button
      if (createPrivateBtn) {
          createPrivateBtn.style.display = "none";
      }
      
      // Update join button visibility based on code input
      if (codeInput) {
          const hasCode = codeInput.value.trim().length > 0;
          if (hasCode) {
              if (joinPublicBtn) joinPublicBtn.style.display = "none";
              if (joinViaCodeBtn) joinViaCodeBtn.style.display = "flex";
          } else {
              if (joinPublicBtn) joinPublicBtn.style.display = "flex";
              if (joinViaCodeBtn) joinViaCodeBtn.style.display = "none";
          }
      }
  }
}

async function handleJoinViaCode(inviteCode) {
    try {
        let roomInfo;
        let isRoomValid = false;
        
        const currentInviteCode = await game.multiplayerState.getInviteCode();
        if(inviteCode === currentInviteCode) {
            showNewInstanceError('Invite code is the same as the current room code');
            return;
        }

        try {
            roomInfo = await game.multiplayerState.getRoomInfo(inviteCode);
            console.log('>>>[NewInstanceModal] Garden exist! Invite code result:', roomInfo);
            isRoomValid = true;
        } catch (apiError) {
            showNewInstanceError('Code invalid. Garden does not exist');
            isRoomValid = false;
            return;
        }

        console.log('>>>[NewInstanceModal] Invite code is valid, proceeding with join...');
        
        try {
            const isUserLoggedIn = globalThis.isLoggedIn || globalThis.userModel || globalThis.loginUserData;
            
            if (isUserLoggedIn && globalThis.switchToInstance) {
                hideNewInstanceModal();
                EventBus.instance.send("toggle-settings", { toggle: false });
                if (globalThis.hideInstancesModal) {
                    globalThis.hideInstancesModal();
                }
                await globalThis.switchToInstance(inviteCode);
                return;
            }
            
            // Check if already in-game
            let wasInGame = false;
            try {
                if (game.multiplayerState) {
                    const currentInviteCode = await game.multiplayerState.getInviteCode();
                    wasInGame = currentInviteCode !== null && currentInviteCode !== undefined;
                }
            } catch (error) {
                console.log('[NewInstanceModal] Error checking invite code:', error);
            }
            
            globalThis.suppressSystemModal = true;
            
            // Check if already in-game
            let wasConnected = false;
            try {
                if (game.multiplayerState) {
                    const currentInviteCode = await game.multiplayerState.getInviteCode();
                    wasConnected = currentInviteCode !== null && currentInviteCode !== undefined;
                }
            } catch (error) {
                console.log('>>>[NewInstanceModal] Error checking invite code:', error);
            }
            
            validationDisconnectToken = await game.multiplayerState.addOnClientDisconnectedListener(async (consented) => {
                if (consented) {
                    cleanupDisconnectListeners();
                    
                    try {
                        hideNewInstanceModal();
                        EventBus.instance.send("toggle-settings", { toggle: false });
                        // Show splash screen with loading
                        if (globalThis.showSplashScreen) {
                            globalThis.showSplashScreen();
                        }
                        
                        await game.multiplayerState.reconnect(inviteCode, false);
                        globalThis.suppressSystemModal = false;
                        
                        refreshDisplay();
                    } catch (error) {
                        console.error('[NewInstanceModal] Failed to join private instance:', error);
                        globalThis.suppressSystemModal = false;
                        refreshDisplay();
                    }
                } else {
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                }
            });
            
            if (wasConnected) {
                await game.multiplayerState.disconnect();
            } else {
                // Not connected, skip disconnect and reconnect directly
                cleanupDisconnectListeners();
                try {
                    hideNewInstanceModal();
                    EventBus.instance.send("toggle-settings", { toggle: false });
                    if (globalThis.showSplashScreen) {
                        globalThis.showSplashScreen();
                    }
                    await game.multiplayerState.reconnect(inviteCode, false);
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                } catch (error) {
                    console.error('[NewInstanceModal] Failed to join private instance:', error);
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                }
            }
        } catch (error) {
            console.error('>>>[NewInstanceModal] Failed to join private instance:', error);
            globalThis.suppressSystemModal = false;
            refreshDisplay();
        }
            
    } catch (error) {
        showNewInstanceError('Failed to find room.');
        refreshDisplay();
    }
}

async function handleJoinPublicInstance() {
    try {
        hideNewInstanceModal();
        
        // Use account switch manager 
        if (globalThis.switchToInstance) {
            await globalThis.switchToInstance(null);//---public!
        } else {
            // Fallback to old flow
            console.error('>>>[NewInstanceModal] switchToInstance not available, using fallback');
            globalThis.suppressSystemModal = true;
            
            // Check if already in-game
            let wasConnected = false;
            try {
                if (game.multiplayerState) {
                    const currentInviteCode = await game.multiplayerState.getInviteCode();
                    wasConnected = currentInviteCode !== null && currentInviteCode !== undefined;
                }
            } catch (error) {
                console.log('[NewInstanceModal] Error checking invite code:', error);
                wasConnected = false;
            }
            
            const disconnectToken = await game.multiplayerState.addOnClientDisconnectedListener(async (consented) => {      
                if (consented) {
                    await game.multiplayerState.removeOnClientDisconnectedListener(disconnectToken);
                    try {
                        if (globalThis.showSplashScreen) {
                            globalThis.showSplashScreen();
                        }
                        await game.multiplayerState.reconnect(undefined, false);
                        globalThis.suppressSystemModal = false;
                        refreshDisplay();
                    } catch (error) {
                        console.error('>>>[NewInstanceModal] Error joining to public instance:', error);
                        showNewInstanceModal();
                        globalThis.suppressSystemModal = false;
                        refreshDisplay();
                    }
                } else {
                    console.error('>>>[NewInstanceModal] Disconnect was not consented');
                    showNewInstanceModal();
                    globalThis.suppressSystemModal = false;
                }
            });
            
            if (wasConnected) {
                game.multiplayerState.disconnect();
            } else {
                // Not ingame, skip disconnect and reconnect directly
                await game.multiplayerState.removeOnClientDisconnectedListener(disconnectToken);
                try {
                    if (globalThis.showSplashScreen) {
                        globalThis.showSplashScreen();
                    }
                    await game.multiplayerState.reconnect(undefined, false);
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                } catch (error) {
                    console.error('>>>[NewInstanceModal] Error joining to public instance:', error);
                    showNewInstanceModal();
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                }
            }
        }
    } catch (error) {
        console.error('>>>[NewInstanceModal] Failed to join instance:', error);
        showNewInstanceModal();
        refreshDisplay();
    }
}

function refreshDisplay() {
  inputManager.resume();
    setTimeout(() => {
        if (globalThis.hideSplashScreen) {
            globalThis.hideSplashScreen();
        }
    }, 1500);
}

function hideNewInstanceModal() {
    const element = document.getElementById("ui-new-instance");
    const style = document.getElementById("new-instance-modal-style");
    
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

function detachUI() {
    const styleTag = document.querySelector("#new-instance-modal-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

async function loadAudio() {
    const buttonClick = await globalThis.loadSound("SFX_BUTTON_CLICK_SETTINGS", "UI_2_3", "sfx", false);
    buttonClickAudio = buttonClick;
}

function resetPrivateToggle() {
  isEnabled = false;
  setPrivateToggleState(false);
  showNewInstanceModal();
}

function showNewInstanceError(message) {
    const existingModal = document.getElementById("ui-new-instance");
    if (!existingModal) {
        showNewInstanceModal();
    }
    
    const errorElement = document.getElementById("new-instance-error-message");
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = "block";

        const modalElement = document.getElementById("ui-new-instance");
        if (modalElement) {
            const baseHeight = 640;
            modalElement.style.height = (baseHeight + 50) + "px";
        }
    }
    
    const codeInput = document.getElementById("new-instance-code-input");
    if (codeInput) {
        codeInput.value = "";
    }
}

function hideNewInstanceError() {
    const errorElement = document.getElementById("new-instance-error-message");
    if (errorElement) {
        errorElement.style.display = "none";
        errorElement.textContent = "";
        
        const modalElement = document.getElementById("ui-new-instance");
        if (modalElement) {
            modalElement.style.height = "640px";
        }
    }
}

globalThis.showNewInstanceModal = showNewInstanceModal;
globalThis.resetNewInstanceModalToggle = resetPrivateToggle;
globalThis.showNewInstanceError = showNewInstanceError;
globalThis.hideNewInstanceError = hideNewInstanceError;

