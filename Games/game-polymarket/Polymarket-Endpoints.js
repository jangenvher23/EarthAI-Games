// Polymarket public API helpers (Gamma + Data).
// This is intended to be used as a shared "library" loaded into globalThis.
// No auth required for Gamma/Data read endpoints.

const PREFIX = "[Polymarket][Endpoints]";

(function initPolymarketLibs() {
  if (globalThis.PolymarketGamma && globalThis.PolymarketData) return;

  const cfg = globalThis.PolymarketProxyConfig || {};
  const gammaPrefix = cfg.gammaPrefix || "polymarket-gamma-api";
  const dataPrefix = cfg.dataPrefix || "polymarket-data-api";
  const GAMMA_BASE = `/api/.proxy/${encodeURIComponent(gammaPrefix)}`;
  const DATA_BASE = `/api/.proxy/${encodeURIComponent(dataPrefix)}`;
  const DEBUG = !!(cfg && (cfg.debugEndpoints || cfg.debug));

  function buildQuery(params) {
    if (!params) return "";
    const entries = Object.entries(params).filter((kv) => kv[1] !== undefined && kv[1] !== null && kv[1] !== "");
    if (!entries.length) return "";
    return entries
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(Array.isArray(v) ? v.join(",") : v)}`)
      .join("&");
  }

  async function fetchJson(url) {
    // Avoid console spam (it can freeze/crash DevTools). Enable via PolymarketProxyConfig.debugEndpoints=true.
    if (DEBUG) console.log(PREFIX, "GET", url);
    const res = await fetch(url, { method: "GET" });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (e) {
      json = { raw: text };
    }
    if (!res.ok) {
      console.error(PREFIX, "HTTP error", {
        status: res.status,
        url,
        body: json,
        bodyText: typeof text === "string" ? text.slice(0, 400) : "",
      });
    }
    return { ok: res.ok, status: res.status, json };
  }

  function ensureLib(maybeLib, fallbackFactory) {
    return maybeLib || fallbackFactory();
  }

  const PolymarketGamma = ensureLib(globalThis.PolymarketGamma, function () { return ({}); });
  const PolymarketData = ensureLib(globalThis.PolymarketData, function () { return ({}); });

  // -----------------------------
  // Gamma (metadata/discovery)
  // -----------------------------
  PolymarketGamma.getActiveEvents = async function getActiveEvents(opts) {
    opts = opts || {};
    const q1 = {
      active: opts.active !== undefined ? opts.active : true,
      closed: opts.closed !== undefined ? opts.closed : false,
      limit: opts.limit || 10,
      offset: opts.offset || 0,
      order: opts.order,
      ascending: opts.ascending,
      tag_id: opts.tag_id,
      related_tags: opts.related_tags,
    };
    const q2 = {
      active: opts.active !== undefined ? opts.active : true,
      limit: opts.limit || 10,
      offset: opts.offset || 0,
      tag_id: opts.tag_id,
      related_tags: opts.related_tags,
    };
    const q3 = {
      limit: opts.limit || 10,
      offset: opts.offset || 0,
    };

    const r1 = await fetchJson(`${GAMMA_BASE}/events?${buildQuery(q1)}`);
    if (r1.ok || r1.status !== 422) return r1;
    console.error(PREFIX, "Retrying /events with simplified query after 422", { step: 2 });

    const r2 = await fetchJson(`${GAMMA_BASE}/events?${buildQuery(q2)}`);
    if (r2.ok || r2.status !== 422) return r2;
    console.error(PREFIX, "Retrying /events with minimal query after 422", { step: 3 });

    return fetchJson(`${GAMMA_BASE}/events?${buildQuery(q3)}`);
  };

  PolymarketGamma.searchPublic = async function searchPublic(opts) {
    opts = opts || {};
    const q = {
      q: opts.q || "",
      limit: opts.limit || 10,
    };
    const url = `${GAMMA_BASE}/public-search?${buildQuery(q)}`;
    return fetchJson(url);
  };

  PolymarketGamma.getMarkets = async function getMarkets(opts) {
    opts = opts || {};
    const q = {
      active: opts.active !== undefined ? opts.active : true,
      closed: opts.closed !== undefined ? opts.closed : false,
      limit: opts.limit || 10,
      offset: opts.offset || 0,
      order: opts.order,
      ascending: opts.ascending,
      tag_id: opts.tag_id,
      slug: opts.slug,
      id: opts.id,
      // You may also use other Gamma filters (clob_token_ids, condition_ids, etc.)
      clob_token_ids: opts.clob_token_ids,
      condition_ids: opts.condition_ids,
    };
    const url = `${GAMMA_BASE}/markets?${buildQuery(q)}`;
    return fetchJson(url);
  };

  PolymarketGamma.getMarketById = async function getMarketById(marketId) {
    if (!marketId) throw new Error("getMarketById missing marketId");
    // Docs commonly support /markets/{id}. If not, we fall back to ?id= query.
    const url1 = `${GAMMA_BASE}/markets/${encodeURIComponent(marketId)}`;
    const r1 = await fetchJson(url1);
    if (r1.ok) return r1;

    const url2 = `${GAMMA_BASE}/markets?${buildQuery({ id: marketId })}`;
    return fetchJson(url2);
  };

  PolymarketGamma.getMarketBySlug = async function getMarketBySlug(slug) {
    if (!slug) throw new Error("getMarketBySlug missing slug");
    const url = `${GAMMA_BASE}/markets?${buildQuery({ slug })}`;
    return fetchJson(url);
  };

  // -----------------------------
  // Data (positions/trades/analytics)
  // -----------------------------
  PolymarketData.getOpenInterest = async function getOpenInterest(opts) {
    opts = opts || {};
    const market = opts.market || opts.markets || [];
    const list = Array.isArray(market) ? market : (typeof market === "string" ? market.split(",").map((s) => s.trim()).filter(Boolean) : []);
    if (!list.length) throw new Error("getOpenInterest missing opts.market(s)");

    const url = `${DATA_BASE}/oi?${buildQuery({ market: list })}`;
    return fetchJson(url);
  };

  PolymarketData.getTopHolders = async function getTopHolders(opts) {
    opts = opts || {};
    const market = opts.market || opts.markets || [];
    const list = Array.isArray(market) ? market : (typeof market === "string" ? market.split(",").map((s) => s.trim()).filter(Boolean) : []);
    if (!list.length) throw new Error("getTopHolders missing opts.market(s)");

    const url = `${DATA_BASE}/holders?${buildQuery({
      market: list,
      limit: opts.limit || 20,
      minBalance: opts.minBalance,
    })}`;
    return fetchJson(url);
  };

  // Export to globalThis so other scripts can reuse it.
  globalThis.PolymarketGamma = PolymarketGamma;
  globalThis.PolymarketData = PolymarketData;

  console.error(PREFIX, "Initialized libs", {
    gammaBase: GAMMA_BASE,
    dataBase: DATA_BASE,
  });
})();

