let game;
const characters = [];
const registeredEvents = [];

const CLASSES = {
  warrior: { name: 'Warrior', color: 0xc79c6e, role: 'melee', health: 45000, damage: 8000, rage: 500 },
  hunter: { name: 'Hunter', color: 0xabd473, role: 'ranged', health: 40000, damage: 9000 },
  priest: { name: 'Priest', color: 0xffffff, role: 'healer', health: 38000, damage: 4500, mana: 100000 },
  druid: { name: 'Druid', color: 0xff7d0a, role: 'healer', health: 40000, damage: 5000, mana: 100000 },
  mage: { name: 'Mage', color: 0x69ccf0, role: 'ranged', health: 36000, damage: 8500 },
  death_knight: { name: 'Death Knight', color: 0xc41e3a, role: 'melee', health: 50000, damage: 7000 },
  paladin: { name: 'Paladin', color: 0xf58cba, role: 'melee', health: 48000, damage: 9500, mana: 100000 },
  rogue: { name: 'Rogue', color: 0xfff569, role: 'melee', health: 38000, damage: 7500, energy: 1000 },
  shaman: { name: 'Shaman', color: 0x0070de, role: 'healer', health: 42000, damage: 4000, mana: 100000 },
  warlock: { name: 'Warlock', color: 0x8787ed, role: 'ranged', health: 44000, damage: 12000 },
  demon_hunter: { name: 'Demon Hunter', color: 0xa330c9, role: 'melee', health: 42000, damage: 8500 },
  monk: { name: 'Monk', color: 0x00ff96, role: 'melee', health: 41000, damage: 8000 }
};

this.init = function (_game) {
  game = _game;

  console.error("Characters");
};

this.spawnAllTeams = async function () {
  this.clearAllCharacters();

  const allyClasses = ['warrior', 'priest', 'mage'];
  const enemyClasses = this.erth.store.get('wai_enemyRoster'); //['death_knight', 'druid', 'warlock'];

  const allyTeam = [];
  const enemyTeam = [];

  for (let i = 0; i < 3; i++) {
    const allyChar = await this.createCharacter(allyClasses[i], false, i);
    const enemyChar = await this.createCharacter(enemyClasses[i], true, i);

    allyTeam.push(allyChar);
    enemyTeam.push(enemyChar);
    characters.push(allyChar, enemyChar);
  }

  this.erth.store.set('wai_allyTeam', allyTeam);
  this.erth.store.set('wai_enemyTeam', enemyTeam);
  this.erth.store.set('wai_allCharacters', characters);

  EventBus.instance.send("wai_spawnTeams:done");
};

this.createCharacter = async function (classType, isEnemy, index) {
  const classData = CLASSES[classType];
  const model = await this.loadCharacterModel(classType);

  if (!model) {
    console.error(`Failed to load model for ${classType}`);
    return null;
  }

  const threeObj = model._internal.three;
  const xOffset = isEnemy ? 10 : -10;
  const zSpacing = 3;
  const zOffset = (index - 1) * zSpacing;

  threeObj.position.set(xOffset, 6, zOffset);
  threeObj.userData.isRuntimeOnly = true;

  const teamColor = isEnemy ? 0xff4444 : 0x44ff44;
  const ringGeo = new THREE.TorusGeometry(0.7, 0.06, 16, 32);
  const ringMat = new THREE.MeshStandardNodeMaterial({ color: teamColor, emissive: teamColor, emissiveIntensity: 0.5 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  threeObj.add(ring);

  threeObj.name = classData.name;
  threeObj.userData.classType = classType;
  threeObj.userData.classData = classData;
  threeObj.userData.health = classData.health;
  threeObj.userData.maxHealth = classData.health;
  threeObj.userData.damage = classData.damage;
  threeObj.userData.armor = 0.3;
  threeObj.userData.isEnemy = isEnemy;
  threeObj.userData.alive = true;
  threeObj.userData.target = null;
  threeObj.userData.ccUntil = 0;
  threeObj.userData.ccType = null;
  threeObj.userData.currentlyCasting = null;
  threeObj.userData.castUntil = 0;
  threeObj.userData.gcdUntil = 0;
  threeObj.userData.auras = [];
  threeObj.userData.comboPoints = 0;
  threeObj.userData.teamColor = teamColor;

  const resources = ['mana', 'rage', 'energy']
  for (const resource of resources) {
    if (classData[resource]) {
      threeObj.userData[resource] = classData[resource];

      const maxKey = 'max' + resource.charAt(0).toUpperCase() + resource.slice(1);
      threeObj.userData[maxKey] = classData[resource];
      break;
    }
  }

  EventBus.instance.send("wai_initializeCharacterAbility", { character: threeObj });

  if (threeObj.animations && threeObj.animations.length > 0) {
    const mixer = new THREE.AnimationMixer(threeObj);
    threeObj.userData.mixer = mixer;
    threeObj.userData.actions = {};

    threeObj.animations.forEach(clip => {
      const action = mixer.clipAction(clip);
      threeObj.userData.actions[clip.name] = action;
    });

    if (threeObj.userData.actions['idle']) {
      threeObj.userData.actions['idle'].play();
    } else if (threeObj.animations[0]) {
      mixer.clipAction(threeObj.animations[0]).play();
    }
  }

  await this.erth.scene.addObject(model, this.gameObject);

  if (classType === 'warlock') {
    const pet = await this.createPet('felhunter', isEnemy, model);
    threeObj.userData.pet = pet;
  } else if (classType === 'hunter') {
    const pet = await this.createPet('raptor', isEnemy, model);
    threeObj.userData.pet = pet;
  }

  return threeObj;
};

this.loadCharacterModel = async function (classType) {
  const assetMap = {
    warrior: this.getAttribute("WarriorAsset"),
    death_knight: this.getAttribute("DeathKnightAsset"),
    demon_hunter: this.getAttribute("DemonHunterAsset"),
    druid: this.getAttribute("DruidAsset"),
    mage: this.getAttribute("MageAsset"),
    monk: this.getAttribute("MonkAsset"),
    rogue: this.getAttribute("RogueAsset"),
    paladin: this.getAttribute("PaladinAsset"),
    shaman: this.getAttribute("ShamanAsset"),
    hunter: this.getAttribute("HunterAsset"),
    priest: this.getAttribute("PriestAsset"),
    warlock: this.getAttribute("WarlockAsset")
  };

  const asset = assetMap[classType];
  if (!asset) {
    console.error(`No asset configured for class: ${classType}`);
    return null;
  }

  try {
    const instance = await this.erth.asset.model.createInstance(asset);
    return instance;
  } catch (error) {
    console.error(`Error loading model for ${classType}:`, error);
    return null;
  }
};

this.createPet = async function (petType, isEnemy, owner) {
  const asset = petType === 'felhunter' ? this.getAttribute("FelhunterAsset") : this.getAttribute("RaptorAsset");
  if (!asset) return null;

  try {
    const model = await this.erth.asset.model.createInstance(asset);
    const pet = model._internal.three;
    pet.scale.set(0.8, 0.8, 0.8);

    const offsetX = isEnemy ? 1 : -1;
    const offsetZ = 1.5;
    pet.position.set(owner.position.x + offsetX, 6, owner.position.z + offsetZ);
    pet.userData.isRuntimeOnly = true;

    pet.userData.isPet = true;
    pet.userData.owner = owner;
    pet.userData.health = petType === 'felhunter' ? 20000 : 18000;
    pet.userData.maxHealth = pet.userData.health;
    pet.userData.damage = petType === 'felhunter' ? 3000 : 3500;
    pet.userData.alive = true;
    pet.userData.target = null;
    pet.userData.isEnemy = isEnemy;

    await this.erth.scene.addObject(model, this.gameObject);
    characters.push(pet);

    return pet;
  } catch (error) {
    console.error(`Error loading pet ${petType}:`, error);
    return null;
  }
};

this.playAnimation = function (character, animName) {
  if (!character || !character.userData.mixer || !character.userData.actions) return;

  const actions = character.userData.actions;
  if (actions[animName]) {
    Object.keys(actions).forEach(key => {
      if (key !== animName) actions[key].stop();
    });
    actions[animName].reset().play();
  }
};

this.clearAllCharacters = function () {
  characters.forEach(char => {
    if (char) {
      char.traverse(node => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) {
            node.material.forEach(mat => mat.dispose());
          } else {
            node.material.dispose();
          }
        }
      });
      char.parent?.remove(char);
    }
  });
  characters.length = 0;
  this.erth.store.set('wai_allyTeam', []);
  this.erth.store.set('wai_enemyTeam', []);
  this.erth.store.set('wai_allCharacters', []);
};

this.onStart = function () {
  registeredEvents.push(EventBus.instance.subscribe("wai_spawnTeams", this.onSpawnTeamEvent.bind(this)));
};

this.onSpawnTeamEvent = function (event, data) {
  if (characters.length === 0) {
    this.erth.store.set('wai_spawnTeams', false);
    this.spawnAllTeams();
  }
}

this.update = function (deltaTime) {
  //const shouldSpawn = this.erth.store.get('wai_spawnTeams');

  const shouldClear = this.erth.store.get('wai_clearCharacters');
  if (shouldClear) {
    this.erth.store.set('wai_clearCharacters', false);
    this.clearAllCharacters();
  }

  characters.forEach(char => {
    if (char && char.userData.mixer) {
      char.userData.mixer.update(deltaTime);
    }
  });
};

this.onEditorAdded = function () { };
this.onEditorDispose = function () { };

this.dispose = function () {
  this.clearAllCharacters();
  this.removeEventListeners();
};

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}
