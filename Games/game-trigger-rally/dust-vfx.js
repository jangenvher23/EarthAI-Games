let game;
const TSL = THREE.TSL;

// Read config attributes
const maxParticles = this.getAttribute("maxParticles") || 200;
const particleSize = this.getAttribute("particleSize") || 2.0;
const lifetime = this.getAttribute("lifetime") || 1.5;
const spawnThreshold = this.getAttribute("spawnThreshold") || 0.3;
const dustColor = this.getAttribute("dustColor") || "#c8b090";
const gravity = this.getAttribute("gravity") || -2.0;
const spreadSpeed = this.getAttribute("spreadSpeed") || 3.0;

// Pre-allocate typed arrays
let positions = new Float32Array(maxParticles * 3);
let sizes = new Float32Array(maxParticles);
let alphas = new Float32Array(maxParticles);
let velocities = new Float32Array(maxParticles * 3);
let ages = new Float32Array(maxParticles);
let maxAges = new Float32Array(maxParticles);
let writeIndex = 0;

// Pre-allocate reusable math objects
const _dustColorObj = new THREE.Color(dustColor);

// Build geometry
let geo = new THREE.BufferGeometry();
geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
geo.setAttribute("alpha", new THREE.BufferAttribute(alphas, 1));

// Build TSL PointsNodeMaterial
let mat = new THREE.PointsNodeMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const sizeAttr = TSL.attribute("size");
mat.sizeNode = sizeAttr;
const alphaAttr = TSL.attribute("alpha");
mat.colorNode = TSL.color(_dustColorObj);
mat.opacityNode = alphaAttr;

// Build Points mesh
let points = new THREE.Points(geo, mat);
points.frustumCulled = false;
points.userData = { isRuntimeOnly: true };

this.init = async function (_game) {
    game = _game;
  const pointsGameObject = this.erth.object.createFromThreeObject(points);
  await this.erth.scene.addObject(pointsGameObject);
};

this.update = function (deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  const erth = this.erth;
  const wheelContacts = erth.store.get("tr_wheelContacts");

  // Spawn particles from wheel contacts
  if (wheelContacts && Array.isArray(wheelContacts)) {
    for (let w = 0; w < wheelContacts.length; w++) {
      const contact = wheelContacts[w];
      if (contact && contact.inContact && contact.frictionMag > spawnThreshold) {
        // Spawn 1-2 particles per contacting wheel
        const count = 1 + Math.floor(Math.random() * 2);
        for (let s = 0; s < count; s++) {
          const idx = writeIndex * 3;
          positions[idx] = contact.worldPos.x + (Math.random() - 0.5) * 0.3;
          positions[idx + 1] = contact.worldPos.y;
          positions[idx + 2] = contact.worldPos.z + (Math.random() - 0.5) * 0.3;

          velocities[idx] = (Math.random() - 0.5) * spreadSpeed;
          velocities[idx + 1] = Math.random() * spreadSpeed * 0.5 + 1.0;
          velocities[idx + 2] = (Math.random() - 0.5) * spreadSpeed;

          ages[writeIndex] = 0;
          maxAges[writeIndex] = lifetime * (0.7 + Math.random() * 0.6);
          sizes[writeIndex] = particleSize * (0.5 + Math.random() * 0.5);
          alphas[writeIndex] = 1.0;

          writeIndex = (writeIndex + 1) % maxParticles;
        }
      }
    }
  }

  // Update all particles
  for (let i = 0; i < maxParticles; i++) {
    ages[i] += deltaTime;
    if (ages[i] < maxAges[i]) {
      const idx = i * 3;
      positions[idx] += velocities[idx] * deltaTime;
      positions[idx + 1] += velocities[idx + 1] * deltaTime;
      positions[idx + 2] += velocities[idx + 2] * deltaTime;
      velocities[idx + 1] += gravity * deltaTime;
      const t = ages[i] / maxAges[i];
      alphas[i] = 1.0 - t * t;
      sizes[i] *= 1.0 + deltaTime * 0.5;
    } else {
      alphas[i] = 0;
      sizes[i] = 0;
    }
  }

  geo.attributes.position.needsUpdate = true;
  geo.attributes.size.needsUpdate = true;
  geo.attributes.alpha.needsUpdate = true;
};

// --- Editor Preview Callbacks ---

this.onEditorAdded = function (editor) {
  const previewCount = 10;
  let previewGeo = new THREE.BufferGeometry();
  let previewPos = new Float32Array(previewCount * 3);
  for (let i = 0; i < previewCount * 3; i += 3) {
    previewPos[i] = (Math.random() - 0.5) * 2;
    previewPos[i + 1] = Math.random() * 1.5;
    previewPos[i + 2] = (Math.random() - 0.5) * 2;
  }
  previewGeo.setAttribute("position", new THREE.BufferAttribute(previewPos, 3));

  let previewMat = new THREE.PointsNodeMaterial({ color: 0xc8b090 });
  previewMat.sizeNode = TSL.float(3.0);

  this._previewPoints = new THREE.Points(previewGeo, previewMat);
  this._previewPoints.userData = { isRuntimeOnly: true };
  this.gameObject._internal.three.add(this._previewPoints);
  this._previewGeo = previewGeo;
  this._previewMat = previewMat;
};

this.onEditorDispose = function () {
  if (this._previewPoints && this._previewPoints.parent) {
    this._previewPoints.parent.remove(this._previewPoints);
  }
  if (this._previewGeo) this._previewGeo.dispose();
  if (this._previewMat) this._previewMat.dispose();
  this._previewPoints = null;
  this._previewGeo = null;
  this._previewMat = null;
};

// --- Dispose ---

this.dispose = function () {
  if (points && points.parent) points.parent.remove(points);
  if (geo) geo.dispose();
  if (mat) mat.dispose();
  points = null;
  geo = null;
  mat = null;
};
