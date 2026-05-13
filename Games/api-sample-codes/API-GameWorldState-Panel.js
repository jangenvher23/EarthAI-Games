// Example: GameWorldState API usage with visual debug panel
// 
// This behavior demonstrates how to use the GameWorldState module APIs:
// - Save: Save or update world state data
// - Get: Retrieve a specific world's state
// - List: Get all worlds for the current user
// - Delete: Remove a world's state
//
// Requirements: (STEM - BACKEND CONNECTION with LOGIN)
// - Stem-EndpointContainer (provides websocketEntryPoint)
// - Stem-WebSocketClient (provides sendWsMessage)
// - Stem-GenericLogin (provides sessionUser)
// - Stem-SessionManager (manages session)

// ============================================================================
// CONSTANTS & VARIABLES
// ============================================================================

const PREFIX = "[API: GAME WORLD]";

// Game references
let game;
let player;

// UI element references
let uiRoot;
let uiRequest;
let uiResponse;
let uiWorldId;
let uiSavePayload;
let uiMeta;
let uiSavePanel;
let uiSaveSubmitBtn;

// ============================================================================
// BEHAVIOR LIFECYCLE
// ============================================================================

this.init = function (_game) {
  game = _game;
  player = game.player;
};

this.onAdded = function () {
  EventBus.instance.subscribe("login.finished", onLoginFinished);
  // If already logged in (hot reload), show UI immediately
  if (globalThis.sessionUser) {
    ensureUI();
  }
};

this.onRemoved = function () {
  EventBus.instance.unsubscribe("login.finished", onLoginFinished);
  teardownUI();
};

// ============================================================================
// EVENT HANDLERS
// ============================================================================

function onLoginFinished() {
  if (!globalThis.sessionUser) return;
  ensureUI();
  renderMeta();
}

// ============================================================================
// API FUNCTIONS - GameWorldState API Calls
// ============================================================================

/**
 * Sends a WebSocket message to the GameWorldState API
 * @param {string} action - API action (e.g., "api:gameWorldState:save")
 * @param {object} payload - Request payload
 * @param {string} label - Display label for UI (e.g., "SAVE", "GET")
 */
function callApi(action, payload, label) {
  const userId = (globalThis.sessionUser && globalThis.sessionUser._id) || null;
  const gameId = getGameIdForLogs();

  // Clear previous output
  if (uiRequest) uiRequest.textContent = "";
  if (uiResponse) uiResponse.textContent = "";
  setResponseColor(false);

  // Get sendWsMessage function (preferred: game.player.userData, fallback: globalThis)
  var sendWs = null;
  if (game && game.player && game.player.userData && game.player.userData.sendWsMessage) {
    sendWs = game.player.userData.sendWsMessage;
  } else if (globalThis.sendWsMessage) {
    sendWs = globalThis.sendWsMessage;
  }

  if (!sendWs) {
    console.error(PREFIX, "sendWsMessage not available");
    setPanelText(uiResponse, "ERROR", { 
      label: label, 
      action: action, 
      reason: "sendWsMessage not available. Ensure Stem-WebSocketClient is initialized." 
    });
    setResponseColor(false);
    return;
  }

  try {
    // Log and display request
    console.error(PREFIX, label, { action: action, userId: userId, gameId: gameId, payload: payload });
    setPanelText(uiRequest, "REQUEST " + label, { action: action, userId: userId, gameId: gameId, payload: payload });

    // Send WebSocket message
    sendWs(action, payload || {}, function (response) {
      console.error(PREFIX, label + " response", response);
      setPanelText(uiResponse, "RESPONSE " + label, response);
      setResponseColor(!!(response && response.success));
      renderMeta();
    });
  } catch (error) {
    console.error(PREFIX, "Error sending WebSocket message:", error);
    setPanelText(uiResponse, "ERROR", { label: label, action: action, error: error.message });
    setResponseColor(false);
  }
}

// ============================================================================
// UI EVENT HANDLERS - Button Click Handlers
// ============================================================================

function onClickSaveToggle() {
  ensureUI();
  if (uiSavePanel) {
    uiSavePanel.style.display = uiSavePanel.style.display === "none" ? "block" : "none";
  }
}

function onClickSaveSubmit() {
  ensureUI();
  const worldId = getWorldIdFromUI();
  
  // Parse JSON payload from textarea, or use default
  let payload;
  try {
    payload = uiSavePayload && uiSavePayload.value 
      ? JSON.parse(uiSavePayload.value) 
      : getDefaultSavePayload(worldId);
  } catch (e) {
    console.error(PREFIX, "Invalid JSON in save payload", e);
    setPanelText(uiResponse, "ERROR", { 
      message: "Invalid JSON in save payload", 
      error: e.message 
    });
    setResponseColor(false);
    return;
  }
  
  // Ensure worldId matches input
  payload.worldId = worldId;
  callApi("api:gameWorldState:save", payload, "SAVE");
}

function onClickGet() {
  ensureUI();
  const worldId = getWorldIdFromUI();
  callApi("api:gameWorldState:get", { worldId: worldId }, "GET");
}

function onClickList() {
  ensureUI();
  callApi("api:gameWorldState:list", {}, "LIST");
}

function onClickDelete() {
  ensureUI();
  const worldId = getWorldIdFromUI();
  callApi("api:gameWorldState:delete", { worldId: worldId }, "DELETE");
}

// ============================================================================
// UI SETUP & MANAGEMENT
// ============================================================================

function ensureUI() {
  if (uiRoot) return;
  if (typeof document === "undefined") return;

  // Create root container
  uiRoot = document.createElement("div");
  uiRoot.id = "stem-gameworldstate-example";
  Object.assign(uiRoot.style, {
    position: "fixed",
    right: "12px",
    top: "12px",
    width: "520px",
    maxHeight: "90vh",
    overflow: "auto",
    zIndex: "99999",
    background: "rgba(20, 16, 14, 0.92)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "12px",
    padding: "12px",
    color: "#F7F0E7",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
    fontSize: "12px",
    pointerEvents: "auto",
  });

  // Title
  const title = document.createElement("div");
  title.textContent = "GameWorldState (Sample)";
  title.style.fontWeight = "700";
  title.style.marginBottom = "8px";
  uiRoot.appendChild(title);

  // Meta info (userId, gameId)
  uiMeta = document.createElement("div");
  uiMeta.style.opacity = "0.9";
  uiMeta.style.marginBottom = "10px";
  uiRoot.appendChild(uiMeta);

  // World ID input
  const rowWorld = document.createElement("div");
  rowWorld.style.display = "flex";
  rowWorld.style.gap = "8px";
  rowWorld.style.alignItems = "center";
  rowWorld.style.marginBottom = "10px";

  const worldLabel = document.createElement("div");
  worldLabel.textContent = "worldId";
  worldLabel.style.width = "54px";
  worldLabel.style.opacity = "0.9";
  rowWorld.appendChild(worldLabel);

  uiWorldId = document.createElement("input");
  uiWorldId.type = "text";
  uiWorldId.value = "stemcraft-world-2";
  Object.assign(uiWorldId.style, {
    flex: "1",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "8px",
    color: "#F7F0E7",
    padding: "6px 8px",
  });
  rowWorld.appendChild(uiWorldId);
  uiRoot.appendChild(rowWorld);

  // Action buttons
  const buttons = document.createElement("div");
  buttons.style.display = "grid";
  buttons.style.gridTemplateColumns = "1fr 1fr 1fr";
  buttons.style.gap = "8px";
  buttons.style.marginBottom = "10px";

  function mkBtn(label, onClick) {
    const b = document.createElement("button");
    b.textContent = label;
    Object.assign(b.style, {
      padding: "8px",
      borderRadius: "10px",
      border: "1px solid rgba(255,255,255,0.15)",
      background: "rgba(255,255,255,0.06)",
      color: "#F7F0E7",
      cursor: "pointer",
    });
    b.onclick = onClick;
    return b;
  }

  buttons.appendChild(mkBtn("Save…", onClickSaveToggle));
  buttons.appendChild(mkBtn("Get", onClickGet));
  buttons.appendChild(mkBtn("List", onClickList));
  buttons.appendChild(mkBtn("Delete", onClickDelete));
  uiRoot.appendChild(buttons);

  // Save panel (collapsible)
  uiSavePanel = document.createElement("div");
  uiSavePanel.style.display = "none";
  Object.assign(uiSavePanel.style, {
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: "12px",
    padding: "10px",
    marginBottom: "10px",
    background: "rgba(255,255,255,0.03)",
  });

  const payloadLabel = document.createElement("div");
  payloadLabel.textContent = "Save payload (JSON)";
  payloadLabel.style.marginBottom = "6px";
  payloadLabel.style.opacity = "0.9";
  uiSavePanel.appendChild(payloadLabel);

  uiSavePayload = document.createElement("textarea");
  uiSavePayload.rows = 10;
  uiSavePayload.spellcheck = false;
  Object.assign(uiSavePayload.style, {
    width: "100%",
    boxSizing: "border-box",
    resize: "vertical",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "10px",
    color: "#F7F0E7",
    padding: "8px",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", monospace",
  });
  uiSavePayload.value = JSON.stringify(getDefaultSavePayload("stemcraft-world-2"), null, 2);
  uiSavePanel.appendChild(uiSavePayload);

  uiSaveSubmitBtn = document.createElement("button");
  uiSaveSubmitBtn.textContent = "Submit Save";
  Object.assign(uiSaveSubmitBtn.style, {
    marginTop: "8px",
    width: "100%",
    padding: "8px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.06)",
    color: "#F7F0E7",
    cursor: "pointer",
  });
  uiSaveSubmitBtn.onclick = onClickSaveSubmit;
  uiSavePanel.appendChild(uiSaveSubmitBtn);
  uiRoot.appendChild(uiSavePanel);

  // Request/Response display panes
  const rrGrid = document.createElement("div");
  rrGrid.style.display = "grid";
  rrGrid.style.gridTemplateColumns = "1fr 1fr";
  rrGrid.style.gap = "8px";

  function mkPane(labelText) {
    const wrap = document.createElement("div");
    const lbl = document.createElement("div");
    lbl.textContent = labelText;
    lbl.style.margin = "0 0 6px 0";
    lbl.style.opacity = "0.9";
    wrap.appendChild(lbl);
    
    const pre = document.createElement("pre");
    Object.assign(pre.style, {
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      background: "rgba(0,0,0,0.25)",
      border: "1px solid rgba(255,255,255,0.10)",
      borderRadius: "10px",
      padding: "8px",
      margin: "0",
      height: "220px",
      overflow: "auto",
    });
    pre.textContent = "";
    wrap.appendChild(pre);
    return { wrap: wrap, pre: pre };
  }

  const reqPane = mkPane("Request");
  uiRequest = reqPane.pre;
  rrGrid.appendChild(reqPane.wrap);

  const resPane = mkPane("Response");
  uiResponse = resPane.pre;
  rrGrid.appendChild(resPane.wrap);

  uiRoot.appendChild(rrGrid);
  document.body.appendChild(uiRoot);
  renderMeta();
}

function teardownUI() {
  try {
    if (uiRoot && uiRoot.parentNode) {
      uiRoot.parentNode.removeChild(uiRoot);
    }
  } catch (e) {}
  
  // Clear all references
  uiRoot = null;
  uiRequest = null;
  uiResponse = null;
  uiWorldId = null;
  uiSavePayload = null;
  uiMeta = null;
  uiSavePanel = null;
  uiSaveSubmitBtn = null;
}

// ============================================================================
// UI UTILITY FUNCTIONS
// ============================================================================

function setPanelText(panelEl, title, payload) {
  try {
    if (!panelEl) return;
    const line = "[" + new Date().toISOString() + "] " + title + "\n" + JSON.stringify(payload, null, 2);
    panelEl.textContent = line;
  } catch (e) {}
}

function setResponseColor(isSuccess) {
  if (!uiResponse) return;
  uiResponse.style.color = isSuccess ? "#7CFF8A" : "#FF6B6B";
}

function renderMeta() {
  if (!uiMeta) return;
  const userId = (globalThis.sessionUser && globalThis.sessionUser._id) || null;
  uiMeta.textContent = "userId: " + userId + " | gameId: " + getGameIdForLogs();
}

function getWorldIdFromUI() {
  const raw = uiWorldId ? String(uiWorldId.value || "").trim() : "";
  return raw || "stemcraft-world-2";
}

// ============================================================================
// DATA UTILITY FUNCTIONS
// ============================================================================

function getGameIdForLogs() {
  return globalThis.stemGameId != null ? globalThis.stemGameId : globalThis.gameId;
}

/**
 * Returns a sample save payload for testing
 * @param {string} worldId - The world ID to use
 * @returns {object} Sample payload with worldData and metadata
 */
function getDefaultSavePayload(worldId) {
  return {
    worldId: worldId,
    version: 1,
    worldData: {
      seed: 1400,
      timestamp: 1738020000,
      dug: { "23,34": 1, "23,35": 1 },
      placedUuids: {
        "20,38": [
          "604d5664-8529-4547-ac4e-68b51b9e2dae",
          "00630558-29eb-4c03-9ea0-6f2abc555bc4",
        ],
      },
    },
    metadata: {
      worldName: "My Stem Craft Adventure",
      worldDescription: "A creative world where I'm building a castle",
      worldSettings: { difficulty: "normal", creativeMode: true },
      lastPlayedDate: 1738020000,
      tags: ["castle", "adventure"],
    },
  };
}
