// Polymarket Crypto tab provider.

(function registerCryptoProvider() {
  const TAB_ID = "crypto";

  function ensureRegistry() {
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

  function getNewnessTs(raw) {
    if (!raw) return 0;
    const cands = [
      raw.createdAt, raw.created_at,
      raw.updatedAt, raw.updated_at,
      raw.startDate, raw.start_date,
      raw.closedTime, raw.closed_time,
      raw.endDate, raw.end_date,
    ];
    for (let i = 0; i < cands.length; i++) {
      const t = Date.parse(String(cands[i] || ""));
      if (!Number.isNaN(t)) return t;
    }
    return 0;
  }

  function normalizeMarket(raw) {
    if (!raw) return null;
    const outcomes = toArrayMaybeJson(raw.outcomes) || toArrayMaybeJson(raw.outcomeNames);
    const prices = toArrayMaybeJson(raw.outcomePrices) || toArrayMaybeJson(raw.outcome_price);
    if (!outcomes || !prices || outcomes.length < 2 || prices.length < 2) return null;
    const yes = parseFloat(String(prices[0]), 10);
    const no = parseFloat(String(prices[1]), 10);
    const rawTitle = raw.question || raw.title || raw.groupItemTitle || raw.group_item_title || raw.event_title || raw.slug || "(untitled market)";
    const title = String(rawTitle).replace(/^will\s+/i, "").trim();
    const choices = [];
    for (let i = 0; i < Math.min(outcomes.length, prices.length); i++) {
      const lbl = String(outcomes[i] || "").trim();
      const p = parseFloat(String(prices[i]), 10);
      if (!lbl || Number.isNaN(p)) continue;
      choices.push({ label: lbl, price: p });
    }
    return {
      id: raw.id || raw.market_id || raw.condition_id || raw.slug || null,
      slug: raw.slug || "",
      title: title || "(untitled market)",
      yes: isNaN(yes) ? null : yes,
      no: isNaN(no) ? null : no,
      choices: choices,
      active: raw.active !== false && raw.closed !== true,
      volume: Number(raw.volume_num ?? raw.volume ?? raw.volume24hr ?? 0) || 0,
      endDate: raw.endDate || raw.end_date || raw.end_time || null,
      raw: raw,
    };
  }

  function matchesCrypto(m) {
    const raw = (m && m.raw) || {};
    const tagNames = Array.isArray(raw.tags)
      ? raw.tags.map(function (x) { return lower(x && (x.name || x.slug || x.id || x)); }).join(" ")
      : "";
    const t = lower(`${m.title || ""} ${m.slug || ""} ${tagNames}`);
    function hasWord(w) {
      try { return new RegExp(`\\b${w}\\b`, "i").test(t); } catch (_) { return t.includes(w); }
    }
    // Avoid short ambiguous tickers (ada/ton/sol) which produce false positives (e.g., "Canada", "Clinton", "Solomon").
    return (
      t.includes("crypto") ||
      t.includes("bitcoin") || hasWord("btc") ||
      t.includes("ethereum") || hasWord("eth") ||
      t.includes("solana") ||
      t.includes("dogecoin") || hasWord("doge") ||
      t.includes("binance") || hasWord("bnb") ||
      t.includes("ripple") || hasWord("xrp") ||
      t.includes("avalanche") || hasWord("avax") ||
      t.includes("defi") || t.includes("altcoin")
    );
  }

  async function getMarketsTop(limit) {
    const gamma = globalThis.PolymarketGamma;
    if (!gamma || typeof gamma.getMarkets !== "function") throw new Error("Missing PolymarketGamma.getMarkets");
    // Prefer Polymarket's tag-based browsing like the website.
    let tagId = null;
    try {
      if (typeof gamma.getTagIdByName === "function") tagId = await gamma.getTagIdByName("crypto");
    } catch (_) {}
    let ord = null;
    try { if (gamma && typeof gamma.pickMarketOrder === "function") ord = await gamma.pickMarketOrder("volume"); } catch (_) {}
    if (tagId != null && typeof gamma.getActiveEvents === "function") {
      const ev = await gamma.getActiveEvents({ active: true, closed: false, limit: Math.max(80, Math.ceil(limit / 2)), offset: 0, tag_id: tagId, related_tags: true });
      const events = Array.isArray(ev && ev.json) ? ev.json : [];
      const markets = [];
      for (let i = 0; i < events.length; i++) {
        const e = events[i] || {};
        const ms = Array.isArray(e.markets) ? e.markets : (Array.isArray(e.market) ? e.market : []);
        for (let j = 0; j < ms.length; j++) markets.push(ms[j]);
      }
      if (markets.length) return { ok: true, status: 200, json: markets, source: "events" };
    }
    // Fallback: raw markets feed (less accurate categorization).
    const r = await gamma.getMarkets({ active: true, closed: false, archived: false, enableOrderBook: true, limit: limit, offset: 0, order: ord || undefined, ascending: ord ? false : undefined });
    return Object.assign({}, r || {}, { source: "markets" });
  }

  const cacheBySearch = {}; // search -> { pages: { [page]: items }, hasNext: { [page]: bool } }
  let intervalId = null;
  let activeCtx = null;

  function invalidate() {
    for (const k in cacheBySearch) delete cacheBySearch[k];
  }

  const provider = {
    id: TAB_ID,
    label: "Crypto",
    activate: function (ctx) {
      activeCtx = ctx || null;
      invalidate();
      if (activeCtx && typeof activeCtx.refresh === "function") activeCtx.refresh({ reason: "activate" });
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(function () {
        if (!activeCtx || typeof activeCtx.getActiveTabId !== "function") return;
        if (activeCtx.getActiveTabId() !== TAB_ID) return;
        if (typeof activeCtx.refresh === "function") activeCtx.refresh({ reason: "poll" });
      }, 10000);
    },
    deactivate: function () {
      activeCtx = null;
      if (intervalId) clearInterval(intervalId);
      intervalId = null;
    },
    getPage: async function getPage(params) {
      params = params || {};
      const page = Math.max(0, Number(params.page) || 0);
      const pageSize = Math.max(1, Number(params.pageSize) || 12);
      const search = String(params.search || "").trim();
      const force = !!params.force;
      if (force) invalidate();
      if (!cacheBySearch[search]) cacheBySearch[search] = { pages: {}, hasNext: {} };
      const entry = cacheBySearch[search];
      if (entry.pages[page]) return { items: entry.pages[page], hasNext: !!entry.hasNext[page] };

      const start = page * pageSize;
      const end = start + pageSize;
      const baseLimit = page === 0 ? 160 : Math.min(240, Math.max(180, (page + 1) * pageSize * 10));
      const res = await getMarketsTop(baseLimit);
      const arr = Array.isArray(res && res.json)
        ? res.json
        : (Array.isArray(res && res.json && (res.json.markets || res.json.data || res.json.items)) ? (res.json.markets || res.json.data || res.json.items) : []);

      const q = lower(search);
      const out = [];
      for (let i = 0; i < arr.length; i++) {
        const m = normalizeMarket(arr[i]);
        if (!m || !m.id) continue;
        // Always filter: tag/events can still include unrelated markets depending on API behavior.
        if (!matchesCrypto(m)) continue;
        if (q) {
          const t = lower(`${m.title || ""} ${m.slug || ""}`);
          if (!t.includes(q)) continue;
        }
        out.push(m);
      }
      // Match polymarket.com category browsing closer: volume-first, then recency.
      out.sort(function (a, b) {
        const dv = (Number(b && b.volume) || 0) - (Number(a && a.volume) || 0);
        if (dv) return dv;
        return getNewnessTs((b && b.raw) || null) - getNewnessTs((a && a.raw) || null);
      });

      const items = out.slice(start, end);
      const hasNext = out.length > end;
      entry.pages[page] = items;
      entry.hasNext[page] = hasNext;
      return { items, hasNext };
    },
  };

  ensureRegistry();
  globalThis.registerPolymarketTabProvider(provider);
})();

