const aiLoadingStyle = `
    #ui-ai-loading {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      justify-content: center;
      align-items: center;
      width: 236px;
      height: 106px;
      pointer-events: none;
      z-index: 9999;
      transform-origin: center;
    }

    .ai-loading {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      transform: scale(0.65);
    }

    .ai-loading .ai-icon {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 64px;
      height: 64px;
      stroke: #5C524E;
      stroke-width: 5px;
    }

    .ai-loading .generating-text {
      font-family: var(--default-font-family);
      font-size: 22px;
      margin-top: 6px;
      color: #F7F0E7;
      -webkit-text-stroke: 3px #5C524E;
      paint-order: var(--paint-fill-outer-stroke);
    }
`;



const aiLoadingHtml = `
    <div id="ai-loading" class="ai-loading">
      <svg class="ai-icon" viewBox="0 0 128 128" fill="none">
        <path d="M51.451 37.4678C52.3658 33.7619 57.6342 33.7619 58.549 37.4678C62.4541 53.2865 74.8051 65.6374 90.6237 69.5425C94.3296 70.4574 94.3296 75.7257 90.6237 76.6406C74.8051 80.5457 62.4541 92.8966 58.549 108.715C57.6342 112.421 52.3658 112.421 51.451 108.715C47.5459 92.8966 35.1949 80.5457 19.3763 76.6406C15.6704 75.7257 15.6704 70.4574 19.3763 69.5425C35.1949 65.6374 47.5459 53.2865 51.451 37.4678Z" fill="#F7F0E7"/>
        <path d="M90.8706 12.6258C91.4195 10.4022 94.5805 10.4022 95.1294 12.6258C97.4725 22.1169 104.883 29.5275 114.374 31.8706C116.598 32.4195 116.598 35.5805 114.374 36.1294C104.883 38.4725 97.4725 45.8831 95.1294 55.3742C94.5805 57.5978 91.4195 57.5978 90.8706 55.3742C88.5275 45.8831 81.1169 38.4725 71.6258 36.1294C69.4022 35.5805 69.4022 32.4195 71.6258 31.8706C81.1169 29.5275 88.5275 22.1169 90.8706 12.6258Z" fill="#F7F0E7"/>
      </svg>
      <span class="generating-text">Generating...</span>
    </div> 
`
let inputManager

// Attributes
let textInterval;

let aiLoadingUi;
let generatingText;
let generateTextInterval;

const BASE_TEXT = "Generating";
const MAX_DOT_COUNT = 3;
let dotCount = 0;

this.init = function(game) {
    inputManager = game.inputManager;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    textInterval = this.attributes.textInterval;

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
    EventBus.instance.subscribe("toggle-ai-loading", onToggleAiLoadingEvent)
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-ai-loading", onToggleAiLoadingEvent);
}

function onToggleAiLoadingEvent(event, data) {
    const { toggle } = data;
    toggleAiLoading(toggle);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-ai-loading";
    element.classList.add("crucial-info");
    element.innerHTML = aiLoadingHtml;

    aiLoadingUi = element.querySelector("#ai-loading");
    generatingText = element.querySelector(".generating-text");
    
    //globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });
    document.body.appendChild(element);
    toggleAiLoading(false);
    
    const style = document.createElement("style");
    style.id = "ai-loading-style";
    style.textContent = aiLoadingStyle;
    document.head.appendChild(style);
}

function toggleAiLoading(toggle) {
    aiLoadingUi.style.display = toggle ? "flex" : "none";
    if (toggle)
        activateGeneratingInterval();
    else
        deactiveGeneratingInterval();
    EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 2 });
}

function activateGeneratingInterval() {
    dotCount = 0;
    generateTextInterval = setInterval(() => {
        const dots = ".".repeat(dotCount);
        generatingText.textContent = `${BASE_TEXT}${dots}`;
        dotCount = (dotCount + 1) % (MAX_DOT_COUNT + 1);
    }, textInterval);
}

function deactiveGeneratingInterval() {
    if (!generateTextInterval)
        return;

    clearInterval(generateTextInterval);
}

function detachUI() {
    const styleTag = document.querySelector("#ai-loading-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion
