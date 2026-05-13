const instancesPanelSVG = `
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

const removeIconSVG = `
<svg width="45" height="50" viewBox="0 0 45 50" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M34.4167 4.91667V7.375H29.5V4.91667H14.75V7.375H9.83333V4.91667C9.83333 3.61269 10.3513 2.36211 11.2734 1.44006C12.1954 0.518004 13.446 0 14.75 0H29.5C30.804 0 32.0545 0.518004 32.9766 1.44006C33.8987 2.36211 34.4167 3.61269 34.4167 4.91667Z" fill="#A2453A"/>
<path d="M34.4165 45.6668V49.1668H9.8335V45.6668H34.4165ZM44.2471 12.4134C44.217 13.0211 43.962 13.5978 43.5298 14.0301L43.4414 14.1141C42.9905 14.5223 42.4027 14.7498 41.7915 14.7498H39.3335V44.2498L39.3271 44.494C39.2668 45.7091 38.7575 46.862 37.8931 47.7264C37.0287 48.5908 35.8758 49.1001 34.6606 49.1605L34.4165 49.1668V45.6668C34.7922 45.6668 35.1528 45.5174 35.4185 45.2518C35.6841 44.9861 35.8335 44.6255 35.8335 44.2498V13.3333H8.4165V44.2498C8.4165 44.6255 8.56587 44.9861 8.83154 45.2518C9.09722 45.5174 9.45778 45.6668 9.8335 45.6668V49.1668L9.58936 49.1605C8.4552 49.1042 7.37495 48.657 6.5332 47.8948L6.35693 47.7264C5.43488 46.8043 4.9165 45.5538 4.9165 44.2498V14.7498H2.4585L2.33643 14.7469C1.7694 14.7188 1.22946 14.4951 0.808594 14.1141L0.720215 14.0301C0.259226 13.5691 4.31214e-05 12.9437 0 12.2918C0 11.6398 0.259188 11.0146 0.720215 10.5535C1.15243 10.1213 1.72882 9.86639 2.33643 9.83624L2.4585 9.83331H41.7915C42.4435 9.83331 43.0688 10.0925 43.5298 10.5535C43.9908 11.0146 44.25 11.6398 44.25 12.2918L44.2471 12.4134Z" fill="#A2453A"/>
<path d="M14.7717 21.998C14.7717 20.6583 15.8577 19.5723 17.1974 19.5723C18.5371 19.5723 19.6231 20.6583 19.6231 21.998V36.968C19.6231 38.3077 18.5371 39.3937 17.1974 39.3937C15.8577 39.3937 14.7717 38.3077 14.7717 36.968V21.998Z" fill="#A2453A"/>
<path d="M24.6269 21.998C24.6269 20.6583 25.7129 19.5723 27.0526 19.5723C28.3923 19.5723 29.4783 20.6583 29.4783 21.998V36.968C29.4783 38.3077 28.3923 39.3937 27.0526 39.3937C25.7129 39.3937 24.6269 38.3077 24.6269 36.968V21.998Z" fill="#A2453A"/>
</svg>

`;

const clearInputSVG = `
<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M35.1998 9.8501C36.0045 9.85013 36.7342 10.1207 37.3066 10.6931C37.8791 11.2656 38.1496 11.9956 38.1497 12.8003C38.1496 13.605 37.8791 14.335 37.3066 14.9075L28.214 24.0001L37.3066 33.0928C37.8792 33.6653 38.1497 34.3955 38.1497 35.2003C38.1496 36.0051 37.8791 36.7346 37.3066 37.3071C36.7341 37.8796 36.0046 38.1501 35.1998 38.1501C34.395 38.1501 33.6648 37.8797 33.0923 37.3071L23.9996 28.2145L14.907 37.3071C14.3345 37.8796 13.6225 38.1501 12.7998 38.1501C11.9951 38.1501 11.2651 37.8796 10.6926 37.3071C10.1202 36.7346 9.84963 36.005 9.84961 35.2003C9.84961 34.3955 10.1201 33.6653 10.6926 33.0928L19.7853 24.0001L10.6926 14.9075C10.1202 14.335 9.84965 13.605 9.84961 12.8003C9.84964 11.9956 10.1201 11.2656 10.6926 10.6931C11.2651 10.1206 11.9951 9.85012 12.7998 9.8501C13.6225 9.85014 14.3345 10.1207 14.907 10.6931L23.9996 19.7858L33.0923 10.6931C33.6648 10.1206 34.395 9.8501 35.1998 9.8501Z" fill="#F7F0E7"/>
</svg>

`;

    const instancesModalStyle = `
    #ui-instances {
      display: flex;
      position: fixed;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      height: 695px;
      z-index: 10000;
      touch-action: none;

      .divider {
        margin-top: 15px;
        margin-bottom: 5px;
        width: 100%;
        background: #5c524e;
      }
    }
    
    .instances {
      display: flex;
      flex-direction: column;
      height: auto;
      min-height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      background-color: #291F1B;
      border-radius: 20px;
      border: 2px solid #342013;
      box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.5);
      overflow: hidden;
      position: relative;
      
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
      }
      
      .body {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: auto;
        flex: 1;
        padding: 16px 42px 42px 42px;
        box-sizing: border-box;
        color: var(--brown-100);
        font-weight: 700;
        line-height: 100%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        position: relative;
        overflow: visible;
      }
      
      .scrollable-content {
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        row-gap: 7px;
        padding: 0 0 20px 0;
        box-sizing: border-box;
        max-height: 400px;
        position: relative;
        z-index: 1;
        margin-bottom: 360px;
        touch-action: pan-y;
        overscroll-behavior: contain;
      }
        
        
        .instance-option {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          border-radius: 20px;
          padding: 12px 0;
          box-sizing: border-box;
          height: 124px;
        }
        
        .instance-info {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
          gap: 15px;
          flex: 1;
          min-width: 0;
        }

        .instance-name-container {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
        }

        .instance-actions {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 15px;
          flex-shrink: 0;
        }

        .instance-thumbnail {
          width: 128px;
          height: 72px;
          background: #857D7A;
          border-radius: 16px;
          border: 2px solid #5C524E;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: white;
          -webkit-text-stroke: 2px #5C524E;
          overflow: hidden;
        }

        .instance-thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 14px;
        }

        .instance-name {
          font-size: 32px;
          font-weight: bold;
          font-family: var(--default-font-family);
          color: white;
          -webkit-text-stroke: 3px #342013;
          font-weight: 700;
          font-style: bold;
          text-align: left;
        }

        .private-instance-name {
          max-width: 360px; /* 250px if with indicator -private */
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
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

        .public-indicator {
          background: linear-gradient(0deg, #FFC222 0%, #FFDA7A 60%, #FFE7A7 90%);
          border: 2px solid #997414;
          box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #FFC222 inset;
          -webkit-text-stroke: 5px #664E0E;
          border-radius: 40px;
          width: 110px;
          height: 40px;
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


        .delete-icon {
          width: 45px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          margin-left: 0px;
          margin-right: 10px;
        }

        .delete-icon svg {
          width: 45px;
          height: 50px;
        }
        
        .bottom-buttons-container {
          position: absolute;
          bottom: 20px;
          left: 42px;
          right: 42px;
          display: flex;
          flex-direction: column;
          row-gap: 0px;
          background: #291F1B;
          border-radius: 0 0 20px 20px;
          padding: 10px 0 0 0;
          color: var(--brown-100);
          font-weight: 700;
          line-height: 100%;
          -webkit-text-stroke: 5px #342013;
          paint-order: stroke fill;
          font-size: 36px;
          z-index: 2;
        }
        
        
        .settings-button {
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 24px;
          font-family: var(--default-font-family);
          width: 100%;
          height: 96px;
          font-size: 36px;
          box-sizing: border-box;
        }
        
        .green-btn {
          background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
          border: 5px solid var(--Shops-Green-600, #358747);
          border-bottom: none;
          box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
          -webkit-text-stroke: 5px #286535;
        }
        
        .blue-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 5px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
          cursor: pointer;
        }
          
        .join-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 2px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
          height: 60px;
          width: 120px;
          font-weight: 700;
          font-weight: bold;
          border-radius: 20px;
          font-size: 36px;
          font-family: var(--default-font-family);
        }

          .create-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 2px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
          height: 60px;
          width: 185px;
          font-weight: 700;
          font-weight: bold;
          border-radius: 20px;
          font-size: 36px;
          font-family: var(--default-font-family);
          margin-right: 5px;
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
          flex: 1;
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
        }
        
        .code-input-container {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 10px;
          width: 100%;
        }
        
        .input-container {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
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
          display: none;
          align-items: center;
          justify-content: center;
          opacity: 0.7;
          transition: opacity 0.3s ease;
          z-index: 1;
        }
        
        .clear-btn.visible {
          display: flex;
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
        
        .join-code-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 4px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
          height: 64px;
          width: 140px;
          border-radius: 20px;
          font-family: var(--default-font-family);
          font-size: 36px;
          font-weight: 700;
          color: white;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          flex-shrink: 0;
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
        
        .instance-option.code-input-section {
          flex-direction: column;
          align-items: stretch;
          height: auto;
          padding: 20px 0;
        }

        }

      .btn {
        cursor: pointer;
      }
      
      .disabled-btn {
        opacity: 50%;
      }
    }
`;

const instancesModalHtml = `
    <div id="instances" class="instances">
      <section class="header">
        <span class="text">Select Garden</span>
      </section>
      
      <section class="body">

        <section class="instance-option code-input-section">
          <span class="code-label">Have a code?</span>
          <div class="code-input-container">
            <div class="input-container">
              <input type="text" class="code-input" id="join-code-input" placeholder="Enter code here...">
              <button class="clear-btn btn" id="clear-code-btn">
                ${clearInputSVG}
              </button>
            </div>
            <button class="join-code-btn btn" id="join-via-code-btn">JOIN</button>
          </div>
          <div class="error-message" id="join-error-message"></div>
           <hr class="divider">
        </section>

        <div class="scrollable-content" id="private-instances-container">
          <!-- Populate dynamically noow -->
        </div>

      </section>
      
      <div class="bottom-buttons-container">

        <section class="instance-option">
          <div class="instance-info">
            <div class="instance-thumbnail">
              <img id="new-private-thumbnail" src="" alt="New Private Garden" />
            </div>
            <div class="instance-name">NEW PRIVATE GARDEN</div>
          </div>
          <div class="instance-actions">
            <span id="new-private-btn" class="create-btn btn">CREATE</span>
          </div>
        </section>

        <hr class="divider">

        <!-- Public Instance Section -->
        <section class="instance-option">
          <div class="instance-info">
            <div class="instance-thumbnail">
              <img id="public-thumbnail" src="" alt="Public Garden" />
            </div>
            <div class="instance-name">Public Garden</div>
            <div class="instance-indicator public-indicator">Public</div>
          </div>
        </section>

        <section class="instance-option">
          <span id="join-public-btn" class="settings-button btn green-btn">JOIN PUBLIC GARDEN</span>
        </section>


      </div>
    </div>     
`;


let game;
let player;
let inputManager;
let isInstancesOpen = false;
let buttonClickAudio;
let openUiAudio;
let closeAudio;
let originalUserData = null;
let instancesModalVisible = false;
let snapshotFallbackImage;

const instancesUi = {
    main: undefined
}

this.init = function(_game) {
	game = _game;
	player = _game.player;
	inputManager = _game.inputManager;
  snapshotFallbackImage = this.attributes.snapshotFallbackImage;
}

// Called when the behavior is added to the target
this.onAdded = function() {
  if (!game.multiplayerState || !globalThis.activateNewLoginFlow) {
    return;
  }
    setEventListeners();
    loadAudio();
    
    // Check for pending login data periodically
    const checkInterval = setInterval(() => {
        if (checkForPendingLogin()) {
            clearInterval(checkInterval);
        }
    }, 100);
    
    this.checkInterval = checkInterval;
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
    
    if (this.checkInterval) {
        clearInterval(this.checkInterval);
    }
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("toggle-instances", onToggleInstancesEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-instances", onToggleInstancesEvent);
}

function onToggleInstancesEvent(event, data) {
    const { toggle } = data;
    
    if (toggle && (!game.multiplayerState || !globalThis.activateNewLoginFlow)) {
        return;
    }
    
    toggleInstances(toggle);
}
//#endregion

//#region UI
function toggleInstances(toggle) {
    const modalElement = document.getElementById("ui-instances");
    if (modalElement) {
        if (toggle) {
            modalElement.style.display = "flex";
            modalElement.style.visibility = "visible";
            modalElement.style.opacity = "1";
            instancesModalVisible = true;
        } else {
            modalElement.style.display = "none";
            modalElement.style.visibility = "hidden";
            modalElement.style.opacity = "0";
            instancesModalVisible = false;
            
            // Cleanup scroll prev
            if (modalElement._cleanupScrollPrevention) {
                modalElement._cleanupScrollPrevention();
                delete modalElement._cleanupScrollPrevention;
            }
            
            setTimeout(() => {
                if (modalElement && modalElement.parentNode) {
                    modalElement.remove();
                }
                const styleElement = document.getElementById("instances-modal-style");
                if (styleElement) {
                    styleElement.remove();
                }
            }, 100);
        }
    }
    if (instancesModalVisible !== toggle) {
        EventBus.instance.send("toggle-instances", { toggle });
    }
}

function detachUI() {
    const styleTag = document.querySelector("#instances-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

function stopAllAudio() {
    const sounds = [buttonClickAudio, openUiAudio, closeAudio];
    for (const sound of sounds) {
        if (sound && sound.audio) {
            try {
                sound.stop();
                sound.audio.pause();
                sound.audio.currentTime = 0;
            } catch (e) {}
        }
    }
}

async function loadAudio() {
  const [
        buttonClick,
        openUi,
        close
    ] = await Promise.all([
        globalThis.loadSound("SFX_BUTTON_CLICK_SETTINGS", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_SETTINGS", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_SETTINGS", "UI_1_2", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}

async function fetchAllRooms(options = {}) {
    const { timeout = 2000, roomInfoTimeout = 2000, skipRoomInfo = false } = options;
    
    try {
        // Get owned private rooms
        const ownedRooms = await game.multiplayerState.getPrivateRooms() || [];
        
        // Get main account userId
        let mainUserId = globalThis.mainAccountUserId;
        if (!mainUserId && globalThis.userModel) {
            if (!globalThis.userModel.isSubaccount) {
                mainUserId = globalThis.userModel._id;
            } else if (globalThis.userModel.parentAccountId) {
                mainUserId = globalThis.userModel.parentAccountId;
            }
        }
        if (!mainUserId) {
            const context = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
            if (context && !context.isSubaccount) {
                mainUserId = context.userId;
            }
        }
        
        // Get joined private rooms (subaccounts)
        let joinedRooms = [];
        if (mainUserId && game?.player?.userData?.sendWsMessage) {
            try {
                const context = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
                const currentUserId = (context && context.userId) || globalThis.userModel?._id || mainUserId;
                
                const subaccountsResponse = await Promise.race([
                    new Promise((resolve) => {
                        game.player.userData.sendWsMessage("api:subaccount:list", {
                            mainUserId: mainUserId
                        }, (response) => {
                            resolve(response);
                        }, currentUserId);
                    }),
                    new Promise((resolve) => setTimeout(() => resolve({ success: false, timeout: true }), timeout))
                ]);
                
                if (subaccountsResponse?.timeout) {
                    return { ownedRooms, joinedRooms: [] };
                }
                
                if (subaccountsResponse?.success && subaccountsResponse?.data) {
                    const subaccounts = Array.isArray(subaccountsResponse.data) ? subaccountsResponse.data : [];
                    const subaccountsWithInviteCode = subaccounts.filter(sub => sub.inviteCode);
                    
                    if (skipRoomInfo) {
                        // Just return count check for quick validation
                        return { ownedRooms, joinedRooms: subaccountsWithInviteCode.length > 0 ? [{ hasInviteCode: true }] : [] };
                    }
                    
                    // Check room info for all subaccounts and collect invalid subs
                    const invalidSubaccounts = [];
                    const roomInfoPromises = subaccountsWithInviteCode.map(async (subaccount) => {
                        try {
                            const roomInfo = await Promise.race([
                                game.multiplayerState.getRoomInfo(subaccount.inviteCode),
                                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), roomInfoTimeout))
                            ]);
                            
                            if (roomInfo && roomInfo.isPrivate) {
                                return {
                                    inviteCode: subaccount.inviteCode,
                                    name: roomInfo.name || 'Private Garden',
                                    isOwned: false
                                };
                            } else {
                                invalidSubaccounts.push(subaccount.inviteCode);
                            }
                            return null;
                        } catch (error) {
                            // Room is invalid/deleted ->>> add to dletions
                            invalidSubaccounts.push(subaccount.inviteCode);
                            return null;
                        }
                    });
                    
                    const results = await Promise.all(roomInfoPromises);
                    joinedRooms = results.filter(room => room !== null);
                    
                    // Delete all invalid subaccounts first!!!!
                    if (invalidSubaccounts.length > 0 && game?.player?.userData?.sendWsMessage) {
                        const context = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
                        const currentUserId = (context && context.userId) || globalThis.userModel?._id || mainUserId;
                        
                        for (const inviteCode of invalidSubaccounts) {
                            await new Promise((resolve) => {
                                game.player.userData.sendWsMessage("api:instance:leave", {
                                    inviteCode: inviteCode
                                }, (response) => {
                                    resolve();
                                }, currentUserId);
                            });
                            
                            await new Promise(resolve => setTimeout(resolve, 100));
                        }
                    }
                }
            } catch (error) {
                console.error('>>>[InstancesModal] Error fetching JOINED rooms:', error);
            }
        }
        
        return { ownedRooms, joinedRooms };
    } catch (error) {
        console.error('>>>[InstancesModal] Error fetching rooms:', error);
        return { ownedRooms: [], joinedRooms: [] };
    }
}

async function checkForAnyRooms() {
    const { ownedRooms, joinedRooms } = await fetchAllRooms({ timeout: 2000, roomInfoTimeout: 1500, skipRoomInfo: true });
    const hasRooms = ownedRooms.length > 0 || joinedRooms.length > 0;
    return { hasRooms, ownedRooms, joinedRooms };
}

async function showInstancesModal() {
    if (!game.multiplayerState) {
        return;
    }
    
    if (instancesModalVisible) {
      //prevent dups
        return;
    }
    
    // If no auth token, redirect directly to public garden
    const hasAuthToken = globalThis.hasAuthToken !== false;
    if (!hasAuthToken) {
        console.log('>>>[InstancesModal] No auth token, redirecting to public garden...');
        joinPublicInstance();
        return;
    }
    
    // Check for both owned and joined rooms BEFORE creating the modal
    const { hasRooms } = await checkForAnyRooms();
    if (!hasRooms) {
        console.log('>>>[InstancesModal] No saves owned and joined, redirecting directly to public garden...');
        joinPublicInstance();
        return;
    }
    
    const element = document.createElement("div");
    element.id = "ui-instances";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = instancesModalHtml;

    const style = document.createElement("style");
    style.id = "instances-modal-style";
    style.textContent = instancesModalStyle;
    document.head.appendChild(style);

    const modal = element.querySelector("#instances");
    const joinPublicBtn = modal.querySelector("#join-public-btn");
    const joinViaCodeBtn = modal.querySelector("#join-via-code-btn");
    const newPrivateBtn = modal.querySelector("#new-private-btn");
    const codeInput = modal.querySelector("#join-code-input");
    const clearBtn = modal.querySelector("#clear-code-btn");

    // Join Public Button
    joinPublicBtn.addEventListener("click", joinPublicInstance);

    // Join Via Code Button
    joinViaCodeBtn.addEventListener("click", joinViaCode);

    // New Private Instance Button
    newPrivateBtn.addEventListener("click", createNewPrivateInstance);

    // Clear..
    if (clearBtn) {
        clearBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!globalThis.getMute()) {
                buttonClickAudio?.stop();
                buttonClickAudio?.play();
            }
            if (codeInput) {
                codeInput.value = "";
                codeInput.focus();
                updateClearButtonVisibility();
            }
        });
    }

    function updateClearButtonVisibility() {
        if (clearBtn && codeInput) {
            if (codeInput.value.trim().length > 0) {
                clearBtn.classList.add("visible");
            } else {
                clearBtn.classList.remove("visible");
            }
        }
    }

    if (codeInput) {
        codeInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                joinViaCodeBtn.click();
            }
        });
        
        // Show/hide clear buttos
        codeInput.addEventListener("input", () => {
            updateClearButtonVisibility();
            hideJoinError();
        });
    }

    // Load snapshot for public garden (mainnnn)
    const mainEmail = getMainAccountEmail();
    let publicSnapshot = null;
    if (mainEmail) {
        publicSnapshot = await fetchSnapshotFromBE(mainEmail);
    }
    
    const publicThumbnail = modal.querySelector("#public-thumbnail");
    if (publicThumbnail) {
        if (publicSnapshot && publicSnapshot.trim() !== '') {
            publicThumbnail.src = publicSnapshot;
        } else {
            publicThumbnail.src = snapshotFallbackImage;
        }
    }
    
    // fallback image for new private garden thumbnail
    const newPrivateThumbnail = modal.querySelector("#new-private-thumbnail");
    if (newPrivateThumbnail) {
        newPrivateThumbnail.src = snapshotFallbackImage;
    }

    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    // Prevent scroll events from propagating to game layer
    const scrollableContent = modal.querySelector("#private-instances-container");
    if (scrollableContent) {
        scrollableContent.addEventListener('wheel', (e) => {
            e.stopPropagation();
        }, { passive: false });
        
        scrollableContent.addEventListener('touchmove', (e) => {
            e.stopPropagation();
        }, { passive: false });
        
        scrollableContent.addEventListener('scroll', (e) => {
            e.stopPropagation();
        });
    }
    
    // Prevent all scroll/wheel events on the modal container itself
    element.addEventListener('wheel', (e) => {
        e.stopPropagation();
    }, { passive: false });
    
    element.addEventListener('touchmove', (e) => {
        e.stopPropagation();
    }, { passive: false });
    
    // Prevent body scroll when modal is open
    const originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    // Store cleanup func
    element._cleanupScrollPrevention = () => {
        document.body.style.overflow = originalBodyOverflow;
    };

    await populatePrivateRooms(modal);

    instancesModalVisible = true;
    EventBus.instance.send("toggle-instances", { toggle: true });
}

function getMainAccountEmail() {
    // Get main account email - tries mul times
    if (globalThis.loginUserData && globalThis.loginUserData.email) {
        const isSubaccount = globalThis.loginUserData.isSubaccount || false;
        if (!isSubaccount) {
            return globalThis.loginUserData.email;
        } else {
            // Extract main email
            const subEmail = globalThis.loginUserData.email;
            if (subEmail && subEmail.startsWith('private-')) {
                const firstDash = subEmail.indexOf('-');
                const secondDash = subEmail.indexOf('-', firstDash + 1);
                if (secondDash !== -1) {
                    return subEmail.substring(secondDash + 1);
                }
            }
        }
    }
    
    // Try currentUserData
    if (globalThis.currentUserData && globalThis.currentUserData.email) {
        const context = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
        const isSubaccount = context?.isSubaccount || globalThis.userModel?.isSubaccount || false;
        if (!isSubaccount) {
            return globalThis.currentUserData.email;
        } else {
            const subEmail = globalThis.currentUserData.email;
            if (subEmail && subEmail.startsWith('private-')) {
                const firstDash = subEmail.indexOf('-');
                const secondDash = subEmail.indexOf('-', firstDash + 1);
                if (secondDash !== -1) {
                    return subEmail.substring(secondDash + 1);
                }
            }
        }
    }
    
    // Try userModel
    if (globalThis.userModel && globalThis.userModel.email) {
        if (!globalThis.userModel.isSubaccount) {
            return globalThis.userModel.email;
        } else {
            const subEmail = globalThis.userModel.email;
            if (subEmail && subEmail.startsWith('private-')) {
                const firstDash = subEmail.indexOf('-');
                const secondDash = subEmail.indexOf('-', firstDash + 1);
                if (secondDash !== -1) {
                    return subEmail.substring(secondDash + 1);
                }
            }
        }
    }
    
    return null;
}

async function fetchSnapshotFromBE(userEmail) {
    return new Promise((resolve) => {
        if (!game?.player?.userData?.sendWsMessage || !userEmail) {
            resolve(null);
            return;
        }
        
        const timeout = setTimeout(() => {
            resolve(null);
        }, 5000);
        
        game.player.userData.sendWsMessage("api:snapshot:get", {
            email: userEmail
        }, (response) => {
            clearTimeout(timeout);
            if (response && response.success && response.data && response.data.image) {
                resolve(response.data.image);
            } else {
                resolve(null);
            }
        });
    });
}

//>>> MP LOGIN FLOW LOGIC!!
function checkForPendingLogin() {
    return false;
}


async function joinPublicInstance(event) {
  if (!globalThis.getMute()) {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
  }
  toggleInstances(false);
  
  // Set flag to indicate switch was initiated from instances modal
  globalThis.switchFromInstancesModal = true;
  
  // Check if  already on the main account (no need to switch)
  const currentContext = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
  const isAlreadyOnMainAccount = !currentContext || !currentContext.isSubaccount;
  
  // If already on main account, just reconnect
  if (isAlreadyOnMainAccount && globalThis.userModel) {
      if (game.multiplayerState) {
          try {
              await game.multiplayerState.reconnect(undefined, false);
              globalThis.switchFromInstancesModal = false;
          } catch (error) {
              console.error('[InstancesModal] Error reconnecting to public instance:', error);
              globalThis.switchFromInstancesModal = false;
              toggleInstances(true);
          }
      } else {
          globalThis.switchFromInstancesModal = false;
      }
      return;
  }
  
  // Need to switch/load main account ----both post-login and in-game switching)
  if (globalThis.switchToInstance) {
      try {
          await globalThis.switchToInstance(null); // null = public instance
          globalThis.switchFromInstancesModal = false;
      } catch (error) {
          console.error('[InstancesModal] Error switching to public instance:', error);
          globalThis.switchFromInstancesModal = false;
          toggleInstances(true);
      }
  } else {
      globalThis.switchFromInstancesModal = false;
  }
}

globalThis.populatePrivateRooms = async function(modal) {
    try {
        const { ownedRooms, joinedRooms } = await fetchAllRooms({ timeout: 5000, roomInfoTimeout: 2000 });
        
        // Combine owned and joined rooms
        const allRoomsMap = new Map();
        ownedRooms.forEach(room => {
            allRoomsMap.set(room.inviteCode, { ...room, isOwned: true });
        });
        joinedRooms.forEach(room => {
            if (!allRoomsMap.has(room.inviteCode)) {
                allRoomsMap.set(room.inviteCode, room);
            }
        });
        
        const allRooms = Array.from(allRoomsMap.values());
        
        const container = modal.querySelector("#private-instances-container");
        const divider = container.previousElementSibling;
        const modalElement = document.getElementById("ui-instances");
        container.innerHTML = '';
        
        // adjusted modal height based on number of private instances
        let baseHeight;
        if (!allRooms || allRooms.length === 0) {
            baseHeight = 695;
        } else if (allRooms.length === 1) {
            baseHeight = 860;
        } else {
            baseHeight = 920;
        }
        
        if (allRooms && allRooms.length > 0) {
            if (divider && divider.classList.contains('divider')) {
                divider.style.display = '';
            }
            container.style.display = 'flex';
            container.style.opacity = '1';
            container.style.pointerEvents = 'auto';
            container.style.minHeight = 'auto';
            container.style.visibility = 'visible';
            
            // Fetch snapshot for each private roomss
            const mainEmail = getMainAccountEmail();
            
            const roomElements = await Promise.all(
                allRooms.map(async (room) => {
                    let roomSnapshot = null;
                    
                    if (mainEmail && room.inviteCode) {
                        // Subaccount email format: private-{inviteCode}-{mainEmail}
                        const subaccountEmail = `private-${room.inviteCode}-${mainEmail}`;
                        roomSnapshot = await fetchSnapshotFromBE(subaccountEmail);
                    }
                    
                    return createPrivateRoomElement(room, roomSnapshot);
                })
            );
            roomElements.forEach(roomElement => {
                container.appendChild(roomElement);
            });
            
            if (modalElement) {
                const errorMessage = modal.querySelector("#join-error-message");
                const errorHeight = errorMessage && errorMessage.style.display === "block" ? 50 : 0;
                modalElement.style.height = (baseHeight + errorHeight) + "px";
            }
        } else {
            if (divider && divider.classList.contains('divider')) {
                divider.style.display = 'none';
            }
            container.style.opacity = '0';
            container.style.pointerEvents = 'none';
            container.style.minHeight = '1px';
            if (modalElement) {
                const errorMessage = modal.querySelector("#join-error-message");
                const errorHeight = errorMessage && errorMessage.style.display === "block" ? 50 : 0;
                modalElement.style.height = (baseHeight + errorHeight) + "px";
            }
            
            console.log('>>>[InstancesModal] No private instances found, redirecting to public garden...');
            joinPublicInstance();
        }
    } catch (error) {
        console.log('>>>[InstancesModal] Error fetching private rooms:', error);
        const container = modal.querySelector("#private-instances-container");
        const divider = container.previousElementSibling;
        const modalElement = document.getElementById("ui-instances");
        container.innerHTML = '';
        if (divider && divider.classList.contains('divider')) {
            divider.style.display = 'none';
        }
        container.style.opacity = '0';
        container.style.pointerEvents = 'none';
        container.style.minHeight = '1px';
        if (modalElement) {
            const errorMessage = modal.querySelector("#join-error-message");
            const errorHeight = errorMessage && errorMessage.style.display === "block" ? 50 : 0;
            modalElement.style.height = (695 + errorHeight) + "px";
        }
        
        console.log('>>>[InstancesModal] Error fetching private rooms, redirecting to public garden...');
        setTimeout(() => {
            joinPublicInstance();
        }, 100);
    }
}

function createPrivateRoomElement(room, snapshot) {
    const roomElement = document.createElement('section');
    roomElement.className = 'instance-option';
    
    roomElement.innerHTML = `
        <div class="instance-info">
            <div class="delete-icon btn">
                ${removeIconSVG}
            </div>
            <div class="instance-thumbnail">
                <img class="private-thumbnail" src="${snapshot && snapshot.trim() !== '' ? snapshot : snapshotFallbackImage}" alt="Private Garden" />
            </div>
            <div class="instance-name-container">
                <div class="instance-name private-instance-name">${room.name}</div>
            </div>
        </div>
        <div class="instance-actions">
            <span class="join-btn btn" data-invite-code="${room.inviteCode}">JOIN</span>
        </div>
    `;
    
    const joinBtn = roomElement.querySelector('.join-btn');
    joinBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        //console.error('>>>[InstancesModal] Join clicked for invite code:', room.inviteCode);
        globalThis.joinPrivateInstance(room.inviteCode);
    });
    
    const deleteBtn = roomElement.querySelector('.delete-icon');
    deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        deletePrivateInstance(room.inviteCode, room.name, room.isOwned);
    });
    
    return roomElement;
}

globalThis.joinPrivateInstance = async function(inviteCode) {
  if (!globalThis.getMute()) {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
  }

  // Set flag to indicate switch was initiated from instances modal
  globalThis.switchFromInstancesModal = true;

  try {
    toggleInstances(false);
    
    // switch to private instance
    if (globalThis.switchToInstance) {
        await globalThis.switchToInstance(inviteCode);
        globalThis.switchFromInstancesModal = false;
    } else {
        // Fallback - join instance directly
        if (globalThis.joinPrivateInstanceWithCode) {
            await globalThis.joinPrivateInstanceWithCode(inviteCode);
            globalThis.switchFromInstancesModal = false;
        } else {
            globalThis.switchFromInstancesModal = false;
        }
    }
  } catch (error) {
      globalThis.switchFromInstancesModal = false;
      toggleInstances(true);
      console.error('[InstancesModal] Failed joining instance:', error);
  }
}

function deletePrivateInstance(inviteCode, instanceName, isOwned) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    if (globalThis.showDeleteInstanceModal) {
        globalThis.showDeleteInstanceModal(inviteCode, instanceName, isOwned);
    } else {
        console.error('>>>[InstancesModal] DeleteInstanceModal not available');
    }
}

function joinViaCode(event) {
  if (!globalThis.getMute()) {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
  }
  
  const codeInput = document.getElementById("join-code-input");
  if (!codeInput) {
      console.error('>>>[InstancesModal] No code input found');
      return;
  }
  
  const inviteCode = codeInput.value.trim();
  if (!inviteCode) {
      console.error(">>>[InstancesModal] No invite code entered");
      return;
  }
  
  if (globalThis.joinPrivateInstanceWithCode) {
      globalThis.joinPrivateInstanceWithCode(inviteCode).catch((error) => {
          console.error('>>>[InstancesModal] Failed to join garden:', error);
      });
  } else {
      console.error('>>>[InstancesModal] joinPrivateInstanceWithCode not available');
      showJoinError('Failed to join garden.');
  }
}

function showJoinError(message) {
    const errorElement = document.getElementById("join-error-message");
    const modalElement = document.getElementById("ui-instances");
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = "block";
        
        // Adjust height ++ if present
        if (modalElement) {
            const container = document.getElementById("private-instances-container");
            const hasPrivateInstances = container && container.style.opacity !== '0' && container.style.display !== 'none';
            let baseHeight = 695;
            
            if (hasPrivateInstances) {
                const privateInstances = container.querySelectorAll('.instance-option');
                const count = privateInstances.length;
                if (count === 1) {
                    baseHeight = 860;
                } else if (count >= 2) {
                    baseHeight = 920;
                }
            }
            
            modalElement.style.height = (baseHeight + 40) + "px";
        }
    }
}

function hideJoinError() {
    const errorElement = document.getElementById("join-error-message");
    const modalElement = document.getElementById("ui-instances");
    
    if (errorElement) {
        errorElement.style.display = "none";
        
        // Adjust modal height back
        if (modalElement) {
            const container = document.getElementById("private-instances-container");
            const hasPrivateInstances = container && container.style.opacity !== '0' && container.style.display !== 'none';
            let baseHeight = 695;
            
            if (hasPrivateInstances) {
                const privateInstances = container.querySelectorAll('.instance-option');
                const count = privateInstances.length;
                if (count === 1) {
                    baseHeight = 860;
                } else if (count >= 2) {
                    baseHeight = 920;
                }
            }
            
            modalElement.style.height = baseHeight + "px";
        }
    }
}

function createNewPrivateInstance(event) {
  if (!globalThis.getMute()) {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
  }
  
  toggleInstances(false);
  
  // Show the create private instance modal
  if (globalThis.showCreatePrivateInstanceModal) {
      globalThis.showCreatePrivateInstanceModal(false);
  } else {
      console.error('>>>[InstancesModal] CreatePrivateInstanceModal not available');
  }
}

globalThis.showInstancesModal = showInstancesModal;
globalThis.hideInstancesModal = () => toggleInstances(false);
