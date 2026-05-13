// Data API helpers (public, no auth for read endpoints).
// Shared global: globalThis.PolymarketData

const PREFIX = "[Polymarket][Data]";

(function initDataLib() {
  if (globalThis.PolymarketData) return;

  const cfg = globalThis.PolymarketProxyConfig || {};
  const dataPrefix = cfg.dataPrefix || "polymarket-data-api";
  const DATA_BASE = `/api/.proxy/${encodeURIComponent(dataPrefix)}`;

  function buildQuery(params) {
    if (!params) return "";
    const entries = Object.entries(params).filter((kv) => kv[1] !== undefined && kv[1] !== null && kv[1] !== "");
    if (!entries.length) return "";
    return entries
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(Array.isArray(v) ? v.join(",") : v)}`)
      .join("&");
  }

  async function fetchJson(url) {
    console.error(PREFIX, "GET", url);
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
        console.error(PREFIX, "HTTP error", { status: res.status, url, body: json });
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

  const PolymarketData = {};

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

  globalThis.PolymarketData = PolymarketData;
  console.error(PREFIX, "Initialized Data libs", { dataBase: DATA_BASE });
})();

