
const oddsStyle = `
    #ui-odds {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 1060px;
      height: 388px;
    }
    
    .odds {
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
        background: var(--Shops-Purple-600, #6E489A);
        height: 96px;
        width: 100%;
        border-top-left-radius: 28px;
        border-top-right-radius: 28px;
        border: 2px solid var(--Shops-Green-800, #1A4424);
        border-width: 4px, 4px, 0px, 4px;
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
          -webkit-text-stroke: 5px #37244D;
          paint-order: stroke fill;
        }
        
        .close-btn {
          position: absolute;
          display: flex;
          justify-content: center;
          align-items: center;
          right: 20px;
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
          box-shadow: var(--button-shadows-red);
          border-bottom: none;
        }
      }
      
      .body {
        background: var(--Shops-Brown-600, #683F26);
        width: 100%;
        height: 624px;
        border-bottom-left-radius: 28px;
        border-bottom-right-radius: 28px;
        border: 2px solid var(--Shops-Brown-700, #4E2F1C);
        border-top: none;
        padding: 32px;
        box-sizing: border-box;
        
        .parent {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          width: 996px;
          height: 228px;
          background: rgba(52, 32, 19, 0.8);
          border: 2px solid #342013;
          border-radius: 20px;
          column-gap: 12px;
        }
        
        .odds-box {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          height: 180px;
          width: 180px;
          box-sizing: border-box;
          border-radius: 20px;
          line-height: 100%;
          color: var(--brown-100);
          font-weight: 700;
          font-size: 28px;
          -webkit-text-stroke: 5px #332722;
          paint-order: var(--paint-fill-outer-stroke);
          position: relative;
          box-shadow: 0px 4px 0px 2px #1F171440;
          
          .odds-header {
            position: relative;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 76px;
            width: 100%;
            padding: 4px 12px;
            box-sizing: border-box;
            background: #1F171480;
            border-top-left-radius: 18px;
            border-top-right-radius: 18px;
            font-family: var(--default-font-family);
            text-align: center;
          }
          
          .odds-body {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 104px;
            
            .icon {
              display: none;
              justify-content: center;
              align-items: center;
              width: 96px;
              height: 96px;
            }
            
            .chance {
              font-family: var(--default-font-family);
              position: absolute;
              bottom: 4px;
              right: 8px;
            }
          }
        }
        
        .odds-box.inactive {
          display: none;
        }
        
        .odds-box.active {
          display: flex;
        }

        .brown-odds {
          background: var(--Shops-Brown-500, #824F2F);
          border: 2px solid var(--Shops-Brown-700, #4E2F1C)
        }
        
        .blue-odds {
          background: var(--Shops-Blue-400, #71BBC4);
          border: 2px solid var(--Shops-Blue-600, #3E8891);
          color: #FFC222;
        }
        
        .rainbow-odds {
          background: linear-gradient(69.37deg, #FB9F4A 12.22%, #8DC130 33.75%, #2CC1FE 58.24%, #8A5AC1 84.42%, #CA5649 100.04%);
          border: 2px solid var(--Yellow-500, #FFC222);
          color: #FFC222;
        }
      }
    }
    
    .btn {
      display: flex;
      justify-content: center;
      align-items: center;
      font-weight: bold;
      font-size: 24px;
    }

    .disabled-btn {
        opacity: 50%;
    }
    
    .btn:hover {
      cursor: pointer;
    }

    .disabled-btn:hover {
      cursor: auto;
    }
`;

const oddsHtml = `
    <div id="odds" class="odds">
      <section class="header">
        <span class="text">Odds</span>
        <div class="close-btn btn">
          <svg viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
        <section class="parent">
          <div class="odds-box active brown-odds">
            <div class="odds-header">Golden Lab</div>
            <div class="odds-body">
              <img class="icon">
              <span class="chance">33%</span>
            </div>
          </div>
          <div class="odds-box active brown-odds">
            <div class="odds-header">Golden Lab</div>
            <div class="odds-body">
              <img class="icon">
              <span class="chance">33%</span>
            </div>
          </div>
          <div class="odds-box active brown-odds">
            <div class="odds-header">Golden Lab</div>
            <div class="odds-body">
              <img class="icon">
              <span class="chance">33%</span>
            </div>
          </div>
          <div class="odds-box active blue-odds">
            <div class="odds-header">Golden Lab</div>
            <div class="odds-body">
              <img class="icon">
              <span class="chance">33%</span>
            </div>
          </div>
          <div class="odds-box active rainbow-odds">
            <div class="odds-header">Golden Lab</div>
            <div class="odds-body">
              <img class="icon">
              <span class="chance">33%</span>
            </div>
          </div>
        </section>
      </section>
    </div>
`;

const oddsUi = {
    main: undefined,
    oddsBoxes: []
}

let buttonClickAudio;
let openUiAudio;
let closeAudio;

// Called only once when the behavior is instantiated
this.init = function(_game) {
}

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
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
    EventBus.instance.subscribe("toggle-odds-modal", onToggleOddsModal);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-odds-modal", onToggleOddsModal);
}

function onToggleOddsModal(event, data) {
    const { toggle, oddsData } = data;
    toggleOddsModal(toggle);
    setOddsData(oddsData);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div")
    element.id = "ui-odds";
    element.classList.add("hud");
    element.classList.add("confirmation-modal");
    element.innerHTML = oddsHtml;

    oddsUi.main = element.querySelector("#odds");
    const parent = oddsUi.main.querySelector(".parent");
    for (let i = 0; i < parent.children.length; i++) {
        const oddsBox = parent.children[i];
        oddsUi.oddsBoxes.push({
            main: oddsBox,
            name: oddsBox.querySelector(".odds-header"),
            chance: oddsBox.querySelector(".chance")
        });
    }

    oddsUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = oddsUi.main.id;
    });
    oddsUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    oddsUi.main.querySelector(".close-btn").addEventListener("click", () => {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
        toggleOddsModal(false);
    });

    // Append UI to Container
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleOddsModal(false, false);

    const style = document.createElement("style");
    style.id = "odds-style";
    style.textContent = oddsStyle;
    document.head.appendChild(style);
}

function toggleOddsModal(toggle, playAudio = true) {
    oddsUi.main.style.display = toggle ? "flex" : "none";
    EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 2 });

    if (playAudio) {
      if (toggle) {
        openUiAudio?.stop();
        openUiAudio?.play();
      } else {
        closeAudio?.stop();
        closeAudio?.play();
      }
    }
}

function setOddsData(data) {
    for (let i = 0; i < oddsUi.oddsBoxes.length; i++) {
        const oddsBox = oddsUi.oddsBoxes[i];
        if (i >= data.petChances.length) {
            oddsBox.main.classList.replace("active", "inactive");
            continue;
        }

        oddsBox.main.classList.replace("inactive", "active");
        
        const petChanceData = data.petChances[i];
        oddsBox.name.textContent = petChanceData.name;
        oddsBox.chance.textContent = `${petChanceData.chance}%`

        const lastIndex = oddsBox.main.classList.length - 1;
        const lastClass = oddsBox.main.classList.item(lastIndex);

        let boxClass = "";
        if (petChanceData.chance <= 2)
            boxClass = "rainbow-odds";
        else if (petChanceData.chance <= 10)
            boxClass = "blue-odds";
        else
            boxClass = "brown-odds";

        oddsBox.main.classList.replace(lastClass, boxClass)
    }
}

function detachUI() {
    const styleTag = document.querySelector("#odds-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

async function loadAudio() {
  const [
        buttonClick,
        openUi,
        close
    ] = await Promise.all([
        globalThis.loadSound("SFX_BUTTON_CLICK_ODDS_MODAL", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_ODDS_MODAL", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_ODDS_MODAL", "UI_1_2", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}

