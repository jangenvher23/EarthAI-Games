let game;
let placementMaterial;
const placementPreview = {
  select: { name: 'select', obj: undefined, width: 1, height: 1, y: 0.5 },
  bulldoze: { name: 'bulldoze', obj: undefined, width: 1, height: 1, y: 0 },
  road: { name: 'road', obj: undefined, width: 1, height: 1, y: 0 },
  house: { name: 'house', obj: undefined, width: 1, height: 1, y: 0 },
  office: { name: 'office', obj: undefined, width: 2, height: 2, y: 0 },
  park: { name: 'park', obj: undefined, width: 4, height: 4, y: 0 },
  utility: { name: 'utility', obj: undefined, width: 3, height: 3, y: 0 },
}

this.init = function (_game) {
  game = _game
  const attr = this.attributes;

  const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler().set(0, Math.PI, 0, 'XYZ'));
  placementMaterial = createNewMaterial('basic', defaultColor, true);
  bulldozeMaterial = createNewMaterial('toon', occupiedColor, true);

  for (const key in placementPreview) {
    const preview = attr.placementPreview[key];
    if (!preview) continue;
    placementPreview[key].obj = getObjectFromScene(preview);
    placementPreview[key].obj.quaternion.copy(quaternion);
    hidePlacementPreview(placementPreview[key]);

    if (placementPreview[key].name !== 'bulldoze') assignMaterial(placementPreview[key], placementMaterial);
    else assignMaterial(placementPreview[key], bulldozeMaterial);
  }
}

this.onStart = function () {
  console.error("Placement .", this.id);
  game.cameraEvents.indicator = placementPreview.select;

  EventBus.instance.subscribe('game:start', onGameStart);
}

let isPaused = true;
function onGameStart(event, data) {
  isPaused = false;

  EventBus.instance.subscribe('change:indicator', onChangeIndicator);
  EventBus.instance.subscribe("tile:occupied", onTileOccupied);
  EventBus.instance.subscribe('coords:update', onCoordsUpdate);
  document.addEventListener("pointerup", onPointerUp);
}

let changeValue = -0.06;
let changeValueMultiplier = 1;
let elapsed = 0;
this.update = function (deltaTime) {
  if (isPaused) return;

  elapsed += deltaTime;
  if (elapsed < 1 / 50) return;

  // Todo: optimize
  placementMaterial.opacity += changeValue * changeValueMultiplier;
  bulldozeMaterial.opacity = placementMaterial.opacity;
  if (placementMaterial.opacity < 0.2) {
    changeValue = 0.06;
  } else if (placementMaterial.opacity > 1) {
    changeValue = -0.06;
  }
  elapsed = 0;
}

function getObjectFromScene(uuid) {
  const obj = game.scene.getObjectByProperty('uuid', uuid).clone();
  obj.visible = true;
  game.scene.add(obj);
  return obj;
}

const defaultColor = new THREE.Color(0xdeffeb);
const occupiedColor = new THREE.Color(0xf13f39);
function createNewMaterial(type, color, isWireframe = false) {
  switch (type) {
    case 'standard':
      return new THREE.MeshStandardMaterial({ color: color, wireframe: isWireframe, transparent: true });
    case 'toon':
      return new THREE.MeshToonMaterial({ color: color, wireframe: isWireframe, transparent: true });
    case 'basic':
    default:
      return new THREE.MeshBasicMaterial({ color: color, wireframe: isWireframe, transparent: true });
  }
}

function assignMaterial(placementPreview, material) {
  let mesh;
  placementPreview.obj.traverse(m => {
    if (m.isMesh && !mesh) {
      mesh = m;
    }
  });

  mesh.material.dispose();
  mesh.material = material;
}

const dynamicIndicator = new Set(['bulldoze', 'select']);
function onCoordsUpdate(event, data) {
  const { coords } = data;

  const indicator = game.cameraEvents.indicator;
  if (!dynamicIndicator.has(indicator.name)) {
    indicator.obj.position.set(coords.x, indicator.y, coords.y);
    return;
  }

  const gridMap = game.getGridMap();
  if (!gridMap) return;

  const tileInfo = gridMap.get(`${coords.x},${coords.y}`);

  const pX = tileInfo.groupCenter.x;
  const pY = tileInfo.size.width / 2;
  const pZ = tileInfo.groupCenter.z;

  indicator.obj.position.set(pX, pY, pZ);

  if (indicator.obj.scale.x === tileInfo.size.width) return;
  indicator.obj.scale.setScalar(tileInfo.size.width);
}

function onChangeIndicator(event, data) {
  const indicator = data.indicator;

  game.cameraEvents.indicator.obj.position.set(0, -9999, 0);
  game.cameraEvents.indicator = getIndicator(indicator);
}

let tileOccupedTimeout = undefined;
function onTileOccupied(event, data) {
  placementMaterial.color = occupiedColor;
  placementMaterial.opacity = 1.01;
  changeValue = -0.06;
  changeValueMultiplier = 10;
  elapsed = 0;

  if (tileOccupedTimeout) clearTimeout(tileOccupedTimeout);
  tileOccupedTimeout = setTimeout(() => {
    requestAnimationFrame(() => {
      placementMaterial.color = defaultColor;
      placementMaterial.opacity = 1.01;
      changeValue = -0.06;
      changeValueMultiplier = 1;
      elapsed = 0;
      clearTimeout(tileOccupedTimeout);
    });
  }, 500);
}

function getIndicator(indicatorName) {
  return placementPreview[indicatorName];
}

function hidePlacementPreview(placementPreview) {
  placementPreview.obj.position.set(0, -9999, 0);
}

function onPointerUp(event) {
  onLMBClicked(event);
}

const coords = new THREE.Vector2();
function onLMBClicked(event) {
  if (event.button !== 0) return;
  if (game.cameraEvents.onHud) return;
  if (game.cameraEvents.indicator.name === 'select') return;

  const indicator = game.cameraEvents.indicator;
  const cX = (event.clientX / window.innerWidth) * 2 - 1;
  const cY = -(event.clientY / window.innerHeight) * 2 + 1;

  const raycaster = game.cameraEvents.raycaster;
  coords.set(cX, cY);
  raycaster.setFromCamera(coords, game.camera);

  const hits = raycaster.intersectObjects(game.mouseRayTarget, true);

  if (hits.length < 1) return;
  const point = hits[0].point;
  const eventName = indicator.name === 'bulldoze' ? 'bulldoze:tile' : 'place:tile';
  EventBus.instance.send(eventName, { indicator, point });
}