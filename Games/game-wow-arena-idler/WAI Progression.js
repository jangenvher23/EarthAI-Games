let game;
const registeredEvents = [];

this.init = function (_game) {
  game = _game;
  console.error("Progression");
};

this.onStart = function () {
  const store = this.erth.store;

  registeredEvents.push(EventBus.instance.subscribe("wai_prepareStartMatch", this.onPrepareStartMatchEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_spawnTeams:done", this.onTeamSpawned.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_matchEnd", this.onMatchEndEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("login.finished", this._onLoginSuccessEvent.bind(this)));

  // Initialize rating system
  // if (!store.get('wai_rating')) {
  //   store.set('wai_rating', this.getAttribute("startingRating") || 150);
  // }

  // if (!store.get('wai_peakRating')) {
  //   store.set('wai_peakRating', this.getAttribute("startingRating") || 150);
  // }

  // Initialize currency
  // if (!store.get('wai_honor')) {
  //   store.set('wai_honor', 0);
  // }
  // if (!store.get('wai_conquest')) {
  //   store.set('wai_conquest', 0);
  // }
  if (!store.get('wai_conquestCap')) {
    store.set('wai_conquestCap', 1000);
  }

  // Initialize win/loss stats
  if (!store.get('wai_wins')) {
    store.set('wai_wins', 0);
  }
  if (!store.get('wai_losses')) {
    store.set('wai_losses', 0);
  }
  if (!store.get('wai_winStreak')) {
    store.set('wai_winStreak', 0);
  }
  if (!store.get('wai_bestStreak')) {
    store.set('wai_bestStreak', 0);
  }

  // Initialize roster (default: Warrior, Priest, Mage)
  if (!store.get('wai_roster')) {
    store.set('wai_roster', ['warrior', 'priest', 'mage']);
  }

  // Initialize talent tree (9 talents, each 0-5 or 0-3 ranks)
  if (!store.get('wai_talents')) {
    store.set('wai_talents', {
      tal_damage: 0,
      tal_crit: 0,
      tal_execution: 0,
      tal_defense: 0,
      tal_cc_res: 0,
      tal_recovery: 0,
      tal_mana: 0,
      tal_cdr: 0,
      tal_efficiency: 0
    });
  }
  if (!store.get('wai_talentPoints')) {
    store.set('wai_talentPoints', 0);
  }

  // Initialize prestige
  if (!store.get('wai_prestige')) {
    store.set('wai_prestige', 0);
  }

  // Initialize match history
  if (!store.get('wai_matchHistory')) {
    store.set('wai_matchHistory', []);
  }

  // Initialize season history
  if (!store.get('wai_seasonHistory')) {
    store.set('wai_seasonHistory', []);
  }

  // Match flow state
  if (!store.get('wai_inMatch')) {
    store.set('wai_inMatch', false);
  }
};

this._onLoginSuccessEvent = function (event, data) {
  const store = this.erth.store;
  const defaultRating = this.getAttribute("startingRating") || 150;

  sendToBackend("api:gameProgress:get", {},
    function (response) {
      if (!response || !response.success) {
        console.error("[WAI] No game progress retrieved...", response);
        store.set("wai_rating", defaultRating);
        store.set("wai_honor", 0);
        store.set("wai_conquest", 0);
      } else {
        const _rating = response.data.ranking ?? defaultRating;
        const _honor = response.data.metadata.honor ?? 0;
        const _conquest = response.data.metadata.conquest ?? 0;
        const gear = response.data.metadata.gear ?? { weapon: 0, armor: 0, trinket: 0 };
        const conquestUpgrades = response.data.metadata.conquestUpgrades ?? {};

        store.set("wai_rating", _rating);
        store.set("wai_honor", _honor);
        store.set("wai_conquest", _conquest);
        store.set("wai_gear", gear);
        store.set("wai_conquestUpgrades", conquestUpgrades);
      }
    }
  );
}

this.onPrepareStartMatchEvent = function (event, data) {
  const store = this.erth.store;

  //const startSignal = store.get('wai_startMatch');
  if (!store.get('wai_inMatch')) {
    //store.set('wai_inMatch', true);
    this.handleMatchStart();
  }
}

this.onTeamSpawned = function (event, data) {
  const store = this.erth.store;

  if (!store.get('wai_inMatch')) {
    store.set('wai_inMatch', true);
    store.set('wai_startMatch', true);

    EventBus.instance.send("wai_startCountdown", {
      onCountDownEnd: () => {
        EventBus.instance.send("wai_startMatch");
        EventBus.instance.send("wai_announcement", { announcement: "Match Start" });
      }
    });
  }
}

this.onMatchEndEvent = function (event, data) {
  const store = this.erth.store;
  const victory = data.victory; //store.get('wai_matchVictory');

  store.set('wai_matchEnd', false);
  store.set('wai_matchVictory', false);

  this.handleMatchEnd(victory);
}

this.update = function () {
  const store = this.erth.store;

  // Listen for roster open signal
  const openRoster = store.get('wai_openRoster');
  if (openRoster) {
    store.set('wai_openRoster', false);
    // Signal UI to open roster modal (handled by UI behavior)
  }

  // Listen for talent purchase signal
  const purchaseTalent = store.get('wai_purchaseTalent');
  if (purchaseTalent) {
    this.purchaseTalent(purchaseTalent);
    store.set('wai_purchaseTalent', null);
  }

  // Listen for prestige signal
  const doPrestige = store.get('wai_doPrestige');
  if (doPrestige) {
    store.set('wai_doPrestige', false);
    this.performPrestige();
  }
};

this.handleMatchStart = function () {
  const store = this.erth.store;

  // Generate enemy team with random classes
  const allClasses = ['warrior', 'priest', 'mage', 'paladin', 'rogue', 'hunter',
    'warlock', 'shaman', 'druid', 'death_knight', 'monk', 'demon_hunter'];
  const enemyRoster = [];
  for (let i = 0; i < 3; i++) {
    const randomClass = allClasses[Math.floor(Math.random() * allClasses.length)];
    enemyRoster.push(randomClass);
  }
  store.set('wai_enemyRoster', enemyRoster);

  // Calculate enemy MMR (player rating ± variance)
  const playerRating = store.get('wai_rating') || this.getAttribute("startingRating");
  const variance = 200;
  const enemyMMR = playerRating + (Math.random() * variance * 2 - variance);
  store.set('wai_enemyMMR', Math.max(0, enemyMMR));

  // Signal combat system to spawn teams
  //store.set('wai_spawnTeams', true);

  // Signal UI to start countdown
  EventBus.instance.send("wai_spawnTeams");
};

this.handleMatchEnd = function (victory) {
  const store = this.erth.store;

  // Update win/loss stats
  if (victory) {
    store.set('wai_wins', (store.get('wai_wins') || 0) + 1);
    const winStreak = (store.get('wai_winStreak') || 0) + 1;
    store.set('wai_winStreak', winStreak);
    const bestStreak = store.get('wai_bestStreak') || 0;
    if (winStreak > bestStreak) {
      store.set('wai_bestStreak', winStreak);
    }
    EventBus.instance.send("wai_announcement", { announcement: "VICTORY", color: "#42f842" });
  } else {
    store.set('wai_losses', (store.get('wai_losses') || 0) + 1);
    store.set('wai_winStreak', 0);
    EventBus.instance.send("wai_announcement", { announcement: "DEFEAT", color: "#ff2020" });
  }

  // Calculate rating change
  const ratingChange = this.calculateRatingChange(victory);
  const currentRating = store.get('wai_rating') ?? this.getAttribute("startingRating");
  const newRating = Math.max(0, currentRating + ratingChange);
  store.set('wai_rating', newRating);

  // Update peak rating
  const peakRating = store.get('wai_peakRating') || this.getAttribute("startingRating");
  if (newRating > peakRating) {
    store.set('wai_peakRating', newRating);
  }

  // Award currency
  if (victory) {
    // Honor (with upgrades bonus)
    const honorUpgrade = store.get('wai_upgradeHonorBonus') || 0;
    const eliteBonus = store.get('wai_conquestUpgradeHonorBoost') || 0;
    const honorMultiplier = 1 + (honorUpgrade * 0.15) + (eliteBonus * 0.25);
    const baseHonorPerWin = this.getAttribute("baseHonorPerWin") || 50;
    const honorGained = Math.floor(baseHonorPerWin * honorMultiplier);
    store.set('wai_honor', (store.get('wai_honor') || 0) + honorGained);

    // Win streak bonus
    const winStreak = store.get('wai_winStreak') || 0;
    if (winStreak >= 3) {
      const streakBonus = Math.floor(50 * (winStreak / 3));
      store.set('wai_honor', (store.get('wai_honor') || 0) + streakBonus);
    }

    // Conquest (capped)
    const conquestGain = this.getAttribute("conquestPerWin") || 25;
    const currentConquest = store.get('wai_conquest') || 0;
    const conquestCap = store.get('wai_conquestCap') || 1000;
    const conquestCanEarn = Math.min(conquestGain, conquestCap - currentConquest);
    if (conquestCanEarn > 0) {
      store.set('wai_conquest', currentConquest + conquestCanEarn);
    }
  } else {
    // Honor on loss (reduced)
    const honorUpgrade = store.get('wai_upgradeHonorBonus') || 0;
    const honorMultiplier = 1 + (honorUpgrade * 0.15);
    const baseHonorPerLoss = this.getAttribute("baseHonorPerLoss") || 20;
    const honorGained = Math.floor(baseHonorPerLoss * honorMultiplier);
    store.set('wai_honor', (store.get('wai_honor') || 0) + honorGained);
  }

  // Add to match history
  const history = store.get('wai_matchHistory') || [];
  history.unshift({
    victory: victory,
    ratingChange: ratingChange,
    newRating: newRating,
    timestamp: Date.now()
  });
  // Keep last 50 matches
  if (history.length > 50) {
    history.length = 50;
  }
  store.set('wai_matchHistory', history);

  // Check auto-queue
  const hasQuickQueue = store.get('wai_conquestUpgradeAutoQueue') || false;
  if (hasQuickQueue && victory) {
    setTimeout(() => {
      if (!store.get('wai_inMatch')) {
        store.set('wai_startMatch', true);
      }
    }, this.getAttribute("autoQueueDelay"));
  }

  store.set('wai_inMatch', false);
  store.set('wai_clearCharacters', true);
  store.set("wai_state", "idle");

  this._updateBackend();
};

this.calculateRatingChange = function (victory) {
  const store = this.erth.store;
  const playerRating = store.get('wai_rating') ?? this.getAttribute("startingRating");
  const enemyMMR = store.get('wai_enemyMMR') ?? playerRating > 0 ? playerRating : 10;

  let change = this.getAttribute("baseRatingChange") || 100;

  // MMR modifier (gain more vs higher-rated opponents)
  const mmrFactor = 1 + (enemyMMR / 1000 * 0.3);
  change = Math.round(change * mmrFactor);

  if (victory) {
    return change;
  } else {
    // Loss protection (lose less)
    const ratingProtection = store.get('wai_conquestUpgradeRatingProtection') || 0;
    const protectionMultiplier = 1 - (ratingProtection * 0.2);
    return -Math.round(change * 0.7 * protectionMultiplier);
  }
};

this.purchaseTalent = function (talentId) {
  const store = this.erth.store;
  const talentPoints = store.get('wai_talentPoints') || 0;

  if (talentPoints <= 0) return;

  const talents = store.get('wai_talents');
  const currentLevel = talents[talentId] || 0;

  // Check max level per talent
  const maxLevels = {
    tal_damage: 5, tal_crit: 3, tal_execution: 3,
    tal_defense: 5, tal_cc_res: 3, tal_recovery: 3,
    tal_mana: 5, tal_cdr: 3, tal_efficiency: 3
  };

  const maxLevel = maxLevels[talentId] || 5;
  if (currentLevel >= maxLevel) return;

  // Purchase talent
  talents[talentId] = currentLevel + 1;
  store.set('wai_talents', talents);
  store.set('wai_talentPoints', talentPoints - 1);

  // Signal talent purchased for UI feedback
  store.set('wai_talentPurchased', talentId);
};

this.performPrestige = function () {
  const store = this.erth.store;
  const rating = store.get('wai_rating') || 0;

  if (rating < this.getAttribute("prestigeRequirement")) return;

  // Grant rewards
  const conquestReward = 500;
  store.set('wai_conquest', (store.get('wai_conquest') || 0) + conquestReward);
  store.set('wai_talentPoints', (store.get('wai_talentPoints') || 0) + 1);

  // Increment prestige level
  const prestigeLevel = (store.get('wai_prestige') || 0) + 1;
  store.set('wai_prestige', prestigeLevel);

  // Add season record to history
  const seasonHistory = store.get('wai_seasonHistory') || [];
  seasonHistory.unshift({
    prestigeLevel: prestigeLevel,
    rating: rating,
    wins: store.get('wai_wins') || 0,
    losses: store.get('wai_losses') || 0,
    conquestEarned: conquestReward,
    timestamp: Date.now()
  });
  store.set('wai_seasonHistory', seasonHistory);

  // Reset for new season (talents and conquest persist)
  store.set('wai_rating', this.getAttribute("startingRating"));
  store.set('wai_peakRating', this.getAttribute("startingRating"));
  store.set('wai_honor', 0);
  store.set('wai_wins', 0);
  store.set('wai_losses', 0);
  store.set('wai_winStreak', 0);
  store.set('wai_matchHistory', []);

  // Clear all upgrades (gear, honor upgrades)
  store.set('wai_equippedGear', {});
  store.set('wai_upgrades', {});

  // Signal prestige completed for UI celebration
  store.set('wai_prestigeCompleted', true);
};

this.dispose = function () {
  this.removeEventListener();
};

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}

this._updateBackend = function () {
  const store = this.erth.store;
  const rating = store.get("wai_rating");
  const honor = store.get("wai_honor");
  const conquest = store.get("wai_conquest");

  const resourceData = {
    metadata: {
      honor: honor,
      conquest: conquest,
    },
  };

  sendToBackend("api:gameProgress:update", resourceData,
    function (response) {
      if (!response.success) {
        console.error("[WAI] Failed to update the honor and conquest. Reason:", response.message);
        return;
      } else {
        console.warn("[WAI] Honor and Resources updated:", { honor, conquest });
        return;
      }
    }
  );

  const rankingData = {
    ranking: rating ?? 0,
  }

  sendToBackend("api:gameProgress:setRanking", rankingData,
    function (response) {
      if (!response.success) {
        console.error("[WAI] Failed to update the Player Ranking. Reason:", response.message);
        return;
      } else {
        console.warn("[WAI] Payer Ranking updated:", rating);
        return;
      }
    }
  );
}

function sendToBackend(action, payload, cb) {
  const send = getSendWs();
  if (!send) {
    if (cb) cb({ success: false });
    return;
  }
  send(action, payload || {}, cb || function () { });
}

function getSendWs() {
  if (game?.player?.userData?.sendWsMessage) return game.player.userData.sendWsMessage;
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}