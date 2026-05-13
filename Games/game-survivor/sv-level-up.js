let game;
let erth;
let levelUpRoot;
let ui = {};
let isShowing = false;
let rootParented = false;
let viewportWidth = 0;
let viewportHeight = 0;
let uiScale = 1;
let cardWidth = 220;
let cardHeight = 250;
let cardGap = 16;
let modalWidth = 820;
let modalHeight = 500;
let isMobileLayout = false;
const MOBILE_UI_MAX_WIDTH = 768;
const MOBILE_UI_SCALE = 0.4;
const LEVELUP_THEME = {
  overlay: 0x000000,
  modalBg: "rgba(0, 0, 0, 0.975)",
  modalBorder: 0xc46bff,
  title: 0xffb347,
  subtitle: 0x1cf2b0,
  subhint: 0x9ea8cb,
  bodyText: 0xd8d4e3,
  hintText: 0x9ea8cb,
  effectBase: 0xcce3b4
};
const UPGRADE_COST = { coin: 10, iron: 20, wood: 10 };
/** Upgrade card icon/emoji: 30% smaller than prior base sizes. */
const CARD_ICON_SIZE_MULT = 0.7;

this.init = function(_game) {
  game = _game;
  erth = this.erth;
};

this.onStart = function() {
  UIKitPointerEvents.initialize(game);

  levelUpRoot = new UIKit.Fullscreen(game.renderer, {
    visibility: "hidden"
  });
  levelUpRoot.name = "LevelUp.Root";
  ensureRootParented();
  UIKitPointerEvents.registerRoot(levelUpRoot); // @check-ok — root already parented via ensureRootParented() above

  buildStaticLayout();
};

this.update = function(deltaTime) {
  UIKitPointerEvents.update();
  ensureRootParented();
  applyResponsiveLayout(false);

  const state = erth.store.get("sv_state");

  if (state === "levelUp" && !isShowing) {
    showLevelUpUI();
  } else if (state !== "levelUp" && isShowing) {
    hideLevelUpUI();
  }
};

function ensureRootParented() {
  if (!levelUpRoot || !game || !game.uiCamera || rootParented) return;
  game.uiCamera.add(levelUpRoot);
  rootParented = true;
}

function buildStaticLayout() {
  ui.modal = new UIKit.Container({
    name: "LevelUpModal",
    positionType: "absolute",
    positionLeft: 0,
    positionTop: 0,
    width: 820,
    height: 500,
    backgroundColor: LEVELUP_THEME.modalBg,
    backgroundOpacity: 1,
    visibility: "visible",
    borderWidth: 4,
    borderColor: new THREE.Color(LEVELUP_THEME.modalBorder),
    borderRadius: 14
  });
  ui.modal.name = "LevelUp.Modal";
  levelUpRoot.add(ui.modal);

  ui.title = new UIKit.Text({
    text: "LEVEL UP!",
    fontSize: 64,
    color: new THREE.Color(LEVELUP_THEME.title),
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 410,
    positionTop: 24,
    anchorX: "center"
  });
  ui.title.name = "LevelUp.Title";
  ui.modal.add(ui.title);

  ui.levelText = new UIKit.Text({
    text: "Level 2",
    fontSize: 40,
    color: new THREE.Color(LEVELUP_THEME.subtitle),
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 410,
    positionTop: 84,
    anchorX: "center"
  });
  ui.levelText.name = "LevelUp.Level";
  ui.modal.add(ui.levelText);

  ui.subtitle = new UIKit.Text({
    text: "Choose an upgrade",
    fontSize: 18,
    color: new THREE.Color(LEVELUP_THEME.subhint),
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 410,
    positionTop: 122,
    anchorX: "center"
  });
  ui.subtitle.name = "LevelUp.Subtitle";
  ui.modal.add(ui.subtitle);

  ui.cardsRow = new UIKit.Container({
    name: "LevelUpCardsRow",
    positionType: "absolute",
    positionLeft: 410,
    positionTop: 156,
    width: 720,
    height: 250,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
    visibility: "visible",
    anchorX: "center"
  });
  ui.cardsRow.name = "LevelUp.CardsRow";
  ui.modal.add(ui.cardsRow);

  ui.hint = new UIKit.Text({
    text: "",
    fontSize: 16,
    color: new THREE.Color(LEVELUP_THEME.hintText),
    visibility: "visible",
    positionType: "absolute",
    positionLeft: 410,
    positionTop: 420,
    anchorX: "center"
  });
  ui.hint.name = "LevelUp.Hint";
  ui.modal.add(ui.hint);

  ui.passButton = new UIKit.Container({
    name: "LevelUp.PassButton",
    positionType: "absolute",
    positionLeft: 410,
    positionTop: 450,
    width: 120,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: new THREE.Color(0x2e333f),
    backgroundOpacity: 0.92,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: new THREE.Color(0x70798f),
    visibility: "visible",
    anchorX: "center",
    onClick: function() {
      erth.store.set("sv_state", "playing");
    }
  });
  ui.modal.add(ui.passButton);

  ui.passText = new UIKit.Text({
    text: "PASS",
    fontSize: 22,
    color: new THREE.Color(0xdfe4f2),
    visibility: "visible"
  });
  ui.passButton.add(ui.passText);

  applyResponsiveLayout(true);
}

function getCardTheme(category) {
  if (category === "character") {
    return {
      border: 0x7cc7ff,
      title: 0x7ac9ff,
      background: "rgba(2, 5, 9, 0.97)",
      effect: 0xa4dcff
    };
  }
  if (category === "gun") {
    return {
      border: 0xffd77d,
      title: 0xffbd6c,
      background: "rgba(8, 5, 3, 0.97)",
      effect: 0xffd6a2
    };
  }
  return {
    border: 0xffb8ff,
    title: 0xffbd6c,
    background: "rgba(6, 4, 9, 0.97)",
    effect: 0xf4d2ff
  };
}

function getUpgrades() {
  return [
    // Character stats (green)
    { id: "maxHealth", name: "Vitality", desc: "Increase maximum health and heal", icon: "❤", category: "character", effect: "+30 Max HP & Full Heal" },
    { id: "healthRegen", name: "Regeneration", desc: "Slowly regenerate health over time", icon: "🔄", category: "character", effect: "+2 HP/s Regen" },
    { id: "moveSpeed", name: "Swift Feet", desc: "Move faster to dodge enemies", icon: "👟", category: "character", effect: "+10% Move Speed" },
    { id: "armor", name: "Tough Skin", desc: "Reduce incoming damage", icon: "🛡", category: "character", effect: "+1 Armor" },
    { id: "punchSpeed", name: "Rapid Punch", desc: "Punch more frequently", icon: "👊", category: "character", effect: "+20% Punch Speed" },

    // Gun stats (blue)
    { id: "fireRate", name: "Rapid Fire", desc: "Increase your shooting speed", icon: "🔫", category: "gun", effect: "+20% Fire Rate" },
    { id: "shootRange", name: "Eagle Eye", desc: "Target enemies from greater distance", icon: "🎯", category: "gun", effect: "+3 Shoot Range" },
    { id: "bulletSpeed", name: "Velocity Rounds", desc: "Bullets travel faster", icon: "🚀", category: "gun", effect: "+6 Bullet Speed" },
    { id: "bulletDamage", name: "Heavy Rounds", desc: "Each bullet hits harder", icon: "💥", category: "gun", effect: "+1 Bullet Damage" },

    // Weapon unlocks (purple)
    { id: "multiShot", name: "Multi-Shot", desc: "Fire 3 bullets at 3 different targets", icon: "🧿", category: "weapon", effect: "Shoot 3 targets at once" },
    { id: "lightningFork", name: "Lightning Fork", desc: "Unleash chain lightning every 5 seconds", icon: "⚡", category: "weapon", effect: "Strikes 3 enemies, 3 dmg each" },
    { id: "missile", name: "Missile", desc: "Launch homing missiles at enemies", icon: "🚀", category: "weapon", effect: "Fires every 5s, 3 AOE damage" },
    { id: "laserBeam", name: "Laser Beam", desc: "Fire a devastating beam through all enemies", icon: "🔆", category: "weapon", effect: "Fires every 5s, 3 dmg per enemy" },
    { id: "chaosOrb", name: "Chaos Orb", desc: "Launch a dark homing orb that explodes", icon: "🌑", category: "weapon", effect: "1 hit + 3 AOE explosion" }
  ];
}

function getResourceBalances() {
  return {
    coin: Number(erth.store.get("sv_coin") || 0),
    iron: Number(erth.store.get("sv_iron") || 0),
    wood: Number(erth.store.get("sv_wood") || 0)
  };
}

function canAffordUpgrade(cost, balances) {
  return balances.coin >= cost.coin && balances.iron >= cost.iron && balances.wood >= cost.wood;
}

function buildMissingCostText(cost, balances) {
  const missing = [];
  if (balances.coin < cost.coin) missing.push("coins");
  if (balances.iron < cost.iron) missing.push("iron");
  if (balances.wood < cost.wood) missing.push("wood");
  if (missing.length === 0) return "";
  return "Not enough " + missing.join(", ");
}

function showLevelUpUI() {
  isShowing = true;
  applyResponsiveLayout(true);

  const allUpgrades = getUpgrades();
  const availableUpgrades = allUpgrades.filter(function(u) {
    if (u.category !== "weapon") return true;
    const unlocked = erth.store.get("sv_" + u.id);
    return !unlocked;
  });

  const shuffled = [...availableUpgrades].sort(function() { return Math.random() - 0.5; });
  const choices = shuffled.slice(0, 3);

  clearCards();

  // Subtitle with level number
  const currentLevel = erth.store.get("sv_level") || 1;
  if (ui.levelText) ui.levelText.setProperties({ text: "Level " + currentLevel });

  choices.forEach(function(upgrade) {
    const theme = getCardTheme(upgrade.category);
    const balances = getResourceBalances();
    const canAfford = canAffordUpgrade(UPGRADE_COST, balances);
    const missingCostText = buildMissingCostText(UPGRADE_COST, balances);

    // Card background
    const card = new UIKit.Container({
      name: "Card_" + upgrade.id,
      width: cardWidth,
      height: cardHeight,
      backgroundColor: theme.background,
      backgroundOpacity: 1,
      borderRadius: 12,
      borderWidth: 4,
      borderColor: new THREE.Color(theme.border),
      padding: 16,
      flexDirection: "column",
      justifyContent: "flex-start",
      alignItems: "center",
      visibility: "visible",
      onClick: function() {
        if (!canAffordUpgrade(UPGRADE_COST, getResourceBalances())) return;
        handleUpgradeClick(upgrade.id);
      }
    });
    card.name = "LevelUp.Card." + upgrade.id;
    ui.cardsRow.add(card);

    // Category label
    const catLabel = new UIKit.Text({
      text: upgrade.category.toUpperCase(),
      fontSize: Math.round(11 * uiScale),
      color: new THREE.Color(theme.title),
      marginBottom: Math.round(16 * uiScale),
      visibility: "visible"
    });
    catLabel.name = "LevelUp.CardLabel." + upgrade.id;
    card.add(catLabel);

    // Icon
    const icon = new UIKit.Text({
      text: upgrade.icon,
      fontSize: Math.round(54 * CARD_ICON_SIZE_MULT * uiScale),
      color: new THREE.Color(LEVELUP_THEME.title),
      marginBottom: Math.round(12 * uiScale),
      visibility: "visible"
    });
    icon.name = "LevelUp.CardIcon." + upgrade.id;
    card.add(icon);

    // Name
    const nameText = new UIKit.Text({
      text: upgrade.name,
      fontSize: Math.round(24 * uiScale),
      color: new THREE.Color(theme.title),
      textAlign: "center",
      marginBottom: Math.round(12 * uiScale),
      visibility: "visible"
    });
    nameText.name = "LevelUp.CardTitle." + upgrade.id;
    card.add(nameText);

    // Description
    const desc = new UIKit.Text({
      text: upgrade.desc,
      fontSize: Math.round(14 * uiScale),
      color: new THREE.Color(LEVELUP_THEME.bodyText),
      textAlign: "center",
      marginBottom: Math.round(16 * uiScale),
      visibility: "visible"
    });
    desc.name = "LevelUp.CardDesc." + upgrade.id;
    card.add(desc);

    // Effect
    const effect = new UIKit.Text({
      text: upgrade.effect,
      fontSize: Math.round(12 * uiScale),
      color: new THREE.Color(theme.effect),
      textAlign: "center",
      marginBottom: Math.round(10 * uiScale),
      visibility: "visible"
    });
    effect.name = "LevelUp.CardEffect." + upgrade.id;
    card.add(effect);

    const costLabel = new UIKit.Text({
      text: "COST",
      fontSize: Math.round(10 * uiScale),
      color: new THREE.Color(0x7f8799),
      visibility: "visible"
    });
    card.add(costLabel);

    const costText = new UIKit.Text({
      text: "💰 10   ⛏ 20   🌲 10",
      fontSize: Math.round(11 * uiScale),
      color: new THREE.Color(canAfford ? 0xc7d0df : 0x8b93a4),
      visibility: "visible"
    });
    card.add(costText);

    const notEnoughText = new UIKit.Text({
      text: canAfford ? "" : missingCostText,
      fontSize: Math.round(10 * uiScale),
      color: new THREE.Color(0xff4343),
      fontWeight: "bold",
      textAlign: "center",
      visibility: "visible",
      marginTop: Math.round(4 * uiScale)
    });
    card.add(notEnoughText);

    if (!canAfford) {
      card.setProperties({
        backgroundOpacity: 0.8,
        borderColor: new THREE.Color(0x7c2f2f)
      });
    }
  });

  levelUpRoot.setProperties({ visibility: "visible" });
}

function clearCards() {
  if (!ui.cardsRow) return;
  while (ui.cardsRow.children.length > 0) {
    const child = ui.cardsRow.children[0];
    ui.cardsRow.remove(child);
    child.dispose();
  }
}

function applyResponsiveLayout(force) {
  if (!game || !game.renderer || !ui.modal) return;
  const size = game.renderer.getSize(new THREE.Vector2());
  const w = Math.max(1, Math.floor(size.x));
  const h = Math.max(1, Math.floor(size.y));
  if (!force && w === viewportWidth && h === viewportHeight) return;

  viewportWidth = w;
  viewportHeight = h;

  const touchCapable = (typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0) || (typeof window !== "undefined" && ("ontouchstart" in window));
  const coarsePointer = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
  const mobileUa = /iPhone|iPad|iPod|Android|Mobile|CriOS|FxiOS/i.test(ua);
  const isMobile = (typeof window !== "undefined" && window.innerWidth <= MOBILE_UI_MAX_WIDTH) || (touchCapable && (coarsePointer || mobileUa));
  isMobileLayout = !!isMobile;
  const baseScale = Math.max(0.92, Math.min(1.0, Math.min(w / 1920, h / 1080)));
  uiScale = isMobile ? Math.max(0.28, baseScale * MOBILE_UI_SCALE) : baseScale;
  if (isMobile) {
    modalWidth = Math.round(Math.min(w - 24, 360));
    modalHeight = Math.round(Math.min(h - 24, 300));
    cardGap = Math.max(4, Math.round(8 * uiScale));
    const innerWidth = modalWidth - 18;
    const rawCardWidth = Math.floor((innerWidth - cardGap * 2) / 3);
    cardWidth = Math.max(56, Math.min(96, rawCardWidth));
    cardHeight = Math.round(Math.max(88, Math.min(120, cardWidth * 1.2)));
  } else {
    modalWidth = Math.round(Math.min(800, w - 100));
    modalHeight = Math.round(Math.min(540, h - 90));
    cardGap = Math.round(14 * uiScale);
    const innerWidth = modalWidth - Math.round(72 * uiScale);
    const rawCardWidth = Math.floor((innerWidth - cardGap * 2) / 3);
    cardWidth = Math.max(175, Math.min(205, rawCardWidth));
    cardHeight = Math.round(Math.max(220, Math.min(270, cardWidth * 1.25)));
  }

  const cardsTotalWidth = cardWidth * 3 + cardGap * 2;
  const modalLeft = Math.round((w - modalWidth) / 2);
  const modalTop = Math.round((h - modalHeight) / 2);
  const titleTop = isMobile ? 8 : Math.round(22 * uiScale);
  const levelTop = isMobile ? 32 : Math.round(84 * uiScale);
  const subtitleTop = isMobile ? 48 : Math.round(126 * uiScale);
  const cardsTop = isMobile ? 66 : Math.round(162 * uiScale);
  const hintTop = cardsTop + cardHeight + (isMobile ? 4 : Math.round(8 * uiScale));
  const passTop = hintTop + (isMobile ? 4 : Math.round(12 * uiScale));
  const hintWidthGuess = Math.round(160 * uiScale);
  const passWidth = isMobile ? 110 : Math.round(112 * uiScale);
  const passHeight = isMobile ? 34 : Math.round(42 * uiScale);
  const passTopClamped = Math.min(passTop, modalHeight - passHeight - (isMobile ? 8 : 0));
  const centeredCardsLeft = Math.max(14, Math.round((modalWidth - cardsTotalWidth) / 2));

  ui.modal.setProperties({
    width: modalWidth,
    height: modalHeight,
    positionLeft: modalLeft,
    positionTop: modalTop
  });
  ui.title.setProperties({
    positionLeft: 0,
    width: modalWidth,
    positionTop: titleTop,
    textAlign: "center",
    fontSize: isMobile ? 20 : Math.round(54 * uiScale)
  });
  if (ui.levelText) {
    ui.levelText.setProperties({
      positionLeft: 0,
      width: modalWidth,
      positionTop: levelTop,
      textAlign: "center",
      fontSize: isMobile ? 11 : Math.round(20 * uiScale)
    });
  }
  ui.subtitle.setProperties({
    positionLeft: 0,
    width: modalWidth,
    positionTop: subtitleTop,
    textAlign: "center",
    fontSize: isMobile ? 8 : Math.round(14 * uiScale)
  });
  ui.cardsRow.setProperties({
    positionLeft: centeredCardsLeft,
    positionTop: cardsTop,
    width: cardsTotalWidth,
    height: cardHeight
  });
  ui.hint.setProperties({
    positionLeft: 0,
    width: modalWidth,
    positionTop: hintTop,
    textAlign: "center",
    fontSize: isMobile ? Math.round(8 * uiScale) : Math.round(14 * uiScale)
  });
  if (ui.passButton) {
    ui.passButton.setProperties({
      positionLeft: Math.round((modalWidth - passWidth) / 2),
      positionTop: passTopClamped,
      width: isMobile ? passWidth : Math.round(122 * uiScale),
      height: passHeight
    });
  }
  if (ui.passText) {
    ui.passText.setProperties({
      textAlign: "center",
      fontSize: isMobile ? 14 : Math.round(20 * uiScale)
    });
  }

  relayoutVisibleCards();
}

function relayoutVisibleCards() {
  if (!ui.cardsRow || ui.cardsRow.children.length === 0) return;

  for (let i = 0; i < ui.cardsRow.children.length; i++) {
    const card = ui.cardsRow.children[i];
    card.setProperties({
      width: cardWidth,
      height: cardHeight,
      padding: Math.round(16 * uiScale)
    });

    if (!card.children || card.children.length < 7) continue;

    card.children[0].setProperties({
      fontSize: isMobileLayout ? Math.round(7 * uiScale) : Math.round(11 * uiScale),
      marginBottom: isMobileLayout ? Math.round(4 * uiScale) : Math.round(16 * uiScale)
    });
    card.children[1].setProperties({
      fontSize: isMobileLayout
        ? Math.round(18 * CARD_ICON_SIZE_MULT * uiScale)
        : Math.round(54 * CARD_ICON_SIZE_MULT * uiScale),
      marginBottom: isMobileLayout ? Math.round(4 * uiScale) : Math.round(12 * uiScale)
    });
    card.children[2].setProperties({
      fontSize: isMobileLayout ? Math.round(9 * uiScale) : Math.round(24 * uiScale),
      marginBottom: isMobileLayout ? Math.round(4 * uiScale) : Math.round(12 * uiScale)
    });
    card.children[3].setProperties({
      fontSize: isMobileLayout ? Math.round(7 * uiScale) : Math.round(14 * uiScale),
      marginBottom: isMobileLayout ? Math.round(4 * uiScale) : Math.round(16 * uiScale)
    });
    card.children[4].setProperties({
      fontSize: isMobileLayout ? Math.round(7 * uiScale) : Math.round(12 * uiScale),
      marginBottom: isMobileLayout ? Math.round(2 * uiScale) : Math.round(10 * uiScale)
    });
    card.children[5].setProperties({
      fontSize: isMobileLayout ? Math.round(6 * uiScale) : Math.round(10 * uiScale)
    });
    card.children[6].setProperties({
      fontSize: isMobileLayout ? Math.round(6 * uiScale) : Math.round(11 * uiScale)
    });
    if (card.children[7]) {
      card.children[7].setProperties({
        fontSize: isMobileLayout ? Math.round(6 * uiScale) : Math.round(10 * uiScale),
        marginTop: isMobileLayout ? Math.round(1 * uiScale) : Math.round(4 * uiScale)
      });
    }
  }
}

function hideLevelUpUI() {
  isShowing = false;
  clearCards();
  levelUpRoot.setProperties({ visibility: "hidden" });
}

function handleUpgradeClick(upgradeId) {
  const balances = getResourceBalances();
  if (!canAffordUpgrade(UPGRADE_COST, balances)) {
    return;
  }
  erth.store.set("sv_coin", Math.max(0, balances.coin - UPGRADE_COST.coin));
  erth.store.set("sv_iron", Math.max(0, balances.iron - UPGRADE_COST.iron));
  erth.store.set("sv_wood", Math.max(0, balances.wood - UPGRADE_COST.wood));

  const upgrades = getUpgrades();
  const pickedUpgrade = upgrades.find(function(u) { return u.id === upgradeId; });
  const counts = erth.store.get("sv_upgradeCounts") || {};
  counts[upgradeId] = (counts[upgradeId] || 0) + 1;
  erth.store.set("sv_upgradeCounts", counts);

  if (pickedUpgrade && pickedUpgrade.icon) {
    const icons = erth.store.get("sv_upgradeIcons") || {};
    icons[upgradeId] = pickedUpgrade.icon;
    erth.store.set("sv_upgradeIcons", icons);
  }

  // Apply upgrade based on ID
  switch (upgradeId) {
    case "maxHealth":
      const maxHp = erth.store.get("sv_playerMaxHealth") || 100;
      erth.store.set("sv_playerMaxHealth", maxHp + 30);
      erth.store.set("sv_playerHealth", maxHp + 30);
      break;
    case "healthRegen":
      const regenRate = erth.store.get("sv_regenRate") || 0;
      erth.store.set("sv_regenRate", regenRate + 2);
      break;
    case "moveSpeed":
      const moveBonus = erth.store.get("sv_moveSpeedBonus") || 0;
      erth.store.set("sv_moveSpeedBonus", moveBonus + 0.1);
      break;
    case "armor":
      const armor = erth.store.get("sv_armor") || 0;
      erth.store.set("sv_armor", armor + 1);
      break;
    case "punchSpeed":
      const punchSpeed = erth.store.get("sv_punchSpeedBonus") || 0;
      erth.store.set("sv_punchSpeedBonus", punchSpeed + 0.2);
      break;
    case "fireRate":
      const fireRate = erth.store.get("sv_fireRateBonus") || 0;
      erth.store.set("sv_fireRateBonus", fireRate + 0.2);
      erth.store.set("sv_forceInstantShot", true);
      break;
    case "shootRange":
      const shootRangeBonus = erth.store.get("sv_shootRangeBonus") ?? erth.store.get("sv_shootRange") ?? 0;
      erth.store.set("sv_shootRangeBonus", shootRangeBonus + 3);
      break;
    case "bulletSpeed":
      const bulletSpeed = erth.store.get("sv_bulletSpeedBonus") || 0;
      erth.store.set("sv_bulletSpeedBonus", bulletSpeed + 6);
      break;
    case "bulletDamage":
      const bulletDmg = erth.store.get("sv_bulletDamageBonus") || 0;
      erth.store.set("sv_bulletDamageBonus", bulletDmg + 1);
      break;
    case "multiShot":
      erth.store.set("sv_multiShot", true);
      break;
    case "lightningFork":
      erth.store.set("sv_lightningFork", true);
      break;
    case "missile":
      erth.store.set("sv_missile", true);
      break;
    case "laserBeam":
      erth.store.set("sv_laserBeam", true);
      break;
    case "chaosOrb":
      erth.store.set("sv_chaosOrb", true);
      break;
  }

  erth.store.set("sv_state", "playing");
}

this.dispose = function() {
  if (levelUpRoot) {
    clearCards();
    UIKitPointerEvents.unregisterRoot(levelUpRoot);
    if (levelUpRoot.parent) {
      levelUpRoot.parent.remove(levelUpRoot);
    }
    levelUpRoot.dispose();
    levelUpRoot = null;
    rootParented = false;
  }
  UIKitPointerEvents.deinitialize();
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
