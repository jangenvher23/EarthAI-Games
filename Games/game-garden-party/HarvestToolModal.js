const harvestToolModalStyle = `
    #ui-harvest-tool-modal {
      display: flex;
      position: fixed;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 700px;
      height: 480px;
      z-index: 1000;
      -webkit-tap-highlight-color: transparent;
    }
    
    .harvest-tool-modal {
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
        height: 160px;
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
          width: 32px;
          height: 32px;
          flex-shrink: 0;
        }
      }
      
      .body {
        display: flex;
        flex-direction: column;
        row-gap: 20px;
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
        line-height: 120%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        justify-content: center;
        align-items: center;
        text-align: center;
        
        .harvest-text {
          font-size: 36px;
          font-weight: 700;
          font-family: var(--default-font-family);
          color: #F7F0E7;
          margin-bottom: 16px;
        }
        
        .crop-count {
          font-size: 64px;
          font-family: var(--default-font-family);
          color: #FCDB6E;
          -webkit-text-stroke: 5px #14100E;
          paint-order: stroke fill;
          margin-bottom: 12px;
        }
        
        .charges-text {
          font-size: 36px;
          font-family: var(--default-font-family);
          color: #F7F0E7;
          margin-bottom: 4px;
        }
        
        .continue-text {
          font-size: 36px;
          font-family: var(--default-font-family);
          color: #F7F0E7;
          margin-bottom: 32px;
        }
        
        .confirmation-buttons {
          display: flex;
          flex-direction: row;
          justify-content: center;
          align-items: center;
          gap: 20px;
          width: 100%;
          
          .btn {
            flex: 1;
            padding: 24px 32px;
            font-size: 32px;
            min-height: 80px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 24px;
            font-family: var(--default-font-family);
            box-sizing: border-box;
            color: #fff;
            cursor: pointer;
            font-weight: 700;
            -webkit-text-stroke: 4px;
            paint-order: stroke fill;
          }
          
          .confirm-btn {
            background: linear-gradient(0deg, #286535 0%, #358747 30%, #42a959 75%);
            border: 4px solid var(--Shops-Green-600, #358747);
            border-bottom: none;
            box-shadow: 0px 6px 0px 0px #1f171440, 0px -8px 0px 0px #286535 inset;
            -webkit-text-stroke-color: #1A4424;
          }
          
          .cancel-btn {
            background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
            border: 4px solid var(--Shops-Red-600, #A2453A);
            border-bottom: none;
            box-shadow: 0px 6px 0px 0px #1f171440, 0px -8px 0px 0px #79342C inset;
            -webkit-text-stroke-color: #5C2A23;
          }
        }
      }
      
      .btn {
        cursor: pointer;
      }
    }
`;

const harvestToolModalHtml = `
    <div id="harvest-tool-modal" class="harvest-tool-modal">
      <section class="header">
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
        <div class="harvest-text">You are about to harvest</div>
        <div id="crop-count" class="crop-count">12 crops</div>
        <div id="tool-charges" class="charges-text">1 charge of harvest tool will be used</div>
        <div id="continue-text" class="continue-text">Do you want to continue?</div>
        
        <section class="confirmation-buttons">
          <div id="cancel-btn" class="btn cancel-btn">CANCEL</div>
          <div id="confirm-btn" class="btn confirm-btn">CONFIRM</div>
        </section>
      </section>
    </div>
`;

let game;
let player;
let object;
let element;
let isProcessing = false;
let isHarvestToolModalOpen;

const harvestToolModalUi = {
	main: undefined,
	cropCount: undefined,
	toolCharges: undefined,
	confirmBtn: undefined,
	cancelBtn: undefined,
}

let onConfirmAction = undefined;
let onCancelAction = undefined;

this.init = function(_game) {
	game = _game;
	player = _game.player;
}

this.onStart = function () {
	object = this.target;
	setEventListeners();
}

this.onStop = function() {
    detachUI();
    removeEventListeners();
};

function setEventListeners() {
	EventBus.instance.subscribe("toggle-harvest-tool-modal", toggleHarvestToolModalEvent);
}

function removeEventListeners() {
	EventBus.instance.unsubscribe("toggle-harvest-tool-modal", toggleHarvestToolModalEvent);
}

function drawUI() {
	if ( harvestToolModalUi.main ) return;

    element = document.createElement("div");
    element.id = "ui-harvest-tool-modal";
    element.innerHTML = harvestToolModalHtml;

	harvestToolModalUi.main = element;
	harvestToolModalUi.cropCount = harvestToolModalUi.main.querySelector("#crop-count");
	harvestToolModalUi.toolCharges = harvestToolModalUi.main.querySelector("#tool-charges");
	harvestToolModalUi.continueText = harvestToolModalUi.main.querySelector("#continue-text");
  harvestToolModalUi.confirmBtn = harvestToolModalUi.main.querySelector("#confirm-btn");
	harvestToolModalUi.cancelBtn = harvestToolModalUi.main.querySelector("#cancel-btn");

	harvestToolModalUi.confirmBtn.addEventListener('click', onConfirm);
	harvestToolModalUi.cancelBtn.addEventListener('click', onCancel);
	
	harvestToolModalUi.main.querySelector(".close-btn").addEventListener("click", onCancel);

	harvestToolModalUi.main.addEventListener('pointerenter', () => {
		globalThis.hoverUi = element.id;
	});
	
	harvestToolModalUi.main.addEventListener('pointerleave', () => {
		if (globalThis.hoverUi === element.id) {
			globalThis.hoverUi = undefined;
		}
	});

	// Prevent click-through to background (AVOID MULTIPLE SELECTION)
	harvestToolModalUi.main.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
	});

	// Scale down UI by 45% on mobile
	if (globalThis.isMobile) {
		element.style.transform = 'translate(-50%, -50%) scale(0.45)';
	}

  globalThis.registerHudElement('ui-daily-quest', element, { isHorizontalCentered: true, isVerticalCentered: true, anchor: "left top" } );

  if (!document.getElementById("harvest-tool-modal-style")) {
      const style = document.createElement("style");
      style.id = "harvest-tool-modal-style";
      style.textContent = harvestToolModalStyle;
      document.head.appendChild(style);
  }
}

function toggleHarvestToolModalEvent(event, data) {
	const { toggle, plantName, cropCount, toolCharges, onConfirm, onCancel } = data;

	if ( toggle ) {
		if (!harvestToolModalUi.main) {
			drawUI();
		}
		showUi(plantName, cropCount, toolCharges, onConfirm, onCancel);
	} else {
		hideUi();
	}
}

function getPluralForm(plantName) {
	const name = plantName.toLowerCase();
	
	if (name.endsWith('s') || name.endsWith('es') || 
		['corn', 'carrot'].includes(name)) {
		return plantName;
	}

	if (name.endsWith('y') && 
		!['a', 'e', 'i', 'o', 'u'].includes(name.charAt(name.length - 2))) {
		return plantName.slice(0, -1) + 'ies';
	}
	
	if (name.match(/[sxz]$|sh$|ch$/)) {
		return plantName + 'es';
	}

	if (name.match(/o$/) && ['tomato', 'mango'].includes(name)) {
		return plantName + 'es';
	}

	return plantName + 's';
}

function showUi(plantName, cropCount, toolCharges, onConfirm, onCancel) {
	isHarvestToolModalOpen = true;
	
	const cropName = cropCount > 1 ? getPluralForm(plantName) : plantName;
	harvestToolModalUi.cropCount.textContent = `${cropCount} ${cropName}`;
	harvestToolModalUi.toolCharges.textContent = `1 charge of harvest tool will be used`;
	
	onConfirmAction = onConfirm;
	onCancelAction = onCancel;
	
	harvestToolModalUi.main.style.display = 'flex';
	globalThis.hoverUi = element.id;
	
	// Block all background interactions
	globalThis.canInteract = false;
	globalThis.blockItem = true;
	EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
}

function hideUi() {
  isHarvestToolModalOpen = false;

  if (harvestToolModalUi.main && harvestToolModalUi.main.style) {
      harvestToolModalUi.main.style.display = 'none';
  } else {
      console.warn('Harvest tool modal UI not properly initialized during hide');
  }
  
  if (globalThis.hoverUi === element.id) {
    globalThis.hoverUi = undefined;
  }
  
  // Delay re-enabling interactions to ensure click event completes
  requestAnimationFrame(() => {
    globalThis.canInteract = true;
    globalThis.blockItem = false;
    EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 2 });
  });
}

function onConfirm(e) {
  e.preventDefault();
  e.stopPropagation();
  if (!isHarvestToolModalOpen) return;
  if (isProcessing) return;

  isProcessing = true;
  
  console.log("Harvest confirmation confirmed");
  
  const confirmCallback = onConfirmAction;
  
  hideUi();
  
  onConfirmAction = undefined;
  onCancelAction = undefined;
  
  if (confirmCallback) {
      confirmCallback();
  }
  
  isProcessing = false;
}

function onCancel(e) {
  e.preventDefault();
  e.stopPropagation();
	if ( !isHarvestToolModalOpen ) return;

	
	if (onCancelAction) {
		onCancelAction();
	}
	
	hideUi();
}

function detachUI() {
	const styleTag = document.querySelector("#harvest-tool-modal-style");
	if (styleTag) {
		styleTag.remove();
	}
}