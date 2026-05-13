// Optional Polymarket market WebSocket connector.
// Polymarket's public "live market channel" details can vary over time.
// This behavior is intentionally defensive:
// - If no websocket URL is provided, it will only log that polling mode should be used.
// - If a websocket URL is provided, it connects and logs incoming messages.

const PREFIX = "[Polymarket][WS]";

let ws = null;
let keepAliveTimer = null;

function safeClose() {
  try {
    if (keepAliveTimer) clearInterval(keepAliveTimer);
  } catch (_) {}
  keepAliveTimer = null;

  try {
    if (ws && ws.readyState === WebSocket.OPEN) ws.close();
  } catch (_) {}
  ws = null;
}

this.init = function init() {
  globalThis.PolymarketWSState = globalThis.PolymarketWSState || {
    status: "idle",
    lastMessageAt: null,
  };
};

this.onStart = function onStart() {
  const url = this.attributes && this.attributes.marketWebsocketUrl ? String(this.attributes.marketWebsocketUrl).trim() : "";
  const enabled = this.attributes && this.attributes.enabled !== undefined ? !!this.attributes.enabled : true;

  if (!enabled) {
    console.error(PREFIX, "Disabled via attributes.enabled");
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.status = "disabled";
    return;
  }

  if (!url) {
    console.error(PREFIX, "No marketWebsocketUrl provided; using polling-only panels.");
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.status = "polling-only";
    return;
  }

  console.error(PREFIX, "Connecting to:", url);
  safeClose();

  try {
    ws = new WebSocket(url);
  } catch (e) {
    console.error(PREFIX, "WebSocket constructor failed:", e);
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.status = "error";
    return;
  }

  globalThis.PolymarketWSState.status = "connecting";
  ws.onopen = function () {
    console.error(PREFIX, "WebSocket connected");
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.status = "connected";
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.lastMessageAt = null;
  };

  ws.onmessage = function (event) {
    try {
      const msgText = event && event.data != null ? String(event.data) : "";
      globalThis.PolymarketWSState.lastMessageAt = Date.now();
      // Store last message for debug panel to read if needed.
      globalThis.PolymarketWSState.lastMessage = msgText;
      // Log occasionally; message payload formats may be large.
      console.error(PREFIX, "Message received (raw, truncated):", msgText.slice(0, 500));
    } catch (e) {
      console.error(PREFIX, "onmessage parse/log error:", e);
    }
  };

  ws.onerror = function (err) {
    console.error(PREFIX, "WebSocket error:", err);
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.status = "error";
  };

  ws.onclose = function () {
    console.error(PREFIX, "WebSocket closed");
    if (globalThis.PolymarketWSState) globalThis.PolymarketWSState.status = "closed";
    safeClose();
  };

  // Keep-alive ping is optional; some servers ignore it, but it can help detect dead connections.
  // Only enabled if you pass keepAliveSeconds attribute.
  const keepAliveSeconds = this.attributes && this.attributes.keepAliveSeconds != null ? Number(this.attributes.keepAliveSeconds) : 0;
  if (keepAliveSeconds > 0) {
    keepAliveTimer = setInterval(function () {
      try {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "ping", ts: Date.now() }));
        }
      } catch (e) {
        console.error(PREFIX, "Ping failed:", e);
      }
    }, keepAliveSeconds * 1000);
  }
};

this.dispose = function dispose() {
  safeClose();
};

