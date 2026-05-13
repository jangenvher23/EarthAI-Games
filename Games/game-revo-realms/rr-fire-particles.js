let game;
let erth;
let targetThree;
let behaviorState;

const buildFireParticles = () => {
  behaviorState._mesh = null;
  behaviorState._geo = null;
  behaviorState._mat = null;
  behaviorState._particles = null;
  behaviorState._texture = null;
  behaviorState._startTime = performance.now() / 1000;

  let count = behaviorState.getAttribute("particleCount") || 256;
  let speed = behaviorState.getAttribute("speed") || 0.65;
  let radius = behaviorState.getAttribute("radius") || 0.75;
  let height = behaviorState.getAttribute("height") || 1.0;

  // Pre-allocate typed arrays for CPU-driven particle attributes
  let positions = new Float32Array(count * 3);
  let colors = new Float32Array(count * 3);
  let sizes = new Float32Array(count);
  let alphas = new Float32Array(count);

  behaviorState._geo = new THREE.BufferGeometry();
  behaviorState._geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  behaviorState._geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  behaviorState._geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  behaviorState._geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

  // TSL node references for per-particle size, alpha, and color
  const { attribute, vec4 } = THREE.TSL;
  const aSize = attribute("aSize");
  const aAlpha = attribute("aAlpha");
  const aColor = attribute("color");

  behaviorState._mat = new THREE.PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    sizeNode: aSize,
    colorNode: vec4(aColor, aAlpha),
    sizeAttenuation: true
  });

  // Load fire sprite texture via attribute
  let spriteRef = this.getAttribute("fireSprite");
  if (spriteRef) {
    erth.asset.image.createTexture(spriteRef).then(function (tex) {
      if (!tex || !behaviorState._mat) return;
      behaviorState._texture = tex;
      behaviorState._mat.map = tex;
      behaviorState._mat.needsUpdate = true;
    });
  }

  behaviorState._mesh = new THREE.Points(behaviorState._geo, behaviorState._mat);
  behaviorState._mesh.frustumCulled = false;
  behaviorState._mesh.userData.isRuntimeOnly = true;
  // Position fire slightly above campfire
  behaviorState._mesh.position.set(0, 0.25, 0);
  targetThree.add(behaviorState._mesh);

  // Initialize per-particle persistent state (seed, angle, phase)
  behaviorState._particles = [];
  for (let i = 0; i < count; i++) {
    behaviorState._particles.push({
      seed: Math.random(),
      angle: Math.random() * Math.PI * 2,
      phase: Math.random()
    });
  }
  behaviorState._count = count;
  behaviorState._speed = speed;
  behaviorState._radius = radius;
  behaviorState._height = height;
}

function updateFireParticles() {
  if (!behaviorState._mesh || !behaviorState._geo) return;
  let t = performance.now() / 1000 - behaviorState._startTime;

  let posArr = behaviorState._geo.getAttribute("position").array;
  let colArr = behaviorState._geo.getAttribute("color").array;
  let sizeArr = behaviorState._geo.getAttribute("aSize").array;
  let alphaArr = behaviorState._geo.getAttribute("aAlpha").array;

  let speed = behaviorState._speed;
  let radius = behaviorState._radius;
  let height = behaviorState._height;

  // Fire color gradient anchor colors (HDR values for additive glow)
  let goldR = 1.44, goldG = 1.24, goldB = 0.16;
  let redR = 4.0, redG = 0.4, redB = 0.0;

  for (let i = 0; i < behaviorState._count; i++) {
    let p = behaviorState._particles[i];
    let lifetime = 1.0;
    let progress = ((t * speed + p.seed * lifetime) % lifetime) / lifetime;

    // Ease-out vertical rise
    let yPos = (1.0 - Math.pow(1.0 - progress, 2.0)) * height;

    // Horizontal swirl — cone narrows with height, breathing oscillation
    let swirl = progress * 1.5;
    let breathing = Math.sin(t * 0.5) * 0.05 + 1.0;
    let coneFalloff = 1.0 - progress * 0.7;
    let r = radius * coneFalloff * breathing * p.seed;
    let fx = Math.cos(p.angle + swirl) * r;
    let fz = Math.sin(p.angle + swirl) * r;

    posArr[i * 3] = fx;
    posArr[i * 3 + 1] = yPos;
    posArr[i * 3 + 2] = fz;

    // Size: shrink as particle rises
    sizeArr[i] = 8 * (1.0 - progress * 0.5);

    // Alpha: quick fade-in, gradual fade-out
    let fadeIn = progress < 0.15 ? progress / 0.15 : 1.0;
    let fadeOut = progress > 0.6 ? 1.0 - (progress - 0.6) / 0.4 : 1.0;
    alphaArr[i] = Math.max(0, fadeIn * fadeOut * 0.5);

    // Color gradient: gold -> red -> black (smoothstep interpolation)
    let f1 = progress < 0.25 ? progress / 0.25 : 1.0;
    let f2 = progress > 0.9 ? (progress - 0.9) / 0.1 : 0.0;
    f1 = f1 * f1 * (3 - 2 * f1);
    f2 = f2 * f2 * (3 - 2 * f2);
    let cr = goldR + (redR - goldR) * f1;
    let cg = goldG + (redG - goldG) * f1;
    let cb = goldB + (redB - goldB) * f1;
    cr = cr * (1 - f2);
    cg = cg * (1 - f2);
    cb = cb * (1 - f2);
    colArr[i * 3] = cr * 1.5;
    colArr[i * 3 + 1] = cg * 1.5;
    colArr[i * 3 + 2] = cb * 1.5;
  }

  behaviorState._geo.getAttribute("position").needsUpdate = true;
  behaviorState._geo.getAttribute("color").needsUpdate = true;
  behaviorState._geo.getAttribute("aSize").needsUpdate = true;
  behaviorState._geo.getAttribute("aAlpha").needsUpdate = true;
}

function cleanupFireParticles() {
  if (behaviorState._texture) {
    behaviorState._texture.dispose();
    behaviorState._texture = null;
  }
  if (behaviorState._mesh) {
    if (behaviorState._mesh.parent) behaviorState._mesh.parent.remove(behaviorState._mesh);
  }
  if (behaviorState._geo) behaviorState._geo.dispose();
  if (behaviorState._mat) behaviorState._mat.dispose();
  behaviorState._mesh = null;
  behaviorState._geo = null;
  behaviorState._mat = null;
  behaviorState._particles = null;
}

this.onEditorAdded = function (editor) {
  targetThree = this.gameObject._internal.three;
  buildFireParticles();
};

this.onEditorUpdate = function () {
  updateFireParticles();
};

this.onEditorAttributesUpdated = function () {
  cleanupFireParticles();
  buildFireParticles();
};

this.onEditorDispose = function () {
  cleanupFireParticles();
};

this.init = function (_game) {
  behaviorState = this;
  game = _game;
  erth = this.erth;
  targetThree = this.gameObject._internal.three;
  buildFireParticles();
};

this.onStart = function () { };

this.update = function (deltaTime) {
  updateFireParticles();
};

this.dispose = function () {
  cleanupFireParticles();
};

this.onStop = this.dispose;
