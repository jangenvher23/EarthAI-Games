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
let player;
let cssRenderer;
let inputManager;
const worldSpaceElements = [];

let object;
let css3dObj;

const collectUi = {
  main: undefined,
  primary: undefined,
}

const collectTarget = [];
const collectTargetUuids = new Set();
let collectDuration = 2;
let distanceThreshold = 5.15;
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  camera = _game.camera;
  player = _game.player;
  cssRenderer = _game.app.rendererCSS;
  inputManager = _game.inputManager;

  const attr = this.attributes;
  collectDuration = attr.collectDuration ?? 2;
  distanceThreshold = attr.distanceThreshold ?? 5.15;

  const targets = getTargetObjectsFromAttributes(attr);
  addObjectToCollectTarget(targets);
  UIKitPointerEvents.initialize(game);
}

const raycaster = new THREE.Raycaster();
this.onStart = function () {
  console.error("Collect .", this.id);
  object = game.multiplayerState ? player : this.target;
  if (!object.userData.collected) object.userData.collected = [];

  buildUI();

  EventBus.instance.subscribe(EVENTS.START_GAME, onGameStart);
  EventBus.instance.subscribe(EVENTS.ADD_TO_TARGET, onAddObjectToCollect);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
}

function onGameStart(event, data) {
  object.userData.collected.length = 0;
}

const FRAME_THRESHOLD = 10;
let framesElapsed = 0;
this.update = function (deltaTime) {
  collecting(deltaTime);

  if (objRoot.visible) {
    objRoot.lookAt(camera.position);
  }

  framesElapsed++;
  if (framesElapsed <= FRAME_THRESHOLD) return;
  checkTarget();

  framesElapsed = 0;
}

let raycastTarget = undefined;
function checkTarget() {
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  const hits = raycaster.intersectObjects(collectTarget, true);

  if (hits.length <= 0) {
    if (objRoot.visible && !isCollecting) {
      removeUiToObject(raycastTarget);
      raycastTarget = undefined;
    }
    return;
  }

  if (hits[0].distance > distanceThreshold) return;
  if (objRoot.visible && objRoot.parent) return;
  objRoot.visible = true;
  const target = getParent(hits[0].object);
  addUiToObject(target);
  raycastTarget = target;
}

function onKeyDown(event) {
  if (event.code === 'KeyE')
    if (!isCollecting) collect();
}

function onKeyUp(event) {
  if (event.code === 'KeyE') {
    if (isCollecting) cancelCollect();
  }
}

function getTargetObjectsFromAttributes(attributes) {
  const targets = [];
  for (const uuid of attributes.targets) {
    const target = game.scene.getObjecyByProperty('uuid', uuid);
    targets.push(target);
  }

  return targets;
}

function onAddObjectToCollect(event, data) {
  const { targets } = data;
  addObjectToCollectTarget(targets);
}

function addObjectToCollectTarget(targets) {
  for (const target of targets) {
    collectTarget.push(target);
    collectTargetUuids.add(target.uuid);
  }
}

let isCollecting = false;
let objectToCollect = undefined;
function collect() {
  if (!raycastTarget) return;
  if (player.userData.inventory.itemCount >= player.userData.inventory.maxCount) return;
  if (isCollecting) return;
  if (collectTarget.length <= 0) return;
  if (!!raycastTarget.userData.isCollected) return;

  startCollect(raycastTarget);
}

function startCollect(target) {
  isCollecting = true;
  collectingElapsed = 0;
  objectToCollect = target;

  inputManager.pause();

}

let collectingElapsed = 0;
let currentTargetUuid = '';
function collecting(deltaTime) {
  if (!isCollecting) return;

  // If player gets hit by the monster, they get respawned. So this should cancel the collect progress
  const distance = player.position.distanceToSquared(objectToCollect.position);
  if (distance >= distanceThreshold * distanceThreshold) { 
    cancelCollect();
    return;
  }

  collectingElapsed += deltaTime;

  const currentWidth = `${(collectingElapsed / collectDuration) * 100}%`;
  collectUi.primary.setProperties({ width: currentWidth });

  const currentScale = 1.5 + ((collectingElapsed / collectDuration) * 0.5);
  objRoot.scale.setScalar(currentScale);

  if (collectingElapsed >= collectDuration) completeCollect();
}

function cancelCollect() {
  isCollecting = false;
  collectingElapsed = 0;

  collectUi.primary.setProperties({ width: '0%' });
  objRoot.scale.setScalar(1.5);
  objectToCollect = undefined;
  inputManager.resume();
}

function completeCollect() {
  if (!objectToCollect) return;

  object.userData.collected.push(objectToCollect);
  objectToCollect.dispatchEvent({ type: EVENTS.COLLECTED });
  EventBus.instance.send(EVENTS.COLLECTED, { collected: objectToCollect });
  objectToCollect.userData.isCollected = true;

  cancelCollect();
}

function addUiToObject(obj) {
  obj.add(objRoot);
  objRoot.position.set(0, 1, 0);
  objRoot.scale.setScalar(1.5);
}

function removeUiToObject(obj) {
  obj.remove(objRoot);
  objRoot.visible = false;
}

let objRoot = new THREE.Object3D();
function buildUI() {
  const root = new Root(game.app.renderer, {
    sizeX: 2,
    sizeY: 0.3,
    pixelSize: 0.01,
    anchorX: "center",
    anchorY: "middle",
    width: '50%',
  });

  collectUi.main = new UIKit.Container({
    flexDirection: "row",
    width: 32,
    height: 32,
    backgroundColor: 0x240d06,
    borderRadius: 4,
    // overflow: 'hidden',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  });

  const buttonText = new UIKit.Text({
    text: 'E',
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 0xFFFFFF,
    paddingLeft: 20,
  });

  collectUi.main.add(buttonText);

  collectUi.primary = new UIKit.Container({
    positionType: 'absolute',
    width: '0%',
    height: '100%',
    backgroundColor: 0x856660, // #856660ff
    borderRadius: 4,
  });

  root.add(collectUi.main);
  collectUi.main.add(collectUi.primary);
  objRoot.add(root);
  objRoot.visible = false;
  UIKitPointerEvents.registerRoot(root);
}

function getParent(child) {
  if (!child) return undefined;

  let target = child;
  let iteration = 0;
  while (!target.parent.isScene && iteration < 100) {
    iteration++;
    target = target.parent;
  }

  return target;
}