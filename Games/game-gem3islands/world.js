let game;
let target;
const CONFIG = {
  colors: {
    grass: 0x6bbf43,
    dirt: 0x7d5a42,
    stone: 0x888c8d,
    water: 0x4fc3f7,
    trunk: 0x6d4c35,
    leaves: [0x45a33e, 0x6dc966, 0x88d480],
    pine: 0x2d5e30,
    castleWall: 0xf0f2f5,
    castleRoof: 0xff6b4a,
    cloud: 0xffffff,
    flower: [0xffd700, 0xff4040, 0xffffff]
  }
};

let worldRoot = null;
let waterMesh = null;
let waterfallItems = [];
let clouds = [];
let sharedBoxGeometry = null;
let sharedCloudGeometry = null;
let sharedCloudMaterial = null;
let createdMaterials = [];
let createdGeometries = [];
let elapsed = 0;
let dummy = new THREE.Object3D();

function trackMaterial(material) {
  if (material && createdMaterials.indexOf(material) === -1) {
    createdMaterials.push(material);
  }
  return material;
}

function trackGeometry(geometry) {
  if (geometry && createdGeometries.indexOf(geometry) === -1) {
    createdGeometries.push(geometry);
  }
  return geometry;
}

function markRuntimeOnly(obj) {
  if (!obj) return obj;
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  if (obj.traverse) {
    obj.traverse(function(child) {
      child.userData = child.userData || {};
      child.userData.isRuntimeOnly = true;
    });
  }
  return obj;
}

function createRng(seedValue) {
  let seed = Math.floor(seedValue) >>> 0;
  if (seed === 0) seed = 1;
  return function() {
    seed += 0x6D2B79F5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function noise(x, z) {
  return Math.sin(x * 0.5 + z * 0.3) * Math.cos(x * 0.3 - z * 0.5);
}

function addVoxel(state, x, y, z, color) {
  let ix = Math.round(x);
  let iy = Math.round(y);
  let iz = Math.round(z);
  if (!state.instances[color]) state.instances[color] = [];
  state.instances[color].push(new THREE.Vector3(ix, iy, iz));
}

function buildTree(state, rng, tx, ty, tz, type) {
  let height = 3 + Math.floor(rng() * 3);
  let y = 0;
  for (y = 0; y < height; y++) {
    addVoxel(state, tx, ty + y, tz, CONFIG.colors.trunk);
  }

  if (type === "pine") {
    for (y = 0; y < 5; y++) {
      let r = 2 - Math.floor(y / 2);
      let lx = 0;
      let lz = 0;
      for (lx = -r; lx <= r; lx++) {
        for (lz = -r; lz <= r; lz++) {
          if (Math.abs(lx) + Math.abs(lz) <= r + 0.5) {
            addVoxel(state, tx + lx, ty + height + y - 1, tz + lz, CONFIG.colors.pine);
          }
        }
      }
    }
    addVoxel(state, tx, ty + height + 4, tz, CONFIG.colors.pine);
  } else {
    let leavesColor = CONFIG.colors.leaves[Math.floor(rng() * CONFIG.colors.leaves.length)];
    let lx = 0;
    let ly = 0;
    let lz = 0;
    for (lx = -2; lx <= 2; lx++) {
      for (ly = 0; ly <= 2; ly++) {
        for (lz = -2; lz <= 2; lz++) {
          if (Math.abs(lx) + Math.abs(ly) + Math.abs(lz) <= 3) {
            addVoxel(state, tx + lx, ty + height + ly - 1, tz + lz, leavesColor);
          }
        }
      }
    }
  }
}

function buildCastle(state, bx, by, bz) {
  let width = 7;
  let height = 10;
  let depth = 7;
  let halfWidth = Math.floor(width / 2);
  let halfDepth = Math.floor(depth / 2);
  let x = 0;
  let y = 0;
  let z = 0;

  for (x = -halfWidth; x <= halfWidth; x++) {
    for (z = -halfDepth; z <= halfDepth; z++) {
      for (y = 0; y < height; y++) {
        let isCorner = Math.abs(x) === halfWidth && Math.abs(z) === halfDepth;
        let isEdge = Math.abs(x) === halfWidth || Math.abs(z) === halfDepth;
        if (isEdge || isCorner) {
          addVoxel(state, bx + x, by + y, bz + z, CONFIG.colors.castleWall);
          if (y === height - 1 && (x + z) % 2 === 0) {
            addVoxel(state, bx + x, by + y + 1, bz + z, CONFIG.colors.castleWall);
          }
        } else if (y === 0 || y === 5) {
          addVoxel(state, bx + x, by + y, bz + z, CONFIG.colors.stone);
        }
      }
    }
  }

  let towerOffsets = [[-4, -4], [4, -4], [4, 4], [-4, 4]];
  let i = 0;
  for (i = 0; i < towerOffsets.length; i++) {
    let towerX = towerOffsets[i][0];
    let towerZ = towerOffsets[i][1];
    let towerHeight = 14;
    for (y = 0; y < towerHeight; y++) {
      addVoxel(state, bx + towerX, by + y, bz + towerZ, CONFIG.colors.castleWall);
      addVoxel(state, bx + towerX + 1, by + y, bz + towerZ, CONFIG.colors.castleWall);
      addVoxel(state, bx + towerX, by + y, bz + towerZ + 1, CONFIG.colors.castleWall);
      addVoxel(state, bx + towerX + 1, by + y, bz + towerZ + 1, CONFIG.colors.castleWall);
    }

    let roofRadius = 2;
    let roofY = 0;
    for (roofY = 0; roofY < 5; roofY++) {
      let roofX = 0;
      let roofZ = 0;
      for (roofX = -roofRadius; roofX <= roofRadius + 1; roofX++) {
        for (roofZ = -roofRadius; roofZ <= roofRadius + 1; roofZ++) {
          if (Math.abs(roofX) + Math.abs(roofZ) <= roofRadius + 1) {
            addVoxel(
              state,
              bx + towerX + 0.5 + roofX / 2,
              by + towerHeight + roofY,
              bz + towerZ + 0.5 + roofZ / 2,
              CONFIG.colors.castleRoof
            );
          }
        }
      }
      roofRadius -= 0.5;
    }
  }
}

function generateIsland(state, rng, cx, cy, cz, radius, hasCastle) {
  let hasRiver = radius > 12;
  let x = 0;
  let z = 0;

  for (x = -radius; x <= radius; x++) {
    for (z = -radius; z <= radius; z++) {
      let dist = Math.sqrt(x * x + z * z);
      if (dist >= radius) continue;

      let height = Math.floor(noise((cx + x) * 0.15, (cz + z) * 0.15) * 3);
      if (hasCastle && dist < 8) height = 0;

      let wx = Math.round(cx + x);
      let wy = Math.round(cy + height);
      let wz = Math.round(cz + z);

      let isRiver = false;
      if (hasRiver) {
        let riverZ = Math.sin((cx + x) * 0.2) * (radius * 0.3);
        if (Math.abs(z - riverZ) < 2.5) {
          isRiver = true;
        }
      }

      if (isRiver) {
        addVoxel(state, wx, wy - 1, wz, 0x335588);
        state.waterCoords.push({ x: wx, y: wy - 0.2, z: wz });
      } else {
        addVoxel(state, wx, wy, wz, CONFIG.colors.grass);
        addVoxel(state, wx, wy - 1, wz, CONFIG.colors.dirt);

        if (rng() > 0.92 && dist < radius - 2) {
          if (!hasCastle || dist > 9) {
            if (rng() > 0.7) {
              buildTree(state, rng, wx, wy + 1, wz, rng() > 0.5 ? "pine" : "oak");
            } else {
              addVoxel(
                state,
                wx,
                wy + 1,
                wz,
                CONFIG.colors.flower[Math.floor(rng() * CONFIG.colors.flower.length)]
              );
            }
          }
        }
      }

      let depthNoise = noise((cx + x) * 0.3, (cz + z) * 0.3);
      let depth = (radius - dist) * (1.5 + depthNoise);
      if (depth < 1) depth = 1;

      let d = 0;
      for (d = 1; d < depth; d++) {
        if (rng() > 0.15) {
          addVoxel(state, wx, wy - 1 - d, wz, CONFIG.colors.stone);
        }
      }
    }
  }

  if (hasCastle) {
    buildCastle(state, cx, cy, cz);
  }

  if (hasRiver) {
    let fallX = Math.floor(cx + radius);
    let fallZBase = Math.sin((cx + fallX) * 0.2) * (radius * 0.3) + cz;
    let y = 0;
    let w = 0;
    for (y = 0; y > -radius * 2; y--) {
      for (w = -1; w <= 1; w++) {
        state.waterfallCoords.push({
          x: fallX + rng(),
          y: cy + y,
          z: fallZBase + w,
          speed: 5 + rng() * 5
        });
      }
    }
  }
}

function createSurfaceMaterial(colorHex) {
  let material = new THREE.MeshStandardNodeMaterial({ color: colorHex });
  material.roughness = 0.8;
  material.metalness = 0.1;
  return trackMaterial(material);
}

function createWaterMaterial() {
  let material = new THREE.MeshStandardNodeMaterial({ color: CONFIG.colors.water });
  material.transparent = true;
  material.opacity = 0.75;
  material.roughness = 0.0;
  material.metalness = 0.3;
  material.emissive = new THREE.Color(0x113355);
  material.emissiveIntensity = 0.2;
  return trackMaterial(material);
}

function buildWorldData() {
  let seed = thisSeed();
  let rng = createRng(seed);
  let state = {
    instances: {},
    waterCoords: [],
    waterfallCoords: []
  };

  generateIsland(state, rng, 0, 0, 0, 22, true);

  let surroundingCount = Math.max(0, Math.floor(thisSurroundingCount()));
  let i = 0;
  for (i = 0; i < surroundingCount; i++) {
    let angle = (i / Math.max(1, surroundingCount)) * Math.PI * 2;
    let dist = 40 + rng() * 30;
    let ix = Math.cos(angle) * dist;
    let iz = Math.sin(angle) * dist;
    let iy = (rng() - 0.5) * 20;
    let size = 8 + rng() * 8;
    generateIsland(state, rng, ix, iy, iz, size, false);
  }

  let distantCount = Math.max(0, Math.floor(thisDistantCount()));
  for (i = 0; i < distantCount; i++) {
    let dx = (rng() - 0.5) * 200;
    let dz = (rng() - 0.5) * 200;
    let dy = (rng() - 0.5) * 40;
    if (Math.sqrt(dx * dx + dz * dz) > 60) {
      generateIsland(state, rng, dx, dy, dz, 4 + rng() * 4, false);
    }
  }

  return {
    rng: rng,
    data: state
  };
}

const thisSeed = () => {
  let value = this.getAttribute("seed");
  return value === undefined || value === null ? 1337 : value;
};

const thisSurroundingCount = () => {
  let value = this.getAttribute("surroundingIslandCount");
  return value === undefined || value === null ? 12 : value;
};

const thisDistantCount = () => {
  let value = this.getAttribute("distantIslandCount");
  return value === undefined || value === null ? 20 : value;
};

const thisCloudCount = () => {
  let value = this.getAttribute("cloudCount");
  return value === undefined || value === null ? 40 : value;
};

const buildVisuals = () => {
  if (worldRoot) return;

  elapsed = 0;
  clouds = [];
  waterfallItems = [];
  waterMesh = null;
  createdMaterials = [];
  createdGeometries = [];

  let generated = buildWorldData();
  let rng = generated.rng;
  let state = generated.data;

  worldRoot = markRuntimeOnly(new THREE.Group());
  worldRoot.name = "G3I_RuntimeWorld";

  sharedBoxGeometry = trackGeometry(new THREE.BoxGeometry(1, 1, 1));
  let instanceKeys = Object.keys(state.instances);
  let i = 0;
  for (i = 0; i < instanceKeys.length; i++) {
    let key = instanceKeys[i];
    let color = Number(key);
    let positions = state.instances[key];
    let material = createSurfaceMaterial(color);
    let mesh = new THREE.InstancedMesh(sharedBoxGeometry, material, positions.length);
    let j = 0;
    for (j = 0; j < positions.length; j++) {
      dummy.position.copy(positions[j]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(j, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    markRuntimeOnly(mesh);
    worldRoot.add(mesh);
  }

  let totalWater = state.waterCoords.length + state.waterfallCoords.length;
  if (totalWater > 0) {
    let waterMaterial = createWaterMaterial();
    waterMesh = new THREE.InstancedMesh(sharedBoxGeometry, waterMaterial, totalWater);
    waterMesh.castShadow = false;
    waterMesh.receiveShadow = true;
    markRuntimeOnly(waterMesh);

    let waterIndex = 0;
    for (i = 0; i < state.waterCoords.length; i++) {
      let pos = state.waterCoords[i];
      dummy.position.set(pos.x, pos.y, pos.z);
      dummy.scale.set(1, 0.8, 1);
      dummy.updateMatrix();
      waterMesh.setMatrixAt(waterIndex, dummy.matrix);
      waterIndex += 1;
    }

    for (i = 0; i < state.waterfallCoords.length; i++) {
      let fall = state.waterfallCoords[i];
      dummy.position.set(fall.x, fall.y, fall.z);
      dummy.scale.set(0.7, 0.9, 0.7);
      dummy.updateMatrix();
      waterMesh.setMatrixAt(waterIndex, dummy.matrix);
      waterfallItems.push({
        index: waterIndex,
        baseX: fall.x,
        baseY: fall.y,
        baseZ: fall.z,
        speed: fall.speed
      });
      waterIndex += 1;
    }

    waterMesh.instanceMatrix.needsUpdate = true;
    worldRoot.add(waterMesh);
  }

  sharedCloudGeometry = trackGeometry(new THREE.BoxGeometry(1, 1, 1));
  sharedCloudMaterial = trackMaterial(new THREE.MeshStandardNodeMaterial({ color: CONFIG.colors.cloud }));
  sharedCloudMaterial.transparent = true;
  sharedCloudMaterial.opacity = 0.9;
  sharedCloudMaterial.roughness = 1.0;
  sharedCloudMaterial.metalness = 0.0;

  let cloudCount = Math.max(0, Math.floor(thisCloudCount()));
  for (i = 0; i < cloudCount; i++) {
    let group = new THREE.Group();
    let size = 5 + rng() * 8;
    let count = Math.floor(size);
    let c = 0;
    for (c = 0; c < count; c++) {
      let mesh = new THREE.Mesh(sharedCloudGeometry, sharedCloudMaterial);
      mesh.position.set(
        (rng() - 0.5) * 6,
        (rng() - 0.5) * 3,
        (rng() - 0.5) * 6
      );
      let cloudScale = 1 + rng();
      mesh.scale.setScalar(cloudScale);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      markRuntimeOnly(mesh);
      group.add(mesh);
    }
    markRuntimeOnly(group);
    group.position.set(
      (rng() - 0.5) * 200,
      30 + rng() * 30,
      (rng() - 0.5) * 200
    );
    worldRoot.add(group);
    clouds.push({
      group: group,
      speed: 0.05 + rng() * 0.1,
      limit: 150
    });
  }

  this.gameObject._internal.three.add(worldRoot);
}

function animateWorld(deltaTime) {
  if (!worldRoot) return;
  elapsed += deltaTime;

  let i = 0;
  for (i = 0; i < clouds.length; i++) {
    let cloud = clouds[i];
    cloud.group.position.x += cloud.speed;
    if (cloud.group.position.x > cloud.limit) {
      cloud.group.position.x = -cloud.limit;
    }
  }

  if (waterMesh && waterfallItems.length > 0) {
    for (i = 0; i < waterfallItems.length; i++) {
      let item = waterfallItems[i];
      let drop = (elapsed * item.speed) % 20;
      dummy.position.set(item.baseX, item.baseY - drop, item.baseZ);
      dummy.scale.set(0.7, 0.9, 0.7);
      dummy.updateMatrix();
      waterMesh.setMatrixAt(item.index, dummy.matrix);
    }
    waterMesh.instanceMatrix.needsUpdate = true;
  }
}

function cleanupVisuals() {
  if (worldRoot && worldRoot.parent) {
    worldRoot.parent.remove(worldRoot);
  }

  let i = 0;
  for (i = 0; i < createdMaterials.length; i++) {
    if (createdMaterials[i] && createdMaterials[i].dispose) {
      createdMaterials[i].dispose();
    }
  }
  for (i = 0; i < createdGeometries.length; i++) {
    if (createdGeometries[i] && createdGeometries[i].dispose) {
      createdGeometries[i].dispose();
    }
  }

  worldRoot = null;
  waterMesh = null;
  waterfallItems = [];
  clouds = [];
  sharedBoxGeometry = null;
  sharedCloudGeometry = null;
  sharedCloudMaterial = null;
  createdMaterials = [];
  createdGeometries = [];
  elapsed = 0;
}

this.onEditorAdded = function() {
  target = this.gameObject._internal.three;
  buildVisuals();
};

this.onEditorUpdate = function() {
  animateWorld(0.016);
};

this.onEditorAttributesUpdated = function() {
  cleanupVisuals();
  buildVisuals();
};

this.onEditorRemoved = function() {
  cleanupVisuals();
};

this.onEditorDispose = function() {
  cleanupVisuals();
};

this.init = function(_game) {
    game = _game;
    target = this.gameObject._internal.three;
  buildVisuals();
};

this.update = function(deltaTime) {
  animateWorld(deltaTime);
};

this.onStop = function() {
  cleanupVisuals();
};

this.dispose = function() {
  cleanupVisuals();
};
