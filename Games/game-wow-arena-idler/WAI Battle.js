let game;
let matchTime = 0;
let countdownTime = 3;
let dampeningPercent = 0;
let lastGCD = new Map();

const registeredEvents = [];
this.init = function (_game) {
  game = _game;

  console.error("Battle");
  const state = this.erth.store.get('wai_state');
  if (!state) {
    this.erth.store.set('wai_state', 'idle');
    this.erth.store.set('wai_dampening', 0);
    this.erth.store.set('wai_matchTimer', 0);
  }
};

this.onStart = function () {
  registeredEvents.push(EventBus.instance.subscribe("wai_startMatch", this.onStartMatchEvent.bind(this)));
};

this.onStartMatchEvent = function (event, data) {
  const startMatch = this.erth.store.get('wai_startMatch');
  if (startMatch) {
    this.startCountdown();
    this.erth.store.set('wai_startMatch', false);
  }
}

this.startCountdown = function () {
  this.erth.store.set('wai_state', 'countdown');
  this.erth.store.set('wai_countdown', 3);
  countdownTime = 3;
  matchTime = 0;
  dampeningPercent = 0;
  lastGCD.clear();
};

this.update = function (dt) {
  const state = this.erth.store.get('wai_state');

  if (state === 'countdown') {
    this.updateCountdown(dt);
  } else if (state === 'fighting') {
    this.updateCombat(dt);
  }
};

this.updateCountdown = function (dt) {
  countdownTime -= dt;
  this.erth.store.set('wai_countdown', Math.max(0, Math.ceil(countdownTime)));

  if (countdownTime <= 0) {
    this.erth.store.set('wai_state', 'fighting');
    this.erth.store.set('wai_countdown', 0);
  }
};

this.updateCombat = function (dt) {
  matchTime += dt;
  const timeRemaining = this.getAttribute("matchDuration") - matchTime;
  this.erth.store.set('wai_matchTimer', Math.max(0, Math.floor(timeRemaining)));

  // Update dampening
  if (matchTime >= this.getAttribute("dampeningStart")) {
    dampeningPercent = Math.floor(matchTime - this.getAttribute("dampeningStart"));
    this.erth.store.set('wai_dampening', dampeningPercent);
  }

  // Get teams
  const allyTeam = this.erth.store.get('wai_allyTeam') || [];
  const enemyTeam = this.erth.store.get('wai_enemyTeam') || [];

  // Process each alive character
  const allChars = [...allyTeam, ...enemyTeam];
  allChars.forEach(char => {
    if (char.userData.alive && char.userData.health > 0) {
      this.processCombatAI(char, allyTeam, enemyTeam, dt);
    } else if (char.userData.alive && char.userData.health <= 0) {
      this.handleDeath(char);
    }
  });

  // Check match end
  this.checkMatchEnd(allyTeam, enemyTeam);

  // Time limit
  if (timeRemaining <= 0) {
    this.endMatch(false, allyTeam, enemyTeam);
  }
};

this.processCombatAI = function (char, allyTeam, enemyTeam, dt) {
  const isAlly = allyTeam.includes(char);
  const allies = isAlly ? allyTeam : enemyTeam;
  const enemies = isAlly ? enemyTeam : allyTeam;

  // Select target
  const target = this.selectTarget(char, allies, enemies);
  if (!target) return;

  // Move toward target
  this.moveTowardTarget(char, target, dt);

  // Try to use ability
  const now = Date.now();
  const lastCast = lastGCD.get(char.id) || 0;
  if (now - lastCast >= this.getAttribute("gcdDuration") * 1000) {
    const ability = this.selectAbility(char, target, allies);
    if (ability) {
      const hasLoS = this.checkLineOfSight(char, target);
      if (hasLoS) {
        this.useAbility(char, target, ability);
        lastGCD.set(char.id, now);
      }
    }
  }
};

this.selectTarget = function (char, allies, enemies) {
  // Get alive enemies
  const aliveEnemies = enemies.filter(e => e.userData.alive && e.userData.health > 0);
  if (aliveEnemies.length === 0) return null;

  // Prioritize healers
  const healers = aliveEnemies.filter(e => e.userData.classData.role === 'healer');
  const pool = healers.length > 0 ? healers : aliveEnemies;

  // Find nearest with LoS
  let nearest = null;
  let minDist = Infinity;
  pool.forEach(enemy => {
    const dist = this.getDistance(char, enemy);
    if (dist < minDist && this.checkLineOfSight(char, enemy)) {
      minDist = dist;
      nearest = enemy;
    }
  });

  return nearest || pool[0];
};

this.selectAbility = function (char, target, allies) {
  // DPS: use damage ability
  if (char.userData.classData.role === 'melee' || char.userData.classData.role === 'ranged') {
    const useNonDamageAbility = Math.random() < 0.2;
    if (useNonDamageAbility) {
      const nonDamageAbilities = char.userData.abilities.filter(a => a.type !== 'damage');
      const randIndex = THREE.MathUtils.randInt(0, nonDamageAbilities.length - 1);
      return nonDamageAbilities[randIndex];
    } else {
      const damageAbilities = char.userData.abilities.filter(a => a.type === 'damage');
      const randIndex = THREE.MathUtils.randInt(0, damageAbilities.length - 1);
      return damageAbilities[randIndex];
    }
  }

  // Healer: heal lowest ally
  if (char.userData.classData.role === 'healer') {
    const damaged = allies.filter(a => a.userData.alive && a.userData.health < a.userData.maxHealth);
    if (damaged.length > 0) {
      damaged.sort((a, b) => a.userData.health / a.userData.maxHealth - b.userData.health / b.userData.maxHealth);
      const healAbilities = char.userData.abilities.filter(a => a.type === 'heal');
      const randIndex = THREE.MathUtils.randInt(0, healAbilities.length - 1);
      return healAbilities[randIndex];
    } else {
      const nonHealAbilities = char.userData.abilities.filter(a => a.type !== 'heal');
      const randIndex = THREE.MathUtils.randInt(0, nonHealAbilities.length - 1);
      return nonHealAbilities[randIndex];
    }
  }

  return char.userData.abilities[0];
};

this.useAbility = function (char, target, ability) {
  // this.erth.store.set('wai_useAbility', {
  //   characterId: char.id,
  //   targetId: target.id,
  //   abilityName: ability.name,
  //   timestamp: Date.now()
  // });

  const abilityData = {
    characterId: char.id,
    targetId: target.id,
    abilityName: ability.name,
    timestamp: Date.now()
  }

  this.erth.store.set(`wai_character_${char.id}`, char);
  this.erth.store.set(`wai_character_${target.id}`, target);
  EventBus.instance.send("wai_useAbility", abilityData);
};

this.moveTowardTarget = function (char, target, dt) {
  if (!char.position || !target.position) return;

  const dist = this.getDistance(char, target);
  const stopRange = char.userData.classData.role === 'melee'
    ? this.getAttribute("meleeRange")
    : this.getAttribute("attackRange") * 0.8;

  if (dist > stopRange) {
    const dx = target.position.x - char.position.x;
    const dz = target.position.z - char.position.z;
    const len = Math.sqrt(dx * dx + dz * dz);

    if (len > 0.1) {
      const speed = this.getAttribute("moveSpeed");
      char.position.x += (dx / len) * speed * dt;
      char.position.z += (dz / len) * speed * dt;
    }
  }
};

this.checkLineOfSight = function (char, target) {
  // Simple raycast check for pillars
  const pillars = this.erth.store.get('wai_pillars') || [];
  if (pillars.length === 0) return true;

  const dx = target.position.x - char.position.x;
  const dy = target.position.y - char.position.y;
  const dz = target.position.z - char.position.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  for (const pillar of pillars) {
    const px = pillar.position.x;
    const py = pillar.position.y;
    const pz = pillar.position.z;
    const radius = pillar.radius || 2;

    // Project pillar onto line segment
    const t = Math.max(0, Math.min(1,
      ((px - char.position.x) * dx +
        (py - char.position.y) * dy +
        (pz - char.position.z) * dz) / (dist * dist)
    ));

    const closestX = char.position.x + t * dx;
    const closestY = char.position.y + t * dy;
    const closestZ = char.position.z + t * dz;
    const d = Math.sqrt(
      (px - closestX) ** 2 +
      (py - closestY) ** 2 +
      (pz - closestZ) ** 2
    );

    if (d < radius) return false;
  }

  return true;
};

this.getDistance = function (a, b) {
  if (!a.position || !b.position) return Infinity;
  const dx = a.position.x - b.position.x;
  const dz = a.position.z - b.position.z;
  return Math.sqrt(dx * dx + dz * dz);
};

this.handleDeath = function (char) {
  char.userData.alive = false;
  char.visible = false;
  this.erth.store.set('wai_charDeath', {
    id: char.id,
    name: char.name,
    timestamp: Date.now()
  });

  const charAlliance = char.userData.isEnemy ? "Enemy" : "Ally";
  const logData = {
    log: [`${charAlliance} ${char.name} has been defeated.`]
  };

  EventBus.instance.send("wai_combatLog", logData);
};

this.checkMatchEnd = function (allyTeam, enemyTeam) {
  const allyAlive = allyTeam.filter(c => c.userData.alive && c.userData.health > 0).length;
  const enemyAlive = enemyTeam.filter(c => c.userData.alive && c.userData.health > 0).length;

  if (allyAlive === 0) {
    this.endMatch(false, allyTeam, enemyTeam);
  } else if (enemyAlive === 0) {
    this.endMatch(true, allyTeam, enemyTeam);
  }
};

this.endMatch = function (victory, allyTeam, enemyTeam) {
  this.erth.store.set('wai_state', 'matchEnd');

  // Calculate rating change (simplified)
  const ratingChange = victory ? 15 : -15;

  const endData = {
    victory: victory,
    ratingChange: ratingChange,
    allyAlive: allyTeam.filter(c => c.alive).length,
    enemyAlive: enemyTeam.filter(c => c.alive).length,
    matchTime: Math.floor(matchTime)
  }

  //this.erth.store.set('wai_matchEnd', endData);
  EventBus.instance.send("wai_matchEnd", endData);
};

this.dispose = function () {
  lastGCD.clear();
  this.removeEventListener();
};

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}
