// Source constants
let game;
let erth;
const BLADE_WIDTH = 0.1;
const BLADE_HEIGHT = 1.65;
const MIN_SCALE = 0.5;
const MAX_SCALE = 1.25;
const WIND_SPEED = 1.75;
const WIND_STRENGTH = 0.5;

let positionMaskTexture;

// TSL node graph (replaces GLSL vertex + fragment shaders)
const { Fn, uniform, attribute, uv, positionLocal, positionWorld, cameraPosition, normalize, select, negate, texture,
  vec2, vec3, vec4, float, sin, cos, mul, add, sub, mix, smoothstep, pow, length, step, atan, div, PI } = THREE.TSL;

const uTime = uniform(0);
const uPlayerPos = uniform(new THREE.Vector3());
// Per-instance attributes read by TSL
const aOffset = attribute("aOffset");
const aYaw = attribute("aYaw");
const aScale = attribute("aScale");
const aPhase = attribute("aPhase");
const aRand = attribute("aRandom");

// Position node: scale, wind bend, yaw rotation, world offset
const grassPositionNode = Fn(() => {
  let pos = positionLocal.toVar();
  let uvY = uv().y;

  // Scale Y axis per instance
  let scaled = vec3(pos.x, mul(pos.y, aScale), pos.z);

  const offset = aOffset.sub(uPlayerPos);
  const dist = length(offset);
  const inside = step(dist, 2);
  const strength = smoothstep(4, 0.4, dist);

  // Wind bend — increases with height squared
  let windT = add(mul(uTime, 1.75), aPhase);
  let wind = mul(sin(add(mul(aOffset.x, 0.5), windT)), cos(add(mul(aOffset.z, 0.3), mul(windT, 0.7))));
  let bend = mul(mul(inside.add(wind), strength.add(0.5)), mul(uvY, uvY));
  let bentX = add(scaled.x, bend);

  // Outputs 0 if inside,
  // if outside, returns the aYaw value
  const insideYaw = sub(aYaw, mul(inside, aYaw));
  const dir = normalize(offset);
  const angle = atan(dir.z.div(dir.x));

  const angleFixed = select(
    dir.x.greaterThan(0),
    angle,
    select(
      dir.x.lessThan(0),
      select(dir.z.greaterThanEqual(0), angle.add(PI), angle.sub(PI)),
      select(dir.z.greaterThan(0), PI.div(2), PI.div(-2)) // x === 0
    )
  );

  const finalYaw = insideYaw.add(mul(inside, angleFixed));

  // Yaw rotation around Y
  let c = cos(finalYaw);
  let s = sin(finalYaw);
  let rx = sub(mul(bentX, c), mul(scaled.z, s));
  let rz = add(mul(bentX, s), mul(scaled.z, c));

  // Add world offset
  return vec3(add(rx, aOffset.x), add(scaled.y, aOffset.y), add(rz, aOffset.z));
})();

// Color node: height gradient + warm glow + distance fog
const grassColorNode = Fn(() => {
  let uvY = uv().y;
  let base = mix(
    vec3(0.02, 0.10, 0.00),
    vec3(0.22, 0.20, 0.02),
    aRand
  ); //vec3(0.07, 0.07, 0.0);
  let tip = mix(
    vec3(0.05, 0.10, 0.00),
    vec3(0.25, 0.45, 0.05),
    aRand
  ); //vec3(0.23, 0.11, 0.05);
  let col = mix(base, tip, uvY).toVar();

  // Subtle warm glow at base
  let glow = mul(pow(sub(1.0, uvY), 3.0), 0.2);
  col.assign(add(col, mul(vec3(0.39, 0.14, 0.02), glow)));

  // Distance fog
  let worldPos = positionWorld;
  let dist = length(sub(worldPos, cameraPosition));
  let fog = smoothstep(40.0, 100.0, dist);
  col.assign(mix(col, vec3(0.05, 0.02, 0.01), fog));

  return vec4(col, 1.0);
})();

function buildGrass(hostScene) {
  let count = behaviorState.getAttribute("bladeCount") || 15000;
  let tileSize = behaviorState.getAttribute("tileSize") || 100;
  let halfTile = tileSize * 0.5;

  // Build blade geometry (3 segments + tip = 7 verts)
  let verts = [];
  let uvs = [];
  let indices = [];
  let segs = 3;
  for (let i = 0; i < segs; i++) {
    let t = i / segs;
    let y = BLADE_HEIGHT * t;
    let hw = BLADE_WIDTH * 0.5 * (1.0 - 0.7 * t);
    verts.push(-hw, y, 0, hw, y, 0);
    uvs.push(0, t, 1, t);
    if (i > 0) {
      let b = (i - 1) * 2;
      indices.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
  }
  // Tip vertex
  let lastT = (segs - 1) / segs;
  let tipIdx = segs * 2;
  verts.push(0, BLADE_HEIGHT, 0);
  uvs.push(0.5, 1.0);
  let lb = (segs - 1) * 2;
  indices.push(lb, lb + 1, tipIdx);

  behaviorState._geo = new THREE.BufferGeometry();
  behaviorState._geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  behaviorState._geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  behaviorState._geo.setIndex(indices);

  // Filter position based on the position mask
  let finalCount = 0;
  const _offsets = [];
  for (let i = 0; i < count; i++) {
    const _x = (Math.random() - 0.5) * tileSize;
    const _z = (Math.random() - 0.5) * tileSize;

    const _u = _x / tileSize + 0.5;
    const _v = _z / tileSize + 0.5;
    const uv = behaviorState.sampleMask(_u, _v);

    if (!uv || uv <= 0.05) continue;

    finalCount++;
    _offsets.push({ x: _x, z: _z });
  }

  // Per-instance attributes
  let offsets = new Float32Array(finalCount * 3);
  let yaws = new Float32Array(finalCount);
  let scales = new Float32Array(finalCount);
  let phases = new Float32Array(finalCount);
  let rand = new Float32Array(finalCount);

  for (let i = 0; i < finalCount; i++) {
    offsets[i * 3] = _offsets[i].x;
    offsets[i * 3 + 1] = 0;
    offsets[i * 3 + 2] = _offsets[i].z;
    yaws[i] = Math.random() * Math.PI * 2;
    scales[i] = MIN_SCALE + Math.random() * (MAX_SCALE - MIN_SCALE);
    phases[i] = Math.random() * Math.PI * 2;
    rand[i] = Math.random();
  }

  behaviorState._geo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
  behaviorState._geo.setAttribute("aYaw", new THREE.InstancedBufferAttribute(yaws, 1));
  behaviorState._geo.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
  behaviorState._geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
  behaviorState._geo.setAttribute("aRandom", new THREE.InstancedBufferAttribute(rand, 1));

  behaviorState._mat = new THREE.MeshStandardNodeMaterial({
    side: THREE.DoubleSide,
    positionNode: grassPositionNode,
    colorNode: grassColorNode
  });
  behaviorState._mat._uTime = uTime;
  behaviorState._mat._uPlayerPos = uPlayerPos;

  behaviorState._mesh = new THREE.InstancedMesh(behaviorState._geo, behaviorState._mat, finalCount);
  behaviorState._mesh.frustumCulled = false;
  behaviorState._mesh.userData.isRuntimeOnly = true;
  hostScene.add(behaviorState._mesh);
}

function updateGrass(previewMode) {
  if (!behaviorState._mesh || !behaviorState._mat) return;
  behaviorState._mat._uTime.value = performance.now() / 1000 - behaviorState._startTime;

  // Center grass tile on player
  let px = previewMode ? 0 : erth.store.get("rr_playerX") || 0;
  let py = previewMode ? 0 : erth.store.get("rr_playerY") || 0;
  let pz = previewMode ? 0 : erth.store.get("rr_playerZ") || 0;
  // behaviorState._mesh.position.set(px, 0, pz);

  behaviorState._mat._uPlayerPos.value.set(px, py, pz);
}

function cleanupGrass(hostScene) {
  if (behaviorState._mesh) {
    hostScene.remove(behaviorState._mesh);
  }
  if (behaviorState._geo) behaviorState._geo.dispose();
  if (behaviorState._mat) behaviorState._mat.dispose();
  behaviorState._mesh = null;
  behaviorState._geo = null;
  behaviorState._mat = null;
}

// this.onEditorAdded = function (editor) {
//   this._hostScene = editor.scene;
//   buildGrass(this._hostScene);
// };

// this.onEditorUpdate = function () {
//   updateGrass(true);
// };

// this.onEditorAttributesUpdated = function () {
//   cleanupGrass(this._hostScene);
//   buildGrass(this._hostScene);
// };

// this.onEditorDispose = function () {
//   cleanupGrass(this._hostScene);
//   this._hostScene = null;
// };

let behaviorState;

this.init = async function (_game) {
  behaviorState = this;
  game = _game;
  erth = this.erth;
  this._mesh = null;
  this._geo = null;
  this._mat = null;
  this._hostScene = game.scene;
  this._startTime = performance.now() / 1000;

  const positionTexture = await this.createTexture(behaviorState.getAttribute("positionMaskTexture"));
  positionMaskTexture = await this.getImageData(positionTexture);

  buildGrass(this._hostScene);
};

this.onStart = function () { };

this.update = function (deltaTime) {
  updateGrass(false);
};

this.dispose = function () {
  cleanupGrass(this._hostScene);
  this._hostScene = null;
};

this.onStop = this.dispose;

this.createTexture = async function (data) {
  const tex = await behaviorState.erth.asset.image.createTexture(data);
  return tex;
}

let canvas = null;
let ctx = null;
this.getImageData = async function (tex) {
  let image = tex.image;

  canvas = document.createElement('canvas');
  ctx = canvas.getContext('2d');

  canvas.width = image.width;
  canvas.height = image.height;

  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(
    0,
    0,
    canvas.width,
    canvas.height
  ).data;

  return imageData;
}

this.sampleMask = function (u, v) {
  const x = Math.floor(u * canvas.width);
  const y = Math.floor(v * canvas.height);

  const i = (y * canvas.width + x) * 4;

  if (!positionMaskTexture[i]) return null;
  return positionMaskTexture[i] / 255; // red channel
}