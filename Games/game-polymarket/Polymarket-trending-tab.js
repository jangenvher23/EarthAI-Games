// Polymarket Trending tab provider.

(function registerTrendingProvider() {
  const TAB_ID = "trending";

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

  async function getMarketsWithOrderFallback(opts) {
    const gamma = globalThis.PolymarketGamma;
    if (!gamma || typeof gamma.getMarkets !== "function") throw new Error("Missing PolymarketGamma.getMarkets");
    // Try to match polymarket.com: prefer "hot" ordering when supported.
    let ord = null;
    try { if (gamma && typeof gamma.pickMarketOrder === "function") ord = await gamma.pickMarketOrder("hot"); } catch (_) {}
    return gamma.getMarkets({ ...opts, archived: false, enableOrderBook: true, order: ord || undefined, ascending: ord ? false : undefined });
  }

  const cacheBySearch = {}; // search -> { pages: { [page]: items }, hasNext: { [page]: bool } }
  let intervalId = null;
  let activeCtx = null;

  function invalidate() {
    for (const k in cacheBySearch) delete cacheBySearch[k];
  }

  const provider = {
    id: TAB_ID,
    label: "Trending",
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

      if (entry.pages[page]) {
        return { items: entry.pages[page], hasNext: !!entry.hasNext[page] };
      }

      // Fetch a top-window from newest pool, then sort/slice locally.
      const offset = 0;
      const baseLimit = page === 0 ? 120 : Math.min(220, Math.max(140, (page + 1) * pageSize * 6));
      const res = await getMarketsWithOrderFallback({ active: true, closed: false, limit: baseLimit, offset: offset });
      const arr = Array.isArray(res && res.json)
        ? res.json
        : (Array.isArray(res && res.json && (res.json.markets || res.json.data || res.json.items)) ? (res.json.markets || res.json.data || res.json.items) : []);

      const out = [];
      for (let i = 0; i < arr.length; i++) {
        const m = normalizeMarket(arr[i]);
        if (!m || !m.id) continue;
        if (search) {
          const t = lower(`${m.title || ""} ${m.slug || ""}`);
          if (!t.includes(lower(search))) continue;
        }
        out.push(m);
      }
      // First ensure "latest" on page 0; then tie-break by volume.
      out.sort(function (a, b) {
        const dt = getNewnessTs((b && b.raw) || null) - getNewnessTs((a && a.raw) || null);
        if (dt) return dt;
        return (Number(b && b.volume) || 0) - (Number(a && a.volume) || 0);
      });

      const start = page * pageSize;
      const end = start + pageSize;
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

