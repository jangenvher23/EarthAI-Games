/*
 * Stemcity splash
 *
 * attributes = {
 *   splashImage: AssetRef image
 * }
 */

const script = this;

let game;
let multiplayerState;
let isConnecting = false;
let isButtonEnabled = false;
let hasUnlockedPlayButton = false;

const ui = {
  root: null,
  playButton: null,
  bgImg: null,
  playButtonLabel: null,
  logoStem: null,
  logoCity: null,
  titleStem: null,
  titleCity: null,
};

const SPLASH_BLUE = "#38a8ff";
const SPLASH_BLUE_NUM = 0x38a8ff;
const MODAL_PANEL_OPACITY = 0.975;
const MODAL_PANEL_BG_RGBA = "rgba(1, 2, 3, " + MODAL_PANEL_OPACITY + ")";
let canvasPrevStyle = null;
let cameraLockPointerPrev = null;
let cameraLockPointerOverridden = false;
let splashPointerGuardActive = false;

function setSplashPointerGuardActive(active) {
  splashPointerGuardActive = !!active;
  if (script && script.erth && script.erth.store && script.erth.store.set) {
    script.erth.store.set("__stemcitySplashIsOpen", !!active);
  }
  if (typeof globalThis !== "undefined") {
    globalThis.__stemcitySplashIsOpen = !!active;
  }
}

//#region Image URL
function resolveStemcityAssetUrl(path) {
  if (!path || typeof path !== "string") return "";
  const p = path.trim();
  if (/^(https?:|data:|blob:)/i.test(p)) return p;
  const endpointUrl =
    script && script.erth && script.erth.store && script.erth.store.get
      ? script.erth.store.get("endpointUrl")
      : null;
  const base = endpointUrl ? String(endpointUrl) : "";
  if (!base) return p.startsWith("/") ? p : "/" + p;
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = p.startsWith("/") ? p : "/" + p;
  return normalizedBase + normalizedPath;
}

function isAssetRef(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.assetId === "string" &&
    typeof value.revisionId === "string"
  );
}

function urlFromThumbString(s) {
  const t = String(s).trim();
  if (!t) return "";
  if (/^(https?:|data:|blob:)/i.test(t)) return t;
  return resolveStemcityAssetUrl(t);
}

function normalizeImageGetUrlResult(r) {
  if (typeof r === "string") return r;
  if (r && typeof r.url === "string") return r.url;
  return null;
}

function loadSplashImageUrl(raw) {
  if (raw == null) return Promise.resolve(null);
  if (typeof raw === "string") {
    const u = urlFromThumbString(raw);
    return Promise.resolve(u || null);
  }
  if (raw && typeof raw.url === "string" && !isAssetRef(raw)) {
    return Promise.resolve(raw.url);
  }
  if (!isAssetRef(raw)) return Promise.resolve(null);
  if (script.erth && script.erth.asset && script.erth.asset.image && script.erth.asset.image.getUrl) {
    return Promise.resolve(script.erth.asset.image.getUrl(raw)).then(normalizeImageGetUrlResult);
  }
  const al = game && game.app && game.app.assetLoader;
  if (al && typeof al.getImageDataUrl === "function") {
    return al.getImageDataUrl(raw).then(function (r) {
      return r && r.url ? r.url : null;
    });
  }
  return Promise.resolve(null);
}
//#endregion

//#region Engine lifecycle
this.init = function (_game) {
  game = _game;
  multiplayerState = _game.multiplayerState;
};

this.onAdded = function () {
  createSplashUI();
  applySplashBackground();
  setEventListeners();
  syncInitialLoginState();
};

this.onRemoved = function () {
  removeEventListeners();
  destroySplashUI();
};

this.update = function (dt) {
  enforceSplashPointerGuard();
  if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.update) {
    UIKitPointerEvents.update(dt);
  }
};
//#endregion

//#region Events
function setEventListeners() {
  EventBus.instance.subscribe("login.success", onLoginSuccess);
  if (typeof document !== "undefined") {
    document.addEventListener("pointerlockchange", onDocumentPointerLockChange);
  }
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
  if (typeof document !== "undefined") {
    document.removeEventListener("pointerlockchange", onDocumentPointerLockChange);
  }
}

function onLoginSuccess() {
  isButtonEnabled = true;
  hasUnlockedPlayButton = true;
  updatePlayButtonState("PLAY NOW", true);
}
//#endregion

//#region UI helpers
function raiseRendererCanvasZIndex(renderer) {
  const el = renderer && renderer.domElement;
  if (!el || !el.style) return;
  canvasPrevStyle = {
    position: el.style.position || "",
    zIndex: el.style.zIndex || "",
  };
  if (!el.style.position) el.style.position = "relative";
  el.style.zIndex = "100";
}

function restoreRendererCanvasZIndex(renderer) {
  const el = renderer && renderer.domElement;
  if (!el || !el.style || !canvasPrevStyle) return;
  el.style.position = canvasPrevStyle.position;
  el.style.zIndex = canvasPrevStyle.zIndex;
  canvasPrevStyle = null;
}

function getCameraControlScript() {
  if (!script || !script.erth || !script.erth.store || !script.erth.store.get) return null;
  return script.erth.store.get("CameraControl") || null;
}

function setCameraPointerLockOnStartEnabled(enabled) {
  const cameraControl = getCameraControlScript();
  if (!cameraControl) return;
  if (!cameraControl.attributes || typeof cameraControl.attributes !== "object") {
    cameraControl.attributes = {};
  }
  if (enabled) {
    if (!cameraLockPointerOverridden) return;
    if (cameraLockPointerPrev == null) delete cameraControl.attributes.lockPointerOnStart;
    else cameraControl.attributes.lockPointerOnStart = cameraLockPointerPrev;
    cameraLockPointerPrev = null;
    cameraLockPointerOverridden = false;
    return;
  }
  if (!cameraLockPointerOverridden) {
    cameraLockPointerPrev = cameraControl.attributes.lockPointerOnStart;
    cameraLockPointerOverridden = true;
  }
  cameraControl.attributes.lockPointerOnStart = false;
}

function unlockCameraPointerNow() {
  if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
    try {
      EventBus.instance.send("camera:pointer_unlock");
    } catch (_e) {}
  }
  if (typeof document !== "undefined" && document.pointerLockElement === document.body) {
    try {
      document.exitPointerLock();
    } catch (_e) {}
  }
}

function onDocumentPointerLockChange() {
  if (!splashPointerGuardActive) return;
  unlockCameraPointerNow();
}

function enforceSplashPointerGuard() {
  if (!splashPointerGuardActive) return;
  setCameraPointerLockOnStartEnabled(false);
  if (typeof document !== "undefined" && document.pointerLockElement === document.body) {
    unlockCameraPointerNow();
  }
}

const TAGLINE =
  "SPAWN IN FAST. MEET OTHER PLAYERS. DRIVE, FIGHT, RUN MISSIONS, ENTER EXTRACTION PVP ZONES, LOOT, SELL, UPGRADE, AND EXPLORE STORY CRAFT WORLDS.";

function createSplashUI() {
  destroySplashUI();
  if (typeof UIKit === "undefined" || !game) return;
  setSplashPointerGuardActive(true);
  setCameraPointerLockOnStartEnabled(false);
  unlockCameraPointerNow();
  if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.initialize) {
    UIKitPointerEvents.initialize(game);
  }

  const renderer = game.renderer || (game.app && game.app.renderer);
  if (renderer && renderer.localClippingEnabled === false) renderer.localClippingEnabled = true;
  if (renderer && typeof UIKit.reversePainterSortStable !== "undefined") {
    try {
      renderer.setTransparentSort(UIKit.reversePainterSortStable);
    } catch (_e) {}
  }
  raiseRendererCanvasZIndex(renderer);

  const root = new UIKit.Fullscreen(renderer, {
    pointerEvents: "auto",
    depthTest: false,
    renderOrder: 100,
    "*": { depthTest: false, renderOrder: 100 },
  });
  if (game.uiCamera && typeof game.uiCamera.add === "function") game.uiCamera.add(root);
  else if (game.scene && typeof game.scene.add === "function") game.scene.add(root);
  if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.registerRoot) {
    UIKitPointerEvents.registerRoot(root);
  }

  const bgFallback = new UIKit.Container({
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0,
    positionRight: 0,
    positionBottom: 0,
    backgroundColor: 0x000000,
    backgroundOpacity: 0,
    opacity: 0,
    pointerEvents: "none",
    renderOrder: 100,
  });
  const bgImg = new UIKit.Image({
    positionType: "absolute",
    positionLeft: "-1%",
    positionTop: "-1%",
    width: "102%",
    height: "102%",
    objectFit: "cover",
    pointerEvents: "none",
    opacity: 0,
    renderOrder: 101,
  });
  const bgDim = new UIKit.Container({
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0,
    positionRight: 0,
    positionBottom: 0,
    backgroundColor: MODAL_PANEL_BG_RGBA,
    opacity: 0.975,
    pointerEvents: "none",
    renderOrder: 102,
  });
  const content = new UIKit.Container({
    width: "100%",
    height: "100%",
    paddingTop: 24,
    paddingLeft: 32,
    paddingRight: 32,
    paddingBottom: 32,
    pointerEvents: "none",
    renderOrder: 103,
    "*": { renderOrder: 103 },
  });
  const header = new UIKit.Container({
    positionType: "absolute",
    positionTop: 24,
    positionLeft: 32,
    flexDirection: "row",
    pointerEvents: "none",
  });
  const logoStem = new UIKit.Text({
    text: "Stem",
    color: "#f5f7fb",
    fontSize: 18,
    fontWeight: "900",
    pointerEvents: "none",
  });
  const logoCity = new UIKit.Text({
    text: "city",
    color: SPLASH_BLUE,
    fontSize: 18,
    fontWeight: "900",
    pointerEvents: "none",
  });
  header.add(logoStem);
  header.add(logoCity);

  const hero = new UIKit.Container({
    positionType: "absolute",
    positionLeft: "50%",
    positionTop: "52%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    width: "92%",
    maxWidth: 720,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    pointerEvents: "none",
  });
  const title = new UIKit.Container({ flexDirection: "row", alignItems: "baseline", pointerEvents: "none" });
  const titleStem = new UIKit.Text({
    text: "Stem",
    color: "#ffffff",
    fontSize: 116,
    fontWeight: "900",
    letterSpacing: -2,
    pointerEvents: "none",
  });
  const titleCity = new UIKit.Text({
    text: "city",
    color: SPLASH_BLUE,
    fontSize: 116,
    fontWeight: "900",
    letterSpacing: -2,
    pointerEvents: "none",
  });
  title.add(titleStem);
  title.add(titleCity);
  const tagline = new UIKit.Text({
    text: TAGLINE,
    color: "#f5f7fb",
    fontSize: 13,
    fontWeight: "600",
    maxWidth: 720,
    textAlign: "center",
    lineHeight: 1.45,
    letterSpacing: 2.2,
    pointerEvents: "none",
  });
  const playButton = new UIKit.Container({
    minWidth: 280,
    paddingTop: 18,
    paddingBottom: 18,
    paddingLeft: 52,
    paddingRight: 52,
    marginTop: 8,
    borderRadius: 2,
    backgroundColor: SPLASH_BLUE_NUM,
    backgroundOpacity: 1,
    opacity: 0.5,
    alignItems: "center",
    justifyContent: "center",
    cursor: "not-allowed",
    pointerEvents: "auto",
    visibility: "hidden",
    onClick: onPlayNowClick,
    renderOrder: 104,
  });
  const playButtonLabel = new UIKit.Text({
    text: "PLAY NOW",
    color: "#0a0c10",
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: 1,
    pointerEvents: "none",
    renderOrder: 105,
  });
  playButton.add(playButtonLabel);
  hero.add(title);
  hero.add(tagline);
  hero.add(playButton);
  content.add(header);
  content.add(hero);
  root.add(bgFallback);
  root.add(bgImg);
  root.add(bgDim);
  root.add(content);

  ui.root = root;
  ui.bgImg = bgImg;
  ui.playButton = playButton;
  ui.playButtonLabel = playButtonLabel;
  ui.logoStem = logoStem;
  ui.logoCity = logoCity;
  ui.titleStem = titleStem;
  ui.titleCity = titleCity;

}

function applySplashBackground() {
  const raw = script.attributes && script.attributes.splashImage;
  if (!ui.bgImg) return;
  loadSplashImageUrl(raw).then(function (url) {
    if (!ui.bgImg || !url) return;
    ui.bgImg.setProperties({ src: url, objectFit: "cover", opacity: 1 });
  });
}

function destroySplashUI() {
  const renderer = game && (game.renderer || (game.app && game.app.renderer));
  if (ui.root) {
    if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.unregisterRoot) {
      try {
        UIKitPointerEvents.unregisterRoot(ui.root);
      } catch (_e) {}
    }
    try {
      if (ui.root.parent) ui.root.parent.remove(ui.root);
    } catch (_e) {}
    try {
      if (ui.root.dispose) ui.root.dispose();
    } catch (_e) {}
  }
  restoreRendererCanvasZIndex(renderer);
  setSplashPointerGuardActive(false);
  setCameraPointerLockOnStartEnabled(true);
  ui.root = null;
  ui.playButton = null;
  ui.bgImg = null;
  ui.playButtonLabel = null;
  ui.logoStem = null;
  ui.logoCity = null;
  ui.titleStem = null;
  ui.titleCity = null;
}

function updatePlayButtonState(label, enabled) {
  if (!ui.playButton || !ui.playButtonLabel) return;
  ui.playButtonLabel.setProperties({ text: label });
  ui.playButton.setProperties({
    visibility: hasUnlockedPlayButton ? "visible" : "hidden",
    opacity: enabled ? 1 : 0.5,
    backgroundColor: SPLASH_BLUE_NUM,
    backgroundOpacity: 1,
  });
  ui.playButton.setProperties({ cursor: enabled ? "pointer" : "not-allowed" });
}

function closeSplash() {
  destroySplashUI();
}
//#endregion

//#region Join public room flow
function syncInitialLoginState() {
  const hasLogin =
    !!globalThis.isLoggedIn ||
    !!globalThis.sessionUser ||
    !!globalThis.userModel;
  isButtonEnabled = hasLogin;
  hasUnlockedPlayButton = hasLogin;
  updatePlayButtonState("PLAY NOW", hasLogin);
}

async function onPlayNowClick() {
  if (!isButtonEnabled || isConnecting) return;
  isConnecting = true;
  updatePlayButtonState("LOADING...", false);

  try {
    if (!multiplayerState || typeof multiplayerState.reconnect !== "function") {
      throw new Error("Multiplayer state unavailable");
    }

    await multiplayerState.reconnect(undefined, false);
    closeSplash();
  } catch (error) {
    console.error("[StemcitySplash] Failed to connect public room:", error);
    updatePlayButtonState("PLAY AGAIN", true);
  } finally {
    isConnecting = false;
  }
}
//#endregion
