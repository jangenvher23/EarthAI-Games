const dialogueBoxStyle = `
    #ui-dialogue-box {
      display: flex;
      justify-content: center;
      position: absolute;
      min-height: 42px;
    }

    .dialogue-box {
        display: flex;
        justify-content: center;
        align-items: center;
        background: linear-gradient(90deg, rgba(31, 23, 20, 0) 0%, rgba(31, 23, 20, 0.28) 10%, rgba(31, 23, 20, 0.4) 50%, rgba(31, 23, 20, 0.28) 90%, rgba(31, 23, 20, 0) 100%);
        min-height: 42px;
        max-width: 955px;
        white-space: normal;
        word-break: break-word;
        
        .dialogue-text {
          justify-content: center;
          align-items: center;
          padding: 4px 40px;
          box-sizing: border-box;
          font-family: var(--default-font-family);
          color: var(--brown-100);
          -webkit-text-stroke: var(--stroke-dark-800);
          paint-order: var(--paint-fill-outer-stroke);
          font-size: 28px;
          font-weight: 700;
          letter-spacing: 2px;
          height: 100%;
          text-align: center;
        }
        
        .playcoin {
          display: inline-block;
          width: 36px;
          height: 36px;
        }
        
        .price {
          font-family: var(--default-font-family);
          color: #FFC222;
          font-size: 30px;
        }

        .crop-request {
          font-family: var(--default-font-family);
          color: #DF41B0;
        }
    }
`;

const dialogueBoxHtml = `
    <div id="dialogue-box" class="dialogue-box">
        <span class="dialogue-text">You're not holding anything</span>
    </div>
`;

let scene;
let object;

let textDisplay;
let flip;
let xOffset;
let yOffset;
let zOffset;
let xScale;
let yScale;
let zScale;
let typeSpeed;

let cssObj;

let autoHideTime = 0;
let currTime = 0;

// Typewriter effect
let beginType = false;
let goalTextDump = undefined;
let typeLength = 0;

let onTypeFinishedDelay = 0;
let onTypeFinish = undefined;
let typeFinished = false;
let startOnFinish = false;

let formatIndex = 0;
let formatChild = undefined;
let dumpFinished = false;
let typedInstant = false;

let typewriterAudio;

const dialogueBoxUi = {
    main: undefined,
    dialogueText: undefined
}

// Called only once when the behavior is instantiated
this.init = function(game) {
    scene = game.scene;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    textDisplay = this.attributes.textDisplay;
    flip = this.attributes.flip;
    xOffset = this.attributes.xOffset;
    yOffset = this.attributes.yOffset;
    zOffset = this.attributes.zOffset;
    xScale = this.attributes.xScale;
    yScale = this.attributes.yScale;
    zScale = this.attributes.zScale;
    typeSpeed = this.attributes.typeSpeed;
    onTypeFinishedDelay = this.attributes.onTypeFinishedDelay;

    setEventListeners();
    draw3DUI();
    loadAudio();
}

// Called every frame to update the behavior
this.update = function(deltaTime) {
    // For Type Writer Effect
    if (beginType) {
        currTime += deltaTime;
        if (currTime >= typeSpeed)
            type();
        return;
    }


    // For the delay after typing an instant
    if (typedInstant) {
        currTime += deltaTime;
        if (currTime >= typeSpeed) {
            typedInstant = false;
            evaluateTextDump();
        }
        return;
    }

    // For the delay before hiding the dialogue box once the dump is finished
    if (autoHideTime > 0 && dumpFinished) {
        currTime += deltaTime;
        
        if (currTime >= autoHideTime) {
            currTime = 0;
            autoHideTime = 0;
            toggleDialogueUI(false);
            startOnFinish = true;
            dumpFinished = false;
        }
        return;
    }

    // For the delay after the dialogue box is hidden to execute the onTypeFinish function
    if (startOnFinish) {
        currTime += deltaTime;

        if (currTime >= onTypeFinishedDelay) {
            currTime = 0;
            onTypeFinishedDelay = 0;
            startOnFinish = false;
            if (onTypeFinish)
                onTypeFinish();
        }
    }
}


// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
    detachUI();
}

//#region
function setEventListeners() {
    object.addEventListener("toggle-dialogue-box", toggleDialogueBoxEvent);
}

function removeEventListeners() {
    object.removeEventListener("toggle-dialogue-box", toggleDialogueBoxEvent);
}

function toggleDialogueBoxEvent(event) {
    const playCashModal = document.querySelector('#currency-shop');
    const avatarCustomModal = document.querySelector('#avatar-customization');

    const playCashModalActive = playCashModal && playCashModal.style.display === 'flex';
    const avatarCustomModalActive = avatarCustomModal && avatarCustomModal.style.display === 'flex';

    if (playCashModalActive || avatarCustomModalActive) {
        return;
    } 
    // Above code is added to block dialogues + (opening shopUI and sellUI) when currency shop + avatar custimization is open
    const { toggle, textDump, autoHide, onStart, onFinish } = event;
    onTypeFinish = onFinish;
    beginType = false;
    if (onStart)
        onStart();
    toggleDialogueUI(toggle);
    if (toggle)
        setTextDump(textDump);
    if (autoHide > 0)
        setAutoHide(autoHide);
}
//#endregion

//#region 3D UI
function draw3DUI() {
    const div = document.createElement('div');
    div.id = "ui-dialogue-box";
    div.classList.add("css-obj");
    div.innerHTML = dialogueBoxHtml;

    dialogueBoxUi.main = div.querySelector("#dialogue-box");
    dialogueBoxUi.dialogueText = dialogueBoxUi.main.querySelector(".dialogue-text");
    dialogueBoxUi.dialogueText.innerHTML = textDisplay; // Text to be displayed

    cssObj = new CSS3DSprite(div); 
    object.add(cssObj);

    globalThis.registerWorldSpaceElement(cssObj);

    cssObj.scale.set(xScale, yScale, zScale);
    cssObj.position.set(xOffset, yOffset, zOffset);
    cssObj.rotation.copy(object.rotation);

    toggleDialogueUI(false);

    if (flip)
        cssObj.rotation.y *= -1;

    if (document.querySelector("#dialogue-box-style"))
        return;

    const style = document.createElement("style");
    style.id = "dialogue-box-style";
    style.textContent = dialogueBoxStyle;
    document.head.appendChild(style);
}

function toggleDialogueUI(toggle) {
    cssObj.visible = toggle;
    typewriterAudio?.stop();
}

function setTextDump(textDump) {
    goalTextDump = structuredClone(textDump);
    typedInstant = false;
    startOnFinish = false;
    dumpFinished = false;
    dialogueBoxUi.dialogueText.innerHTML = "";

    typewriterAudio?.stop();
    typewriterAudio?.play();
    evaluateTextDump();
}

function evaluateTextDump() {
    if (goalTextDump.length <= 0) {
        dumpFinished = true;
        typewriterAudio?.stop();
        return;
    }

    currTime = 0;
    const dumpData = goalTextDump[0];
    switch (dumpData.type) {
        
        case "instant-text":
            typeInstant(dumpData.data);
            break;
        case "formatted-text":
            typeFormatted(dumpData.data);
        case "plain-text":
            setTypeData(dumpData.data);
            break;
    }

    goalTextDump.shift();
}

function type() {
    if (goalText && typeLength < goalText?.length) {
        let char = goalText.charAt(typeLength++);

        if (!formatChild)
            dialogueBoxUi.dialogueText.innerHTML += char;
        else 
            formatChild.textContent += char;
    } else {
        beginType = false;
        goalText = undefined;
        typeFinished = true;
        formatChild = undefined;
        typeLength = 0;
        formatIndex = 0;
        evaluateTextDump();
    }
    currTime = 0;
}

function typeInstant(data) {
    dialogueBoxUi.dialogueText.innerHTML += data.instant;
    typedInstant = true;
}

function typeFormatted(data) {
    dialogueBoxUi.dialogueText.innerHTML += data.format.tag;
    formatChild = dialogueBoxUi.dialogueText.querySelector(`${data.format.selector}`);
}

function setTypeData(data) {
    goalText = data.text.toString();
    beginType = true;
    typeFinished = false;
    typeLength = 0;
    currTime = typeSpeed; // Set To Type Speed to type the first character immediately
}


function setAutoHide(time){
    currTime = 0;
    autoHideTime = time;
    typeFinished = false;
}

function detachUI() {
    scene.remove(cssObj);
    cssObj.element.remove();
    
    cssObj.element = null;
    cssObj = null;

    if (!document.querySelector("#dialogue-box-style"))
        return;

    const styleTag = document.querySelector('#dialogue-box-style');
    if (styleTag)
        styleTag.remove();
}
//#endregion

async function loadAudio() {
    typewriterAudio = await globalThis.loadSound(`SFX_TYPEWRITER_${object.uuid}`, "Text_2", "sfx", true);
}
