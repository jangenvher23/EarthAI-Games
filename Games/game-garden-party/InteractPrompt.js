
const interactPromptStyle = `
    #ui-interact-prompt {
      display: flex;
      justify-content: center;
      position: absolute;
      min-width: 283px;
      min-height: 77px;
    }

    .interact-prompt {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      align-items: flex-start;
      justify-content: center;
      pointer-events: all;
      box-sizing: border-box;
      flex-shrink: 0;
      font-weight: 400;
      font-size: 28px;
      row-gap: 8px;
      color: var(--brown-100);
      -webkit-text-stroke: var(--stroke-dark-800);
      paint-order: var(--paint-fill-outer-stroke);
      line-height: 100%;
      letter-spacing: 1.5px;
      
      .main-data {
        display: flex;
        flex-direction: row;
        column-gap: 9px;
        width: 100%;
        justify-content: center;
      }
      
      .action-data {
        display: flex;
        justify-content: space-evenly;
        align-items: flex-start;
        flex-direction: column;
        height: 76px;
        
        .name {
          font-family: var(--default-font-family);
        }

        .name.common {
          color: var(--brown-100, #F7F0E7);
        }

        .name.uncommon {
          color: var(--Green-400, #A4CD59);
        }

        .name.rare {
          color: var(--Shops-Blue-400, #71BBC4);
        }

        .name.legendary {
          color: var(--Shops-Yellow-400, #FCDB6E);
        }

        .name.mythical {
          color: var(--Red-500, #CA5649);
        }

        .name.divine {
          color: #FB9F4A;
        }

        .name.prismatic {
          color: var(--Shops-Purple-400, #A17BCD);
      }
        
        .action {
          font-family: var(--default-font-family);
          font-weight: 700;
          font-size: 36px;
        }
      }
      
      .button-prompt {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 76px;
        height: 76px;
        background: rgba(92, 82, 78, 0.8);
        border-radius: 100%;
        flex-shrink: 0;
        cursor: pointer;
      }
      
      .icon {
        width: 40px;
        height: 40px;
      }

      .mobile-icon {
        width: 48px;
        height: 48px;
      }
      
      .icon.active {
        display: flex;
      }
      
      .icon.inactive {
        display: none;
      }
    }
    
    .interactable-data {
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 66px;
      color: var(--brown-100);
      border-radius: 20px;
      box-sizing: border-box;
      line-height: 100%;
      font-weight: 700;
      
      .name {
        display: flex;
        align-items: center;
        font-family: var(--default-font-family);
        font-size: 36px;
        height: 43px;
        color: var(--brown-100);
      }

      .name.common {
        color: var(--brown-100, #F7F0E7);
      }

      .name.uncommon {
        color: var(--Green-400, #A4CD59);
      }

      .name.rare {
        color: var(--Shops-Blue-400, #71BBC4);
      }

      .name.legendary {
        color: var(--Shops-Yellow-400, #FCDB6E);
      }

      .name.mythical {
        color: var(--Red-500, #CA5649);
      }

      .name.divine {
        color: #FB9F4A;
      }

      .name.prismatic {
        color: var(--Shops-Purple-400, #A17BCD);
      }
      
      .info {
        display: flex;
        font-family: var(--default-font-family);
        font-size: 28px;
        text-align: center;
        white-space: pre;
        align-items: center;

        .icon {
          width: 34px;
          height: 34px;
          stroke: #14100E;
          stroke-width: 14;
        }
      }

      .mutation-info {
        font-family: var(--default-font-family);
      }

      .growth-timer {
        font-family: var(--default-font-family);
        color: #8DC130;
      } 

      .wet {
        color: var(--Mutation-Wet, #4D97DB);
      }

      .chilled {
        color: var(--Mutation-Chilled, #44BCD2);
      }

      .frozen {
        color: var(--Mutation-Frozen, #6EBCDE);
      }

      .gold {
        color: var(--Mutation-Gold, #FFF36B);
      }
    }
`;

const interactPromptHtml = `
    <div id="interact-prompt" class="interact-prompt">
      <section class="main-data">
        <div class="button-prompt">
          <svg id="desktop-icon" class="icon active" viewBox="0 0 128 128" fill="none">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M113.777 0C121.632 0 128 6.36794 128 14.2227V113.777C128 121.632 121.632 128 113.777 128H14.2227C6.36794 128 0 121.632 0 113.777V14.2227C0 6.36794 6.36794 0 14.2227 0H113.777ZM23 9C15.268 9 9 15.268 9 23V101C9 108.732 15.268 115 23 115H105C112.732 115 119 108.732 119 101V23C119 15.268 112.732 9 105 9H23Z" fill="#F7F0E7"/>
            <path d="M81.7971 91.2693C73.3775 91.2693 61.886 91.184 47.3224 91.0133C46.1846 91.0133 45.1322 90.7004 44.1651 90.0747C43.2549 89.392 42.5722 88.5671 42.1171 87.6C41.4344 86.576 41.0931 85.4667 41.0931 84.272C41.15 82.2809 41.1215 74.2596 41.0078 60.208C40.9509 49.968 41.2069 41.9182 41.7758 36.0587C41.8326 35.3191 42.0033 34.6364 42.2878 34.0107C42.7429 32.8729 43.454 31.9627 44.4211 31.28C45.3882 30.5404 46.4975 30.1422 47.7491 30.0853C51.902 30.0284 57.5055 30 64.5598 30C71.614 30.0569 77.2175 30.0569 81.3704 30C82.9064 30 84.1295 30.3982 85.0398 31.1947C86.0069 31.9911 86.6611 32.9867 87.0024 34.1813C87.3438 35.3191 87.3722 36.4853 87.0878 37.68C86.8033 38.8178 86.1775 39.7849 85.2104 40.5813C84.3002 41.3778 83.0771 41.776 81.5411 41.776C78.3553 41.776 73.6051 41.7476 67.2904 41.6907C60.9758 41.6907 56.2255 41.7191 53.0398 41.776C52.8691 45.2462 52.7553 49.3422 52.6984 54.064C55.4291 54.0071 63.8486 53.9787 77.9571 53.9787C79.55 53.9787 80.8015 54.3769 81.7118 55.1733C82.6789 55.9698 83.3046 56.9653 83.5891 58.16C83.9304 59.2978 83.9304 60.464 83.5891 61.6587C83.3046 62.7964 82.6789 63.7636 81.7118 64.56C80.8015 65.3564 79.55 65.7547 77.9571 65.7547C63.7918 65.7547 55.4006 65.7831 52.7838 65.84C52.8975 72.2116 52.926 76.7058 52.8691 79.3227C64.4175 79.4364 74.0602 79.4933 81.7971 79.4933C83.3331 79.4933 84.5562 79.8916 85.4664 80.688C86.4335 81.4844 87.0593 82.48 87.3438 83.6747C87.6851 84.8124 87.6851 85.9787 87.3438 87.1733C87.0593 88.3111 86.4335 89.2782 85.4664 90.0747C84.5562 90.8711 83.3331 91.2693 81.7971 91.2693Z" fill="#F7F0E7"/>
          </svg>
          <svg id="default-mobile-icon" class="icon mobile-icon inactive" viewBox="0 0 128 128" fill="none">
            <path d="M46.6763 29.9173C50.4106 28.9167 54.249 31.1332 55.2495 34.8675L60.4527 54.2825C61.3442 52.702 62.8466 51.4673 64.7378 50.9603C68.1965 50.0335 71.7426 51.8672 73.0425 55.1097C73.9291 53.4963 75.4463 52.2323 77.3648 51.7181C80.9134 50.7673 84.5532 52.7221 85.7652 56.1234C86.805 55.5677 87.9563 55.1767 89.189 54.9925C94.5001 54.1992 99.5691 57.5079 100.809 62.7327C101.8 66.91 102.852 71.7354 103.382 75.4075C103.879 78.8483 104.225 83.1379 104.459 86.9339C104.673 90.4177 103.099 93.5906 100.511 95.5999L101.966 101.031C103.11 105.298 100.577 109.685 96.3091 110.828L75.0591 116.523C70.7916 117.666 66.4038 115.133 65.2603 110.866L63.9556 105.993C57.5306 102.51 52.7975 92.6928 48.354 87.1028C44.9176 82.7798 45.6359 76.4899 49.9585 73.053C50.2385 72.8304 50.5276 72.6247 50.8228 72.4368L41.7271 38.4905C40.7267 34.7566 42.9426 30.9182 46.6763 29.9173Z" fill="#F7F0E7"/>
            <path d="M40.5347 10.8577C53.8712 7.28438 67.5802 15.1991 71.1538 28.5355C72.5164 33.621 72.2059 38.7633 70.563 43.3753L70.2701 44.1985L69.4146 44.0189C68.2118 43.7655 66.9661 43.6668 65.7056 43.7444L64.8892 43.7952L64.6783 43.0052L64.6001 42.7161L64.5142 42.3939L64.6382 42.0843C66.1206 38.3996 66.4652 34.222 65.3579 30.0892C62.6421 19.9536 52.224 13.9382 42.0884 16.6536C31.9528 19.3697 25.937 29.7884 28.6529 39.9241C29.9855 44.8971 33.1718 48.8764 37.271 51.3216L37.6704 51.553L38.0357 51.7601L38.1451 52.1653L39.9986 59.0853L38.1744 58.3948C30.9096 55.6449 25.0221 49.5568 22.857 41.4769C19.2835 28.1404 27.1985 14.4315 40.5347 10.8577Z" fill="#F7F0E7"/>
          </svg>
          <svg id="harvest-mobile-icon" class="icon mobile-icon inactive" viewBox="0 0 128 128" fill="none">
            <path d="M78.9546 93.5705C77.611 92.2269 78.1236 89.9036 79.8316 89.071C81.4343 88.2897 83.1833 87.2799 84.2876 86.1756C85.3919 85.0713 86.4017 83.3222 87.183 81.7196C88.0157 80.0116 90.3389 79.499 91.6826 80.8426L107.871 97.0315C111.386 100.546 111.386 106.245 107.871 109.759C104.357 113.274 98.6582 113.274 95.1435 109.759L78.9546 93.5705Z" fill="#F7F0E7"/>
            <path d="M28.9013 25.903C42.5317 12.2731 63.6462 11.2886 76.0613 23.7037C87.7554 35.3982 87.5589 54.8097 76.1055 68.4157L76.582 68.8922C79.2713 71.5822 79.2753 75.9393 76.5909 78.6239C73.9064 81.3083 69.5492 81.3042 66.8592 78.6149L63.4874 75.243L63.5323 75.1982C63.3221 75.0479 63.122 74.8776 62.9349 74.6906C61.1384 72.8941 61.1097 70.0179 62.5924 67.9607C69.6913 58.1151 70.647 46.4305 64.2387 40.0217C56.7895 32.573 42.2131 35.0726 31.6807 45.6046C28.4614 48.824 25.9927 52.4226 24.3293 56.0787C23.6528 57.5646 22.0292 58.4397 20.4505 58.0156C19.2928 57.7044 18.4019 56.7568 18.2526 55.5677C16.9706 45.3461 20.5761 34.2283 28.9013 25.903Z" fill="#F7F0E7"/>
          </svg>
          <svg id="talk-mobile-icon" class="icon mobile-icon inactive" viewBox="0 0 128 128" fill="none">
            <path d="M98 24C106.837 24 114 31.1634 114 40V72C114 80.8366 106.837 88 98 88H51.3418C51.2634 88.2108 51.168 88.4203 51.0498 88.625L42.8223 102.875C41.2826 105.542 37.4342 105.542 35.8945 102.875L27.667 88.625C27.4656 88.2762 27.3253 87.9154 27.2373 87.5527C20.2166 85.8603 15 79.5404 15 72V40C15 31.1634 22.1634 24 31 24H98Z" fill="#F7F0E7"/>
          </svg>
        </div>
        <section class="action-data">
          <span class="name common">Seed Seller Stu</span>
          <span class="action">Talk</span>
        </section>
      </section>
      <section class="interactable-data">
        <span class="name common">Carrot</span>
        <span class="info">Golden + Wet + Chilled</span>
      </section>
    </div>
`;

const interactPromptUi = {
    main: undefined,
    buttonIcons: {
      desktopIcon: undefined,
      mobileIcons: []
    },
    actionData: {
      prompt: undefined,
      name: undefined,
      action: undefined
    },
    interactableData: {
      main: undefined,
      name: undefined,
      info: undefined
    }
}

let scene;
let cssObj;
let div;
let object;

let xScale;
let yScale;
let zScale;

let target = undefined
const offsets = {
  x: 0,
  y: 0,
  z: 0
};

// Called only once when the behavior is instantiated
this.init = function(_game) {
    scene = _game.scene;
}

this.update = function (deltaTime) {
  setPromptPosition();
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    xScale = this.attributes.xScale;
    yScale = this.attributes.yScale;
    zScale = this.attributes.zScale;

    setEventListeners();
    draw3DUI();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
    detachUI();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("toggle-prompt", toggleInteractPromptEvent)
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-prompt", toggleInteractPromptEvent)
}

function toggleInteractPromptEvent(event, data) {
    const { toggle, interactableData, mobileIcon } = data;
    toggleInteractPrompt(toggle);

    if (!toggle)
        return;

    target = interactableData.target;
    if (interactableData.offsetPos) {
      const { x, y, z } = interactableData.offsetPos; 
      setOffsetPos(x, y, z);
    } else {
      setOffsetPos(0, 0, 0);
    }

    setMobilePromptIcon(mobileIcon);
    setPromptPosition();
    setPromptInfo(interactableData);
    
}
//#endregion

//#region UI
function draw3DUI() {
    div = document.createElement('div');
    div.id = "ui-interact-prompt";
    div.classList.add("css-obj");
    div.innerHTML = interactPromptHtml;

    interactPromptUi.main = div.querySelector("#interact-prompt");
    interactPromptUi.actionData.main = interactPromptUi.main.querySelector(".main-data");
    interactPromptUi.actionData.prompt = interactPromptUi.main.querySelector(".button-prompt");
    interactPromptUi.actionData.name = interactPromptUi.actionData.main.querySelector(".name");
    interactPromptUi.actionData.action = interactPromptUi.actionData.main.querySelector(".action");

    // Dektop Icon
    interactPromptUi.buttonIcons.desktopIcon = interactPromptUi.main.querySelector("#desktop-icon");

    // Mobile Icons
    interactPromptUi.buttonIcons.mobileIcons.push(interactPromptUi.main.querySelector("#default-mobile-icon"));
    interactPromptUi.buttonIcons.mobileIcons.push(interactPromptUi.main.querySelector("#harvest-mobile-icon"));
    interactPromptUi.buttonIcons.mobileIcons.push(interactPromptUi.main.querySelector("#talk-mobile-icon"));
    
    if (!globalThis.isMobile) {
      interactPromptUi.buttonIcons.desktopIcon.classList.replace("inactive", "active");
    } else {
      interactPromptUi.buttonIcons.desktopIcon.classList.replace("active", "inactive");
    }

    interactPromptUi.interactableData.main = interactPromptUi.main.querySelector(".interactable-data");
    interactPromptUi.interactableData.name = interactPromptUi.interactableData.main.querySelector(".name");
    interactPromptUi.interactableData.info = interactPromptUi.interactableData.main.querySelector(".info");

    interactPromptUi.actionData.prompt.addEventListener("pointerdown", () => {
      EventBus.instance.send("remote-interact");
    })

    cssObj = new CSS3DSprite(div);

    globalThis.registerWorldSpaceElement(cssObj);
    
    object.add(cssObj);
    cssObj.position.set(0, 0, 0);
    cssObj.scale.set(xScale, yScale, 1);

    toggleInteractPrompt(false);

    if (document.querySelector("#interact-prompt-style"))
        return;

    const style = document.createElement("style");
    style.id = "interact-prompt-style";
    style.textContent = interactPromptStyle;
    document.head.appendChild(style);
}

function setPromptPosition() {
    if (!target)
        return;

    const worldPos = new THREE.Vector3();
    target.getWorldPosition(worldPos);
    const { x, y, z } = worldPos
    object.position.set(x + offsets.x, y + offsets.y, z + offsets.z);
}

function setOffsetPos(x, y, z) {
    offsets.x = x;
    offsets.y = y;
    offsets.z = z;
}

function setPromptInfo(data) {
    if (!data)
        return;

    const { name, action, info, isCrop, rarity, interactable = true } = data;

    interactPromptUi.actionData.prompt.style.display = interactable ? "flex" : "none";
    interactPromptUi.actionData.action.style.display = interactable ? "flex" : "none";

    if (interactable)
      interactPromptUi.actionData.action.textContent = action;

    interactPromptUi.interactableData.info.innerHTML = "";
    if (info || isCrop ) {
        interactPromptUi.actionData.name.style.display = "none";

        interactPromptUi.interactableData.main.style.display = "flex";
        interactPromptUi.interactableData.name.textContent = name;
        interactPromptUi.interactableData.info.innerHTML = info;

        if (rarity) {
          const lastIndex = interactPromptUi.interactableData.name.classList.length - 1;
          const lastClass = interactPromptUi.interactableData.name.classList.item(lastIndex);
          interactPromptUi.interactableData.name.classList.replace(lastClass, rarity);
        }
    } else {
        interactPromptUi.actionData.name.style.display = "flex";
        interactPromptUi.actionData.name.textContent = name;

        interactPromptUi.interactableData.main.style.display = "none";

        const lastIndex = interactPromptUi.actionData.name.classList.length - 1;
        const lastClass = interactPromptUi.actionData.name.classList.item(lastIndex);
        interactPromptUi.actionData.name.classList.replace(lastClass, rarity ?? "common");
        
    }
}

function setMobilePromptIcon(mobileIcon) {
  if (!globalThis.isMobile)
    return;

  for (let i = 0; i < interactPromptUi.buttonIcons.mobileIcons.length; i++) {
    const icon = interactPromptUi.buttonIcons.mobileIcons[i];

    if (icon.id === mobileIcon)
      icon.classList.replace("inactive", "active");
    else
      icon.classList.replace("active", "inactive");
  }
}

function toggleInteractPrompt(toggle) {
    cssObj.visible = toggle;
    div.style.display = toggle ? "flex" : "none";
    if (!toggle) {
      target = undefined;
      setOffsetPos(0, 0, 0);
    }
}

function detachUI() {
    scene.remove(cssObj);
    cssObj.element.remove();
    
    cssObj.element = null;
    cssObj = null;

    if (!document.querySelector("#interact-prompt-style"))
        return;

    const styleTag = document.querySelector('#interact-prompt-style');
    if (styleTag)
        styleTag.remove();
}
//#endregion
