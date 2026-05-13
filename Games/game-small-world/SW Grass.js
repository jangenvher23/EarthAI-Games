// Source constants
let game;
let erth;

let lightMaskTexture;
let shadowMaskTexture;

const BLADE_WIDTH = this.getAttribute("bladeWidth") ?? 0.05;
const BLADE_HEIGHT = this.getAttribute("bladeHeight") ?? 0.3;
const BLADE_FLEXIBILITY = this.getAttribute("bladeFlexibility") ?? 0.5;
const MIN_SCALE = this.getAttribute("minScale") ?? 0.5;
const MAX_SCALE = this.getAttribute("maxScale") ?? 1.25;
const WIND_SPEED = this.getAttribute("windSpeed") ?? 1.75;
const WIND_STRENGTH = this.getAttribute("windStrength") ?? 0.5;

// TSL node graph (replaces GLSL vertex + fragment shaders)
const { Fn, uniform, attribute, uv, positionLocal, positionWorld, cameraPosition, texture,
  vec2, vec3, vec4, float, sin, cos, mul, add, sub, mix, smoothstep, pow, length, select, step } = THREE.TSL;

const uTime = uniform(0);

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

  // Wind bend — increases with height squared
  let windT = add(mul(uTime, WIND_SPEED), aPhase);
  let wind = mul(sin(add(mul(aOffset.x, WIND_STRENGTH), windT)), cos(add(mul(aOffset.z, 0.3), mul(windT, 0.7))));
  let bend = mul(mul(wind, BLADE_FLEXIBILITY), mul(uvY, uvY));
  let bentX = add(scaled.x, bend);

  // Yaw rotation around Y
  let c = cos(aYaw);
  let s = sin(aYaw);
  let rx = sub(mul(bentX, c), mul(scaled.z, s));
  let rz = add(mul(bentX, s), mul(scaled.z, c));

  // Add world offset
  return vec3(add(rx, aOffset.x), add(scaled.y, aOffset.y), add(rz, aOffset.z));
})();

// Color node: height gradient + warm glow + distance fog
const grassColorNode = Fn(() => {
  let uvY = uv().y;

  let base = mix(
    vec3(0.15, 0.3, 0),
    vec3(0.45, 0.4, 0.02),
    aRand
  ); //vec3(0.07, 0.07, 0.0);
  let tip = mix(
    vec3(0.2, 0.40, 0),
    vec3(0.5, 0.45, 0.05),
    aRand
  ); //vec3(0.23, 0.11, 0.05);

  let col = mix(base, tip, uvY).toVar();

  if (shadowMaskTexture) {
    const shadowMaskCenter = vec2(0.0, 0.0);
    const shadowMaskSize = 35.9535;

    const worldUV = vec2(
      positionWorld.x.add(2.5),
      positionWorld.z.add(8.0)
    ).sub(shadowMaskCenter)
      .div(shadowMaskSize)
      .add(0.5);

    const shadowMask = sub(1.0, texture(shadowMaskTexture, worldUV).r);
    col.mulAssign(
      mix(1.0, 0.1, shadowMask)
    );
  }

  if (lightMaskTexture) {
    const lightMaskCenter = vec2(0.0, 0.0);
    const lightMaskSize = 6.0214;

    const worldUV2 = vec2(
      positionWorld.x,
      positionWorld.z.sub(4.35)
    ).sub(lightMaskCenter)
      .div(lightMaskSize)
      .add(0.5);

    const insideX = step(0.0, worldUV2.x).mul(step(worldUV2.x, 1.0));
    const insideY = step(0.0, worldUV2.y).mul(step(worldUV2.y, 1.0));
    const inside = mul(insideX, insideY);

    const baseLightMask = texture(lightMaskTexture, worldUV2).r;
    const lightMask = mul(baseLightMask, inside);

    col.mulAssign(
      mix(1.0, 5.0, lightMask)
    );
  }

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

  // Per-instance attributes
  let offsets = new Float32Array(count * 3);
  let yaws = new Float32Array(count);
  let scales = new Float32Array(count);
  let phases = new Float32Array(count);
  let rand = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    offsets[i * 3] = (Math.random() - 0.5) * tileSize;
    offsets[i * 3 + 1] = 0;
    offsets[i * 3 + 2] = (Math.random() - 0.5) * tileSize;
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

  behaviorState._mat = new THREE.MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    positionNode: grassPositionNode,
    colorNode: grassColorNode
  });
  behaviorState._mat._uTime = uTime;

  behaviorState._mesh = new THREE.InstancedMesh(behaviorState._geo, behaviorState._mat, count);
  behaviorState._mesh.frustumCulled = false;
  behaviorState._mesh.userData.isRuntimeOnly = true;
  hostScene.add(behaviorState._mesh);
}

function updateGrass(previewMode) {
  if (!behaviorState._mesh || !behaviorState._mat) return;
  behaviorState._mat._uTime.value = performance.now() / 1000 - behaviorState._startTime;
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

  shadowMaskTexture = await createTexture(behaviorState.getAttribute("shadowMaskTexture"));
  shadowMaskTexture.flipY = false;

  lightMaskTexture = await createTexture(behaviorState.getAttribute("lightMaskTexture"));
  lightMaskTexture.flipY = false;

  buildGrass(this._hostScene);
  behaviorState._mesh.position.set(-2.5, 0, -8);
}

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