/**
 * Solar System — Hotkeys HUD
 * Separate overlay behavior, center-left, always on top.
 */

let gameManager = null;
let store = null;
let hudRoot = null;
let panelRef = null;
let titleTextRef = null;
let keyRows = [];
let keyCaps = [];
let keyTexts = [];
let descTexts = [];
let lastViewportW = -1;
const MOBILE_UI_MAX_WIDTH = 768;
const MOBILE_UI_SCALE = 0.5;
const DESKTOP_KEY_LABELS = ["SPACE", "1 - 5", "O"];
const MOBILE_KEY_LABELS = ["⏯️", "⚡", "🪐"];

function isMobileUi() {
  if (typeof window === "undefined") return false;
  const touchCapable = (typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0) || ("ontouchstart" in window);
  const coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
  const mobileUa = /iPhone|iPad|iPod|Android|Mobile|CriOS|FxiOS/i.test(ua);
  return window.innerWidth <= MOBILE_UI_MAX_WIDTH || (touchCapable && (coarsePointer || mobileUa));
}

function applyResponsiveLayout() {
  if (!panelRef) return;
  const mobile = isMobileUi();
  const s = mobile ? MOBILE_UI_SCALE : 1;
  const sf = function(n) { return Math.max(1, Math.round(n * s)); };
  const widthScale = mobile ? Math.max(1.15, s) : 1.05;

  panelRef.setProperties({
    width: (11 * widthScale) + "%",
    gap: sf(7),
    padding: sf(10),
    borderRadius: sf(7)
  });
  if (titleTextRef) titleTextRef.setProperties({ fontSize: sf(11) });
  for (let i = 0; i < keyRows.length; i++) keyRows[i].setProperties({ gap: sf(8) });
  for (let i = 0; i < keyCaps.length; i++) {
    keyCaps[i].setProperties({
      minWidth: sf(50),
      height: sf(21),
      paddingLeft: sf(6),
      paddingRight: sf(6),
      borderRadius: sf(5)
    });
  }
  for (let i = 0; i < keyTexts.length; i++) {
    keyTexts[i].setProperties({
      fontSize: sf(12),
      text: mobile ? MOBILE_KEY_LABELS[i] : DESKTOP_KEY_LABELS[i]
    });
  }
  for (let i = 0; i < descTexts.length; i++) descTexts[i].setProperties({ fontSize: sf(11) });
}

function buildPanel() {
  const panel = new UIKit.Container({
    positionType: "absolute",
    positionLeft: "2%",
    positionTop: "2%",
    width: "11%",
    flexDirection: "column",
    gap: 7,
    padding: 10,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 0x3f3f46,
    backgroundColor: 0x080c14,
    backgroundOpacity: 0.94,
    pointerEvents: "none",
    zIndex: 100
  });

  const addKeycapRow = (keyLabel, description, keyBg, keyBorder, actionKey) => {
    const row = new UIKit.Container({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      width: "100%",
      pointerEvents: "none",
      visibility: "visible"
    });
    keyRows.push(row);

    const keyCap = new UIKit.Container({
      minWidth: 50,
      height: 21,
      paddingLeft: 6,
      paddingRight: 6,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 5,
      borderWidth: 1,
      borderColor: new THREE.Color(keyBorder),
      backgroundColor: new THREE.Color(keyBg),
      backgroundOpacity: 0.92,
      pointerEvents: "auto",
      cursor: "pointer",
      visibility: "visible",
      onClick: function() {
        if (!store || !isMobileUi() || !actionKey) return;
        store.set(actionKey, true);
      }
    });
    keyCaps.push(keyCap);
    const keyText = new UIKit.Text({
      text: keyLabel,
      fontSize: 12,
      color: 0xffffff,
      pointerEvents: "none",
      visibility: "visible"
    });
    keyTexts.push(keyText);
    keyCap.add(keyText);
    row.add(keyCap);

    const descText = new UIKit.Text({
      text: description,
      fontSize: 11,
      color: 0xe8edf7,
      textAlign: "left",
      pointerEvents: "none",
      visibility: "visible"
    });
    descTexts.push(descText);
    row.add(descText);

    panel.add(row);
  };

  titleTextRef = new UIKit.Text({ text: "Click planet  -  Show info", fontSize: 11, color: 0xffffff, pointerEvents: "none" });
  panel.add(titleTextRef);
  addKeycapRow("SPACE", "Pause / Resume", 0x5a2a2a, 0xff8d8d, "solarMobilePauseTap");
  addKeycapRow("1 - 5", "Speed -> 1x", 0x1f3f75, 0x6cb2ff, "solarMobileSpeedTap");
  addKeycapRow("O", "Toggle orbit rings", 0x1f4f36, 0x6cffb2, "solarMobileOrbitTap");
  return panel;
}

function destroyHud() {
  if (hudRoot) {
    try { UIKitPointerEvents.unregisterRoot(hudRoot); } catch (_e) {}
    try { if (hudRoot.parent) hudRoot.parent.remove(hudRoot); } catch (_e) {}
    try { hudRoot.dispose(); } catch (_e) {}
  }
  hudRoot = null;
  panelRef = null;
  titleTextRef = null;
  keyRows = [];
  keyCaps = [];
  keyTexts = [];
  descTexts = [];
  lastViewportW = -1;
}

this.init = function(_game) {
  gameManager = _game;
  store = this.erth ? this.erth.store : null;
  destroyHud();

  UIKitPointerEvents.initialize(gameManager);

  hudRoot = new UIKit.Fullscreen(gameManager.renderer, {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    padding: 0,
    backgroundOpacity: 0,
    pointerEvents: "none"
  });

  if (gameManager.uiCamera && gameManager.uiCamera.add) {
    gameManager.uiCamera.add(hudRoot);
  } else if (gameManager.scene && gameManager.scene.add) {
    gameManager.scene.add(hudRoot);
  }

  UIKitPointerEvents.registerRoot(hudRoot);
  panelRef = buildPanel();
  hudRoot.add(panelRef);
  lastViewportW = typeof window !== "undefined" ? window.innerWidth : -1;
  applyResponsiveLayout();
};

this.update = function(deltaTime) {
  if (!hudRoot) return;
  if (typeof window !== "undefined" && window.innerWidth !== lastViewportW) {
    lastViewportW = window.innerWidth;
    applyResponsiveLayout();
  }
  UIKitPointerEvents.update(deltaTime);
};

this.dispose = function() {
  destroyHud();
  UIKitPointerEvents.deinitialize();
  store = null;
  gameManager = null;
};
