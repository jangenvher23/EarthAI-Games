const dialogueOptionsStyle = `
    #ui-dialogue-options {
      display: flex;
      justify-content: center;
      position: absolute;
      width: 526px;
      height: fit-content;
      top: 60%;
      left: 70%;
      transform: translate(-50%, -50%);
    }

    .dialogue-options {
      display: flex;
      row-gap: 16px;
      height: 100%;
      width: 100%;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      pointer-events: all;
      
      
      .option {
        display: flex;
        height: 46px;
        background: linear-gradient(90deg, rgba(31, 23, 20, 0) 0%, rgba(31, 23, 20, 0.28) 10%, rgba(31, 23, 20, 0.4) 50%, rgba(31, 23, 20, 0.28) 90%, rgba(31, 23, 20, 0) 100%);
        color: var(--brown-100);
        -webkit-text-stroke: var(--stroke-dark-800);
        paint-order: var(--paint-fill-outer-stroke);
        box-sizing: border-box;
        flex-shrink: 0;
        cursor: pointer;
        justify-content: flex-start;
        align-items: center;
        font-weight: 700;
        line-height: 100%;
        font-size: 32px;
        padding: 4px 20px;
        text-align: center;
        white-space: nowrap;
        
        .option-content {
          display: flex;
          flex-direction: row;
          transition: margin-left 0.3s ease;
          box-sizing: border-box;
          align-items: center;
        }
        
        .number {
          display: none;
          font-family: var(--default-font-family);
          color: var(--Yellow-300, #FFDA7A);
        }

        .arrow {
          width: 48px;
          height: 48px;
         
        }
        
        .text {
          font-family: var(--default-font-family);
        }
      }
      
      .option:hover {
        background: linear-gradient(90deg, rgba(31, 23, 20, 0) 0%, rgba(31, 23, 20, 0.56) 10%, rgba(31, 23, 20, 0.8) 50%, rgba(31, 23, 20, 0.56) 90%, rgba(31, 23, 20, 0) 100%);
        
        .option-content {
          margin-left: 20px;
        }
      }
    }
`;

const dialogueOptionsMainHtml = `
    <div id="dialogue-options" class="dialogue-options">
    </div>
`

const dialogueOptionHtml = `
    <div class="option-content">
      <span class="number">#1</span>
      <svg class="arrow" viewBox="0 0 128 128" fill="none">
        <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"/>
        <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"/>
        <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"/>
      </svg>
      <span class="text">["I want to sell my inventory"]</span>
    </div>
`;
const optionClass = "option";

const dialogueOptionsUi = {
    main: undefined,
}

let dialogueChoices;
let eventPerChoice;
let targetObject;

let scene;

let buttonClickAudio;
let openUiAudio;

const eventListeners = [];

// Called only once when the behavior is instantiated
this.init = function(_game) {
    scene = _game.scene;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
    loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI()
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("show-dialogue-options", showDialogueOptionsEvent);
    EventBus.instance.subscribe("hide-dialogue-options", hideDialogueOptionsEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("show-dialogue-options", showDialogueOptionsEvent);
    EventBus.instance.unsubscribe("hide-dialogue-options", hideDialogueOptionsEvent);
}

function showDialogueOptionsEvent(event, data) {
    dialogueChoices = data.choices;
    eventPerChoice = data.eventPerChoice;
    targetObject = scene.getObjectByProperty('uuid', data.targetUuid);
    createDialogueChoices();
}

function hideDialogueOptionsEvent(event, data) {
    toggleDialogueUI(false);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-dialogue-options";
    element.classList.add("hud");
    element.innerHTML = dialogueOptionsMainHtml;

    // Store UI
    dialogueOptionsUi.main = element.querySelector(".dialogue-options");
    dialogueOptionsUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = dialogueOptionsUi.main.id;
    });
    dialogueOptionsUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    // Hud Container
    globalThis.registerHudElement(element.id, element, { isVerticalCentered: true, isHorizontalCentered: true, anchor: "left top" });

    // Stlye
    const style = document.createElement("style");
    style.id = "dialogue-options-style";
    style.textContent = dialogueOptionsStyle;
    document.head.appendChild(style);

    toggleDialogueUI(false);
}

function removeElementListeners() {
  if (eventListeners.length <= 0)
    return;

  for (let i = 0; i < eventListeners.length; i++) {
    const data = eventListeners[i];
    const element = data.element;
    const event = data.event;

    element.removeEventListener(event, data.action);
  }
  eventListeners.length = 0;
}

function createDialogueChoices() {
    removeElementListeners();
    dialogueOptionsUi.main.replaceChildren();

    const optionsLength = dialogueChoices.length + 1;
    for (let i = 0; i < optionsLength; i++) {
        const option = document.createElement("div");
        option.classList.add(optionClass);
        option.innerHTML = dialogueOptionHtml;

        const number = option.querySelector(".number");
        const text = option.querySelector(".text");

        number.textContent = `#${i+1}`;
        if (i < optionsLength - 1) {
            text.textContent = `["${dialogueChoices[i]}"]`;
            const eventChoice = eventPerChoice[i];
            const onClick = () => {
              buttonClickAudio?.stop();
              buttonClickAudio?.play();
              targetObject.dispatchEvent({ type: eventChoice });
            }
            option.addEventListener("click", onClick);
            eventListeners.push({
              element: option,
              event: "click",
              action: onClick
            })
        } else {
            text.textContent = '["Nevermind"]';
            const onClick = () => {
              buttonClickAudio?.stop();
              buttonClickAudio?.play();
              targetObject.dispatchEvent({ type: "exit-conversation" });
              toggleDialogueUI(false);
            }
            option.addEventListener("click", onClick);
            eventListeners.push({
              element: option,
              event: "click",
              action: onClick
            })
        }
        dialogueOptionsUi.main.appendChild(option);
    }

    toggleDialogueUI(true);
}

function toggleDialogueUI(toggle) {
    dialogueOptionsUi.main.style.display = toggle ? "flex" : "none";
    if (toggle) {
      openUiAudio?.stop();
      openUiAudio?.play();
    }
}

function detachUI(){
    const styleTag = document.querySelector('#dialogue-options-style');
  if (styleTag)
    styleTag.remove();
}
//#endregion

async function loadAudio() {
  const [
        buttonClick,
        openUi,
    ] = await Promise.all([
        globalThis.loadSound("SFX_BUTTON_CLICK_DIALOGUE_OPTIONS", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_DIALOGUE_OPTIONS", "UI_2_4", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
}
