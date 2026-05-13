const happinessStyle = `
.happiness-ui {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #22253a;
  height: 20px;
  width: 150px;
  border-radius: 10px;
  visibility: visible;

  .happiness-bar-container {
    background: #556a52;
    height: 60%;
    width: 95%;
    border-radius: 16px;
    overflow: hidden;

    .happiness-bar-primary {
      background: #2fff2f;
      height: 100%;
      width: 0%;
      border-radius: 16px;
    }
  }
}

.is-panning .happiness-ui  {
  visibility: hidden;
}
`
let game;
let scene;
let camera;
let cssRenderer;

const worldSpaceElements = [];

const happinessMap = new Map(); // key: obj.uuid, value: happiness-bar-primary node

this.init = function init(_game) {
  game = _game;
  scene = game.scene;
  camera = game.camera;
  cssRenderer = game.app.rendererCSS;
}

this.onStart = function onStart() {
  console.error("Happiness UI .", this.id);

  EventBus.instance.subscribe('game:start', onGameStart);
}

let isPaused = true;
function onGameStart(event, data) {
  isPaused = false;
  
  subscribeEventListeners();
}

let happinessUiVisible = true;
this.update = function update(deltaTime) {
  if (isPaused) return;

  if (game.cameraEvents.isPanning && happinessUiVisible) {
    cssRenderer.domElement.classList.toggle('is-panning', true);
    happinessUiVisible = false;
  } else if (!game.cameraEvents.isPanning && !happinessUiVisible) {
    cssRenderer.domElement.classList.toggle('is-panning', false);
    happinessUiVisible = true;
  }
}

function draw3dUi(uuid, happinessValue) {
  const main = document.createElement('div');
  main.id = `happiness-ui-${uuid}`;
  main.classList.add("happiness-ui", "css-obj");

  const container = document.createElement('section');
  container.classList.add('happiness-bar-container');

  const primaryBar = document.createElement('div');
  primaryBar.classList.add('happiness-bar-primary');
  primaryBar.style.width = `${THREE.MathUtils.clamp(happinessValue, 0, 100)}%`;

  container.appendChild(primaryBar);
  main.appendChild(container);

  if (document.querySelector("#happiness-ui-style"))
    return main;

  const style = document.createElement("style");
  style.id = "happiness-ui-style";
  style.textContent = happinessStyle;
  document.head.appendChild(style);

  return main;
}

function addHappinessUi(event, data) {
  const { obj, value } = data;

  if (!obj) return;
  addToObject(obj, value);
}

function addToObject(obj, value) {
  const node = draw3dUi(obj.uuid, value); //template.cloneNode(true);

  const css3dObj = new CSS3DSprite(node);
  registerWorldSpaceElement(css3dObj);

  css3dObj.position.set(0, 1, 0);
  css3dObj.scale.setScalar(0.008);
  obj.add(css3dObj);

  const primary = node.querySelector('.happiness-bar-primary');
  happinessMap.set(obj.uuid, { bar: primary, cssObj: css3dObj });
}

function registerWorldSpaceElement(element) {
  worldSpaceElements.push(element);
  repositionWorldSpaceElements();
}

function repositionWorldSpaceElements() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);

  scene.updateMatrixWorld(true);

  cssRenderer.setSize(window.innerWidth, window.innerHeight);

  for (const element of worldSpaceElements) {
    element.updateMatrix();
    element.updateMatrixWorld(true);
  }

  cssRenderer.render(scene, camera);
}

function onUpdateHappiness(event, data) {
  const { objects, values } = data;

  if (!objects) return;

  for (let i = 0; i < objects.length; i++) {
    const obj = objects[i];
    const value = values[i];

    if (!obj.userData.isHouse) continue;
    const ui = happinessMap.get(obj.uuid);
    ui.bar.style.width = `${value}%`;
  }
}

function removeHappinessUi(event, data) {
  const { obj } = data;
  let ui = happinessMap.get(obj.uuid);

  if (!ui) return;
  ui.bar.remove();
  disposeCSS3DSprite(ui.cssObj);
  happinessMap.delete(obj.uuid);
}

function disposeCSS3DSprite(sprite) {
  scene.remove(sprite);
  sprite.element?.remove();
  sprite.element = null;
}

this.dispose = function () {
  removeEventListeners();
}

this.onStop = function () {
  removeEventListeners();
}

function subscribeEventListeners() {
  EventBus.instance.subscribe('happiness:add:ui', addHappinessUi);
  EventBus.instance.subscribe('happiness:update', onUpdateHappiness);
  EventBus.instance.subscribe("happiness:remove", removeHappinessUi);

  window.addEventListener('resize', repositionWorldSpaceElements);
  window.addEventListener('orientationchange', repositionWorldSpaceElements);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe('happiness:add:ui', addHappinessUi);
  EventBus.instance.unsubscribe('happiness:update', onUpdateHappiness);
  EventBus.instance.unsubscribe("happiness:remove", removeHappinessUi);

  window.removeEventListener('resize', repositionWorldSpaceElements);
  window.removeEventListener('orientationchange', repositionWorldSpaceElements);
}