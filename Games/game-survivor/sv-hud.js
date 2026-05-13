let game;
let ui = {};
let rootParented = false;
let previousBiome = 0;
let biomeDisplayTimer = 0;
let lastState = null;
let viewportWidth = 0;
let viewportHeight = 0;
let barMaxWidth = 272;
let upgradeCacheSignature = "";
const MOBILE_UI_MAX_WIDTH = 768;
const MOBILE_UI_SCALE = 0.4;
const HUD_THEME = {
  panelBg: "rgba(1, 4, 6, 0.98)",
  panelBorder: "#71ffd9",
  panelInner: "rgba(7, 16, 20, 0.98)",
  textPrimary: "#f7fbff",
  textMuted: "#c8d6e6",
  healthGood: "#26ff8f",
  healthWarn: "#ffd45c",
  healthBad: "#ff5e62",
  xpFill: "#ffb14a",
  xpLabel: "#ffd07f",
  scoreAccent: "#f0f4ff",
  warning: "#ffb14a",
  bossAccent: "#ff9d53",
  biomeAccent: "#00ffbf"
};

function isMobileUi() {
  if (typeof window === "undefined") return false;
  const touchCapable = (typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0) || ("ontouchstart" in window);
  const coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
  const mobileUa = /iPhone|iPad|iPod|Android|Mobile|CriOS|FxiOS/i.test(ua);
  return window.innerWidth <= MOBILE_UI_MAX_WIDTH || (touchCapable && (coarsePointer || mobileUa));
}

this.init = function(_game) {
  game = _game;

  // Root must be Fullscreen to receive viewport sizing from the renderer
  ui.root = new UIKit.Fullscreen(game.renderer, {
    visibility: "hidden"
  });
  ui.root.name = "HUD.Root";
  ensureRootParented();

  UIKitPointerEvents.initialize(game);
  UIKitPointerEvents.registerRoot(ui.root); // @check-ok — root already parented via ensureRootParented() above

  // === TOP LEFT: Health, HP text, XP, Level/Biome ===
  ui.topLeft = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 20,
    positionTop: 20,
    width: 350,
    height: 196,
    backgroundColor: "rgba(1, 5, 4, 0.98)",
    borderRadius: 12,
    borderWidth: 4,
    borderColor: "#c46bff",
    padding: 14
  });
  ui.topLeft.name = "HUD.TopLeftPanel";
  ui.root.add(ui.topLeft);

  // Health label
  ui.healthLabel = new UIKit.Text({
    visibility: "visible",
    text: "HP: 10/10",
    fontSize: 24,
    color: HUD_THEME.textPrimary,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0
  });
  ui.healthLabel.name = "HUD.HealthLabel";
  ui.topLeft.add(ui.healthLabel);

  // Health bar background
  ui.healthBarBg = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 44,
    width: 276,
    height: 22,
    backgroundColor: HUD_THEME.panelInner,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(180, 186, 212, 0.45)"
  });
  ui.healthBarBg.name = "HUD.HealthBarBg";
  ui.topLeft.add(ui.healthBarBg);

  // Health bar fill (color changes based on HP%)
  ui.healthBar = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 1,
    positionTop: 0,
    width: barMaxWidth,
    height: 18,
    backgroundColor: HUD_THEME.healthGood,
    borderRadius: 4
  });
  ui.healthBar.name = "HUD.HealthBar";
  ui.healthBarBg.add(ui.healthBar);

  // HP text (e.g. "85 / 100")
  ui.hpText = new UIKit.Text({
    visibility: "visible",
    text: "Score: 0",
    fontSize: 18,
    color: HUD_THEME.textPrimary,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 74
  });
  ui.hpText.name = "HUD.HealthValue";
  ui.topLeft.add(ui.hpText);

  // XP label
  ui.xpLabel = new UIKit.Text({
    visibility: "hidden",
    text: "Level 1",
    fontSize: 16,
    color: HUD_THEME.xpLabel,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 146
  });
  ui.xpLabel.name = "HUD.XpLabel";
  ui.topLeft.add(ui.xpLabel);

  ui.xpValueText = new UIKit.Text({
    visibility: "visible",
    text: "0/100 XP",
    fontSize: 16,
    color: HUD_THEME.xpFill,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 102,
    width: 260
  });
  ui.xpValueText.name = "HUD.XpValueText";
  ui.topLeft.add(ui.xpValueText);

  // XP bar background
  ui.xpBarBg = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 128,
    width: 276,
    height: 18,
    backgroundColor: HUD_THEME.panelInner,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 177, 74, 0.75)"
  });
  ui.xpBarBg.name = "HUD.XpBarBg";
  ui.topLeft.add(ui.xpBarBg);

  // XP bar fill
  ui.xpBar = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 1,
    positionTop: 0,
    width: 0,
    height: 14,
    backgroundColor: HUD_THEME.xpFill,
    borderRadius: 4
  });
  ui.xpBar.name = "HUD.XpBar";
  ui.xpBarBg.add(ui.xpBar);

  // Level text
  ui.levelText = new UIKit.Text({
    visibility: "visible",
    text: "Level 1: Woodlands",
    fontSize: 18,
    color: HUD_THEME.biomeAccent,
    fontWeight: "bold",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 158
  });
  ui.levelText.name = "HUD.LevelText";
  ui.topLeft.add(ui.levelText);

  // Biome name
  ui.biomeText = new UIKit.Text({
    visibility: "hidden",
    text: "",
    fontSize: 16,
    color: HUD_THEME.xpLabel,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 170
  });
  ui.biomeText.name = "HUD.BiomeText";
  ui.topLeft.add(ui.biomeText);

  // === TOP RIGHT: Score ===
  ui.topRight = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionRight: 20,
    positionTop: 20,
    width: 198,
    height: 154,
    backgroundColor: "rgba(1, 5, 4, 0.98)",
    borderRadius: 10,
    borderWidth: 4,
    borderColor: HUD_THEME.panelBorder,
    padding: 10
  });
  ui.topRight.name = "HUD.InventoryPanel";
  ui.root.add(ui.topRight);

  ui.scoreLabel = new UIKit.Text({
    visibility: "visible",
    text: "INVENTORY",
    fontSize: 26,
    color: HUD_THEME.panelBorder,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0
  });
  ui.scoreLabel.name = "HUD.ScoreLabel";
  ui.topRight.add(ui.scoreLabel);

  ui.scoreText = new UIKit.Text({
    visibility: "visible",
    text: "🌕 Coins: 20\n🪨 Iron: 20\n🪵 Wood: 20",
    fontSize: 18,
    color: HUD_THEME.scoreAccent,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 48
  });
  ui.scoreText.name = "HUD.ScoreText";
  ui.topRight.add(ui.scoreText);

  // === TOP RIGHT (below inventory): Enemy count + speed warning ===
  ui.bottomRight = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionRight: 20,
    positionTop: 182,
    width: 198,
    height: 74,
    backgroundColor: "rgba(4, 7, 6, 0.98)",
    borderRadius: 10,
    borderWidth: 4,
    borderColor: "#ffd86a",
    padding: 10
  });
  ui.bottomRight.name = "HUD.StatusPanel";
  ui.root.add(ui.bottomRight);

  ui.threatLabel = new UIKit.Text({
    visibility: "visible",
    text: "",
    fontSize: 1,
    color: HUD_THEME.textMuted,
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0
  });
  ui.threatLabel.name = "HUD.ThreatLabel";
  ui.bottomRight.add(ui.threatLabel);

  ui.enemyCountText = new UIKit.Text({
    visibility: "visible",
    text: "👾 Enemies: 1",
    fontSize: 14,
    color: "#f4f7ff",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 38
  });
  ui.enemyCountText.name = "HUD.EnemyCountText";
  ui.bottomRight.add(ui.enemyCountText);

  ui.speedWarning = new UIKit.Text({
    visibility: "visible",
    text: "⚡ Speed: 100%",
    fontSize: 16,
    color: "#ffb11f",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 10
  });
  ui.speedWarning.name = "HUD.SpeedText";
  ui.bottomRight.add(ui.speedWarning);

  // === BIOME NOTIFICATION (center, initially hidden) ===
  ui.biomeNotif = new UIKit.Container({
    visibility: "hidden",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0,
    width: 520,
    height: 96,
    backgroundColor: "rgba(19, 21, 32, 0.94)",
    borderRadius: 16,
    borderWidth: 3,
    borderColor: HUD_THEME.biomeAccent,
    padding: 20,
    transformTranslateX: "0%",
    transformTranslateY: "0%"
  });
  ui.biomeNotif.name = "HUD.BiomeNotif";
  ui.root.add(ui.biomeNotif);

  ui.biomeNotifText = new UIKit.Text({
    visibility: "visible",
    text: "",
    fontSize: 34,
    color: HUD_THEME.biomeAccent,
    textAlign: "center",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0,
    width: 520,
    anchorX: "left"
  });
  ui.biomeNotifText.name = "HUD.BiomeNotifText";
  ui.biomeNotif.add(ui.biomeNotifText);

  // === BOTTOM CENTER: Chosen upgrade icons with stack counts ===
  ui.upgradeTray = new UIKit.Container({
    visibility: "visible",
    positionType: "absolute",
    positionLeft: "50%",
    positionTop: "97%",
    width: "auto",
    height: 70,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    transformTranslateX: "-50%",
    transformTranslateY: "-100%"
  });
  ui.upgradeTray.name = "HUD.UpgradeTray";
  ui.root.add(ui.upgradeTray);

  ui.upgradeTrayGroup = new UIKit.Container({
    visibility: "visible",
    width: "auto",
    height: "auto",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(185, 198, 225, 0.6)",
    backgroundColor: "rgba(3, 8, 14, 0.82)"
  });
  ui.upgradeTray.add(ui.upgradeTrayGroup);

  applyResponsiveLayout(true);
};

function ensureRootParented() {
  if (!ui.root || !game || !game.uiCamera || rootParented) return;
  game.uiCamera.add(ui.root);
  rootParented = true;
}

function renderUpgradeTray(erthStore) {
  if (!ui.upgradeTray) return;
  const trayGroup = ui.upgradeTrayGroup || ui.upgradeTray;
  const mobile = isMobileUi();
  const slotMin = mobile ? 32 : 81;
  const slotSize = Math.max(slotMin, Math.round(viewportHeight * (mobile ? 0.042 : 0.104)));
  const iconSize = Math.max(mobile ? 16 : 40, Math.round(slotSize * 0.52));
  const countSize = Math.max(mobile ? 10 : 22, Math.round(slotSize * 0.3));
  const counts = erthStore.get('sv_upgradeCounts') || {};
  const icons = erthStore.get('sv_upgradeIcons') || {};
  const entries = Object.keys(counts)
    .filter(function(id) { return counts[id] > 0; })
    .sort();
  const signature = JSON.stringify(entries.map(function(id) {
    return [id, counts[id], icons[id] || ""];
  }));
  if (signature === upgradeCacheSignature) return;
  upgradeCacheSignature = signature;

  while (trayGroup.children.length > 0) {
    const child = trayGroup.children[0];
    trayGroup.remove(child);
    child.dispose();
  }

  for (let i = 0; i < entries.length; i++) {
    const id = entries[i];
    const icon = icons[id] || "✨";
    const count = counts[id] || 1;

    const slot = new UIKit.Container({
      width: slotSize,
      height: slotSize,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: "rgba(185, 198, 225, 0.72)",
      backgroundColor: "rgba(4, 8, 14, 0.9)",
      justifyContent: "center",
      alignItems: "center"
    });
    trayGroup.add(slot);

    slot.add(new UIKit.Text({
      text: icon,
      fontSize: iconSize,
      color: "#f8fbff",
      visibility: "visible"
    }));

    slot.add(new UIKit.Text({
      text: String(count),
      fontSize: countSize,
      color: "#ffe07a",
      positionType: "absolute",
      positionLeft: Math.max(4, Math.round(slotSize * 0.1)),
      positionTop: Math.round(slotSize * 0.65),
      visibility: "visible"
    }));
  }
}

this.update = function(deltaTime) {
  UIKitPointerEvents.update();
  ensureRootParented();
  applyResponsiveLayout(false);

  const state = this.erth.store.get('sv_state');

  if (state !== lastState) {
    lastState = state;
  }

  // Show/hide HUD based on game state
  if (state === 'playing' || state === 'bossActive') {
    ui.root.setProperties({ visibility: "visible" });

    // Update health bar with color coding
    const health = this.erth.store.get('sv_playerHealth') || 100;
    const maxHealth = this.erth.store.get('sv_playerMaxHealth') || 100;
    const healthPct = Math.max(0, Math.min(1, health / maxHealth));
    ui.healthBar.setProperties({ width: barMaxWidth * healthPct });

    // Color-coded health: green > 60%, yellow 30-60%, red < 30%
    let healthColor = HUD_THEME.healthGood;
    if (healthPct < 0.3) {
      healthColor = HUD_THEME.healthBad;
    } else if (healthPct < 0.65) {
      healthColor = HUD_THEME.healthWarn;
    }
    ui.healthBar.setProperties({ backgroundColor: healthColor });

    // HP / score text
    ui.healthLabel.setProperties({ text: `HP: ${Math.ceil(health)}/${Math.ceil(maxHealth)}` });

    // Update XP bar
    const xp = this.erth.store.get('sv_xp') || 0;
    const xpNeeded = this.erth.store.get('sv_xpNeeded') || 100;
    const xpPct = Math.max(0, Math.min(1, xp / xpNeeded));
    ui.xpBar.setProperties({ width: barMaxWidth * xpPct });
    ui.xpValueText.setProperties({ text: `${Math.floor(xp)}/${Math.floor(xpNeeded)} XP` });

    // Update single combined level+biome line
    const level = this.erth.store.get('sv_level') || 1;

    // Update biome name (persistent in top-left)
    const currentBiome = this.erth.store.get('sv_biome') || 0;
    const biomeNames = ['', 'Woodlands', 'Desert', 'Arctic', 'Volcanic', 'Rosebud'];
    const biomeName = biomeNames[currentBiome] || `Biome ${currentBiome}`;
    ui.levelText.setProperties({ text: `Level ${level}: ${biomeName} Biome` });
    ui.biomeText.setProperties({ visibility: "hidden", text: "" });
    ui.xpLabel.setProperties({ visibility: "hidden", text: "" });

    // Update score
    const score = this.erth.store.get('sv_score') || 0;
    const coins = this.erth.store.get('sv_coin') || 0;
    const iron = this.erth.store.get('sv_iron') || 0;
    const wood = this.erth.store.get('sv_wood') || 0;
    ui.scoreText.setProperties({ text: `🌕 Coins:  ${coins}\n🪨 Iron:   ${iron}\n🪵 Wood:  ${wood}` });
    ui.hpText.setProperties({ text: `Score: ${score}` });

    // Update enemy count
    const enemyCount = this.erth.store.get('sv_enemyCount') || 0;
    ui.enemyCountText.setProperties({ text: `👾 Enemies: ${enemyCount}` });

    // Speed multiplier warning
    const speedMult = this.erth.store.get('sv_speedMultiplier') || 1;
    const moveSpeedBonus = this.erth.store.get('sv_moveSpeedBonus') || 0;
    const finalSpeedPct = Math.round((speedMult * (1 + moveSpeedBonus)) * 100);
    if (finalSpeedPct > 100) {
      ui.speedWarning.setProperties({
        visibility: "visible",
        text: `⚡ Speed: ${finalSpeedPct}%`,
        color: HUD_THEME.warning
      });
    } else {
      ui.speedWarning.setProperties({
        visibility: "visible",
        text: "⚡ Speed: 100%",
        color: HUD_THEME.textMuted
      });
    }

    renderUpgradeTray(this.erth.store);

    // Boss health/name shown overhead in world-space only.

    // Biome change notification (center popup)
    if (currentBiome !== previousBiome) {
      previousBiome = currentBiome;
      biomeDisplayTimer = 3.0;
      ui.biomeNotifText.setProperties({ text: biomeName.toUpperCase() });
      ui.biomeNotif.setProperties({ visibility: "visible" });
    }

    // Fade out biome notification
    if (biomeDisplayTimer > 0) {
      biomeDisplayTimer -= deltaTime;
      if (biomeDisplayTimer <= 0) {
        ui.biomeNotif.setProperties({ visibility: "hidden" });
      }
    }
  } else {
    ui.root.setProperties({ visibility: "hidden" });
    upgradeCacheSignature = "";
  }
};

function applyResponsiveLayout(force) {
  if (!game || !game.renderer || !ui.root) return;
  const size = game.renderer.getSize(new THREE.Vector2());
  const w = Math.max(1, Math.floor(size.x));
  const h = Math.max(1, Math.floor(size.y));
  if (!force && w === viewportWidth && h === viewportHeight) return;

  viewportWidth = w;
  viewportHeight = h;

  const baseScale = Math.max(0.9, Math.min(1.25, Math.min(w / 1920, h / 1080)));
  const mobile = isMobileUi();
  const scale = mobile ? Math.max(0.3, baseScale * MOBILE_UI_SCALE) : baseScale;
  const topPad = Math.round(24 * scale);
  const sidePad = Math.round(18 * scale);
  const bottomPad = Math.round(44 * scale);
  const topLeftWidth = Math.round(330 * scale);
  const topLeftHeight = Math.round(242 * scale);
  const innerX = Math.round(14 * scale);
  const innerY = Math.round(14 * scale);

  const barContentWidth = topLeftWidth - innerX * 2 - 4;
  barMaxWidth = Math.max(mobile ? 64 : 120, Math.round(barContentWidth * (mobile ? 0.72 : 0.9)));
  const barTrackWidth = barMaxWidth + 4;
  const barTrackHeight = Math.max(16, Math.round(20 * scale));
  const barFillHeight = barTrackHeight - 4;

  ui.topLeft.setProperties({
    positionLeft: sidePad,
    positionTop: topPad,
    width: topLeftWidth,
    height: topLeftHeight
  });
  ui.healthLabel.setProperties({
    positionLeft: innerX,
    positionTop: innerY,
    fontSize: Math.round(24 * scale)
  });
  ui.healthBarBg.setProperties({
    positionLeft: innerX,
    positionTop: innerY + Math.round(40 * scale),
    width: barTrackWidth,
    height: Math.round(22 * scale)
  });
  ui.healthBar.setProperties({
    width: barMaxWidth,
    height: Math.max(2, Math.round(22 * scale) - 2)
  });
  ui.hpText.setProperties({
    positionLeft: innerX,
    positionTop: innerY + Math.round(72 * scale),
    fontSize: Math.round(20 * scale)
  });
  ui.xpLabel.setProperties({ visibility: "hidden", text: "" });
  ui.xpValueText.setProperties({
    positionLeft: innerX,
    positionTop: innerY + Math.round(102 * scale),
    fontSize: Math.round(14 * scale),
    width: barTrackWidth
  });
  ui.xpBarBg.setProperties({
    positionLeft: innerX,
    positionTop: innerY + Math.round(128 * scale),
    width: barTrackWidth,
    height: Math.round(18 * scale)
  });
  ui.xpBar.setProperties({ height: Math.max(2, Math.round(18 * scale) - 2) });
  ui.levelText.setProperties({
    positionLeft: innerX,
    positionTop: innerY + Math.round(164 * scale),
    fontSize: Math.round(18 * scale),
    fontWeight: "bold"
  });
  ui.biomeText.setProperties({
    visibility: "hidden",
    positionLeft: innerX,
    positionTop: innerY + Math.round(182 * scale),
    fontSize: Math.round(16 * scale),
    color: HUD_THEME.xpLabel
  });

  const scoreWidth = Math.round(198 * scale);
  const scoreHeight = Math.round(154 * scale);
  ui.topRight.setProperties({
    positionRight: sidePad,
    positionTop: topPad,
    width: scoreWidth,
    height: scoreHeight
  });
  ui.scoreText.setProperties({
    positionLeft: Math.round(12 * scale),
    positionTop: Math.round(48 * scale),
    fontSize: Math.round(18 * scale)
  });
  ui.scoreLabel.setProperties({
    positionLeft: Math.round(12 * scale),
    positionTop: Math.round(6 * scale),
    fontSize: Math.round(26 * scale)
  });

  const bottomWidth = Math.round(198 * scale);
  const bottomHeight = Math.round(74 * scale);
  const threatTop = topPad + scoreHeight + Math.round(10 * scale);
  ui.bottomRight.setProperties({
    positionRight: sidePad,
    positionTop: threatTop,
    width: bottomWidth,
    height: bottomHeight
  });
  ui.enemyCountText.setProperties({
    positionLeft: Math.round(12 * scale),
    positionTop: Math.round(38 * scale),
    fontSize: Math.round(14 * scale)
  });
  ui.speedWarning.setProperties({
    positionLeft: Math.round(12 * scale),
    positionTop: Math.round(8 * scale),
    fontSize: Math.round(16 * scale)
  });
  ui.threatLabel.setProperties({
    positionLeft: Math.round(12 * scale),
    positionTop: Math.round(8 * scale),
    fontSize: 1
  });

  const biomeNotifScale = 0.5;
  const notifWidth = Math.round(Math.min(w - sidePad * 2, 520 * scale * biomeNotifScale));
  const notifHeight = Math.round(96 * scale * biomeNotifScale);
  const notifTop = Math.round(h * 0.05);
  const notifLeft = Math.round((w - notifWidth) / 2);
  ui.biomeNotif.setProperties({
    positionLeft: notifLeft,
    positionTop: notifTop,
    width: notifWidth,
    height: notifHeight,
    padding: Math.max(4, Math.round(20 * scale * biomeNotifScale)),
    borderRadius: Math.max(6, Math.round(16 * scale * biomeNotifScale))
  });
  ui.biomeNotifText.setProperties({
    positionLeft: 0,
    width: notifWidth,
    positionTop: Math.round((notifHeight - 34 * scale * biomeNotifScale) / 2 - 4),
    fontSize: isMobileUi()
      ? Math.max(7, Math.round(34 * scale * biomeNotifScale * 0.75))
      : Math.max(10, Math.round(34 * scale * biomeNotifScale))
  });

  ui.upgradeTray.setProperties({
    height: Math.round(102 * scale),
  });
  if (ui.upgradeTrayGroup) {
    ui.upgradeTrayGroup.setProperties({
      gap: Math.round(23 * scale),
      paddingLeft: Math.round(18 * scale),
      paddingRight: Math.round(18 * scale),
      paddingTop: Math.round(15 * scale),
      paddingBottom: Math.round(15 * scale)
    });
  }
}

this.dispose = function() {
  if (ui.root) {
    UIKitPointerEvents.unregisterRoot(ui.root);
    if (ui.root.parent) {
      ui.root.parent.remove(ui.root);
    }
    ui.root.dispose();
    rootParented = false;
  }
  UIKitPointerEvents.deinitialize();
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
