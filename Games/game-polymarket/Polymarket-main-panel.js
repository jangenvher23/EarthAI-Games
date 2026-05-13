// Polymarket UIKit Main Panel
// Requires Polymarket-Endpoints.js for API access.

const PREFIX = "[Polymarket][MainPanel]";
const CARD_GAP = 12;
const PAGE_SIZE = 12; // 3x4 cards
const MAX_COLS = 4;

let gameRef = null;
let root = null;
let uiManager = null;

let statusTextEl = null;
let tabsRowEl = null;
let contentEl = null;
let pagerEl = null;
let pagerLoadingTextEl = null;
let searchInputEl = null;
let loadingOverlayEl = null;
let isLoading = false;

let isDisposed = false;
let activeItems = [];
let activeHasNext = false;
let activeRequestId = 0;
let searchQuery = "";

let activeTabId = "trending";
let modalMarket = null;
let modalDetails = null;
let modalStatus = "idle"; // idle | loading | loaded | error
let modalErrorText = "";
let pageByTab = {};

let marketHistory = {}; // marketId -> [{yes,no,ts}]

let modalOverlayEl = null;
let modalRoot = null;

let inFlightLoad = null;
let inFlightLoadKey = "";
let lastPollLoadAt = 0;

let modalPollIntervalId = null;
let modalPollRequestId = 0;

let lastRenderedSig = "";

// SVG icons (copied from game-brawl/leaderboard-ui.js)
var SVG_CLOSE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';

function toCssHexColor(c) {
  if (c == null) return undefined;
  if (typeof c === "string") return c;
  if (typeof c === "number" && isFinite(c)) {
    var hex = (c >>> 0).toString(16).padStart(6, "0").slice(-6);
    return "#" + hex;
  }
  return undefined;
}

function iconButton(onClick, svgSrc, svgColor) {
  var b = new UIKit.Container({
    width: 18,
    height: 18,
    padding: 0,
    backgroundOpacity: 0,
    borderWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    overflow: "visible",
    pointerEvents: "auto",
    onClick: onClick,
  });
  if (svgSrc && typeof UIKit !== "undefined" && UIKit.Svg) {
    try {
      b.setProperties({ flexDirection: "row", gap: 6 });
      b.add(new UIKit.Svg({
        content: svgSrc,
        width: 18,
        height: 18,
        color: toCssHexColor(svgColor != null ? svgColor : 0xA0A0B0),
        renderOrder: 4,
        pointerEvents: "none",
      }));
    } catch (_) {}
  }
  return b;
}

function setLoading(v) {
  isLoading = !!v;
  try {
    if (loadingOverlayEl) loadingOverlayEl.visible = isLoading;
    if (contentEl) contentEl.visible = !isLoading;
    if (pagerLoadingTextEl) pagerLoadingTextEl.setProperties({ text: isLoading ? `Loading ${PAGE_SIZE} polls...` : "" });
  } catch (_) {}
  if (isLoading) setStatus("", true);
}

function hidePanel() {
  try { closeModal(); } catch (_) {}
  try {
    const prov = getProvider(activeTabId);
    if (prov && typeof prov.deactivate === "function") prov.deactivate();
  } catch (_) {}
  try { if (root) root.visible = false; } catch (_) {}
  try {
    if (uiManager) uiManager.visible = false;
    if (uiManager && uiManager.buttonLabel) uiManager.buttonLabel.setProperties({ text: "Open API Panel" });
    if (uiManager && uiManager.buttonRoot) uiManager.buttonRoot.visible = true;
  } catch (_) {}
}

function showPanel() {
  try { if (root) root.visible = true; } catch (_) {}
  try {
    if (uiManager) uiManager.visible = true;
    if (uiManager && uiManager.buttonRoot) uiManager.buttonRoot.visible = false;
  } catch (_) {}
  void loadActivePage({ force: true });
}

function ensureUiManager(game) {
  if (globalThis.__pmUiManager) return globalThis.__pmUiManager;
  const manager = {
    visible: true,
    roots: [],
    buttonRoot: null,
    buttonLabel: null,
    registerRoot: function (r) {
      if (!r) return;
      if (this.roots.indexOf(r) < 0) this.roots.push(r);
      r.visible = this.visible;
    },
    unregisterRoot: function (r) {
      this.roots = this.roots.filter(function (x) { return x !== r; });
    },
    toggle: function () {
      if (this.visible) showPanel();
      else hidePanel();
    },
    ensureButton: function (g) {
      if (this.buttonRoot) return;
      this.buttonRoot = new UIKit.Fullscreen(g.renderer, {
        pointerEvents: "none",
        backgroundOpacity: 0,
        renderOrder: 90,
        "*": { renderOrder: 90 },
      });
      g.uiCamera.add(this.buttonRoot);
      UIKitPointerEvents.registerRoot(this.buttonRoot);

      const wrap = new UIKit.Container({
        positionType: "absolute",
        positionTop: 12,
        positionLeft: 0,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      });
      const btn = new UIKit.Container({
        padding: 8,
        paddingX: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 0x2A2E3D,
        backgroundColor: 0x10131D,
        backgroundOpacity: 0.94,
        pointerEvents: "auto",
        cursor: "pointer",
        alignItems: "center",
        onClick: function () { showPanel(); },
      });
      this.buttonLabel = new UIKit.Text({ text: "Open Panel", fontSize: 11, fontWeight: "bold", color: "white", pointerEvents: "none" });
      btn.add(this.buttonLabel);
      wrap.add(btn);
      this.buttonRoot.add(wrap);
      this.buttonRoot.visible = false;
    },
  };
  manager.ensureButton(game);
  globalThis.__pmUiManager = manager;
  return manager;
}

function lower(v) {
  try { return String(v || "").toLowerCase(); } catch (_) { return ""; }
}

function toArrayMaybeJson(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const p = JSON.parse(value);
      return Array.isArray(p) ? p : null;
    } catch (_) {
      return null;
    }
  }
  return null;
}

function clearContainer(container) {
  if (!container || !container.children) return;
  while (container.children.length > 0) {
    const c = container.children[0];
    try { container.remove(c); } catch (_) { break; }
  }
}

function ensureTabsRegistry() {
  if (!globalThis.PolymarketTabProviders) globalThis.PolymarketTabProviders = {};
  if (!Array.isArray(globalThis.PolymarketTabs)) globalThis.PolymarketTabs = [];
  if (typeof globalThis.registerPolymarketTabProvider !== "function") {
    globalThis.registerPolymarketTabProvider = function registerPolymarketTabProvider(provider) {
      if (!provider || !provider.id) return;
      globalThis.PolymarketTabProviders[provider.id] = provider;
      const tab = { id: provider.id, label: provider.label || provider.id };
      const idx = globalThis.PolymarketTabs.findIndex(function (x) { return x && x.id === tab.id; });
      if (idx >= 0) globalThis.PolymarketTabs[idx] = tab;
      else globalThis.PolymarketTabs.push(tab);
    };
  }
}

function getTabs() {
  ensureTabsRegistry();
  return globalThis.PolymarketTabs.slice();
}

function getProvider(tabId) {
  ensureTabsRegistry();
  return globalThis.PolymarketTabProviders ? globalThis.PolymarketTabProviders[tabId] : null;
}

function normalizeMarket(raw) {
  if (!raw) return null;
  const outcomes = toArrayMaybeJson(raw.outcomes) || toArrayMaybeJson(raw.outcomeNames);
  const prices = toArrayMaybeJson(raw.outcomePrices) || toArrayMaybeJson(raw.outcome_price);
  if (!outcomes || !prices || outcomes.length < 2 || prices.length < 2) return null;

  const yesIdx = outcomes.findIndex(function (o) {
    const t = lower(o);
    return t === "yes" || t === "true" || t.includes("yes");
  });
  const noIdx = outcomes.findIndex(function (o) {
    const t = lower(o);
    return t === "no" || t === "false" || t.includes("no");
  });
  const yi = yesIdx >= 0 ? yesIdx : 0;
  const ni = noIdx >= 0 ? noIdx : 1;
  const yes = parseFloat(String(prices[yi]), 10);
  const no = parseFloat(String(prices[ni]), 10);
  const choices = [];
  for (let i = 0; i < outcomes.length; i++) {
    const lbl = String(outcomes[i] || "").trim();
    const p = parseFloat(String(prices[i]), 10);
    if (!lbl || isNaN(p)) continue;
    choices.push({ label: lbl, price: p });
  }
  const endDate = raw.endDate || raw.end_date || raw.end_time || null;
  const active = raw.active !== false && raw.closed !== true;
  const rawTitle = raw.question || raw.title || raw.groupItemTitle || raw.group_item_title || raw.event_title || raw.slug || "(untitled market)";
  const title = String(rawTitle).replace(/^will\s+/i, "").trim();
  return {
    id: raw.id || raw.market_id || raw.condition_id || raw.slug || null,
    slug: raw.slug || "",
    title: title || "(untitled market)",
    yes: isNaN(yes) ? null : yes,
    no: isNaN(no) ? null : no,
    choices: choices,
    active: active,
    volume: Number(raw.volume_num ?? raw.volume ?? raw.volume24hr ?? 0) || 0,
    endDate: endDate,
    raw: raw,
  };
}

function getCurrentPage() {
  if (!pageByTab[activeTabId]) pageByTab[activeTabId] = 0;
  return pageByTab[activeTabId];
}

function setCurrentPage(v) {
  pageByTab[activeTabId] = Math.max(0, v);
}

function setStatus(text, ok) {
  if (!statusTextEl) return;
  // Keep the header clean: only show errors in the status line.
  if (ok !== false) text = "";
  statusTextEl.setProperties({
    text: text || "",
    color: ok === false ? 0xC77D7D : 0x8FB2E0,
    opacity: 0.9,
  });
}

function formatVolume(v) {
  const n = Number(v) || 0;
  if (n >= 1000000000) return `$${(n / 1000000000).toFixed(2)}B`;
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${Math.round(n)}`;
}

function formatEndShort(s) {
  if (!s) return "Open";
  const t = Date.parse(String(s));
  if (Number.isNaN(t)) return "Open";
  const d = new Date(t);
  const mo = d.toLocaleString("en-US", { month: "short" });
  const day = d.getDate();
  return `${mo} ${day}`;
}

function getPrimaryPrice(m) {
  if (typeof m.yes === "number") return m.yes;
  if (Array.isArray(m.choices) && m.choices[0] && typeof m.choices[0].price === "number") return m.choices[0].price;
  return null;
}

function pushHistory(markets) {
  const now = Date.now();
  for (let i = 0; i < markets.length; i++) {
    const m = markets[i];
    const p = getPrimaryPrice(m);
    if (!m || !m.id || p == null) continue;
    if (!Array.isArray(marketHistory[m.id])) marketHistory[m.id] = [];
    marketHistory[m.id].push({ ts: now, yes: p, no: m.no });
    if (marketHistory[m.id].length > 48) marketHistory[m.id] = marketHistory[m.id].slice(-48);
  }
}

function makeChartBars(series, width, barCount) {
  const wrap = new UIKit.Container({
    width: width,
    height: 58,
    padding: 6,
    borderRadius: 8,
    backgroundColor: 0x0F1624,
    backgroundOpacity: 0.8,
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 2,
    pointerEvents: "none",
  });
  const points = (series || []).slice(-barCount);
  let min = 1;
  let max = 0;
  for (let i = 0; i < points.length; i++) {
    const y = points[i].yes;
    if (typeof y !== "number") continue;
    if (y < min) min = y;
    if (y > max) max = y;
  }
  const range = Math.max(0.0001, max - min);
  for (let i = 0; i < barCount; i++) {
    const idx = i - (barCount - points.length);
    const p = idx >= 0 ? points[idx] : null;
    const y = p && typeof p.yes === "number" ? p.yes : null;
    const t = y == null ? 0 : ((y - min) / range);
    const bar = new UIKit.Container({
      width: 4,
      height: y == null ? 2 : 6 + t * 36,
      borderRadius: 2.5,
      backgroundColor: 0x4C78D9,
      backgroundOpacity: y == null ? 0.08 : (0.22 + 0.5 * t),
      pointerEvents: "none",
    });
    wrap.add(bar);
  }
  return wrap;
}

function renderOutcomeRows(card, m) {
  const rawChoices = Array.isArray(m.choices) && m.choices.length
    ? m.choices.slice()
    : [{ label: "Yes", price: m.yes }, { label: "No", price: m.no }];

  const scored = [];
  for (let i = 0; i < rawChoices.length; i++) {
    const r = rawChoices[i] || {};
    const price = typeof r.price === "number" ? r.price : parseFloat(String(r.price), 10);
    const label = String(r.label || "").trim() || `Option ${i + 1}`;
    if (Number.isNaN(price)) continue;
    scored.push({ label: label, price: price });
  }
  function normLbl(s) { return String(s || "").trim().toLowerCase(); }
  function isYesNoPair(a, b) {
    const la = normLbl(a);
    const lb = normLbl(b);
    return (
      (la === "yes" && lb === "no") ||
      (la === "no" && lb === "yes")
    );
  }
  function fmtPct(p) {
    return typeof p === "number" && !Number.isNaN(p) ? `${Math.round(p * 100)}%` : "n/a";
  }

  // Polymarket-like behavior:
  // - If the market is a simple Yes/No market, show a single horizontal row with the two outcomes.
  // - Otherwise, show a vertical list of top outcomes with a % on each row (no redundant Yes/No pills).
  const isBinary = scored.length === 2 && isYesNoPair(scored[0].label, scored[1].label);
  if (isBinary) {
    // Preserve Yes first, No second.
    const yesFirst = normLbl(scored[0].label) === "yes" ? scored[0] : scored[1];
    const noSecond = yesFirst === scored[0] ? scored[1] : scored[0];

    const row = new UIKit.Container({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginTop: 6,
      pointerEvents: "none",
    });

    function pill(label, pctText, bg, fg) {
      const p = new UIKit.Container({
        flexGrow: 1,
        width: "48%",
        padding: 10,
        borderRadius: 10,
        backgroundColor: bg,
        backgroundOpacity: 0.85,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      });
      const inner = new UIKit.Container({ flexDirection: "row", gap: 8, alignItems: "center", pointerEvents: "none" });
      inner.add(new UIKit.Text({ text: label, fontSize: 12, fontWeight: "bold", color: fg, opacity: 0.95, pointerEvents: "none" }));
      inner.add(new UIKit.Text({ text: pctText, fontSize: 12, color: 0xD8E1EF, opacity: 0.9, pointerEvents: "none" }));
      p.add(inner);
      return p;
    }

    row.add(pill("Yes", fmtPct(yesFirst.price), 0x1E3B2E, 0x8FCBA5));
    row.add(pill("No", fmtPct(noSecond.price), 0x3A2228, 0xCF9EA7));
    card.add(row);
    return;
  }

  // Multi-outcome markets: show top outcomes vertically (like the left card in your screenshot).
  scored.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
  const rows = scored.slice(0, 2);
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const row = new UIKit.Container({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      pointerEvents: "none",
    });
    row.add(new UIKit.Text({
      text: r.label,
      fontSize: 11,
      color: 0xC7D3E8,
      opacity: 0.9,
      maxLines: 1,
      pointerEvents: "none",
    }));
    row.add(new UIKit.Text({
      text: fmtPct(r.price),
      fontSize: 11,
      color: 0xC7D3E8,
      opacity: 0.9,
      pointerEvents: "none",
    }));
    card.add(row);
  }
}

function formatPct(p) {
  return typeof p === "number" && !Number.isNaN(p) ? `${(p * 100).toFixed(1)}%` : "n/a";
}

function pickMarketId(m) {
  if (!m) return null;
  const rawId = m.raw && (m.raw.id || m.raw.market_id);
  return rawId || m.id || null;
}

function stopModalPolling() {
  if (modalPollIntervalId) clearInterval(modalPollIntervalId);
  modalPollIntervalId = null;
  modalPollRequestId++;
}

function startModalPolling() {
  stopModalPolling();
  if (!modalMarket) return;
  const marketId = pickMarketId(modalMarket);
  if (!marketId) return;
  modalPollIntervalId = setInterval(async function () {
    const reqId = ++modalPollRequestId;
    if (!modalMarket) return;
    try {
      const gamma = globalThis.PolymarketGamma;
      if (!gamma || typeof gamma.getMarketById !== "function") return;
      const res = await gamma.getMarketById(marketId);
      if (!modalMarket || reqId !== modalPollRequestId) return;
      const json = res && res.json;
      const detail = Array.isArray(json) ? (json[0] || null) : json;
      if (res && res.ok && detail) {
        modalDetails = detail;
        modalStatus = "loaded";
        renderAll();
      }
    } catch (_) {}
  }, 3000);
}

function closeModal() {
  stopModalPolling();
  modalMarket = null;
  modalDetails = null;
  modalStatus = "idle";
  modalErrorText = "";
  try { if (modalRoot) modalRoot.visible = false; } catch (_) {}
  renderAll();
}

async function openModal(m) {
  if (!m) return;
  modalMarket = m;
  modalDetails = null;
  modalStatus = "loading";
  modalErrorText = "";
  try { if (modalRoot) modalRoot.visible = true; } catch (_) {}
  renderAll();
  startModalPolling();

  try {
    const gamma = globalThis.PolymarketGamma;
    if (!gamma || typeof gamma.getMarketById !== "function") throw new Error("Missing PolymarketGamma.getMarketById");
    const marketId = pickMarketId(m);
    if (!marketId) throw new Error("Missing market id");
    const res = await gamma.getMarketById(marketId);
    const json = res && res.json;
    const detail = Array.isArray(json) ? (json[0] || null) : json;
    if (!res || !res.ok || !detail) {
      modalStatus = "error";
      modalErrorText = `Failed to load details (status ${res ? res.status : "?"})`;
      renderAll();
      return;
    }
    modalDetails = detail;
    modalStatus = "loaded";
    renderAll();
  } catch (e) {
    console.error(PREFIX, "openModal error", e);
    modalStatus = "error";
    modalErrorText = String(e && e.message ? e.message : e);
    renderAll();
  }
}

function renderModal() {
  if (!modalOverlayEl) return;
  clearContainer(modalOverlayEl);

  if (!modalMarket) {
    modalOverlayEl.setProperties({ pointerEvents: "none", backgroundOpacity: 0 });
    try {
      if (modalRoot) {
        modalRoot.setProperties({ pointerEvents: "none" });
        modalRoot.visible = false;
      }
    } catch (_) {}
    return;
  }
  modalOverlayEl.setProperties({ pointerEvents: "auto", backgroundOpacity: 0.55 });
  try {
    if (modalRoot) {
      modalRoot.setProperties({ pointerEvents: "auto" });
      modalRoot.visible = true;
    }
  } catch (_) {}

  const sheet = new UIKit.Container({
    width: "92%",
    height: "92%",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 0x2A3449,
    backgroundColor: 0x0B1020,
    backgroundOpacity: 0.98,
    flexDirection: "column",
    gap: 10,
    pointerEvents: "auto",
  });

  const header = new UIKit.Container({
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    pointerEvents: "auto",
  });
  header.add(new UIKit.Text({
    text: modalMarket.title || "Market",
    fontSize: 16,
    fontWeight: "bold",
    color: 0xD6DFEE,
    opacity: 0.95,
    maxLines: 2,
    pointerEvents: "none",
  }));
  const closeBtn = new UIKit.Container({
    padding: 7,
    paddingX: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 0x2A3449,
    backgroundColor: 0x121C2C,
    backgroundOpacity: 0.95,
    cursor: "pointer",
    pointerEvents: "auto",
    onClick: closeModal,
  });
  closeBtn.add(new UIKit.Text({ text: "Close", fontSize: 12, color: 0xC8D4E8, opacity: 0.9, pointerEvents: "none" }));
  header.add(closeBtn);
  sheet.add(header);

  const body = new UIKit.Container({
    width: "100%",
    flexGrow: 1,
    minHeight: 0,
    overflow: "scroll",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    scrollbarColor: "transparent transparent",
    flexDirection: "column",
    gap: 10,
    pointerEvents: "auto",
  });

  if (modalStatus === "loading") {
    body.add(new UIKit.Text({ text: "Loading live market details…", fontSize: 13, color: 0xA8B5CB, opacity: 0.9, pointerEvents: "none" }));
  } else if (modalStatus === "error") {
    body.add(new UIKit.Text({ text: `Error: ${modalErrorText || "Unknown error"}`, fontSize: 13, color: 0xC77D7D, opacity: 0.95, pointerEvents: "none", maxLines: 4 }));
  } else if (modalStatus === "loaded" && modalDetails) {
    const d = modalDetails;
    const vol = Number(d.volume_num ?? d.volume ?? 0) || 0;
    const endDate = d.endDate || d.end_date || d.end_time || null;
    body.add(new UIKit.Text({
      text: `Volume: ${formatVolume(vol)}   |   Ends: ${formatEndShort(endDate)}   |   Status: ${(d.active !== false && d.closed !== true) ? "LIVE" : "CLOSED"}`,
      fontSize: 12,
      color: 0x9FB0CB,
      opacity: 0.9,
      pointerEvents: "none",
      maxLines: 2,
    }));

    const outcomes = toArrayMaybeJson(d.outcomes) || toArrayMaybeJson(d.outcomeNames) || [];
    const prices = toArrayMaybeJson(d.outcomePrices) || toArrayMaybeJson(d.outcome_price) || [];
    if (outcomes.length && prices.length) {
      const box = new UIKit.Container({
        width: "100%",
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 0x24324A,
        backgroundColor: 0x0F1624,
        backgroundOpacity: 0.92,
        flexDirection: "column",
        gap: 6,
        pointerEvents: "none",
      });
      box.add(new UIKit.Text({ text: "Current odds", fontSize: 12, fontWeight: "bold", color: 0xD6DFEE, opacity: 0.92, pointerEvents: "none" }));
      for (let i = 0; i < Math.min(outcomes.length, prices.length, 6); i++) {
        const row = new UIKit.Container({ flexDirection: "row", justifyContent: "space-between", pointerEvents: "none" });
        row.add(new UIKit.Text({ text: String(outcomes[i]), fontSize: 12, color: 0xC7D3E8, opacity: 0.9, pointerEvents: "none", maxLines: 1 }));
        row.add(new UIKit.Text({ text: formatPct(parseFloat(String(prices[i]), 10)), fontSize: 12, color: 0xC7D3E8, opacity: 0.9, pointerEvents: "none" }));
        box.add(row);
      }
      body.add(box);
    }

    // Lightweight chart from the sampled history we already collect.
    const marketId = pickMarketId(modalMarket);
    const hist = marketId && Array.isArray(marketHistory[marketId]) ? marketHistory[marketId] : [];
    if (hist.length >= 2) {
      body.add(new UIKit.Text({ text: "Recent price (sampled)", fontSize: 12, color: 0x9AA9C4, opacity: 0.9, pointerEvents: "none" }));
      body.add(makeChartBars(hist, 420, 42));
    }
  }

  sheet.add(body);
  modalOverlayEl.add(sheet);
}

function renderCards(list, hasNext) {
  if (!contentEl) return;
  clearContainer(contentEl);

  if (!list.length) {
    contentEl.add(new UIKit.Text({
      text: "No markets in this category right now.",
      fontSize: 13,
      color: 0xA8B5CB,
      opacity: 0.9,
      pointerEvents: "none",
    }));
    return;
  }

  for (let i = 0; i < list.length; i += MAX_COLS) {
      const row = new UIKit.Container({
      flexDirection: "row",
      gap: 10,
      width: "100%",
      justifyContent: "space-between",
        alignItems: "stretch",
      pointerEvents: "auto",
    });

    for (let c = 0; c < MAX_COLS; c++) {
      const m = list[i + c];
      if (!m) continue;

      const card = new UIKit.Container({
        width: "24%",
        height: 188,
        flexGrow: 1,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 0x24324A,
        backgroundColor: 0x121A29,
        backgroundOpacity: 0.96,
        flexDirection: "column",
        gap: 7,
        cursor: "pointer",
        pointerEvents: "auto",
        onClick: function () {
          void openModal(m);
        },
      });

      const headerRow = new UIKit.Container({
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 8,
        pointerEvents: "none",
      });
      headerRow.add(new UIKit.Text({
        text: m.title,
        fontSize: 13,
        color: 0xD6DFEE,
        fontWeight: "bold",
        opacity: 0.92,
        maxLines: 2,
        pointerEvents: "none",
      }));
      // Top-right chance badge like polymarket.com cards.
      const best = (function () {
        const cs = Array.isArray(m.choices) ? m.choices : [];
        let best = null;
        for (let i = 0; i < cs.length; i++) {
          const p = cs[i] && typeof cs[i].price === "number" ? cs[i].price : null;
          if (p == null) continue;
          if (!best || p > best.p) best = { p: p, label: cs[i].label };
        }
        if (!best && typeof m.yes === "number") best = { p: m.yes, label: "Yes" };
        return best;
      })();
      if (best && typeof best.p === "number") {
        const badge = new UIKit.Container({
          width: 44,
          height: 44,
          borderRadius: 22,
          borderWidth: 2,
          borderColor: 0x3A4A67,
          backgroundColor: 0x0F1624,
          backgroundOpacity: 0.65,
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        });
        badge.add(new UIKit.Text({
          text: `${Math.round(best.p * 100)}%`,
          fontSize: 12,
          fontWeight: "bold",
          color: 0xD6DFEE,
          opacity: 0.92,
          pointerEvents: "none",
        }));
        headerRow.add(badge);
      }
      card.add(headerRow);

      const meta = new UIKit.Container({
        flexDirection: "row",
        gap: 6,
        alignItems: "center",
        justifyContent: "space-between",
        pointerEvents: "none",
      });
      const liveDot = new UIKit.Text({
        text: m.active ? "LIVE" : "CLOSED",
        fontSize: 10,
        color: m.active ? 0xD46A76 : 0x8A92A6,
        opacity: 0.9,
        pointerEvents: "none",
      });
      meta.add(liveDot);
      meta.add(new UIKit.Text({
        text: `${formatVolume(m.volume)} Vol`,
        fontSize: 10,
        color: 0x9FB0CB,
        opacity: 0.85,
        pointerEvents: "none",
      }));
      meta.add(new UIKit.Text({
        text: formatEndShort(m.endDate),
        fontSize: 11,
        color: 0xA7B5CE,
        opacity: 0.74,
        pointerEvents: "none",
      }));
      card.add(meta);

      const spread = new UIKit.Container({
        width: "100%",
        height: 4,
        borderRadius: 3,
        backgroundColor: 0x242F46,
        backgroundOpacity: 0.75,
        pointerEvents: "none",
      });
      card.add(spread);
      renderOutcomeRows(card, m);
      row.add(card);
    }
    contentEl.add(row);
  }
}

function renderPager(hasNext) {
  if (!pagerEl) return;
  clearContainer(pagerEl);
  const loadingWrap = new UIKit.Container({
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  });
  pagerLoadingTextEl = new UIKit.Text({
    text: isLoading ? `Loading ${PAGE_SIZE} markets...` : "",
    fontSize: 11,
    color: 0x9FB0CB,
    opacity: 0.85,
    pointerEvents: "none",
  });
  loadingWrap.add(pagerLoadingTextEl);
  pagerEl.add(loadingWrap);

  const row = new UIKit.Container({
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    pointerEvents: "auto",
  });
  const mkPageBtn = function (label, enabled, onClick) {
    const btn = new UIKit.Container({
      padding: 8,
      paddingX: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: enabled ? 0x2D486E : 0x26344D,
      backgroundColor: enabled ? 0x1A2A40 : 0x121C2C,
      backgroundOpacity: enabled ? 0.95 : 0.6,
      pointerEvents: enabled ? "auto" : "none",
      cursor: enabled ? "pointer" : "default",
      onClick: onClick,
    });
    btn.add(new UIKit.Text({
      text: label,
      fontSize: 12,
      color: 0xC8D4E8,
      opacity: enabled ? 0.9 : 0.45,
      pointerEvents: "none",
    }));
    return btn;
  };
  const currentPage = getCurrentPage();
  row.add(mkPageBtn("Prev", currentPage > 0, function () {
    setCurrentPage(currentPage - 1);
    void loadActivePage({ force: true, reason: "page" });
  }));
  row.add(new UIKit.Text({
    text: `${currentPage + 1}`,
    fontSize: 12,
    color: 0x9FB0CB,
    opacity: 0.85,
    pointerEvents: "none",
  }));
  row.add(mkPageBtn("Next", !!hasNext, function () {
    setCurrentPage(currentPage + 1);
    void loadActivePage({ force: true, reason: "page" });
  }));
  pagerEl.add(row);
}

function renderTabs() {
  if (!tabsRowEl) return;
  clearContainer(tabsRowEl);
  const tabs = getTabs();
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const active = tab.id === activeTabId;
    const btn = new UIKit.Container({
      padding: 7,
      paddingX: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: active ? 0x3D7CFF : 0x2A3449,
      backgroundColor: active ? 0x1C2A46 : 0x111A2B,
      backgroundOpacity: active ? 0.95 : 0.78,
      pointerEvents: "auto",
      cursor: "pointer",
      onClick: function () {
        setActiveTab(tab.id);
      },
    });
    btn.add(new UIKit.Text({
      text: tab.label || tab.id,
      fontSize: 11,
      color: "white",
      opacity: active ? 1 : 0.82,
      pointerEvents: "none",
    }));
    tabsRowEl.add(btn);
  }
}

function renderAll() {
  renderTabs();
  renderCards(activeItems, activeHasNext);
  renderPager(activeHasNext);
  try {
    renderModal();
  } catch (e) {
    console.error(PREFIX, "renderModal error", e);
    try {
      modalMarket = null;
      modalDetails = null;
      modalStatus = "idle";
      modalErrorText = "";
      if (modalOverlayEl) modalOverlayEl.setProperties({ pointerEvents: "none", backgroundOpacity: 0 });
      if (modalRoot) modalRoot.setProperties({ pointerEvents: "none" });
    } catch (_) {}
  }
}

async function loadActivePage(opts) {
  opts = opts || {};
  if (isDisposed) return;
  ensureTabsRegistry();
  const tabId = activeTabId;
  const provider = getProvider(tabId);
  if (!provider || typeof provider.getPage !== "function") {
    setStatus(`Missing tab provider for "${tabId}".`, false);
    activeItems = [];
    activeHasNext = false;
    renderAll();
    return;
  }

  const page = getCurrentPage();
  if (opts.reason === "poll") {
    const now = Date.now();
    if (now - lastPollLoadAt < 1500) return;
    lastPollLoadAt = now;
  }
  const loadKey = `${tabId}::${page}::${String(searchQuery || "")}::${opts.force ? "1" : "0"}`;
  if (inFlightLoad && inFlightLoadKey === loadKey) return inFlightLoad;
  const reqId = ++activeRequestId;
  try {
    setLoading(true);
    inFlightLoadKey = loadKey;
    inFlightLoad = provider.getPage({
      page: page,
      pageSize: PAGE_SIZE,
      search: searchQuery,
      force: !!opts.force,
      tabId: tabId,
    });
    const res = await inFlightLoad;

    if (isDisposed || reqId !== activeRequestId) return;
    const items = res && Array.isArray(res.items) ? res.items : [];
    const nextItems = items.slice(0, PAGE_SIZE);
    const nextHasNext = !!(res && res.hasNext);
    const sig = `${tabId}::${page}::${String(searchQuery || "")}::${nextHasNext ? "1" : "0"}::${nextItems.map(function (m) {
      const id = m && m.id != null ? String(m.id) : "";
      const p = getPrimaryPrice(m);
      const pp = typeof p === "number" && !Number.isNaN(p) ? p.toFixed(4) : "";
      return `${id}@${pp}`;
    }).join("|")}`;

    const isPoll = opts && opts.reason === "poll";
    if (isPoll && sig === lastRenderedSig) {
      // Avoid heavy UI rebuilds when nothing changed.
      activeItems = nextItems;
      activeHasNext = nextHasNext;
      return;
    }
    lastRenderedSig = sig;
    activeItems = nextItems;
    activeHasNext = nextHasNext;
    pushHistory(activeItems);
    setStatus("", true);
    renderAll();
  } catch (e) {
    console.error(PREFIX, "loadActivePage error", e);
    setStatus("Fetch error", false);
  } finally {
    setLoading(false);
    inFlightLoad = null;
    inFlightLoadKey = "";
  }
}

function setActiveTab(tabId) {
  ensureTabsRegistry();
  if (!tabId) return;
  if (tabId === activeTabId) return;
  const prev = getProvider(activeTabId);
  try { if (prev && typeof prev.deactivate === "function") prev.deactivate(); } catch (_) {}

  activeTabId = tabId;
  closeModal();
  setCurrentPage(0);

  const next = getProvider(activeTabId);
  try {
    if (next && typeof next.activate === "function") {
      next.activate({
        refresh: function (o) {
          const r = o && o.reason;
          void loadActivePage({ force: r !== "poll", reason: r });
        },
        getActiveTabId: function () { return activeTabId; },
      });
    }
  } catch (_) {}

  void loadActivePage({ force: true });
}

function buildUI() {
  if (root) return;
  root = new UIKit.Fullscreen(gameRef.renderer, {
    flexDirection: "column",
    padding: 0,
    gap: 0,
    alignItems: "stretch",
    justifyContent: "flex-start",
    backgroundOpacity: 0,
    pointerEvents: "none",
    renderOrder: 3,
    "*": { renderOrder: 3 },
  });
  gameRef.uiCamera.add(root);
  UIKitPointerEvents.registerRoot(root);
  if (uiManager) uiManager.registerRoot(root);

  // Dedicated modal root to ensure it always stacks on top of everything.
  modalRoot = new UIKit.Fullscreen(gameRef.renderer, {
    pointerEvents: "none",
    backgroundOpacity: 0,
    renderOrder: 80,
    "*": { renderOrder: 80 },
  });
  // Safety: never show the modal layer unless explicitly opened.
  modalRoot.visible = false;
  gameRef.uiCamera.add(modalRoot);
  UIKitPointerEvents.registerRoot(modalRoot);
  if (uiManager) uiManager.registerRoot(modalRoot);

  const shell = new UIKit.Container({
    positionType: "absolute",
    positionLeft: "1%",
    positionTop: "2%",
    width: "97%",
    height: "96%",
    flexDirection: "column",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 0x2A3449,
    backgroundColor: 0x0E1422,
    backgroundOpacity: 0.96,
    pointerEvents: "auto",
  });
  root.add(shell);

  const topRow = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    pointerEvents: "auto",
  });
  topRow.add(new UIKit.Text({
    text: "Polymarket",
    fontSize: 20,
    fontWeight: "bold",
    color: 0xD8E1EF,
    opacity: 0.92,
    pointerEvents: "none",
  }));
  statusTextEl = new UIKit.Text({
    text: "Initializing...",
    fontSize: 12,
    color: 0x8FB2E0,
    opacity: 0.9,
    pointerEvents: "none",
  });
  const headerRight = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    pointerEvents: "auto",
  });
  headerRight.add(statusTextEl);
  const closeBtn = new UIKit.Container({
    padding: 7,
    paddingX: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 0x2A3449,
    backgroundColor: 0x121C2C,
    backgroundOpacity: 0.95,
    cursor: "pointer",
    pointerEvents: "auto",
    onClick: hidePanel,
  });
  closeBtn.add(new UIKit.Text({ text: "Close", fontSize: 12, color: 0xC8D4E8, opacity: 0.9, pointerEvents: "none" }));
  headerRight.add(closeBtn);
  topRow.add(headerRight);
  shell.add(topRow);

  const quickRow = new UIKit.Container({
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    pointerEvents: "none",
  });
  const searchBox = new UIKit.Container({
    width: 360,
    padding: 0,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 0x2A3449,
    backgroundColor: 0x141C2C,
    backgroundOpacity: 0.92,
    pointerEvents: "auto",
  });
  searchInputEl = new UIKit.Input({
    width: "100%",
    height: 34,
    placeholder: "Search polymarkets...",
    defaultValue: "",
    fontSize: 12,
    color: 0xD6DFEE,
    backgroundColor: 0x141C2C,
    hover: { backgroundColor: 0x172238 },
    borderRadius: 8,
    borderWidth: 0,
    paddingX: 10,
    onValueChange: function (value) {
      searchQuery = String(value || "").trim();
      setCurrentPage(0);
      void loadActivePage({ force: true });
    },
  });
  searchBox.add(searchInputEl);
  quickRow.add(searchBox);
  shell.add(quickRow);

  tabsRowEl = new UIKit.Container({
    flexDirection: "row",
    gap: 8,
    overflow: "scroll",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    scrollbarColor: "transparent transparent",
    pointerEvents: "auto",
  });
  shell.add(tabsRowEl);

  const body = new UIKit.Container({
    flexDirection: "column",
    gap: 10,
    flexGrow: 1,
    minHeight: 0,
    pointerEvents: "auto",
  });
  shell.add(body);

  contentEl = new UIKit.Container({
    flexDirection: "column",
    gap: CARD_GAP,
    overflow: "scroll",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    scrollbarColor: "transparent transparent",
    flexGrow: 1,
    width: "100%",
    pointerEvents: "auto",
  });
  body.add(contentEl);

  pagerEl = new UIKit.Container({
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: 10,
    paddingBottom: 6,
    pointerEvents: "auto",
  });
  body.add(pagerEl);

  // Full-panel loading overlay (centered). We hide cards while loading.
  loadingOverlayEl = new UIKit.Container({
    positionType: "absolute",
    inset: 0,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundOpacity: 0,
    pointerEvents: "none",
    renderOrder: 12,
    "*": { renderOrder: 12 },
  });
  loadingOverlayEl.visible = false;
  // Intentionally no centered loading text; keep overlay container for layout safety.
  body.add(loadingOverlayEl);

  modalOverlayEl = new UIKit.Container({
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0,
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: 0x000000,
    backgroundOpacity: 0,
    pointerEvents: "none",
  });
  modalRoot.add(modalOverlayEl);

  renderAll();
}

this.init = function init(game) {
  gameRef = game;
  ensureTabsRegistry();
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
  uiManager = ensureUiManager(game);
};

this.onStart = function onStart() {
  buildUI();
  // Reset any stale modal state between hot reloads.
  modalMarket = null;
  modalDetails = null;
  modalStatus = "idle";
  modalErrorText = "";
  try { if (modalRoot) modalRoot.visible = false; } catch (_) {}
  const tabs = getTabs();
  const first = tabs && tabs.length ? tabs[0].id : activeTabId;
  // activate + initial fetch
  setActiveTab(first);
};

this.update = function update(deltaTime) {
  if (!root) return;
  if (typeof UIKitPointerEvents !== "undefined") UIKitPointerEvents.update(deltaTime);
};

this.dispose = function dispose() {
  isDisposed = true;
  try { stopModalPolling(); } catch (_) {}
  try {
    const prev = getProvider(activeTabId);
    if (prev && typeof prev.deactivate === "function") prev.deactivate();
  } catch (_) {}
  try {
    if (modalRoot) {
      if (uiManager) uiManager.unregisterRoot(modalRoot);
      UIKitPointerEvents.unregisterRoot(modalRoot);
      if (modalRoot.parent) modalRoot.parent.remove(modalRoot);
      modalRoot.dispose();
    }
    if (root) {
      if (uiManager) uiManager.unregisterRoot(root);
      UIKitPointerEvents.unregisterRoot(root);
      if (root.parent) root.parent.remove(root);
      root.dispose();
    }
  } catch (e) {
    console.error(PREFIX, "dispose error", e);
  }
  modalRoot = null;
  root = null;
  gameRef = null;
  statusTextEl = null;
  tabsRowEl = null;
  contentEl = null;
  marketHistory = {};
  activeItems = [];
  activeHasNext = false;
  searchInputEl = null;
  try { UIKitPointerEvents.deinitialize(); } catch (_) {}
};

