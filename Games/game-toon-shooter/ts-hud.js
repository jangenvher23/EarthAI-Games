// Dual-mode UIKit helper lives in `imports/uikit-dual-mode.yaml`.
// Play mode reads `ts_state` from `erth.store` (set by `tsGameManager`);
// editor mode falls back to `defaultEditorState()` so the HUD can render
// a static preview without the game-manager pipeline.

const COLORS = {
  dust: 0xc9a36a,
  dustDark: 0x8b6a3e,
  steel: 0x6f7a86,
  p1: 0x45d16e,
  p2: 0xe84c4c,
  p3: 0x4da3ff,
  p4: 0xf6d64a,
  warning: 0xffc44d,
  tracer: 0xf7f7ff,
  near: 0x4de7ff
};

const CONFIG = {
  movement: {
    accel: 22,
    maxSpeed: 6.2,
    turnSpeed: THREE.MathUtils.degToRad(900),
    dashSpeed: 12.0,
    dashDuration: 0.12,
    dashCooldown: 1.1
  },
  weaponSwitch: {
    duration: 0.08
  },
  weapons: {
    pistol: {
      name: "Pistol",
      fireRate: 2.1,
      fireRateAI: 2.0,
      damage: 16,
      magSize: 8,
      reserveMax: 32,
      reserveStart: 24,
      dropChance: 0.4,
      reload: 0.9,
      reloadType: "mag",
      spreadPlayer: THREE.MathUtils.degToRad(0.7),
      spreadAI: THREE.MathUtils.degToRad(1.8),
      range: 34,
      auto: false,
      knockback: 0.45,
      muzzleSize: 0.28,
      tracer: 0xffd24d
    },
    smg: {
      name: "SMG",
      fireRate: 10,
      fireRateAI: 6.0,
      damage: 8,
      magSize: 30,
      reserveMax: 90,
      reserveStart: 0,
      dropChance: 0.35,
      reload: 1.2,
      reloadType: "mag",
      spreadPlayer: THREE.MathUtils.degToRad(4.0),
      spreadAI: THREE.MathUtils.degToRad(7.0),
      range: 28,
      auto: true,
      knockback: 0.2,
      muzzleSize: 0.34,
      tracer: 0xf7f7ff
    },
    shotgun: {
      name: "Shotgun",
      fireRate: 1.2,
      fireRateAI: 1.0,
      damage: 12,
      pellets: 6,
      magSize: 4,
      reserveMax: 24,
      reserveStart: 0,
      dropChance: 0.25,
      reload: 0.5,
      reloadType: "shell",
      spreadPlayer: THREE.MathUtils.degToRad(12),
      spreadAI: THREE.MathUtils.degToRad(14),
      range: 12,
      auto: false,
      knockback: 2.5,
      muzzleSize: 0.46,
      tracer: 0xff8a3d
    }
  },
  match: {
    totalTime: 105,
    roundsToWin: 3
  },
  difficulty: {
    presets: {
      easy: { aiHp: 80, aiDamageMul: 0.75, aiFireRateMul: 0.82, aiSpreadMul: 1.8, aiThinkBase: 0.62, aiThinkJitter: 0.45 },
      normal: { aiHp: 100, aiDamageMul: 1.0, aiFireRateMul: 1.0, aiSpreadMul: 1.0, aiThinkBase: 0.35, aiThinkJitter: 0.30 },
      hard: { aiHp: 110, aiDamageMul: 1.05, aiFireRateMul: 1.12, aiSpreadMul: 0.9, aiThinkBase: 0.26, aiThinkJitter: 0.22 }
    }
  },
  gameModes: {
    duel: { name: "1v1 Duel", playerCount: 2, arenaScale: 1.0, aiCount: 1, lives: 1 },
    deathmatch: { name: "4-Player FFA", playerCount: 4, arenaScale: 1.3, aiCount: 3, lives: 3 }
  }
};

let game;
let erth;
let state = null;
let ui = null;
let rootParented = false;
let behaviorRef = null; // captured `this` so attach/teardown can find the UIKit root

// Minimal stand-in state used by editor-mode preview when `tsGameManager`
// hasn't populated `erth.store.ts_state` yet. Carries only the fields
// `createUi` and `updateHud` read at construction time.
function defaultEditorState() {
  return {
    mode: "menu",
    activeGameMode: "duel",
    menuMode: "duel",
    menuDifficulty: "normal",
    entities: [],
    timeLeft: 0,
    bannerTimer: 0,
    roundResults: [],
    api: {},
  };
}

function formatTime(seconds) {
  let total = Math.max(0, Math.floor(seconds));
  let minutes = Math.floor(total / 60);
  let secs = total % 60;
  return String(minutes).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

function getTeamColor(team) {
  if (team === "p1") return COLORS.p1;
  if (team === "p2") return COLORS.p2;
  if (team === "p3") return COLORS.p3;
  if (team === "p4") return COLORS.p4;
  return COLORS.warning;
}

function getModeConfig(modeId) {
  return CONFIG.gameModes[modeId] || CONFIG.gameModes.duel;
}

function getDifficultyPreset() {
  return CONFIG.difficulty.presets[state.menuDifficulty] || CONFIG.difficulty.presets.normal;
}

function modePlayerCount() {
  return getModeConfig(state.activeGameMode).playerCount || 2;
}

function getWeaponConfig(weaponId) {
  return CONFIG.weapons[weaponId];
}

function getWeaponState(entity, weaponId) {
  let id = weaponId || entity.weapon.id;
  return entity.weapon.states[id];
}

function canUseWeapon(entity, weaponId) {
  let stateForWeapon = getWeaponState(entity, weaponId);
  return Boolean(stateForWeapon && stateForWeapon.unlocked && (stateForWeapon.ammo > 0 || stateForWeapon.reserve > 0));
}

function getPlayer() {
  if (!state || !state.entities) return null;
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].isPlayer) return state.entities[i];
  }
  return null;
}

function getEntityByTeam(team) {
  if (!state || !state.entities) return null;
  for (let i = 0; i < state.entities.length; i++) {
    if (state.entities[i].team === team) return state.entities[i];
  }
  return null;
}

function clearBanner() {
  if (ui && ui.bannerText) ui.bannerText.setProperties({ visibility: "hidden" });
  if (state) state.bannerTimer = 0;
}

function showBanner(text, duration) {
  if (ui && ui.bannerText) {
    if (ui.bannerText.setProperties) ui.bannerText.setProperties({ text: text });
    else ui.bannerText.text = text;
    ui.bannerText.setProperties({ visibility: "visible" });
  }
  if (state) state.bannerTimer = duration == null ? 1 : duration;
}

function setMode(mode) {
  if (state) state.mode = mode;
  if (!ui) return;
  ui.menuOverlay.setProperties({ visibility: mode === "menu" ? "visible" : "hidden" });
  ui.pauseOverlay.setProperties({ visibility: mode === "paused" ? "visible" : "hidden" });
  ui.matchOverlay.setProperties({ visibility: mode === "matchOver" ? "visible" : "hidden" });
  ui.leaderboardOverlay.setProperties({ visibility: "hidden" });
  ui.hudVisibleContainer.setProperties({ visibility: mode !== "menu" ? "visible" : "hidden" });
}

function updateModeButtons() {
  if (!ui) return;
  setButtonActive(ui.duelButton, state.menuMode === "duel", "#ffc44d", "#2a1a00");
  setButtonActive(ui.dmButton, state.menuMode === "deathmatch", "#ffc44d", "#2a1a00");
  setButtonActive(ui.easyButton, state.menuDifficulty === "easy", "#4de7ff", "#001a1f");
  setButtonActive(ui.normalButton, state.menuDifficulty === "normal", "#4de7ff", "#001a1f");
  setButtonActive(ui.hardButton, state.menuDifficulty === "hard", "#4de7ff", "#001a1f");
  if (ui.modeSubtitle) {
    let subtitle = state.menuMode === "deathmatch"
      ? "Chaotic 4-player free-for-all with limited lives."
      : "Fast, tight 1v1 duel in a tiny arena.";
    ui.modeSubtitle.setProperties({ text: subtitle });
  }
  if (ui.modeRules) {
    let rules = state.menuMode === "deathmatch"
      ? "4 players \u00b7 3 lives \u00b7 1:45 time limit \u00b7 Barrels hurt everyone"
      : "Best of 5 \u00b7 1:45 time limit \u00b7 Barrels hurt both players";
    ui.modeRules.setProperties({ text: rules });
  }
}

function setButtonActive(btn, active, bgColor, textColor) {
  if (!btn) return;
  if (btn.setProperties) {
    btn.setProperties({
      backgroundColor: active ? bgColor : "rgba(0,0,0,0.45)",
      borderColor: active ? "#ffffff" : "rgba(255,255,255,0.2)"
    });
  }
  if (btn._label && btn._label.setProperties) {
    btn._label.setProperties({ color: active ? textColor : "#f3f6ff" });
  }
}

function createButton(labelText, width, bgColor, borderColor, onClick) {
  let button = new UIKit.Container({
    width: width,
    height: 42,
    backgroundColor: bgColor,
    borderColor: borderColor,
    borderWidth: 1,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer", visibility: "visible",
    onClick: onClick,
  });
  let label = new UIKit.Text({
    text: labelText,
    fontSize: 16,
    color: "#f3f6ff",
    fontWeight: "bold", visibility: "visible"
  });
  button.add(label);
  button._label = label;
  //button.onClick = onClick;
  return button;
}

// Defers attachment until `ctx.getUICamera()` resolves. Routes through the
// dual-mode helper so editor + play mode share the same hook-up path.
function parentRootToCamera(root) {
  if (rootParented || !root || !behaviorRef) return;

  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
  game.uiCamera.add(root);
  UIKitPointerEvents.registerRoot(root);

  behaviorRef._uiRoot = root;
  rootParented = true;
}

function createUi() {
  if (ui || !game) return;
  let renderer = game.renderer;
  if (!renderer) return;

  let root = new UIKit.Fullscreen(renderer, {
    flexDirection: "column",
    justifyContent: "space-between",
    pointerEvents: "none", visibility: "visible"
  });
  root.userData.isRuntimeOnly = true;
  root.name = "TS_HUD";

  let hudVisibleContainer = new UIKit.Container({
    width: "100%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "stretch",
    pointerEvents: "none", visibility: "visible"
  });

  let topBar = new UIKit.Container({
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    pointerEvents: "none", visibility: "visible"
  });
  let leftPanels = new UIKit.Container({ flexDirection: "column", gap: 8, pointerEvents: "none", visibility: "visible" });
  let rightPanels = new UIKit.Container({ flexDirection: "column", gap: 8, pointerEvents: "none", visibility: "visible" });
  let centerPanel = new UIKit.Container({
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    pointerEvents: "none", visibility: "visible"
  });
  let timerText = new UIKit.Text({ text: "TIME: 01:45", fontSize: 28, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  let pipsText = new UIKit.Text({ text: "\u25CB \u25CB \u25CB \u25CB \u25CB", fontSize: 18, color: "#f3f6ff", visibility: "visible" });
  centerPanel.add(timerText);
  centerPanel.add(pipsText);
  topBar.add(leftPanels);
  topBar.add(centerPanel);
  topBar.add(rightPanels);
  hudVisibleContainer.add(topBar);

  let bottomBar = new UIKit.Container({
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
    padding: 16,
    pointerEvents: "none", visibility: "visible"
  });
  let controlsText = new UIKit.Text({
    text: "WASD Move \u00b7 Mouse Aim \u00b7 Click Fire \u00b7 1/2/3 Switch \u00b7 E Kick \u00b7 Space Dash \u00b7 R Reload \u00b7 G Grenade \u00b7 Tab Leaderboard \u00b7 P Pause",
    fontSize: 12,
    color: "#f3f6ff", visibility: "visible"
  });
  let dashText = new UIKit.Text({ text: "Dash: Ready", fontSize: 16, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  bottomBar.add(controlsText);
  bottomBar.add(dashText);
  hudVisibleContainer.add(bottomBar);
  root.add(hudVisibleContainer);

  let bannerText = new UIKit.Text({
    text: "",
    fontSize: 36,
    color: "#fff4e0",
    fontWeight: "bold", visibility: "visible"
  });
  bannerText.setProperties({ visibility: "hidden" });
  root.add(bannerText);

  let menuOverlay = new UIKit.Container({
    positionType: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(10,12,16,0.55)",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    pointerEvents: "auto", visibility: "visible"
  });
  let menuTitle = new UIKit.Text({ text: "Toon Shooter", fontSize: 42, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  let modeSubtitle = new UIKit.Text({ text: "", fontSize: 16, color: "#d8dce5", visibility: "visible" });
  let modeRow = new UIKit.Container({ flexDirection: "row", gap: 10, pointerEvents: "auto", visibility: "visible" });
  let duelButton = createButton("1v1 Duel", 180, "rgba(0,0,0,0.45)", "rgba(255,255,255,0.2)", function () {
    state.menuMode = "duel";
    updateModeButtons();
  });
  let dmButton = createButton("4-Player FFA", 180, "rgba(0,0,0,0.45)", "rgba(255,255,255,0.2)", function () {
    state.menuMode = "deathmatch";
    updateModeButtons();
  });
  modeRow.add(duelButton);
  modeRow.add(dmButton);
  let modeRules = new UIKit.Text({ text: "", fontSize: 14, color: "#d8dce5", visibility: "visible" });
  let difficultyLabel = new UIKit.Text({ text: "AI Difficulty", fontSize: 14, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  let diffRow = new UIKit.Container({ flexDirection: "row", gap: 10, pointerEvents: "auto", visibility: "visible" });
  let easyButton = createButton("Easy", 110, "rgba(0,0,0,0.45)", "rgba(255,255,255,0.2)", function () {
    state.menuDifficulty = "easy";
    updateModeButtons();
  });
  let normalButton = createButton("Normal", 110, "rgba(0,0,0,0.45)", "rgba(255,255,255,0.2)", function () {
    state.menuDifficulty = "normal";
    updateModeButtons();
  });
  let hardButton = createButton("Hard", 110, "rgba(0,0,0,0.45)", "rgba(255,255,255,0.2)", function () {
    state.menuDifficulty = "hard";
    updateModeButtons();
  });
  diffRow.add(easyButton);
  diffRow.add(normalButton);
  diffRow.add(hardButton);
  let startButton = createButton("Start Match", 240, "rgba(77,231,255,0.75)", "rgba(255,255,255,0.45)", function () {
    if (state && state.api && state.api.startMatch) state.api.startMatch();
  });
  let menuHint = new UIKit.Text({ text: "Press Enter to Start", fontSize: 14, color: "#f3f6ff", visibility: "visible" });
  menuOverlay.add(menuTitle);
  menuOverlay.add(modeSubtitle);
  menuOverlay.add(modeRow);
  menuOverlay.add(modeRules);
  menuOverlay.add(difficultyLabel);
  menuOverlay.add(diffRow);
  menuOverlay.add(startButton);
  menuOverlay.add(menuHint);
  root.add(menuOverlay);

  let pauseOverlay = new UIKit.Container({
    positionType: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(10,12,16,0.7)",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    pointerEvents: "auto", visibility: "visible"
  });
  pauseOverlay.setProperties({ visibility: "hidden" });
  let pauseTitle = new UIKit.Text({ text: "Paused", fontSize: 36, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  let resumeButton = createButton("Resume", 220, "rgba(0,255,136,0.18)", "#00ff88", function () {
    setMode("playing");
  });
  let restartButton = createButton("Restart", 220, "rgba(255,100,50,0.18)", "#ff6432", function () {
    if (state && state.api && state.api.startMatch) state.api.startMatch();
  });
  pauseOverlay.add(pauseTitle);
  pauseOverlay.add(resumeButton);
  pauseOverlay.add(restartButton);
  root.add(pauseOverlay);

  let matchOverlay = new UIKit.Container({
    positionType: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(10,12,16,0.65)",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    pointerEvents: "auto", visibility: "visible"
  });
  matchOverlay.setProperties({ visibility: "hidden" });
  let matchTitle = new UIKit.Text({ text: "MATCH OVER", fontSize: 36, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  let matchStats = new UIKit.Text({ text: "Match time: 00:00", fontSize: 16, color: "#d8dce5", visibility: "visible" });
  let rematchButton = createButton("Rematch", 220, "rgba(77,231,255,0.75)", "rgba(255,255,255,0.45)", function () {
    if (state && state.api && state.api.startMatch) state.api.startMatch();
  });
  matchOverlay.add(matchTitle);
  matchOverlay.add(matchStats);
  matchOverlay.add(rematchButton);
  root.add(matchOverlay);

  let leaderboardOverlay = new UIKit.Container({
    positionType: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(10,12,16,0.55)",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    pointerEvents: "none", visibility: "visible"
  });
  leaderboardOverlay.setProperties({ visibility: "hidden" });
  let leaderboardTitle = new UIKit.Text({ text: "Leaderboard", fontSize: 32, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
  leaderboardOverlay.add(leaderboardTitle);
  let leaderboardRows = [];
  for (let i = 0; i < 4; i++) {
    let row = new UIKit.Text({ text: "", fontSize: 16, color: "#f3f6ff", visibility: "visible" });
    leaderboardRows.push(row);
    leaderboardOverlay.add(row);
  }
  root.add(leaderboardOverlay);

  let panelRefs = {};
  for (let index = 0; index < 4; index++) {
    let targetColumn = index === 0 || index === 2 ? leftPanels : rightPanels;
    let panel = new UIKit.Container({
      width: 220,
      flexDirection: "column",
      gap: 4,
      padding: 8,
      backgroundColor: "rgba(15,18,22,0.82)",
      borderColor: "rgba(255,255,255,0.12)",
      borderWidth: 1,
      borderRadius: 10,
      pointerEvents: "none", visibility: "visible"
    });
    let name = new UIKit.Text({ text: "", fontSize: 18, color: "#f3f6ff", fontWeight: "bold", visibility: "visible" });
    let hp = new UIKit.Text({ text: "", fontSize: 14, color: "#f3f6ff", visibility: "visible" });
    let lives = new UIKit.Text({ text: "", fontSize: 12, color: "#d8dce5", visibility: "visible" });
    let weapon = new UIKit.Text({ text: "", fontSize: 12, color: "#f3f6ff", visibility: "visible" });
    panel.add(name);
    panel.add(hp);
    panel.add(lives);
    panel.add(weapon);
    panel.setProperties({ visibility: "hidden" });
    targetColumn.add(panel);
    panelRefs["p" + String(index + 1)] = { panel: panel, name: name, hp: hp, lives: lives, weapon: weapon };
  }

  parentRootToCamera(root);

  ui = {
    root: root,
    hudVisibleContainer: hudVisibleContainer,
    timerText: timerText,
    pipsText: pipsText,
    dashText: dashText,
    menuOverlay: menuOverlay,
    modeSubtitle: modeSubtitle,
    modeRules: modeRules,
    duelButton: duelButton,
    dmButton: dmButton,
    easyButton: easyButton,
    normalButton: normalButton,
    hardButton: hardButton,
    pauseOverlay: pauseOverlay,
    matchOverlay: matchOverlay,
    matchTitle: matchTitle,
    matchStats: matchStats,
    leaderboardOverlay: leaderboardOverlay,
    leaderboardRows: leaderboardRows,
    panels: panelRefs,
    bannerText: bannerText
  };

  updateModeButtons();
}

function destroyUi() {
  if (!ui) return;
  rootParented = false;
  ui = null;
}

function updateHud() {
  if (!ui || !state) return;
  ui.timerText.setProperties({ text: "TIME: " + formatTime(state.timeLeft) });
  ui.pipsText.setProperties({
    text: state.activeGameMode === "deathmatch"
      ? ""
      : ["\u25CB", "\u25CB", "\u25CB", "\u25CB", "\u25CB"].map(function (pip, index) {
        if (state.roundResults[index] === "p1") return "\u25CF";
        if (state.roundResults[index] === "p2") return "\u25A0";
        return "\u25CB";
      }).join(" ")
  });
  let player = getPlayer();
  let dashReady = !player || player.dashCooldown <= 0 ? "Ready" : Math.max(0, player.dashCooldown).toFixed(1) + "s";
  ui.dashText.setProperties({ text: "Dash: " + dashReady });
  for (let i = 0; i < 4; i++) {
    let panelRef = ui.panels["p" + String(i + 1)];
    let entity = getEntityByTeam("p" + String(i + 1));
    if (!panelRef || !entity || i >= modePlayerCount()) {
      if (panelRef) panelRef.panel.setProperties({ visibility: "hidden" });
      continue;
    }
    panelRef.panel.setProperties({ visibility: "visible" });
    panelRef.name.setProperties({ text: entity.displayName });
    panelRef.hp.setProperties({ text: "Health: " + String(Math.max(0, Math.ceil(entity.hp))) });
    panelRef.lives.setProperties({
      text: state.activeGameMode === "deathmatch" ? "Lives: " + String(Math.max(0, entity.lives || 0)) : ""
    });
    if (!entity.weapon || !entity.weapon.states || !entity.weapon.id) {
      panelRef.weapon.setProperties({ text: "" });
      continue;
    }
    let activeId = entity.weapon.switchTimer > 0 && entity.weapon.pending ? entity.weapon.pending : entity.weapon.id;
    let weapon = getWeaponConfig(activeId);
    let weaponState = getWeaponState(entity, activeId);
    if (!weapon || !weaponState) {
      panelRef.weapon.setProperties({ text: "" });
      continue;
    }
    let weaponText = entity.weapon.switchTimer > 0 && entity.weapon.pending
      ? weapon.name + " \u00b7 Switching"
      : weapon.name + " \u00b7 " + String(weaponState.ammo) + "/" + String(weapon.magSize) + " [" + String(weaponState.reserve) + "]";
    panelRef.weapon.setProperties({ text: weaponText });
  }
  //let showLB = state.showLeaderboard && state.activeGameMode === "deathmatch" && state.mode === "playing";
  let showLB = state.showLeaderboard && state.mode === "playing";
  ui.leaderboardOverlay.setProperties({ visibility: showLB ? "visible" : "hidden" });
  if (showLB) {
    let sorted = state.entities.slice().sort(function (a, b) {
      let livesDiff = (b.lives || 0) - (a.lives || 0);
      if (livesDiff !== 0) return livesDiff;
      return (b.hp || 0) - (a.hp || 0);
    });
    for (let row = 0; row < ui.leaderboardRows.length; row++) {
      let entry = sorted[row];
      ui.leaderboardRows[row].setProperties({
        text: entry ? entry.displayName + " \u00b7 Lives " + String(Math.max(0, entry.lives || 0)) + " \u00b7 HP " + String(Math.max(0, Math.ceil(entry.hp))) : ""
      });
    }
  }
}

this.init = function (_game) {
  try {
    game = _game;
    erth = this.erth;
    behaviorRef = this;
    state = erth.store.get("ts_state");
    if (!state) {
      console.error("tsHUD: ts_state not found in store");
      return;
    }
    if (!state.api) state.api = {};
    state.api.createUi = function () { createUi(); };
    state.api.destroyUi = destroyUi;
    state.api.setMode = setMode;
    state.api.showBanner = showBanner;
    state.api.clearBanner = clearBanner;
    state.api.updateHud = updateHud;
    state.api.updateModeButtons = updateModeButtons;

    createUi();
  } catch (err) {
    console.error("tsHUD init error:", err);
  }
};

this.update = function (dt) {
  try {
    UIKitPointerEvents.update(dt);

    if (!state) {
      state = erth.store.get("ts_state");
      if (!state) return;
    }
    updateHud();
  } catch (err) {
    console.error("tsHUD update error:", err);
  }
};

// ─── Editor lifecycle (renders the same UIKit tree as play mode) ───────

this.onEditorAdded = async function (editor) {
  try {
    if (ui) return;
    behaviorRef = this;
    // Editor mode never touches `erth.store` (store reads are play-mode
    // only per validator policy). Use the static default state so the
    // HUD renders a representative preview without the game-manager
    // pipeline.
    state = defaultEditorState();
    createUi();
  } catch (err) {
    console.error("tsHUD onEditorAdded error:", err);
  }
};

this.onEditorAttributesUpdated = function () {
  try { destroyUi(); state = null; } catch (_e) { /* ignore */ }
};

this.onEditorDispose = function () {
  try { destroyUi(); state = null; } catch (_e) { /* ignore */ }
};

this.dispose = function () {
  try {
    destroyUi();
  } catch (err) {
    console.error("tsHUD dispose error:", err);
  }
};