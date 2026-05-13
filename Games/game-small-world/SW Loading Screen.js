let game = null;
const self = this;

let blurOverlay = null;
let loadingInterval = null;

const loadingScreen = {
  root: null,
  main: null,
  loadingText: null,
}

const EVENT = {
  LOADING_DONE: 'game_state:loading_done'
}

const hudViewContainer = document.querySelector(`#hud-view-container`);

function createBlurOverlay() {
  blurOverlay = document.createElement('div');
  blurOverlay.id = "blur-overlay";
  blurOverlay.style.width = '100%';
  blurOverlay.style.height = '100%';

  blurOverlay.style.background = 'rgba(217, 217, 217, 0.2)';
  blurOverlay.style.backdropFilter = 'blur(12px)';
  blurOverlay.style.webkitBackdropFilter = 'blur(12px)';

  blurOverlay.style.borderRadius = '10px';
  blurOverlay.style.textAlign = 'center';

  hudViewContainer.appendChild(blurOverlay);
}

function createLoadingUi() {
  const loadingText = document.createElement('div');
  loadingText.textContent = "LOADING";
  loadingText.style.position = "absolute";
  loadingText.style.top = "50%";
  loadingText.style.left = "50%";
  loadingText.style.transform = "translate(-50%, -50%)";
  loadingText.style.fontSize = "128px";
  loadingText.style.color = "#FFFFFF";
  loadingText.style.fontWeight = "bold";
  loadingText.style.pointerEvents = "none";

  hudViewContainer.appendChild(loadingText);
  loadingScreen.loadingText = loadingText;

  let i = 0;
  if (loadingInterval) clearInterval(loadingInterval);
  loadingInterval = setInterval(() => {
    const _text = 'LOADING' + '.'.repeat(i++ % 4);
    loadingText.textContent = _text;
  }, 400);
}

function removeHTMLUi() {
  blurOverlay?.remove();
  blurOverlay = null;
  loadingScreen.loadingText?.remove?.();
  loadingScreen.loadingText = null;
}

function initUi() {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  loadingScreen.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(loadingScreen.root);
  UIKitPointerEvents.registerRoot(loadingScreen.root);
}

function buildUi() {
  if (!loadingScreen.root || typeof UIKit === 'undefined') return;
  const isLandscape = window.innerWidth > window.innerHeight;
  const scale = isLandscape ? window.innerWidth / 1920 : window.innerWidth / 767;

  loadingScreen.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    height: '100%',
    width: '100%',
  });


  loadingScreen.loadingText = new UIKit.Text({
    text: "LOADING...",
    fontSize: 128 * scale,
    fontWeight: 'bold',
    color: 0xFFFFFF,
    textAlign: 'center',
    width: '100%',
    positionTop: '40%',
  });

  loadingScreen.main.add(loadingScreen.loadingText);
  loadingScreen.root.add(loadingScreen.main);

  let i = 0;
  if (loadingInterval) clearInterval(loadingInterval);
  loadingInterval = setInterval(() => {
    const _text = 'LOADING' + '.'.repeat(i++ % 4);
    loadingScreen.loadingText.setProperties({ text: _text });
  }, 400);
}

function detachUi() {
  const root = loadingScreen.root;
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }

    for (const key in loadingScreen) {
      try { loadingScreen[key].dispose(); } catch (e) { console.error("Cannot dispose ui element. Reason:", e); }
      loadingScreen[key] = null;
    }
  }

  UIKitPointerEvents.deinitialize();
}

this.init = function (_game) {
  game = _game;
  EventBus.instance.subscribe(EVENT.LOADING_DONE, onLoadingDoneEvent);

  createBlurOverlay();
  createLoadingUi();
  // initUi();
  // buildUi();
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

function onLoadingDoneEvent(event, data) {
  clearInterval(loadingInterval);
  //detachUi();
  removeHTMLUi();
}


