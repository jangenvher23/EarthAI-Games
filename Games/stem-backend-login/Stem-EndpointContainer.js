// Session stem: single source of truth for API and WebSocket URLs.
let endpointUrl;
let websocketEntryPoint;
let localEndPointUrl;

function isEarthAdmin() {
  try {
    var user = typeof global !== "undefined" && global.app && global.app.authManager && global.app.authManager.getUserData && global.app.authManager.getUserData();
    var email = (user && user.email) || "";
    return typeof email === "string" && (email.endsWith("@dotearth.io") || email.endsWith("@erth.ai"));
  } catch (_) {
    return false;
  }
}

function applyNonAdminDefaults() {
  if (!this.attributes || isEarthAdmin()) return;
  // Prefer enum-style env selection.
  this.attributes.environment = this.attributes.environment || "staging";
}

// Editor callbacks (onEditorAdded, onEditorRemoved, onEditorPanelShown, onEditorPanelHidden)
this.onEditorAdded = function (editor) {
  if (!isEarthAdmin()) applyNonAdminDefaults.call(this);
};

this.onEditorRemoved = function () {
  // Clean up if needed when behavior is removed from editor
};

this.onEditorPanelShown = function () {
  if (!isEarthAdmin()) applyNonAdminDefaults.call(this);
};

this.onEditorPanelHidden = function () {
  // Panel closed; no cleanup needed
};

this.init = function () {
  try {
    localEndPointUrl = this.attributes.localEndPointUrl;

    const selectedEnv = this.attributes.environment;
    //console.error("[Stem-Endpoint] selectedEnv =", selectedEnv);
    if (!selectedEnv) {
      throw new Error("No environment is selected", { cause: selectedEnv });
    }

    const endpointInfo = determineBackendBranch(selectedEnv);

    if (selectedEnv === "localHost") {
      endpointUrl = `http://${endpointInfo.endpoint}/api/v1`;
      websocketEntryPoint = `ws://${endpointInfo.endpoint}`;
    } else if (window.location.host && window.location.host.includes("discordsays.com")) {
      endpointUrl = `https://${window.location.host}/${this.attributes.discordSuffix || ""}/api/v1`;
      websocketEntryPoint = `wss://${window.location.host}/${this.attributes.discordSuffix || ""}`;
    } else {
      endpointUrl = `https://${endpointInfo.endpoint}/api/v1`;
      websocketEntryPoint = `wss://${endpointInfo.endpoint}`;
    }

    globalThis.endpointUrl = endpointUrl;
    globalThis.websocketEntryPoint = websocketEntryPoint;
    globalThis.backendBranchName = endpointInfo.name;
  } catch (err) {
    alert(`[Stem-Endpoint] ${err.message}: ${err.cause}`);
    //console.error(`[Stem-Endpoint] ${err.message}:`, err.cause);
  }
};

function determineBackendBranch(currentEnv) {
  switch (currentEnv) {
    case "development":
      return { name: "Development", endpoint: "gardenparty.api.develop.erth.ai" };
    case "staging":
      return { name: "Staging", endpoint: "gardenparty.api.staging.erth.ai" };
    case "main":
      return { name: "Main", endpoint: "gardenparty.api.next.erth.ai" };
    case "lts":
      return { name: "LTS", endpoint: "gardenparty.api.erth.ai" };
    case "localHost":
      return { name: "LocalHost", endpoint: localEndPointUrl || "localhost" };
    default:
      throw new Error("Environment not found");
  }
}
