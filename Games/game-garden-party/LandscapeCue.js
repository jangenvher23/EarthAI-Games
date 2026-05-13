const landscapeCueStyle = `
    #ui-landscape-cue {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%
    }
    
    .landscape-cue {
      position: relative;
      display: flex;
      width: 100%;
      height: 100%;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      letter-spacing: 1.5px;
      pointer-events: none;
      transition: transform 1s ease;
      
      .rotate-group {
        display: flex;
        flex-direction: column;
        row-gap: 128px;
        justify-content: center;
        align-items: center;
        position: absolute;
        width: 592px;
        height: 740px;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        
        .phone-group {
          position: relative;
          display: flex;
          width: 476px;
          height: 348px;
          justify-content: center;
          align-items: center;
          
          .phone {
            position: absolute;
            display: flex;
            width: 168px;
            height: 300px;
            transform-origin: center center;
          }
          
          .phone.rotator {
            -webkit-animation: phoneRotation 2s ease infinite
          }
          
          .phone.shadow {
            opacity: 0.2;
          }
          
          .action-rotate {
            display: flex;
            position: absolute;
            width: 128px;
            height: 128px;
          }
          
          .action-rotate.up-right {
            top: 0;
            right: 0;
            transform-origin: right top;
          }
          
          .action-rotate.down-left {
            bottom: 0;
            left: 0;
            transform-origin: center center;
            transform: rotate(180deg);
          }
        }
        
        .rotate-text {
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          width: 740px;
          height: 116px;
          font-family: var(--default-font-family);
          color: #1A7498;
          font-weight: 700;
          font-size: 48px;
          line-height: 100%;
        }
      }
    }

    .landscape-cue.active {
      display: flex;
    }
    
    .landscape-cue.inactive {
      display: none;
    }
`;

const landscapeCueHtml = `
    <div id="landscape-cue" class="landscape-cue active">
      <div class="rotate-group">
        <section class="phone-group">
          <svg class="phone rotator" viewBox="0 0 168 300" fill="none">
            <path d="M20 8.00001L20 1.29386e-05L148 1.74846e-06L148 8L20 8.00001ZM7.99998 20L8 280C8 286.627 13.3726 292 20 292L148 292C154.627 292 160 286.627 160 280L160 20C160 13.3726 154.627 8 148 8L148 1.74846e-06C158.873 7.9791e-07 167.719 8.67645 167.993 19.4834L168 20L168 280C168 291.046 159.046 300 148 300L20 300L19.4834 299.993C8.67647 299.719 -7.9791e-07 290.873 -1.74846e-06 280L-2.44784e-05 20C-2.54289e-05 9.12703 8.67644 0.280867 19.4834 0.00684892L20 1.29386e-05L20 8.00001C13.3726 8.00001 7.99997 13.3726 7.99998 20Z" fill="#124D66"/>
            <rect x="149" y="260" width="130" height="220" rx="2" transform="rotate(180 149 260)" fill="#124D66"/>
            <rect x="90" y="30" width="12" height="12" rx="6" transform="rotate(180 90 30)" fill="#124D66"/>
          </svg>
          <svg class="phone shadow" viewBox="0 0 168 300" fill="none">
            <path d="M20 8.00001L20 1.29386e-05L148 1.74846e-06L148 8L20 8.00001ZM7.99998 20L8 280C8 286.627 13.3726 292 20 292L148 292C154.627 292 160 286.627 160 280L160 20C160 13.3726 154.627 8 148 8L148 1.74846e-06C158.873 7.9791e-07 167.719 8.67645 167.993 19.4834L168 20L168 280C168 291.046 159.046 300 148 300L20 300L19.4834 299.993C8.67647 299.719 -7.9791e-07 290.873 -1.74846e-06 280L-2.44784e-05 20C-2.54289e-05 9.12703 8.67644 0.280867 19.4834 0.00684892L20 1.29386e-05L20 8.00001C13.3726 8.00001 7.99997 13.3726 7.99998 20Z" fill="#124D66"/>
            <rect x="149" y="260" width="130" height="220" rx="2" transform="rotate(180 149 260)" fill="#124D66"/>
            <rect x="90" y="30" width="12" height="12" rx="6" transform="rotate(180 90 30)" fill="#124D66"/>
          </svg>
          <svg class="action-rotate up-right" viewBox="0 0 128 128" fill="none">
            <path d="M40.6789 52.5226C45.8036 51.5268 50.9546 51.7814 56.1319 53.2863C61.3091 54.7913 65.8843 57.5303 69.8574 61.5034C74.8521 66.4981 78.0209 72.353 79.3637 79.0683C80.7065 85.7836 80.1999 92.3837 77.844 98.8685C77.3619 100.949 77.1046 103.032 77.0719 105.119C77.0386 107.205 77.7269 108.952 79.1367 110.362C80.6685 111.894 82.5663 112.194 84.8304 111.261C87.0945 110.329 88.6771 108.614 89.5781 106.114C93.5788 96.7858 94.7051 87.2352 92.9569 77.4623C91.2088 67.6894 86.7385 59.2068 79.5462 52.0145C74.3517 46.82 68.452 43.0965 61.8472 40.8441C55.2424 38.5917 48.5722 37.7699 41.8364 38.3788L50.8132 29.4021C52.1563 28.0589 52.8358 26.4684 52.8517 24.6304C52.8676 22.7938 52.182 21.1819 50.7948 19.7948C49.4748 18.4748 47.9022 17.8285 46.0769 17.8557C44.251 17.8835 42.6664 18.569 41.3233 19.9122L19.9015 41.334C18.4903 42.7451 17.7752 44.3673 17.756 46.2006C17.7368 48.0352 18.3848 49.6102 19.7 50.9254L40.6777 71.9031C42.0596 73.285 43.6692 73.9643 45.5065 73.941C47.3439 73.919 48.9708 73.1998 50.3874 71.7832C51.7353 70.4353 52.4144 68.8485 52.4248 67.0227C52.4358 65.1976 51.7504 63.5941 50.3685 62.2123L40.6789 52.5226Z" fill="#124D66"/>
          </svg>
          <svg class="action-rotate down-left" viewBox="0 0 128 128" fill="none">
            <path d="M40.6789 52.5226C45.8036 51.5268 50.9546 51.7814 56.1319 53.2863C61.3091 54.7913 65.8843 57.5303 69.8574 61.5034C74.8521 66.4981 78.0209 72.353 79.3637 79.0683C80.7065 85.7836 80.1999 92.3837 77.844 98.8685C77.3619 100.949 77.1046 103.032 77.0719 105.119C77.0386 107.205 77.7269 108.952 79.1367 110.362C80.6685 111.894 82.5663 112.194 84.8304 111.261C87.0945 110.329 88.6771 108.614 89.5781 106.114C93.5788 96.7858 94.7051 87.2352 92.9569 77.4623C91.2088 67.6894 86.7385 59.2068 79.5462 52.0145C74.3517 46.82 68.452 43.0965 61.8472 40.8441C55.2424 38.5917 48.5722 37.7699 41.8364 38.3788L50.8132 29.4021C52.1563 28.0589 52.8358 26.4684 52.8517 24.6304C52.8676 22.7938 52.182 21.1819 50.7948 19.7948C49.4748 18.4748 47.9022 17.8285 46.0769 17.8557C44.251 17.8835 42.6664 18.569 41.3233 19.9122L19.9015 41.334C18.4903 42.7451 17.7752 44.3673 17.756 46.2006C17.7368 48.0352 18.3848 49.6102 19.7 50.9254L40.6777 71.9031C42.0596 73.285 43.6692 73.9643 45.5065 73.941C47.3439 73.919 48.9708 73.1998 50.3874 71.7832C51.7353 70.4353 52.4144 68.8485 52.4248 67.0227C52.4358 65.1976 51.7504 63.5941 50.3685 62.2123L40.6789 52.5226Z" fill="#124D66"/>
          </svg>
        </section>
        <span class="rotate-text">PLEASE ROTATE YOUR DEVICE TO LANDSCAPE VIEW</span>
      </div>
    </div>
`

let bgImage;

let inputManager

let loginFinished = false;

this.init = function(game) {
    inputManager = game.inputManager;

    bgImage = this.attributes.bgImage;

    globalThis.landscapeBlocker = false;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    window.addEventListener("resize", evaluateOrientation);
    window.addEventListener("orientationchange", evaluateOrientation);
    EventBus.instance.subscribe("login.finished", onLoginFinished);
}

function removeEventListeners() {
    window.removeEventListener("resize", evaluateOrientation);
    window.removeEventListener("orientationchange", evaluateOrientation);
    EventBus.instance.unsubscribe("login.finished", onLoginFinished);
}

function onLoginFinished() {
    loginFinished = true;
}
//#endregion

let landscapeCueUi;

//Added inputs blocker to avoid ui controls appearing, camera rotation on portrait mode
function blockInputs(enabled) {
    if (!landscapeCueUi) return;
    if (enabled) {
        landscapeCueUi.style.pointerEvents = "auto";
        const h = e => { e.preventDefault(); e.stopImmediatePropagation(); };
        landscapeCueUi._blockHandler = h;
        ["pointerdown","pointermove","pointerup","touchstart","touchmove","touchend","mousedown","mousemove","mouseup"].forEach(ev=>{
            landscapeCueUi.addEventListener(ev, h, { capture: true, passive: false });
        });
    } else {
        landscapeCueUi.style.pointerEvents = "none";
        const h = landscapeCueUi._blockHandler;
        if (h) {
            ["pointerdown","pointermove","pointerup","touchstart","touchmove","touchend","mousedown","mousemove","mouseup"].forEach(ev=>{
                landscapeCueUi.removeEventListener(ev, h, { capture: true });
            });
            landscapeCueUi._blockHandler = null;
        }
    }
}

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-landscape-cue";
    element.classList.add("landscape-cue-screen");
    element.innerHTML = landscapeCueHtml;

    landscapeCueUi = element.querySelector("#landscape-cue");
    landscapeCueUi.style.background = `url("${bgImage}")`
    landscapeCueUi.style.backgroundSize = "cover";
    landscapeCueUi.style.backgroundPosition = "center";
    landscapeCueUi.style.backgroundRepeat = "no-repeat";
    landscapeCueUi.classList.replace("active", "inactive");

    globalThis.appendToWrapperOnly(element); 

    // Add the children to hud elements
    const rotateGroup = element.querySelector(".rotate-group");
    globalThis.addToHudElementsOnly("rotate-group", rotateGroup, { isHorizontalCentered: true, isVerticalCentered: true, noChild: true, anchor: "left top", minScale: 0.4 });
    
    const style = document.createElement("style");
    style.id = "landscape-cue-style";
    style.textContent = landscapeCueStyle;
    document.head.appendChild(style);

    evaluateOrientation();
}

function evaluateOrientation() {
    if (!globalThis.isMobile)
      return;

    if (globalThis.isLandscape()) {
        landscapeCueUi.classList.replace("active", "inactive");
        blockInputs(false);
        if (loginFinished)
            inputManager.resume();
    } else {
        landscapeCueUi.classList.replace("inactive", "active");
        blockInputs(true);
        if (loginFinished)
            inputManager.pause();
    }
}

function detachUI() {
    const styleTag = document.querySelector("#landscape-cue-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion
