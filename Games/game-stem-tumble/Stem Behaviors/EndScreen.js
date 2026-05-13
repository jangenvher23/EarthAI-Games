const endHTML = `
  <div class="content">
    <h1 class="title">
      You Finished Stem Tumble 🎉
    </h1>

    <button class="restart-btn">
      Restart
    </button>
  </div>
`

const endStyle = `
.end-screen {
  display: none;
  position: absolute;
  width: 100%;
  height: 100%;
  background: #2b2d38;
  color: #ffffff;
  z-index: 10000;
  pointer-events: all;

  .content {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
  }

  .title {
    font-size: 2.2rem;
    font-weight: 700;
    margin-bottom: 24px;
  }

  .restart-btn {
    background: transparent;
    border: 2px solid #ffffff;
    color: #ffffff;
    padding: 12px 32px;
    font-size: 1.1rem;
    border-radius: 12px;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  }

  .restart-btn:hover {
    background: #ffffff;
    color: #2b2d38;
  }
}

.end-screen  > * {
  box-sizing: border-box;
}
`

let restartBtn;
let endScreenMain;
let onEndScreenEventName = 'onGameFinish';

this.init = function (_game) {
  onEndScreenEventName = this.attributes.onEndScreenEventName ?? 'onGameFinish';
}

this.onStart = function () {
  drawUI();
  setupEventListeners();
}

function drawUI() {
  const element = document.createElement('div');
  element.id = `stem-tumble-end-screen`;
  element.classList.add('end-screen');
  element.innerHTML = endHTML;

  endScreenMain = element;
  restartBtn = element.querySelector(".restart-btn");
  restartBtn.addEventListener("click", onRestartButtonClicked);
  globalThis.appendToWrapperOnly(element);

  if (document.getElementById("stem-tumble-end-screen-style")) return;

  const style = document.createElement("style");
  style.id = "stem-tumble-end-screen-style";
  style.textContent = endStyle;
  document.head.appendChild(style);
}

function onRestartButtonClicked() {
  endScreenMain.style.display = "none";
  window.location.reload();
}

function setupEventListeners() {
  EventBus.instance.subscribe(onEndScreenEventName, onEndScreen);
}

function onEndScreen() {
  endScreenMain.style.display = "flex";
}

window.openEndScreen = () => {
  onEndScreen();
  console.error("Open End Screen");
  return 'Open End Screen';
}