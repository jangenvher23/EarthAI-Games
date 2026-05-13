// Session stem: connect to backend WebSocket; expose sendWsMessage for Login, Session, and game.
// Game ID: effective ID is ownerID-gameId.
// Otherwise fallback to gameId-sceneId or gameId. Owner = editor.projectUserId.

let ws;
let messageId = 0;
let keepAliveInterval;
let pingTimeout;
let player;
let inputManager;
let gameName; // From attributes.gameId (e.g. "new-game", "your-game-id")
let sceneId; // From engine: editor.sceneID
let projectUserId; // From engine: editor.projectUserId (scene/game owner)

let reconnecting = false;
let responseHandlers = new Map();
let onOpen = null;

function getEffectiveGameId() {
  var name = (gameName && String(gameName).trim()) || "your-game-id";
  var owner = projectUserId && String(projectUserId).trim();
  if (owner) {
    return owner + "-" + name;
  }
  var sid = sceneId && String(sceneId).trim();
  if (sid) {
    return name + "-" + sid;
  }
  return name;
}

this.init = function (_game) {
  player = _game.player;
  inputManager = _game.inputManager;
  var editor = (_game.app && _game.app.editor) || (typeof global !== "undefined" && global.app && global.app.editor);
  sceneId = (editor && editor.sceneID) || "";
  projectUserId = (editor && editor.projectUserId) || "";
  //const keepAliveSec = this.attributes.keepAliveTimeout;
  const keepAliveSec = 30;
  globalThis.stemKeepAliveTimeout = (keepAliveSec != null ? keepAliveSec : 30) * 1000;
  gameName = this.attributes.gameId || "your-game-id";
  globalThis.stemGameId = getEffectiveGameId();
  //console.error("[WEBSOCKET] GameID: ", globalThis.stemGameId);

  if (player && player.userData) {
    player.userData.sendWsMessage = sendWsMessage;
  }
  globalThis.sendWsMessage = sendWsMessage;

  window.addEventListener("offline", handleOffline);
  window.addEventListener("online", handleOnline);

  if (globalThis.websocketEntryPoint) {
    connectToWebsocket();
  } else {
    console.warn("[WEBSOCKET] No websocketEntryPoint; add Stem-EndpointContainer first.");
  }
};

this.onAdded = function () {
  if (player) {
    if (!player.userData) {
      player.userData = {};
    }
    player.userData.sendWsMessage = sendWsMessage;
  }
  globalThis.sendWsMessage = sendWsMessage;
};

this.onRemoved = function () {
  disconnect();
  window.removeEventListener("offline", handleOffline);
  window.removeEventListener("online", handleOnline);
};

function connectToWebsocket() {
  if (ws && ws.readyState !== WebSocket.CLOSED) {
    ws.close();
  }
  if (!globalThis.websocketEntryPoint) return;
  console.log("[WEBSOCKET] Connecting...");
  ws = new WebSocket(globalThis.websocketEntryPoint);
  setupEventHandlers();
  startKeepAlive();
}

function sendWsMessage(action, data, onResponse, id) {
  return sendMessage(action, data, onResponse, id);
}

function sendMessage(action, data, onResponse, id) {
  const messageIdStr = (++messageId).toString();
  const userId = id != null ? id : (globalThis.sessionUser && globalThis.sessionUser._id) || null;
  const messageGameId = getEffectiveGameId();
  globalThis.stemGameId = messageGameId;
  const message = {
    id: messageIdStr,
    userId: userId,
    gameId: messageGameId,
    environment: globalThis.backendBranchName,
    action: action,
    data: data || {},
  };

  if (onResponse) {
    responseHandlers.set(messageIdStr, onResponse);
  }

  if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
    const previousOnOpen = onOpen;
    onOpen = function () {
      if (previousOnOpen) previousOnOpen();
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    };
    connectToWebsocket();
  } else if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  } else {
    console.warn("[WEBSOCKET] Socket not open. Message dropped:", action);
  }
  return messageIdStr;
}

function setupEventHandlers() {
  ws.onopen = function () {
    console.log("[WEBSOCKET] Connected");
    reconnecting = false;
    globalThis.stemGameId = getEffectiveGameId();

    // Ensure sendWsMessage is available after connection
    if (player) {
      if (!player.userData) {
        player.userData = {};
      }
      player.userData.sendWsMessage = sendWsMessage;
    }
    globalThis.sendWsMessage = sendWsMessage;
    
    // Emit ready event after WebSocket is actually connected
    try {
      EventBus.instance.send("stem:websocket:ready");
    } catch (e) {}
    
    if (globalThis.sessionUser && inputManager) {
      try {
        inputManager.resume();
      } catch (e) {}
    }
    if (globalThis.stemWsReconnectModalOff) {
      globalThis.stemWsReconnectModalOff();
      globalThis.stemWsReconnectModalOff = null;
    }
    if (onOpen) {
      onOpen();
      onOpen = null;
    }
  };

  ws.onmessage = function (event) {
    resetPingTimeout();
    try {
      const response = JSON.parse(event.data);
      // room:assigned uses the same id as the client message; handle it without consuming the handler
      if (response && response.action === "room:assigned" && response.success) {
        const data = response.data || {};
        if (data.roomId) {
          globalThis.roomId = data.roomId;
          globalThis.isRoomHost = !!data.isHost;
          try { EventBus.instance.send("room:assigned", data); } catch (e) {}
        }
        return;
      }
      const handler = responseHandlers.get(response.id);
      if (handler) {
        setTimeout(function () {
          handler(response);
          responseHandlers.delete(response.id);
        }, 0);
      } else {
        if (!response.success) {
          console.warn("[WEBSOCKET] Error response:", response);
        }
      }
    } catch (e) {
      console.error("[WEBSOCKET] Parse error:", e);
    }
  };

  ws.onclose = function () {
    console.log("[WEBSOCKET] Disconnected");
    handleDisconnection();
  };

  ws.onerror = function (err) {
    console.error("[WEBSOCKET] Error:", err);
    handleDisconnection();
  };
  resetPingTimeout();
}

function removeEventHandlers() {
  if (!ws) return;
  ws.onopen = null;
  ws.onmessage = null;
  ws.onclose = null;
  ws.onerror = null;
}

function handleDisconnection() {
  if (reconnecting) return;
  reconnecting = true;
  stopKeepAlive();
  clearPingTimeout();
  removeEventHandlers();

  if (inputManager) {
    try {
      inputManager.pause();
    } catch (e) {}
  }

  if (globalThis.suppressStemWsModal) {
    return;
  }

  function doReconnect() {
    reconnecting = false;
    if (globalThis.websocketEntryPoint) {
      connectToWebsocket();
    }
  }

  globalThis.stemWsReconnectModalOff = function () {
    EventBus.instance.send("toggle-session-modal", { toggle: false, toggleBlurred: true });
  };

  EventBus.instance.send("toggle-session-modal", {
    toggle: true,
    toggleBlurred: true,
    header: "Disconnected",
    mainInfo: "Please check your internet connection and try again.",
    confirmData: { action: doReconnect, text: "Reconnect" },
    cancelData: { text: "Quit" },
  });
}

function startKeepAlive() {
  const timeout = globalThis.stemKeepAliveTimeout || 30000;
  keepAliveInterval = setInterval(function () {
    if (ws && ws.readyState === WebSocket.OPEN) {
      sendMessage("api:keep-alive:ping", { timestamp: Date.now() });
      resetPingTimeout();
    }
  }, timeout);
}

function stopKeepAlive() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
  }
}

function resetPingTimeout() {
  clearPingTimeout();
  const timeout = globalThis.stemKeepAliveTimeout || 30000;
  pingTimeout = setTimeout(function () {
    console.warn("[WEBSOCKET] Unresponsive");
    handleDisconnection();
  }, timeout + 5000);
}

function clearPingTimeout() {
  if (pingTimeout) {
    clearTimeout(pingTimeout);
    pingTimeout = null;
  }
}

function disconnect() {
  if (ws) {
    ws.close();
  }
  removeEventHandlers();
  stopKeepAlive();
  clearPingTimeout();
}

function handleOffline() {
  console.warn("[WEBSOCKET] Offline");
  handleDisconnection();
}

function handleOnline() {
  console.log("[WEBSOCKET] Back online");
}
