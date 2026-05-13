const snapshotStyle = `
  #ui-snapshot {
    display: flex;
    position: absolute;
    justify-content: center;
    align-items: center;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 820px;
    height: 676px;
    width: calc(820px * 1.35);   /* +35% width (ui/ux req)*/
    height: calc(676px * 1.15);  /* +15% height (ui/ux new req)*/
  }
  
  @media (max-width: 767px) and (orientation: portrait) {
    #ui-snapshot {
      width: 820px !important;
      height: 676px !important;
    }
  }

  .snapshot {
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
      height: 96px;
      width: 100%;
      border-top-left-radius: 28px;
      border-top-right-radius: 28px;
      border: 2px solid #1A4424;
      border-bottom: none;
      align-items: center;
      padding: 20px;
      box-sizing: border-box;
      column-gap: 12px;
      
      .text {
        font-size: 40px;
        font-weight: 700;
        font-family: var(--default-font-family);
        color: var(--brown-100);
        line-height: 100%;
        -webkit-text-stroke: 5px #1A4424;
        paint-order: stroke fill;
      }
      
      .close-btn {
        position: absolute;
        display: flex;
        justify-content: center;
        align-items: center;
        right: 12px;
        height: 56px;
        width: 56px;
        background: var(--red-gradient);
        cursor: pointer;
        border: 2px solid var(--Red-600, #A2453A);
        border-radius: 16px;
        box-shadow: var(--button-shadows-red);
        color: var(--brown-100);
        z-index: 1;
        padding: 6px;
        box-sizing: border-box;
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
      row-gap: 12px;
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
      
      .snapshot-caption {
        text-align: center;
        font-size: 36px;
        font-family: var(--default-font-family);
        font-weight: 700;
        color: #FFFFFF;
        margin-bottom: 12px;
      }
      
      .snapshot-frame {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        margin: 10px 0;
        border-radius: 15px;
        overflow: hidden;
        background: #342013;
        padding: 15px;
        box-sizing: border-box;
      }

      .snapshot-frame img {
        width: 100%;
        height: 100%;
        object-fit: fit;
        border-radius: 15px;
        display: block;
      }
        
      .snapshot-button {
        flex: 0 0 auto;
        padding: 24px 48px;
        font-size: 36px;
        min-height: 80px;
        width: 80%;
        max-width: 500px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 24px;
        font-family: var(--default-font-family);
        box-sizing: border-box;
        background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
        border: 4px solid var(--Shops-Green-600, #358747);
        border-bottom: none;
        box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
        -webkit-text-stroke: 5px #286535;
        color: #fff;
        cursor: pointer;
        margin: 0 auto;
      }
    }
  }
`;

const snapshotHtml = `
  <div id="snapshot" class="snapshot">
    <section class="header">
      <span class="text">Welcome back!</span>
      <div class="close-btn btn">
        <svg class="icon" viewBox="0 0 128 128" fill="none">
          <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
        </svg>
      </div>
    </section>
    
    <section class="body">
      <div class="snapshot-caption">Your garden grew since you last played!</div>
      
      <div class="snapshot-frame">
        <img id="snapshot-image" src="" alt="snapshot"/>
      </div>

      <div id="play-btn" class="snapshot-button">PLAY</div>
    </section>
  </div>     
`;

let inputManager;
let autoCloseTimeout;
let snapshotUi = { main: undefined, image: undefined };

this.init = function(_game) {
  inputManager = _game.inputManager;
}

this.onAdded = function() {
  drawUI();
  setEventListeners();
}

this.onRemoved = function() {
  detachUI();
  removeEventListeners();
}

function detachUI() {
  const styleTag = document.querySelector("#snapshot-style");
  if (styleTag) styleTag.remove();
}

function setEventListeners() {
  EventBus.instance.subscribe("toggle-snapshot", onToggleSnapshotEvent);
}
function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-snapshot", onToggleSnapshotEvent);
}

function onToggleSnapshotEvent(event, data) {
  const { toggle, image } = data;
  if (toggle && image) {
    snapshotUi.image.setAttribute("src", image);
  }
  toggleSnapshot(toggle);
}

function drawUI() {
  const element = document.createElement("div")
  element.id = "ui-snapshot";
  element.classList.add("hud");
  element.classList.add("modal");
  element.innerHTML = snapshotHtml;

  snapshotUi.main = element.querySelector("#snapshot");
  snapshotUi.image = element.querySelector("#snapshot-image");

  snapshotUi.main.querySelector(".close-btn").addEventListener("click", () => toggleSnapshot(false));
  snapshotUi.main.querySelector("#play-btn").addEventListener("click", () => toggleSnapshot(false));

  globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

  toggleSnapshot(false, true);

  const style = document.createElement("style");
  style.id = "snapshot-style";
  style.textContent = snapshotStyle;
  document.head.appendChild(style);
}

let delayInputPause;
function toggleSnapshot(toggle, onlyUi = false) {
  snapshotUi.main.style.display = toggle ? "flex" : "none";

  EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 1 });

  if (toggle) {
	delayInputPause = setTimeout(() => {
		inputManager.pause();
		globalThis.canInteract = false;
		EventBus.instance.send("touchControls:disable");
	}, 1000);

    const snapshot = globalThis.getLastSnapshot?.();
    if (snapshot) {
      snapshotUi.image.setAttribute("src", snapshot);
    }

    clearTimeout(autoCloseTimeout);
    autoCloseTimeout = setTimeout(() => {
      toggleSnapshot(false);
    }, 10000);

  } else {
	clearTimeout(delayInputPause);
    inputManager.resume();
    globalThis.canInteract = true;
	EventBus.instance.send("touchControls:enable");
  }
}