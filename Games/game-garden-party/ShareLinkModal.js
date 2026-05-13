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

const copyIconSVG = `
<svg width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M40.5957 33.8926H63.9287C64.82 33.8926 65.7024 34.0666 66.5254 34.4043C67.3484 34.742 68.0957 35.2372 68.7246 35.8604C69.9945 37.1186 70.7061 38.8233 70.7061 40.5986V63.7148C70.7061 64.5941 70.5313 65.4654 70.1914 66.2783C69.8516 67.0911 69.3534 67.8301 68.7246 68.4531C67.4543 69.7117 65.7292 70.4209 63.9287 70.4209H40.5957C38.7952 70.4209 37.0701 69.7117 35.7998 68.4531C34.5299 67.1949 33.8184 65.4901 33.8184 63.7148V40.5986C33.8184 38.8233 34.5299 37.1186 35.7998 35.8604C37.0701 34.6018 38.7952 33.8926 40.5957 33.8926ZM23.3125 13.5791H46.6445C52.1999 13.5791 56.663 18.0138 56.6631 23.4951V25.4219C56.6631 26.005 56.4297 26.5662 56.0107 26.9814C55.5913 27.397 55.02 27.6328 54.4229 27.6328C53.8256 27.6328 53.2545 27.3971 52.835 26.9814C52.4159 26.5662 52.1817 26.0051 52.1816 25.4219V23.4951C52.1815 20.4365 49.7099 18.0003 46.6455 18H23.3125C20.2478 18 17.7755 20.4363 17.7754 23.4951V46.6123C17.7755 49.6711 20.2478 52.1074 23.3125 52.1074H25.2568C25.854 52.1075 26.4253 52.3422 26.8447 52.7578C27.2637 53.173 27.497 53.7343 27.4971 54.3174C27.4971 54.9007 27.2639 55.4626 26.8447 55.8779C26.4253 56.2935 25.854 56.5283 25.2568 56.5283H23.3125C17.7571 56.5283 13.2941 52.0936 13.2939 46.6123V23.4951C13.2941 18.0138 17.7571 13.5791 23.3125 13.5791Z" fill="#F7F0E7" stroke="#286535" stroke-width="2"/>
</svg>

`;

const shareIconSVG = `
<svg width="54" height="60" viewBox="0 0 54 60" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M34.9707 48.8601L15.9022 38.1326C14.3348 39.3351 12.3789 40.059 10.2522 40.0817C5.03215 40.1376 0.747552 35.9486 0.690188 30.7331C0.632783 25.5175 4.82422 21.2378 10.0443 21.1819C12.0528 21.1604 13.9228 21.7673 15.4668 22.8194L34.5955 11.5084C34.4877 10.9547 34.4283 10.3837 34.4219 9.79975C34.3645 4.58421 38.5559 0.30447 43.7758 0.248636C48.9958 0.192781 53.2805 4.38171 53.3381 9.59715C53.3953 14.8128 49.204 19.0925 43.9839 19.1484C41.4474 19.1756 39.1318 18.2004 37.4147 16.5923L19.0552 27.4485C19.4009 28.4127 19.5944 29.4495 19.6063 30.5305C19.6166 31.4707 19.4889 32.3806 19.242 33.2407L37.6318 43.5863C39.3199 41.8962 41.6458 40.8396 44.2222 40.8119C49.4424 40.7562 53.727 44.9452 53.7843 50.1605C53.8417 55.3762 49.6503 59.656 44.4302 59.7117C39.2102 59.7678 34.9256 55.5788 34.8682 50.3631C34.8626 49.8522 34.8977 49.3499 34.9707 48.8601Z" fill="#F7F0E7"/>
</svg>
`;

const shareLinkModalStyle = `
    #ui-invite-link {
      display: flex;
      position: fixed;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      z-index: 9999;
    }
    
    .invite-link-modal {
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
        
        .close-btn[data-mode="default"] {
          display: flex;
        }

        .close-btn[data-mode="journal"] {
          display: none !important;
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
        box-sizing: border-box;
        color: var(--brown-100);
        font-weight: 700;
        line-height: 100%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        position: relative;
        gap: 20px;
      }
      
      .body[data-mode="default"] {
        padding: 16px 42px 42px 42px;
      }

      .body[data-mode="journal"] {
        justify-content: center;
        padding: 16px 64px 78px 64px;
      }

      .url-label {
        font-size: 32px;
        font-weight: 700;
        color: white;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-family: var(--default-font-family);
      }
      
      .url-input {
        width: 100%;
        height: 64px;
        font-weight: 400;
        font-size: 40px;
        padding: 10px;
        border-radius: 8px;
        box-sizing: border-box;
        font-family: var(--default-font-family);
        background: #F7F0E71A;
        color: var(--brown-100);
        border: 2px solid transparent;
        transition: border-color 0.3s ease;
        outline: none;
        text-align: center;
      }
      
      .url-input:focus {
        border-color: #42A959;
      }
      
      .button-container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
        align-items: center;
      }
      
      .copy-btn {
        background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
        border: 4px solid var(--Shops-Green-600, #358747);
        border-bottom: none;
        box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
        -webkit-text-stroke: 5px #286535;
        height: 96px;
        width: 80%;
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
      
      .share-btn {
        background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
        border: 4px solid #239ACB;
        border-bottom: none;
        box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
        -webkit-text-stroke: 5px #1A7498;
        height: 96px;
        width: 80%;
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

const inviteLinkModalHtml = `
    <div id="invite-link-modal" class="invite-link-modal">
      <section class="header">
        <span class="text">Share Invite Link</span>
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
        <span class="url-label">CODE</span>
        <input type="text" class="url-input" id="invite-url-input" readonly>
        <div class="button-container">
            <span id="copy-url-btn" class="copy-btn">
              <span class="copy-icon" style="margin-right: 15px;">${copyIconSVG}</span>
              COPY CODE
            </span>
          <span id="share-link-btn" class="share-btn">
            <span class="share-icon" style="margin-right: 15px;">${shareIconSVG}</span>
            SHARE CODE
          </span>
        </div>
      </section>
    </div>
`;

let game;
let player;
let inputManager;
let buttonClickAudio;

let modal;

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
function showInviteLinkModal(inviteLink, data = undefined) {

    let parent = data?.parent;
    const mode = data?.mode ?? "default";
    let element = undefined;

    if ( !modal ) {

      if (!parent) {
        element = document.createElement("div");
        element.id = "ui-invite-link";
        element.classList.add("hud");
        element.classList.add("modal");
        element.innerHTML = inviteLinkModalHtml;

        modal = element.querySelector("#invite-link-modal");
        
        // Set height based on mobile/desktop
        const height = globalThis.isMobile ? '500px' : '400px';
        element.style.height = height;

      } else {
        parent.innerHTML = inviteLinkModalHtml;
        modal = parent.querySelector("#invite-link-modal");
      }

    }

    const style = document.createElement("style");
    style.id = "share-link-modal-style";
    style.textContent = shareLinkModalStyle;
    document.head.appendChild(style);

    const urlInput = modal.querySelector("#invite-url-input");
    const copyBtn = modal.querySelector("#copy-url-btn");
    const shareBtn = modal.querySelector("#share-link-btn");
    const body = modal.querySelector(".body");
    const closeBtn = modal.querySelector(".close-btn");

    body.dataset.mode = mode;
    closeBtn.dataset.mode = mode;

    urlInput.value = inviteLink;

    // Hide share button on desktop
    if (!globalThis.isMobile) {
        shareBtn.style.display = 'none';
    }

    closeBtn.addEventListener("click", () => {
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        hideInviteLinkModal();
        EventBus.instance.send("toggle-settings", { toggle: true });
    });

    copyBtn.addEventListener("click", () => {
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        navigator.clipboard.writeText(inviteLink).then(() => {
            console.log("Invite link copied to clipboard");
        }).catch(err => {
            console.error("Failed to copy invite link:", err);
        });
    });

    if (shareBtn) {
        shareBtn.addEventListener("click", () => {
            if (!globalThis.getMute()) {
                buttonClickAudio?.stop();
                buttonClickAudio?.play();
            }
            if (navigator.share) {
                navigator.share({
                    title: 'Garden Party Invite',
                    text: '🌱 Come join my garden party! Let\'s grow some amazing plants together!',
                    url: inviteLink
                });
            }
        });
    }

    if ( element ) globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });
    if ( mode === 'default' ) EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
}

function hideInviteLinkModal() {
    const element = document.getElementById("ui-invite-link");
    const style = document.getElementById("share-link-modal-style");
    
    if (element) {
        element.remove();
    }
    if (style) {
        style.remove();
    }
    if (modal) {
      modal.remove();
      modal = undefined;
    }
    
    EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 2 });
}

function detachUI() {
    const styleTag = document.querySelector("#share-link-modal-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

async function loadAudio() {
    const buttonClick = await globalThis.loadSound("SFX_BUTTON_CLICK_SETTINGS", "UI_2_3", "sfx", false);
    buttonClickAudio = buttonClick;
}

globalThis.showInviteLinkModal = showInviteLinkModal;
globalThis.hideInviteLinkModal = hideInviteLinkModal;