let game;
let gridHelper;

const gridProperties = {
  size: 70,
  baseGrid: undefined,
  map: new Map(), // key: string (ex: '2,3'), value: new TileProperties()
}

let currentConnectionKey = 0;
const cityConnection = new Map(); // key = string, value = new Set();

const structureHappinessValue = {
  house: 1,
  office: 1.5,
  park: 1.75,
  utility: 2,
  road: 0,
}

class TileProperties {
  constructor(options = {}) {
    this.index = options.index ?? 0; // Number
    this.type = options.type ?? []; // ['ground']
    this.id = options.id ?? 'empty'; // string
    this.size = options.size ?? { width: 1, height: 1 };
    this.groupCenter = options.groupCenter ?? { x: 0, z: 0 };
    this.x = options.x ?? 0;
    this.z = options.z ?? 0;

    this.object = undefined;
    this.assetIndex = -1;
    this.rotation = new THREE.Quaternion();
    this.adjacentKey = new Int8Array([0, 0, 0, 0]);
    this.connectionKey = '';
    this.groupKeys = [];
  }

  reset(options = {}) {
    this.index = options.index ?? 0;
    this.type = options.type ?? [];
    this.id = options.id ?? '';
    this.size = options.size ?? { width: 1, height: 1 };
    this.groupCenter = options.groupCenter ?? { x: 0, z: 0 };
    this.x = options.x ?? 0;
    this.z = options.z ?? 0;

    game.scene.remove(this.object);
    this.object = undefined;
    this.assetIndex = -1;
    this.rotation.identity();
    this.adjacentKey.fill(0);
    this.connectionKey = '';
    this.groupKeys.length = 0;
  }
}

class TileAssetInfo {
  constructor(options = {}) {
    this.count = 0;
    this.freeIndices = [];
    this.asset = undefined; // Object3D
    this.width = options.width ?? 1;
    this.height = options.height ?? 1;
    this.yOffset = options.yOffset ?? 0.5;
  }

  reset(options = {}) {
    this.count = 0;
    this.freeIndices.length;
    this.asset = undefined; // Object3D
    this.width = options.width ?? 1;
    this.height = options.height ?? 1;
    this.yOffset = options.yOffset ?? 0.5;
  }
}

const tileAssetInfo = {
  road: {
    default: new TileAssetInfo(),
    L: new TileAssetInfo(),
    T: new TileAssetInfo(),
    X: new TileAssetInfo(),
  },
  house: {}, // default: new TileAssetInfo(),
  office: {}, //default: new TileAssetInfo({ width: 2, height: 2, y: 0.5 }),
  park: {}, // default: new TileAssetInfo({ width: 4, height: 4, y: 0.5 }),
  utility: {},//default: new TileAssetInfo({ width: 2, height: 2, y: 0.5 }),
}

//#region INIT and START
this.init = function (_game) {
  game = _game;
  game.getGridMap = () => { return gridProperties.map };

  const attr = this.attributes;
  tileAssetInfo.road.default.asset = poolTileAsset(attr.tileAssets.road.default);
  tileAssetInfo.road.L.asset = poolTileAsset(attr.tileAssets.road.lRoad);
  tileAssetInfo.road.T.asset = poolTileAsset(attr.tileAssets.road.tRoad);
  tileAssetInfo.road.X.asset = poolTileAsset(attr.tileAssets.road.xRoad);

  registerTileAssetArray(tileAssetInfo.house, attr.tileAssets.house);
  registerTileAssetArray(tileAssetInfo.office, attr.tileAssets.office, { width: 2, height: 2, y: 0.5 });
  registerTileAssetArray(tileAssetInfo.park, attr.tileAssets.park, { width: 4, height: 4, y: 0.5 });
  registerTileAssetArray(tileAssetInfo.utility, attr.tileAssets.utility, { width: 3, height: 3, y: 0.5 });

}

function registerTileAssetArray(tileAsset, attributeAsset, options = {}) {
  for (let i = 0; i < attributeAsset.length; i++) {
    const assetToPool = attributeAsset[i];
    const version = `v${i}`;
    tileAsset[version] = new TileAssetInfo(options);
    tileAsset[version].asset = poolTileAsset(assetToPool);
  }
}

function poolTileAsset(assetUuid) {
  const tileObj = getObjectFromScene(assetUuid);
  if (!tileObj) {
    console.warn('[Pool Tile Asset] No Object found with uuid:', assetUuid);
    return;
  }

  let mesh;
  tileObj.traverse(o => {
    if (o.isMesh && !mesh) {
      mesh = o;
    }
  });

  if (!mesh) {
    console.warn('[Pool Tile Asset] No Mesh Found in object:', tileObj.name);
    return;
  }

  const geometry = mesh.geometry.clone();
  geometry.computeVertexNormals();
  const material = Array.isArray(mesh.material) ? mesh.material[0].clone() : mesh.material.clone();
  const instanceSize = gridProperties.size * gridProperties.size;
  const instancedMesh = new THREE.InstancedMesh(geometry, material, instanceSize);

  for (let i = 0; i < instanceSize; i++) {
    tmpPosition.setScalar(0);
    tmpQuaternion.setFromEuler(tmpEuler.set(0, 0, 0, 'XYZ'));
    tmpScale.setScalar(mesh.scale.x * tileObj.scale.x);
    scratchMatrix4.compose(tmpPosition, tmpQuaternion, tmpScale);
    instancedMesh.setMatrixAt(i, scratchMatrix4);
    instancedMesh.instanceMatrix.needsUpdate = true;
  }

  mesh.getWorldPosition(tmpPosition);
  instancedMesh.position.set(0, tmpPosition.y - 100, 0);
  instancedMesh.count = 0;
  instancedMesh.frustumCulled = false;
  game.scene.add(instancedMesh);

  return instancedMesh;
}

function getObjectFromScene(uuid) {
  const obj = game.scene.getObjectByProperty('uuid', uuid).clone();
  game.scene.add(obj);
  return obj;
}

this.onStart = function () {
  console.warn("GENERATING GRID...");
  generateGrid();
  createGridHelper(gridProperties.size, gridProperties.size);

  EventBus.instance.subscribe('game:start', onGameStart);
}

let isPaused = true;
function onGameStart(event, data) {
  isPaused = false;
  
  EventBus.instance.subscribe('place:tile', onPlaceTile);
  EventBus.instance.subscribe('bulldoze:tile', onBulldozeTile);
}
//#endregion

this.update = function (deltaTime) { }

//#region GRID GENERATION
const mapColor = {
  land: new THREE.Color(0x30611B),
  water: new THREE.Color(0x03a1fc),
}

const scratchMatrix4 = new THREE.Matrix4();
const tmpPosition = new THREE.Vector3();
const tmpQuaternion = new THREE.Quaternion();
const tmpScale = new THREE.Vector3().setScalar();
const tmpEuler = new THREE.Euler(0, 0, 0, 'XYZ');
function generateGrid() {
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const geometry = new THREE.PlaneGeometry(1, 1);
  gridProperties.baseGrid = new THREE.InstancedMesh(geometry, material, gridProperties.size * gridProperties.size);
  gridProperties.baseGrid.name = "Iso Grid";
  tmpPosition.setScalar(0);
  tmpQuaternion.setFromEuler(tmpEuler.set(-Math.PI / 2, 0, 0, 'XYZ'));
  tmpScale.setScalar(1);

  const perlin = new Perlin();
  const perlinScale = 0.035;

  let cX, cZ;
  for (let i = 0; i < gridProperties.size; i++) {
    for (let j = 0; j < gridProperties.size; j++) {
      const index = (i * gridProperties.size) + j;
      gridProperties.baseGrid.getMatrixAt(index, scratchMatrix4);
      cX = Math.floor(i - (gridProperties.size / 2));
      cZ = Math.floor(j - (gridProperties.size / 2));

      tmpPosition.set(cX, 0, cZ);
      scratchMatrix4.compose(tmpPosition, tmpQuaternion, tmpScale);
      gridProperties.baseGrid.setMatrixAt(index, scratchMatrix4);

      const noiseValue = perlin.noise(i * perlinScale, j * perlinScale);
      const normalized = (noiseValue + 1) / 2;
      let color, type, id;
      if (normalized < 0.325) {
        color = mapColor.water;
        type = 'water';
        id = 'water';
      } else {
        color = mapColor.land;
        type = 'ground';
        id = 'empty';
      }
      gridProperties.baseGrid.setColorAt(index, color);

      gridProperties.map.set(`${cX},${cZ}`, new TileProperties({
        index: index,
        x: cX,
        z: cZ,
        type: [type],
        id: id,
        size: { width: 1, height: 1 },
        groupCenter: { x: cX, z: cZ }
      }));
    }
  }

  if (!game.mouseRayTarget) game.mouseRayTarget = [];
  game.mouseRayTarget.push(gridProperties.baseGrid);
  game.scene.add(gridProperties.baseGrid);
}

function createGridHelper(size = 10, divisions = 10, color1 = 0x000000, color2 = 0x000000) {
  gridHelper = new THREE.GridHelper(size, divisions, color1, color2);
  if (size % 2 === 0) gridHelper.position.set(-0.5, 0, -0.5);
  game.scene.add(gridHelper);
}

// Basic Perlin Noise 2D (classic version)
class Perlin {
  constructor() {
    this.gradients = {};
    this.memory = {};
  }

  randomGradient(ix, iy) {
    const angle = Math.random() * Math.PI * 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  }

  dot(ix, iy, x, y) {
    let g = this.gradients[ix + "," + iy];
    if (!g) {
      g = this.randomGradient(ix, iy);
      this.gradients[ix + "," + iy] = g;
    }
    const dx = x - ix;
    const dy = y - iy;
    return dx * g.x + dy * g.y;
  }

  smooth(t) {
    return t * t * (3 - 2 * t);
  }

  noise(x, y) {
    const x0 = Math.floor(x);
    const x1 = x0 + 1;
    const y0 = Math.floor(y);
    const y1 = y0 + 1;

    const sx = this.smooth(x - x0);
    const sy = this.smooth(y - y0);

    const n0 = this.dot(x0, y0, x, y);
    const n1 = this.dot(x1, y0, x, y);
    const ix0 = n0 + sx * (n1 - n0);

    const n2 = this.dot(x0, y1, x, y);
    const n3 = this.dot(x1, y1, x, y);
    const ix1 = n2 + sx * (n3 - n2);

    return ix0 + sy * (ix1 - ix0);
  }
}
//#endregion

//#region PLACE TILE
const decomposePos = new THREE.Vector3();
const decomposeRot = new THREE.Quaternion();
const decomposeScale = new THREE.Vector3();
const occupiedTileColor = new THREE.Color(0xFFFFFF);
const placeQueue = [];
async function onPlaceTile(event, data) {
  if (isPaused) return;

  const { indicator, point } = data;
  placeQueue.length = 0;

  const adjacentInfo = getAdjacentInfo(point, indicator.width, indicator.height);

  let rotationInfo = undefined;
  let type;
  let tileObject;
  if (indicator.name === 'road') {
    rotationInfo = getRoadInfo(adjacentInfo.key);  // returns { key, quaternion }
    type = [indicator.name, rotationInfo.key];
  } else {
    const versionLength = Object.keys(tileAssetInfo[indicator.name]).length;
    const randInt = THREE.MathUtils.randInt(0, versionLength - 1);
    const version = `v${randInt}`;
    rotationInfo = getStructureInfo(adjacentInfo.key);
    type = [indicator.name, version];
  }

  const assetInfo = tileAssetInfo[type[0]][type[1]];
  const instanceAssetIndex = assetInfo.freeIndices.length > 0 ? assetInfo.freeIndices.shift() : assetInfo.count;

  const center = {
    x: ((assetInfo.width / 2) - 0.5) + Math.round(point.x),
    z: ((assetInfo.height / 2) - 0.5) + Math.round(point.z),
  }

  tileObject = new THREE.Object3D();
  tileObject.name = `${type[0]}_${type[1]}_${instanceAssetIndex}`;
  tileObject.position.set(center.x, 0, center.z);
  tileObject.userData.isHouse = indicator.name === 'house';
  game.scene.add(tileObject);
  let connectionKey = undefined;
  const groupKeys = [];
  for (let i = 0; i < indicator.width; i++) {
    for (let j = 0; j < indicator.height; j++) {
      const pX = Math.round(point.x) + i;
      const pZ = Math.round(point.z) + j;
      const tileInfo = gridProperties.map.get(`${pX},${pZ}`);
      if (tileInfo.id !== 'empty') {
        EventBus.instance.send("tile:occupied");
        return;
      }

      if (!connectionKey) {
        connectionKey = processConnectionKeys(tileInfo, tileObject, adjacentInfo.connectionKeys);
        tileInfo.connectionKey = connectionKey;
      }

      const item = () => {
        groupKeys.push(`${pX},${pZ}`);
        setGridProperties(tileInfo, assetInfo, type, tileObject, instanceAssetIndex, center, adjacentInfo.key, connectionKey, groupKeys);
      }

      placeQueue.push(item);
    }
  }

  await processPlaceQueue();

  setTileAsset(assetInfo, rotationInfo, center, instanceAssetIndex);
  // Adjust adjacent tiles to correct model and rotation
  adjustAdjacentTiles(adjacentInfo.tiles);

  const isConnectedToARoad = adjacentInfo.key.includes(1);
  addHappinessUi(tileObject, connectionKey, isConnectedToARoad);
}

function setGridProperties(tileInfo, assetInfo, type, tileObject, instanceAssetIndex, center, adjacentKey, connectionKey, groupKeys = []) {
  tileInfo.type = type;
  tileInfo.id = `${type[0]}_${type[1]}_${instanceAssetIndex}`;
  tileInfo.assetIndex = instanceAssetIndex;
  tileInfo.size.width = assetInfo.width;
  tileInfo.size.height = assetInfo.height;
  tileInfo.groupCenter.x = center.x;
  tileInfo.groupCenter.z = center.z;
  tileInfo.connectionKey = connectionKey;
  tileInfo.adjacentKey = adjacentKey;

  if (tileObject) tileInfo.object = tileObject;
  if (groupKeys.length > 0) tileInfo.groupKeys = groupKeys;

  gridProperties.baseGrid.setColorAt(tileInfo.index, occupiedTileColor);
  gridProperties.baseGrid.instanceColor.needsUpdate = true;
}

function setTileAsset(assetInfo, rotationInfo, center, instanceAssetIndex) {
  const tileAsset = assetInfo.asset;
  tmpPosition.set(center.x, 100, center.z);
  tmpQuaternion.copy(rotationInfo.quaternion);
  translateTileAsset(tileAsset, instanceAssetIndex, { position: tmpPosition, isAddPosition: true, quaternion: tmpQuaternion });

  if (instanceAssetIndex < assetInfo.count) return; // Returns if we use a freedIndex
  assetInfo.count++;
  tileAsset.count = assetInfo.count;
}

function addHappinessUi(tileObject, connectionKeys, isConnectedToARoad = false) {
  const { objects, happinessValues } = processHappinessValues(connectionKeys);
  if (tileObject.userData.isHouse) {
    const happinessValue = cityConnection.get(connectionKeys).get(tileObject.uuid).tileInfo.happinessValue;
    EventBus.instance.send('happiness:add:ui', { obj: tileObject, value: isConnectedToARoad ? happinessValue : 0 });
  }

  EventBus.instance.send('happiness:update', { objects, values: happinessValues });
}

function processHappinessValues(connectionKey) {
  const objects = [];
  const happinessValues = [];

  if (!cityConnection.get(connectionKey)) return { objects: undefined, happinessValues: undefined };

  for (const [keyA, tileA] of cityConnection.get(connectionKey)) {
    let totalHValue = 0;
    if (tileA.tileInfo.adjacentKey.includes(1)) {
      for (const [keyB, tileB] of cityConnection.get(connectionKey)) {
        if (tileA.tileObject.uuid === tileB.tileObject.uuid) continue;
        totalHValue += calculateHappinessValue(tileB.tileInfo, tileA.tileObject);
      }
    }

    objects.push(tileA.tileObject);
    happinessValues.push(totalHValue);

    tileA.tileInfo.happinessValue = totalHValue;
  }

  return { objects, happinessValues };
}

function calculateHappinessValue(tileInfo, tileObject) {
  if (!tileInfo.object || (tileInfo.object.uuid === tileObject.uuid)) return 0;
  let value = structureHappinessValue[tileInfo.type[0]];
  const distanceSq = tileInfo.object.position.distanceToSquared(tileObject.position);
  value = THREE.MathUtils.clamp((value * 10) / getDistanceValue(distanceSq), 0, Number.MAX_SAFE_INTEGER);
  return value;
}

const DISTANCE_TABLE = [
  { threshold: 12, value: 2 },
  { threshold: 36, value: 5 },
  { threshold: 144, value: 11 },
  { threshold: 255, value: 20 },
  { threshold: Infinity, value: 32 },
];

function getDistanceValue(distance) {
  return DISTANCE_TABLE.find(entry => distance < entry.threshold).value;
}
//#endregion

//#region BULLDOZE TILE

function onBulldozeTile(event, data) {
  if (isPaused) return;

  const { point } = data;

  const pX = Math.round(point.x);
  const pZ = Math.round(point.z);
  const tile = gridProperties.map.get(`${pX},${pZ}`);

  if (tile.id === 'empty') return;
  if (tile.groupKeys.length <= 0) return;

  resetTile(tile, point);
}

function resetTile(tile, point) {
  const _assetinfo = tileAssetInfo[tile.type[0]][tile.type[1]];
  hideTileAsset(_assetinfo.asset, tile.assetIndex);
  _assetinfo.freeIndices.push(tile.assetIndex);

  cityConnection.get(tile.connectionKey)?.delete(tile.object.uuid);
  const { objects, happinessValues } = processHappinessValues(tile.connectionKey);
  EventBus.instance.send('happiness:update', { objects, values: happinessValues });

  EventBus.instance.send("happiness:remove", { obj: tile.object });
  game.scene.remove(tile.object);

  const groupKeys = [...tile.groupKeys];
  for (let i = 0; i < groupKeys.length; i++) {
    const _tile = gridProperties.map.get(groupKeys[i]);

    const resetAttributes = {
      index: _tile.index,
      type: ['ground'],
      id: 'empty',
      size: { width: 1, height: 1 },
      groupCenter: { x: _tile.x, z: _tile.z },
      x: _tile.x,
      y: _tile.z,
    }
    _tile.reset(resetAttributes);
    gridProperties.baseGrid.setColorAt(_tile.index, mapColor.land);
  }

  gridProperties.baseGrid.instanceColor.needsUpdate = true;

  const tileSize = {
    width: tile.size.width,
    height: tile.size.height
  }

  const adjacentInfo = getAdjacentInfo(point, tileSize.width, tileSize.height);
  adjustAdjacentTiles(adjacentInfo.tiles);
}

//#endregion

//#region ROAD / STRUCTURE
function getAdjacentInfo(point, width, height, center = undefined) {
  const pX = Math.round(point.x);
  const pZ = Math.round(point.z);
  const currentTile = gridProperties.map.get(`${pX},${pZ}`);

  let cX, cZ;
  if (center) {
    cX = center.x;
    cZ = center.z;
  } else {
    cX = ((width / 2) - 0.5) + pX;
    cZ = ((height / 2) - 0.5) + pZ;
  }

  const adjacentTiles = getAdjacentTiles(cX, cZ, width, height);
  const adjacentKey = new Int8Array(4);
  const indexKey = { top: 0, right: 1, down: 2, left: 3 }
  const connectionKeys = new Set();
  for (const adjacent of adjacentTiles) {
    const index = indexKey[adjacent.direction];
    const tile = adjacent.tile;

    if (adjacentKey[index] === 1) {
      connectionKeys.add(tile.connectionKey);
      continue;
    }

    if (currentTile.id !== 'empty' && adjacent.tile?.id === currentTile.id) { // IF Empty and is inside the tile (for 2x2, 3x3, etc)
      adjacentKey[index] = -1;
    } else if (tile?.type.includes('road')) { // IF Road
      adjacentKey[index] = 1;
      connectionKeys.add(tile.connectionKey);
    } else if (tile?.type.includes('water') || tile?.type.includes('ground') /*|| adjacent.tile?.type.includes('connected')*/) { // IF Ground or Water
      if (adjacentKey[index] <= 0) adjacentKey[index] = 0;
    } else { // IF Structures
      connectionKeys.add(tile.connectionKey);
      adjacentKey[index] = 2;
    }
  }

  if (connectionKeys.size === 0) {
    connectionKeys.add(`connection_${currentConnectionKey++}`);
  }
  return { key: adjacentKey, tiles: adjacentTiles, connectionKeys: connectionKeys };
}

function getAdjacentTiles(cX, cZ, width, height) {
  const halfWidth = width % 2 === 0 ? (width / 2) - 0.5 : Math.floor(width / 2);
  const halfHeight = height % 2 === 0 ? (height / 2) - 0.5 : Math.floor(height / 2);

  const minX = cX - halfWidth;
  const maxX = cX + halfWidth;
  const minZ = cZ - halfHeight;
  const maxZ = cZ + halfHeight;

  const result = [];

  for (let i = minX - 1; i <= maxX + 1; i++) {
    for (let j = minZ - 1; j <= maxZ + 1; j++) {
      if (i >= minX && i <= maxX && j >= minZ && j <= maxZ) continue;
      if (i < -gridProperties.size / 2 || i >= gridProperties.size / 2 || j < -gridProperties.size / 2 || j >= gridProperties.size / 2) continue;
      if (i > maxX && j > maxZ || i < minX && j > maxZ || i < minX && j < minZ || i > maxX && j < minZ) continue; // skip diagonal adjacent tile

      let direction = '';
      if (i > maxX && (j <= maxZ && j >= minZ)) direction = 'right';
      else if (i < minX && (j <= maxZ && j >= minZ)) direction = 'left';
      else if (j > maxZ && (i <= maxX && i >= minX)) direction = 'down';
      else if (j < maxZ && (i <= maxX && i >= minX)) direction = 'top';
      else if (i > maxX && j > maxZ) direction = 'downright';
      else if (i < minX && j > maxZ) direction = 'downleft';
      else if (i > maxX && j < minZ) direction = 'topright';
      else if (i < minX && j < minZ) direction = 'topleft';

      const tile = gridProperties.map.get(`${i},${j}`);
      result.push({ tile: tile, direction, x: i, z: j });
    }
  }

  return result;
}

function getRoadInfo(adjacentKey) {
  let key;
  const stringKey = adjacentKey.join('');
  if (['0100', '0001', '0101', '0000', '0200', '0002', '0201', '0102', '0202'].includes(stringKey)) {
    key = 'default';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, 0, 0, 'XYZ'));
  } else if (['1000', '0010', '1010', '2000', '0020', '2010', '1020', '2020'].includes(stringKey)) {
    key = 'default';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI / 2, 0, 'XYZ'));
  } else if (adjacentKey[0] === 0 && adjacentKey[1] === 0) {
    key = 'L';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, 0, 0, 'XYZ'));
  } else if (adjacentKey[0] === 0 && adjacentKey[3] === 0) {
    key = 'L';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI / 2, 0, 'XYZ'));
  } else if (adjacentKey[2] === 0 && adjacentKey[3] === 0) {
    key = 'L';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI, 0, 'XYZ'));
  } else if (adjacentKey[1] === 0 && adjacentKey[2] === 0) {
    key = 'L';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI + (Math.PI / 2), 0, 'XYZ'));
  } else if (adjacentKey[0] === 0) {
    key = 'T';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, 0, 0, 'XYZ'));
  } else if (adjacentKey[3] === 0) {
    key = 'T';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI / 2, 0, 'XYZ'));
  } else if (adjacentKey[2] === 0) {
    key = 'T';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI, 0, 'XYZ'));
  } else if (adjacentKey[1] === 0) {
    key = 'T';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI + (Math.PI / 2), 0, 'XYZ'));
  } else {
    key = 'X';
    tmpQuaternion.setFromEuler(tmpEuler.set(0, 0, 0, 'XYZ'));
  }
  return {
    key,
    quaternion: tmpQuaternion
  }
}

function getStructureInfo(adjacentKey) {
  const stringKey = adjacentKey.join('');

  if (stringKey === '0000') {
    isConnected = false;
    return {
      quaternion: tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI, 0, 'XYZ')),
      isConnected: false
    };
  }

  let count = 0;
  for (const c of adjacentKey) if (c === 1) count++;

  // Prioritize down and left direction (index 2 and index 3), --> Facing camera directions 
  // Then top -> right (index 0 and index 1)
  // Default, face down to face the camera
  if (adjacentKey[2] === 1) {
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI, 0, 'XYZ'));
  } else if (adjacentKey[3] === 1) {
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI / 2, 0, 'XYZ'));
  } else if (adjacentKey[0] === 1) {
    tmpQuaternion.setFromEuler(tmpEuler.set(0, 0, 0, 'XYZ'));
  } else if (adjacentKey[1] === 1) {
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI + (Math.PI / 2), 0, 'XYZ'));
  } else {
    tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI, 0, 'XYZ'));
  }

  return {
    quaternion: tmpQuaternion,
    isConnected: count > 1,
  };
}

const scratch2Matrix4 = new THREE.Matrix4();
function adjustAdjacentTiles(adjacentTiles) {
  for (const adjacent of adjacentTiles) {
    if (adjacent.tile.id === 'empty') continue;
    if (adjacent.tile.type[0] === 'road') adjustAdjacentRoadTile(adjacent.tile, { x: adjacent.x, z: adjacent.z });
    else adjustAdjacentStructureTile(adjacent.tile, { x: adjacent.x, z: adjacent.z });
  }
}

function adjustAdjacentRoadTile(tile, point) {
  const adjacentInfo = getAdjacentInfo(point, 1, 1); // returns { key, tiles }
  const stringKey = adjacentInfo.key.join('');

  const currentTileAsset = tileAssetInfo[tile.type[0]][tile.type[1]].asset;
  if (tile.type[1] === 'default') {
    if (['0100', '0001', '0101', '0000'].includes(stringKey)) return;
    if (['1000', '0010', '1010'].includes(stringKey)) {
      tmpQuaternion.setFromEuler(tmpEuler.set(0, Math.PI / 2, 0, 'XYZ'));
      translateTileAsset(currentTileAsset, tile.assetIndex, { quaternion: tmpQuaternion });
      return;
    }
  }

  hideTileAsset(currentTileAsset, tile.assetIndex);

  const roadInfo = getRoadInfo(adjacentInfo.key);  // returns { key, quaternion }
  const assetInfo = tileAssetInfo['road'][roadInfo.key];
  const instanceAssetIndex = tileAssetInfo['road'][roadInfo.key].count;
  const type = ['road', roadInfo.key];

  const pX = Math.round(point.x);
  const pZ = Math.round(point.z);
  const tileInfo = gridProperties.map.get(`${pX},${pZ}`);

  const connectionKey = processConnectionKeys(tileInfo, tileInfo.object, adjacentInfo.connectionKeys);
  tileInfo.connectionKey = connectionKey;

  setGridProperties(tileInfo, assetInfo, type, tileInfo.object, instanceAssetIndex, tileInfo.groupCenter, adjacentInfo.key, connectionKey);
  setTileAsset(assetInfo, roadInfo, tileInfo.groupCenter, instanceAssetIndex);
}

function adjustAdjacentStructureTile(tile, point) {
  const assetInfo = tileAssetInfo[tile.type[0]][tile.type[1]];
  const adjacentInfo = getAdjacentInfo(point, tile.size.width, tile.size.height, { x: tile.groupCenter.x, z: tile.groupCenter.z }); // returns { key, tiles }
  const rotationInfo = getStructureInfo(adjacentInfo.key);

  if (tile.groupKeys.length > 0) {
    const groupKeys = tile.groupKeys;
    for (let i = 0; i < groupKeys.length; i++) {
      const _tile = gridProperties.map.get(groupKeys[i]);
      _tile.adjacentKey = adjacentInfo.key;

      console.warn("Adjusted Tile Structure:", _tile);
    }
  }

  if (rotationInfo.isConnected) return;

  tmpQuaternion.copy(rotationInfo.quaternion);
  translateTileAsset(assetInfo.asset, tile.assetIndex, { quaternion: tmpQuaternion });
}

function hideTileAsset(tileAsset, instanceAssetIndex) {
  tileAsset.getMatrixAt(instanceAssetIndex, scratchMatrix4);
  scratchMatrix4.decompose(decomposePos, decomposeRot, decomposeScale);
  decomposePos.set(0, decomposePos.y - 100, 0);
  scratchMatrix4.compose(decomposePos, decomposeRot, decomposeScale);
  tileAsset.setMatrixAt(instanceAssetIndex, scratchMatrix4);
  tileAsset.instanceMatrix.needsUpdate = true;
}
//#endregion

//#region HELPER
function processConnectionKeys(tileInfo, tileObject, connectionKeys) {
  const keys = [...connectionKeys];
  if (connectionKeys.size === 1 && !cityConnection.has(keys[0])) {
    const newKey = keys[0];
    const item = () => {
      cityConnection.set(newKey, new Map([
        [tileObject.uuid, { tileInfo, tileObject, happinessValue: 0 }],
      ]));
    }

    placeQueue.push(item);
    return newKey; //return the only value;
  }

  // If there are more than one connection key
  // get the first connection key, then
  // add the value of the connection key [in the map] to the first one
  const item = () => {
    const initSize = cityConnection.get(keys[0])?.size ?? 0;
    for (let i = 1; i < keys.length; i++) {
      const current = cityConnection.get(keys[0]);
      if (!current) continue;
      const other = cityConnection.get(keys[i]);
      if (!other) {
        console.warn("[Connection Keys] Other connection value is undefined");
        continue;
      }

      //const mergedSet = current.union(other);
      const merged = new Map([...current, ...other]);
      cityConnection.set(keys[0], merged);
      cityConnection.delete(keys[i]);
      console.warn("[Connection Keys] Deleted Key:", keys[i]);
    }

    const newCurrent = cityConnection.get(keys[0]);
    if (initSize !== newCurrent.size) {
      for (const [key, value] of newCurrent) {
        if (value.tileInfo.groupKeys.length > 1) {
          const groupKeys = value.tileInfo.groupKeys;
          for (let i = 0; i < groupKeys.length; i++) {
            const _tileInfo = gridProperties.map.get(groupKeys[i]);
            _tileInfo.connectionKey = keys[0];
          }
        } else if (value.tileInfo.groupKeys.length === 1) {
          value.tileInfo.connectionKey = keys[0];
        } else {
          console.error("[Connection Keys] Group Keys is empty");
        }
      }
    }

    cityConnection.get(keys[0]).set(tileObject.uuid, { tileInfo, tileObject, happinessValue: 0 });
    console.warn("[Connection Keys] Assigned Key:", keys[0]);
    console.warn("[Connection] New Connection:", cityConnection.get(keys[0]));
  }

  placeQueue.push(item);
  return keys[0];
}

function translateTileAsset(instance, index, transform) {
  instance.getMatrixAt(index, scratch2Matrix4);
  scratch2Matrix4.decompose(decomposePos, decomposeRot, decomposeScale);
  if (transform.position) {
    if (transform.isAddPosition) decomposePos.add(transform.position);
    else decomposePos.copy(transform.position);
  }
  if (transform.quaternion) decomposeRot.copy(transform.quaternion);
  if (transform.scale) decomposeScale.copy(transform.scale);
  scratch2Matrix4.compose(decomposePos, decomposeRot, decomposeScale);
  instance.setMatrixAt(index, scratch2Matrix4);
  instance.instanceMatrix.needsUpdate = true;
}

async function processPlaceQueue() {
  for (const item of placeQueue) {
    item();
  }
}

function diminishValue(baseValue, totalCount, diminishFactor) {
  let total = 0;
  for (let i = 1; i < totalCount + 1; i++) {
    total += baseValue / Math.pow(i, diminishFactor);
  }
  return total;
}
//#endregion