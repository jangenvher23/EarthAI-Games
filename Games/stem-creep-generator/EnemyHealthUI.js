class Root extends UIKit.Container {
  constructor(renderer, properties, initialClasses, config) {
    const useNodeMaterial = "backend" in renderer;
    const renderContext = config?.renderContext
      ? { ...config.renderContext, useNodeMaterial }
      : { requestFrame: () => { }, useNodeMaterial };

    super(properties, initialClasses, {
      ...config,
      renderContext,
    });
  }
}

let game;
let scene;
let camera;
let object;

const healthUi = {
  main: undefined,
  obj: undefined,
  name: undefined,
  barPrimary: undefined,
  barText: undefined,
}

const healthInfo = {
  current: 200,
  max: 200,
  defaultDamageTaken: 5,
}

const uiPosition = new THREE.Vector3();
const uiScale = new THREE.Vector3();
const eventInfo = {
  onSpawnEventName: 'enemy:onSpawn',
  onHealthIncreaseEventName: 'enemy:onHealthIncrease',
  onHealthDecreaseEventName: 'enemy:onHealthDecrease',
}

const uiVisibility = {
  raycaster: undefined,
  refreshInterval: 15,
  distanceToHide: 2500,
  occluders: []
};

let isForScriptRegister;
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  camera = _game.camera;

  const attr = this.attributes;
  uiPosition.set(attr.position.x, attr.position.y, attr.position.z);
  uiScale.set(attr.scale.x / 100, attr.scale.y / 100, attr.scale.z);
  eventInfo.onSpawnEventName = attr.eventInfo.onSpawnEventName;
  eventInfo.onHealthIncreaseEventName = attr.eventInfo.onHealthIncreaseEventName;
  eventInfo.onHealthDecreaseEventName = attr.eventInfo.onHealthDecreaseEventName;

  isForScriptRegister = attr.isForScriptRegister ?? false;
}

this.onStart = function () {
  if (isForScriptRegister) {
    this.onStart = () => { };
    this.update = () => { };
    game.enemyHealthUi = {
      id: this.id,
    }
    return;
  }

  console.error(this.target.name, '.', this.id);
  object = this.target;

  const uiHealth = game.uiHealth;
  uiHealth.healthBars.push(this);
  uiVisibility.raycaster = uiHealth.raycaster;
  uiVisibility.refreshInterval = uiHealth.refreshInterval;
  uiVisibility.distanceToHide = uiHealth.distanceToHide;
  uiVisibility.occluders = [...uiHealth.occluders];
  uiVisibility.occluders.push(object); //Add object for checking UI visibility

  subscribeEventListeners();
}

this.update = function (deltaTime) {
  //changeVisibilityOnDistance();
  if (objRoot.visible) {
    objRoot.lookAt(game.player.position);
  }
}

this.onStop = function () {
  onRemoveScript();
}

this.dispose = function () {
  onRemoveScript();
}

function onRemoveScript() {
  removeEventListeners();
  detachUI();
}

function initUi() {
  UIKitPointerEvents.initialize(game);
}

let objRoot = new THREE.Object3D();
function buildUi() {
  const healthRoot = new Root(game.app.renderer, {
    positionType: 'absolute',
    width: 312,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#27272a',
    borderWidth: 0.5,
    borderColor: '#D9D9D9',
    justifyContent: 'flex-start',
    flexDirection: 'column',
    overflow: 'hidden',
    opacity: 0.85,
  });

  const nameContainer = new UIKit.Container({
    width: '100%',
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  });

  const nameText = new UIKit.Text({
    text: 'SPIDER',
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
  });

  nameContainer.add(nameText);

  const divider = new UIKit.Container({
    width: '100%',
    height: 6,
    // background:
    //   'linear-gradient(180deg, #F7AD82 0%, #DF5927 33.65%, #CE4C26 64.42%, #743113 100%)',
    backgroundColor: '#DF5927',
    borderWidth: 0.5,
    borderColor: '#000000',
  });

  const healthBarContainer = new UIKit.Container({
    width: '100%',
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  });

  const healthBar = new UIKit.Container({
    width: '95%',
    height: 16,
    backgroundColor: '#2B241B',
    borderWidth: 2,
    borderColor: '#1F1714',
    positionType: 'relative',
    justifyContent: 'flex-start',
  });

  const barPrimary = new UIKit.Container({
    positionType: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    width: '80%', // <-- dynamic
    backgroundColor: '#62D51F'
    // background:
    //   'linear-gradient(180deg, #62D51F 0%, #62D51F 33.65%, #3EA50F 64.42%, #3EA50F 100%)',
  });

  const barText = new UIKit.Text({
    text: '160/200',
    fontSize: 15,
    color: '#FFFFFF',
    positionType: 'absolute',
    positionLeft: '50%',
    positionTop: '50%',
    transformTranslateX: '-50%',
    transformTranslateY: '-50%',
  });

  healthBar.add(barPrimary);
  healthBar.add(barText);

  healthBarContainer.add(healthBar);

  healthRoot.add(nameContainer);
  healthRoot.add(divider);
  healthRoot.add(healthBarContainer);

  healthUi.main = healthRoot;
  healthUi.name = nameText;
  healthUi.barPrimary = barPrimary;
  healthUi.barText = barText;

  healthUi.obj = objRoot;

  objRoot.add(healthRoot);
  object.add(objRoot);
  objRoot.position.set(0, 2, 0);
  objRoot.scale.setScalar(0.6);

  UIKitPointerEvents.registerRoot(healthRoot);
}

function detachUI() {
  const root = healthUi.main;
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    root.dispose();
    healthUi.main = null;
  }

  UIKitPointerEvents.deinitialize();
}

function subscribeEventListeners() {
  object.addEventListener(eventInfo.onSpawnEventName, onSpawn);
  object.addEventListener(eventInfo.onHealthIncreaseEventName, onHealthIncrease);
  object.addEventListener(eventInfo.onHealthDecreaseEventName, onHealthDecrease);
}

function removeEventListeners() {
  object.removeEventListener(eventInfo.onSpawnEventName, onSpawn);
  object.removeEventListener(eventInfo.onHealthIncreaseEventName, onHealthIncrease);
  object.removeEventListener(eventInfo.onHealthDecreaseEventName, onHealthDecrease);
}

function onSpawn(data) {
  const { name, health } = data;
  
  buildUi();
  objRoot.visible = true;

  healthInfo.current = health;
  healthInfo.max = health;
  healthInfo.defaultDamageTaken = Math.round(health / 4);
  healthUi.name.setProperties({ text: name })
  healthUi.barPrimary.setProperties({ width: '100%' });
  healthUi.barText.setProperties({ text: `${healthInfo.current}/${healthInfo.max}` });
}

function onHealthIncrease(data) {
  const { health } = data;
  changeHealth(health);
  // other increase behavior...
}

function onHealthDecrease(data) {
  const { damage } = data;
  const _damage = damage ?? healthInfo.defaultDamageTaken;
  changeHealth(healthInfo.current - _damage);
  // other decrease behavior...
}

function changeHealth(health) {
  healthInfo.current = health;

  if (healthInfo.current > 0) {
    const healthPercent = (healthInfo.current / healthInfo.max) * 100;
    healthUi.barPrimary.setProperties({ width: `${healthPercent}%` });
    healthUi.barText.setProperties({ text: `${healthInfo.current}/${healthInfo.max}` });
  } else {
    healthUi.obj.visible = false;
  }
}