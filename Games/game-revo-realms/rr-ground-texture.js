let game;
let erth;
let behaviorState;

let groundMaterial = null;

const textures = {
  mask: undefined,
  sand: undefined,
  grass: undefined,
}

//const { Fn, uv, texture, vec2, vec3, vec4, mix, add, sub, div, mulAssign } = THREE.TSL;
const { Fn, uniform, attribute, uv, positionLocal, positionWorld, cameraPosition, normalize, select, negate, texture,
  vec2, vec3, vec4, float, sin, cos, mul, add, sub, mix, smoothstep, pow, length, step, atan, div, PI } = THREE.TSL;

const groundTexture = Fn(() => {
  const maskSize = 256;

  const maskUV = vec2(
    positionWorld.x,
    positionWorld.z
  )
    .div(maskSize)
    .add(0.5);

  const tileUV15 = maskUV.mul(15.0);
  const tileUV30 = maskUV.mul(30.0);

  const maskValue = sub(
    1.0,
    texture(textures.mask, maskUV).r
  );

  const grassCol = texture(
    textures.grass,
    tileUV30
  ).rgb;

  const sandCol = texture(
    textures.sand,
    tileUV15
  ).rgb;

  const mainCol = mix(
    grassCol,
    sandCol,
    maskValue
  );

  return vec4(mainCol, 1.0);
})();

this.init = async function (_game) {
  game = _game;
  behaviorState = this;
  erth = this.erth;

  textures.mask = await this.createTexture(behaviorState.getAttribute("maskTexture"), THREE.NoColorSpace);
  textures.sand = await this.createTexture(behaviorState.getAttribute("sandTexture"), THREE.SRGBColorSpace, 15);
  textures.grass = await this.createTexture(behaviorState.getAttribute("grassTexture"), THREE.SRGBColorSpace, 30);

  this.assignTexture();
}

this.assignTexture = function () {
  groundMaterial = new THREE.MeshStandardNodeMaterial({
    colorNode: groundTexture,
    metalnessNode: float(1.0),
    roughnessNode: float(1.0),
  });

  this.target.children[0].material = groundMaterial;
}

this.createTexture = async function (data, colorSpace, repeat = 0, flip = false) {
  const tex = await behaviorState.erth.asset.image.createTexture(data);
  tex.colorSpace = colorSpace;
  tex.flipY = flip;
  tex.repeat.set(repeat, repeat);
  if (repeat > 0) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }

  return tex;
}

this.dispose = function () {
  this.cleanup();
};

this.cleanup = function () {
  if (groundMaterial) groundMaterial.dispose();
  groundMaterial = null;

  for (const key in textures) {
    if (!textures[key]) continue; 
      textures[key].dispose();
      textures[key] = null;
  }
}