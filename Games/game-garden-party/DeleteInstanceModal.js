const deleteInstanceModalStyle = `
    #ui-delete-instance-modal {
      display: flex;
      justify-content: center;
      position: fixed;
      width: 640px;
      height: 495px;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      z-index: 10001;
    }

    .delete-instance-modal {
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
        border: 2px solid #342013;
        
        .header {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 43px;
          font-family: var(--default-font-family);
          font-size: 36px;
          font-weight: 700;
          color: white;
          -webkit-text-stroke: 5px #342013;
          paint-order: stroke fill;
        }
        
        .separator-line {
          width: 100%;
          height: 0.5px;
          background: #ADA9A7;
          margin-bottom: 20px;
        }
        
        .info-display {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 228px;
          font-family: var(--default-font-family);
          font-size: 32px;
          font-weight: 700;
          color: white;
          -webkit-text-stroke: 3px #342013;
          paint-order: stroke fill;
          text-align: center;
        }
        
        .button-container {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          height: 96px;
          gap: 20px;
        }
        
        .btn {
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 24px;
          font-family: var(--default-font-family);
          width: 100%;
          height: 96px;
          font-size: 36px;
          font-weight: 700;
          box-sizing: border-box;
          cursor: pointer;
        }
        
        .blue-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 5px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
          color: white;
        }
        
        .red-btn {
          background: linear-gradient(0deg, #A2453A 0%, #C55A4E 30%, #E86F62 75%);
          border: 5px solid #C55A4E;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #A2453A;
          -webkit-text-stroke: 5px #A2453A;
          color: white;
        }
    }
`;

const deleteInstanceModalHtml = `
    <div id="delete-instance-modal" class="delete-instance-modal">
        <div class="header" id="delete-header">Remove Garden</div>
        <div class="separator-line"></div>
        <div class="info-display" id="delete-info">Are you sure to remove "Instance Name"?</div>
        <div class="separator-line"></div>
        <div class="button-container">
            <span id="cancel-btn" class="btn blue-btn">Cancel</span>
            <span id="remove-btn" class="btn red-btn">Remove</span>
        </div>
    </div>
`;

let game;
let player;
let inputManager;
let buttonClickAudio;
let openUiAudio;
let closeAudio;
let currentInstanceData = null;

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
    EventBus.instance.subscribe("toggle-delete-instance-modal", onToggleDeleteInstanceModal);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-delete-instance-modal", onToggleDeleteInstanceModal);
}

function onToggleDeleteInstanceModal(event, data) {
    const { toggle, inviteCode, instanceName, isOwner } = data;
    
    if (toggle) {
        currentInstanceData = { inviteCode, instanceName, isOwner: isOwner !== undefined ? isOwner : false };
        showDeleteInstanceModal();
    } else {
        hideDeleteInstanceModal();
    }
}
//#endregion

//#region UI
function detachUI() {
    const styleTag = document.querySelector("#delete-instance-modal-style");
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

function showDeleteInstanceModal() {
    if (!game.multiplayerState) {
        return;
    }
    EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
    
    const element = document.createElement("div");
    element.id = "ui-delete-instance-modal";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = deleteInstanceModalHtml;

    const style = document.createElement("style");
    style.id = "delete-instance-modal-style";
    style.textContent = deleteInstanceModalStyle;
    document.head.appendChild(style);

    const modal = element.querySelector("#delete-instance-modal");
    const cancelBtn = modal.querySelector("#cancel-btn");
    const removeBtn = modal.querySelector("#remove-btn");

    // Update content based on ownership
    const header = modal.querySelector("#delete-header");
    const info = modal.querySelector("#delete-info");
    
    const isOwner = currentInstanceData.isOwner !== undefined ? currentInstanceData.isOwner : false;
    
    if (isOwner) {
        header.textContent = "Delete Garden";
        info.textContent = `Are you sure you want to delete "${currentInstanceData.instanceName}"? This will also delete the garden for all invited players.`;
    } else {
        header.textContent = "Leave Garden";
        info.textContent = `Are you sure you want to leave "${currentInstanceData.instanceName}"? This will remove it from your list, but the garden will remain active for others.`;
    }

    cancelBtn.addEventListener("click", cancelDelete);

    removeBtn.addEventListener("click", confirmDelete);

    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });
}

function hideDeleteInstanceModal() {
    EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 2 });
    
    const modalElement = document.getElementById("ui-delete-instance-modal");
    if (modalElement) {
        modalElement.remove();
    }
    const styleElement = document.getElementById("delete-instance-modal-style");
    if (styleElement) {
        styleElement.remove();
    }
    currentInstanceData = null;
}

function cancelDelete(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    console.log('>>>[DeleteInstanceModal] Delete cancelled');
    hideDeleteInstanceModal();
}

async function confirmDelete(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    if (!currentInstanceData) {
        console.error('>>>[DeleteInstanceModal] No instance data available');
        return;
    }
    
    const isOwner = currentInstanceData.isOwner !== undefined ? currentInstanceData.isOwner : false;
    
    try {
        if (isOwner) {
            // User is the owner - delete the private room via API ---deleteee
            // This will delete it from the backend and remove it from all joined users' lists
            console.log('>>>[DeleteInstanceModal] Deleting private instance (owner):', currentInstanceData.instanceName, 'with invite code:', currentInstanceData.inviteCode);
            await game.multiplayerState.deletePrivateRoom(currentInstanceData.inviteCode);
            console.log('>>>[DeleteInstanceModal] Private instance deleted successfully');
        } else {
            // User is NOT the owner - just remove from their joined list --- leaveeee
            console.log('>>>[DeleteInstanceModal] Removing joined instance (non-owner):', currentInstanceData.instanceName, 'with invite code:', currentInstanceData.inviteCode);
            await leavePrivateInstance(currentInstanceData.inviteCode);
            console.log('>>>[DeleteInstanceModal] Joined instance removed successfully');
        }
        
        // Refresh the instances list
        const instancesModal = document.querySelector("#instances");
        if (instancesModal) {
            const snapshot = globalThis.getLastSnapshot?.();
            if (globalThis.populatePrivateRooms) {
                await globalThis.populatePrivateRooms(instancesModal, snapshot);
            }
        }
        
        hideDeleteInstanceModal();
        
    } catch (error) {
        console.error('>>>[DeleteInstanceModal] Failed to remove private instance:', error);
        hideDeleteInstanceModal();
    }
}

async function leavePrivateInstance(inviteCode) {
    // Remove the private instance from the user's joined list
    return new Promise((resolve, reject) => {
        if (!game?.player?.userData?.sendWsMessage) {
            console.error('>>>[DeleteInstanceModal] No WebSocket connection available');
            reject(new Error('No WebSocket connection'));
            return;
        }
        
        // Call API to leave/remove from joined list
        game.player.userData.sendWsMessage("api:instance:leave", {
            inviteCode: inviteCode
        }, (response) => {
            if (response && response.success) {
                resolve(response);
            } else {
                const errorMsg = response?.message || 'Failed to leave instance. Backend API may not be implemented yet.';
                console.error('>>>[DeleteInstanceModal]', errorMsg);
                reject(new Error(errorMsg));
            }
        });
    });
}

globalThis.showDeleteInstanceModal = function(inviteCode, instanceName, isOwner = false) {
    EventBus.instance.send("toggle-delete-instance-modal", {
        toggle: true,
        inviteCode: inviteCode,
        instanceName: instanceName,
        isOwner: isOwner
    });
};

globalThis.hideDeleteInstanceModal = function() {
    EventBus.instance.send("toggle-delete-instance-modal", {
        toggle: false
    });
};
