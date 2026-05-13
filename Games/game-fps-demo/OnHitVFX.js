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

const EVENTS = {
  HIT: 'onBulletHit',
}

const hitUi = {
  counter: [],
}

let game;
let scene;

this.init = function (_game) {
  game = _game;
  scene = game.scene;
}

this.onStart = function () {
  buildHitUi();
  setEventListeners();
}

this.onStop = function () {
  detachUi();
  removeEventListeners();
}

this.dispose = function () {
  detachUi();
  removeEventListeners();
}

this.update = function (deltaTime) {
  updateCounter(deltaTime);
}

function updateCounter(deltaTime) {
  let removeCount = 0;
  for (let i = 0; i < counterDisplay.length; i++) {
    const counter = counterDisplay[i];
    counter.elapsed += deltaTime;

    const transformTranslateY = (-500 * counter.elapsed) * deltaTime;
    counter.container.setProperties({ transformTranslateY });

    counter.objRoot.lookAt(game.player.position);

    if (counter.elapsed > 0.5) {
      counter.container.setProperties({ transformTranslateY: 1, opacity: 0 });
      counter.text.setProperties({ opacity: 0 });
      removeCount++;
    }
  }

  if (removeCount < 1) return;
  counterDisplay = counterDisplay.filter(counter => {
    if (counter.elapsed > 1) {
      counter.container.setProperties({ transformTranslateY: 1, opacity: 0 });
      counter.text.setProperties({ opacity: 0 });
      return false;
    }
    return true;
  });
}

function onHit(event, data) {
  const currentHitUi = hitUi.counter[counterIdx];
  currentHitUi.container.setProperties({ transformTranslateY: 1, opacity: 1 });
  currentHitUi.text.setProperties({ text: `-${data.damage}`, opacity: 1 });
  currentHitUi.objRoot.position.copy(data.point);

  counterDisplay.push({
    container: currentHitUi.container,
    text: currentHitUi.text,
    objRoot: currentHitUi.objRoot,
    elapsed: 0,
  });

  counterIdx = (counterIdx + 1) % 10;
}

let counterIdx = 0;
let counterDisplay = [];
function buildHitUi() {
  for (let i = 0; i < 10; i++) {
    const root = new Root(game.app.renderer, {
      width: 64,
      height: 64,
      justifyContent: 'flex-start',
      flexDirection: 'column',
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      renderOrder: 1,
      '*': {
        depthTest: false,
        depthWrite: false,
        renderOrder: 1,
      },
    });

    const hitContainer = new UIKit.Container({
      positionType: 'absolute',
      width: 64,
      height: 64,
      justifyContent: 'center',
      alignItems: 'center',
    });

    const hitText = new UIKit.Text({
      opacity: 0,
      text: '-10',
      fontSize: 18,
      fontWeight: '900',
      color: '#ff6161',
    });

    hitContainer.add(hitText);
    root.add(hitContainer);

    const objRoot = new THREE.Object3D();
    objRoot.add(root);
    scene.add(objRoot);
    objRoot.position.set(0, 0, 0);

    hitUi.counter.push({ objRoot: objRoot, root: root, container: hitContainer, text: hitText });
    UIKitPointerEvents.registerRoot(root);
  }
}

function setEventListeners() {
  EventBus.instance.subscribe(EVENTS.HIT, onHit);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe(EVENTS.HIT, onHit);
}

function detachUi() {
  for (const counter of hitUi.counter) {
    const root = counter.root;
    if (root) {
      UIKitPointerEvents.unregisterRoot(root);
      if (root.parent) {
        root.parent.remove(root);
      }
      root.dispose();
      counter.root = null;
      scene.remove(counter.objRoot);
      counter.objRoot = null;
    }

    UIKitPointerEvents.deinitialize();
  }
}