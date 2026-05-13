// Example: Simple GameWorldState API usage
//
// This is a minimal example showing how to call GameWorldState APIs.
// Uncomment the API calls you want to test.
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

let game;
let player;

// ============================================================================
// BEHAVIOR LIFECYCLE
// ============================================================================

this.init = function (_game) {
  game = _game;
  player = game.player;
};

this.onAdded = function () {
  EventBus.instance.subscribe("login.finished", onLoginFinished);
};

this.onRemoved = function () {
  EventBus.instance.unsubscribe("login.finished", onLoginFinished);
};

// ============================================================================
// EVENT HANDLERS
// ============================================================================

function onLoginFinished(event, data) {
  if (!globalThis.sessionUser) return;
  runExample();
}

// ============================================================================
// API FUNCTIONS - GameWorldState API Examples
// ============================================================================

/**
 * Helper function to call GameWorldState APIs
 * Handles getting sendWsMessage and error checking
 * @param {string} action - API action (e.g., "api:gameWorldState:save")
 * @param {object} payload - Request payload
 * @param {function} callback - Response callback function
 */
function callApi(action, payload, callback) {
  // Get sendWsMessage function (preferred: game.player.userData, fallback: globalThis)
  var sendWs = null;
  if (game && game.player && game.player.userData && game.player.userData.sendWsMessage) {
    sendWs = game.player.userData.sendWsMessage;
  } else if (globalThis.sendWsMessage) {
    sendWs = globalThis.sendWsMessage;
  }

  if (!sendWs) {
    console.error(PREFIX, "sendWsMessage not available. Ensure Stem-WebSocketClient is initialized.");
    if (callback) {
      callback({ success: false, message: "WebSocket not available" });
    }
    return;
  }

  try {
    sendWs(action, payload || {}, callback);
  } catch (error) {
    console.error(PREFIX, "Error sending WebSocket message:", error);
    if (callback) {
      callback({ success: false, message: error.message });
    }
  }
}

/**
 * Example function demonstrating GameWorldState API calls
 * Uncomment the API calls you want to test
 */
function runExample() {
  const worldId = "stemcraft-world-3";

  // Sample save payload (Stem Craft–style test data)
  const sampleSavePayload = {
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
      worldName: "My Stem Craft Adventure - 3",
      worldDescription: "A creative world where I'm building a castle",
      worldSettings: { difficulty: "normal", creativeMode: true },
      lastPlayedDate: 1738020000,
      tags: ["castle", "adventure"],
    },
  };

  // ========================================================================
  // EXAMPLE API CALLS - Uncomment the ones you want to test
  // ========================================================================

  // ----- SAVE OR UPDATE GAME WORLD -----
  // callApi("api:gameWorldState:save", sampleSavePayload, function (response) {
  //   if (response.success) {
  //     console.error(PREFIX, "SAVE SUCCESS:", { worldId: worldId, data: response.data });
  //   } else {
  //     console.error(PREFIX, "SAVE FAILED:", {
  //       worldId: worldId,
  //       code: response.code,
  //       message: response.message,
  //     });
  //   }
  // });

  // ----- FETCH LIST OF GAME WORLDS -----
//   callApi("api:gameWorldState:list", {}, function (response) {
//     if (response.success) {
//       console.error(PREFIX, "LIST SUCCESS:", { data: response.data });
//     } else {
//       console.error(PREFIX, "LIST FAILED:", {
//         code: response.code,
//         message: response.message,
//       });
//     }
//   });

  // ----- FETCH SPECIFIC GAME WORLD -----
  // callApi("api:gameWorldState:get", { worldId: worldId }, function (response) {
  //   if (response.success) {
  //     console.error(PREFIX, "GET SUCCESS:", {
  //       worldId: worldId,
  //       data: response.data,
  //     });
  //   } else {
  //     console.error(PREFIX, "GET FAILED:", {
  //       worldId: worldId,
  //       code: response.code,
  //       message: response.message,
  //       rawResponse: response,
  //     });
  //   }
  // });

  // ----- DELETE GAME WORLD -----
  // callApi("api:gameWorldState:delete", { worldId: worldId }, function (response) {
  //   if (response.success) {
  //     console.error(PREFIX, "DELETE SUCCESS:", { worldId: worldId });
  //   } else {
  //     console.error(PREFIX, "DELETE FAILED:", {
  //       worldId: worldId,
  //       code: response.code,
  //       message: response.message,
  //     });
  //   }
  // });
}
