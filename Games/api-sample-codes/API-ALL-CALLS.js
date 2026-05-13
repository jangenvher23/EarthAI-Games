// API calls samples — all backend modules (Combat, Entities, Game Progress, etc.). Requires Stem-Login.

const PREFIX = "[API SAMPLES]";

var MODULES = [
  { id: "combat", label: "Combat" },
  { id: "entities", label: "Entities" },
  { id: "gameProgress", label: "Game Progress" },
  { id: "gameWorldState", label: "Game World State" },
  { id: "matchData", label: "Match Data" },
  { id: "inventory", label: "Inventory" },
  { id: "trading", label: "Trading" },
];

let game;
let player;
let uiRoot;
let uiRequest;
let uiResponse;
let uiMeta;
let lastWeaponId = null;
let lastSpawnedEntityIds = [];
let hasLoginFinished = false;
let showDebugPanel = true;

let uiGameId;
let uiModuleSelect;
let modulePanels = {};
let uiToggleBtn;
let uiWeaponDefId;
let uiWeaponName, uiWeaponType, uiBaseDamage, uiDamageType;
let uiAmmoType, uiMagazineSize, uiMaxAmmo, uiReloadTimeMs;
let uiWeaponCreatePanel;
let uiWeaponPickupDefId;
let uiListEntitiesZoneId;
let uiEntityDefId, uiEntityDefName, uiEntityDefType, uiEntityDefHpMax;
let uiEntityCreatePanel;
let uiSpawnEntityDefId, uiSpawnZoneId, uiSpawnOwnerType, uiSpawnOwnerId;
let uiSpawnPosX, uiSpawnPosY, uiSpawnPosZ;
let uiDespawnEntityId;
let uiFireWeaponId;
let uiFireEntityId;

this.init = function (_game) {
  game = _game;
  player = game.player;
  showDebugPanel = this.attributes && this.attributes.showDebugPanel !== undefined ? !!this.attributes.showDebugPanel : true;
};

this.onAdded = function () {
  EventBus.instance.subscribe("login.finished", onLoginFinished);
};

this.onRemoved = function () {
  EventBus.instance.unsubscribe("login.finished", onLoginFinished);
  teardownUI();
};

function onLoginFinished() {
  if (!globalThis.sessionUser) return;
  hasLoginFinished = true;
  if (!showDebugPanel) return;
  ensureUI();
  renderMeta();
}

function getSendWs() {
  if (game && game.player && game.player.userData && game.player.userData.sendWsMessage) return game.player.userData.sendWsMessage;
  if (globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}

function getGameId() {
  return (uiGameId && uiGameId.value) ? String(uiGameId.value).trim() : "combat-test-1";
}

function getUserId() {
  return (globalThis.sessionUser && globalThis.sessionUser._id) ? String(globalThis.sessionUser._id) : "";
}

function showPanel() {
  if (uiRoot) uiRoot.style.display = "flex";
  if (uiToggleBtn) uiToggleBtn.style.display = "none";
}

function hidePanel() {
  if (uiRoot) uiRoot.style.display = "none";
  if (uiToggleBtn) uiToggleBtn.style.display = "block";
}

function callApi(action, payload, label, options, responseEl, detailedEl) {
  options = options || {};
  var gameId = getGameId();
  var data = Object.assign({ gameId: gameId }, payload || {});
  var out = responseEl || uiResponse;
  if (!out) out = uiResponse;

  if (out) { out.value = ""; out.style.color = "#F7F0E7"; }
  if (detailedEl) { detailedEl.value = ""; detailedEl.style.color = "#F7F0E7"; }
  if (!responseEl && uiRequest) uiRequest.textContent = "";
  if (!responseEl && uiResponse) uiResponse.textContent = "";
  if (!responseEl) setResponseColor(false);

  var sendWs = getSendWs();
  if (!sendWs) {
    setPanelText(out, "ERROR", { reason: "sendWsMessage not available" });
    if (out) out.style.color = "#FF6B6B";
    return;
  }

  console.error(PREFIX, label, { action: action, payload: data });
  if (!responseEl && uiRequest) setPanelText(uiRequest, "REQUEST " + label, data);

  sendWs(action, data, function (response) {
    console.error(PREFIX, label + " response", response);
    renderMeta();

    if (options.storeWeaponId && response && response.success && response.data && response.data.weaponId) {
      lastWeaponId = response.data.weaponId;
    }
    if (options.storeEntityId && response && response.success && response.data && response.data.entityId) {
      lastSpawnedEntityIds.push(response.data.entityId);
    }

    var responseJson = response != null ? response : { success: false };
    var detailedText = "(none)";
    if (response && response.success && response.data) {
      if (options.weaponList && Array.isArray(response.data)) {
        detailedText = formatListBlocks(response.data.map(function (d) {
          return { name: d.name || d.weaponDefId || "-", id: d.weaponDefId || "-" };
        }), "Weapon");
      } else if (options.loadoutList && response.data.weapons) {
        detailedText = formatListBlocks(response.data.weapons.map(function (w) {
          return { name: w.weaponDefId || w.weaponId || "-", id: w.weaponId || "-" };
        }), "Weapon");
      } else if (options.entityList && Array.isArray(response.data)) {
        detailedText = formatListBlocks(response.data.map(function (e) {
          return { name: (e.entityDefId || e.state || "-"), id: (e.entityId || e._id || "-") };
        }), "Entity");
      } else {
        detailedText = JSON.stringify(response.data, null, 2);
      }
    }

    if (out) {
      var respPanelText = "[" + new Date().toISOString() + "] REQUEST " + label + "\n" + JSON.stringify(data, null, 2) + "\n\nRESPONSE " + label + "\n" + JSON.stringify(responseJson, null, 2);
      out.value = respPanelText;
      out.style.color = (response && response.success) ? "#7CFF8A" : "#FF6B6B";
    }
    if (detailedEl) {
      detailedEl.value = detailedText;
      detailedEl.style.color = (response && response.success) ? "#7CFF8A" : "#FF6B6B";
    }
    if (!responseEl && uiResponse) {
      setPanelText(uiResponse, "RESPONSE " + label, response);
      setResponseColor(!!(response && response.success));
    }
  });
}

function val(ref, fallback) {
  var v = (ref && ref.value) ? String(ref.value).trim() : "";
  return v !== "" ? v : (fallback != null ? fallback : "");
}

function num(ref, fallback) {
  var n = parseFloat(ref && ref.value ? ref.value : "", 10);
  return isNaN(n) ? (fallback != null ? fallback : 0) : n;
}

function setPanelText(panelEl, title, payload) {
  if (!panelEl) return;
  try {
    var text = "[" + new Date().toISOString() + "] " + title + "\n" + JSON.stringify(payload, null, 2);
    if (panelEl.tagName === "TEXTAREA") panelEl.value = text;
    else panelEl.textContent = text;
  } catch (e) {}
}

function setResponseColor(ok) {
  if (uiResponse) uiResponse.style.color = ok ? "#7CFF8A" : "#FF6B6B";
}

function renderMeta() {
  if (!uiMeta) return;
  var userId = (globalThis.sessionUser && globalThis.sessionUser._id) || null;
  uiMeta.textContent = "userId: " + userId;
}

function formatListBlocks(rows, itemLabel) {
  itemLabel = itemLabel || "Item";
  var lines = [];
  (rows || []).forEach(function (r, i) {
    if (i > 0) lines.push("----------------");
    lines.push(itemLabel + " " + (i + 1) + ":");
    lines.push("Name: " + (r.name != null && r.name !== "" ? r.name : "-"));
    lines.push("ID: " + (r.id != null && r.id !== "" ? r.id : "-"));
  });
  return lines.length ? lines.join("\n") : "(none)";
}

function mkBtn(label, onClick) {
  var b = document.createElement("button");
  b.textContent = label;
  Object.assign(b.style, {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.2)",
    background: "rgba(255,255,255,0.08)",
    color: "#F7F0E7",
    cursor: "pointer",
    fontSize: "11px",
  });
  b.onclick = function (e) { e.stopPropagation(); onClick(); };
  return b;
}

function addRow(container, labelText, defaultValue, width) {
  var row = document.createElement("div");
  row.style.display = "flex";
  row.style.alignItems = "center";
  row.style.gap = "6px";
  row.style.marginBottom = "4px";
  var lbl = document.createElement("div");
  lbl.textContent = labelText;
  lbl.style.width = width || "82px";
  lbl.style.opacity = "0.9";
  lbl.style.fontSize = "11px";
  var inp = document.createElement("input");
  inp.type = "text";
  inp.value = defaultValue != null ? defaultValue : "";
  Object.assign(inp.style, {
    flex: "1",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "4px",
    color: "#F7F0E7",
    padding: "4px 6px",
    fontSize: "11px",
  });
  row.appendChild(lbl);
  row.appendChild(inp);
  container.appendChild(row);
  return inp;
}

var CARD_STYLE = {
  padding: "14px",
  background: "rgba(0,0,0,0.18)",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.12)",
  minWidth: "0",
  boxSizing: "border-box",
};

function mkPanel(title) {
  var panel = document.createElement("div");
  Object.assign(panel.style, CARD_STYLE);
  var head = document.createElement("div");
  head.textContent = title;
  head.style.fontWeight = "600";
  head.style.fontSize = "12px";
  head.style.marginBottom = "10px";
  head.style.opacity = "0.98";
  head.style.letterSpacing = "0.02em";
  panel.appendChild(head);
  return panel;
}

var API_CODE_COLOR = "#B8860B";

function mkApiCard(title, description, apiCallCode) {
  var card = document.createElement("div");
  Object.assign(card.style, CARD_STYLE);
  var head = document.createElement("div");
  head.textContent = title;
  head.style.fontWeight = "600";
  head.style.fontSize = "12px";
  head.style.marginBottom = "4px";
  head.style.opacity = "0.98";
  card.appendChild(head);
  if (description) {
    var desc = document.createElement("div");
    desc.textContent = description;
    desc.style.fontSize = "11px";
    desc.style.opacity = "0.8";
    desc.style.marginBottom = "10px";
    card.appendChild(desc);
  }
  if (apiCallCode) {
    var codeWrap = document.createElement("div");
    Object.assign(codeWrap.style, {
      marginBottom: "10px",
      padding: "8px",
      background: "rgba(0,0,0,0.25)",
      borderRadius: "6px",
      border: "1px solid rgba(255,255,255,0.08)",
    });
    var codeHead = document.createElement("div");
    codeHead.style.display = "flex";
    codeHead.style.alignItems = "center";
    codeHead.style.justifyContent = "space-between";
    codeHead.style.marginBottom = "4px";
    var codeLbl = document.createElement("div");
    codeLbl.textContent = "API Code";
    codeLbl.style.fontSize = "11px";
    codeLbl.style.opacity = "0.85";
    codeHead.appendChild(codeLbl);
    var copyBtn = mkBtn("Copy", function () {
      if (!codeTa.value) return;
      codeTa.select();
      codeTa.setSelectionRange(0, 99999);
      try {
        document.execCommand("copy");
        copyBtn.textContent = "Copied!";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 1500);
      } catch (e) {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          navigator.clipboard.writeText(codeTa.value).then(function () {
            copyBtn.textContent = "Copied!";
            setTimeout(function () { copyBtn.textContent = "Copy"; }, 1500);
          });
        }
      }
    });
    codeHead.appendChild(copyBtn);
    codeWrap.appendChild(codeHead);
    var codeTa = document.createElement("textarea");
    codeTa.readOnly = true;
    codeTa.value = apiCallCode;
    Object.assign(codeTa.style, {
      width: "100%", boxSizing: "border-box", margin: "0", padding: "8px",
      fontSize: "11px", fontFamily: "ui-monospace, monospace",
      minHeight: "44px", height: "auto", overflow: "auto",
      background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "4px", color: API_CODE_COLOR, resize: "vertical",
    });
    codeWrap.appendChild(codeTa);
    card.appendChild(codeWrap);
  }
  var resultWrap = document.createElement("div");
  resultWrap.style.marginTop = "10px";

  var panelStyle = {
    marginBottom: "10px",
    padding: "8px",
    background: "rgba(0,0,0,0.25)",
    borderRadius: "6px",
    border: "1px solid rgba(255,255,255,0.08)",
  };
  var taStyle = {
    width: "100%", boxSizing: "border-box", margin: "0", padding: "8px",
    fontSize: "11px", fontFamily: "ui-monospace, monospace",
    height: "80px", overflow: "auto", minHeight: "60px",
    background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "4px", color: "#F7F0E7", resize: "vertical",
  };

  var respWrap = document.createElement("div");
  Object.assign(respWrap.style, panelStyle);
  var respLbl = document.createElement("div");
  respLbl.textContent = "1. Response";
  respLbl.style.fontSize = "11px";
  respLbl.style.opacity = "0.85";
  respLbl.style.marginBottom = "4px";
  respWrap.appendChild(respLbl);
  var responseTa = document.createElement("textarea");
  responseTa.readOnly = true;
  responseTa.placeholder = "(run action to see response)";
  Object.assign(responseTa.style, taStyle);
  respWrap.appendChild(responseTa);
  resultWrap.appendChild(respWrap);

  var detWrap = document.createElement("div");
  Object.assign(detWrap.style, panelStyle);
  var detLbl = document.createElement("div");
  detLbl.textContent = "2. Detailed data";
  detLbl.style.fontSize = "11px";
  detLbl.style.opacity = "0.85";
  detLbl.style.marginBottom = "4px";
  detWrap.appendChild(detLbl);
  var detailedTa = document.createElement("textarea");
  detailedTa.readOnly = true;
  detailedTa.placeholder = "(run action to see detailed data)";
  Object.assign(detailedTa.style, taStyle);
  detWrap.appendChild(detailedTa);
  resultWrap.appendChild(detWrap);

  card.appendChild(resultWrap);
  return { card: card, responseEl: responseTa, detailedEl: detailedTa, resultWrap: resultWrap };
}

// Handlers

function onClickCreateWeapon(card) {
  if (!ensureUI()) return;
  var weaponDefId = val(uiWeaponDefId, "ak_001");
  var name = val(uiWeaponName, "Weapon");
  var weaponType = val(uiWeaponType, "hitscan");
  if (weaponType !== "hitscan" && weaponType !== "projectile" && weaponType !== "melee") weaponType = "hitscan";
  var baseDamage = num(uiBaseDamage, 25);
  var damageType = val(uiDamageType, "physical");
  var ammoType = val(uiAmmoType, "rifle_ammo");
  var magazineSize = num(uiMagazineSize, 30);
  var maxAmmo = num(uiMaxAmmo, 120);
  var reloadTimeMs = num(uiReloadTimeMs, 2000);
  if (weaponType === "melee") {
    ammoType = "none";
    magazineSize = 0;
    maxAmmo = 0;
    reloadTimeMs = 0;
  }

  // API Calls ----------------------------------------------------------------
  callApi("api:combat:createWeaponDefinition", {
    weaponDefId: weaponDefId,
    name: name,
    weaponType: weaponType,
    baseDamage: baseDamage,
    damageType: damageType,
    fireRate: weaponType === "melee" ? 1 : 10,
    range: weaponType === "melee" ? 2 : 100,
    ammoType: ammoType,
    magazineSize: magazineSize,
    maxAmmo: maxAmmo,
    reloadTimeMs: reloadTimeMs,
    spreadAngle: 0,
    burstCount: 1,
    projectileSpeed: weaponType === "projectile" ? 50 : 0,
    explosionRadius: 0,
  }, "CREATE WEAPON", {}, card.responseEl, card.detailedEl);
}

function onClickListWeaponDefs(card) {
  if (!ensureUI()) return;
  callApi("api:combat:listWeaponDefinitions", {}, "LIST WEAPON DEFS", { weaponList: true }, card.responseEl, card.detailedEl);
}

function onClickGetWeaponDef(card) {
  if (!ensureUI()) return;
  callApi("api:combat:getWeaponDefinition", { weaponDefId: val(uiWeaponDefId, "ak_001") }, "GET WEAPON DEF", {}, card.responseEl, card.detailedEl);
}

function onClickPickupWeapon(card) {
  if (!ensureUI()) return;
  callApi("api:combat:pickupWeapon", { weaponDefId: val(uiWeaponPickupDefId, "ak_001"), slotIndex: 0 }, "PICKUP WEAPON", { storeWeaponId: true }, card.responseEl, card.detailedEl);
}

function onClickGetLoadout(card) {
  if (!ensureUI()) return;
  callApi("api:combat:getLoadout", {}, "GET LOADOUT", { loadoutList: true }, card.responseEl, card.detailedEl);
}

function onClickCreateEntityDef(card) {
  if (!ensureUI()) return;
  callApi("api:entity:createDefinition", {
    entityDefId: val(uiEntityDefId, "target_cube_100hp"),
    type: val(uiEntityDefType, "enemy"),
    name: val(uiEntityDefName, "Target Cube"),
    baseStats: { hpMax: num(uiEntityDefHpMax, 100), atk: 0, def: 0, speed: 0 },
    version: 1,
  }, "CREATE ENTITY DEF", {}, card.responseEl, card.detailedEl);
}

function onClickSpawnEntity(card) {
  if (!ensureUI()) return;
  var userId = (globalThis.sessionUser && globalThis.sessionUser._id) || "";
  callApi("api:entity:spawn", {
    entityDefId: val(uiSpawnEntityDefId, "target_cube_100hp"),
    zoneId: val(uiSpawnZoneId, "combat_zone_1"),
    ownerType: val(uiSpawnOwnerType, "player"),
    ownerId: val(uiSpawnOwnerId, userId),
    position: {
      x: num(uiSpawnPosX, 0),
      y: num(uiSpawnPosY, 0),
      z: num(uiSpawnPosZ, 0),
    },
  }, "SPAWN ENTITY", { storeEntityId: true }, card.responseEl, card.detailedEl);
}

function onClickListEntitiesInZone(card) {
  if (!ensureUI()) return;
  callApi("api:entity:getByZone", { zoneId: val(uiListEntitiesZoneId, "combat_zone_1") }, "LIST ENTITIES IN ZONE", { entityList: true }, card.responseEl, card.detailedEl);
}

function onClickDespawn(card) {
  if (!ensureUI()) return;
  var entityId = val(uiDespawnEntityId, null) || (lastSpawnedEntityIds[0] || "");
  if (!entityId) {
    setPanelText(card.responseEl || uiResponse, "ERROR", { message: "Set entityId (despawn) or spawn an entity first." });
    if (card.responseEl) card.responseEl.style.color = "#FF6B6B"; else setResponseColor(false);
    return;
  }
  callApi("api:entity:despawn", { entityId: entityId }, "DESPAWN", {}, card.responseEl, card.detailedEl);
}

function onClickHealthReduce(card) {
  if (!ensureUI()) return;
  var weaponId = val(uiFireWeaponId, null) || lastWeaponId;
  var entityId = val(uiFireEntityId, null) || (lastSpawnedEntityIds[0] || "");
  if (!weaponId) {
    setPanelText(card.responseEl || uiResponse, "ERROR", { message: "Set weaponId (weapon to fire) or pickup a weapon first." });
    if (card.responseEl) card.responseEl.style.color = "#FF6B6B"; else setResponseColor(false);
    return;
  }
  if (!entityId) {
    setPanelText(card.responseEl || uiResponse, "ERROR", { message: "Set entityId (target) or spawn an entity first." });
    if (card.responseEl) card.responseEl.style.color = "#FF6B6B"; else setResponseColor(false);
    return;
  }
  callApi("api:combat:fire", {
    weaponId: weaponId,
    hitType: "hitscan",
    targetId: entityId,
    targetType: "entity",
    attackerPosition: { x: 0, y: 0, z: 0 },
    hitPosition: { x: 0, y: 0, z: 0 },
  }, "FIRE", {}, card.responseEl, card.detailedEl);
}

// ------------------------------------------------------

function ensureUI() {
  if (!hasLoginFinished) return false;
  if (!showDebugPanel) return false;
  if (uiRoot) return true;
  if (typeof document === "undefined") return false;

  uiRoot = document.createElement("div");
  uiRoot.id = "stem-api-samples-panel";
  Object.assign(uiRoot.style, {
    position: "fixed",
    right: "16px",
    top: "10%",
    width: "960px",
    maxHeight: "85vh",
    overflow: "auto",
    zIndex: "99999",
    background: "rgba(18, 16, 14, 0.95)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "16px",
    color: "#F7F0E7",
    fontFamily: "system-ui, sans-serif",
    fontSize: "12px",
    pointerEvents: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    boxSizing: "border-box",
  });
  uiRoot.addEventListener("click", function (e) { e.stopPropagation(); });

  var header = document.createElement("div");
  header.style.flexShrink = "0";
  header.style.marginBottom = "4px";
  var titleRow = document.createElement("div");
  titleRow.style.display = "flex";
  titleRow.style.alignItems = "center";
  titleRow.style.justifyContent = "space-between";
  titleRow.style.marginBottom = "8px";
  var title = document.createElement("div");
  title.textContent = "API calls samples";
  title.style.fontWeight = "700";
  title.style.fontSize = "14px";
  titleRow.appendChild(title);
  var hideBtn = mkBtn("Hide", hidePanel);
  hideBtn.title = "Hide API panel";
  titleRow.appendChild(hideBtn);
  header.appendChild(titleRow);

  var moduleRow = document.createElement("div");
  moduleRow.style.display = "flex";
  moduleRow.style.alignItems = "center";
  moduleRow.style.gap = "8px";
  moduleRow.style.marginBottom = "8px";
  var moduleLbl = document.createElement("div");
  moduleLbl.textContent = "Module";
  moduleLbl.style.width = "52px";
  moduleLbl.style.fontSize = "11px";
  moduleLbl.style.opacity = "0.9";
  uiModuleSelect = document.createElement("select");
  MODULES.forEach(function (m) {
    var opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.label;
    uiModuleSelect.appendChild(opt);
  });
  Object.assign(uiModuleSelect.style, {
    flex: "1",
    maxWidth: "220px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: "6px",
    color: "#F7F0E7",
    padding: "6px 10px",
    fontSize: "12px",
  });
  uiModuleSelect.onchange = function () {
    var id = uiModuleSelect.value;
    Object.keys(modulePanels).forEach(function (k) { modulePanels[k].style.display = k === id ? "block" : "none"; });
  };
  moduleRow.appendChild(moduleLbl);
  moduleRow.appendChild(uiModuleSelect);
  header.appendChild(moduleRow);

  var docHint = document.createElement("div");
  docHint.style.fontSize = "11px";
  docHint.style.opacity = "0.75";
  docHint.style.marginBottom = "6px";
  docHint.appendChild(document.createTextNode("In-game debug panel for sample/testing. Full API reference: "));
  var docLink = document.createElement("a");
  docLink.href = "https://docs.api.staging.erth.ai/api-docs/";
  docLink.target = "_blank";
  docLink.rel = "noopener noreferrer";
  docLink.textContent = "docs.api.staging.erth.ai/api-docs";
  docLink.style.color = "#75b5ff";
  docLink.style.textDecoration = "underline";
  docLink.style.cursor = "pointer";
  docHint.appendChild(docLink);
  docHint.appendChild(document.createTextNode("."));
  header.appendChild(docHint);
  uiMeta = document.createElement("div");
  uiMeta.style.fontSize = "11px";
  uiMeta.style.opacity = "0.88";
  uiMeta.style.marginBottom = "8px";
  header.appendChild(uiMeta);
  uiGameId = addRow(header, "gameId", "combat-test-1", "52px");
  uiRoot.appendChild(header);

  var contentArea = document.createElement("div");
  contentArea.style.flex = "1";
  contentArea.style.minHeight = "0";
  uiRoot.appendChild(contentArea);

  MODULES.forEach(function (m) {
    var panel = document.createElement("div");
    panel.style.display = m.id === "combat" ? "block" : "none";
    panel.dataset.module = m.id;
    contentArea.appendChild(panel);
    modulePanels[m.id] = panel;
  });

  (function buildCombatPanel() {
    var grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "1fr 1fr 1fr";
    grid.style.gap = "12px";
    grid.style.flexShrink = "0";
    modulePanels.combat.appendChild(grid);

  var cardListWeapons = mkApiCard("List weapon definitions", "Fetch all weapon templates for the game.", "sendWsMessage(\"api:combat:listWeaponDefinitions\", { gameId: \"combat-test-1\" });");
  cardListWeapons.card.insertBefore(mkBtn("List", function () { onClickListWeaponDefs(cardListWeapons); }), cardListWeapons.resultWrap);
  grid.appendChild(cardListWeapons.card);

  var cardGetWeapon = mkApiCard("Get weapon definition", "Fetch one weapon template by weaponDefId.", "sendWsMessage(\"api:combat:getWeaponDefinition\", { gameId: \"combat-test-1\", weaponDefId: \"ak_001\" });");
  var getWeaponDefIdInp = addRow(cardGetWeapon.card, "weaponDefId", "ak_001");
  cardGetWeapon.card.insertBefore(mkBtn("Get", function () { callApi("api:combat:getWeaponDefinition", { weaponDefId: val(getWeaponDefIdInp, "ak_001") }, "GET WEAPON DEF", {}, cardGetWeapon.responseEl, cardGetWeapon.detailedEl); }), cardGetWeapon.resultWrap);
  grid.appendChild(cardGetWeapon.card);

  var cardCreateWeapon = mkApiCard("Create weapon definition", "Create a new weapon template (e.g. rifle, melee).", "sendWsMessage(\"api:combat:createWeaponDefinition\", {\n  gameId: \"combat-test-1\",\n  weaponDefId: \"ak_001\",\n  name: \"AK-47\",\n  weaponType: \"hitscan\",\n  baseDamage: 25,\n  damageType: \"physical\",\n  fireRate: 10,\n  range: 100,\n  ammoType: \"rifle_ammo\",\n  magazineSize: 30,\n  maxAmmo: 120,\n  reloadTimeMs: 2000,\n  spreadAngle: 0,\n  burstCount: 1,\n  projectileSpeed: 0,\n  explosionRadius: 0\n});");
  uiWeaponCreatePanel = document.createElement("div");
  uiWeaponDefId = addRow(uiWeaponCreatePanel, "weaponDefId", "ak_001");
  uiWeaponName = addRow(uiWeaponCreatePanel, "name", "AK-47");
  var typeRow = document.createElement("div");
  typeRow.style.display = "flex";
  typeRow.style.alignItems = "center";
  typeRow.style.gap = "6px";
  typeRow.style.marginBottom = "4px";
  var typeLbl = document.createElement("div");
  typeLbl.textContent = "weaponType";
  typeLbl.style.width = "82px";
  typeLbl.style.fontSize = "11px";
  uiWeaponType = document.createElement("select");
  ["hitscan", "projectile", "melee"].forEach(function (o) {
    var opt = document.createElement("option");
    opt.value = o;
    opt.textContent = o;
    uiWeaponType.appendChild(opt);
  });
  Object.assign(uiWeaponType.style, { flex: "1", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "4px", color: "#F7F0E7", padding: "4px", fontSize: "11px" });
  typeRow.appendChild(typeLbl);
  typeRow.appendChild(uiWeaponType);
  uiWeaponCreatePanel.appendChild(typeRow);
  uiBaseDamage = addRow(uiWeaponCreatePanel, "baseDamage", "25");
  uiDamageType = addRow(uiWeaponCreatePanel, "damageType", "physical");
  uiAmmoType = addRow(uiWeaponCreatePanel, "ammoType", "rifle_ammo");
  uiMagazineSize = addRow(uiWeaponCreatePanel, "magazineSize", "30");
  uiMaxAmmo = addRow(uiWeaponCreatePanel, "maxAmmo", "120");
  uiReloadTimeMs = addRow(uiWeaponCreatePanel, "reloadTimeMs", "2000");
  cardCreateWeapon.card.insertBefore(uiWeaponCreatePanel, cardCreateWeapon.resultWrap);
  cardCreateWeapon.card.insertBefore(mkBtn("Create", function () { onClickCreateWeapon(cardCreateWeapon); }), cardCreateWeapon.resultWrap);
  grid.appendChild(cardCreateWeapon.card);

  var cardPickup = mkApiCard("Pickup weapon", "Add a weapon instance to the player loadout by weaponDefId.", "sendWsMessage(\"api:combat:pickupWeapon\", { gameId: \"combat-test-1\", weaponDefId: \"ak_001\", slotIndex: 0 });");
  uiWeaponPickupDefId = addRow(cardPickup.card, "weaponDefId", "ak_001");
  cardPickup.card.insertBefore(mkBtn("Pickup", function () { onClickPickupWeapon(cardPickup); }), cardPickup.resultWrap);
  grid.appendChild(cardPickup.card);

  var cardLoadout = mkApiCard("Get loadout", "Fetch the current player loadout (weapons held).", "sendWsMessage(\"api:combat:getLoadout\", { gameId: \"combat-test-1\" });");
  cardLoadout.card.insertBefore(mkBtn("Get loadout", function () { onClickGetLoadout(cardLoadout); }), cardLoadout.resultWrap);
  grid.appendChild(cardLoadout.card);

  var cardEntityDef = mkApiCard("Create entity definition", "Create a new entity template (e.g. target cube).", "sendWsMessage(\"api:entity:createDefinition\", {\n  gameId: \"combat-test-1\",\n  entityDefId: \"target_cube_100hp\",\n  type: \"enemy\",\n  name: \"Target Cube\",\n  baseStats: { hpMax: 100, atk: 0, def: 0, speed: 0 },\n  version: 1\n});");
  uiEntityDefId = addRow(cardEntityDef.card, "entityDefId", "target_cube_100hp");
  uiEntityCreatePanel = document.createElement("div");
  uiEntityDefName = addRow(uiEntityCreatePanel, "name", "Target Cube");
  uiEntityDefType = addRow(uiEntityCreatePanel, "type", "enemy");
  uiEntityDefHpMax = addRow(uiEntityCreatePanel, "hpMax", "100");
  cardEntityDef.card.insertBefore(uiEntityCreatePanel, cardEntityDef.resultWrap);
  cardEntityDef.card.insertBefore(mkBtn("Create", function () { onClickCreateEntityDef(cardEntityDef); }), cardEntityDef.resultWrap);
  grid.appendChild(cardEntityDef.card);

  var cardSpawn = mkApiCard("Spawn entity", "Spawn an entity instance in a zone (e.g. enemy/target).", "sendWsMessage(\"api:entity:spawn\", {\n  gameId: \"combat-test-1\",\n  entityDefId: \"target_cube_100hp\",\n  zoneId: \"combat_zone_1\",\n  ownerType: \"player\",\n  ownerId: \"<userId>\",\n  position: { x: 0, y: 0, z: 0 }\n});");
  uiSpawnEntityDefId = addRow(cardSpawn.card, "entityDefId", "target_cube_100hp");
  uiSpawnZoneId = addRow(cardSpawn.card, "zoneId", "combat_zone_1");
  uiSpawnOwnerType = addRow(cardSpawn.card, "ownerType", "player");
  uiSpawnOwnerId = addRow(cardSpawn.card, "ownerId", (globalThis.sessionUser && globalThis.sessionUser._id) ? globalThis.sessionUser._id : "");
  uiSpawnPosX = addRow(cardSpawn.card, "pos.x", "0");
  uiSpawnPosY = addRow(cardSpawn.card, "pos.y", "0");
  uiSpawnPosZ = addRow(cardSpawn.card, "pos.z", "0");
  cardSpawn.card.insertBefore(mkBtn("Spawn entity", function () { onClickSpawnEntity(cardSpawn); }), cardSpawn.resultWrap);
  grid.appendChild(cardSpawn.card);

  var cardDespawn = mkApiCard("Despawn entity", "Remove an entity instance from the game by entityId.", "sendWsMessage(\"api:entity:despawn\", { gameId: \"combat-test-1\", entityId: \"<entityId>\" });");
  uiDespawnEntityId = addRow(cardDespawn.card, "entityId", "");
  cardDespawn.card.insertBefore(mkBtn("Despawn", function () { onClickDespawn(cardDespawn); }), cardDespawn.resultWrap);
  grid.appendChild(cardDespawn.card);

  var cardListEntities = mkApiCard("List entities in zone", "Fetch all entity instances in a zone.", "sendWsMessage(\"api:entity:getByZone\", { gameId: \"combat-test-1\", zoneId: \"combat_zone_1\" });");
  uiListEntitiesZoneId = addRow(cardListEntities.card, "zoneId", "combat_zone_1");
  cardListEntities.card.insertBefore(mkBtn("List", function () { onClickListEntitiesInZone(cardListEntities); }), cardListEntities.resultWrap);
  grid.appendChild(cardListEntities.card);

  var cardFire = mkApiCard("Fire (health reduce)", "Apply damage from a weapon to a target entity. Requires weaponId and entityId.", "sendWsMessage(\"api:combat:fire\", {\n  gameId: \"combat-test-1\",\n  weaponId: \"<weaponId>\",\n  hitType: \"hitscan\",\n  targetId: \"<entityId>\",\n  targetType: \"entity\",\n  attackerPosition: { x: 0, y: 0, z: 0 },\n  hitPosition: { x: 0, y: 0, z: 0 }\n});");
  uiFireWeaponId = addRow(cardFire.card, "weaponId (to fire)", "");
  uiFireEntityId = addRow(cardFire.card, "entityId (target)", "");
  cardFire.card.insertBefore(mkBtn("Fire", function () { onClickHealthReduce(cardFire); }), cardFire.resultWrap);
  grid.appendChild(cardFire.card);
  })();

  buildEntitiesPanel();
  buildGameProgressPanel();
  buildGameWorldStatePanel();
  buildMatchDataPanel();
  buildInventoryPanel();
  buildTradingPanel();

  document.body.appendChild(uiRoot);

  uiToggleBtn = document.createElement("button");
  uiToggleBtn.textContent = "API";
  uiToggleBtn.title = "Show API calls samples panel";
  Object.assign(uiToggleBtn.style, {
    position: "fixed",
    right: "16px",
    top: "10%",
    zIndex: "99998",
    padding: "10px 16px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.25)",
    background: "rgba(18, 16, 14, 0.9)",
    color: "#F7F0E7",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "system-ui, sans-serif",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
  });
  uiToggleBtn.style.display = "none";
  uiToggleBtn.onclick = function (e) { e.stopPropagation(); showPanel(); };
  document.body.appendChild(uiToggleBtn);

  renderMeta();
  return true;
}

function buildEntitiesPanel() {
  var grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "1fr 1fr 1fr";
  grid.style.gap = "12px";
  var g = getGameId();
  var cardListDefs = mkApiCard("List entity definitions", "List all entity templates.", "sendWsMessage(\"api:entity:listDefinitions\", { gameId: \"" + g + "\" });");
  cardListDefs.card.insertBefore(mkBtn("List", function () { callApi("api:entity:listDefinitions", {}, "LIST ENTITY DEFS", {}, cardListDefs.responseEl, cardListDefs.detailedEl); }), cardListDefs.resultWrap);
  grid.appendChild(cardListDefs.card);
  var cardGetDef = mkApiCard("Get entity definition", "Get one entity template by entityDefId.", "sendWsMessage(\"api:entity:getDefinition\", { gameId: \"" + g + "\", entityDefId: \"target_cube_100hp\" });");
  var getDefInp = addRow(cardGetDef.card, "entityDefId", "target_cube_100hp");
  cardGetDef.card.insertBefore(mkBtn("Get", function () { callApi("api:entity:getDefinition", { entityDefId: val(getDefInp, "target_cube_100hp") }, "GET ENTITY DEF", {}, cardGetDef.responseEl, cardGetDef.detailedEl); }), cardGetDef.resultWrap);
  grid.appendChild(cardGetDef.card);
  var cardCreateDef = mkApiCard("Create entity definition", "Create a new entity template.", "sendWsMessage(\"api:entity:createDefinition\", { gameId: \"" + g + "\", entityDefId: \"target_001\", type: \"enemy\", name: \"Target\", baseStats: { hpMax: 100 }, version: 1 });");
  var cDefId = addRow(cardCreateDef.card, "entityDefId", "target_001");
  var cDefName = addRow(cardCreateDef.card, "name", "Target");
  var cDefType = addRow(cardCreateDef.card, "type", "enemy");
  var cDefHp = addRow(cardCreateDef.card, "hpMax", "100");
  cardCreateDef.card.insertBefore(mkBtn("Create", function () { callApi("api:entity:createDefinition", { entityDefId: val(cDefId, "target_001"), type: val(cDefType, "enemy"), name: val(cDefName, "Target"), baseStats: { hpMax: num(cDefHp, 100), atk: 0, def: 0, speed: 0 }, version: 1 }, "CREATE ENTITY DEF", {}, cardCreateDef.responseEl, cardCreateDef.detailedEl); }), cardCreateDef.resultWrap);
  grid.appendChild(cardCreateDef.card);
  var cardSpawn = mkApiCard("Spawn entity", "Spawn an entity instance in a zone.", "sendWsMessage(\"api:entity:spawn\", { gameId: \"" + g + "\", entityDefId: \"target_cube_100hp\", zoneId: \"zone_1\", ownerType: \"player\", ownerId: \"<userId>\", position: { x: 0, y: 0, z: 0 } });");
  var spDefId = addRow(cardSpawn.card, "entityDefId", "target_cube_100hp");
  var spZone = addRow(cardSpawn.card, "zoneId", "zone_1");
  var spOwnerId = addRow(cardSpawn.card, "ownerId", getUserId());
  cardSpawn.card.insertBefore(mkBtn("Spawn", function () { callApi("api:entity:spawn", { entityDefId: val(spDefId, "target_cube_100hp"), zoneId: val(spZone, "zone_1"), ownerType: "player", ownerId: val(spOwnerId, getUserId()), position: { x: 0, y: 0, z: 0 } }, "SPAWN ENTITY", { storeEntityId: true }, cardSpawn.responseEl, cardSpawn.detailedEl); }), cardSpawn.resultWrap);
  grid.appendChild(cardSpawn.card);
  var cardByZone = mkApiCard("List entities in zone", "Get all entities in a zone.", "sendWsMessage(\"api:entity:getByZone\", { gameId: \"" + g + "\", zoneId: \"zone_1\" });");
  var byZoneInp = addRow(cardByZone.card, "zoneId", "zone_1");
  cardByZone.card.insertBefore(mkBtn("List", function () { callApi("api:entity:getByZone", { zoneId: val(byZoneInp, "zone_1") }, "LIST ENTITIES", { entityList: true }, cardByZone.responseEl, cardByZone.detailedEl); }), cardByZone.resultWrap);
  grid.appendChild(cardByZone.card);
  var cardDespawn = mkApiCard("Despawn entity", "Remove an entity by entityId.", "sendWsMessage(\"api:entity:despawn\", { gameId: \"" + g + "\", entityId: \"<entityId>\" });");
  var despawnId = addRow(cardDespawn.card, "entityId", lastSpawnedEntityIds[0] || "");
  cardDespawn.card.insertBefore(mkBtn("Despawn", function () { var id = val(despawnId, null) || lastSpawnedEntityIds[0]; if (!id) { setPanelText(cardDespawn.responseEl, "ERROR", { message: "Set entityId or spawn first." }); cardDespawn.responseEl.style.color = "#FF6B6B"; return; } callApi("api:entity:despawn", { entityId: id }, "DESPAWN", {}, cardDespawn.responseEl, cardDespawn.detailedEl); }), cardDespawn.resultWrap);
  grid.appendChild(cardDespawn.card);
  modulePanels.entities.appendChild(grid);
}

function buildGameProgressPanel() {
  var grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "1fr 1fr 1fr";
  grid.style.gap = "12px";
  var g = getGameId();
  var uid = getUserId();
  var cardGet = mkApiCard("Get progress", "Get player game progress.", "sendWsMessage(\"api:gameProgress:get\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var getUid = addRow(cardGet.card, "userId", uid);
  cardGet.card.insertBefore(mkBtn("Get", function () { callApi("api:gameProgress:get", { userId: val(getUid, uid) }, "GET PROGRESS", {}, cardGet.responseEl, cardGet.detailedEl); }), cardGet.resultWrap);
  grid.appendChild(cardGet.card);
  var cardUpdate = mkApiCard("Update progress", "Update progress (level, xp, metadata).", "sendWsMessage(\"api:gameProgress:update\", { gameId: \"" + g + "\", userId: \"" + uid + "\", level: 5, xp: 1000 });");
  var upUid = addRow(cardUpdate.card, "userId", uid);
  var upLevel = addRow(cardUpdate.card, "level", "5");
  var upXp = addRow(cardUpdate.card, "xp", "1000");
  cardUpdate.card.insertBefore(mkBtn("Update", function () { callApi("api:gameProgress:update", { userId: val(upUid, uid), level: num(upLevel, 5), xp: num(upXp, 1000) }, "UPDATE PROGRESS", {}, cardUpdate.responseEl, cardUpdate.detailedEl); }), cardUpdate.resultWrap);
  grid.appendChild(cardUpdate.card);
  var cardAddXp = mkApiCard("Add XP", "Add experience points.", "sendWsMessage(\"api:gameProgress:addXp\", { gameId: \"" + g + "\", userId: \"" + uid + "\", amount: 50 });");
  var xpUid = addRow(cardAddXp.card, "userId", uid);
  var xpAmt = addRow(cardAddXp.card, "amount", "50");
  cardAddXp.card.insertBefore(mkBtn("Add XP", function () { callApi("api:gameProgress:addXp", { userId: val(xpUid, uid), amount: num(xpAmt, 50) }, "ADD XP", {}, cardAddXp.responseEl, cardAddXp.detailedEl); }), cardAddXp.resultWrap);
  grid.appendChild(cardAddXp.card);
  var cardSetLevel = mkApiCard("Set level", "Set player level.", "sendWsMessage(\"api:gameProgress:setLevel\", { gameId: \"" + g + "\", userId: \"" + uid + "\", level: 10 });");
  var lvlUid = addRow(cardSetLevel.card, "userId", uid);
  var lvlVal = addRow(cardSetLevel.card, "level", "10");
  cardSetLevel.card.insertBefore(mkBtn("Set level", function () { callApi("api:gameProgress:setLevel", { userId: val(lvlUid, uid), level: num(lvlVal, 10) }, "SET LEVEL", {}, cardSetLevel.responseEl, cardSetLevel.detailedEl); }), cardSetLevel.resultWrap);
  grid.appendChild(cardSetLevel.card);
  var cardLeaderboard = mkApiCard("Get leaderboard", "Get leaderboard by ranking.", "sendWsMessage(\"api:gameProgress:getLeaderboard\", { gameId: \"" + g + "\", limit: 10 });");
  var lbLimit = addRow(cardLeaderboard.card, "limit", "10");
  cardLeaderboard.card.insertBefore(mkBtn("Get", function () { callApi("api:gameProgress:getLeaderboard", { limit: num(lbLimit, 10) }, "LEADERBOARD", {}, cardLeaderboard.responseEl, cardLeaderboard.detailedEl); }), cardLeaderboard.resultWrap);
  grid.appendChild(cardLeaderboard.card);
  modulePanels.gameProgress.appendChild(grid);
}

function buildGameWorldStatePanel() {
  var grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "1fr 1fr 1fr";
  grid.style.gap = "12px";
  var g = getGameId();
  var uid = getUserId();
  var cardSave = mkApiCard("Save world state", "Save per-user world state (e.g. builds).", "sendWsMessage(\"api:gameWorldState:save\", { gameId: \"" + g + "\", userId: \"" + uid + "\", data: {} });");
  var saveUid = addRow(cardSave.card, "userId", uid);
  var saveData = addRow(cardSave.card, "data (JSON)", "{}");
  cardSave.card.insertBefore(mkBtn("Save", function () { var d = {}; try { d = JSON.parse(val(saveData, "{}") || "{}"); } catch (e) {} callApi("api:gameWorldState:save", { userId: val(saveUid, uid), data: d }, "SAVE WORLD STATE", {}, cardSave.responseEl, cardSave.detailedEl); }), cardSave.resultWrap);
  grid.appendChild(cardSave.card);
  var cardGet = mkApiCard("Get world state", "Get saved world state for user.", "sendWsMessage(\"api:gameWorldState:get\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var getUid = addRow(cardGet.card, "userId", uid);
  cardGet.card.insertBefore(mkBtn("Get", function () { callApi("api:gameWorldState:get", { userId: val(getUid, uid) }, "GET WORLD STATE", {}, cardGet.responseEl, cardGet.detailedEl); }), cardGet.resultWrap);
  grid.appendChild(cardGet.card);
  var cardList = mkApiCard("List world states", "List world state keys for user.", "sendWsMessage(\"api:gameWorldState:list\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var listUid = addRow(cardList.card, "userId", uid);
  cardList.card.insertBefore(mkBtn("List", function () { callApi("api:gameWorldState:list", { userId: val(listUid, uid) }, "LIST WORLD STATE", {}, cardList.responseEl, cardList.detailedEl); }), cardList.resultWrap);
  grid.appendChild(cardList.card);
  var cardDelete = mkApiCard("Delete world state", "Delete saved world state.", "sendWsMessage(\"api:gameWorldState:delete\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var delUid = addRow(cardDelete.card, "userId", uid);
  cardDelete.card.insertBefore(mkBtn("Delete", function () { callApi("api:gameWorldState:delete", { userId: val(delUid, uid) }, "DELETE WORLD STATE", {}, cardDelete.responseEl, cardDelete.detailedEl); }), cardDelete.resultWrap);
  grid.appendChild(cardDelete.card);
  modulePanels.gameWorldState.appendChild(grid);
}

function buildMatchDataPanel() {
  var grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "1fr 1fr 1fr";
  grid.style.gap = "12px";
  var g = getGameId();
  var uid = getUserId();
  var cardStart = mkApiCard("Start match", "Start a new match.", "sendWsMessage(\"api:matchData:start\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var startUid = addRow(cardStart.card, "userId", uid);
  cardStart.card.insertBefore(mkBtn("Start", function () { callApi("api:matchData:start", { userId: val(startUid, uid) }, "START MATCH", {}, cardStart.responseEl, cardStart.detailedEl); }), cardStart.resultWrap);
  grid.appendChild(cardStart.card);
  var cardGet = mkApiCard("Get match", "Get match data by matchId and userId.", "sendWsMessage(\"api:matchData:get\", { gameId: \"" + g + "\", matchId: \"<matchId>\", userId: \"" + uid + "\" });");
  var getMatchId = addRow(cardGet.card, "matchId", "");
  var getUid = addRow(cardGet.card, "userId", uid);
  cardGet.card.insertBefore(mkBtn("Get", function () { var mid = val(getMatchId, ""); if (!mid) { setPanelText(cardGet.responseEl, "ERROR", { message: "Set matchId." }); cardGet.responseEl.style.color = "#FF6B6B"; return; } callApi("api:matchData:get", { matchId: mid, userId: val(getUid, uid) }, "GET MATCH", {}, cardGet.responseEl, cardGet.detailedEl); }), cardGet.resultWrap);
  grid.appendChild(cardGet.card);
  var cardUpdate = mkApiCard("Update match", "Update match data (payload).", "sendWsMessage(\"api:matchData:update\", { gameId: \"" + g + "\", matchId: \"<matchId>\", userId: \"" + uid + "\", data: {} });");
  var upMatchId = addRow(cardUpdate.card, "matchId", "");
  var upUid = addRow(cardUpdate.card, "userId", uid);
  cardUpdate.card.insertBefore(mkBtn("Update", function () { var mid = val(upMatchId, ""); if (!mid) { setPanelText(cardUpdate.responseEl, "ERROR", { message: "Set matchId." }); cardUpdate.responseEl.style.color = "#FF6B6B"; return; } callApi("api:matchData:update", { matchId: mid, userId: val(upUid, uid), data: {} }, "UPDATE MATCH", {}, cardUpdate.responseEl, cardUpdate.detailedEl); }), cardUpdate.resultWrap);
  grid.appendChild(cardUpdate.card);
  var cardEnd = mkApiCard("End match", "End a match.", "sendWsMessage(\"api:matchData:end\", { gameId: \"" + g + "\", matchId: \"<matchId>\" });");
  var endMatchId = addRow(cardEnd.card, "matchId", "");
  cardEnd.card.insertBefore(mkBtn("End", function () { var mid = val(endMatchId, ""); if (!mid) { setPanelText(cardEnd.responseEl, "ERROR", { message: "Set matchId." }); cardEnd.responseEl.style.color = "#FF6B6B"; return; } callApi("api:matchData:end", { matchId: mid }, "END MATCH", {}, cardEnd.responseEl, cardEnd.detailedEl); }), cardEnd.resultWrap);
  grid.appendChild(cardEnd.card);
  modulePanels.matchData.appendChild(grid);
}

function buildInventoryPanel() {
  var grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "1fr 1fr 1fr";
  grid.style.gap = "12px";
  var g = getGameId();
  var uid = getUserId();
  var cardGet = mkApiCard("Get inventory", "Get player inventory.", "sendWsMessage(\"api:inventoryModule:get\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var getUid = addRow(cardGet.card, "userId", uid);
  cardGet.card.insertBefore(mkBtn("Get", function () { callApi("api:inventoryModule:get", { userId: val(getUid, uid) }, "GET INVENTORY", {}, cardGet.responseEl, cardGet.detailedEl); }), cardGet.resultWrap);
  grid.appendChild(cardGet.card);
  var cardAdd = mkApiCard("Add items", "Add items to inventory.", "sendWsMessage(\"api:inventoryModule:addItems\", { gameId: \"" + g + "\", userId: \"" + uid + "\", items: [{ itemId: \"item_1\", quantity: 1 }] });");
  var addUid = addRow(cardAdd.card, "userId", uid);
  var addItemId = addRow(cardAdd.card, "itemId", "item_1");
  var addQty = addRow(cardAdd.card, "quantity", "1");
  cardAdd.card.insertBefore(mkBtn("Add", function () { callApi("api:inventoryModule:addItems", { userId: val(addUid, uid), items: [{ itemId: val(addItemId, "item_1"), quantity: num(addQty, 1) }] }, "ADD ITEMS", {}, cardAdd.responseEl, cardAdd.detailedEl); }), cardAdd.resultWrap);
  grid.appendChild(cardAdd.card);
  var cardGetHotbar = mkApiCard("Get hotbar", "Get hotbar slots.", "sendWsMessage(\"api:inventoryModule:getHotbar\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var hbUid = addRow(cardGetHotbar.card, "userId", uid);
  cardGetHotbar.card.insertBefore(mkBtn("Get", function () { callApi("api:inventoryModule:getHotbar", { userId: val(hbUid, uid) }, "GET HOTBAR", {}, cardGetHotbar.responseEl, cardGetHotbar.detailedEl); }), cardGetHotbar.resultWrap);
  grid.appendChild(cardGetHotbar.card);
  var cardUpdateHotbar = mkApiCard("Update hotbar", "Set hotbar slot assignments.", "sendWsMessage(\"api:inventoryModule:updateHotbar\", { gameId: \"" + g + "\", userId: \"" + uid + "\", slots: [] });");
  var uhUid = addRow(cardUpdateHotbar.card, "userId", uid);
  cardUpdateHotbar.card.insertBefore(mkBtn("Update", function () { callApi("api:inventoryModule:updateHotbar", { userId: val(uhUid, uid), slots: [] }, "UPDATE HOTBAR", {}, cardUpdateHotbar.responseEl, cardUpdateHotbar.detailedEl); }), cardUpdateHotbar.resultWrap);
  grid.appendChild(cardUpdateHotbar.card);
  modulePanels.inventory.appendChild(grid);
}

function buildTradingPanel() {
  var grid = document.createElement("div");
  grid.style.display = "grid";
  grid.style.gridTemplateColumns = "1fr 1fr 1fr";
  grid.style.gap = "12px";
  var g = getGameId();
  var uid = getUserId();
  var cardSend = mkApiCard("Send offer", "Send a trade offer.", "sendWsMessage(\"api:trading:send\", { gameId: \"" + g + "\", fromUserId: \"" + uid + "\", toUserId: \"<targetUserId>\", payload: {} });");
  var sendTo = addRow(cardSend.card, "toUserId", "");
  cardSend.card.insertBefore(mkBtn("Send", function () { var to = val(sendTo, ""); if (!to) { setPanelText(cardSend.responseEl, "ERROR", { message: "Set toUserId." }); cardSend.responseEl.style.color = "#FF6B6B"; return; } callApi("api:trading:send", { fromUserId: uid, toUserId: to, payload: {} }, "SEND OFFER", {}, cardSend.responseEl, cardSend.detailedEl); }), cardSend.resultWrap);
  grid.appendChild(cardSend.card);
  var cardPending = mkApiCard("Get pending", "Get pending offers for user.", "sendWsMessage(\"api:trading:getPending\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var pendUid = addRow(cardPending.card, "userId", uid);
  cardPending.card.insertBefore(mkBtn("Get", function () { callApi("api:trading:getPending", { userId: val(pendUid, uid) }, "GET PENDING", {}, cardPending.responseEl, cardPending.detailedEl); }), cardPending.resultWrap);
  grid.appendChild(cardPending.card);
  var cardHistory = mkApiCard("Get history", "Get trade history.", "sendWsMessage(\"api:trading:getHistory\", { gameId: \"" + g + "\", userId: \"" + uid + "\" });");
  var histUid = addRow(cardHistory.card, "userId", uid);
  cardHistory.card.insertBefore(mkBtn("Get", function () { callApi("api:trading:getHistory", { userId: val(histUid, uid) }, "GET HISTORY", {}, cardHistory.responseEl, cardHistory.detailedEl); }), cardHistory.resultWrap);
  grid.appendChild(cardHistory.card);
  var cardAccept = mkApiCard("Accept offer", "Accept a trade offer by offerId.", "sendWsMessage(\"api:trading:accept\", { gameId: \"" + g + "\", offerId: \"<offerId>\", userId: \"" + uid + "\" });");
  var acceptOfferId = addRow(cardAccept.card, "offerId", "");
  cardAccept.card.insertBefore(mkBtn("Accept", function () { var oid = val(acceptOfferId, ""); if (!oid) { setPanelText(cardAccept.responseEl, "ERROR", { message: "Set offerId." }); cardAccept.responseEl.style.color = "#FF6B6B"; return; } callApi("api:trading:accept", { offerId: oid, userId: uid }, "ACCEPT", {}, cardAccept.responseEl, cardAccept.detailedEl); }), cardAccept.resultWrap);
  grid.appendChild(cardAccept.card);
  var cardDecline = mkApiCard("Decline offer", "Decline a trade offer.", "sendWsMessage(\"api:trading:decline\", { gameId: \"" + g + "\", offerId: \"<offerId>\", userId: \"" + uid + "\" });");
  var declineOfferId = addRow(cardDecline.card, "offerId", "");
  cardDecline.card.insertBefore(mkBtn("Decline", function () { var oid = val(declineOfferId, ""); if (!oid) { setPanelText(cardDecline.responseEl, "ERROR", { message: "Set offerId." }); cardDecline.responseEl.style.color = "#FF6B6B"; return; } callApi("api:trading:decline", { offerId: oid, userId: uid }, "DECLINE", {}, cardDecline.responseEl, cardDecline.detailedEl); }), cardDecline.resultWrap);
  grid.appendChild(cardDecline.card);
  modulePanels.trading.appendChild(grid);
}

function teardownUI() {
  try {
    if (uiRoot && uiRoot.parentNode) uiRoot.parentNode.removeChild(uiRoot);
  } catch (e) {}
  try {
    if (uiToggleBtn && uiToggleBtn.parentNode) uiToggleBtn.parentNode.removeChild(uiToggleBtn);
  } catch (e) {}
  uiRoot = null;
  uiToggleBtn = null;
  uiRequest = null;
  uiResponse = null;
  uiMeta = null;
  uiGameId = null;
  uiModuleSelect = null;
  modulePanels = {};
  uiWeaponDefId = null;
  uiWeaponName = null;
  uiWeaponType = null;
  uiBaseDamage = null;
  uiDamageType = null;
  uiAmmoType = null;
  uiMagazineSize = null;
  uiMaxAmmo = null;
  uiReloadTimeMs = null;
  uiWeaponCreatePanel = null;
  uiWeaponPickupDefId = null;
  uiListEntitiesZoneId = null;
  uiEntityDefId = null;
  uiEntityDefName = null;
  uiEntityDefType = null;
  uiEntityDefHpMax = null;
  uiEntityCreatePanel = null;
  uiSpawnEntityDefId = null;
  uiSpawnZoneId = null;
  uiSpawnOwnerType = null;
  uiSpawnOwnerId = null;
  uiSpawnPosX = null;
  uiSpawnPosY = null;
  uiSpawnPosZ = null;
  uiDespawnEntityId = null;
  uiFireWeaponId = null;
  uiFireEntityId = null;
}
