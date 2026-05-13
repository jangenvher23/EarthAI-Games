/**
 * Snake 3D — HUD: score (top center) + mute + theme (left; mute directly above theme column) + leaderboard is separate behavior.
 */

const script = this;

//Speaker icons
const VOICE_AUDIO_ICON_OFF =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M45.313 46.875c-.469 0-.781-.156-1.094-.469L3.594 5.781c-.625-.625-.625-1.563 0-2.188s1.563-.625 2.188 0l40.625 40.625c.625.625.625 1.563 0 2.188-.313.313-.625.469-1.094.469"/><path d="M42.188 44.375V4.688c0-.625-.313-1.094-.781-1.406s-1.094-.313-1.563 0L21.406 14.063h-9.531zM8.125 14.688c-.156.313-.313.625-.313.938v18.75c0 .938.625 1.563 1.563 1.563h12.031L39.844 46.72c.156 0 .313.156.313.156z"/></svg>';
const VOICE_AUDIO_ICON_ON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M31.875 4.531c-.469-.313-1.094-.156-1.563.156L15.156 15.625H4.688c-.938 0-1.563.625-1.563 1.563v15.625c0 .938.625 1.563 1.563 1.563h10.469L30.313 45.47c.313.156.625.313.938.313s.469 0 .781-.156c.469-.313.781-.781.781-1.406V5.938c0-.625-.313-1.25-.938-1.406m10.469 9.999c-.625-.625-1.563-.625-2.188 0s-.625 1.563 0 2.188C42.5 18.906 43.75 21.875 43.75 25s-1.25 6.094-3.594 8.281c-.625.625-.625 1.563 0 2.188.313.313.781.469 1.094.469s.781-.156 1.094-.469c2.969-2.813 4.531-6.406 4.531-10.469s-1.563-7.656-4.531-10.469"/><path d="M38.594 19.844c-.625-.625-1.563-.625-2.188.156-.625.625-.469 1.563.156 2.188.781.781 1.25 1.875 1.25 2.969s-.469 2.188-1.25 2.969a1.674 1.674 0 0 0-.156 2.188c.313.313.781.469 1.094.469s.781-.156 1.094-.469c1.563-1.406 2.344-3.281 2.344-5.156s-.938-4.063-2.344-5.313"/></svg>';

const UI_SIZE = 0.6;
const THEME_UI_MULT = 1.5;
const SCORE_UI_MULT = 0.75;
const MODAL_PANEL_OPACITY = 0.975;
const MODAL_PANEL_BG_RGBA = "rgba(2, 2, 3, " + MODAL_PANEL_OPACITY + ")";
const THEME_PANEL_BORDER = "#3f3f46";
const THEME_PANEL_RADIUS = 12;
const DEFAULT_SNAKE_THEME = "lilac";

/** Mobile-only: shrink HUD to ~30% of desktop logical sizes. Desktop/editor unchanged. */
const MOBILE_HUD_MULT = 0.3;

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

function mobHud() {
  return isMobile() ? MOBILE_HUD_MULT : 1;
}

function sc(n) {
  return Math.max(1, Math.round(Number(n) * UI_SIZE * mobHud()));
}

function scTheme(n) {
  return Math.max(1, Math.round(sc(n) * THEME_UI_MULT));
}


function getViewportPx(renderer) {
  const dom = renderer && renderer.domElement;
  const w = dom && dom.clientWidth > 0 ? dom.clientWidth : 1920;
  const h = dom && dom.clientHeight > 0 ? dom.clientHeight : 1080;
  return { w: w, h: h };
}

function estimateThemePanelHeightPx() {
  const d = scTheme(44);
  return (
    scTheme(14) +
    scTheme(16) +
    scTheme(14) +
    scTheme(16) +
    3 * d +
    2 * scTheme(10)
  );
}

function themePanelWidthPx() {
  return scTheme(44) + 2 * scTheme(14);
}

function mutePanelIconSize(outerSide) {
  const padX = scTheme(14);
  const padY = scTheme(16);
  const innerW = Math.max(8, outerSide - 2 * padX);
  const innerH = Math.max(8, outerSide - 2 * padY);
  return Math.min(innerW, innerH);
}

function muteIconDataUrl(bgmMuted) {
  const svg = bgmMuted ? VOICE_AUDIO_ICON_OFF : VOICE_AUDIO_ICON_ON;
  const colored = svg.replace("<svg ", '<svg fill="#e2e8f0" ');
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(colored);
}

function themeSwatches() {
  return [
    { key: "green", swatch: "#56f854", border: "#22c55e" },
    { key: "orange", swatch: "#ff8a3c", border: "#ea580c" },
    { key: "lilac", swatch: "#e879f9", border: "#a855f7" },
  ];
}

function applyScoreThemeColors(pill, text, th) {
  if (!pill || !text) return;
  let pillBg = "rgba(15, 23, 42, 0.78)";
  let borderC = "#475569";
  let txt = "#fef08a";
  if (th === "orange") {
    txt = "#ffedd5";
    pillBg = "rgba(124, 45, 18, 0.65)";
    borderC = "#fb923c";
  } else if (th === "lilac") {
    txt = "#fae8ff";
    pillBg = "rgba(88, 28, 135, 0.58)";
    borderC = "#c084fc";
  }
  pill.setProperties({ backgroundColor: pillBg, borderColor: borderC });
  text.setProperties({ color: txt });
}

function buildScorePillInto(parent) {
  const m = mobHud();
  const fs = Math.max(9, Math.round(28 * SCORE_UI_MULT * m));
  const padX = Math.max(4, Math.round(18 * SCORE_UI_MULT * m));
  const padY = Math.max(2, Math.round(8 * SCORE_UI_MULT * m));
  const br = Math.max(4, Math.round(14 * SCORE_UI_MULT * m));
  const pill = new UIKit.Container({
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: padX,
    paddingRight: padX,
    paddingTop: padY,
    paddingBottom: padY,
    borderRadius: br,
    borderWidth: 1,
    borderColor: "#475569",
    backgroundColor: "rgba(15, 23, 42, 0.78)",
    pointerEvents: "none",
    visibility: "visible",
  });
  const txt = new UIKit.Text({
    text: "Score: 0",
    fontSize: fs,
    fontWeight: "bold",
    color: "#fef08a",
    pointerEvents: "none",
    visibility: "visible",
  });
  pill.add(txt);
  parent.add(pill);
  return { pill: pill, text: txt };
}

function buildThemePanelInto(parent, onPick) {
  const THEME_SWATCHES = themeSwatches();
  const diam = scTheme(44);
  const half = Math.max(8, Math.round(diam / 2));

  const panel = new UIKit.Container({
    flexDirection: "column",
    alignItems: "center",
    gap: scTheme(10),
    padding: scTheme(14),
    paddingTop: scTheme(16),
    paddingBottom: scTheme(16),
    backgroundColor: MODAL_PANEL_BG_RGBA,
    opacity: 1,
    borderRadius: scTheme(THEME_PANEL_RADIUS),
    borderWidth: 1,
    borderColor: THEME_PANEL_BORDER,
    pointerEvents: "auto",
    visibility: "visible",
  });

  const buttons = [];
  for (let i = 0; i < THEME_SWATCHES.length; i++) {
    const t = THEME_SWATCHES[i];
    const btn = new UIKit.Container({
      width: diam,
      height: diam,
      borderRadius: half,
      borderWidth: 3,
      borderColor: t.border,
      backgroundColor: t.swatch,
      justifyContent: "center",
      alignItems: "center",
      cursor: "pointer",
      pointerEvents: "auto",
      hover: { backgroundOpacity: 0.92 },
      onClick: function () {
        if (onPick) onPick(t.key);
      },
      visibility: "visible",
    });
    panel.add(btn);
    buttons.push({ key: t.key, btn: btn });
  }

  parent.add(panel);
  return { wrap: panel, buttons: buttons };
}

function refreshThemeRing(themeButtons, selectedTheme) {
  if (!themeButtons) return;
  const sel = selectedTheme || DEFAULT_SNAKE_THEME;
  for (let i = 0; i < themeButtons.length; i++) {
    const row = themeButtons[i];
    const active = row.key === sel;
    row.btn.setProperties({
      borderWidth: active ? 4 : 3,
      opacity: active ? 1 : 0.75,
    });
  }
}

// -----------------------------------------------------------------------------
let gameManager = null;
let _log = function () {};
let _uikitCtx = null;
let _uiAttached = false;
let hudRoot = null;
let scoreOuter = null;
let themeOuter = null;
let scorePill = null;
let scoreHudText = null;
let themeWrap = null;
let themeButtons = null;
let selectedTheme = DEFAULT_SNAKE_THEME;
let muteOuter = null;
let muteHudImage = null;
let _lastBgmMutedForIcon = null;
let _layW = -1;
let _layH = -1;

function refreshMuteHudIcon() {
  if (!muteHudImage || !script.erth || !script.erth.store) return;
  const muted = !!script.erth.store.get("snake_bgm_muted");
  muteHudImage.setProperties({ src: muteIconDataUrl(muted) });
  _lastBgmMutedForIcon = muted;
}

function buildMuteHudInto(parent, pxSize) {
  const iconPx = mutePanelIconSize(pxSize);
  const wrap = new UIKit.Container({
    name: "Snake.AudioMute",
    width: pxSize,
    height: pxSize,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: scTheme(14),
    paddingRight: scTheme(14),
    paddingTop: scTheme(16),
    paddingBottom: scTheme(16),
    backgroundColor: MODAL_PANEL_BG_RGBA,
    opacity: 1,
    borderRadius: scTheme(THEME_PANEL_RADIUS),
    borderWidth: 1,
    borderColor: THEME_PANEL_BORDER,
    pointerEvents: "auto",
    cursor: "pointer",
    visibility: "visible",
    onClick: function () {
      if (!script.erth || !script.erth.store) return;
      const next = !script.erth.store.get("snake_bgm_muted");
      script.erth.store.set("snake_bgm_muted", next);
      refreshMuteHudIcon();
      _log("bgm mute", next);
    },
  });
  const img = new UIKit.Image({
    src: muteIconDataUrl(false),
    width: iconPx,
    height: iconPx,
    objectFit: "contain",
    pointerEvents: "none",
  });
  muteHudImage = img;
  wrap.add(img);
  parent.add(wrap);
  return wrap;
}

function layoutHudPixels(renderer) {
  if (!scoreOuter || !themeOuter || !renderer) return;
  const vp = getViewportPx(renderer);
  const w = vp.w;
  const h = vp.h;
  if (w < 64 || h < 64) {
    _layW = -1;
    return;
  }
  if (w === _layW && h === _layH) return;
  _layW = w;
  _layH = h;

  const topInset = Math.round(h * 0.015);
  const leftInset = Math.round(w * 0.015);
  const themeH = estimateThemePanelHeightPx();
  const themeTop = Math.max(0, Math.round((h - themeH) / 2));

  scoreOuter.setProperties({
    positionType: "absolute",
    positionLeft: 0,
    positionTop: topInset,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-start",
    pointerEvents: "none",
    zIndexOffset: 40,
  });

  themeOuter.setProperties({
    positionType: "absolute",
    positionLeft: leftInset,
    positionTop: themeTop,
    pointerEvents: "none",
    zIndexOffset: 50,
  });

  const themePanelW = themePanelWidthPx();
  const gapY = Math.round(h * 0.015);
  if (muteOuter) {
    muteOuter.setProperties({
      positionType: "absolute",
      positionLeft: leftInset,
      positionTop: Math.max(0, themeTop - gapY - themePanelW),
      width: themePanelW,
      height: themePanelW,
      pointerEvents: "auto",
      zIndexOffset: 50,
    });
    if (muteHudImage) {
      const iconSz = mutePanelIconSize(themePanelW);
      muteHudImage.setProperties({ width: iconSz, height: iconSz });
    }
  }
}

function attachHudRoot(ctx) {
  if (!hudRoot || !ctx) return false;
  if (_uiAttached) return true;
  const uiCam = typeof ctx.getUICamera === "function" ? ctx.getUICamera() : null;
  if (!uiCam) return false;
  UIKitPointerEvents.initialize(ctx.gameLike);
  uiCam.add(hudRoot);
  UIKitPointerEvents.registerRoot(hudRoot);
  const renderer =
    ctx.gameLike &&
    (ctx.gameLike.renderer || (ctx.gameLike.app && ctx.gameLike.app.renderer));
  if (renderer) layoutHudPixels(renderer);
  _uiAttached = true;
  return true;
}

function teardownHudRoot() {
  if (hudRoot) {
    try {
      UIKitPointerEvents.unregisterRoot(hudRoot);
    } catch (_e) {}
    try {
      if (hudRoot.parent) hudRoot.parent.remove(hudRoot);
    } catch (_e2) {}
    try {
      if (hudRoot.dispose) hudRoot.dispose();
    } catch (_e3) {}
  }
  hudRoot = null;
  scoreOuter = null;
  themeOuter = null;
  _uiAttached = false;
  _uikitCtx = null;
  scorePill = scoreHudText = null;
  themeWrap = themeButtons = null;
  muteOuter = null;
  muteHudImage = null;
  _lastBgmMutedForIcon = null;
  _layW = -1;
  _layH = -1;
}

function initLogger() {
  const LOG_TAG = "[snake.hud]";
  _log = function () {
    if (!script.getAttribute("debugLogs")) return;
    const nm = script.gameObject && script.gameObject.name ? script.gameObject.name : "?";
    const args = Array.prototype.slice.call(arguments);
    console.log.apply(console, [LOG_TAG, nm, "-"].concat(args));
  };
}

function buildHudTree(renderer, onThemePick) {
  hudRoot = new UIKit.Fullscreen(renderer, {
    pointerEvents: "none",
    backgroundOpacity: 0,
    renderOrder: 0,
  });

  scoreOuter = new UIKit.Container({
    name: "Snake.ScoreHud",
    positionType: "absolute",
    pointerEvents: "none",
    visibility: "visible",
  });
  const sp = buildScorePillInto(scoreOuter);
  scorePill = sp.pill;
  scoreHudText = sp.text;

  themeOuter = new UIKit.Container({
    name: "Snake.ThemeHud",
    positionType: "absolute",
    pointerEvents: "none",
    visibility: "visible",
  });
  const tr = buildThemePanelInto(themeOuter, onThemePick);
  themeWrap = tr.wrap;
  themeButtons = tr.buttons;

  const tpw = themePanelWidthPx();
  muteOuter = buildMuteHudInto(hudRoot, tpw);

  hudRoot.add(scoreOuter);
  hudRoot.add(themeOuter);

  layoutHudPixels(renderer);
  refreshMuteHudIcon();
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

  buildHudTree(renderer, function (key) {
    if (!script.erth || !script.erth.store) return;
    script.erth.store.set("snake_theme", key);
    selectedTheme = key;
    refreshThemeRing(themeButtons, selectedTheme);
    applyScoreThemeColors(scorePill, scoreHudText, key);
    _log("theme", key);
  });

  selectedTheme = DEFAULT_SNAKE_THEME;
  refreshThemeRing(themeButtons, selectedTheme);
  applyScoreThemeColors(scorePill, scoreHudText, DEFAULT_SNAKE_THEME);

  attachHudRoot(_uikitCtx);

  if (script.erth && script.erth.store && !script.erth.store.get("snake_theme")) {
    script.erth.store.set("snake_theme", DEFAULT_SNAKE_THEME);
  }
  if (script.erth && script.erth.store && script.erth.store.get("snake_bgm_muted") === undefined) {
    script.erth.store.set("snake_bgm_muted", false);
  }
  refreshMuteHudIcon();
};

script.update = function (deltaTime) {
  if (_uikitCtx && !_uiAttached) attachHudRoot(_uikitCtx);

  const renderer = gameManager && (gameManager.renderer || (gameManager.app && gameManager.app.renderer));
  if (renderer) layoutHudPixels(renderer);

  const dt =
    typeof deltaTime === "number" && isFinite(deltaTime) && deltaTime > 0 ? deltaTime : 1 / 60;
  if (_uiAttached) UIKitPointerEvents.update(dt);

  if (!script.erth || !script.erth.store) return;
  const st = script.erth.store;

  const live = st.get("snake_score");
  if (typeof live === "number" && scoreHudText) {
    scoreHudText.setProperties({ text: "Score: " + live });
  }

  const th = st.get("snake_theme") || DEFAULT_SNAKE_THEME;
  if (th !== selectedTheme) {
    selectedTheme = th;
    refreshThemeRing(themeButtons, selectedTheme);
    applyScoreThemeColors(scorePill, scoreHudText, th);
  }

  const bm = !!st.get("snake_bgm_muted");
  if (bm !== _lastBgmMutedForIcon) {
    refreshMuteHudIcon();
  }
};

script.dispose = function () {
  teardownHudRoot();
  gameManager = null;
};

script.onStop = function () {
  script.dispose();
};

script.onEditorAdded = async function (editor) {
  initLogger();
  if (hudRoot) return;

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

  gameManager = { renderer: renderer, uiCamera: uiCam, app: { renderer: renderer } };

  buildHudTree(renderer, function (key) {
    if (!script.erth || !script.erth.store) return;
    script.erth.store.set("snake_theme", key);
    selectedTheme = key;
    refreshThemeRing(themeButtons, selectedTheme);
    applyScoreThemeColors(scorePill, scoreHudText, key);
  });

  selectedTheme = DEFAULT_SNAKE_THEME;
  refreshThemeRing(themeButtons, selectedTheme);
  applyScoreThemeColors(scorePill, scoreHudText, DEFAULT_SNAKE_THEME);
  if (script.erth && script.erth.store && script.erth.store.get("snake_bgm_muted") === undefined) {
    script.erth.store.set("snake_bgm_muted", false);
  }
  refreshMuteHudIcon();

  attachHudRoot(_uikitCtx);
};

script.onEditorAttributesUpdated = function () {
  script.dispose();
};

script.onEditorDispose = function () {
  script.dispose();
};
