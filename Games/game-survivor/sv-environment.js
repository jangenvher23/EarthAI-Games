let game;
const _scratchWorldPos = new THREE.Vector3();

const BIOME_COLORS = {
  1: { trunk: 0x6a4525, foliage: [0x52b867, 0x3f9c53], rock: [0x8d9a90, 0x768279], crystal: 0x5fd2ff, grass: [0x60bf66, 0x4aa852], flower: [0xffe182, 0xb6f0ff] },
  2: { trunk: 0x9a7543, foliage: [0xd8ad6f, 0xbf9258], rock: [0xd2ac82, 0xb48f68], crystal: 0xffc164, grass: [0xd7ab68, 0xbe8f4d], flower: [0xffebad, 0xffc083] },
  3: { trunk: 0xa8b4bd, foliage: [0xe8f7ff, 0xd1ecfb], rock: [0xecf3fb, 0xd4e0ea], crystal: 0xb8efff, grass: [0xdff2fb, 0xc6dfef], flower: [0xffffff, 0xe9f5ff] },
  4: { trunk: 0x4a2a20, foliage: [0x87413a, 0x6d312c], rock: [0x643a32, 0x4a2a24], crystal: 0xff714c, grass: [0x7e3d37, 0x62302a], flower: [0xffb777, 0xff7b61] },
  5: { trunk: 0x744a7f, foliage: [0xd49dc6, 0xbb82ad], rock: [0xaf8dbb, 0x9473a0], crystal: 0xff96da, grass: [0xc692bb, 0xae78a4], flower: [0xffd2ea, 0xff9ed3] }
};

const COLLECTION_RADIUS = 0.72;
const COLLECTION_RADIUS_SQ = COLLECTION_RADIUS * COLLECTION_RADIUS;
const WORLD_BOUND = 95;
const FENCE_HALF_SIZE = 97.5;

this.init = function(_game) {
  game = _game;

  this.decorations = [];
  this.crystals = [];
  this.drops = [];
  this.boundaryObjects = [];
  this.currentBiome = 1;
  this.colors = BIOME_COLORS[1];

  this.sharedTrunkGeo = new THREE.CylinderGeometry(0.3, 0.4, 4, 8);
  this.sharedFoliageGeo = new THREE.ConeGeometry(1.8, 3, 8);
  this.sharedRockGeo = new THREE.DodecahedronGeometry(1, 0);
  this.sharedCrystalGeo = new THREE.OctahedronGeometry(0.8, 0);
  this.sharedDropGeo = new THREE.SphereGeometry(0.42, 8, 8);
  this.sharedGrassGeo = new THREE.ConeGeometry(0.17, 0.9, 5);
  this.sharedFlowerGeo = new THREE.SphereGeometry(0.12, 8, 8);

  this.spawnAll();
};

this.spawnAll = function() {
  this.spawnTrees(this.getAttribute("treeCount") || 28);
  this.spawnRocks(this.getAttribute("rockCount") || 24);
  this.spawnCrystals(this.getAttribute("crystalCount") || 15);
  this.spawnAmbientProps(this.getAttribute("ambientPropCount") || 140);
  this.spawnBoundaryFence();
};

function pickColor(listOrColor) {
  if (Array.isArray(listOrColor)) {
    return listOrColor[Math.floor(Math.random() * listOrColor.length)];
  }
  return listOrColor;
}

this.clearAll = function() {
  const parent = this.gameObject._internal.three;

  for (let i = 0; i < this.decorations.length; i++) {
    const dec = this.decorations[i];
    parent.remove(dec);
    dec.traverse(function(child) {
      if (child.isMesh && child.material) {
        child.material.dispose();
      }
    });
  }
  this.decorations = [];

  for (let i = 0; i < this.crystals.length; i++) {
    const crystal = this.crystals[i];
    parent.remove(crystal);
    crystal.traverse(function(child) {
      if (child.isMesh && child.material) {
        child.material.dispose();
      }
    });
  }
  this.crystals = [];

  this.clearDrops();
  this.clearBoundaryFence();
};

this.clearDrops = function() {
  const parent = this.gameObject._internal.three;
  for (let i = 0; i < this.drops.length; i++) {
    const drop = this.drops[i];
    parent.remove(drop);
    disposeObjectMaterials(drop);
  }
  this.drops = [];
};

function disposeObjectMaterials(root) {
  if (!root) return;
  if (typeof root.traverse === 'function') {
    root.traverse(function(node) {
      if (!node || !node.isMesh || !node.material) return;
      if (Array.isArray(node.material)) {
        for (let i = 0; i < node.material.length; i++) {
          if (node.material[i] && typeof node.material[i].dispose === 'function') node.material[i].dispose();
        }
      } else if (typeof node.material.dispose === 'function') {
        node.material.dispose();
      }
    });
    return;
  }
  if (root.material && typeof root.material.dispose === 'function') {
    root.material.dispose();
  }
}

this.spawnBoundaryFence = function() {
  const parent = this.gameObject._internal.three;
  const fenceColor = 0xb56cff;
  const postGeo = new THREE.CylinderGeometry(0.22, 0.22, 2.8, 8);
  const railGeoX = new THREE.BoxGeometry(FENCE_HALF_SIZE * 2, 0.2, 0.22);
  const railGeoZ = new THREE.BoxGeometry(0.22, 0.2, FENCE_HALF_SIZE * 2);
  const postMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(0x2f263f),
    emissive: new THREE.Color(0x5a2e7a),
    emissiveIntensity: 0.18,
    roughness: 0.72,
    metalness: 0.2
  });
  const railMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(fenceColor),
    emissive: new THREE.Color(fenceColor),
    emissiveIntensity: 0.33,
    roughness: 0.4,
    metalness: 0.48
  });

  const railHeight = 1.5;
  const rails = [
    { geo: railGeoX, pos: [0, railHeight, FENCE_HALF_SIZE] },
    { geo: railGeoX, pos: [0, railHeight, -FENCE_HALF_SIZE] },
    { geo: railGeoZ, pos: [FENCE_HALF_SIZE, railHeight, 0] },
    { geo: railGeoZ, pos: [-FENCE_HALF_SIZE, railHeight, 0] }
  ];
  for (let i = 0; i < rails.length; i++) {
    const cfg = rails[i];
    const rail = new THREE.Mesh(cfg.geo, railMat.clone());
    rail.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    rail.name = 'Environment.Boundary.Rail.' + i;
    rail.userData.isRuntimeOnly = true;
    parent.add(rail);
    this.boundaryObjects.push(rail);
  }

  const postStep = 12;
  for (let x = -WORLD_BOUND; x <= WORLD_BOUND; x += postStep) {
    for (let zi = 0; zi < 2; zi++) {
      const z = zi === 0 ? FENCE_HALF_SIZE : -FENCE_HALF_SIZE;
      const post = new THREE.Mesh(postGeo, postMat.clone());
      post.position.set(x, 1.35, z);
      post.name = 'Environment.Boundary.Post.X.' + x + '.' + zi;
      post.userData.isRuntimeOnly = true;
      parent.add(post);
      this.boundaryObjects.push(post);
    }
  }
  for (let z = -WORLD_BOUND; z <= WORLD_BOUND; z += postStep) {
    for (let xi = 0; xi < 2; xi++) {
      const x = xi === 0 ? FENCE_HALF_SIZE : -FENCE_HALF_SIZE;
      const post = new THREE.Mesh(postGeo, postMat.clone());
      post.position.set(x, 1.35, z);
      post.name = 'Environment.Boundary.Post.Z.' + z + '.' + xi;
      post.userData.isRuntimeOnly = true;
      parent.add(post);
      this.boundaryObjects.push(post);
    }
  }
};

this.clearBoundaryFence = function() {
  const parent = this.gameObject._internal.three;
  for (let i = 0; i < this.boundaryObjects.length; i++) {
    const obj = this.boundaryObjects[i];
    parent.remove(obj);
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  }
  this.boundaryObjects = [];
};

this.spawnTrees = function(count) {
  const parent = this.gameObject._internal.three;
  let spawned = 0;
  let attempts = 0;
  const maxAttempts = count * 3;

  while (spawned < count && attempts < maxAttempts) {
    attempts++;

    const x = (Math.random() - 0.5) * 90;
    const z = (Math.random() - 0.5) * 90;

    if (Math.sqrt(x * x + z * z) < 10) continue;

    const tree = this.createTree();
    tree.position.set(x, 0, z);
    tree.rotation.y = Math.random() * Math.PI * 2;
    tree.userData.isRuntimeOnly = true;
    tree.userData.health = 3;
    tree.userData.alive = true;
    tree.userData.type = 'tree';
    tree.userData.collisionRadius = 1;
    tree.userData.dropType = 'wood';
    tree.userData.physics = {
      type: 'rigidBody',
      enabled: true,
      bodyType: 'static',
      shape: 'capsule',
      shapeDimensions: { radius: 0.5, height: 4 },
      shapeOffset: { x: 0, y: 2, z: 0 },
      material: 'wood',
    };

    parent.add(tree);
    this.decorations.push(tree);
    spawned++;
  }
};

this.createTree = function() {
  const group = new THREE.Group();
  group.name = 'Environment.Tree';

  const trunkMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(this.colors.trunk),
    roughness: 0.72,
    metalness: 0.05
  });
  const trunk = new THREE.Mesh(this.sharedTrunkGeo, trunkMat);
  trunk.name = 'Environment.Tree.Trunk';
  trunk.position.y = 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const foliageMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(pickColor(this.colors.foliage)),
    roughness: 0.58,
    metalness: 0.02
  });
  const foliageLow = new THREE.Mesh(this.sharedFoliageGeo, foliageMat);
  foliageLow.name = 'Environment.Tree.FoliageLow';
  foliageLow.position.y = 4.6;
  foliageLow.scale.set(1.05, 1.0, 1.05);
  foliageLow.castShadow = true;
  foliageLow.receiveShadow = true;
  group.add(foliageLow);

  const foliageTop = new THREE.Mesh(this.sharedFoliageGeo, foliageMat.clone());
  foliageTop.material.color = new THREE.Color(pickColor(this.colors.foliage));
  foliageTop.name = 'Environment.Tree.FoliageTop';
  foliageTop.position.y = 6.2;
  foliageTop.scale.set(0.75, 0.72, 0.75);
  foliageTop.castShadow = true;
  foliageTop.receiveShadow = true;
  group.add(foliageTop);

  const scale = 0.8 + Math.random() * 0.4;
  group.scale.setScalar(scale);

  return group;
};

this.spawnRocks = function(count) {
  const parent = this.gameObject._internal.three;
  let spawned = 0;
  let attempts = 0;
  const maxAttempts = count * 3;

  while (spawned < count && attempts < maxAttempts) {
    attempts++;

    const x = (Math.random() - 0.5) * 90;
    const z = (Math.random() - 0.5) * 90;

    if (Math.sqrt(x * x + z * z) < 10) continue;

    const rock = this.createRock();
    rock.position.set(x, rock.scale.y * 0.3, z);
    rock.rotation.y = Math.random() * Math.PI * 2;
    rock.userData.isRuntimeOnly = true;
    rock.userData.health = 5;
    rock.userData.alive = true;
    rock.userData.type = 'rock';
    rock.userData.collisionRadius = 1;
    rock.userData.dropType = 'iron';
    rock.userData.physics = {
      type: 'rigidBody',
      enabled: true,
      bodyType: 'static',
      shape: 'sphere',
      shapeDimensions: { radius: 0.8 },
      material: 'concrete',
    };

    parent.add(rock);
    this.decorations.push(rock);
    spawned++;
  }
};

this.createRock = function() {
  const material = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(pickColor(this.colors.rock)),
    roughness: 0.7,
    metalness: 0.08
  });

  const rock = new THREE.Mesh(this.sharedRockGeo, material);
  rock.name = 'Environment.Rock';
  rock.castShadow = true;
  rock.receiveShadow = true;
  rock.rotation.set(
    Math.random() * Math.PI,
    Math.random() * Math.PI,
    Math.random() * Math.PI
  );

  const scaleX = 0.7 + Math.random() * 0.6;
  const scaleY = 0.5 + Math.random() * 0.5;
  const scaleZ = 0.7 + Math.random() * 0.6;
  rock.scale.set(scaleX, scaleY, scaleZ);

  return rock;
};

this.spawnCrystals = function(count) {
  const parent = this.gameObject._internal.three;
  let spawned = 0;
  let attempts = 0;
  const maxAttempts = count * 3;

  while (spawned < count && attempts < maxAttempts) {
    attempts++;

    const x = (Math.random() - 0.5) * 85;
    const z = (Math.random() - 0.5) * 85;

    if (Math.sqrt(x * x + z * z) < 12) continue;

    const crystal = this.createCrystal();
    crystal.position.set(x, 0.8, z);
    crystal.rotation.y = Math.random() * Math.PI * 2;
    crystal.userData.isRuntimeOnly = true;
    crystal.userData.health = 7;
    crystal.userData.alive = true;
    crystal.userData.type = 'crystal';
    crystal.userData.collisionRadius = 1;
    crystal.userData.dropType = 'coin';
    crystal.userData.physics = {
      type: 'rigidBody',
      enabled: true,
      bodyType: 'static',
      shape: 'sphere',
      shapeDimensions: { radius: 0.8 },
      material: 'ice',
    };

    parent.add(crystal);
    this.crystals.push(crystal);
    spawned++;
  }
};

this.createCrystal = function() {
  const material = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(this.colors.crystal),
    roughness: 0.04,
    metalness: 0.52,
    transparent: true,
    opacity: 0.9,
    emissive: new THREE.Color(this.colors.crystal),
    emissiveIntensity: 0.55
  });

  const crystal = new THREE.Mesh(this.sharedCrystalGeo, material);
  crystal.name = 'Environment.Crystal';
  crystal.castShadow = true;
  crystal.receiveShadow = true;

  const scale = 0.8 + Math.random() * 0.6;
  crystal.scale.setScalar(scale);

  return crystal;
};

this.spawnAmbientProps = function(count) {
  const parent = this.gameObject._internal.three;
  let spawned = 0;
  let attempts = 0;
  const maxAttempts = count * 3;

  while (spawned < count && attempts < maxAttempts) {
    attempts++;
    const x = (Math.random() - 0.5) * 92;
    const z = (Math.random() - 0.5) * 92;
    if (Math.sqrt(x * x + z * z) < 8) continue;

    const isFlower = Math.random() < 0.25;
    const mesh = new THREE.Mesh(
      isFlower ? this.sharedFlowerGeo : this.sharedGrassGeo,
      new THREE.MeshStandardNodeMaterial({
        color: new THREE.Color(isFlower ? pickColor(this.colors.flower) : pickColor(this.colors.grass)),
        roughness: isFlower ? 0.46 : 0.72,
        metalness: 0.0,
        emissive: new THREE.Color(isFlower ? pickColor(this.colors.flower) : 0x000000),
        emissiveIntensity: isFlower ? 0.2 : 0.03
      })
    );
    mesh.name = isFlower ? 'Environment.Flower' : 'Environment.Grass';
    mesh.position.set(x, isFlower ? 0.25 : 0.45, z);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    const s = isFlower ? (0.9 + Math.random() * 0.8) : (0.75 + Math.random() * 1.0);
    mesh.scale.setScalar(s);
    mesh.userData.isRuntimeOnly = true;
    mesh.userData.alive = false; // decorative only, not harvestable
    parent.add(mesh);
    this.decorations.push(mesh);
    spawned++;
  }
};

this.spawnDrop = function(position, dropType) {
  const parent = this.gameObject._internal.three;

  const drop = new THREE.Group();
  drop.name = 'Environment.Drop.' + dropType;

  if (dropType === 'coin') {
    const coinMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0xe5b93d),
      roughness: 0.18,
      metalness: 0.92,
      emissive: new THREE.Color(0x9f6f14),
      emissiveIntensity: 0.18
    });
    const coinGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.08, 24);
    const coin = new THREE.Mesh(coinGeo, coinMat);
    coin.rotation.x = Math.PI * 0.5;
    drop.add(coin);

    const rimMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0xf8d981),
      roughness: 0.12,
      metalness: 0.95,
      emissive: new THREE.Color(0x9f7720),
      emissiveIntensity: 0.1
    });
    const rimGeo = new THREE.TorusGeometry(0.22, 0.026, 12, 28);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI * 0.5;
    drop.add(rim);

    const stampMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0x99731d),
      roughness: 0.35,
      metalness: 0.7
    });
    const stampGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.085, 16);
    const stamp = new THREE.Mesh(stampGeo, stampMat);
    stamp.rotation.x = Math.PI * 0.5;
    stamp.position.y = 0.005;
    drop.add(stamp);
  } else if (dropType === 'iron') {
    const ironMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0x7b8896),
      roughness: 0.56,
      metalness: 0.64,
      emissive: new THREE.Color(0x1d2733),
      emissiveIntensity: 0.08
    });
    const chunkA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), ironMat);
    chunkA.position.set(-0.09, 0.02, 0.03);
    chunkA.rotation.set(Math.random(), Math.random(), Math.random());
    const chunkB = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), ironMat.clone());
    chunkB.position.set(0.12, -0.02, -0.04);
    chunkB.rotation.set(Math.random(), Math.random(), Math.random());
    const chunkC = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), ironMat.clone());
    chunkC.position.set(0.02, 0.1, 0.07);
    chunkC.rotation.set(Math.random(), Math.random(), Math.random());
    const glintMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0xa8b5c3),
      roughness: 0.3,
      metalness: 0.85,
      emissive: new THREE.Color(0x2b3c4f),
      emissiveIntensity: 0.1
    });
    const glint = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.1), glintMat);
    glint.position.set(0.01, 0.15, -0.01);
    glint.rotation.set(0.3, 0.6, 0.2);
    drop.add(chunkA);
    drop.add(chunkB);
    drop.add(chunkC);
    drop.add(glint);
  } else {
    const woodMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0x6f4325),
      roughness: 0.88,
      metalness: 0.06,
      emissive: new THREE.Color(0x24150b),
      emissiveIntensity: 0.08
    });
    const logGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.48, 8);
    const logA = new THREE.Mesh(logGeo, woodMat);
    logA.rotation.z = Math.PI * 0.5;
    logA.position.set(0, 0.01, -0.07);
    const logB = new THREE.Mesh(logGeo, woodMat.clone());
    logB.rotation.z = Math.PI * 0.5;
    logB.position.set(0, -0.03, 0.07);
    const bandMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0x3f2a1c),
      roughness: 0.65,
      metalness: 0.14
    });
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.32), bandMat);
    const endCapMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0x8a5e3a),
      roughness: 0.7,
      metalness: 0.04
    });
    const capGeo = new THREE.CylinderGeometry(0.081, 0.081, 0.01, 10);
    const capA = new THREE.Mesh(capGeo, endCapMat);
    capA.rotation.z = Math.PI * 0.5;
    capA.position.set(0.24, 0.01, -0.07);
    const capB = new THREE.Mesh(capGeo, endCapMat.clone());
    capB.rotation.z = Math.PI * 0.5;
    capB.position.set(-0.24, 0.01, -0.07);
    drop.add(logA);
    drop.add(logB);
    drop.add(band);
    drop.add(capA);
    drop.add(capB);
  }

  drop.position.copy(position);
  drop.position.y = 0.5;
  drop.userData.isRuntimeOnly = true;
  drop.userData.dropType = dropType;
  drop.userData.spawnTime = Date.now();
  drop.userData.bobPhase = Math.random() * Math.PI * 2;
  drop.scale.setScalar(1.05 + Math.random() * 0.2);
  drop.traverse(function(child) {
    if (child.isMesh) child.castShadow = true;
  });

  parent.add(drop);
  this.drops.push(drop);
};

this.destroyDecoration = function(decoration) {
  if (!decoration.userData.alive) return;
  decoration.userData.alive = false;

  const dropType = decoration.userData.dropType || 'coin';
  const dropCount = 5 + Math.floor(Math.random() * 6);
  for (let i = 0; i < dropCount; i++) {
    const offset = new THREE.Vector3(
      (Math.random() - 0.5) * 1.6,
      0,
      (Math.random() - 0.5) * 1.6
    );
    const dropPos = decoration.position.clone().add(offset);
    this.spawnDrop(dropPos, dropType);
  }

  const parent = this.gameObject._internal.three;
  parent.remove(decoration);
  decoration.traverse(function(child) {
    if (child.isMesh && child.material) {
      child.material.dispose();
    }
  });
};

this.getDecorations = function() {
  const alive = this.decorations.filter(function(d) { return d.userData.alive; });
  const aliveCrystals = this.crystals.filter(function(c) { return c.userData.alive; });
  return alive.concat(aliveCrystals);
};

this.handleHarvestRequest = function() {
  const req = this.erth.store.get('sv_harvestResource');
  if (!req) return;
  this.erth.store.set('sv_harvestResource', null);

  // allow off-center hits by combining the requested
  // range with each resource node's collision radius.
  const baseRange = Math.max(0.9, Number(req.range) || 0.9);
  const damage = req.damage || 1;
  const originX = req.x || 0;
  const originZ = req.z || 0;
  const targets = this.getDecorations();

  let nearest = null;
  let nearestDistSq = Infinity;

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (!target || !target.userData || !target.userData.alive) continue;
    const wx = target.position.x;
    const wz = target.position.z;
    const dx = wx - originX;
    const dz = wz - originZ;
    const distSq = dx * dx + dz * dz;
    const targetRadius = Math.max(0.8, Number(target.userData.collisionRadius) || 1);
    const effectiveRange = Math.min(2.6, baseRange + targetRadius * 1.15);
    const effectiveRangeSq = effectiveRange * effectiveRange;
    if (distSq <= effectiveRangeSq && distSq < nearestDistSq) {
      nearest = target;
      nearestDistSq = distSq;
    }
  }

  if (!nearest) return;

  nearest.userData.health = (nearest.userData.health || 1) - damage;
  if (nearest.userData.health <= 0) {
    this.destroyDecoration(nearest);
  }
};

this.onEditorAdded = function() {};

this.onEditorDispose = function() {};

this.update = function(dt) {
  const _dtCapped = Math.min(dt, 0.1);
  this.handleHarvestRequest();
  
  const decorations = this.getDecorations().map(dec => ({
    x: dec.position.x,
    z: dec.position.z,
    type: dec.userData.type,
    collisionRadius: dec.userData.collisionRadius || 1,
    alive: dec.userData.alive
  }));
  this.erth.store.set('sv_decorations', decorations);
  
  const newBiome = this.erth.store.get('sv_biome');
  if (newBiome && newBiome !== this.currentBiome) {
    this.currentBiome = newBiome;
    this.colors = BIOME_COLORS[newBiome] || BIOME_COLORS[1];
    this.clearAll();
    this.spawnAll();
  }

  const now = Date.now();

  // Animate crystals (slow rotation)
  for (let i = 0; i < this.crystals.length; i++) {
    const crystal = this.crystals[i];
    if (crystal.userData.alive) {
      crystal.rotation.y += dt * 0.5;
    }
  }

  // Animate and check collection for drops
  const playerPos = this.erth.store.get('sv_playerPos');
  for (let i = this.drops.length - 1; i >= 0; i--) {
    const drop = this.drops[i];

    // Bob animation
    drop.position.y = 0.5 + Math.sin(now * 0.003 + drop.userData.bobPhase) * 0.2;
    drop.rotation.y += dt * 2;

    // Check collection in world space so pickups still work if environment root is transformed
    if (playerPos) {
      const dropWorldPos = drop.getWorldPosition(_scratchWorldPos);
      const dx = dropWorldPos.x - playerPos.x;
      const dz = dropWorldPos.z - playerPos.z;
      const distSq = dx * dx + dz * dz;

      if (distSq < COLLECTION_RADIUS_SQ) {
        const dropType = drop.userData.dropType;
        const currentCount = this.erth.store.get('sv_' + dropType) || 0;
        this.erth.store.set('sv_' + dropType, currentCount + 1);
        const pickupEmojiByType = {
          coin: '🌕',
          iron: '🪨',
          wood: '🪵'
        };
        const pickupColorByType = {
          coin: 0xffd700,
          iron: 0xd4d7de,
          wood: 0xc98a52
        };
        const pickupFxQueue = this.erth.store.get('sv_miningFxQueue') || [];
        pickupFxQueue.push({
          x: dropWorldPos.x,
          z: dropWorldPos.z,
          text: '+1 ' + (pickupEmojiByType[dropType] || '🪙'),
          color: pickupColorByType[dropType] || 0xffd700,
          timestamp: Date.now() + Math.random()
        });
        this.erth.store.set('sv_miningFxQueue', pickupFxQueue);

        this.gameObject._internal.three.remove(drop);
        disposeObjectMaterials(drop);
        this.drops.splice(i, 1);
      }
    }

    // Despawn after 30 seconds
    if (now - drop.userData.spawnTime > 30000) {
      this.gameObject._internal.three.remove(drop);
      disposeObjectMaterials(drop);
      this.drops.splice(i, 1);
    }
  }
};

this.dispose = function() {
  this.clearAll();

  if (this.sharedTrunkGeo) this.sharedTrunkGeo.dispose();
  if (this.sharedFoliageGeo) this.sharedFoliageGeo.dispose();
  if (this.sharedRockGeo) this.sharedRockGeo.dispose();
  if (this.sharedCrystalGeo) this.sharedCrystalGeo.dispose();
  if (this.sharedDropGeo) this.sharedDropGeo.dispose();
  if (this.sharedGrassGeo) this.sharedGrassGeo.dispose();
  if (this.sharedFlowerGeo) this.sharedFlowerGeo.dispose();
};
