/**
 * Snake 3D — Start + Game Over. Behavior id: snake.ui
 * Start panel stays hidden until login.finished (Stem-GenericLogin sets sessionUser then emits login.finished).
 */

const script = this;

const PANEL_BG = "rgba(2, 2, 3, 0.975)";
const PANEL_BG_OPACITY = 0.975;
const PANEL_BORDER = "#3f3f46";
const PANEL_RADIUS = 12;
const PANEL_WIDTH = 380;
const PANEL_PADDING = 24;
const BTN_RADIUS = 8;
const GO_SCORE_FONT = 16;

let gameManager = null;
let _log = function () {};
let _uikitCtx = null;
let _uiAttached = false;
let uiRoot = null;
let menuStart = null;
let menuGameOver = null;
let goScore = null;
let playBtn = null;
let playBtnLabel = null;
let lbStartBtn = null;
let lbGoBtn = null;
let loginFinished = false;
let loginFinishedToken = null;
let editorPreview = false;

/** Mobile-only panel scale (~30% of desktop). Editor + desktop browser = 1. */
const MOBILE_UI_MULT = 0.3;

function isMobile() {
  if (typeof window === "undefined") return false;
  const touchCapable =
    (typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0) ||
    "ontouchstart" in window;
  const coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const ua = typeof navigator !== "undefined" && navigator.userAgent ? navigator.userAgent : "";
  const mobileUa = /iPhone|iPad|iPod|Android|Mobile|CriOS|FxiOS/i.test(ua);
  return window.innerWidth <= 768 || (touchCapable && (coarsePointer || mobileUa));
}

function mobUi() {
  return isMobile() ? MOBILE_UI_MULT : 1;
}

function getSessionUser() {
  return typeof globalThis !== "undefined" && globalThis.sessionUser ? globalThis.sessionUser : null;
}

function isLoggedIn() {
  const u = getSessionUser();
  return !!(u && u._id);
}

function openSnakeLeaderboard() {
  if (!isLoggedIn()) return;
  try {
    if (typeof EventBus !== "undefined" && EventBus.instance && typeof EventBus.instance.send === "function") {
      EventBus.instance.send("snake:leaderboardOpen");
    }
  } catch (_e) {}
}

function closeSnakeLeaderboard() {
  try {
    if (typeof EventBus !== "undefined" && EventBus.instance && typeof EventBus.instance.send === "function") {
      EventBus.instance.send("snake:leaderboardClose");
    }
  } catch (_e) {}
}

function isStartMenuAllowed() {
  if (editorPreview) return true;
  if (loginFinished) return true;
  const u = getSessionUser();
  return !!(u && u._id);
}

function applyStartMenuVisibility() {
  if (!menuStart) return;
  const st = script.erth && script.erth.store ? script.erth.store : null;
  if (st) {
    const saving = !!st.get("snake_game_over_saving");
    const over = !!st.get("snake_game_over_active") && !saving;
    if (over) {
      menuStart.setProperties({ visibility: "hidden" });
      return;
    }
    const playNonce = st.get("snake_play_nonce") | 0;
    if (playNonce > 0) {
      menuStart.setProperties({ visibility: "hidden" });
      return;
    }
  }
  menuStart.setProperties({ visibility: isStartMenuAllowed() ? "visible" : "hidden" });
}

function applyStartScreenAuth() {
  const canPlay = isStartMenuAllowed();
  const styleMuted = { opacity: canPlay ? 1 : 0.45, cursor: canPlay ? "pointer" : "default" };
  if (playBtn) playBtn.setProperties(styleMuted);
  if (playBtnLabel) {
    playBtnLabel.setProperties({
      text: "PLAY",
      color: canPlay ? "#faf5ff" : "#cbd5e1",
    });
  }
  const lbText = isLoggedIn() ? "Leaderboard" : "Leaderboard (sign in)";
  const lbColor = isLoggedIn() ? "#e2e8f0" : "#94a3b8";
  if (lbStartBtn && lbStartBtn.userData && lbStartBtn.userData.label) {
    lbStartBtn.userData.label.setProperties({ text: lbText, color: lbColor });
  }
  if (lbGoBtn && lbGoBtn.userData && lbGoBtn.userData.label) {
    lbGoBtn.userData.label.setProperties({ text: lbText, color: lbColor });
  }
}

function subscribeLoginEvents() {
  if (typeof EventBus === "undefined" || !EventBus.instance) return;
  const onLoginFinished = function () {
    loginFinished = true;
    applyStartMenuVisibility();
    applyStartScreenAuth();
  };
  loginFinishedToken = EventBus.instance.subscribe("login.finished", onLoginFinished);
}

function unsubscribeLoginEvents() {
  if (typeof EventBus === "undefined" || !EventBus.instance) return;
  if (loginFinishedToken != null) {
    EventBus.instance.unsubscribe(loginFinishedToken);
    loginFinishedToken = null;
  }
}

function fullscreenModalProps() {
  return {
    pixelSize: 0.002,
    pointerEvents: "listener",
    visibility: "visible",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "stretch",
    padding: 0,
    backgroundOpacity: 0,
    renderOrder: 500,
  };
}

function snakeMenuPanel(visibility) {
  const m = mobUi();
  const w = Math.max(200, Math.round(PANEL_WIDTH * m));
  const pad = Math.max(8, Math.round(PANEL_PADDING * m));
  const gap = Math.max(4, Math.round(12 * m));
  const br = Math.max(6, Math.round(PANEL_RADIUS * m));
  return {
    positionType: "absolute",
    positionLeft: "50%",
    positionTop: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    flexDirection: "column",
    alignItems: "stretch",
    justifyContent: "flex-start",
    gap: gap,
    padding: pad,
    /** Pixel widths only — `maxWidth: "94%"` against this layout collapsed to a narrow strip. */
    width: w,
    minWidth: w,
    backgroundColor: PANEL_BG,
    backgroundOpacity: PANEL_BG_OPACITY,
    borderRadius: br,
    borderWidth: 1,
    borderColor: PANEL_BORDER,
    pointerEvents: "auto",
    visibility: visibility,
  };
}

function attachUiRoot(ctx) {
  if (!uiRoot || !ctx) return false;
  if (_uiAttached) return true;
  const uiCam = typeof ctx.getUICamera === "function" ? ctx.getUICamera() : null;
  if (!uiCam) return false;
  UIKitPointerEvents.initialize(ctx.gameLike);
  uiCam.add(uiRoot);
  UIKitPointerEvents.registerRoot(uiRoot);
  _uiAttached = true;
  return true;
}

function teardownUiRoot() {
  unsubscribeLoginEvents();
  if (uiRoot) {
    try {
      UIKitPointerEvents.unregisterRoot(uiRoot);
    } catch (_e) {}
    try {
      if (uiRoot.parent) uiRoot.parent.remove(uiRoot);
    } catch (_e2) {}
    try {
      if (uiRoot.dispose) uiRoot.dispose();
    } catch (_e3) {}
  }
  uiRoot = null;
  _uiAttached = false;
  _uikitCtx = null;
  menuStart = null;
  menuGameOver = null;
  goScore = null;
  playBtn = null;
  playBtnLabel = null;
  lbStartBtn = null;
  lbGoBtn = null;
}

function resumeSnakeAudio(g) {
  try {
    if (!g || !g.camera || !g.camera.traverse) return;
    g.camera.traverse(function (o) {
      if (o && o.isAudioListener && o.context && typeof o.context.resume === "function") {
        const p = o.context.resume();
        if (p && typeof p.catch === "function") p.catch(function () {});
      }
    });
  } catch (_e) {}
}

function initLogger() {
  const LOG_TAG = "[snake.ui]";
  _log = function () {
    if (!script.getAttribute("debugLogs")) return;
    const nm = script.gameObject && script.gameObject.name ? script.gameObject.name : "?";
    const args = Array.prototype.slice.call(arguments);
    console.log.apply(console, [LOG_TAG, nm, "-"].concat(args));
  };
}

function buildMenus(self) {
  const m = mobUi();
  const btnH = Math.max(32, Math.round(48 * m));
  const fsPlay = Math.max(11, Math.round(22 * m));
  const fsLb = Math.max(10, Math.round(20 * m));
  const fsGoTitle = Math.max(12, Math.round(26 * m));
  const fsGoScore = Math.max(10, Math.round(GO_SCORE_FONT * m));
  const fsRestart = Math.max(11, Math.round(22 * m));
  const brBtn = Math.max(4, Math.round(BTN_RADIUS * m));

  menuStart = new UIKit.Container(snakeMenuPanel("hidden"));
  uiRoot.add(menuStart);

  playBtn = new UIKit.Container({
    width: "100%",
    minWidth: Math.max(120, Math.round(200 * m)),
    height: btnH,
    backgroundColor: "rgba(76, 29, 149, 0.55)",
    borderRadius: brBtn,
    borderWidth: 2,
    borderColor: "rgba(196, 181, 253, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    pointerEvents: "auto",
    hover: { backgroundOpacity: 0.88 },
    onClick: function () {
      if (!isStartMenuAllowed()) return;
      if (!self.erth || !self.erth.store) return;
      resumeSnakeAudio(gameManager);
      const n = (self.erth.store.get("snake_play_nonce") || 0) + 1;
      self.erth.store.set("snake_play_nonce", n);
      menuStart.setProperties({ visibility: "hidden" });
      _log("play nonce", n);
    },
    visibility: "visible",
  });
  playBtnLabel = new UIKit.Text({
    text: "PLAY",
    fontSize: fsPlay,
    fontWeight: "bold",
    color: "#faf5ff",
    pointerEvents: "none",
    visibility: "visible",
  });
  playBtn.add(playBtnLabel);
  menuStart.add(playBtn);

  lbStartBtn = new UIKit.Container({
    width: "100%",
    minWidth: Math.max(120, Math.round(200 * m)),
    height: btnH,
    backgroundColor: "rgba(30, 41, 59, 0.75)",
    borderRadius: brBtn,
    borderWidth: 1,
    borderColor: "#64748b",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    pointerEvents: "auto",
    hover: { backgroundOpacity: 0.9 },
    onClick: function () {
      openSnakeLeaderboard();
    },
    visibility: "visible",
  });
  const lbStartLbl = new UIKit.Text({
    text: "Leaderboard",
    fontSize: fsLb,
    fontWeight: "bold",
    color: "#e2e8f0",
    pointerEvents: "none",
    visibility: "visible",
  });
  lbStartBtn.userData = { label: lbStartLbl };
  lbStartBtn.add(lbStartLbl);
  menuStart.add(lbStartBtn);

  menuGameOver = new UIKit.Container(snakeMenuPanel("hidden"));
  uiRoot.add(menuGameOver);

  menuGameOver.add(
    new UIKit.Text({
      text: "GAME OVER",
      fontSize: fsGoTitle,
      fontWeight: "bold",
      color: "#fb7185",
      textAlign: "center",
      pointerEvents: "none",
      visibility: "visible",
    }),
  );
  goScore = new UIKit.Text({
    text: "Score: 0",
    fontSize: fsGoScore,
    fontWeight: "bold",
    color: "#f1f5f9",
    textAlign: "center",
    pointerEvents: "none",
    visibility: "visible",
  });
  menuGameOver.add(goScore);

  const restartBtn = new UIKit.Container({
    width: "100%",
    minWidth: Math.max(120, Math.round(200 * m)),
    height: btnH,
    backgroundColor: "rgba(76, 29, 149, 0.55)",
    borderRadius: brBtn,
    borderWidth: 2,
    borderColor: "rgba(196, 181, 253, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    pointerEvents: "auto",
    hover: { backgroundOpacity: 0.88 },
    onClick: function () {
      if (!self.erth || !self.erth.store) return;
      closeSnakeLeaderboard();
      resumeSnakeAudio(gameManager);
      const n = (self.erth.store.get("snake_restart_nonce") || 0) + 1;
      self.erth.store.set("snake_restart_nonce", n);
      self.erth.store.set("snake_game_over_active", false);
      menuGameOver.setProperties({ visibility: "hidden" });
      _log("restart nonce", n);
    },
    visibility: "visible",
  });
  restartBtn.add(
    new UIKit.Text({
      text: "Restart",
      fontSize: fsRestart,
      fontWeight: "bold",
      color: "#faf5ff",
      pointerEvents: "none",
      visibility: "visible",
    }),
  );
  menuGameOver.add(restartBtn);

  lbGoBtn = new UIKit.Container({
    width: "100%",
    minWidth: Math.max(120, Math.round(200 * m)),
    height: btnH,
    backgroundColor: "rgba(30, 41, 59, 0.75)",
    borderRadius: brBtn,
    borderWidth: 1,
    borderColor: "#64748b",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    pointerEvents: "auto",
    hover: { backgroundOpacity: 0.9 },
    onClick: function () {
      openSnakeLeaderboard();
    },
    visibility: "visible",
  });
  const lbGoLbl = new UIKit.Text({
    text: "Leaderboard",
    fontSize: fsLb,
    fontWeight: "bold",
    color: "#e2e8f0",
    pointerEvents: "none",
    visibility: "visible",
  });
  lbGoBtn.userData = { label: lbGoLbl };
  lbGoBtn.add(lbGoLbl);
  menuGameOver.add(lbGoBtn);
}

script.init = function (game) {
  gameManager = game;
  initLogger();

  const renderer = gameManager.renderer || (gameManager.app && gameManager.app.renderer);
  if (renderer && renderer.localClippingEnabled === false) renderer.localClippingEnabled = true;
  if (renderer && typeof UIKit !== "undefined" && UIKit.reversePainterSortStable) {
    try {
      renderer.setTransparentSort(UIKit.reversePainterSortStable);
    } catch (_e) {}
  }

  UIKitPointerEvents.initialize(game);

  _uikitCtx = {
    kind: "play",
    renderer: renderer,
    getUICamera: function () {
      return game.uiCamera;
    },
    gameLike: game,
  };

  editorPreview = false;
  uiRoot = new UIKit.Fullscreen(renderer, fullscreenModalProps());
  buildMenus(script);
  attachUiRoot(_uikitCtx);

  const u0 = getSessionUser();
  if (u0 && u0._id) loginFinished = true;
  subscribeLoginEvents();
  applyStartMenuVisibility();
  applyStartScreenAuth();

  if (script.erth && script.erth.store) {
    const st = script.erth.store;
    st.set("snake_play_nonce", 0);
    st.set("snake_restart_nonce", 0);
    st.set("snake_game_over_active", false);
    st.set("snake_game_over_saving", false);
    st.set("snake_game_over_score", 0);
  }
};

script.update = function () {
  if (_uikitCtx && !_uiAttached) attachUiRoot(_uikitCtx);

  if (!script.erth || !script.erth.store) return;
  const st = script.erth.store;
  const saving = !!st.get("snake_game_over_saving");
  const over = !!st.get("snake_game_over_active") && !saving;
  if (over) {
    const fs = st.get("snake_game_over_score") || 0;
    if (goScore) goScore.setProperties({ text: "Score: " + fs });
    if (menuGameOver) menuGameOver.setProperties({ visibility: "visible" });
    if (menuStart) menuStart.setProperties({ visibility: "hidden" });
  } else {
    if (menuGameOver) menuGameOver.setProperties({ visibility: "hidden" });
    applyStartMenuVisibility();
  }
};

script.dispose = function () {
  teardownUiRoot();
  gameManager = null;
};

script.onStop = function () {
  script.dispose();
};

script.onEditorAdded = async function (editor) {
  initLogger();
  if (uiRoot) return;

  let uiCam = editor.uiCamera;
  if (!uiCam && editor.ensureUICamera) {
    const maybe = editor.ensureUICamera();
    uiCam = typeof maybe.then === "function" ? await maybe : maybe;
  }

  const renderer = editor.renderer;
  if (renderer && renderer.localClippingEnabled === false) renderer.localClippingEnabled = true;
  if (renderer && typeof UIKit !== "undefined" && UIKit.reversePainterSortStable) {
    try {
      renderer.setTransparentSort(UIKit.reversePainterSortStable);
    } catch (_e) {}
  }

  UIKitPointerEvents.initialize({
    renderer: renderer,
    uiCamera: uiCam,
    scene: editor.scene,
    app: { renderer: renderer },
  });

  _uikitCtx = {
    kind: "editor",
    renderer: renderer,
    getUICamera: function () {
      return uiCam || editor.uiCamera;
    },
    gameLike: {
      renderer: renderer,
      uiCamera: uiCam,
      scene: editor.scene,
      app: { renderer: renderer },
    },
  };

  editorPreview = true;
  loginFinished = true;
  uiRoot = new UIKit.Fullscreen(renderer, fullscreenModalProps());
  buildMenus(script);
  attachUiRoot(_uikitCtx);
  subscribeLoginEvents();
  applyStartMenuVisibility();
  applyStartScreenAuth();
  if (script.erth && script.erth.store) {
    const st = script.erth.store;
    st.set("snake_game_over_saving", false);
  }
};

script.onEditorAttributesUpdated = function () {
  script.dispose();
};

script.onEditorDispose = function () {
  script.dispose();
};
