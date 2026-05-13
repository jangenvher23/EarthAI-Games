let game;
let erth;
const MOBILE_UI_MAX_WIDTH = 768;
const MOBILE_UI_SCALE = 0.4;

this.init = function(_game) {
  game = _game;
  erth = this.erth;

  this.welcomeRoot = null;
  this.gameoverRoot = null;
  this.transitionRoot = null;
  this.rootsParented = false;
  this.rootsRegistered = false;
  this.lastBiome = 0;
  this.transitionTimer = 0;
  this.statsText = null;
  this.transitionText = null;
  this.lastViewportW = -1;
  this.welcomeTitle = null;
  this.welcomeSubtitle = null;
  this.welcomeControlsBox = null;
  this.welcomeControlsTitle = null;
  this.welcomeControlsMeta = null;
  this.welcomeButtonRow = null;
  this.welcomeStartButton = null;
  this.welcomeStartText = null;
  this.welcomeControlRows = [];
  this.welcomeControlKeycaps = [];
  this.welcomeControlKeyTexts = [];
  this.welcomeControlDescTexts = [];
  this.gameOverTitle = null;
  this.gameOverRestartButton = null;
  this.gameOverRestartText = null;
};

function isMobileUi() {
  if (typeof window === "undefined") return false;
  const touchCapable = (typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0) || ("ontouchstart" in window);
  const coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
  const mobileUa = /iPhone|iPad|iPod|Android|Mobile|CriOS|FxiOS/i.test(ua);
  return window.innerWidth <= MOBILE_UI_MAX_WIDTH || (touchCapable && (coarsePointer || mobileUa));
}

function applyMobileScale(root) {
  if (!root || !root.scale || typeof root.scale.set !== "function") return;
  const s = isMobileUi() ? MOBILE_UI_SCALE : 1;
  root.scale.set(s, s, s);
}

this.applyResponsiveContentLayout = function() {
  const mobile = isMobileUi();
  const s = mobile ? MOBILE_UI_SCALE : 1;
  const sf = function(n) { return Math.max(1, Math.round(n * s)); };

  if (this.welcomeTitle) this.welcomeTitle.setProperties({ fontSize: sf(55), marginBottom: sf(20) });
  if (this.welcomeSubtitle) this.welcomeSubtitle.setProperties({ fontSize: sf(36), marginBottom: sf(30) });
  if (this.welcomeControlsBox) {
    this.welcomeControlsBox.setProperties({
      width: sf(450),
      padding: sf(14),
      borderRadius: sf(16),
      borderWidth: Math.max(1, sf(4)),
      gap: sf(8),
      marginBottom: sf(40)
    });
  }
  if (this.welcomeControlsTitle) this.welcomeControlsTitle.setProperties({ fontSize: sf(20), marginBottom: sf(6) });
  if (this.welcomeControlsMeta) this.welcomeControlsMeta.setProperties({ fontSize: sf(12), marginTop: sf(6) });
  if (this.welcomeButtonRow) this.welcomeButtonRow.setProperties({ width: sf(260) });
  if (this.welcomeStartButton) {
    this.welcomeStartButton.setProperties({
      width: sf(225),
      height: sf(62),
      borderRadius: sf(7),
      borderWidth: Math.max(1, sf(2))
    });
  }
  if (this.welcomeStartText) this.welcomeStartText.setProperties({ fontSize: sf(30) });

  for (let i = 0; i < this.welcomeControlRows.length; i++) {
    const row = this.welcomeControlRows[i];
    if (row) row.setProperties({ gap: sf(12) });
  }
  for (let i = 0; i < this.welcomeControlKeycaps.length; i++) {
    const cap = this.welcomeControlKeycaps[i];
    if (cap) {
      cap.setProperties({
        minWidth: sf(72),
        height: sf(30),
        paddingLeft: sf(8),
        paddingRight: sf(8),
        borderRadius: sf(7),
        borderWidth: Math.max(1, sf(2))
      });
    }
  }
  for (let i = 0; i < this.welcomeControlKeyTexts.length; i++) {
    const txt = this.welcomeControlKeyTexts[i];
    if (txt) txt.setProperties({ fontSize: sf(14) });
  }
  for (let i = 0; i < this.welcomeControlDescTexts.length; i++) {
    const txt = this.welcomeControlDescTexts[i];
    if (txt) txt.setProperties({ fontSize: sf(14) });
  }

  if (this.gameOverTitle) this.gameOverTitle.setProperties({ fontSize: sf(84), marginBottom: sf(30) });
  if (this.statsText) this.statsText.setProperties({ fontSize: sf(28), marginBottom: sf(40) });
  if (this.gameOverRestartButton) {
    this.gameOverRestartButton.setProperties({
      width: sf(260),
      height: sf(70),
      borderRadius: sf(10),
      borderWidth: Math.max(1, sf(3))
    });
  }
  if (this.gameOverRestartText) this.gameOverRestartText.setProperties({ fontSize: sf(30) });
  if (this.transitionText) this.transitionText.setProperties({ fontSize: sf(56) });
};

this.parentRootsToCamera = function() {
  if (this.rootsParented) return;
  if (!game.uiCamera) return;
  if (this.welcomeRoot) game.uiCamera.add(this.welcomeRoot);
  if (this.gameoverRoot) game.uiCamera.add(this.gameoverRoot);
  if (this.transitionRoot) game.uiCamera.add(this.transitionRoot);
  this.rootsParented = true;
  if (!this.rootsRegistered) {
    if (this.welcomeRoot) UIKitPointerEvents.registerRoot(this.welcomeRoot);
    if (this.gameoverRoot) UIKitPointerEvents.registerRoot(this.gameoverRoot);
    this.rootsRegistered = true;
  }
};

this.onStart = function() {
  UIKitPointerEvents.initialize(game);
  this.createWelcomeScreen();
  this.createGameOverScreen();
  this.createTransitionOverlay();
  this.parentRootsToCamera();
  this.lastViewportW = typeof window !== "undefined" ? window.innerWidth : -1;
  applyMobileScale(this.welcomeRoot);
  applyMobileScale(this.gameoverRoot);
  applyMobileScale(this.transitionRoot);
  this.applyResponsiveContentLayout();
};

this.createWelcomeScreen = function() {
  this.welcomeControlRows = [];
  this.welcomeControlKeycaps = [];
  this.welcomeControlKeyTexts = [];
  this.welcomeControlDescTexts = [];
  const behavior = this;
  const addKeycapRow = (parent, keyLabel, description, keyBg, keyBorder) => {
    const row = new UIKit.Container({
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      width: "100%",
      visibility: "visible"
    });
    behavior.welcomeControlRows.push(row);

    const keyCap = new UIKit.Container({
      minWidth: 72,
      height: 30,
      paddingLeft: 8,
      paddingRight: 8,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 7,
      borderWidth: 2,
      borderColor: new THREE.Color(keyBorder),
      backgroundColor: new THREE.Color(keyBg),
      backgroundOpacity: 0.92,
      visibility: "visible"
    });
    behavior.welcomeControlKeycaps.push(keyCap);
    row.add(keyCap);

    const keyText = new UIKit.Text({
      text: keyLabel,
      fontSize: 14,
      color: new THREE.Color(0xffffff),
      visibility: "visible"
    });
    behavior.welcomeControlKeyTexts.push(keyText);
    keyCap.add(keyText);

    const descText = new UIKit.Text({
      text: description,
      fontSize: 14,
      color: new THREE.Color(0xe8edf7),
      textAlign: "left",
      visibility: "visible"
    });
    behavior.welcomeControlDescTexts.push(descText);
    row.add(descText);

    parent.add(row);
  };

  this.welcomeRoot = new UIKit.Fullscreen(game.renderer, {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: new THREE.Color(0x000000),
    backgroundOpacity: 1,
    visibility: "visible"
  });

  const title = new UIKit.Text({
    text: "Survivor: Kenny Dungeon",
    fontSize: 55,
    color: new THREE.Color(0x11ffb0),
    marginBottom: 20,
    visibility: "visible"
  });
  this.welcomeTitle = title;
  this.welcomeRoot.add(title);

  const subtitle = new UIKit.Text({
    text: "Level 1 - Woodlands",
    fontSize: 36,
    color: new THREE.Color(0xd07d32),
    marginBottom: 30,
    visibility: "visible"
  });
  this.welcomeSubtitle = subtitle;
  this.welcomeRoot.add(subtitle);

  const controlsBox = new UIKit.Container({
    flexDirection: "column",
    alignItems: "stretch",
    width: 450,
    padding: 14,
    backgroundColor: "rgba(0, 0, 0, 0.94)",
    backgroundOpacity: 1,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: new THREE.Color(0xc46bff),
    gap: 8,
    marginBottom: 40,
    visibility: "visible"
  });
  this.welcomeControlsBox = controlsBox;
  this.welcomeRoot.add(controlsBox);

  const controlsTitle = new UIKit.Text({
    text: "How to Play",
    fontSize: 20,
    color: new THREE.Color(0xffffff),
    textAlign: "center",
    marginBottom: 6,
    visibility: "visible"
  });
  this.welcomeControlsTitle = controlsTitle;
  controlsBox.add(controlsTitle);

  addKeycapRow(controlsBox, "WASD", "Move your character", 0x1f3f75, 0x6cb2ff);
  addKeycapRow(controlsBox, "Mouse", "Drag to rotate camera", 0x1f4f36, 0x6cffb2);
  addKeycapRow(controlsBox, "ESC", "Pause the game", 0x5a2a2a, 0xff8d8d);
  addKeycapRow(controlsBox, "AUTO", "Auto shoot nearby enemies for XP", 0x5d4a1f, 0xffcf6d);
  addKeycapRow(controlsBox, "PUNCH", "Auto harvest resources when near", 0x3d2960, 0xc59dff);

  const controlsMeta = new UIKit.Text({
    text: "Crystals drop coins, rocks drop iron, trees drop wood.\nLevel up to unlock upgrades. Boss fights every 5 levels.",
    fontSize: 12,
    color: new THREE.Color(0xffffff),
    textAlign: "center",
    marginTop: 6,
    visibility: "visible"
  });
  this.welcomeControlsMeta = controlsMeta;
  controlsBox.add(controlsMeta);

  const buttonRow = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 260,
    visibility: "visible"
  });
  this.welcomeButtonRow = buttonRow;
  this.welcomeRoot.add(buttonRow);

  const startButton = new UIKit.Container({
    width: 225,
    height: 62,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: new THREE.Color(0x1f4f36),
    borderRadius: 7,
    borderWidth: 2,
    borderColor: new THREE.Color(0x6cffb2),
    cursor: "pointer",
    visibility: "visible",
    onClick: () => {
      erth.store.set("sv_state", "playing");
    }
  });
  this.welcomeStartButton = startButton;
  buttonRow.add(startButton);

  const startText = new UIKit.Text({
    text: "START GAME",
    fontSize: 30,
    color: new THREE.Color(0xffffff),
    visibility: "visible"
  });
  this.welcomeStartText = startText;
  startButton.add(startText);

  // const loadButton = new UIKit.Container({
  //   width: 300,
  //   height: 82,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   backgroundColor: new THREE.Color(0xffb11f),
  //   borderRadius: 14,
  //   borderWidth: 3,
  //   borderColor: new THREE.Color(0xffcf6d),
  //   cursor: "pointer",
  //   visibility: "visible",
  //   onClick: () => {
  //     erth.store.set("sv_state", "playing");
  //   }
  // });
  // buttonRow.add(loadButton);
  //
  // const loadText = new UIKit.Text({
  //   text: "LOAD GAME",
  //   fontSize: 40,
  //   color: new THREE.Color(0xffffff),
  //   visibility: "visible"
  // });
  // loadButton.add(loadText);
};

this.createGameOverScreen = function() {
  this.gameoverRoot = new UIKit.Fullscreen(game.renderer, {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: new THREE.Color(0x000000),
    backgroundOpacity: 0.9,
    visibility: "hidden"
  });

  const title = new UIKit.Text({
    text: "GAME OVER",
    fontSize: 84,
    color: new THREE.Color(0xff0000),
    marginBottom: 30,
    visibility: "visible"
  });
  this.gameOverTitle = title;
  this.gameoverRoot.add(title);

  this.statsText = new UIKit.Text({
    text: "",
    fontSize: 28,
    color: new THREE.Color(0xffffff),
    textAlign: "center",
    marginBottom: 40,
    visibility: "visible"
  });
  this.gameoverRoot.add(this.statsText);

  const restartButton = new UIKit.Container({
    width: 260,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: new THREE.Color(0x00ff88),
    borderRadius: 10,
    borderWidth: 3,
    borderColor: new THREE.Color(0x00ffaa),
    cursor: "pointer",
    visibility: "visible",
    onClick: () => {
      erth.store.set("sv_restart", true);
      // Let game-manager perform an atomic restart.
      erth.store.set("sv_state", "gameover");
    }
  });
  this.gameOverRestartButton = restartButton;
  this.gameoverRoot.add(restartButton);

  const restartText = new UIKit.Text({
    text: "RESTART",
    fontSize: 30,
    color: new THREE.Color(0xffffff),
    visibility: "visible"
  });
  this.gameOverRestartText = restartText;
  restartButton.add(restartText);
};

this.createTransitionOverlay = function() {
  this.transitionRoot = new UIKit.Fullscreen(game.renderer, {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundOpacity: 0,
    visibility: "hidden"
  });

  this.transitionText = new UIKit.Text({
    text: "",
    fontSize: 56,
    color: new THREE.Color(0x00ff88),
    visibility: "visible"
  });
  this.transitionRoot.add(this.transitionText);
};

this.update = function(dt) {
  if (!this.rootsParented) this.parentRootsToCamera();
  if (typeof window !== "undefined" && window.innerWidth !== this.lastViewportW) {
    this.lastViewportW = window.innerWidth;
    applyMobileScale(this.welcomeRoot);
    applyMobileScale(this.gameoverRoot);
    applyMobileScale(this.transitionRoot);
    this.applyResponsiveContentLayout();
  }

  const state = erth.store.get("sv_state");

  if (this.welcomeRoot) {
    this.welcomeRoot.setProperties({
      visibility: state === "welcome" ? "visible" : "hidden"
    });
  }

  if (this.gameoverRoot) {
    if (state === "gameover") {
      const score = erth.store.get("sv_score") || 0;
      const kills = erth.store.get("sv_kills") || 0;
      const level = erth.store.get("sv_level") || 1;
      const biome = erth.store.get("sv_biome") || 0;
      const biomeNames = ["Woodlands", "Desert", "Arctic", "Volcanic", "Rosebud"];
      const biomeName = biomeNames[biome] || "Unknown";
      if (this.statsText) {
        this.statsText.setProperties({
          text: "Score: " + score + "\nKills: " + kills + "\nLevel: " + level + "\nBiome: " + biomeName
        });
      }
      this.gameoverRoot.setProperties({ visibility: "visible" });
    } else {
      this.gameoverRoot.setProperties({ visibility: "hidden" });
    }
  }

  const currentBiome = erth.store.get("sv_biome") || 0;
  if (currentBiome !== this.lastBiome && state === "playing") {
    const biomeNames = ["Woodlands", "Desert", "Arctic", "Volcanic", "Rosebud"];
    const biomeName = biomeNames[currentBiome] || "Unknown";
    if (this.transitionText) {
      this.transitionText.setProperties({ text: "Entering: " + biomeName });
    }
    if (this.transitionRoot) {
      this.transitionRoot.setProperties({ visibility: "visible" });
    }
    this.transitionTimer = this.getAttribute("transitionDuration");
    this.lastBiome = currentBiome;
  }

  if (this.transitionTimer > 0) {
    this.transitionTimer -= dt;
    if (this.transitionTimer <= 0 && this.transitionRoot) {
      this.transitionRoot.setProperties({ visibility: "hidden" });
    }
  }

  UIKitPointerEvents.update(dt);
};

this.dispose = function() {
  if (this.welcomeRoot) {
    if (this.rootsRegistered) UIKitPointerEvents.unregisterRoot(this.welcomeRoot);
    if (this.welcomeRoot.parent) this.welcomeRoot.parent.remove(this.welcomeRoot);
    this.welcomeRoot.dispose();
  }
  if (this.gameoverRoot) {
    if (this.rootsRegistered) UIKitPointerEvents.unregisterRoot(this.gameoverRoot);
    if (this.gameoverRoot.parent) this.gameoverRoot.parent.remove(this.gameoverRoot);
    this.gameoverRoot.dispose();
  }
  if (this.transitionRoot) {
    if (this.transitionRoot.parent) this.transitionRoot.parent.remove(this.transitionRoot);
    this.transitionRoot.dispose();
  }
  UIKitPointerEvents.deinitialize();
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
