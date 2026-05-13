// TR Terrain Builder — TriggerRally conversion
// Builds heightmap terrain with LOD rings, bicubic sampling, TSL material, and instanced scenery.

// ---------------------------------------------------------------
// Pre-allocated math objects (hot-path allocation rule)
// ---------------------------------------------------------------
let game;
let erth;
const _tmpVec3A = new THREE.Vector3();
const _tmpVec3B = new THREE.Vector3();
const _tmpVec3C = new THREE.Vector3();
const _tmpVec3D = new THREE.Vector3();
const _tmpMatrix = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpColor = new THREE.Color();

// ---------------------------------------------------------------
// Catmull-Rom interpolation (ported exactly from source)
// ---------------------------------------------------------------
function catmullRom(p0, p1, p2, p3, t) {
  let tt = t * t;
  let ttt = tt * t;
  return 0.5 * ((2 * p1) +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * tt +
    (-p0 + 3 * p1 - 3 * p2 + p3) * ttt);
}

function catmullRomDeriv(p0, p1, p2, p3, t) {
  let tt = t * t;
  return 0.5 * ((-p0 + p2) +
    (4 * p0 - 10 * p1 + 8 * p2 - 2 * p3) * t +
    (-3 * p0 + 9 * p1 - 9 * p2 + 3 * p3) * tt);
}

// ---------------------------------------------------------------
// LFIB4 PRNG (ported from TriggerRally source)
// ---------------------------------------------------------------
function LFIB4(seed) {
  let t = [];
  let c = seed || 12345;
  for (let i = 0; i < 256; i++) {
    c = (c * 1103515245 + 12345) & 0x7fffffff;
    t.push(c);
  }
  let idx = 0;
  return function () {
    idx = (idx + 1) & 255;
    let a = t[idx];
    let b = t[(idx + 58) & 255];
    let cc = t[(idx + 119) & 255];
    let d = t[(idx + 178) & 255];
    let val = (a + b + cc + d) & 0x7fffffff;
    t[idx] = val;
    return val / 0x7fffffff;
  };
}

// ---------------------------------------------------------------
// Module-scope state
// ---------------------------------------------------------------
let heightData = null;
let hmWidth = 0;
let hmHeight = 0;
let lodMeshes = [];
let treeMeshes = [];
let terrainMaterial = null;
let dirtTexture = null;
let rockTexture = null;
let detailTexture = null;
let treeGeomTrunk = null;
let treeGeomCanopy = null;
let treeMaterialTrunk = null;
let treeMaterialCanopy = null;
let treeInstancedTrunk = null;
let treeInstancedCanopy = null;
let lastBuildPos = new THREE.Vector3(Infinity, Infinity, Infinity);
let terrainReady = false;
let terrainGroup = null;
let sceneryGroup = null;
let editorPreview = null;

// ---------------------------------------------------------------
// Heightmap access
// ---------------------------------------------------------------
function getPixelHeight(px, py) {
  if (!heightData) return 0;
  let ix = Math.floor(px);
  let iy = Math.floor(py);
  if (ix < 0) ix = 0;
  if (iy < 0) iy = 0;
  if (ix >= hmWidth) ix = hmWidth - 1;
  if (iy >= hmHeight) iy = hmHeight - 1;
  let idx = (iy * hmWidth + ix) * 4;
  let r = heightData[idx];
  let g = heightData[idx + 1];
  return (r + g * 256);
}

function sampleBicubicHeight(px, py) {
  let ix = Math.floor(px);
  let iy = Math.floor(py);
  let fx = px - ix;
  let fy = py - iy;

  let rows = [];
  for (let j = -1; j <= 2; j++) {
    let c0 = getPixelHeight(ix - 1, iy + j);
    let c1 = getPixelHeight(ix, iy + j);
    let c2 = getPixelHeight(ix + 1, iy + j);
    let c3 = getPixelHeight(ix + 2, iy + j);
    rows.push(catmullRom(c0, c1, c2, c3, fx));
  }
  return catmullRom(rows[0], rows[1], rows[2], rows[3], fy);
}

function sampleBicubicDerivX(px, py) {
  let ix = Math.floor(px);
  let iy = Math.floor(py);
  let fx = px - ix;
  let fy = py - iy;

  let rows = [];
  for (let j = -1; j <= 2; j++) {
    let c0 = getPixelHeight(ix - 1, iy + j);
    let c1 = getPixelHeight(ix, iy + j);
    let c2 = getPixelHeight(ix + 1, iy + j);
    let c3 = getPixelHeight(ix + 2, iy + j);
    rows.push(catmullRomDeriv(c0, c1, c2, c3, fx));
  }
  return catmullRom(rows[0], rows[1], rows[2], rows[3], fy);
}

function sampleBicubicDerivY(px, py) {
  let ix = Math.floor(px);
  let iy = Math.floor(py);
  let fx = px - ix;
  let fy = py - iy;

  let cols = [];
  for (let i = -1; i <= 2; i++) {
    let c0 = getPixelHeight(ix + i, iy - 1);
    let c1 = getPixelHeight(ix + i, iy);
    let c2 = getPixelHeight(ix + i, iy + 1);
    let c3 = getPixelHeight(ix + i, iy + 2);
    cols.push(catmullRomDeriv(c0, c1, c2, c3, fy));
  }
  return catmullRom(cols[0], cols[1], cols[2], cols[3], fx);
}

// ---------------------------------------------------------------
// Public API: getHeightAt(worldX, worldZ) → { height, normal }
// Source Z-up: (x, y, z) → StemStudio Y-up: (x, z, y)
// heightScale array: [pixelScaleX, pixelScaleZ, heightScale]
// So worldX = px * pixelScaleX, worldZ = py * pixelScaleZ
// ---------------------------------------------------------------
function getHeightAt(worldX, worldZ, attrs) {
  if (!heightData) return { height: 0, normal: _tmpVec3A.set(0, 1, 0) };

  let pScaleX = attrs.pixelScaleX;
  let pScaleZ = attrs.pixelScaleZ;
  let hScale = attrs.heightScale;

  // World → pixel coords
  let px = worldX / pScaleX;
  let py = worldZ / pScaleZ;

  let rawH = sampleBicubicHeight(px, py);
  let height = rawH * hScale;

  // Compute normal from partial derivatives
  let dHdx = sampleBicubicDerivX(px, py) * hScale / pScaleX;
  let dHdz = sampleBicubicDerivY(px, py) * hScale / pScaleZ;

  // tangentX = (1, dHdx, 0), tangentZ = (0, dHdz, 1)
  // normal = cross(tangentX, tangentZ) = (dHdx * 0 - 0 * dHdz, 0 * 0 - 1 * 1, ...) — wait, let's be precise
  // tangentX = (pScaleX, dHdx_raw * hScale, 0) normalized → simplified: (1, dHdx, 0)
  // tangentZ = (0, dHdz_raw * hScale, pScaleZ) normalized → simplified: (0, dHdz, 1)
  // normal = cross(tangentX, tangentZ)
  // cross((1, dHdx, 0), (0, dHdz, 1)) = (dHdx*1 - 0*dHdz, 0*0 - 1*1, 1*dHdz - dHdx*0)
  // = (dHdx, -1, dHdz) → but this points down, negate: (-dHdx, 1, -dHdz)
  _tmpVec3B.set(-dHdx, 1, -dHdz).normalize();

  return { height: height, normal: _tmpVec3B };
}

// ---------------------------------------------------------------
// LOD ring geometry builder
// ---------------------------------------------------------------
function buildLODRings(centerX, centerZ, attrs) {
  let layers = attrs.lodLayers;
  let baseSegs = attrs.baseSegments;
  let pScaleX = attrs.pixelScaleX;
  let pScaleZ = attrs.pixelScaleZ;
  let hScale = attrs.heightScale;

  // Clean up previous LOD meshes
  for (let i = 0; i < lodMeshes.length; i++) {
    let m = lodMeshes[i];
    if (m.parent) m.parent.remove(m);
    m.geometry.dispose();
  }
  lodMeshes = [];

  // Each layer is a ring: 4 quadrants (NE, NW, SE, SW)
  // Layer 0 is innermost — highest detail
  // Each subsequent layer doubles the covered area per segment
  for (let layer = 0; layer < layers; layer++) {
    let scale = Math.pow(2, layer);
    let segSize = scale; // each grid cell spans this many pixels
    let halfExtent = baseSegs * segSize; // half-width of this ring in pixels

    // Inner ring extent (previous layer's outer extent, or 0 for layer 0)
    let innerExtent = (layer === 0) ? 0 : (baseSegs * Math.pow(2, layer - 1));

    // Center in pixel coords
    let cpx = centerX / pScaleX;
    let cpz = centerZ / pScaleZ;

    // Build 4 quadrants
    let quadrants = [
      { sx: 1, sz: 1 },   // NE
      { sx: -1, sz: 1 },  // NW
      { sx: 1, sz: -1 },  // SE
      { sx: -1, sz: -1 }  // SW
    ];

    for (let q = 0; q < quadrants.length; q++) {
      let qd = quadrants[q];

      // Determine grid bounds for this quadrant in pixel space
      let startX, endX, startZ, endZ;
      if (qd.sx > 0) {
        startX = (layer === 0) ? 0 : innerExtent;
        endX = halfExtent;
      } else {
        startX = (layer === 0) ? -halfExtent : -halfExtent;
        endX = (layer === 0) ? 0 : -innerExtent;
      }
      if (qd.sz > 0) {
        startZ = (layer === 0) ? 0 : innerExtent;
        endZ = halfExtent;
      } else {
        startZ = (layer === 0) ? -halfExtent : -halfExtent;
        endZ = (layer === 0) ? 0 : -innerExtent;
      }

      // For layer 0, build the full quadrant; for others, build the ring strip
      // Use a PlaneGeometry-style approach: build a grid of vertices
      let cellsX, cellsZ;
      if (layer === 0) {
        cellsX = baseSegs;
        cellsZ = baseSegs;
      } else {
        // Ring segment: full width in both axes, but we skip the inner part
        // Simplified: each quadrant covers from innerExtent to halfExtent
        cellsX = baseSegs;
        cellsZ = baseSegs;
      }

      // Pixel coordinate ranges for this quadrant
      let pxStart, pxEnd, pzStart, pzEnd;
      if (layer === 0) {
        if (qd.sx > 0) { pxStart = 0; pxEnd = halfExtent; }
        else { pxStart = -halfExtent; pxEnd = 0; }
        if (qd.sz > 0) { pzStart = 0; pzEnd = halfExtent; }
        else { pzStart = -halfExtent; pzEnd = 0; }
      } else {
        if (qd.sx > 0) { pxStart = innerExtent; pxEnd = halfExtent; }
        else { pxStart = -halfExtent; pxEnd = -innerExtent; }
        if (qd.sz > 0) { pzStart = innerExtent; pzEnd = halfExtent; }
        else { pzStart = -halfExtent; pzEnd = -innerExtent; }
      }

      let widthPx = pxEnd - pxStart;
      let heightPx = pzEnd - pzStart;

      // Skip degenerate segments
      if (widthPx <= 0 || heightPx <= 0) continue;

      let segsX = cellsX;
      let segsZ = cellsZ;

      let geom = new THREE.PlaneGeometry(
        widthPx * pScaleX,
        heightPx * pScaleZ,
        segsX,
        segsZ
      );

      // Rotate to XZ plane (PlaneGeometry is XY by default)
      geom.rotateX(-Math.PI / 2);

      let posAttr = geom.attributes.position;
      let uvAttr = geom.attributes.uv;
      let vertCount = posAttr.count;

      // Displace vertices by heightmap
      for (let v = 0; v < vertCount; v++) {
        // Local vertex position (after rotation: x, y=0, z)
        let lx = posAttr.getX(v);
        let lz = posAttr.getZ(v);

        // Pixel coords: center offset + local offset
        let pixX = cpx + pxStart + (lx / pScaleX) + (widthPx * 0.5);
        let pixZ = cpz + pzStart + (lz / pScaleZ) + (heightPx * 0.5);

        // Clamp to heightmap bounds
        if (pixX < 0) pixX = 0;
        if (pixZ < 0) pixZ = 0;
        if (pixX >= hmWidth) pixX = hmWidth - 1;
        if (pixZ >= hmHeight) pixZ = hmHeight - 1;

        let rawH = sampleBicubicHeight(pixX, pixZ);
        let worldY = rawH * hScale;

        // Set world position
        let worldX = (cpx + pxStart + (widthPx * 0.5)) * pScaleX + lx;
        let worldZ = (cpz + pzStart + (heightPx * 0.5)) * pScaleZ + lz;

        posAttr.setXYZ(v, worldX, worldY, worldZ);

        // UV: use world XZ for texture tiling
        uvAttr.setXY(v, worldX * 0.02, worldZ * 0.02);
      }

      posAttr.needsUpdate = true;
      uvAttr.needsUpdate = true;
      geom.computeVertexNormals();
      geom.computeBoundingSphere();

      let mesh = new THREE.Mesh(geom, terrainMaterial);
      mesh.userData.isRuntimeOnly = true;
      mesh.frustumCulled = true;
      mesh.receiveShadow = true;

      terrainGroup.add(mesh);
      lodMeshes.push(mesh);
    }
  }
}

// ---------------------------------------------------------------
// TSL terrain material builder
// ---------------------------------------------------------------
function buildTerrainMaterial(attrs) {
  let mat = new THREE.MeshStandardNodeMaterial({
    roughness: 0.85,
    metalness: 0.0,
    side: THREE.FrontSide
  });

  // If textures loaded, build TSL slope blend
  if (dirtTexture && rockTexture) {
    let { texture, mix, smoothstep, normalLocal, uv, vec4, float: floatNode, mul, add } = THREE.TSL;

    let dirtTex = texture(dirtTexture);
    let rockTex = texture(rockTexture);

    // Slope factor from world-space normal Y component
    // normalLocal.y > slopeThreshold → dirt; below → rock
    let slopeVal = normalLocal.y;
    let threshold = floatNode(attrs.slopeThreshold);
    let blendWidth = floatNode(0.15);
    let blendFactor = smoothstep(
      threshold.sub(blendWidth),
      threshold.add(blendWidth),
      slopeVal
    );

    // Blend: dirt on flat areas, rock on steep
    let blended = mix(rockTex, dirtTex, blendFactor);

    // Detail texture overlay if available
    if (detailTexture) {
      let detailUv = uv().mul(floatNode(attrs.detailScale * 20));
      let detailTex = texture(detailTexture, detailUv);
      // Multiply-blend detail: modulate color by detail * 2 for contrast
      blended = blended.mul(detailTex.mul(floatNode(1.8)).add(floatNode(0.2)));
    }

    mat.colorNode = blended;
  }

  return mat;
}

// ---------------------------------------------------------------
// Scenery: instanced trees using LFIB4 PRNG
// ---------------------------------------------------------------
function buildScenery(centerX, centerZ, attrs) {
  // Clean up previous
  cleanupScenery();

  if (attrs.treeCount <= 0) return;

  let pScaleX = attrs.pixelScaleX;
  let pScaleZ = attrs.pixelScaleZ;
  let hScale = attrs.heightScale;
  let density = attrs.treeDensity;
  let streamR = attrs.treeStreamRadius;
  let maxTrees = attrs.treeCount;

  // Simple cone for canopy, cylinder for trunk
  if (!treeGeomCanopy) {
    treeGeomCanopy = new THREE.ConeGeometry(3, 12, 6);
    treeGeomCanopy.translate(0, 10, 0);
  }
  if (!treeGeomTrunk) {
    treeGeomTrunk = new THREE.CylinderGeometry(0.4, 0.6, 4, 5);
    treeGeomTrunk.translate(0, 2, 0);
  }
  if (!treeMaterialCanopy) {
    treeMaterialCanopy = new THREE.MeshStandardNodeMaterial({
      color: 0x2d5a27,
      roughness: 0.9,
      metalness: 0.0
    });
  }
  if (!treeMaterialTrunk) {
    treeMaterialTrunk = new THREE.MeshStandardNodeMaterial({
      color: 0x5a3a1a,
      roughness: 0.95,
      metalness: 0.0
    });
  }

  // Collect positions using LFIB4 PRNG for deterministic placement
  let rng = LFIB4(42);
  let positions = [];
  let tileSize = 40;

  // Tile coverage in world units
  let tilesX = Math.ceil((streamR * 2) / (tileSize * pScaleX));
  let tilesZ = Math.ceil((streamR * 2) / (tileSize * pScaleZ));
  let startTileX = Math.floor((centerX - streamR) / (tileSize * pScaleX));
  let startTileZ = Math.floor((centerZ - streamR) / (tileSize * pScaleZ));

  for (let tx = 0; tx < tilesX && positions.length < maxTrees; tx++) {
    for (let tz = 0; tz < tilesZ && positions.length < maxTrees; tz++) {
      let tilePx = (startTileX + tx) * tileSize;
      let tilePz = (startTileZ + tz) * tileSize;

      // Deterministic seed per tile
      let tileSeed = ((tilePx * 73856093) ^ (tilePz * 19349663)) & 0x7fffffff;
      let tileRng = LFIB4(tileSeed);

      let treesInTile = Math.floor(density * tileSize * tileSize);
      for (let i = 0; i < treesInTile && positions.length < maxTrees; i++) {
        let lpx = tileRng() * tileSize;
        let lpz = tileRng() * tileSize;
        let px = tilePx + lpx;
        let pz = tilePz + lpz;

        let worldX = px * pScaleX;
        let worldZ = pz * pScaleZ;

        // Distance check
        let dx = worldX - centerX;
        let dz = worldZ - centerZ;
        if (dx * dx + dz * dz > streamR * streamR) continue;

        // Height and slope check
        if (px < 1 || pz < 1 || px >= hmWidth - 1 || pz >= hmHeight - 1) continue;
        let rawH = sampleBicubicHeight(px, pz);
        let worldY = rawH * hScale;

        // Compute slope for this position
        let dHdx = sampleBicubicDerivX(px, pz) * hScale / pScaleX;
        let dHdz = sampleBicubicDerivY(px, pz) * hScale / pScaleZ;
        _tmpVec3C.set(-dHdx, 1, -dHdz).normalize();
        let slopeY = _tmpVec3C.y;

        // Skip steep slopes
        if (slopeY < 0.8) continue;

        // Random scale variation
        let scaleVar = 0.6 + tileRng() * 0.8;

        positions.push({ x: worldX, y: worldY, z: worldZ, scale: scaleVar });
      }
    }
  }

  if (positions.length === 0) return;

  // Build InstancedMesh for canopy and trunk
  let count = positions.length;
  treeInstancedCanopy = new THREE.InstancedMesh(treeGeomCanopy, treeMaterialCanopy, count);
  treeInstancedCanopy.userData.isRuntimeOnly = true;
  treeInstancedCanopy.castShadow = true;
  treeInstancedCanopy.receiveShadow = true;

  treeInstancedTrunk = new THREE.InstancedMesh(treeGeomTrunk, treeMaterialTrunk, count);
  treeInstancedTrunk.userData.isRuntimeOnly = true;
  treeInstancedTrunk.castShadow = true;

  for (let i = 0; i < count; i++) {
    let p = positions[i];
    _tmpMatrix.identity();
    _tmpMatrix.makeScale(p.scale, p.scale, p.scale);
    _tmpMatrix.setPosition(p.x, p.y, p.z);

    treeInstancedCanopy.setMatrixAt(i, _tmpMatrix);
    treeInstancedTrunk.setMatrixAt(i, _tmpMatrix);
  }

  treeInstancedCanopy.instanceMatrix.needsUpdate = true;
  treeInstancedTrunk.instanceMatrix.needsUpdate = true;
  treeInstancedCanopy.computeBoundingSphere();
  treeInstancedTrunk.computeBoundingSphere();

  sceneryGroup.add(treeInstancedCanopy);
  sceneryGroup.add(treeInstancedTrunk);
  treeMeshes.push(treeInstancedCanopy, treeInstancedTrunk);
}

function cleanupScenery() {
  for (let i = 0; i < treeMeshes.length; i++) {
    let m = treeMeshes[i];
    if (m.parent) m.parent.remove(m);
  }
  treeMeshes = [];
  treeInstancedCanopy = null;
  treeInstancedTrunk = null;
}

// ---------------------------------------------------------------
// Cleanup all terrain
// ---------------------------------------------------------------
function cleanupAll() {
  // LOD meshes
  for (let i = 0; i < lodMeshes.length; i++) {
    let m = lodMeshes[i];
    if (m.parent) m.parent.remove(m);
    m.geometry.dispose();
  }
  lodMeshes = [];

  // Scenery
  cleanupScenery();

  // Tree geometries and materials
  if (treeGeomCanopy) { treeGeomCanopy.dispose(); treeGeomCanopy = null; }
  if (treeGeomTrunk) { treeGeomTrunk.dispose(); treeGeomTrunk = null; }
  if (treeMaterialCanopy) { treeMaterialCanopy.dispose(); treeMaterialCanopy = null; }
  if (treeMaterialTrunk) { treeMaterialTrunk.dispose(); treeMaterialTrunk = null; }

  // Terrain material
  if (terrainMaterial) { terrainMaterial.dispose(); terrainMaterial = null; }

  // Textures
  if (dirtTexture) { dirtTexture.dispose(); dirtTexture = null; }
  if (rockTexture) { rockTexture.dispose(); rockTexture = null; }
  if (detailTexture) { detailTexture.dispose(); detailTexture = null; }

  // Groups
  if (terrainGroup && terrainGroup.parent) {
    terrainGroup.parent.remove(terrainGroup);
  }
  terrainGroup = null;

  if (sceneryGroup && sceneryGroup.parent) {
    sceneryGroup.parent.remove(sceneryGroup);
  }
  sceneryGroup = null;

  heightData = null;
  hmWidth = 0;
  hmHeight = 0;
  terrainReady = false;
}

// ---------------------------------------------------------------
// Heightmap loading via offscreen canvas
// ---------------------------------------------------------------
function loadHeightmap(imageUrl) {
  return new Promise(function (resolve, reject) {
    let img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      let canvas = document.createElement("canvas"); // @check-ok
      canvas.width = img.width;
      canvas.height = img.height;
      let ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      let imgData = ctx.getImageData(0, 0, img.width, img.height);
      hmWidth = img.width;
      hmHeight = img.height;
      heightData = imgData.data;
      resolve();
    };
    img.onerror = function () {
      reject(new Error("Failed to load heightmap: " + imageUrl));
    };
    img.src = imageUrl;
  });
}

// ---------------------------------------------------------------
// Editor Preview (wireframe bounding box only)
// ---------------------------------------------------------------
this.onEditorAdded = function (editor) {
  let estWidth = (hmWidth > 0 ? hmWidth : 256) * this.getAttribute("pixelScaleX");
  let estDepth = (hmHeight > 0 ? hmHeight : 256) * this.getAttribute("pixelScaleZ");
  let estHeight = 256 * this.getAttribute("heightScale") * 2; // rough max

  let boxGeom = new THREE.BoxGeometry(estWidth, estHeight, estDepth);
  let wireMatl = new THREE.MeshBasicNodeMaterial({
    color: 0x44ff88,
    wireframe: true,
    transparent: true,
    opacity: 0.3
  });

  editorPreview = new THREE.Mesh(boxGeom, wireMatl);
  editorPreview.userData.isRuntimeOnly = true;
  editorPreview.position.set(estWidth * 0.5, estHeight * 0.5, estDepth * 0.5);
  this.gameObject._internal.three.add(editorPreview);
};

this.onEditorAttributesUpdated = function () {
  if (editorPreview) {
    if (editorPreview.parent) editorPreview.parent.remove(editorPreview);
    editorPreview.geometry.dispose();
    editorPreview.material.dispose();
    editorPreview = null;
  }
  this.onEditorAdded(null);
};

this.onEditorDispose = function () {
  if (editorPreview) {
    if (editorPreview.parent) editorPreview.parent.remove(editorPreview);
    editorPreview.geometry.dispose();
    editorPreview.material.dispose();
    editorPreview = null;
  }
};

// ---------------------------------------------------------------
// Play mode: init
// ---------------------------------------------------------------
this.init = function (_game) {
    const erth = this.erth;
    game = _game;
    erth = this.erth;
  let attrs = this.attributes;

  // Create groups
  terrainGroup = new THREE.Group();
  terrainGroup.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(terrainGroup);

  sceneryGroup = new THREE.Group();
  sceneryGroup.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(sceneryGroup);

  // Store reference for vehicle physics
  this.getHeightAt = function (x, z) {
    return getHeightAt(x, z, attrs);
  };
  this.erth.store.set("tr_terrainBehavior", self);

  // Load textures via asset attributes
  let texturePromises = [];

  if (this.getAttribute("dirtTextureAsset")) {
    texturePromises.push(
      this.erth.asset.image.createTexture(this.getAttribute("dirtTextureAsset")).then(function (tex) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        dirtTexture = tex;
      })
    );
  }

  if (this.getAttribute("rockTextureAsset")) {
    texturePromises.push(
      this.erth.asset.image.createTexture(this.getAttribute("rockTextureAsset")).then(function (tex) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        rockTexture = tex;
      })
    );
  }

  if (this.getAttribute("detailTextureAsset")) {
    texturePromises.push(
      this.erth.asset.image.createTexture(this.getAttribute("detailTextureAsset")).then(function (tex) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        detailTexture = tex;
      })
    );
  }

  // Load heightmap
  let hmPromise;
  if (this.getAttribute("heightmapAsset")) {
    hmPromise = this.erth.asset.image.getUrl(this.getAttribute("heightmapAsset")).then(function (url) {
      return loadHeightmap(url);
    });
  } else {
    hmPromise = Promise.resolve();
  }

  // When all assets loaded, build terrain
  Promise.all([hmPromise].concat(texturePromises)).then(function () {
    if (!heightData) {
      console.warn("[TR TerrainBuilder] No heightmap data loaded.");
      return;
    }

    // Build terrain material
    terrainMaterial = buildTerrainMaterial(attrs);

    // Initial build at origin (will rebuild around player in update)
    buildLODRings(0, 0, attrs);

    // Build initial scenery
    buildScenery(0, 0, attrs);

    terrainReady = true;
    erth.store.set("tr_terrainReady", true);
    console.log("[TR TerrainBuilder] Terrain ready. Heightmap: " + hmWidth + "x" + hmHeight);
  }).catch(function (err) {
    console.error("[TR TerrainBuilder] Init error:", err);
  });
};

// ---------------------------------------------------------------
// Play mode: update — re-center LOD rings on player
// ---------------------------------------------------------------
this.update = function (deltaTime) {
  if (!terrainReady) return;

  let attrs = this.attributes;

  // Find player position
  let playerObj = this.erth.store.get("tr_playerObject");
  let px = 0;
  let pz = 0;
  if (playerObj) {
    px = playerObj.position.x;
    pz = playerObj.position.z;
  } else {
    // Fallback: use camera
    let cam = this.erth.camera;
    if (cam) {
      px = cam.position.x;
      pz = cam.position.z;
    }
  }

  // Check rebuild threshold
  let dx = px - lastBuildPos.x;
  let dz = pz - lastBuildPos.z;
  let distSq = dx * dx + dz * dz;
  let threshold = this.getAttribute("rebuildThreshold");

  if (distSq > threshold * threshold) {
    lastBuildPos.set(px, 0, pz);
    buildLODRings(px, pz, attrs);
    buildScenery(px, pz, attrs);
  }
};

// ---------------------------------------------------------------
// Play mode: dispose
// ---------------------------------------------------------------
this.dispose = function () {
  this.erth.store.set("tr_terrainBehavior", null);
  this.erth.store.set("tr_terrainReady", false);
  // Explicit removal for static analysis — cleanupAll does the heavy lifting
  if (terrainGroup && terrainGroup.parent) terrainGroup.removeFromParent();
  if (sceneryGroup && sceneryGroup.parent) sceneryGroup.removeFromParent();
  cleanupAll();
};
