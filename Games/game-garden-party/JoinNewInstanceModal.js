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
<path fill-rule="evenodd" clip-rule="evenodd" d="M35.1998 9.8501C36.0045 9.85013 36.7342 10.1207 37.3066 10.6931C37.8791 11.2656 38.1496 11.9956 38.1497 12.8003C38.1496 13.605 37.8791 14.335 37.3066 14.9075L28.214 24.0001L37.3066 33.0928C37.8792 33.6653 38.1497 34.3955 38.1497 35.2003C38.1496 36.0051 37.8791 36.7346 37.3066 37.3071C36.7341 37.8796 36.0046 38.1501 35.1998 38.1501C34.395 38.1501 33.6648 37.8797 33.0923 37.3071L23.9996 28.2145L14.907 37.3071C14.3345 37.8796 13.6225 38.1501 12.7998 38.1501C11.9951 38.1501 11.2651 37.8796 10.6926 37.3071C10.1202 36.7346 9.84963 36.005 9.84961 35.2003C9.84961 34.3955 10.1201 33.6653 10.6926 33.0928L19.7853 24.0001L10.6926 14.9075C10.1202 14.335 9.84965 13.605 9.84961 12.8003C9.84964 11.9956 10.1201 11.2656 10.6926 10.6931C11.2651 10.1206 11.9951 9.85012 12.7998 9.8501C13.6225 9.85014 14.3345 10.1207 14.907 10.6931L23.9996 19.7858L33.0923 10.6931C33.6648 10.1206 34.395 9.8501 35.1998 9.8501Z" fill="#F7F0E7"/>
</svg>

`;

const joinNewInstanceModalStyle = `
    #ui-join-new-instance {
      display: flex;
      position: fixed;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      height: 622px;
      z-index: 10001;

      .divider {
        width: 100%;
        background: #5c524e;
      }
    }
    
    .join-new-instance-modal {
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

      
      .code-label {
        font-size: 32px;
        font-weight: 700;
        color: white;
        -webkit-text-stroke: 5px #857D7A;
        paint-order: stroke fill;
        font-family: var(--default-font-family);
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
      
      .code-input:focus {
        border-color: #42A959;
      }
      
      .button-container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
        align-items: center;
      }
      
      .join-btn {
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
        display: flex;
        justify-content: center;
        align-items: center;
      }
      
      .create-btn {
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
        display: flex;
        justify-content: center;
        align-items: center;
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

const joinNewInstanceModalHtml = `
    <div id="join-new-instance-modal" class="join-new-instance-modal">
      <section class="header">
        <span class="text">Go to a Garden</span>
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      
      <section class="body">
        <hr class="divider">
        <span class="code-label">CODE</span>
        <div class="input-container">
          <input type="text" class="code-input" id="join-code-input" placeholder="Enter code here...">
          <button class="clear-btn" id="clear-code-btn">
            ${clearInputSVG}
          </button>
        </div>
        <div class="error-message" id="join-error-message"></div>
        <div class="button-container">
          <button class="join-btn" id="join-via-code-btn">JOIN VIA CODE</button>
          <hr class="divider" id="divider-above-create">
          <button class="create-btn" id="create-new-instance-btn">CREATE NEW GARDEN</button>
        </div>
      </section>
    </div>
`;

let game;
let player;
let inputManager;
let buttonClickAudio;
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
function showJoinNewInstanceModal(hideCreateButton = false) {
    // Don't open if InstancesModal is currently open
    const instancesModal = document.getElementById("ui-instances");
    if (instancesModal) {
        console.log('[JoinNewInstanceModal] InstancesModal is open, preventing JoinNewInstanceModal from opening');
         return;
    }

    const element = document.createElement("div");
    element.id = "ui-join-new-instance";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = joinNewInstanceModalHtml;
    
    // chec if this modal was opened from splashscreen
    element.setAttribute("data-from-splash", hideCreateButton.toString());

    const style = document.createElement("style");
    style.id = "join-new-instance-modal-style";
    style.textContent = joinNewInstanceModalStyle;
    document.head.appendChild(style);

    const modal = element.querySelector("#join-new-instance-modal");
    const codeInput = modal.querySelector("#join-code-input");
    const clearBtn = modal.querySelector("#clear-code-btn");
    const joinBtn = modal.querySelector("#join-via-code-btn");
    const createBtn = modal.querySelector("#create-new-instance-btn");
    const closeBtn = modal.querySelector(".close-btn");
    const errorMessage = modal.querySelector("#join-error-message");
    const separatorAboveCreate = modal.querySelector("#divider-above-create");
    
    // Hide any existing err
    if (errorMessage) {
        errorMessage.style.display = "none";
    }
    
    if (hideCreateButton) {
        if (createBtn) {
            createBtn.style.display = "none";
        }
        if (separatorAboveCreate) {
            separatorAboveCreate.style.display = "none";
        }
        element.style.height = "446px";
    } else {
        element.style.height = "622px";
    }

    // Hide error message if typing starts
    codeInput.addEventListener("input", () => {
        if (errorMessage) {
            errorMessage.style.display = "none";
            
            const modalElement = document.getElementById("ui-join-new-instance");
            if (modalElement) {
                const baseHeight = hideCreateButton ? 446 : 622;
                modalElement.style.height = baseHeight + "px";
            }
        }
    });

    closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        hideJoinNewInstanceModal();
        
        const isFromSplash = element.getAttribute("data-from-splash") === "true";
        if (!isFromSplash) {
            EventBus.instance.send("toggle-settings", { toggle: true });
        }
        if (isFromSplash && globalThis.showInstancesModal && globalThis.isLoggedIn) {
            globalThis.showInstancesModal();
        }
    });

    clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        codeInput.value = "";
        codeInput.focus();
    });

    joinBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (joinBtn.disabled) {
            return;
        }
        
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        // logic here bruh!    
        if(!globalThis.activateNewLoginFlow) {
            return;
        }
        const inviteCode = codeInput.value.trim();
        if (!inviteCode) {
            console.log(">>>[JoinNewInstanceModal] No invite code entered");
            return;
        }
        
        disableJoinButton();
        globalThis.joinPrivateInstanceWithCode(inviteCode);
    });

    createBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        NewInstance();
    });

    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });
    
    // Only show blurOverlay if not opened from splash screen
    if (!hideCreateButton) {
        EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
    }
    
    // Hide instances modal if opened from splashscreen
    if (hideCreateButton && globalThis.hideInstancesModal) {
        globalThis.hideInstancesModal();
    }
}


async function waitForLoginAndJoinRoom(inviteCode) {
    // Show login popup
    // game.showLoginPopup();
    EventBus.instance.send("toggle-login", { toggle: true });
    await new Promise((resolve) => {
        let resolved = false;
        let checkPendingData = null;
        
        const loginFinishedListener = (event, data) => {
            if (resolved) return;
            resolved = true;
            EventBus.instance.unsubscribe("login.finished", loginFinishedListener);
            if (checkPendingData) clearInterval(checkPendingData);
            resolve();
        };
        EventBus.instance.subscribe("login.finished", loginFinishedListener);
        
        checkPendingData = setInterval(() => {
            if (globalThis.pendingUserData) {
                if (resolved) return;
                resolved = true;
                clearInterval(checkPendingData);
                EventBus.instance.unsubscribe("login.finished", loginFinishedListener);
                resolve();
            }
        }, 100);
    });
    
    // Set mainAccountUserId from login data (needed for switchToInstance to fetch subs!)
    // But DON'T dispatch set-user-data yet - let switchToInstance load the correct account data
    if (globalThis.pendingUserData) {
        if (globalThis.pendingUserData._id && !globalThis.mainAccountUserId) {
            globalThis.mainAccountUserId = globalThis.pendingUserData._id;
            globalThis.loginUserData = globalThis.pendingUserData;
        }
        globalThis.pendingUserData = null;
    }
    
    // Ensure mainAccountUserId is set
    if (!globalThis.mainAccountUserId && globalThis.userModel && globalThis.userModel._id) {
        globalThis.mainAccountUserId = globalThis.userModel._id;
    }
    if (!globalThis.mainAccountUserId && globalThis.loginUserData && globalThis.loginUserData._id) {
        globalThis.mainAccountUserId = globalThis.loginUserData._id;
    }
    
    if (globalThis.hideInstancesModal) {
        globalThis.hideInstancesModal();
    }
    
    // switchToInstance will load the correct account data (sub account for private, main for public)
    if (globalThis.switchToInstance) {
        await globalThis.switchToInstance(inviteCode);
        globalThis.suppressSystemModal = false;
        globalThis.isJoiningViaCode = false;
        globalThis.pendingJoinViaCodeInviteCode = null;
        return true;
    }
    
    return false;
}

globalThis.joinPrivateInstanceWithCode = async function(inviteCode) {
    try {
        let roomInfo;
        let isRoomValid = false;
        
        const currentInviteCode = await game.multiplayerState.getInviteCode();
        if(inviteCode === currentInviteCode) {
            showJoinError('Invite code is the same as the current room code');
            enableJoinButton();
            return;
        }

        try {
            roomInfo = await game.multiplayerState.getRoomInfo(inviteCode);
            console.log('>>>[JoinNewInstanceModal] Garden exist! Invite code result:', roomInfo);
            isRoomValid = true;
        } catch (apiError) {
            //console.error('>>>[JoinNewInstanceModal] API call failed:', apiError);
            showJoinError('Code invalid. Garden does not exist');
            enableJoinButton();
            isRoomValid = false;
            return;
        }

        console.log('[JoinNewInstanceModal] Invite code is valid, proceeding with join...');
        
        const modalElement = document.getElementById("ui-join-new-instance");
        const isFromSplash = modalElement && modalElement.getAttribute("data-from-splash") === "true";
        
        try {
            const isUserLoggedIn = globalThis.isLoggedIn || globalThis.userModel || globalThis.loginUserData;
            
            if (isUserLoggedIn && globalThis.switchToInstance) {
                hideJoinNewInstanceModal();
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
                console.log('[JoinNewInstanceModal] Error checking invite code:', error);
            }
            
            if (!wasInGame && isFromSplash && !isUserLoggedIn) {
                globalThis.suppressSystemModal = true;
                hideJoinNewInstanceModal();
                EventBus.instance.send("toggle-settings", { toggle: false });
                
                globalThis.isJoiningViaCode = true;
                globalThis.pendingJoinViaCodeInviteCode = inviteCode;
                
                if (globalThis.showSplashScreen) {
                    globalThis.showSplashScreen();
                }
                
                // Wait for login and join room
                await waitForLoginAndJoinRoom(inviteCode);
                return;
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
                console.log('[JoinNewInstanceModal] Error checking invite code:', error);
            }
            
            validationDisconnectToken = await game.multiplayerState.addOnClientDisconnectedListener(async (consented) => {
                if (consented) {
                    cleanupDisconnectListeners();
                    
                    try {
                        hideJoinNewInstanceModal();
                        EventBus.instance.send("toggle-settings", { toggle: false });
                         // Show splash screen with loading
                        if (globalThis.showSplashScreen) {
                            globalThis.showSplashScreen();
                        }
                        /////////
                        // IF JOIN-VIA-CODE FROM SPLASHSCREEN
                        if (isFromSplash) {
                            if (!globalThis.isLoggedIn) {
                                // Set flags for joining via code
                                globalThis.isJoiningViaCode = true;
                                globalThis.pendingJoinViaCodeInviteCode = inviteCode;
                                
                                // Wait for login and join room
                                await waitForLoginAndJoinRoom(inviteCode);
                                return;
                            } else {
                                // User already logged in, just switch to instance
                                // Ensure mainAccountUserId is set
                                if (!globalThis.mainAccountUserId && globalThis.userModel && globalThis.userModel._id) {
                                    globalThis.mainAccountUserId = globalThis.userModel._id;
                                }
                                if (!globalThis.mainAccountUserId && globalThis.loginUserData && globalThis.loginUserData._id) {
                                    globalThis.mainAccountUserId = globalThis.loginUserData._id;
                                }
                                
                                if (globalThis.hideInstancesModal) {
                                    globalThis.hideInstancesModal();
                                }
                                
                                // Switch to private instance
                                if (globalThis.switchToInstance) {
                                    await globalThis.switchToInstance(inviteCode);
                                    globalThis.suppressSystemModal = false;
                                    return;
                                }
                            }
                        }
                        ////////
                        await game.multiplayerState.reconnect(inviteCode, false);
                        globalThis.suppressSystemModal = false;
                        
                        refreshDisplay();
                    } catch (error) {
                        console.error('[JoinNewInstanceModal] Failed to join private instance:', error);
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
                    hideJoinNewInstanceModal();
                    EventBus.instance.send("toggle-settings", { toggle: false });
                    if (globalThis.showSplashScreen) {
                        globalThis.showSplashScreen();
                    }
                    await game.multiplayerState.reconnect(inviteCode, false);
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                } catch (error) {
                    console.error('[JoinNewInstanceModal] Failed to join private instance:', error);
                    globalThis.suppressSystemModal = false;
                    refreshDisplay();
                }
            }
        } catch (error) {
            console.error('[JoinNewInstanceModal] Failed to join private instance:', error);
            globalThis.suppressSystemModal = false;
            globalThis.isJoiningViaCode = false;
            globalThis.pendingJoinViaCodeInviteCode = null;
            refreshDisplay();
        }
            
    } catch (error) {
        showJoinError('Failed to find room.');
        globalThis.isJoiningViaCode = false;
        globalThis.pendingJoinViaCodeInviteCode = null;
        refreshDisplay();
    }
}


function refreshDisplay() {
    setTimeout(() => {
        enableJoinButton();
        // Hide splash.
        if (globalThis.hideSplashScreen) {
            globalThis.hideSplashScreen();
        }
    }, 1500);
}

function disableJoinButton() {
    const joinBtn = document.getElementById("join-via-code-btn");
    if (joinBtn) {
        joinBtn.disabled = true;
        joinBtn.style.opacity = "0.7";
        joinBtn.style.cursor = "not-allowed";
    }
}

function enableJoinButton() {
    const joinBtn = document.getElementById("join-via-code-btn");
    if (joinBtn) {
        joinBtn.disabled = false;
        joinBtn.style.opacity = "1";
        joinBtn.style.cursor = "pointer";
    }
}

function showJoinError(message) {
    const existingModal = document.getElementById("ui-join-new-instance");
    if (!existingModal) {
        showJoinNewInstanceModal();
    }
    
    const errorElement = document.getElementById("join-error-message");
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = "block";

        const modalElement = document.getElementById("ui-join-new-instance");
        const createBtn = document.getElementById("create-new-instance-btn");
        if (modalElement) {
            // Check if create button is hidden to determine base height
            const isCreateButtonHidden = createBtn && createBtn.style.display === "none";
            const baseHeight = isCreateButtonHidden ? 446 : 622;
            modalElement.style.height = (baseHeight + 50) + "px";
        }
    }
    
    const codeInput = document.getElementById("join-code-input");
    if (codeInput) {
        codeInput.value = "";
    }
    
    enableJoinButton();
}

function hideJoinNewInstanceModal() {
    const element = document.getElementById("ui-join-new-instance");
    const style = document.getElementById("join-new-instance-modal-style");
    
    const isFromSplash = element && element.getAttribute("data-from-splash") === "true";
    
    if (element) {
        element.remove();
    }
    if (style) {
        style.remove();
    }
    enableJoinButton();
    
    if (!isFromSplash) {
        EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 2 });
    }
    
}

function NewInstance() {
    hideJoinNewInstanceModal();
    globalThis.showNewInstanceModal();
}

function detachUI() {
    const styleTag = document.querySelector("#join-new-instance-modal-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

async function loadAudio() {
    const buttonClick = await globalThis.loadSound("SFX_BUTTON_CLICK_SETTINGS", "UI_2_3", "sfx", false);
    buttonClickAudio = buttonClick;
}

globalThis.showJoinNewInstanceModal = showJoinNewInstanceModal;
