/**
 * Snake leaderboard UI (top 20, GameProgress over WebSocket).
 * Events: snake:leaderboardOpen, snake:leaderboardClose, snake:leaderboardNotice,
 *         snake:leaderboardSilentRefresh (refresh rows without opening).
 */

const EVENTS = {
  OPEN: "snake:leaderboardOpen",
  CLOSE: "snake:leaderboardClose",
  NOTICE: "snake:leaderboardNotice",
  SILENT_REFRESH: "snake:leaderboardSilentRefresh",
};

const COLORS = {
  overlay: 0x0f0c18,
  card: "rgba(2, 2, 3, 0.975)",
  cardBorder: 0x1d1d2a,
  row: 0x0b0b11,
  rowBorder: 0x151522,
  text: 0xffffff,
  textDim: 0xa0a0b0,
  textMuted: 0x7a7a92,
  green: 0x33d17a,
};

const SVG_TROPHY =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M17 3V2H7v1H3v3a4 4 0 004 4h.06A5.002 5.002 0 0011 13.9V17H8v2h8v-2h-3v-3.1A5.002 5.002 0 0016.94 10H17a4 4 0 004-4V3h-4zm-10 5a2 2 0 01-2-2V5h2v3zm12-2a2 2 0 01-2 2V5h2v1z"/></svg>';
const SVG_CLOSE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
const SVG_REFRESH =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';

let modalEl = null;
let listEl = null;
let rows = [];
let openToken = null;
let closeToken = null;
let noticeToken = null;
let silentRefreshToken = null;
let gameManager = null;
let rootRef = null;
let noticeWrapEl = null;
let noticeTextEl = null;
let noticeHideTimer = null;
let noticeBlinkTimer = null;
let noticePanelEl = null;
let lastViewportW = -1;

let _lbMobile = null;
let lbTableHeaderEl = null;
let lbTitleBarEl = null;
let lbTitleTextEl = null;
let lbHeaderLeftEl = null;
let lbHeaderCells = [];

const script = this;

const DESKTOP_LB_SCALE = 0.85;
const MOBILE_LB_COL_MULT = 0.3;
const MOBILE_LB_WIDTH_FACTOR = 0.35;
const DESKTOP_LB_WIDTH_FACTOR = 1.15;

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

function desk(n) {
  return Math.max(1, Math.round(n * DESKTOP_LB_SCALE));
}

function cellW(base) {
  if (isMobile()) return Math.max(14, Math.round(base * MOBILE_LB_COL_MULT));
  return desk(base);
}

/** Column width: mobile uses _lbMobile pack (fits panel); desktop uses desk-scaled bases. */
function colW(which) {
  if (isMobile() && _lbMobile && typeof _lbMobile[which] === "number") return _lbMobile[which];
  const B = { rank: 40, player: 114, best: 110, last: 110, date: 106 };
  return desk(B[which] || 40);
}

function colGap() {
  if (isMobile() && _lbMobile) return _lbMobile.gap;
  return desk(10);
}

function rowPad() {
  if (isMobile() && _lbMobile) return _lbMobile.rowPad;
  return cellW(10);
}

function desktopLeaderboardWidthPx() {
  return Math.max(1, Math.round(desk(506) * DESKTOP_LB_WIDTH_FACTOR));
}

function computeMobileLbPack(vp) {
  const inset = Math.round(vp.w * 0.015);
  const bottomInset = Math.max(Math.round(vp.h * 0.015), inset);
  const panelWRaw = Math.min(Math.round(vp.w * 0.92), Math.max(260, vp.w - 2 * inset));
  const panelW = Math.max(100, Math.round(panelWRaw * MOBILE_LB_WIDTH_FACTOR));
  const pad = Math.max(8, Math.round(10 + 6 * MOBILE_LB_COL_MULT));
  const inner = Math.max(48, panelW - 2 * pad);
  const gap = 4;
  const avail = Math.max(40, inner - 4 * gap);
  const rank = Math.max(14, Math.floor(avail * 0.1));
  const player = Math.max(22, Math.floor(avail * 0.28));
  const best = Math.max(18, Math.floor(avail * 0.19));
  const last = Math.max(18, Math.floor(avail * 0.19));
  const date = Math.max(16, avail - rank - player - best - last);
  const maxH = Math.min(Math.round(vp.h * 0.48), 400);
  const listH = Math.max(96, Math.min(maxH - 128, Math.floor(vp.h * 0.32)));
  return {
    inset: inset,
    bottomInset: bottomInset,
    panelW: panelW,
    pad: pad,
    maxH: maxH,
    listH: listH,
    rank: rank,
    player: player,
    best: best,
    last: last,
    date: date,
    gap: gap,
    rowPad: 4,
  };
}

function syncTableHeaderLayout() {
  if (!lbTableHeaderEl || !lbHeaderCells || lbHeaderCells.length !== 5) return;
  if (isMobile() && _lbMobile) {
    const w = _lbMobile;
    lbTableHeaderEl.setProperties({ gap: w.gap, padding: w.rowPad });
    lbHeaderCells[0].setProperties({ width: w.rank });
    lbHeaderCells[1].setProperties({ width: w.player });
    lbHeaderCells[2].setProperties({ width: w.best });
    lbHeaderCells[3].setProperties({ width: w.last });
    lbHeaderCells[4].setProperties({ width: w.date });
  } else {
    lbTableHeaderEl.setProperties({ gap: desk(10), padding: desk(10) });
    lbHeaderCells[0].setProperties({ width: desk(40) });
    lbHeaderCells[1].setProperties({ width: desk(114) });
    lbHeaderCells[2].setProperties({ width: desk(110) });
    lbHeaderCells[3].setProperties({ width: desk(110) });
    lbHeaderCells[4].setProperties({ width: desk(106) });
  }
}

function getViewportPx(renderer) {
  const dom = renderer && renderer.domElement;
  const w = dom && dom.clientWidth > 0 ? dom.clientWidth : 1920;
  const h = dom && dom.clientHeight > 0 ? dom.clientHeight : 1080;
  return { w: w, h: h };
}

function hudInsetLeftPx() {
  const r = gameManager && (gameManager.renderer || (gameManager.app && gameManager.app.renderer));
  const vp = getViewportPx(r);
  return Math.round(vp.w * 0.015);
}

function hudInsetBottomPx() {
  const r = gameManager && (gameManager.renderer || (gameManager.app && gameManager.app.renderer));
  const vp = getViewportPx(r);
  return Math.round(vp.h * 0.015);
}

function contentScale() {
  return isMobile() ? MOBILE_LB_COL_MULT : 1;
}

function s(n) {
  const v = Math.round((n || 0) * contentScale());
  if (isMobile()) return Math.max(10, v);
  return Math.max(1, v);
}

function stopNoticeEffects() {
  if (noticeHideTimer) {
    clearTimeout(noticeHideTimer);
    noticeHideTimer = null;
  }
  if (noticeBlinkTimer) {
    clearInterval(noticeBlinkTimer);
    noticeBlinkTimer = null;
  }
  if (noticeWrapEl) noticeWrapEl.setProperties({ visibility: "hidden" });
}

function showRankNotice(data) {
  const msg = data && data.message ? String(data.message) : "";
  const durationMs =
    data && data.durationMs ? Math.max(10000, parseInt(data.durationMs, 10) || 10000) : 10000;
  if (!msg || !noticeWrapEl || !noticeTextEl) return;
  stopNoticeEffects();
  let blinkOn = true;
  noticeTextEl.setProperties({ text: msg, color: "#ffe600" });
  if (noticePanelEl) {
    noticePanelEl.setProperties({
      backgroundColor: "rgba(38, 32, 0, 0.95)",
      borderColor: "#ffd400",
      backgroundOpacity: 1,
    });
  }
  noticeWrapEl.setProperties({ visibility: "visible" });
  noticeBlinkTimer = setInterval(function () {
    blinkOn = !blinkOn;
    if (noticeTextEl) noticeTextEl.setProperties({ color: blinkOn ? "#ffe600" : "#fff6a3" });
    if (noticePanelEl) noticePanelEl.setProperties({ borderColor: blinkOn ? "#ffd400" : "#fff176" });
  }, 220);
  noticeHideTimer = setTimeout(function () {
    stopNoticeEffects();
  }, durationMs);
}

function applyResponsiveLayout() {
  if (!modalEl || !rootRef) return;
  if (isMobile()) {
    const r = gameManager && (gameManager.renderer || (gameManager.app && gameManager.app.renderer));
    const vp = getViewportPx(r);
    _lbMobile = computeMobileLbPack(vp);
    const w = _lbMobile;

    rootRef.setProperties({ alignItems: "flex-end", justifyContent: "flex-end" });

    modalEl.setProperties({
      positionType: "absolute",
      positionLeft: undefined,
      positionTop: undefined,
      positionRight: w.inset,
      positionBottom: w.bottomInset,
      width: w.panelW,
      maxHeight: w.maxH,
      padding: w.pad,
    });
    modalEl.scale.set(1, 1, 1);
    modalEl.position.set(0, 0, 0.01);

    if (listEl) {
      listEl.setProperties({
        height: w.listH,
        gap: Math.max(2, Math.round(6 * MOBILE_LB_COL_MULT)),
        marginTop: Math.max(4, Math.round(8 * MOBILE_LB_COL_MULT)),
        width: "100%",
      });
    }
    if (lbTitleBarEl) lbTitleBarEl.setProperties({ marginBottom: 8 });
    if (lbHeaderLeftEl) lbHeaderLeftEl.setProperties({ gap: 6, paddingRight: 40 });
    if (lbTitleTextEl) lbTitleTextEl.setProperties({ fontSize: s(14) });
    if (lbTableHeaderEl) lbTableHeaderEl.setProperties({ marginTop: 6 });

    syncTableHeaderLayout();
    if (rows && rows.length > 0) renderRows();
  } else {
    _lbMobile = null;
    rootRef.setProperties({ alignItems: "flex-start", justifyContent: "flex-start" });
    modalEl.setProperties({
      positionType: "absolute",
      positionLeft: hudInsetLeftPx(),
      positionRight: undefined,
      positionTop: undefined,
      positionBottom: hudInsetBottomPx(),
      width: desktopLeaderboardWidthPx(),
      maxHeight: desk(430),
      padding: desk(18),
    });
    modalEl.scale.set(1, 1, 1);
    modalEl.position.set(0, 0, 0.01);
    if (listEl) {
      listEl.setProperties({
        height: desk(290),
        gap: desk(6),
        marginTop: desk(10),
        width: "100%",
      });
    }
    if (lbTitleBarEl) lbTitleBarEl.setProperties({ marginBottom: desk(14) });
    if (lbHeaderLeftEl) lbHeaderLeftEl.setProperties({ gap: 10, paddingRight: 60 });
    if (lbTitleTextEl) lbTitleTextEl.setProperties({ fontSize: s(20) });
    if (lbTableHeaderEl) lbTableHeaderEl.setProperties({ marginTop: desk(14) });

    syncTableHeaderLayout();
    if (rows && rows.length > 0) renderRows();
  }
}

function toCssHexColor(c) {
  if (c == null) return undefined;
  if (typeof c === "string") return c;
  if (typeof c === "number" && isFinite(c)) {
    const hex = (c >>> 0).toString(16).padStart(6, "0").slice(-6);
    return "#" + hex;
  }
  return undefined;
}

function tintSvg(svgSrc, cssHex) {
  if (!svgSrc || !cssHex) return svgSrc;
  return svgSrc
    .replace(/fill="currentColor"/gi, 'fill="' + cssHex + '"')
    .replace(/stroke="currentColor"/gi, 'stroke="' + cssHex + '"');
}

function iconPx(base) {
  return Math.max(10, Math.round(base * (isMobile() ? MOBILE_LB_COL_MULT : 1)));
}

function formatScore(n) {
  const v = Math.max(0, parseInt(n, 10) || 0);
  return String(v);
}

function getSendWs() {
  if (
    gameManager &&
    gameManager.player &&
    gameManager.player.userData &&
    gameManager.player.userData.sendWsMessage
  ) {
    return gameManager.player.userData.sendWsMessage;
  }
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}

function isLoggedIn() {
  return !!(typeof globalThis !== "undefined" && globalThis.sessionUser && globalThis.sessionUser._id);
}

function iconButton(onClick, svgSrc, svgColor) {
  const px = iconPx(18);
  const hex = toCssHexColor(svgColor != null ? svgColor : 0xe2e8f0);
  const content = tintSvg(svgSrc, hex);
  const b = new UIKit.Container({
    width: px,
    height: px,
    padding: 0,
    backgroundOpacity: 0,
    borderWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    overflow: "visible",
    onClick: onClick,
  });
  try {
    b.add(
      new UIKit.Svg({
        content: content,
        width: px,
        height: px,
        color: hex,
        renderOrder: 1,
        pointerEvents: "none",
      }),
    );
  } catch (_e) {}
  return b;
}

function makeCell(width, text, textColor, isHeader, align) {
  align = align || "center";
  const c = new UIKit.Container({
    width: width || 60,
    padding: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: align === "left" ? "flex-start" : "center",
  });
  c.add(
    new UIKit.Text({
      text: text != null ? String(text) : "",
      fontSize: s(isHeader ? 14 : 15),
      color: textColor != null ? textColor : COLORS.text,
      textAlign: align === "left" ? "left" : "center",
    }),
  );
  return c;
}

function clearList() {
  if (!listEl) return;
  while (listEl.children && listEl.children.length > 0) {
    const child = listEl.children[0];
    listEl.remove(child);
    if (child && child.dispose) child.dispose();
  }
}

function showLoading() {
  if (!listEl) return;
  clearList();
  const loader = new UIKit.Container({
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: 200,
  });
  loader.add(new UIKit.Text({ text: "Loading...", fontSize: s(18), color: COLORS.textDim }));
  listEl.add(loader);
}

function fetchLeaderboard() {
  showLoading();
  const sendWs = getSendWs();
  if (!sendWs) {
    rows = [];
    renderRows();
    return;
  }
  sendWs("api:gameProgress:getLeaderboard", { limit: 20, sortBy: "ranking" }, function (resp) {
    if (!resp || !resp.success || !Array.isArray(resp.data)) {
      rows = [];
      renderRows();
      return;
    }
    rows = resp.data.map(function (p) {
      const meta = p && p.metadata ? p.metadata : {};
      const username =
        meta.username || meta.playerName || meta.name || (p.userId ? String(p.userId).slice(0, 6) : "Player");
      const bestScore = meta.bestScore != null ? parseInt(meta.bestScore, 10) : 0;
      let lastScore = meta.lastScore != null ? parseInt(meta.lastScore, 10) : bestScore;
      if (isNaN(bestScore)) bestScore = 0;
      if (isNaN(lastScore)) lastScore = bestScore;
      const date = meta.lastPlayDate || meta.date || meta.lastFinishedAt || "";
      return {
        userId: p.userId,
        username: username,
        ranking: p.ranking || 0,
        bestScore: bestScore,
        lastScore: lastScore,
        date: date,
      };
    });
    renderRows();
  });
}

function renderRows() {
  if (!listEl) return;
  clearList();
  if (!rows || rows.length === 0) {
    const empty = new UIKit.Container({ padding: 16, width: "100%" });
    empty.add(new UIKit.Text({ text: "No records yet", fontSize: s(15), color: COLORS.textDim }));
    listEl.add(empty);
    return;
  }
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const rank = i + 1;
    const dateText = r.date ? String(r.date).slice(0, 10) : "--";
    const row = new UIKit.Container({
      flexDirection: "row",
      padding: rowPad(),
      backgroundColor: COLORS.row,
      backgroundOpacity: 0.92,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: COLORS.rowBorder,
      gap: colGap(),
      alignItems: "center",
    });
    row.add(makeCell(colW("rank"), rank, COLORS.textDim, false, "center"));
    row.add(makeCell(colW("player"), r.username || "Player", COLORS.text, false, "left"));
    row.add(makeCell(colW("best"), formatScore(r.bestScore), COLORS.green, false, "center"));
    row.add(makeCell(colW("last"), formatScore(r.lastScore), COLORS.textDim, false, "center"));
    row.add(makeCell(colW("date"), dateText, COLORS.textDim, false, "center"));
    listEl.add(row);
  }
}

function show() {
  if (!modalEl || !listEl) return;
  if (!isLoggedIn()) return;
  if (rootRef) rootRef.setProperties({ pointerEvents: "none" });
  const doShow = function () {
    if (!modalEl) return;
    modalEl.setProperties({ visibility: "visible", pointerEvents: "auto" });
    fetchLeaderboard();
  };
  if (typeof requestAnimationFrame !== "undefined") requestAnimationFrame(doShow);
  else setTimeout(doShow, 0);
}

function hide() {
  if (!modalEl) return;
  stopNoticeEffects();
  modalEl.setProperties({ visibility: "hidden", pointerEvents: "none" });
}

function subscribeEvents() {
  if (typeof EventBus === "undefined" || !EventBus.instance) return;
  openToken = EventBus.instance.subscribe(EVENTS.OPEN, function () {
    show();
  });
  closeToken = EventBus.instance.subscribe(EVENTS.CLOSE, function () {
    hide();
  });
  noticeToken = EventBus.instance.subscribe(EVENTS.NOTICE, function (data) {
    showRankNotice(data);
  });
  silentRefreshToken = EventBus.instance.subscribe(EVENTS.SILENT_REFRESH, function () {
    fetchLeaderboard();
  });
}

function unsubscribeEvents() {
  if (typeof EventBus === "undefined" || !EventBus.instance) return;
  if (openToken != null) {
    EventBus.instance.unsubscribe(openToken);
    openToken = null;
  }
  if (closeToken != null) {
    EventBus.instance.unsubscribe(closeToken);
    closeToken = null;
  }
  if (noticeToken != null) {
    EventBus.instance.unsubscribe(noticeToken);
    noticeToken = null;
  }
  if (silentRefreshToken != null) {
    EventBus.instance.unsubscribe(silentRefreshToken);
    silentRefreshToken = null;
  }
}

script.init = function (game) {
  gameManager = game;
  UIKitPointerEvents.initialize(game);
  if (game.renderer) {
    if (game.renderer.localClippingEnabled === false) game.renderer.localClippingEnabled = true;
    if (typeof UIKit !== "undefined" && UIKit.reversePainterSortStable) {
      try {
        game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
      } catch (_e) {}
    }
  }

  script.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: "column",
    padding: 0,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    pointerEvents: "none",
    renderOrder: 520,
    "*": { renderOrder: 520 },
  });
  game.uiCamera.add(script.root);
  UIKitPointerEvents.registerRoot(script.root);
  rootRef = script.root;

  if (!script.root || typeof UIKit === "undefined") return;

  subscribeEvents();

  modalEl = new UIKit.Container({
    flexDirection: "column",
    alignItems: "stretch",
    padding: desk(18),
    backgroundColor: COLORS.card,
    backgroundOpacity: 0.975,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    width: desktopLeaderboardWidthPx(),
    maxHeight: desk(430),
    positionType: "absolute",
    positionLeft: hudInsetLeftPx(),
    positionBottom: hudInsetBottomPx(),
    pointerEvents: "auto",
    visibility: "hidden",
    renderOrder: 520,
    onClick: function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
    },
  });

  const header = new UIKit.Container({
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    positionType: "relative",
    marginBottom: desk(14),
  });
  lbTitleBarEl = header;
  const left = new UIKit.Container({ flexDirection: "row", alignItems: "center", gap: 10, paddingRight: 60 });
  lbHeaderLeftEl = left;
  left.add(
    new UIKit.Svg({
      content: tintSvg(SVG_TROPHY, "#f5d78a"),
      width: iconPx(20),
      height: iconPx(20),
      color: "#f5d78a",
      renderOrder: 1,
      pointerEvents: "none",
    }),
  );
  lbTitleTextEl = new UIKit.Text({
    text: "Snake Leaderboard",
    fontSize: s(20),
    fontWeight: "bold",
    color: COLORS.text,
  });
  left.add(lbTitleTextEl);
  header.add(left);

  const right = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    positionType: "absolute",
    positionRight: 0,
    positionTop: 0,
    positionBottom: 0,
  });
  right.add(
    iconButton(function () {
      fetchLeaderboard();
    }, SVG_REFRESH, 0x5eead4),
  );
  right.add(
    iconButton(function () {
      hide();
    }, SVG_CLOSE, 0xff8f73),
  );
  header.add(right);
  modalEl.add(header);

  lbTableHeaderEl = new UIKit.Container({
    flexDirection: "row",
    padding: desk(10),
    backgroundColor: COLORS.row,
    borderRadius: 10,
    marginTop: desk(14),
    gap: desk(10),
  });
  lbHeaderCells = [
    makeCell(desk(40), "#", COLORS.textMuted, true, "center"),
    makeCell(desk(114), "Player", COLORS.textMuted, true, "left"),
    makeCell(desk(110), "Best Score", COLORS.textMuted, true, "center"),
    makeCell(desk(110), "Last Score", COLORS.textMuted, true, "center"),
    makeCell(desk(106), "Date", COLORS.textMuted, true, "center"),
  ];
  for (let hi = 0; hi < lbHeaderCells.length; hi++) {
    lbTableHeaderEl.add(lbHeaderCells[hi]);
  }
  modalEl.add(lbTableHeaderEl);

  listEl = new UIKit.Container({
    flexDirection: "column",
    gap: desk(6),
    marginTop: desk(10),
    width: "100%",
    height: desk(290),
    overflow: "scroll",
  });
  modalEl.add(listEl);

  noticeWrapEl = new UIKit.Container({
    positionType: "absolute",
    positionLeft: 0,
    positionRight: 0,
    positionTop: 0,
    positionBottom: 0,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
    visibility: "hidden",
  });
  noticePanelEl = new UIKit.Container({
    paddingLeft: 14,
    paddingRight: 14,
    paddingTop: 8,
    paddingBottom: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ffd400",
    backgroundColor: "rgba(38, 32, 0, 0.95)",
    pointerEvents: "none",
  });
  noticeTextEl = new UIKit.Text({
    text: "",
    fontSize: 16,
    color: "#22c55e",
    fontWeight: "bold",
    textAlign: "center",
  });
  noticePanelEl.add(noticeTextEl);
  noticeWrapEl.add(noticePanelEl);
  modalEl.add(noticeWrapEl);

  script.root.add(modalEl);
  lastViewportW = -1;
  applyResponsiveLayout();
};

script.onStart = function () {};

script.update = function (deltaTime) {
  if (typeof window !== "undefined" && window.innerWidth !== lastViewportW) {
    lastViewportW = window.innerWidth;
    applyResponsiveLayout();
  }
  UIKitPointerEvents.update(deltaTime);
};

script.dispose = function () {
  unsubscribeEvents();
  if (noticeHideTimer) {
    clearTimeout(noticeHideTimer);
    noticeHideTimer = null;
  }
  if (noticeBlinkTimer) {
    clearInterval(noticeBlinkTimer);
    noticeBlinkTimer = null;
  }
  if (script.root) {
    try {
      UIKitPointerEvents.unregisterRoot(script.root);
    } catch (_e) {}
    try {
      if (script.root.parent) script.root.parent.remove(script.root);
    } catch (_e2) {}
    try {
      if (script.root.dispose) script.root.dispose();
    } catch (_e3) {}
    script.root = null;
  }
  modalEl = null;
  listEl = null;
  noticeWrapEl = null;
  noticeTextEl = null;
  noticePanelEl = null;
  _lbMobile = null;
  lbTableHeaderEl = null;
  lbTitleBarEl = null;
  lbTitleTextEl = null;
  lbHeaderLeftEl = null;
  lbHeaderCells = [];
  UIKitPointerEvents.deinitialize();
};

script.onStop = function () {
  script.dispose();
};
