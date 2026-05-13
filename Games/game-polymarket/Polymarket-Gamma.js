// Gamma API helpers (public, no auth).
// Shared global: globalThis.PolymarketGamma

const PREFIX = "[Polymarket][Gamma]";

(function initGammaLib() {
  if (globalThis.PolymarketGamma) return;

  const cfg = globalThis.PolymarketProxyConfig || {};
  const gammaPrefix = cfg.gammaPrefix || "polymarket-gamma-api";
  const GAMMA_BASE = `/api/.proxy/${encodeURIComponent(gammaPrefix)}`;
  const DEBUG = !!(cfg && (cfg.debugGamma || cfg.debug));

  function buildQuery(params) {
    if (!params) return "";
    const entries = Object.entries(params).filter((kv) => kv[1] !== undefined && kv[1] !== null && kv[1] !== "");
    if (!entries.length) return "";
    return entries
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(Array.isArray(v) ? v.join(",") : v)}`)
      .join("&");
  }

  async function fetchJson(url) {
    try {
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
      } else if (DEBUG) {
        console.log(PREFIX, "GET ok", { url });
      }
      return { ok: res.ok, status: res.status, json };
    } catch (e) {
      console.error(PREFIX, "Network/CSP fetch error", { url, error: String(e && e.message ? e.message : e) });
      return {
        ok: false,
        status: 0,
        json: {
          error: String(e && e.message ? e.message : e),
          hint: "Likely blocked by CSP connect-src; route via an allowed backend/proxy.",
        },
      };
    }
  }

  const PolymarketGamma = {};
  let __tagsCache = null; // { ts, list }
  const __tagIdCache = {}; // key -> tagId
  const __orderSupport = {
    markets: {}, // orderValue -> boolean
    events: {},  // orderValue -> boolean
  };
  let __bestOrderByPurpose = {}; // purpose -> orderValue|null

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

  async function probeOrder(endpoint, orderValue) {
    const ep = endpoint === "events" ? "events" : "markets";
    const key = String(orderValue || "");
    if (!key) return false;
    if (__orderSupport[ep] && __orderSupport[ep][key] !== undefined) return !!__orderSupport[ep][key];
    try {
      const url = `${GAMMA_BASE}/${ep}?${buildQuery({ active: true, closed: false, limit: 1, offset: 0, order: key, ascending: false })}`;
      const res = await fetch(url, { method: "GET" });
      const ok = !!res.ok;
      __orderSupport[ep][key] = ok;
      return ok;
    } catch (_) {
      __orderSupport[ep][key] = false;
      return false;
    }
  }

  PolymarketGamma.pickMarketOrder = async function pickMarketOrder(purpose) {
    const p = String(purpose || "").toLowerCase();
    if (__bestOrderByPurpose[p] !== undefined) return __bestOrderByPurpose[p];
    let candidates = [];
    if (p === "hot") {
      candidates = ["volume_24hr", "volume24hr", "volume", "liquidity"];
    } else if (p === "new") {
      candidates = ["start_date", "startDate", "closed_time", "closedTime", "end_date", "endDate"];
    } else if (p === "volume") {
      candidates = ["volume", "liquidity", "volume_24hr", "volume24hr"];
    } else {
      candidates = ["volume_24hr", "volume24hr", "volume", "liquidity"];
    }
    for (let i = 0; i < candidates.length; i++) {
      if (await probeOrder("markets", candidates[i])) {
        __bestOrderByPurpose[p] = candidates[i];
        return candidates[i];
      }
    }
    __bestOrderByPurpose[p] = null;
    return null;
  };

  PolymarketGamma.getTags = async function getTags() {
    const now = Date.now();
    if (__tagsCache && (now - __tagsCache.ts) < 10 * 60 * 1000 && Array.isArray(__tagsCache.list)) {
      return { ok: true, status: 200, json: __tagsCache.list };
    }
    const r = await fetchJson(`${GAMMA_BASE}/tags`);
    if (r && r.ok && Array.isArray(r.json)) {
      __tagsCache = { ts: now, list: r.json };
    }
    return r;
  };

  PolymarketGamma.getTagIdByName = async function getTagIdByName(nameOrSlug) {
    const key = String(nameOrSlug || "").trim().toLowerCase();
    if (!key) return null;
    if (__tagIdCache[key]) return __tagIdCache[key];
    const r = await PolymarketGamma.getTags();
    const tags = r && r.ok && Array.isArray(r.json) ? r.json : [];
    let best = null;
    for (let i = 0; i < tags.length; i++) {
      const t = tags[i] || {};
      const name = String(t.name || t.label || "").trim().toLowerCase();
      const slug = String(t.slug || "").trim().toLowerCase();
      if (slug === key || name === key) { best = t; break; }
      if (!best && (name.includes(key) || slug.includes(key))) best = t;
    }
    const id = best ? (best.id || best.tag_id || best.tagId) : null;
    if (id != null) __tagIdCache[key] = id;
    return id != null ? id : null;
  };

  PolymarketGamma.getMarkets = async function getMarkets(opts) {
    opts = opts || {};
    const base = {
      active: opts.active !== undefined ? opts.active : true,
      closed: opts.closed !== undefined ? opts.closed : false,
      archived: opts.archived,
      limit: opts.limit || 10,
      offset: opts.offset || 0,
      tag_id: opts.tag_id,
      slug: opts.slug,
      id: opts.id,
      clob_token_ids: opts.clob_token_ids,
      condition_ids: opts.condition_ids,
      enableOrderBook: opts.enableOrderBook,
    };

    const requestedOrder = opts.order;
    const requestedAscending = opts.ascending;

    const orderAliases = requestedOrder
      ? [
          requestedOrder,
          requestedOrder === "start_date" ? "startDate" : null,
          requestedOrder === "end_date" ? "endDate" : null,
          requestedOrder === "closed_time" ? "closedTime" : null,
          requestedOrder === "volume_24hr" ? "volume24hr" : null,
        ].filter(Boolean)
      : [];

    for (let i = 0; i < orderAliases.length; i++) {
      const q = { ...base, order: orderAliases[i], ascending: requestedAscending };
      const r = await fetchJson(`${GAMMA_BASE}/markets?${buildQuery(q)}`);
      if (r.ok || r.status !== 422) return r;
    }
    return fetchJson(`${GAMMA_BASE}/markets?${buildQuery(base)}`);
  };

  PolymarketGamma.getMarketById = async function getMarketById(marketId) {
    if (!marketId) throw new Error("getMarketById missing marketId");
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

  // Export
  globalThis.PolymarketGamma = PolymarketGamma;
  console.error(PREFIX, "Initialized Gamma libs", { gammaBase: GAMMA_BASE });
})();

