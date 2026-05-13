const creepGenSvg = {
  exit: `
  <svg class="exit-icon" viewBox="0 0 20 20" fill="none">
    <path d="M7.28033 6.21967C6.98744 5.92678 6.51256 5.92678 6.21967 6.21967C5.92678 6.51256 5.92678 6.98744 6.21967 7.28033L8.93934 10L6.21967 12.7197C5.92678 13.0126 5.92678 13.4874 6.21967 13.7803C6.51256 14.0732 6.98744 14.0732 7.28033 13.7803L10 11.0607L12.7197 13.7803C13.0126 14.0732 13.4874 14.0732 13.7803 13.7803C14.0732 13.4874 14.0732 13.0126 13.7803 12.7197L11.0607 10L13.7803 7.28033C14.0732 6.98744 14.0732 6.51256 13.7803 6.21967C13.4874 5.92678 13.0126 5.92678 12.7197 6.21967L10 8.93934L7.28033 6.21967Z" fill="#FAFAFA"/>
  </svg>`
}

const instantCreep = {
  main: undefined,
  exitButton: undefined,
  creepButtonContainer: undefined,
  creepButtons: [],
}

const monsterInfo = {
  health: 100,
  attackDamage: 10,
  attackSpeed: 1,
  movementSpeed: 5,
  minimumFollowDistance: 3,
  maximumFollowDistance: 10,
  targetKilledEventName: "target:killed",
  targetDamagedEventName: "target:damaged",
  onTakeDamageEventName: "enemy:onTakeDamage",
  onDeathEventName: "enemy:onDeath"
}

const eventInfo = {
  toggleModalEventName: undefined,
  closeModalSendEventName: undefined,
}

this.creepProperties = []; // { name, icon, model } []
this.registeredButtonEvents = [];

this.game = undefined;
const sfx = {
  spawn: undefined,
}

this.spawnDistance = {
  min: 0,
  max: 0,
  maxHorizontalOffset: 50,
}
this.maxSpawnHeight = 100;

this.init = function (_game) {
  this.game = _game;
  const attr = this.attributes;
  this.spawnDistance.min = attr.spawnDistance.min;
  this.spawnDistance.max = attr.spawnDistance.max;
  this.spawnDistance.maxHorizontalOffset = attr.spawnDistance.maxHorizontalOffset;
  this.maxSpawnHeight = attr.maxSpawnHeight;

  eventInfo.toggleModalEventName = attr.eventInfo.toggleModalEventName;
  eventInfo.closeModalSendEventName = attr.eventInfo.closeModalSendEventName;

  this.initUi();
}

const toRemoveLater = [];
this.onStart = async function () {
  console.error(this.target.name, '.', this.id);
  this.addToCreepProperties(this.attributes);
  //this.drawUi();
  this.buildUi();
  this.subscribeEventListeners();

  setTimeout(() => {
    for (const toRemove of toRemoveLater) {
      toRemove();
    }
  }, 1000);

  if (this.attributes.sfx.spawn) {
    const spawnSfxUrl = await getSFX(this.attributes.sfx.spawn);
    if (!spawnSfxUrl) return;
    sfx.spawn = await loadSound(spawnSfxUrl, false, 0.2, false);
  }
}

this.update = function (deltaTime) {

}

this.onStop = function () {
  this.detachUI();
  this.removeEventListeners();
}

this.dispose = function () {
  this.detachUI();
  this.removeEventListeners();
}

this.addToCreepProperties = function (attributes) {
  for (const creep of attributes.creepInfo) {
    const info = {
      name: creep.name,
      icon: creep.icon,//window.location.origin + creep.icon,
      models: [...this.addModelsToArray(creep.models)],
      targetTags: [...creep.targetTags],
      scale: { min: creep.minScale, max: creep.maxScale },
    }
    this.creepProperties.push(info);
  }
}

this.addModelsToArray = function (models) {
  const modelArray = [];
  for (const model of models) {
    const cModel = this.game.scene.getObjectByProperty('uuid', model);
    modelArray.push(cModel);

    toRemoveLater.push(() => {
      cModel.position.set(0, 0, 0);
      cModel.updateMatrix();
      cModel.updateMatrixWorld(true);
      this.game.removeObject(cModel);
    });
  }

  return modelArray;
}

let root;
this.initUi = function () {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
    '*': {
      depthTest: false,
    },
    renderOrder: 1,
    '*': { renderOrder: 1 },
  });
  game.uiCamera.add(root);
  UIKitPointerEvents.registerRoot(root);
}

this.buildUi = function onStart() {
  const isLandscape = window.innerWidth > window.innerHeight;
  const _scale = isLandscape ? (window.innerWidth / 1920) : (window.innerHeight / 1080);
  const scale = !isLandscape ? _scale : // If portrait
                _scale > 0.7 ? 1 : _scale * 1.5; // If landscape

  const creepRoot = new UIKit.Container({
    positionType: 'absolute',
    positionTop: 0,
    width: '100%',
    height: 128 * scale,
    pointerEvents: 'auto',
  });

  root.add(creepRoot);

  const modal = new UIKit.Container({
    width: '100%',
    height: 100 * scale, //'100%',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    //background: 'linear-gradient(162.39deg, rgba(136,155,180,1), rgba(31,41,56,1))',
    //backgroundColor: 'rgba(136,155,180,1)',
    // borderRadius: 12,
    // borderWidth: 3,
    // borderColor: '#BAB3B1',
  });

  creepRoot.add(modal);

  // const header = new UIKit.Container({
  //   width: '100%',
  //   height: 55,
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   paddingTop: 4,
  //   paddingRight: 0,
  //   paddingBottom: 0,
  //   paddingLeft: 10,
  //   borderBottomWidth: 3,
  //   borderColor: '#000000',
  // });

  // modal.add(header);

  // const title = new UIKit.Text({
  //   text: 'Creep Generator',
  //   fontSize: 28,
  //   fontWeight: '900',
  //   color: '#FFFFFF',
  // });

  // header.add(title);

  // const exitBtn = new UIKit.Container({
  //   positionType: 'absolute',
  //   positionRight: 4,
  //   width: 48,
  //   height: 48,
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   cursor: 'pointer',
  //   onPointerEnter: () => {
  //     exitBtn.setProperties({ opacity: 0.8 });
  //   },
  //   onPointerLeave: () => {
  //     exitBtn.setProperties({ opacity: 1 });
  //   },
  //   onPointerDown: () => {
  //     exitBtn.setProperties({ opacity: 0.45 });
  //   },
  //   onPointerUp: () => {
  //     exitBtn.setProperties({ opacity: 0.8 });
  //   },
  //   onClick: () => {
  //     //creepRoot.setStyle({ display: 'none' });
  //   },
  // });

  // const exitIcon = new UIKit.Svg({
  //   width: '100%',
  //   height: '100%',
  //   content: creepGenSvg.exit,
  // });

  // exitBtn.add(exitIcon);
  // header.add(exitBtn);

  const selection = new UIKit.Container({
    width: 300 * scale,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 25,
    paddingX: 16,
    paddingY: 8,
    backgroundColor: 'hsl(216, 29%, 17%)',
    borderBottomRadius: 12,
    borderWidth: 3,
    borderColor: '#BAB3B1',
  });

  modal.add(selection);

  const createCreepButton = (key, iconUrl, onClick = () => { }) => {
    const btn = new UIKit.Container({
      width: 64 * scale,
      height: 64 * scale,
      flexDirection: 'row',
      alignItems: 'center',
      // borderRadius: 4,
      // borderWidth: 2,
      // borderColor: '#D9D9D9',
      // backgroundColor: 'rgba(194,210,227,0.2)',
      opacity: 0.85,
      cursor: 'pointer',
      //boxShadow: '0px 12px 12px rgba(0,0,0,0.25)',
      // onPointerEnter: () => {
      //   btn.setProperties({ filter: 'brightness(1.2)' });
      // },
      // onPointerLeave: () => {
      //   btn.setProperties({ filter: 'brightness(1)' });
      // },
      onClick: onClick,
      renderOrder: 2,
    });

    const icon = new UIKit.Image({
      width: 64 * scale,
      height: 64 * scale,
      src: iconUrl ? iconUrl : '',
      objectFit: 'contain',
    });

    const _onPointerDown = () => {
      icon.setProperties({ opacity: 0.4, transformScaleX: 1.05, transformScaleY: 1.05 });
      btn.setProperties({
        opacity: 0.4,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#ffe23c',
      });
    };

    const _onPointerUp = () => {
      icon.setProperties({ opacity: 1, transformScaleX: 1, transformScaleY: 1 });
      btn.setProperties({
        opacity: 0.85,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: 'rgba(255, 226, 60, 0)',
      });
    };

    btn.setProperties({
      onPointerDown: _onPointerDown,
      onPointerUp: _onPointerUp,
    });

    btn.event = {
      onPointerDown: _onPointerDown,
      onPointerUp: _onPointerUp,
      onClick: onClick,
    }

    // const nameWrap = new UIKit.Container({
    //   width: '38%',
    //   height: '100%',
    //   justifyContent: 'center',
    //   alignItems: 'center',
    // });

    // const nameText = new UIKit.Text({
    //   text: name,
    //   fontSize: 32,
    //   fontWeight: '900',
    //   color: '#FFFFFF',
    // });

    const hotkey = new UIKit.Text({
      positionType: 'absolute',
      positionLeft: '100%',
      positionTop: `100%`,
      text: key,
      fontSize: 16 * scale,
      fontWeight: '900',
      color: '#FFFFFF',
      transformTranslateX: '-50%',
      transformTranslateY: '-50%',
    });

    // const countWrap = new UIKit.Container({
    //   positionType: 'absolute',
    //   positionTop: '75%',
    //   width: '100%',
    //   height: '100%',
    //   justifyContent: 'center',
    //   alignItems: 'center',
    // });

    // const count = new UIKit.Text({
    //   text: '0',
    //   fontSize: 24,
    //   fontWeight: '900',
    //   color: '#FFFFFF',
    // });

    //nameWrap.add(nameText);

    //countWrap.add(count);
    btn.add(icon);
    btn.add(hotkey);
    //btn.add(countWrap);

    return btn;
  };

  const assignCreepButtons = function (script, container) {
    const hotkeys = ['Z', 'X', 'C'];
    const buttons = []
    for (let i = 0; i < script.creepProperties.length; i++) {
      const creep = script.creepProperties[i];
      const onClick = () => script.spawnCreep(creep.models, creep.name, creep.targetTags, creep.scale);
      const creepBtn = createCreepButton(hotkeys[i] ?? '', creep.icon, onClick);
      buttons.push(creepBtn);
      container.add(creepBtn);
    }

    return buttons;
  };

  const creepButtons = assignCreepButtons(this, selection);

  instantCreep.main = creepRoot;
  //instantCreep.exitButton = exitBtn;
  instantCreep.creepButtonContainer = selection;
  instantCreep.creepButtons = creepButtons;
};

this.onKeyDown = function (event) {
  let button;
  switch (event.code) {
    case 'KeyZ':
      button = instantCreep.creepButtons[0];
      break;
    case 'KeyX':
      button = instantCreep.creepButtons[1];
      break;
    case 'KeyC':
      button = instantCreep.creepButtons[2];
      break;
    default:
      return;
  }

  button.event.onPointerDown();
}

this.onKeyUp = function (event) {
  let button;
  switch (event.code) {
    case 'KeyZ':
      button = instantCreep.creepButtons[0];
      break;
    case 'KeyX':
      button = instantCreep.creepButtons[1];
      break;
    case 'KeyC':
      button = instantCreep.creepButtons[2];
      break;
    default:
      return;
  }

  button.event.onClick();
  button.event.onPointerUp();
}

this.onEnterModal = function (event) {
  globalThis.hoverUi = event.currentTarget.id;
}

this.onLeaveModal = function (event) {
  if (!!event.currentTarget?.id && event.currentTarget?.id !== globalThis.hoverUi) return;
  globalThis.hoverUi = undefined;
}

this.assignButtonEvent = function (button, event, onEvent) {
  if (!button) {
    console.warn("[Button Events] Button not found:", button, "Event:", event);
    return;
  }

  button.addEventListener(event, onEvent);
  this.registeredButtonEvents.push({ button, event, onEvent });
}

this.subscribeEventListeners = function () {
  document.addEventListener('keyup', this.onKeyUp.bind(this));
  document.addEventListener('keydown', this.onKeyDown.bind(this));
  EventBus.instance.subscribe(eventInfo.toggleModalEventName, this.toggleModal.bind(this));
}

this.removeEventListeners = function () {
  for (const eventInfo of this.registeredButtonEvents) {
    const { button, event, onEvent } = eventInfo;
    if (!button) continue;
    button.removeEventListener(event, onEvent);
  }
  document.removeEventListener('keyup', this.onKeyUp.bind(this));
  document.removeEventListener('keydown', this.onKeyDown.bind(this));
  EventBus.instance.unsubscribe(eventInfo.toggleModalEventName, this.toggleModal.bind(this));
}

this.toggleModal = function (event, data) {
  if (data.toggle) {
    this.openModal();
  } else {
    this.closeModal();
  }
}

this.openModal = function () {
  //instantCreep.main.style.display = 'flex';
  instantCreep.main.setProperties({ opacity: 1, transformTranslateY: 1 });
}

this.closeModal = function () {
  //instantCreep.main.style.display = 'none';
  instantCreep.main.setProperties({ opacity: 0, transformTranslateY: -1000 });
  EventBus.instance.send(eventInfo.closeModalSendEventName);
}

this.spawnCreep = async function (creepModels, name, targetTags, scale) {
  if (creepModels.length === 0) {
    console.error(`No Models found for the selected creep. Failed to spawn creep.`);
    return;
  }
  const randIndex = THREE.MathUtils.randInt(0, creepModels.length - 1);
  const creepModel = creepModels[randIndex];
  if (!creepModel) {
    console.error(`Missing Creep Model of ${name}. Failed to spawn creep.`);
    return;
  }

  if (sfx.spawn) {
    sfx.spawn.stop();
    sfx.spawn.play();
  }

  creepModel.userData.animation = undefined;
  const creep = this.game.cloneObject(creepModel);
  await this.addToScene(creep, name, targetTags, scale);
}

this.creepSpawnPosition = new THREE.Vector3();
this.defaultPosition = new THREE.Vector3(0, -1000, 0);
this.addToScene = async function (creep, name, targetTags, scale) {
  creep.name = name;
  creep.userData.targetTags = [...targetTags];

  let creepModel = creep.children[0];

  if (creepModel) {
    creepModel.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(creepModel);
    const center = new THREE.Vector3();
    box.getCenter(center);
    creepModel.position.sub(center);
  }

  const _scale = THREE.MathUtils.randFloat(scale.min, scale.max);
  creep.scale.set(_scale, _scale, _scale);
  addPhysics(creep, _scale);
  creep.position.copy(this.defaultPosition);
  creep.updateMatrix();

  //await addEnemyBehavior(creep);
  await game.addObject(creep);
  creep.position.copy(this.getCreepPosition(_scale));
  this.game.physics.setOrigin(creep.uuid, creep.position);
  creep.updateMatrix();
}

this.forward = new THREE.Vector3();
this.right = new THREE.Vector3();
this.creepSpawnPosition = new THREE.Vector3();
this.getCreepPosition = function (scale) {
  this.creepSpawnPosition.setScalar(0);
  this.forward.setScalar(0);
  this.right.setScalar(0);

  const randDistance = THREE.MathUtils.randFloat(spawnDistance.min, spawnDistance.max);
  this.game.camera.getWorldDirection(this.forward);
  this.right.copy(this.forward).normalize();

  // Get forward offset
  this.forward.normalize().multiplyScalar(randDistance);
  this.forward.add(this.game.camera.position);

  // Get horizontal offset
  this.right.crossVectors(this.forward, this.game.camera.up).normalize();
  const horizontalOffset = THREE.MathUtils.randFloatSpread(this.spawnDistance.maxHorizontalOffset);

  this.creepSpawnPosition.copy(forward);
  this.creepSpawnPosition.addScaledVector(right, horizontalOffset);
  this.creepSpawnPosition.y = this.getGroundHeight() + scale;
  return this.creepSpawnPosition;
}

this.raycast = new THREE.Raycaster();
this.getGroundHeight = function () {
  this.creepSpawnPosition.y = this.maxSpawnHeight;
  this.raycast.layers.set(0);
  this.raycast.set(
    this.creepSpawnPosition,
    new THREE.Vector3(0, -1, 0)
  );
  const hits = this.raycast.intersectObjects(this.game.scene.children, true);
  if (hits.length <= 0 || !hits[0]) return 1;
  else return hits[0].point.y + 1;
}

this.addPhysics = function (creep, scale) {
  if (!creep) {
    console.error("Missing Creep. Failed to add Physics.");
    return;
  }

  const anchorScale = 1 / scale;
  creep.userData.physics = {
    anchorOffset: { x: 0, y: 0, z: 0 },
    anchorScale: { x: anchorScale, y: anchorScale, z: anchorScale },
    climbable: false,
    collision_material: "Ground",
    contactDamping: 0,
    contactStiffness: 0,
    ctype: "Dynamic",
    enable_preview: false,
    enabled: true,
    friction: 1,
    inertia: { x: 0, y: 0, z: 0 },
    mass: 3,
    position: { x: 0, y: 0, z: 0 },
    restitution: 0,
    rollingFriction: 0,
    rotation: { x: 0, y: 0, z: 0 },
    rotationLock: { x: true, y: false, z: true },
    scale: { x: 1, y: 1, z: 1 },
    shape: "btCapsuleShape",
    shapeExcludesHiddenObjects: false,
    spinningFriction: 0,
    type: "rigidBody",
    userShapeOffset: { x: 0, y: 0, z: 0 },
    userShapeScale: { z: 1, x: 1, y: 1 },
  };
}

this.addEnemyBehavior = async function (creep) {
  if (!creep) {
    console.error("Missing Creep. Failed to add Enemy Behavior.");
    return;
  }
  const monsterAttributes = {
    health: monsterInfo.health,
    attackDamage: monsterInfo.attackDamage,
    attackSpeed: monsterInfo.attackSpeed,
    movementSpeed: monsterInfo.movementSpeed,
    minimumFollowDistance: monsterInfo.minimumFollowDistance,
    maximumFollowDistance: monsterInfo.maximumFollowDistance,
    targetDamagedEventName: monsterInfo.targetDamagedEventName,
    targetKilledEventName: monsterInfo.targetKilledEventName,
    onTakeDamageEventName: monsterInfo.onTakeDamageEventName,
    onDeathEventName: monsterInfo.onDeathEventName,
  }

  const throttleConfig = {
    throttlePriority: "MEDIUM",
    enableFrustumCulling: true,
    enableDistanceThrottling: true,
    requiresConsistentUpdates: false,
  }

  const options = {
    attributes: monsterAttributes,
    throttleConfig: throttleConfig,
  }

  const enemyBehaviorId = this.game.enemyv2?.id;// ?> "enemy";
  const behavior = await this.game.addBehaviorToObject(creep, enemyBehaviorId, options);
  console.warn("Added Behavior to:", creep.name, ".", creep.uuid);
}

this.detachUI = function () {
  if (root) {
    UIKitPointerEvents.unregisterRoot(root)
    if (root.parent) {
      root.parent.remove(root)
    }
    root.dispose()
    root = null
  }

  UIKitPointerEvents.deinitialize();
}