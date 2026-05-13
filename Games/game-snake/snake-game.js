// Three Snake 3D — StemStudio behavior
// Source: https://github.com/rock-biter/three-snake-live

let game;
function markRuntimeOnly(obj) {
  if (!obj) return;
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  for (let i = 0; i < obj.children.length; i++) {
    markRuntimeOnly(obj.children[i]);
  }
}

// === Direction constants ===
const DIR_UP    = { x:  0, z: -1 };
const DIR_DOWN  = { x:  0, z:  1 };
const DIR_LEFT  = { x: -1, z:  0 };
const DIR_RIGHT = { x:  1, z:  0 };

// Palettes (original three-snake-live style — single tree/rock tints)
const PALETTES = {
  green: {
    ground: 0x56f854, fog: 0x39c09f, snake: 0x1d5846,
    mouth: 0x39c09f, candy: 0x1d5846, rock: 0xebebeb, tree: 0x639541
  },
  orange: {
    ground: 0xd68a4c, fog: 0xffac38, snake: 0xff470a,
    mouth: 0x614bdd, candy: 0x614bdd, rock: 0xacacac, tree: 0xa2d109
  },
  lilac: {
    ground: 0xd199ff, fog: 0xb04ce6, snake: 0xff2ed2,
    mouth: 0x614bdd, candy: 0x9900ff, rock: 0xebebeb, tree: 0x53d0c1
  }
};

const DEFAULT_THEME = "lilac";

// === Decorative tree positions outside grid (from source) ===
const TREE_DECOR = [
  [-5,0,10,1],[-6,0,15,1.2],[-5,0,16,0.8],[-10,0,4,1.3],
  [-5,0,-3,2],[-4,0,-4,1.5],[-2,0,-15,1],[5,0,-20,1.2],
  [24,0,-12,1.2],[2,0,-6,1.2],[3,0,-7,1.8],[1,0,-9,1],
  [15,0,-8,1.8],[17,0,-9,1.1],[18,0,-7,1.3],[24,0,-1,1.3],
  [26,0,0,1.8],[32,0,0,1],[28,0,6,1.7],[24,0,15,1.1],
  [16,0,23,1.1],[12,0,24,0.9],[-13,0,-13,0.7],[35,0,10,0.7]
];

// === Decorative rock positions outside grid (from source) ===
// [posX, posY, posZ, scaleX, scaleY, scaleZ, rotY]
const ROCK_DECOR = [
  [-7,-0.5,2, 2,8,3, 2.8],
  [-3,-0.5,-10, 3,2,2.5, 1.5],
  [-5,-0.5,3, 1,1.5,2, 0.8],
  [25,-0.5,3, 4,1,3, 1],
  [24,-0.5,2, 2,2,1, 1],
  [28,-0.5,16, 6,2,4, 4],
  [26,-0.5,13, 3,2,2.5, 3.2],
  [25,-0.5,-8, 1,1,1, 0],
  [26,-0.5,-7, 2,4,1.5, 0.5],
  [-5,-0.5,14, 1,3,2, 0],
  [-4,-0.5,15, 0.8,0.6,0.7, 0],
  [15,-0.5,25, 2.5,0.8,4, 2],
  [19,-0.5,22, 1.2,2,1.2, 1],
  [18,-0.5,21.5, 0.8,1,0.8, 2]
];

// === State ===
let behavior, _behavior, _game, _scene, _pal;
let _gw, _gh, _tickSec, _entityCount, _initialLength;
let _tickAccum = 0;
let _running = false;
let _dir, _nextDir;
let _score = 0;
let _body = [];
let _entities = [];
let _candy = null;
let _nodeGeo, _nodeMat;
let _candyGeo, _candyMat;
let _allMeshes = [];
let _groundMesh, _gridHelper;
let _matEntityRock, _matEntityTree, _matDecorRock, _matDecorTree;
let _touchAxisLatched = false;
let _keyPrev = { up: false, down: false, left: false, right: false, pause: false };
let _lastPlayNonce = 0;
let _lastRestartNonce = 0;
let _menuDismissed = false;
let _activeThemeKey = DEFAULT_THEME;

// === Helpers ===
function idx(x, z) { return z * _gw + x; }
function wrap(v, max) { return ((v % max) + max) % max; }

function isFree(x, z) {
  let i = idx(x, z);
  for (let n of _body) { if (idx(n.x, n.z) === i) return false; }
  for (let e of _entities) { if (e.idx === i) return false; }
  if (_candy && idx(_candy.x, _candy.z) === i) return false;
  return true;
}

function randFreeCell() {
  let free = [];
  for (let x = 0; x < _gw; x++) {
    for (let z = 0; z < _gh; z++) {
      if (isFree(x, z)) free.push({ x: x, z: z });
    }
  }
  if (free.length === 0) return { x: 0, z: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

function addToScene(obj) {
  markRuntimeOnly(obj);
  _scene.add(obj);
  _allMeshes.push(obj);
}

function removeFromScene(obj) {
  if (!obj) return;
  _scene.remove(obj);
  let index = _allMeshes.indexOf(obj);
  if (index >= 0) {
    _allMeshes.splice(index, 1);
  }
}

function queueDirection(nd) {
  if (!nd) return;
  if (!_menuDismissed) return;
  const st = _behavior.erth && _behavior.erth.store ? _behavior.erth.store : null;
  if (st && st.get("snake_game_over_saving")) return;
  if (st && st.get("snake_game_over_active")) return;
  if (!_running) _running = true;
  if (_dir.x * nd.x + _dir.z * nd.z === 0) {
    _nextDir = nd;
  }
}

function initializeState(game, scene) {
  _behavior = behavior;
  _game = game || null;
  _scene = scene;

  _gw = behavior.getAttribute('gridWidth') || 20;
  _gh = behavior.getAttribute('gridHeight') || 20;
  _tickSec = (behavior.getAttribute('tickInterval') || 240) / 1000;
  _entityCount = behavior.getAttribute('entityCount') || 20;
  _initialLength = behavior.getAttribute('initialLength') || 4;
  _activeThemeKey = behavior.getAttribute("palette") || DEFAULT_THEME;
  _pal = PALETTES[_activeThemeKey] || PALETTES[DEFAULT_THEME];

  try {
    const st0 = behavior.erth && behavior.erth.store ? behavior.erth.store : null;
    if (st0) st0.set("snake_theme", _activeThemeKey);
  } catch (_e) {}
  _tickAccum = 0;
  _score = 0;
  _running = false;
  _touchAxisLatched = false;

  if (_scene.fog) {
    _scene.fog.color.set(_pal.fog);
    _scene.fog.near = 20;
    _scene.fog.far = 55;
  }
  if (_scene.background && _scene.background.set) {
    _scene.background.set(_pal.fog);
  }
}

function buildScene() {
  createGround();
  createEntities(_entityCount);
  createDecorations();
  initSnake();
  spawnCandy();
}

function applyPaletteToWorld() {
  if (!_pal || !_scene) return;
  if (_scene.fog) {
    _scene.fog.color.set(_pal.fog);
  }
  if (_scene.background && _scene.background.set) {
    _scene.background.set(_pal.fog);
  }
  if (_groundMesh) {
    let gm = _groundMesh.material;
    let gmats = Array.isArray(gm) ? gm : [gm];
    for (let i = 0; i < gmats.length; i++) {
      if (gmats[i] && gmats[i].color) gmats[i].color.set(_pal.ground);
    }
  }
  if (_nodeMat && _nodeMat.color) {
    _nodeMat.color.set(_pal.snake);
  }
  if (_candyMat && _candyMat.color) {
    _candyMat.color.set(_pal.candy);
  }
  if (_matEntityRock && _matEntityRock.color) {
    _matEntityRock.color.set(_pal.rock);
  }
  if (_matEntityTree && _matEntityTree.color) {
    _matEntityTree.color.set(_pal.tree);
  }
  if (_matDecorRock && _matDecorRock.color) {
    _matDecorRock.color.set(_pal.rock);
  }
  if (_matDecorTree && _matDecorTree.color) {
    _matDecorTree.color.set(_pal.tree);
  }
  if (_body && _body.length && _body[0].mesh) {
    _body[0].mesh.traverse(function (ch) {
      if (!ch.userData || !ch.userData.snakeMouth || !ch.material) return;
      let mm = Array.isArray(ch.material) ? ch.material : [ch.material];
      for (let j = 0; j < mm.length; j++) {
        if (mm[j] && mm[j].color) mm[j].color.set(_pal.mouth);
      }
    });
  }
}

function syncSnakeStores() {
  if (!_behavior.erth || !_behavior.erth.store) return;
  let st = _behavior.erth.store;
  let playN = st.get("snake_play_nonce") | 0;
  if (playN > _lastPlayNonce) {
    _lastPlayNonce = playN;
    _menuDismissed = true;
  }
  let restartN = st.get("snake_restart_nonce") | 0;
  if (restartN > _lastRestartNonce) {
    _lastRestartNonce = restartN;
    st.set("snake_game_over_active", false);
    st.set("snake_game_over_saving", false);
    rebuildLevel();
  }
  let tk = st.get("snake_theme");
  if (!PALETTES[tk]) tk = _behavior.getAttribute("palette") || DEFAULT_THEME;
  if (tk !== _activeThemeKey && PALETTES[tk] && _game) {
    _activeThemeKey = tk;
    _pal = PALETTES[tk];
    applyPaletteToWorld();
  }
}

function rebuildLevel() {
  _running = false;
  _tickAccum = 0;
  _score = 0;
  _behavior.erth.store.set("snake_score", 0);
  if (_candy) {
    removeFromScene(_candy.mesh);
    _candy = null;
  }
  for (let e of _entities) {
    removeFromScene(e.mesh);
  }
  _entities = [];
  createEntities(_entityCount);
  initSnake();
  spawnCandy();
}

function getSendWs() {
  if (_game && _game.player && _game.player.userData && _game.player.userData.sendWsMessage) {
    return _game.player.userData.sendWsMessage;
  }
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}

function getSessionUser() {
  return typeof globalThis !== "undefined" && globalThis.sessionUser ? globalThis.sessionUser : null;
}

function sendLeaderboardSilentRefresh() {
  try {
    if (typeof EventBus !== "undefined" && EventBus.instance && typeof EventBus.instance.send === "function") {
      EventBus.instance.send("snake:leaderboardSilentRefresh");
    }
  } catch (_e) {}
}

function sendLeaderboardNotice(msg, durationMs) {
  try {
    if (typeof EventBus !== "undefined" && EventBus.instance && typeof EventBus.instance.send === "function") {
      EventBus.instance.send("snake:leaderboardNotice", { message: msg, durationMs: durationMs || 10000 });
    }
  } catch (_e) {}
}

function sendLeaderboardOpenAfterGameOver() {
  try {
    if (typeof EventBus === "undefined" || !EventBus.instance || typeof EventBus.instance.send !== "function") return;
    if (!globalThis.sessionUser || !globalThis.sessionUser._id) return;
    EventBus.instance.send("snake:leaderboardOpen");
  } catch (_e) {}
}

function saveSnakeProgress(finalScore, onDone) {
  let sendWs = getSendWs();
  let user = getSessionUser();
  if (!sendWs || !user || !user._id) {
    if (onDone) onDone();
    return;
  }
  let username = String(user.name || user.username || "Player").trim() || "Player";
  let oldRank = 0;
  sendWs("api:gameProgress:getLeaderboard", { limit: 20, sortBy: "ranking" }, function (lbBefore) {
    if (lbBefore && lbBefore.success && Array.isArray(lbBefore.data)) {
      for (let i = 0; i < lbBefore.data.length; i++) {
        if (lbBefore.data[i] && lbBefore.data[i].userId === user._id) {
          oldRank = i + 1;
          break;
        }
      }
    }
    sendWs("api:gameProgress:get", {}, function (resp) {
      let existing = resp && resp.success && resp.data ? resp.data : null;
      let meta = existing && existing.metadata ? existing.metadata : {};
      let prevBest = meta.bestScore != null ? parseInt(meta.bestScore, 10) : 0;
      if (isNaN(prevBest) || prevBest < 0) prevBest = 0;
      let bestScore = Math.max(prevBest, finalScore);
      let rankingScore = bestScore;
      let lastPlayDate = new Date().toISOString();
      sendWs(
        "api:gameProgress:update",
        {
          ranking: rankingScore,
          metadata: {
            username: username,
            lastPlayDate: lastPlayDate,
            lastScore: finalScore,
            bestScore: bestScore,
            ranking: rankingScore,
          },
        },
        function () {
          sendWs("api:gameProgress:getLeaderboard", { limit: 20, sortBy: "ranking" }, function (lbAfter) {
            sendLeaderboardSilentRefresh();
            if (!lbAfter || !lbAfter.success || !Array.isArray(lbAfter.data)) {
              if (onDone) onDone();
              return;
            }
            let newRank = 0;
            for (let i = 0; i < lbAfter.data.length; i++) {
              if (lbAfter.data[i] && lbAfter.data[i].userId === user._id) {
                newRank = i + 1;
                break;
              }
            }
            if (oldRank === 0) {
              sendLeaderboardNotice(
                newRank > 0
                  ? "You are now rank #" + newRank + "."
                  : "Great run! You are now on the leaderboard.",
                10000,
              );
            } else if (newRank > 0 && newRank < oldRank) {
              sendLeaderboardNotice("Great run! You moved up to rank #" + newRank + ".", 10000);
            } else if (newRank > 0) {
              sendLeaderboardNotice("Awesome! Your current rank is #" + newRank + ".", 10000);
            }
            if (onDone) onDone();
          });
        },
      );
    });
  });
}

function triggerGameOver() {
  let final = _score;
  _running = false;
  if (!_behavior.erth || !_behavior.erth.store) return;
  let st = _behavior.erth.store;
  st.set("snake_game_over_score", final);
  st.set("snake_game_over_active", false);
  st.set("snake_game_over_saving", true);
  _score = 0;
  st.set("snake_score", 0);
  rebuildLevel();
  saveSnakeProgress(final, function () {
    if (!_behavior || !_behavior.erth || !_behavior.erth.store) return;
    _behavior.erth.store.set("snake_game_over_saving", false);
    _behavior.erth.store.set("snake_game_over_active", true);
    sendLeaderboardOpenAfterGameOver();
  });
}

function animateVisuals(deltaTime) {
  for (let node of _body) {
    let m = node.mesh;
    if (m.userData._animT !== undefined && m.userData._animT < 1) {
      m.userData._animT += deltaTime * 3;
      if (m.userData._animT >= 1) {
        m.userData._animT = 1;
      }
      let t = m.userData._animT;
      let p = 0.3;
      let s = p / 4;
      let eased = t >= 1 ? 1 :
        Math.pow(2, -10 * t) * Math.sin((t - s) * (2 * Math.PI) / p) + 1;
      let base = node.candy ? 1.15 : 1;
      m.scale.setScalar(eased * base);
    }
  }

  if (_candy && _candy.mesh.userData._animT !== undefined && _candy.mesh.userData._animT < 1) {
    let m = _candy.mesh;
    m.userData._animT += deltaTime * 3;
    if (m.userData._animT >= 1) m.userData._animT = 1;
    let t = m.userData._animT;
    let p = 0.3;
    let s = p / 4;
    let eased = t >= 1 ? 1 :
      Math.pow(2, -10 * t) * Math.sin((t - s) * (2 * Math.PI) / p) + 1;
    m.scale.setScalar(eased * _candy.scl);
  }

  if (_candy && _candy.mesh) {
    _candy.mesh.rotation.y += deltaTime * 2.2;
  }
}

function cleanupScene() {
  _keyPrev = { up: false, down: false, left: false, right: false, pause: false };

  let disposedGeometry = new Set();
  let disposedMaterial = new Set();
  for (let m of _allMeshes) {
    _scene.remove(m);
    m.traverse(function(child) {
      if (child.geometry && !disposedGeometry.has(child.geometry)) {
        disposedGeometry.add(child.geometry);
        child.geometry.dispose();
      }
      let mats = child.material ? (Array.isArray(child.material) ? child.material : [child.material]) : [];
      for (let i = 0; i < mats.length; i++) {
        let mat = mats[i];
        if (!mat || disposedMaterial.has(mat)) continue;
        disposedMaterial.add(mat);
        if (mat.map && typeof mat.map.dispose === 'function') {
          mat.map.dispose();
        }
        mat.dispose();
      }
    });
  }
  _allMeshes = [];
  _body = [];
  _entities = [];
  _candy = null;
  _groundMesh = null;
  _gridHelper = null;
  _matEntityRock = null;
  _matEntityTree = null;
  _matDecorRock = null;
  _matDecorTree = null;
  _touchAxisLatched = false;
  _running = false;
  _tickAccum = 0;
}

// === Ground and Grid ===
/**
 * Mesh stripes aligned to GridHelper math: group at (gw/2-0.5, gh/2-0.5) so cell (x,z) centers sit at world integers.
 * Separate gw/gh so horizontal rule count/spacing matches Z (fixes visible offset when gw !== gh).
 */
function createThickPlayGrid(gw, gh, cx, y, cz) {
  let group = new THREE.Group();
  markRuntimeOnly(group);
  let halfX = gw * 0.5;
  let halfZ = gh * 0.5;
  let lineThick = 0.034;
  let lineH = 0.005;
  let mat = new THREE.MeshBasicMaterial({
    color: 0xa8c9bc,
    transparent: true,
    opacity: 0.70,
    fog: true,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  if ("toneMapped" in mat) mat.toneMapped = false;

  let geoH = new THREE.BoxGeometry(gw, lineH, lineThick);
  let geoV = new THREE.BoxGeometry(lineThick, lineH, gh);
  for (let i = 0; i <= gw; i++) {
    let kx = -halfX + i;
    let mv = new THREE.Mesh(geoV, mat);
    mv.position.set(kx, 0, 0);
    group.add(mv);
  }
  for (let j = 0; j <= gh; j++) {
    let kz = -halfZ + j;
    let mh = new THREE.Mesh(geoH, mat);
    mh.position.set(0, 0, kz);
    group.add(mh);
  }
  group.position.set(cx, y, cz);
  return group;
}

function createGround() {
  let cx = _gw / 2 - 0.5;
  let cz = _gh / 2 - 0.5;

  let geo = new THREE.PlaneGeometry(_gw * 50, _gh * 50);
  geo.rotateX(-Math.PI * 0.5);
  let mat = new THREE.MeshStandardNodeMaterial({ color: _pal.ground });
  _groundMesh = new THREE.Mesh(geo, mat);
  _groundMesh.position.set(cx, -0.5, cz);
  _groundMesh.receiveShadow = true;
  addToScene(_groundMesh);

  _gridHelper = createThickPlayGrid(_gw, _gh, cx, -0.455, cz);
  addToScene(_gridHelper);
}

// === On-grid obstacles (original icosahedron trees + rocks) ===
function createEntities(count) {
  let rockGeo = new THREE.IcosahedronGeometry(0.5);
  let rockMat = new THREE.MeshStandardNodeMaterial({ color: _pal.rock, flatShading: true });
  let treeGeo = new THREE.IcosahedronGeometry(0.3);
  let treeMat = new THREE.MeshStandardNodeMaterial({ color: _pal.tree, flatShading: true });
  _matEntityRock = rockMat;
  _matEntityTree = treeMat;

  let cx = Math.floor(_gw / 2);
  let cz = Math.floor(_gh / 2);

  for (let i = 0; i < count; i++) {
    let x, z;
    let tries = 0;
    do {
      x = Math.floor(Math.random() * _gw);
      z = Math.floor(Math.random() * _gh);
      tries++;
    } while (
      tries < 800 &&
      (
        (z === cz && x <= cx && x > cx - _initialLength) ||
        _entities.some(e => e.idx === idx(x, z))
      )
    );

    let mesh;
    if (Math.random() > 0.5) {
      mesh = new THREE.Mesh(rockGeo, rockMat);
      mesh.position.set(x, -0.5, z);
      mesh.scale.set(
        0.5 + Math.random() * 0.5,
        0.5 + Math.random() * 1.9,
        1
      );
      mesh.rotation.set(
        Math.random() * 0.1 * Math.PI,
        Math.random() * Math.PI * 2,
        0
      );
    } else {
      mesh = new THREE.Mesh(treeGeo, treeMat);
      mesh.position.set(x, 0, z);
      mesh.scale.set(1, 6, 1);
      mesh.scale.multiplyScalar(0.6 + Math.random() * 0.6);
      mesh.rotation.y = Math.random() * Math.PI * 2;
    }
    mesh.castShadow = true;
    addToScene(mesh);
    _entities.push({ mesh, idx: idx(x, z) });
  }
}

// === Decorative elements outside the grid ===
function createDecorations() {
  let treeGeo = new THREE.IcosahedronGeometry(0.3);
  let treeMat = new THREE.MeshStandardNodeMaterial({ color: _pal.tree, flatShading: true });
  let rockGeo = new THREE.IcosahedronGeometry(0.5);
  let rockMat = new THREE.MeshStandardNodeMaterial({ color: _pal.rock, flatShading: true });
  _matDecorRock = rockMat;
  _matDecorTree = treeMat;

  for (let t of TREE_DECOR) {
    let mesh = new THREE.Mesh(treeGeo, treeMat);
    mesh.position.set(t[0], t[1], t[2]);
    mesh.scale.set(1, 6, 1);
    mesh.scale.multiplyScalar(t[3]);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    mesh.castShadow = true;
    addToScene(mesh);
  }

  for (let r of ROCK_DECOR) {
    let mesh = new THREE.Mesh(rockGeo, rockMat);
    mesh.position.set(r[0], r[1], r[2]);
    mesh.scale.set(r[3], r[4], r[5]);
    mesh.rotation.y = r[6];
    mesh.castShadow = true;
    addToScene(mesh);
  }
}

// === Snake head mesh (eyes + mouth on a group) ===
function createHeadMesh() {
  let group = new THREE.Group();

  // Body cube
  let bodyMesh = new THREE.Mesh(_nodeGeo, _nodeMat);
  bodyMesh.castShadow = true;
  group.add(bodyMesh);

  // Left eye (flat sphere with iris child)
  let eyeGeo = new THREE.SphereGeometry(0.2, 10, 10);
  let eyeMat = new THREE.MeshStandardNodeMaterial({ color: 0xffffff });
  let leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.scale.x = 0.1;
  leftEye.position.set(0.5, 0.12, -0.1);

  let irisGeo = new THREE.SphereGeometry(0.22, 10, 10);
  let irisMat = new THREE.MeshStandardNodeMaterial({ color: 0x333333 });
  let leftIris = new THREE.Mesh(irisGeo, irisMat);
  leftIris.scale.set(1, 0.6, 0.6);
  leftIris.position.x = 0.05;
  leftEye.add(leftIris);
  group.add(leftEye);

  // Right eye (clone + mirror)
  let rightEye = leftEye.clone();
  rightEye.position.x = -0.5;
  rightEye.rotation.y = Math.PI;
  group.add(rightEye);

  // Mouth (BoxGeometry approximates source RoundedBoxGeometry)
  let mouthGeo = new THREE.BoxGeometry(1.05, 0.1, 0.6);
  let mouthMat = new THREE.MeshStandardNodeMaterial({ color: _pal.mouth });
  let mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.userData.snakeMouth = true;
  mouth.rotation.x = -Math.PI * 0.07;
  mouth.position.set(0, -0.19, 0.23);
  group.add(mouth);

  return group;
}

// === Snake initialization ===
function initSnake() {
  // Remove existing body meshes
  for (let node of _body) {
    removeFromScene(node.mesh);
  }
  _body = [];

  let startX = Math.floor(_gw / 2);
  let startZ = Math.floor(_gh / 2);

  // Shared geometry/material for body segments
  _nodeGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
  _nodeMat = new THREE.MeshStandardNodeMaterial({ color: _pal.snake });

  // Head (group with eyes and mouth)
  let headMesh = createHeadMesh();
  headMesh.position.set(startX, 0.45, startZ);
  addToScene(headMesh);
  _body.push({ mesh: headMesh, x: startX, z: startZ, candy: null });

  // Initial direction
  _dir = DIR_RIGHT;
  _nextDir = null;

  // Orient head to face right
  let hp = headMesh.position;
  headMesh.lookAt(hp.x + _dir.x, hp.y, hp.z + _dir.z);

  // Initial tail segments
  let initLen = _initialLength - 1;
  for (let i = 1; i <= initLen; i++) {
    addBodyNode(startX - i, startZ);
  }
}

function addBodyNode(x, z) {
  let mesh = new THREE.Mesh(_nodeGeo, _nodeMat);
  mesh.position.set(x, 0.45, z);
  mesh.castShadow = true;
  // Animate in: start at scale 0
  mesh.scale.setScalar(0);
  mesh.userData._animT = 0;
  addToScene(mesh);
  _body.push({ mesh, x, z, candy: null });
}

// === Candy ===
function spawnCandy() {
  if (_candy) {
    removeFromScene(_candy.mesh);
    _candy = null;
  }

  if (!_candyGeo) {
    _candyGeo = new THREE.SphereGeometry(0.3, 16, 16);
  }
  _candyMat = new THREE.MeshStandardNodeMaterial({ color: _pal.candy });

  let pos = randFreeCell();
  let scl = 1;

  let mesh = new THREE.Mesh(_candyGeo, _candyMat);
  mesh.position.set(pos.x, 0.28 * scl, pos.z);
  mesh.scale.setScalar(0);
  mesh.userData._animT = 0;
  mesh.castShadow = true;
  addToScene(mesh);

  _candy = { mesh, x: pos.x, z: pos.z, scl: scl };
}

function eatCandy() {
  _score += 1;
  pushScoreToStore();

  _body[0].candy = 1;

  removeFromScene(_candy.mesh);
  _candy = null;

  spawnCandy();
}

// === Game tick (240ms per move, faithful to source Snake.update) ===
function tick() {
  if (!_running) return;

  // Apply queued direction
  if (_nextDir) {
    _dir = _nextDir;
    _nextDir = null;
  }

  // --- Growth check: if tail has candy, grow before shifting ---
  // Source: checks this.end.data.candy at start of update
  let tail = _body[_body.length - 1];
  if (tail.candy) {
    tail.candy = null;
    tail.mesh.scale.setScalar(1);
    addBodyNode(tail.x, tail.z);
  }

  // --- Propagate candy from head towards tail ---
  // Source: traverse from tail to head, move candy one step
  let current = _body.length - 1;
  while (current > 0) {
    let prev = current - 1;
    let candyVal = _body[prev].candy;
    if (candyVal) {
      _body[current].candy = candyVal;
      _body[current].mesh.scale.setScalar(1.15);
      _body[prev].candy = null;
      _body[prev].mesh.scale.setScalar(1);
    }
    // Shift position: current takes prev's position
    _body[current].x = _body[prev].x;
    _body[current].z = _body[prev].z;
    _body[current].mesh.position.set(_body[current].x, 0.45, _body[current].z);
    current--;
  }

  // --- Move head ---
  let hx = wrap(_body[0].x + _dir.x, _gw);
  let hz = wrap(_body[0].z + _dir.z, _gh);
  _body[0].x = hx;
  _body[0].z = hz;
  _body[0].mesh.position.set(hx, 0.45, hz);

  // Orient head to face movement direction
  let hp = _body[0].mesh.position;
  _body[0].mesh.lookAt(hp.x + _dir.x, hp.y, hp.z + _dir.z);

  // --- Collision checks ---
  let headIdx = idx(hx, hz);

  // Self collision (skip head at index 0)
  for (let i = 1; i < _body.length; i++) {
    if (idx(_body[i].x, _body[i].z) === headIdx) {
      triggerGameOver();
      return;
    }
  }

  // Entity collision (on-grid obstacles)
  for (let e of _entities) {
    if (e.idx === headIdx) {
      triggerGameOver();
      return;
    }
  }

  // Candy check
  if (_candy && idx(_candy.x, _candy.z) === headIdx) {
    eatCandy();
  }
}

function pushScoreToStore() {
  if (_behavior.erth && _behavior.erth.store) {
    _behavior.erth.store.set("snake_score", _score);
  }
}

// === Camera ===
function setupCamera() {
  let cam = _game.camera;
  // Single rig for all viewports (was: alternate position when width < 900 or portrait —>>>> that made mobile framing differ from desktop).
  cam.position.set(-8 + _gw / 2, _gw / 2 + 4, _gh + 6);
  cam.lookAt(_gw / 2 - 2, 0, _gh / 2 + 2);
  cam.fov = 60;
  cam.near = 0.1;
  cam.far = 100;
  cam.updateProjectionMatrix();
}

// === Input — polled per-frame via InputManager ===
function pollKeyboard() {
  if (!_game || !_game.inputManager) return;
  if (!_menuDismissed) return;
  const st = _behavior.erth && _behavior.erth.store ? _behavior.erth.store : null;
  if (st && st.get("snake_game_over_saving")) return;
  if (st && st.get("snake_game_over_active")) return;
  const im = _game.inputManager;
  const cur = {
    up:    !!im.getAction('snake_Up'),
    down:  !!im.getAction('snake_Down'),
    left:  !!im.getAction('snake_Left'),
    right: !!im.getAction('snake_Right'),
    pause: !!im.getAction('snake_Pause'),
  };
  if (cur.pause && !_keyPrev.pause) {
    _running = !_running;
  }
  if (cur.up    && !_keyPrev.up)    queueDirection(DIR_UP);
  if (cur.down  && !_keyPrev.down)  queueDirection(DIR_DOWN);
  if (cur.left  && !_keyPrev.left)  queueDirection(DIR_LEFT);
  if (cur.right && !_keyPrev.right) queueDirection(DIR_RIGHT);
  _keyPrev = cur;
}

function pollTouchDirection() {
  let input = _game && _game.inputManager;
  if (!input || !input.getMotion) return;
  if (!_menuDismissed) return;
  const st = _behavior.erth && _behavior.erth.store ? _behavior.erth.store : null;
  if (st && st.get("snake_game_over_saving")) return;
  if (st && st.get("snake_game_over_active")) return;

  let lateral = input.getMotion('lateral') || 0;
  let forward = input.getMotion('forward') || 0;
  let absLateral = Math.abs(lateral);
  let absForward = Math.abs(forward);
  let engageThreshold = 0.35;
  let releaseThreshold = 0.2;

  if (_touchAxisLatched) {
    if (absLateral < releaseThreshold && absForward < releaseThreshold) {
      _touchAxisLatched = false;
    }
    return;
  }

  let nd = null;
  if (absLateral > absForward && absLateral > engageThreshold) {
    nd = lateral > 0 ? DIR_RIGHT : DIR_LEFT;
  } else if (absForward > engageThreshold) {
    nd = forward > 0 ? DIR_UP : DIR_DOWN;
  }

  if (!nd) return;
  _touchAxisLatched = true;
  queueDirection(nd);
}

// === Lifecycle ===
this.init = function(_game) {
    behavior = this;
    game = _game;
// REQUIRED — store game reference per docs
  initializeState(game, game.scene);
  buildScene();
  setupCamera();

  this.erth.store.set('snake_score', 0);
  this.erth.store.set('snake_game_over_saving', false);
  _lastPlayNonce = 0;
  _lastRestartNonce = 0;
  _menuDismissed = false;
  _running = false;
};

this.onEditorAdded = function(editor) {
  initializeState(null, editor.scene);
  _menuDismissed = true;
  buildScene();
  animateVisuals(0);
};

this.onEditorUpdate = function() {
  animateVisuals(0.016);
};

this.onEditorAttributesUpdated = function() {
  cleanupScene();
  initializeState(null, _scene);
  buildScene();
  animateVisuals(0);
};

this.onEditorDispose = function() {
  cleanupScene();
};

this.update = function(deltaTime) {
  syncSnakeStores();
  pollKeyboard();
  pollTouchDirection();
  animateVisuals(deltaTime);

  // Tick-based movement
  if (!_running) return;
  _tickAccum += deltaTime;
  while (_tickAccum >= _tickSec) {
    _tickAccum -= _tickSec;
    tick();
  }
};

this.onStop = function() {
  cleanupScene();
};

this.dispose = function() {
  cleanupScene();
};
