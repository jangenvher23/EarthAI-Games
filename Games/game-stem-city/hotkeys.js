/**
 * STEM City — Hotkeys HUD.
 * Non-interactive overlay (pointerEvents none)
 */

const script = this;

// -----------------------------------------------------------------------------
// Theme & layout
// -----------------------------------------------------------------------------
const UI_SIZE = 0.6;

const MODAL_PANEL_OPACITY = 0.975;
const MODAL_PANEL_BG_RGBA = "rgba(2, 2, 3, " + MODAL_PANEL_OPACITY + ")";

const COL = {
  panelR: 12,
  header: 0x9ca3af,
  label: 0xffffff,
  keyCapBg: 0x2f3540,
  keyCapBgOpacity: 0.88,
  keyBorder: 0xd1d5db,
  keyText: 0xffffff,
  divider: 0x4b5563,
  panelBorder: 0x3f3f46,
};

// -----------------------------------------------------------------------------
// Runtime state
// -----------------------------------------------------------------------------
let gameManager = null;
let hudRoot = null;
let panelRef = null;

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------
function sc(n) {
  return Math.max(1, Math.round(Number(n) * UI_SIZE));
}

function keyCapOptsForLabel(label) {
  const wide = label === "␣" || label === "Tab" || label === "Esc" || label === "RMB";
  return {
    minWidth: wide ? (label === "␣" ? sc(44) : sc(36)) : sc(30),
    height: sc(26),
    paddingLeft: sc(7),
    paddingRight: sc(7),
  };
}

function addHotkeyRow(parent, keyLabel, description) {
  const o = keyCapOptsForLabel(keyLabel);
  const rowOk = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    gap: sc(10),
    width: "100%",
  });

  const cap = new UIKit.Container({
    minWidth: o.minWidth,
    height: o.height,
    paddingLeft: o.paddingLeft,
    paddingRight: o.paddingRight,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: sc(5),
    borderWidth: 1,
    borderColor: COL.keyBorder,
    backgroundColor: COL.keyCapBg,
    backgroundOpacity: COL.keyCapBgOpacity,
    pointerEvents: "none",
  });
  const keyFont = Math.max(8, keyLabel.length > 2 ? sc(11) : sc(12));
  cap.add(
    new UIKit.Text({
      text: keyLabel,
      fontSize: keyFont,
      fontWeight: "bold",
      color: "white",
      pointerEvents: "none",
    }),
  );

  const labelWrap = new UIKit.Container({
    flexDirection: "row",
    flexGrow: 1,
    alignItems: "center",
    pointerEvents: "none",
  });
  labelWrap.add(
    new UIKit.Text({
      text: description,
      fontSize: Math.max(8, sc(13)),
      color: COL.label,
      pointerEvents: "none",
    }),
  );

  rowOk.add(cap);
  rowOk.add(labelWrap);
  parent.add(rowOk);
}

function sectionHeader(parent, title) {
  parent.add(
    new UIKit.Text({
      text: title,
      fontSize: Math.max(7, sc(10)),
      fontWeight: "bold",
      color: COL.header,
      letterSpacing: 0.85,
      pointerEvents: "none",
    }),
  );
}

function sectionDivider(parent) {
  parent.add(
    new UIKit.Container({
      width: "100%",
      height: 1,
      marginTop: sc(2),
      marginBottom: sc(2),
      backgroundColor: COL.divider,
      backgroundOpacity: 1,
      pointerEvents: "none",
    }),
  );
}

// -----------------------------------------------------------------------------
// UIKit panel
// -----------------------------------------------------------------------------
function buildPanel() {
  const panel = new UIKit.Container({
    width: Math.max(95, sc(236) - 20),
    flexDirection: "column",
    gap: sc(9),
    padding: sc(14),
    paddingTop: sc(16),
    paddingBottom: sc(16),
    backgroundColor: MODAL_PANEL_BG_RGBA,
    opacity: 1,
    borderRadius: sc(COL.panelR),
    pointerEvents: "none",
    borderWidth: 1,
    borderColor: COL.panelBorder,
  });

  sectionHeader(panel, "MENUS");
  addHotkeyRow(panel, "T", "Chat");
  addHotkeyRow(panel, "Tab", "Inventory");
  addHotkeyRow(panel, "B", "Missions");
  addHotkeyRow(panel, "M", "Map");
  addHotkeyRow(panel, "Esc", "Menu / Settings");

  sectionDivider(panel);

  sectionHeader(panel, "ACTIONS");
  addHotkeyRow(panel, "E", "Enter Vehicle");
  addHotkeyRow(panel, "R", "Reload");
  addHotkeyRow(panel, "␣", "Jump");
  addHotkeyRow(panel, "RMB", "Aim");
  addHotkeyRow(panel, "V", "Voice (hold)");

  return panel;
}

function destroyHud() {
  if (hudRoot) {
    try {
      UIKitPointerEvents.unregisterRoot(hudRoot);
    } catch (_e) {}
    try {
      if (hudRoot.parent) hudRoot.parent.remove(hudRoot);
    } catch (_e) {}
    try {
      hudRoot.dispose();
    } catch (_e) {}
  }
  hudRoot = null;
  panelRef = null;
}

// -----------------------------------------------------------------------------
// Script lifecycle
// -----------------------------------------------------------------------------
script.init = function (game) {
  gameManager = game;
  destroyHud();

  UIKitPointerEvents.initialize(game);

  const renderer = gameManager.renderer || gameManager.app?.renderer;
  if (renderer && renderer.localClippingEnabled === false)
    renderer.localClippingEnabled = true;
  if (renderer && typeof UIKit.reversePainterSortStable !== "undefined") {
    try {
      renderer.setTransparentSort(UIKit.reversePainterSortStable);
    } catch (_e) {}
  }

  hudRoot = new UIKit.Fullscreen(renderer, {
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "center",
    padding: 0,
    paddingRight: sc(18),
    backgroundOpacity: 0,
    pointerEvents: "none",
  });

  if (gameManager.uiCamera?.add) gameManager.uiCamera.add(hudRoot);
  else if (gameManager.scene?.add) gameManager.scene.add(hudRoot);

  UIKitPointerEvents.registerRoot(hudRoot);

  panelRef = buildPanel();
  hudRoot.add(panelRef);
};

script.update = function (deltaTime) {
  if (!hudRoot) return;
  UIKitPointerEvents.update(deltaTime);
};

script.dispose = function () {
  destroyHud();
  UIKitPointerEvents.deinitialize();
  gameManager = null;
};
