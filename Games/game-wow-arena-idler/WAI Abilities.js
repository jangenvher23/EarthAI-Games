let game;

const ABILITY_DEFINITIONS = {
  warrior: [
    { name: 'Mortal Strike', damage: 8000, cooldown: 6, type: 'damage', healingReduction: 0.5, rageCost: 30 },
    { name: 'Charge', type: 'utility', cooldown: 20, stun: 1.5, drCategory: 'stun', rageGen: 20 },
    { name: 'Pummel', type: 'interrupt', cooldown: 15, duration: 4 },
    { name: 'Intimidating Shout', type: 'cc', cooldown: 90, fear: 6, drCategory: 'fear', rageCost: 10 },
    { name: 'Die by the Sword', type: 'defensive', cooldown: 180, duration: 8, damageReduction: 1, rageCost: 10 },
    { name: 'Bladestorm', type: 'damage', cooldown: 60, damage: 15000, aoe: true, duration: 4, rageCost: 30 },
    { name: 'Storm Bolt', type: 'cc', cooldown: 30, stun: 4, drCategory: 'stun', rageCost: 20 },
    { name: 'Avatar', type: 'offensive', cooldown: 90, duration: 20, damageBuff: 0.2 },
    { name: 'Shattering Throw', damage: 6000, cooldown: 180, type: 'damage', rageCost: 25, shatterImmunity: true, castTime: 1.5 },
    { name: 'Rallying Cry', type: 'defensive', cooldown: 180, duration: 10, damageReduction: 0.15, target: 'ally' }
  ],
  hunter: [
    { name: 'Aimed Shot', damage: 9000, cooldown: 3, type: 'damage', castTime: 2.0 },
    { name: 'Kill Shot', damage: 15000, cooldown: 10, type: 'damage', execute: 0.2 },
    { name: 'High Explosive Trap', type: 'utility', cooldown: 30, knockback: 8 },
    { name: 'Freezing Trap', type: 'cc', cooldown: 30, freeze: 8, drCategory: 'incapacitate' },
    { name: 'Counter Shot', type: 'interrupt', cooldown: 24, duration: 3 },
    { name: 'Feign Death', type: 'defensive', cooldown: 30, duration: 6, invulnerable: true },
    { name: 'Bestial Wrath', type: 'offensive', cooldown: 90, duration: 15, damageBuff: 0.4 },
    { name: 'Intimidation', type: 'cc', cooldown: 60, stun: 5, drCategory: 'stun' },
    { name: 'Rapid Fire', damage: 12000, cooldown: 20, type: 'damage' },
    { name: 'Scatter Shot', type: 'cc', cooldown: 30, disorient: 4, drCategory: 'incapacitate' },
    { name: 'Binding Shot', type: 'cc', cooldown: 45, root: 5, drCategory: 'root' }
  ],
  priest: [
    { name: 'Flash Heal', heal: 15000, cooldown: 1.5, type: 'heal', mana: 1800, castTime: 1.5 },
    { name: 'Power Word: Shield', type: 'defensive', cooldown: 6, absorb: 8000, duration: 15 },
    { name: 'Psychic Scream', type: 'cc', cooldown: 60, fear: 8, drCategory: 'fear' },
    { name: 'Pain Suppression', type: 'defensive', cooldown: 180, duration: 8, damageReduction: 0.4, target: 'ally' },
    { name: 'Holy Fire', damage: 7000, cooldown: 10, type: 'damage', castTime: 1.5 },
    { name: 'Smite', damage: 4500, cooldown: 1.5, type: 'damage', castTime: 1.5 },
    { name: 'Greater Fade', type: 'defensive', cooldown: 45, duration: 4, damageReduction: 0.8 },
    { name: 'Mind Control', type: 'cc', cooldown: 45, sheep: 4, castTime: 1.8, drCategory: 'incapacitate', mana: 2000 },
    { name: 'Holy Word: Chastise', type: 'cc', cooldown: 60, stun: 4, drCategory: 'stun', mana: 1000 },
    { name: 'Desperate Prayer', type: 'defensive', cooldown: 90, duration: 10, selfHealOnUse: 0.25 }
  ],
  druid: [
    { name: 'Regrowth', heal: 14000, cooldown: 1.5, type: 'heal', mana: 1600, hot: 3000, castTime: 1.5 },
    { name: 'Rejuvenation', heal: 5000, cooldown: 0, type: 'heal', mana: 1200, hot: 8000, duration: 12 },
    { name: 'Typhoon', type: 'utility', cooldown: 30, knockback: 7, aoe: true },
    { name: 'Cyclone', type: 'cc', cooldown: 20, banish: 6, castTime: 1.7, drCategory: 'cyclone' },
    { name: 'Barkskin', type: 'defensive', cooldown: 60, duration: 12, damageReduction: 0.2 },
    { name: 'Swiftmend', heal: 18000, cooldown: 15, type: 'heal', mana: 2000 },
    { name: 'Wrath', damage: 5000, cooldown: 1.5, type: 'damage', castTime: 1.5 },
    { name: 'Ironbark', type: 'defensive', cooldown: 60, duration: 12, damageReduction: 0.2, target: 'ally' },
    { name: 'Mighty Bash', type: 'cc', cooldown: 50, stun: 4, drCategory: 'stun' },
    { name: 'Entangling Roots', type: 'cc', cooldown: 20, root: 8, castTime: 1.7, drCategory: 'root', mana: 1000 },
    { name: 'Incapacitating Roar', type: 'cc', cooldown: 30, disorient: 3, aoe: true, drCategory: 'incapacitate' }
  ],
  mage: [
    { name: 'Frostbolt', damage: 8500, cooldown: 2, type: 'damage', castTime: 2.0 },
    { name: 'Counterspell', type: 'interrupt', cooldown: 24, duration: 6 },
    { name: 'Polymorph', type: 'cc', cooldown: 30, sheep: 8, castTime: 1.7, drCategory: 'incapacitate' },
    { name: 'Ice Block', type: 'defensive', cooldown: 240, duration: 10, invulnerable: true },
    { name: 'Blink', type: 'utility', cooldown: 15, teleport: 10 },
    { name: 'Combustion', type: 'offensive', cooldown: 120, duration: 12, damageBuff: 0.5 },
    { name: "Dragon's Breath", type: 'cc', cooldown: 20, disorient: 4, drCategory: 'incapacitate' },
    { name: 'Ring of Frost', type: 'cc', cooldown: 45, freeze: 6, aoe: true, drCategory: 'incapacitate' },
    { name: 'Frost Nova', type: 'cc', cooldown: 25, root: 6, aoe: true, drCategory: 'root' }
  ],
  death_knight: [
    { name: 'Death Coil', damage: 7000, cooldown: 8, type: 'damage', selfHeal: 3000 },
    { name: 'Death Grip', type: 'utility', cooldown: 25, pull: true },
    { name: 'Mind Freeze', type: 'interrupt', cooldown: 15, duration: 4 },
    { name: 'Asphyxiate', type: 'cc', cooldown: 45, stun: 5, drCategory: 'stun' },
    { name: 'Anti-Magic Shell', type: 'defensive', cooldown: 60, duration: 10, damageReduction: 0.5 },
    { name: 'Chains of Ice', damage: 1000, cooldown: 8, type: 'damage', slow: 0.5, slowDuration: 8 },
    { name: 'Icebound Fortitude', type: 'defensive', cooldown: 180, duration: 8, damageReduction: 0.3 },
    { name: 'Strangulate', damage: 500, cooldown: 60, type: 'damage', applySilence: 4 },
    { name: 'Remorseless Winter', type: 'cc', cooldown: 20, stun: 4, aoe: true, drCategory: 'stun' }
  ],
  paladin: [
    { name: "Templar's Verdict", damage: 9500, cooldown: 5, type: 'damage' },
    { name: 'Hammer of Justice', type: 'cc', cooldown: 60, stun: 6, drCategory: 'stun' },
    { name: 'Rebuke', type: 'interrupt', cooldown: 15, duration: 4 },
    { name: 'Divine Shield', type: 'defensive', cooldown: 300, duration: 8, invulnerable: true },
    { name: 'Flash of Light', heal: 10000, cooldown: 8, type: 'heal', mana: 1500, castTime: 1.5 },
    { name: 'Blessing of Protection', type: 'defensive', cooldown: 180, duration: 10, damageReduction: 0.7, target: 'ally' },
    { name: 'Avenging Wrath', type: 'offensive', cooldown: 120, duration: 20, damageBuff: 0.3 },
    { name: 'Repentance', type: 'cc', cooldown: 60, sheep: 6, castTime: 1.7, drCategory: 'incapacitate' },
    { name: 'Blinding Light', type: 'cc', cooldown: 90, disorient: 4, aoe: true, drCategory: 'incapacitate' }
  ],
  rogue: [
    { name: 'Mutilate', damage: 7500, cooldown: 3, type: 'damage', energyCost: 40, generatesComboPoint: 2 },
    { name: 'Eviscerate', damage: 6000, cooldown: 0, type: 'damage', spendsComboPoint: true, energyCost: 35 },
    { name: 'Kidney Shot', type: 'cc', cooldown: 20, stun: 1.5, drCategory: 'stun', spendsComboPoint: true, energyCost: 25 },
    { name: 'Kick', type: 'interrupt', cooldown: 15, duration: 5 },
    { name: 'Cloak of Shadows', type: 'defensive', cooldown: 90, duration: 5, damageReduction: 0.7 },
    { name: 'Blind', type: 'cc', cooldown: 120, disorient: 6, drCategory: 'fear', energyCost: 30 },
    { name: 'Evasion', type: 'defensive', cooldown: 120, duration: 10, damageReduction: 0.5 },
    { name: 'Shadow Dance', type: 'offensive', cooldown: 60, duration: 8, damageBuff: 0.3 },
    { name: 'Garrote', damage: 3000, cooldown: 15, type: 'damage', energyCost: 45, generatesComboPoint: 1, applySilence: 3, dot: true, dotDamage: 1500, dotDuration: 12 },
    { name: 'Smoke Bomb', type: 'defensive', cooldown: 180, duration: 5, damageReduction: 0.6, energyCost: 40 }
  ],
  shaman: [
    { name: 'Healing Wave', heal: 16000, cooldown: 2, type: 'heal', mana: 1500, castTime: 2.0 },
    { name: 'Thunderstorm', type: 'utility', cooldown: 30, knockback: 10, aoe: true },
    { name: 'Wind Shear', type: 'interrupt', cooldown: 12, duration: 3 },
    { name: 'Hex', type: 'cc', cooldown: 45, sheep: 6, castTime: 1.7, drCategory: 'incapacitate' },
    { name: 'Spirit Link', type: 'defensive', cooldown: 180, duration: 6, damageReduction: 0.3 },
    { name: 'Lava Burst', damage: 8000, cooldown: 8, type: 'damage', castTime: 2.0 },
    { name: 'Lightning Bolt', damage: 4000, cooldown: 1.5, type: 'damage', castTime: 1.5 },
    { name: 'Riptide', heal: 8000, cooldown: 6, type: 'heal', mana: 1000, hot: 6000, duration: 18 },
    { name: 'Capacitor Totem', type: 'cc', cooldown: 60, stun: 3, aoe: true, drCategory: 'stun' },
    { name: 'Earthgrab Totem', type: 'cc', cooldown: 30, root: 5, aoe: true, drCategory: 'root' },
    { name: 'Ancestral Protection Totem', type: 'defensive', cooldown: 300, duration: 15, damageReduction: 0.2, target: 'ally', mana: 2000 }
  ],
  warlock: [
    { name: 'Chaos Bolt', damage: 12000, cooldown: 12, type: 'damage', castTime: 3.0 },
    { name: 'Fear', type: 'cc', cooldown: 1.5, fear: 6, castTime: 1.7, drCategory: 'fear' },
    { name: 'Spell Lock', type: 'interrupt', cooldown: 24, duration: 6 },
    { name: 'Unending Resolve', type: 'defensive', cooldown: 180, duration: 8, damageReduction: 0.4 },
    { name: 'Mortal Coil', type: 'cc', cooldown: 45, fear: 3, drCategory: 'fear', selfHealPercent: 0.2 },
    { name: 'Dark Pact', type: 'defensive', cooldown: 60, duration: 20, absorb: 10000 },
    { name: 'Howl of Terror', type: 'cc', cooldown: 40, fear: 5, aoe: true, drCategory: 'fear' },
    { name: 'Shadowfury', type: 'cc', cooldown: 30, stun: 3, aoe: true, drCategory: 'stun', castTime: 1.5 }
  ],
  demon_hunter: [
    { name: 'Chaos Strike', damage: 8500, cooldown: 4, type: 'damage' },
    { name: 'Fel Rush', type: 'utility', cooldown: 15, damage: 3000, dash: true },
    { name: 'Disrupt', type: 'interrupt', cooldown: 15, duration: 3 },
    { name: 'Chaos Nova', type: 'cc', cooldown: 45, stun: 3, aoe: true, drCategory: 'stun' },
    { name: 'Metamorphosis', type: 'offensive', cooldown: 180, duration: 15, damageBuff: 0.5, healthBuff: 0.25 },
    { name: 'Blur', type: 'defensive', cooldown: 60, duration: 10, damageReduction: 0.5 },
    { name: 'Imprison', type: 'cc', cooldown: 45, sheep: 4, drCategory: 'incapacitate' },
    { name: 'Sigil of Misery', type: 'cc', cooldown: 60, fear: 4, aoe: true, drCategory: 'fear' },
    { name: 'Fel Eruption', type: 'cc', cooldown: 30, stun: 4, drCategory: 'stun' }
  ],
  monk: [
    { name: 'Rising Sun Kick', damage: 9500, cooldown: 8, type: 'damage', mortalWound: 0.25 },
    { name: 'Spear Hand Strike', type: 'interrupt', cooldown: 15, duration: 4 },
    { name: 'Leg Sweep', type: 'cc', cooldown: 45, stun: 4, aoe: true, drCategory: 'stun' },
    { name: 'Fortifying Brew', type: 'defensive', cooldown: 120, duration: 15, damageReduction: 0.2, healthBuff: 0.2 },
    { name: 'Paralysis', type: 'cc', cooldown: 45, sheep: 4, drCategory: 'incapacitate' },
    { name: 'Touch of Karma', type: 'defensive', cooldown: 90, duration: 10, damageReduction: 0.5, absorb: 12000 },
    { name: 'Ring of Peace', type: 'utility', cooldown: 45, knockback: 6, aoe: true },
    { name: 'Disable', type: 'cc', cooldown: 15, root: 4, drCategory: 'root' }
  ]
};

const characterAbilities = new Map();
const abilityTimers = new Map();
const dotTimers = new Map();

let lastAbilitySignal = null;

const registeredEvents = [];
this.init = function (_game) {
  game = _game;
  registeredEvents.push(EventBus.instance.subscribe("wai_initializeCharacterAbility", this.onInitializeCharacterAbilityEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_useAbility", this.onAbilityUseEvent.bind(this)));
};

this.onInitializeCharacterAbilityEvent = function (event, data) {
  this.initializeCharacterAbilities(data.character);
}

this.onAbilityUseEvent = function (event, data) {
  //let abilityData = this.erth.store.get('wai_useAbility');
  //console.error("Use Ability", data);
  const abilityData = data;
  if (abilityData && abilityData !== lastAbilitySignal) {
    lastAbilitySignal = abilityData;
    let { characterId, targetId, abilityName } = abilityData;
    this.executeAbility(characterId, targetId, abilityName);
  }
}

this.initializeCharacterAbilities = function (character) {
  //console.error("Character ID:", character.id);
  const characterId = character.id;
  const classType = character.userData.classType;

  const abilities = ABILITY_DEFINITIONS[classType];
  if (!abilities) return;

  const characterData = {
    abilities: abilities.map(a => ({ ...a, currentCooldown: 0 })),
    gcdUntil: 0,
    castingAbility: null,
    castingTarget: null,
    castProgress: 0
  };

  character.userData.abilities = characterData.abilities;
  characterAbilities.set(characterId, characterData);
};

this.canAffordAbility = function (characterId, ability) {
  const char = this.erth.store.get(`wai_character_${characterId}`);
  if (!char) return false;

  if (ability.mana && char.userData.mana < ability.mana) return false;
  if (ability.rageCost && char.userData.rage < ability.rageCost) return false;
  if (ability.energyCost && char.userData.energy < ability.energyCost) return false;

  return true;
};

this.executeAbility = function (casterId, targetId, abilityName) {
  const caster = this.erth.store.get(`wai_character_${casterId}`);
  if (!caster) return;

  // check if caster is still alive before executing the ability
  if (!caster.userData.alive) return;

  const casterData = characterAbilities.get(casterId);
  if (!casterData) return;

  const ability = casterData.abilities.find(a => a.name === abilityName);
  if (!ability) return;

  if (ability.currentCooldown > 0) return;
  if (casterData.gcdUntil > 0) return;
  if (!this.canAffordAbility(casterId, ability)) return;

  const target = this.erth.store.get(`wai_character_${targetId}`);

  if (ability.castTime && !casterData.castingAbility) {
    casterData.castingAbility = ability;
    casterData.castingTarget = targetId;
    casterData.castProgress = 0;
    return;
  }

  this.performAbilityEffect(casterId, targetId, ability);

  ability.currentCooldown = ability.cooldown || 0;
  casterData.gcdUntil = 1.5;

  if (ability.mana) {
    caster.userData.mana = Math.max(0, caster.userData.mana - ability.mana);
    this.erth.store.set(`wai_character_${casterId}`, caster);
  }
  if (ability.rageCost) {
    caster.userData.rage = Math.max(0, caster.userData.rage - ability.rageCost);
    this.erth.store.set(`wai_character_${casterId}`, caster);
  }
  if (ability.energyCost) {
    caster.userData.energy = Math.max(0, caster.userData.energy - ability.energyCost);
    this.erth.store.set(`wai_character_${casterId}`, caster);
  }
};

this.performAbilityEffect = function (casterId, targetId, ability) {
  const caster = this.erth.store.get(`wai_character_${casterId}`);
  const target = this.erth.store.get(`wai_character_${targetId}`);
  if (!caster) return;

  let combatLog = undefined;
  const casterAlliance = caster.userData.isEnemy ? "Enemy" : "Ally";
  const targetAlliance = target.userData.isEnemy ? "Enemy" : "Ally";
  const dampening = this.erth.store.get('wai_dampening') || 0;

  //console.error("Ability Type:", ability.type);
  if (ability.type === 'damage') {
    if (target) {

      const onComplete = () => {
        let damage = ability.damage || 0;
        //console.error("Ability Damage:", ability.damage);
        if (ability.execute && target.userData.health / target.userData.maxHealth > ability.execute) {
          damage *= 0.5;
        }

        if (caster.userData.damageBuff) {
          damage *= (1 + caster.userData.damageBuff);
        }

        //console.error("Target Health [Before]:", target.userData.health);
        target.userData.health = Math.max(0, target.userData.health - damage);
        //console.error("Target Health [After]:", target.userData.health);
        this.erth.store.set(`wai_character_${targetId}`, target);

        let damageLog = [`${targetAlliance} ${target.name} took ${damage} damage`];
        const logData = { damageLog };
        EventBus.instance.send("wai_combatLog", logData);
      };

      this.erth.store.set('wai_abilityVFX', {
        type: "projectile", //'damage',
        casterPos: caster.position,
        targetPos: target.position,
        color: 0xff4444,
        abilityName: ability.name,
        onComplete,
      });

      combatLog = [`${casterAlliance} ${caster.name} used ${ability.name} to ${targetAlliance} ${target.name}.`];
      if (ability.dot) {
        this.applyDoT(targetId, ability);
        combatLog.push(`${targetAlliance} ${target.name} has been afflicted with ${ability.name}.`);
      }
    }
  } else if (ability.type === 'heal') {
    if (target) {
      let heal = ability.heal || 0;
      heal *= (1 - dampening);

      target.userData.health = Math.min(target.userData.maxHealth, target.userData.health + heal);
      this.erth.store.set(`wai_character_${targetId}`, target);

      this.erth.store.set('wai_abilityVFX', {
        type: 'heal',
        casterPos: caster.position,
        targetPos: target.position,
        color: 0x44ff44,
        abilityName: ability.name
      });

      combatLog = [`${casterAlliance} ${caster.name} used ${ability.name} to ${targetAlliance} ${target.name}.`];

      if (ability.hot) {
        this.applyHoT(targetId, ability, dampening);
        combatLog.push(`${ability.name} effect has been applied to ${targetAlliance} ${target.name}`)
      }

      combatLog.push(`${targetAlliance} ${target.name} was healed ${heal} health`);
    }
  } else if (ability.type === 'cc') {
    if (target) {
      let duration = ability.stun || ability.fear || ability.sheep || ability.root || ability.disorient || ability.freeze || ability.banish || 0;

      target.userData.ccUntil = duration;
      target.userData.ccType = ability.stun ? 'stun' : ability.fear ? 'fear' : ability.sheep ? 'sheep' : ability.root ? 'root' : 'disorient';
      this.erth.store.set(`wai_character_${targetId}`, target);

      this.erth.store.set('wai_abilityVFX', {
        type: 'cc',
        casterPos: caster.position,
        targetPos: target.position,
        color: 0xffaa00,
        abilityName: ability.name
      });

      const ccLog = ability.stun ? 'is stunned' : ability.fear ? 'is feared' : ability.sheep ? 'was turned into a sheep' : ability.root ? 'is rooted' : 'is disoriented';
      combatLog = [`${casterAlliance} ${caster.name} used ${ability.name} to ${targetAlliance} ${target.name}.`,
      `${targetAlliance} ${target.name} ${ccLog} for ${duration} seconds`];
    }
  } else if (ability.type === 'defensive') {
    if (target) {
      let defensiveLog = 'received a defensive buff'; // temp log
      if (ability.damageReduction) {
        target.userData.damageReduction = (target.userData.damageReduction || 0) + ability.damageReduction;
        defensiveLog = `will take ${ability.damageReduction * 100}% less damage`;
      }
      if (ability.absorb) {
        target.userData.absorb = (target.userData.absorb || 0) + ability.absorb;
        defensiveLog = `will absorb ${ability.absorb} damage`;
      }
      if (ability.invulnerable) {
        target.userData.invulnerable = true;
        defensiveLog = 'is temporarily invulnerable';
      }
      this.erth.store.set(`wai_character_${targetId}`, target);

      this.erth.store.set('wai_abilityVFX', {
        type: "shield", //'defensive',
        casterPos: caster.position,
        targetPos: target.position,
        color: 0x4444ff,
        abilityName: ability.name
      });

      combatLog = [`${casterAlliance} ${caster.name} used ${ability.name} to ${targetAlliance} ${target.name}.`,
      `${targetAlliance} ${target.name} ${defensiveLog}`];
    }
  } else if (ability.type === 'offensive') {
    if (caster) {
      let offensiveLog = 'gained a buff'; // temp log
      if (ability.damageBuff) {
        caster.userData.damageBuff = (caster.userData.damageBuff || 0) + ability.damageBuff;
        offensiveLog = `increased its damage by ${ability.damageBuff * 100}%`;
      }
      if (ability.healthBuff) {
        const healthIncrease = caster.userData.maxHealth * ability.healthBuff;
        caster.userData.maxHealth += healthIncrease;
        caster.userData.health += healthIncrease;
        offensiveLog = `has its max health increased by ${healthIncrease}`;
      }
      this.erth.store.set(`wai_character_${casterId}`, caster);

      this.erth.store.set('wai_abilityVFX', {
        type: 'offensive',
        casterPos: caster.position,
        targetPos: caster.position,
        color: 0xff8800,
        abilityName: ability.name
      });

      combatLog = [`${casterAlliance} ${caster.name} used ${ability.name}.`,
      `${casterAlliance} ${caster.name} ${offensiveLog}`];
    }
  } else if (ability.type === 'interrupt') {
    if (target && target.userData.castingAbility) {
      target.userData.castingAbility = null;
      target.userData.castingTarget = null;
      target.userData.schoolLockedUntil = ability.duration || 4;
      this.erth.store.set(`wai_character_${targetId}`, target);

      this.erth.store.set('wai_abilityVFX', {
        type: 'cc', //'interrupt',
        casterPos: caster.position,
        targetPos: target.position,
        color: 0xff00ff,
        abilityName: ability.name
      });

      combatLog = [`${casterAlliance} ${caster.name} used ${ability.name} to ${targetAlliance} ${target.name}.`,
      `${targetAlliance} ${target.name}'s ${target.userData.castingAbility} has been interrupted`];
    }
  }

  if (ability.generatesComboPoint && caster) {
    caster.userData.comboPoints = Math.min(5, (caster.userData.comboPoints || 0) + ability.generatesComboPoint);
    this.erth.store.set(`wai_character_${casterId}`, caster);
  }

  if (ability.spendsComboPoint && caster) {
    caster.userData.comboPoints = 0;
    this.erth.store.set(`wai_character_${casterId}`, caster);
  }

  if (!!combatLog) {
    const logData = { log: combatLog };
    EventBus.instance.send("wai_combatLog", logData);
  }
};

this.applyDoT = function (targetId, ability) {
  const timerId = `dot_${targetId}_${ability.name}`;
  const targetAlliance = target.userData.isEnemy ? "Enemy" : "Ally";

  if (abilityTimers.has(timerId)) {
    clearInterval(abilityTimers.get(timerId));
  }

  const duration = ability.dotDuration || 12;
  const tickDamage = ability.dotDamage || (ability.damage * 0.2);
  const tickInterval = 3;
  let elapsed = 0;

  const interval = setInterval(() => {
    elapsed += tickInterval;

    const target = this.erth.store.get(`wai_character_${targetId}`);
    if (target && target.userData.alive) {
      target.userData.health = Math.max(0, target.userData.health - tickDamage);
      this.erth.store.set(`wai_character_${targetId}`, target);

      let damageLog = [`${targetAlliance} ${target.name} took ${tickDamage} additional damage from ${ability.name}`];
      const logData = { log: damageLog };
      EventBus.instance.send("wai_combatLog", logData);
    }

    if (elapsed >= duration || !target.userData.alive) {
      clearInterval(interval);
      abilityTimers.delete(timerId);
    }
  }, tickInterval * 1000);

  abilityTimers.set(timerId, interval);
};

this.applyHoT = function (targetId, ability, dampening) {
  const timerId = `hot_${targetId}_${ability.name}`;
  const targetAlliance = target.userData.isEnemy ? "Enemy" : "Ally";

  if (abilityTimers.has(timerId)) {
    clearInterval(abilityTimers.get(timerId));
  }

  const duration = ability.duration || 12;
  const tickHeal = (ability.hot || (ability.heal * 0.3)) * (1 - dampening);
  const tickInterval = 3;
  let elapsed = 0;

  const interval = setInterval(() => {
    elapsed += tickInterval;

    const target = this.erth.store.get(`wai_character_${targetId}`);
    if (target && target.userData.alive) {
      target.userData.health = Math.min(target.userData.maxHealth, target.userData.health + tickHeal);
      this.erth.store.set(`wai_character_${targetId}`, target);

      let healLog = [`${targetAlliance} ${target.name} was healed ${tickHeal} additional health by ${ability.name}`];
      const logData = { log: healLog };
      EventBus.instance.send("wai_combatLog", logData);
    }

    if (elapsed >= duration || !target.userData.alive) {
      clearInterval(interval);
      abilityTimers.delete(timerId);
    }
  }, tickInterval * 1000);

  abilityTimers.set(timerId, interval);
};

this.update = function (deltaTime) {
  // Poll for ability use signals
  characterAbilities.forEach((charData, characterId) => {
    if (charData.gcdUntil > 0) {
      charData.gcdUntil = Math.max(0, charData.gcdUntil - deltaTime);
    }

    charData.abilities.forEach(ability => {
      if (ability.currentCooldown > 0) {
        ability.currentCooldown = Math.max(0, ability.currentCooldown - deltaTime);
      }
    });

    if (charData.castingAbility) {
      charData.castProgress += deltaTime;
      const castTime = charData.castingAbility.castTime || 2.0;

      if (charData.castProgress >= castTime) {
        const targetId = charData.castingTarget;
        this.performAbilityEffect(characterId, targetId, charData.castingAbility);

        charData.castingAbility.currentCooldown = charData.castingAbility.cooldown || 0;
        charData.castingAbility = null;
        charData.castingTarget = null;
        charData.castProgress = 0;
      }
    }
  });
};

this.dispose = function () {
  abilityTimers.forEach(timer => clearInterval(timer));
  abilityTimers.clear();
  dotTimers.clear();
  characterAbilities.clear();
  this.removeEventListener();
};

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}