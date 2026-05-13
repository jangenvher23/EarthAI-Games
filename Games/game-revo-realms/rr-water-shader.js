// TSL node graph for water surface (WebGPU compatible)
// Replaces the source's raw GLSL water shader with MeshBasicNodeMaterial + TSL colorNode.
// Normal-map scrolling and cubemap reflection are simplified to analytical
// Fresnel, Beer-Lambert absorption, specular highlights, and distance opacity.
let game;
let targetThree;
let behaviorState;
const { Fn, uniform, positionWorld, normalWorld, cameraPosition,
  vec3, vec4, float, sin, cos, dot, normalize, reflect, pow,
  mix, clamp, smoothstep, length, sub, mul, add, negate } = THREE.TSL;

// Uniforms updated at runtime
const uTime = uniform(0.0);
const uSunDirection = uniform(new THREE.Vector3(10, 10, 10).normalize());
const uSunColor = uniform(new THREE.Vector3(0.85, 0.75, 0.7));
const uWaterCenter = uniform(new THREE.Vector3(0, 0, 0));

// Build TSL color+alpha node (evaluated per-fragment)
const waterColorNode = Fn(() => {
  // View direction
  let viewDir = normalize(sub(cameraPosition, positionWorld));
  let N = normalize(normalWorld);

  // Animated ripple perturbation on the normal (approximates scrolling normal maps)
  let t = uTime;
  let worldXZ = positionWorld.xz;
  // Two sine-based wave layers at different frequencies and speeds
  let wave1x = sin(add(mul(worldXZ.x, 2.7 * 1.37), mul(t, 0.1)));
  let wave1y = cos(add(mul(worldXZ.y, 2.7 * 1.37), mul(t, 0.1)));
  let wave2x = sin(sub(mul(worldXZ.x, 2.7 * 0.73), mul(t, 0.1)));
  let wave2y = cos(sub(mul(worldXZ.y, 2.7 * 0.73), mul(t, 0.1)));
  let ripple = vec3(
    mul(add(wave1x, wave2x), 0.05 * 0.5),
    float(1.0),
    mul(add(wave1y, wave2y), 0.05 * 0.5)
  );
  let perturbedN = normalize(add(N, ripple));

  // Fresnel — Schlick approximation, F0 = 0.02 (water)
  let cosTheta = clamp(dot(perturbedN, viewDir), 0.0, 1.0);
  let ga = sub(1.0, cosTheta);
  let ga5 = mul(mul(mul(mul(ga, ga), ga), ga), ga);
  let fresnel = clamp(mul(add(0.02, mul(0.98, ga5)), 0.5), 0.0, 1.0);

  // Simulated depth from distance to water center
  let dist = length(sub(positionWorld.xz, uWaterCenter.xz));
  let depth = clamp(mul(dist, 0.05), 0.0, 1.0);

  // Beer-Lambert absorption
  let absorptionRGB = vec3(0.35, 0.1, 0.08);
  let inscatterTint = vec3(0.0, 0.09, 0.09);
  let sigma = mul(absorptionRGB, 15.0);
  // Approximate exp(-sigma * depth) via pow(e, -x)
  let E = float(2.718281828);
  let transmittance = vec3(
    pow(E, negate(mul(sigma.x, depth))),
    pow(E, negate(mul(sigma.y, depth))),
    pow(E, negate(mul(sigma.z, depth)))
  );
  let waterColor = add(
    mul(inscatterTint, mul(0.85, sub(1.0, transmittance))),
    mul(vec3(0.0, 0.05, 0.08), transmittance)
  );

  // Environment reflection — fallback sky color (no cubemap sampling in TSL)
  let envColor = vec3(0.3, 0.4, 0.55);

  // Specular highlight
  let reflLight = reflect(negate(uSunDirection), perturbedN);
  let spec = pow(clamp(dot(reflLight, viewDir), 0.0, 1.0), 500.0);
  let specColor = mul(uSunColor, mul(spec, 4.0));

  // Combine reflection and absorption via Fresnel blend
  let shadedWater = mix(waterColor, envColor, fresnel);
  let finalColor = add(shadedWater, specColor);

  // Distance-based opacity
  let distFade = smoothstep(120.0, 20.0, dist);
  let opacity = clamp(distFade, 0.5, 1.0);

  return vec4(finalColor, opacity);
})();

function findWaterMesh(sceneRoot) {
  if (targetThree && targetThree.isMesh && targetThree.name === "water") {
    return targetThree;
  }
  let found = null;
  if (!sceneRoot || !sceneRoot.traverse) return null;
  sceneRoot.traverse(function (child) {
    if (!found && child.isMesh && child.name === "water") {
      found = child;
    }
  });
  return found;
}

function removeWaterMaterial() {
  if (behaviorState._waterMesh && behaviorState._origMaterial) {
    behaviorState._waterMesh.material = behaviorState._origMaterial;
  }
  if (behaviorState._material) {
    behaviorState._material.dispose();
    behaviorState._material = null;
  }
  behaviorState._waterMesh = null;
  behaviorState._origMaterial = null;
}

function applyWaterMaterial(sceneRoot) {
  removeWaterMaterial();
  behaviorState._waterMesh = findWaterMesh(sceneRoot);
  if (!behaviorState._waterMesh) {
    console.warn("[rrWaterShader] water mesh not found");
    return;
  }

  behaviorState._origMaterial = behaviorState._waterMesh.material;
  uWaterCenter.value.copy(behaviorState._waterMesh.position);

  behaviorState._material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    colorNode: waterColorNode
  });
  behaviorState._material._uTime = uTime;

  behaviorState._waterMesh.material = behaviorState._material;
  behaviorState._waterMesh.renderOrder = 100;
}

this.init = function (_game) {
  behaviorState = this;
  game = _game;
  targetThree = this.gameObject._internal.three;
  this._waterMesh = null;
  this._origMaterial = null;
  this._material = null;
  this._startTime = performance.now() / 1000;
};

this.onEditorAdded = function (editor) {
  targetThree = this.gameObject._internal.three;
  applyWaterMaterial(editor.scene || targetThree);
};

this.onEditorUpdate = function () {
  if (!this._material) return;
  this._material._uTime.value = performance.now() / 1000 - this._startTime;
};

this.onEditorDispose = function () {
  removeWaterMaterial();
};

this.onStart = async function () {
  applyWaterMaterial(game.scene);
};

this.update = function (deltaTime) {
  if (!this._material) return;
  this._material._uTime.value = performance.now() / 1000 - this._startTime;
};

this.dispose = function () {
  removeWaterMaterial();
};

this.onStop = function () {
  removeWaterMaterial();
};
