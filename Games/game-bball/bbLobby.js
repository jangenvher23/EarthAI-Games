/* Lobby UI for BBall: teams, room code, start game, leave. No bots. */

const EVENTS = {
  START_GAME: "bball:startGame",
  LEAVE: "bball:leave",
  OPEN_LOBBY: "bball:openLobby",
  LEAVE_LOBBY: "bball:leaveLobby",
  START_MATCH: "bball:startMatch"
};

const BBALL_LOBBY_KEY = "BBallLobby";
const BBALL_IN_GAME_KEY = "BBallInGame";
const BBALL_TEAM_KEY = "BBallTeam";

let blueCountEl, redCountEl, playersEl, startGameBtn;
let joinBlueBtn, joinRedBtn;
let blueOtherPlayersContainer, redOtherPlayersContainer;
let roomCodeTextEl = null;
let blueCount = 0;
let redCount = 0;
let maxPerTeam = 3;
let playerDisplayName = "Player";
let playerTeam = "blue";
let openLobbyToken = null;
let lobbySelf = null;
let roomId = "";
let mpPlayerDataToken = null;
let mpPlayerAddedToken = null;
let mpPlayerRemovedToken = null;
let lastLobbyRev = 0;
let lobbyIdentityPublished = false;
let lastLobbyUuidErrorAt = 0;

function canSetPlayerData(ms) {
  if (!ms || typeof ms.setPlayerData !== "function") return false;
  let ok = !!(ms.player && ms.player.sessionId);
  if (!ok) {
    let now = Date.now();
    if (now - lastLobbyUuidErrorAt > 2000) {
      lastLobbyUuidErrorAt = now;
      console.error("[BBALL][UUID] lobby cannot set player data: missing session/player", {
        hasMs: !!ms,
        hasPlayer: !!(ms && ms.player),
        sessionId: ms && ms.player && ms.player.sessionId,
        uuid: ms && ms.player && ms.player.uuid
      });
    }
  }
  return ok;
}

function publishLocalLobbyIdentity(game) {
  let ms = game && game.multiplayerState;
  if (!canSetPlayerData(ms)) return false;
  ms.setPlayerData("bb_name", playerDisplayName);
  ms.setPlayerData(BBALL_TEAM_KEY, playerTeam);
  ms.setPlayerData("bb_team", playerTeam === "red" ? "0" : "1");
  lobbyIdentityPublished = true;
  return true;
}

function getPlayersMapIncludingSelf(game) {
  let ms = game && game.multiplayerState;
  if (!ms || typeof ms.getPlayers !== "function") return null;
  let players = ms.getPlayers();
  if (!players) return null;
  let out = new Map();
  try {
    players.forEach(function(p, sessionId) { out.set(sessionId, p); });
  } catch (e) {
    return players;
  }
  try {
    if (ms.player && ms.player.sessionId && !out.has(ms.player.sessionId)) out.set(ms.player.sessionId, ms.player);
  } catch (e2) {}
  return out;
}

function getMySessionIdSafe(game) {
  let ms = game && game.multiplayerState;
  if (!ms) return null;
  try {
    if (ms.player && ms.player.sessionId) return String(ms.player.sessionId);
  } catch (e) {}
  return null;
}

function getDerivedTeamsMap(game) {
  let players = getPlayersMapIncludingSelf(game);
  if (!players) return {};
  let out = {};
  let i = 0;
  players.forEach(function(p, key) {
    let sessionId = (p && p.sessionId) ? String(p.sessionId) : String(key);
    let t = null;
    try { t = p && p.data && p.data.get ? p.data.get(BBALL_TEAM_KEY) : null; } catch (e) {}
    out[sessionId] = (t === "red" || t === "blue") ? t : (i++ % 2 === 0 ? "blue" : "red");
  });
  return out;
}

function parseLobbyStateSafe(json) {
  if (!json || typeof json !== "string") return null;
  try {
    let o = JSON.parse(json);
    if (!o || typeof o !== "object") return null;
    o.playerTeams = o.playerTeams && typeof o.playerTeams === "object" ? o.playerTeams : {};
    o.rev = typeof o.rev === "number" ? o.rev : 0;
    o.inGame = o.inGame === true;
    return o;
  } catch (e) {
    return null;
  }
}

function nextLobbyRev() {
  return Date.now() + Math.random();
}

function broadcastLobbyState(game, state) {
  let ms = game && game.multiplayerState;
  if (!state || !canSetPlayerData(ms)) return;
  state.rev = nextLobbyRev();
  lastLobbyRev = state.rev;
  ms.setPlayerData(BBALL_LOBBY_KEY, JSON.stringify(state));
}

function computeCounts() {
  let teams = lobbySelf && lobbySelf.gameManager ? getDerivedTeamsMap(lobbySelf.gameManager) : null;
  blueCount = 0;
  redCount = 0;
  if (!teams) return;
  Object.keys(teams).forEach(function(sid) {
    if (teams[sid] === "red") redCount++;
    else blueCount++;
  });
}

function refreshOtherPlayersRows() {
  if (!blueOtherPlayersContainer || !redOtherPlayersContainer || !lobbySelf || !lobbySelf.gameManager) return;
  let game = lobbySelf.gameManager;
  let players = getPlayersMapIncludingSelf(game);
  if (!players) return;
  let mySessionId = getMySessionIdSafe(game);
  let playerTeamsMap = getDerivedTeamsMap(game);

  while (blueOtherPlayersContainer.children && blueOtherPlayersContainer.children.length > 0) {
    let c = blueOtherPlayersContainer.children[0];
    if (c.dispose) c.dispose();
    blueOtherPlayersContainer.remove(c);
  }
  while (redOtherPlayersContainer.children && redOtherPlayersContainer.children.length > 0) {
    let c = redOtherPlayersContainer.children[0];
    if (c.dispose) c.dispose();
    redOtherPlayersContainer.remove(c);
  }

  players.forEach(function(p, key) {
    let sessionId = (p && p.sessionId) ? String(p.sessionId) : String(key);
    let name = (p.data && p.data.get) ? (p.data.get("bb_name") || p.data.get("PlayerName") || "Player") : "Player";
    let team = playerTeamsMap[sessionId] || "blue";
    let container = team === "blue" ? blueOtherPlayersContainer : redOtherPlayersContainer;
    let row = new UIKit.Container({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 10,
      paddingX: 14,
      backgroundColor: team === "blue" ? 0x1a2a40 : 0x2a1a1a,
      borderRadius: 10,
      gap: 10
    });
    let left = new UIKit.Container({ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 });
    left.add(new UIKit.Text({ text: name, fontSize: 13, color: "white", flexShrink: 1 }));
    if (sessionId === mySessionId) {
      let youTag = new UIKit.Container({
        padding: 4, paddingX: 8, borderRadius: 12,
        backgroundColor: 0x03A9F4, backgroundOpacity: 0.9
      });
      youTag.add(new UIKit.Text({ text: "YOU", fontSize: 11, fontWeight: "bold", color: "white" }));
      left.add(youTag);
    }
    row.add(left);
    container.add(row);
  });
}

function updateJoinButtons() {
  let blueFull = blueCount >= maxPerTeam;
  let redFull = redCount >= maxPerTeam;
  if (joinBlueBtn && joinBlueBtn.children && joinBlueBtn.children[0]) {
    let disabled = blueFull && playerTeam !== "blue";
    joinBlueBtn.children[0].setProperties({ text: disabled ? "TEAM FULL" : "JOIN BLUE" });
    joinBlueBtn.setProperties({
      backgroundColor: disabled ? 0x2a2a3a : (playerTeam === "blue" ? 0x1565c0 : 0x1a3a5a),
      backgroundOpacity: 0.95,
      cursor: disabled ? "default" : "pointer"
    });
  }
  if (joinRedBtn && joinRedBtn.children && joinRedBtn.children[0]) {
    let disabled = redFull && playerTeam !== "red";
    joinRedBtn.children[0].setProperties({ text: disabled ? "TEAM FULL" : "JOIN RED" });
    joinRedBtn.setProperties({
      backgroundColor: disabled ? 0x2a2a3a : (playerTeam === "red" ? 0xc62828 : 0x4a1a1a),
      backgroundOpacity: 0.95,
      cursor: disabled ? "default" : "pointer"
    });
  }
}

function updateLobbyDisplay() {
  computeCounts();
  if (blueCountEl) blueCountEl.setProperties({ text: "BLUE TEAM (" + blueCount + "/" + maxPerTeam + ")" });
  if (redCountEl) redCountEl.setProperties({ text: "RED TEAM (" + redCount + "/" + maxPerTeam + ")" });
  if (playersEl) playersEl.setProperties({ text: "BBALL  " + (blueCount + redCount) + "/6 PLAYERS" });
  let startReady = blueCount > 0 && redCount > 0;
  if (startGameBtn && startGameBtn.children && startGameBtn.children[0]) {
    startGameBtn.setProperties({
      cursor: startReady ? "pointer" : "default",
      backgroundColor: startReady ? 0x7c4dff : 0x3a3a4a,
      backgroundOpacity: startReady ? 1 : 0.7,
      pointerEvents: startReady ? "auto" : "none"
    });
  }
  updateJoinButtons();
  refreshOtherPlayersRows();
}

function requestTeamChange(team) {
  let game = lobbySelf && lobbySelf.gameManager;
  let ms = game && game.multiplayerState;
  if (!team || (team !== "blue" && team !== "red")) return;
  if (canSetPlayerData(ms)) {
    playerTeam = team;
    ms.setPlayerData(BBALL_TEAM_KEY, team);
    ms.setPlayerData("bb_team", team === "red" ? "0" : "1");
    updateLobbyDisplay();
  }
}

function onStartGame() {
  computeCounts();
  if (blueCount === 0 || redCount === 0) return;
  let game = lobbySelf && lobbySelf.gameManager;
  let ms = game && game.multiplayerState;
  if (!canSetPlayerData(ms)) return;
  let state = {
    rev: nextLobbyRev(),
    inGame: true,
    playerTeams: getDerivedTeamsMap(game)
  };
  ms.setPlayerData(BBALL_IN_GAME_KEY, "1");
  broadcastLobbyState(game, state);
  if (typeof EventBus !== "undefined" && EventBus.instance) EventBus.instance.send(EVENTS.START_MATCH, {});
  if (lobbySelf && lobbySelf.root) {
    lobbySelf.root.visible = false;
    lobbySelf.root.setProperties({ pointerEvents: "none" });
    try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
  }
}

this.init = function init(game) {
  this.gameManager = game;
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
  this.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: "column",
    alignItems: "stretch",
    justifyContent: "center",
    padding: 24,
    backgroundColor: 0x0f0f23,
    backgroundOpacity: 1
  });
  game.uiCamera.add(this.root);
  UIKitPointerEvents.registerRoot(this.root);
  this.root.visible = false;
  this.root.setProperties({ pointerEvents: "none" });
  try { UIKitPointerEvents.unregisterRoot(this.root); } catch (e) {}
};

this.onStart = function onStart() {
  if (!this.root || typeof UIKit === "undefined") return;
  lobbySelf = this;
  let self = this;
  let game = this.gameManager;
  let ms = game && game.multiplayerState;

  if (typeof EventBus !== "undefined" && EventBus.instance) {
    openLobbyToken = EventBus.instance.subscribe(EVENTS.OPEN_LOBBY, function(msg, data) {
      if (data && data.name != null) playerDisplayName = (String(data.name).trim() || "Player");
      lobbyIdentityPublished = false;
      publishLocalLobbyIdentity(game);
      if (ms && typeof ms.getInviteCode === "function") {
        let code = ms.getInviteCode();
        roomId = (code && String(code).trim()) || "";
        if (roomCodeTextEl) roomCodeTextEl.setProperties({ text: roomId || "—" });
      }
      updateLobbyDisplay();
      try { UIKitPointerEvents.registerRoot(self.root); } catch (e) {}
      self.root.visible = true;
      self.root.setProperties({ pointerEvents: "auto" });
      let initial = { rev: nextLobbyRev(), inGame: false, playerTeams: getDerivedTeamsMap(game) };
      broadcastLobbyState(game, initial);
    });
  }

  if (ms && typeof ms.addOnPlayerDataChangedListener === "function") {
    mpPlayerDataToken = ms.addOnPlayerDataChangedListener(function(player, key) {
      if (key === BBALL_TEAM_KEY || key === "bb_name") {
        updateLobbyDisplay();
        return;
      }
      if (key === BBALL_LOBBY_KEY) {
        let raw = player && player.data && player.data.get ? player.data.get(key) : null;
        let state = parseLobbyStateSafe(raw);
        if (!state || state.rev < lastLobbyRev) return;
        lastLobbyRev = state.rev;
        if (state.inGame) {
          if (typeof EventBus !== "undefined" && EventBus.instance) EventBus.instance.send(EVENTS.START_MATCH, {});
          if (lobbySelf && lobbySelf.root) {
            lobbySelf.root.visible = false;
            lobbySelf.root.setProperties({ pointerEvents: "none" });
            try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
          }
        } else {
          updateLobbyDisplay();
        }
      }
    });
    mpPlayerAddedToken = ms.addOnPlayerAddedListener(function() { updateLobbyDisplay(); });
    mpPlayerRemovedToken = ms.addOnPlayerRemovedListener(function() { updateLobbyDisplay(); });
  }

  let wrapper = new UIKit.Container({ flexDirection: "row", justifyContent: "center", alignItems: "stretch", width: "100%", flex: 1 });
  let inner = new UIKit.Container({
    flexDirection: "column", alignItems: "stretch", width: 900, paddingTop: 28, paddingBottom: 28,
    paddingLeft: 20, paddingRight: 20, backgroundColor: 0x16162e, backgroundOpacity: 0.95,
    borderRadius: 20, borderWidth: 1, borderColor: 0x2a2a4a, gap: 24
  });
  wrapper.add(inner);

  let header = new UIKit.Container({
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    width: "100%", paddingBottom: 8
  });
  header.add(new UIKit.Text({ text: "Game Lobby", fontSize: 22, fontWeight: "bold", color: "white" }));
  let roomCapsule = new UIKit.Container({
    flexDirection: "row", alignItems: "center", gap: 10, padding: 8, paddingX: 14,
    backgroundColor: 0x1e1e3a, borderRadius: 20, borderWidth: 1, borderColor: 0x3a3a5a
  });
  roomCodeTextEl = new UIKit.Text({ text: roomId || "—", fontSize: 12, color: 0xAAAAAA });
  roomCapsule.add(roomCodeTextEl);
  let copyBtn = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 6,
    paddingX: 10,
    backgroundColor: 0x2a2a4a,
    borderRadius: 8,
    cursor: "pointer",
    onClick: function() {
      if (!roomId) return;
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(roomId);
      }
    }
  });
  copyBtn.add(new UIKit.Text({ text: "COPY INVITE CODE", fontSize: 11, fontWeight: "bold", color: "white" }));
  roomCapsule.add(copyBtn);
  header.add(roomCapsule);
  inner.add(header);

  let teamsRow = new UIKit.Container({ flexDirection: "row", alignItems: "stretch", gap: 20, width: "100%", flex: 1, minHeight: 380 });
  let bluePanel = new UIKit.Container({
    flex: 1, flexDirection: "column", alignItems: "stretch", padding: 24, minWidth: 0,
    backgroundColor: 0x0d1a2d, backgroundOpacity: 0.95, borderRadius: 16,
    borderWidth: 1, borderColor: 0x1565c0, gap: 14
  });
  blueCountEl = new UIKit.Text({ text: "BLUE TEAM (0/3)", fontSize: 16, fontWeight: "bold", color: 0x42a5f5 });
  bluePanel.add(blueCountEl);
  blueOtherPlayersContainer = new UIKit.Container({ flexDirection: "column", gap: 6 });
  bluePanel.add(blueOtherPlayersContainer);
  joinBlueBtn = new UIKit.Container({
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14,
    backgroundColor: 0x1565c0, backgroundOpacity: 0.95, borderRadius: 12, cursor: "pointer",
    onClick: function() { requestTeamChange("blue"); }
  });
  joinBlueBtn.add(new UIKit.Text({ text: "JOIN BLUE", fontSize: 14, fontWeight: "bold", color: "white" }));
  bluePanel.add(joinBlueBtn);
  teamsRow.add(bluePanel);

  let redPanel = new UIKit.Container({
    flex: 1, flexDirection: "column", alignItems: "stretch", padding: 24, minWidth: 0,
    backgroundColor: 0x1d0d0d, backgroundOpacity: 0.95, borderRadius: 16,
    borderWidth: 1, borderColor: 0xc62828, gap: 14
  });
  redCountEl = new UIKit.Text({ text: "RED TEAM (0/3)", fontSize: 16, fontWeight: "bold", color: 0xf44336 });
  redPanel.add(redCountEl);
  redOtherPlayersContainer = new UIKit.Container({ flexDirection: "column", gap: 6 });
  redPanel.add(redOtherPlayersContainer);
  joinRedBtn = new UIKit.Container({
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14,
    backgroundColor: 0xc62828, backgroundOpacity: 0.95, borderRadius: 12, cursor: "pointer",
    onClick: function() { requestTeamChange("red"); }
  });
  joinRedBtn.add(new UIKit.Text({ text: "JOIN RED", fontSize: 14, fontWeight: "bold", color: "white" }));
  redPanel.add(joinRedBtn);
  teamsRow.add(redPanel);
  inner.add(teamsRow);

  let settingsRow = new UIKit.Container({
    flexDirection: "column", gap: 12, padding: 20,
    backgroundColor: 0x1a1a2e, borderRadius: 12, borderWidth: 1, borderColor: 0x2a2a4a
  });
  playersEl = new UIKit.Text({ text: "BBALL  0/6 PLAYERS", fontSize: 13, color: 0xAAAAAA });
  settingsRow.add(playersEl);
  inner.add(settingsRow);

  let bottomRow = new UIKit.Container({ flexDirection: "row", justifyContent: "space-between", width: "100%", alignItems: "center", paddingTop: 8 });
  let leaveBtn = new UIKit.Container({
    padding: 16, paddingX: 28, backgroundColor: 0x2a2a3a, borderRadius: 12, borderWidth: 1, borderColor: 0x444455, cursor: "pointer",
    onClick: function() {
      if (ms && ms.disconnect) ms.disconnect();
      if (typeof EventBus !== "undefined" && EventBus.instance) EventBus.instance.send(EVENTS.LEAVE_LOBBY, {});
      if (lobbySelf && lobbySelf.root) {
        lobbySelf.root.visible = false;
        lobbySelf.root.setProperties({ pointerEvents: "none" });
        try { UIKitPointerEvents.unregisterRoot(lobbySelf.root); } catch (e) {}
      }
    }
  });
  leaveBtn.add(new UIKit.Text({ text: "LEAVE", fontSize: 14, color: "white" }));
  startGameBtn = new UIKit.Container({
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    padding: 18, paddingX: 36, backgroundColor: 0x7c4dff, backgroundOpacity: 1, borderRadius: 16, borderWidth: 0,
    cursor: "pointer", onClick: onStartGame
  });
  startGameBtn.add(new UIKit.Text({ text: "START GAME", fontSize: 14, fontWeight: "bold", color: "white" }));
  bottomRow.add(leaveBtn);
  bottomRow.add(startGameBtn);
  inner.add(bottomRow);
  this.root.add(wrapper);
  updateLobbyDisplay();
};

this.update = function update(deltaTime) {
  UIKitPointerEvents.update(deltaTime);
  if (lobbySelf && lobbySelf.root && lobbySelf.root.visible && !lobbyIdentityPublished) {
    publishLocalLobbyIdentity(lobbySelf.gameManager);
  }
};

this.dispose = function dispose() {
  let game = lobbySelf && lobbySelf.gameManager;
  let ms = game && game.multiplayerState;
  if (ms) {
    if (mpPlayerDataToken && ms.removeOnPlayerDataChangedListener) try { ms.removeOnPlayerDataChangedListener(mpPlayerDataToken); } catch (e) {}
    if (mpPlayerAddedToken && ms.removeOnPlayerAddedListener) try { ms.removeOnPlayerAddedListener(mpPlayerAddedToken); } catch (e2) {}
    if (mpPlayerRemovedToken && ms.removeOnPlayerRemovedListener) try { ms.removeOnPlayerRemovedListener(mpPlayerRemovedToken); } catch (e3) {}
  }
  if (typeof EventBus !== "undefined" && EventBus.instance) {
    if (openLobbyToken != null) { EventBus.instance.unsubscribe(openLobbyToken); openLobbyToken = null; }
  }
  lobbySelf = null;
  if (this.root) {
    UIKitPointerEvents.unregisterRoot(this.root);
    if (this.root.parent) this.root.parent.remove(this.root);
    this.root.dispose();
    this.root = null;
  }
  UIKitPointerEvents.deinitialize();
};
