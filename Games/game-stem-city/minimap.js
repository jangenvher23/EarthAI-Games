/**
 * STEM City minimap: mini widget and fullscreen modal map.
 * Roads: `map-road`. Grass/land mesh: `map-grass`.
 * Skips static projection for `map-vehicle`, `map-road-env`, `map-light`.
 *
 * Behavior attribute `mapToggleKey` (optional): keyboard code or short key
 */

const script = this;

// --- Constants (layout, roads, modal, drawing) ---

const defaults = {
  size: 220,
  margin: 16,
  modalScale: 0.5,
  rotationFollowsPlayer: true,
  miniViewRadius: 90,
  maxRemoteDots: 24,
  roadWidthMini: 4.0,
  roadWidthFull: 6.5,
  minRoadPxMini: 2.2,
  minRoadPxFull: 2.0,
  defaultRoadWidthWorld: 4.0,
  roadColor: "#000000",
  /** Filled from `map-grass` group geometry (triangles / rects). */
  grassColor: "#2d8f47",
  playerArrowColor: "#2fe26d",
  remoteDotColor: "#ff8a00",
  showNorthMarker: true,
  maxRoadSegments: 900,
  /** Per minimap segment; large road meshes are split into multiple segments. */
  maxRoadTrisPerSegment: 6000,
  maxSurfaceRects: 550,
  modalMatchMinimapOrientation: true,
  modalZoomStepIn: 0.9,
  modalZoomStepOut: 1.1,
  modalZoomMinFactor: 0.25,
  modalZoomMaxFactor: 2.5,
  headingSmoothing: 10.0,
};
const SVG_CLOSE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
const SVG_MAP_HOSPITAL =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path style="fill:#e4f1fb" d="M40 23.333V0H10v23.333H2.5V50h45V23.333Z"/><path style="fill:#c9e3f7" d="M40 23.333V0H25v50h22.5V23.333Z"/><path style="fill:#d80027" d="M33.333 11.667h-5v-5h-6.666v5h-5v6.666h5v5h6.666v-5h5Z"/><path style="fill:#a2001d" d="M28.333 11.667v-5H25v16.666h3.333v-5h5v-6.666Z"/><path style="fill:#5a8bb0" d="M12.5 40h25v10h-25z"/><path style="fill:#3c5d76" d="M25 40h12.5v10H25z"/><path style="fill:#fff" d="M32.5 30h5v5h-5zm-10 0h5v5h-5zm-10.833 0h5v5h-5zm-10 0H7.5v5H1.667zm0 10H7.5v5H1.667zM42.5 40h5.833v5H42.5zm0-10h5.833v5H42.5z"/></svg>';
const SVG_MAP_FUEL =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path style="fill:#57555c" d="M42.493 14.981v13.991c0 2.785 -2.265 5.05 -5.051 5.05h-4.347v-3.061h4.347c1.097 0 1.99 -0.892 1.99 -1.989V14.981zM44.967 0.059v3.061c-1.048 0 -1.696 0.365 -2.101 1.185 -0.349 0.708 -0.371 1.478 -0.373 1.55l0.001 0.013 -0.001 -0.003v2.177H39.432V5.871c-0.002 -0.31 0.04 -2.665 1.675 -4.318C42.075 0.575 43.41 0.059 44.967 0.059"/><path style="fill:#2b292c" d="M40.929 14.981h1.564v13.991c0 2.785 -2.265 5.05 -5.051 5.05h-4.347v-1.641h4.699c2.622 0 3.135 -2.687 3.135 -2.687zm4.039 -13.45v1.59c-1.048 0 -1.696 0.365 -2.101 1.185 -0.349 0.708 -0.371 1.478 -0.373 1.55l0.001 0.013 -0.001 -0.003v2.177H40.929V5.714c0 -3.878 4.039 -4.184 4.039 -4.184"/><path style="fill:#e70020" d="M37.944 6.838h5.969v10.952h-5.969z"/><path style="fill:#990013" d="M40.929 6.838h2.985v10.952h-2.985z"/><path style="fill:#e70020" d="M8.093 0h26.533v44.309H8.093z"/><path style="fill:#990013" d="M21.461 0h13.164v44.309H21.461z"/><path style="fill:#57555c" d="M5.033 41.248h32.653V50H5.033z"/><path style="fill:#fff" d="M13.763 6.02H28.954v9.429H13.763zM8.093 26.036h26.533v3.061H8.093zm8.725 5.893h9.288v3.061H16.817z"/><path style="fill:#2b292c" d="M21.461 41.248h16.225V50H21.461z"/><path style="fill:#c8c6cd" d="M21.461 31.929h4.644v3.061h-4.644zm0 -25.908h7.493v9.429h-7.493zm0 20.015h13.164v3.061H21.461z"/></svg>';
const SVG_MAP_AIRPORT =
  '<svg width="50px" height="50px" viewBox="0 0 64 64" class="icon" version="1.1" xmlns="http://www.w3.org/2000/svg"><path d="m42.667 58.667 -8 -2.667 0.8 -10.667 7.2 8zM56 45.333 36 35.467l-0.267 -9.333L35.467 20 56 40.267zM21.333 58.667l8 -2.667 -0.8 -10.667 -7.2 8zM8 45.333l20 -9.867 0.267 -9.333L28.533 20 8 40.267z" fill="#2196F3"/><path d="M32 5.333c-2.933 0 -5.333 2.4 -5.333 5.333v44c0 1.467 1.2 2.667 2.667 2.667h5.333c1.467 0 2.667 -1.2 2.667 -2.667v-44c0 -2.933 -2.4 -5.333 -5.333 -5.333" fill="#64B5F6"/><path d="M30.667 45.333h2.667v12h-2.667z" fill="#2196F3"/></svg>';

// --- Module state ---

let gameManager = null;
let uiRoot = null;
let miniHitUi = null;
let modalOverlayUi = null;
let modalCardUi = null;
let container = null;
let mapCanvas = null;
let mapCtx = null;
let modalOverlay = null;
let modalCard = null;
let fullCanvas = null;
let fullCtx = null;
let isModalOpen = false;

let worldBounds = {
  minX: -100,
  maxX: 100,
  minZ: -100,
  maxZ: 100,
};

let staticMap = {
  roads: [],
  grass: [],
  buildings: [],
  lands: [],
  pins: [],
};

const MINIMAP_EXCLUDED_TAGS = new Set([
  "map-vehicle",
  "map-road-env",
  "map-light",
]);

let staticRebuildRetries = 0;
let staticRebuildRetryTimer = 0;
let roadSourceMode = "none";
let lockMapRoadProjection = false;
let smoothedMiniHeading = 0;
let hasSmoothedMiniHeading = false;
let lastCameraYaw = 0;
let modalViewRadiusCurrent = null;
let modalViewRadiusTarget = null;
let modalCenterX = null;
let modalCenterZ = null;
let modalIsDragging = false;
let modalDragClientX = 0;
let modalDragClientY = 0;
let staticAtlasCanvas = null;
let staticAtlasCtx = null;
let staticAtlasMeta = null;

const mapPinImageCache = new Map();
const mapPinAttributeIconRawByType = new Map();

let mapToggleKeyCode = "KeyN";
let mapToggleKeyListenerBound = false;

// --- Scratch buffers  ---

const tmpV3A = new THREE.Vector3();
const tmpV3B = new THREE.Vector3();
const tmpV3C = new THREE.Vector3();
const tmpV3D = new THREE.Vector3();
const tmpQuat = new THREE.Quaternion();
const tmpBox = new THREE.Box3();
const tmpEuler = new THREE.Euler();
const tmpInstanceMat = new THREE.Matrix4();
const tmpWorldGeomMat = new THREE.Matrix4();

/** Reused every frame — avoids Vector3 / plain-object allocations in hot paths. */
const dynamicScratch = {
  playerPos: new THREE.Vector3(),
  cameraPos: new THREE.Vector3(),
  playerYaw: 0,
  cameraYaw: 0,
  remote: [],
};
const remoteEntryPool = [];
const miniBasisScratch = {
  forwardX: 0,
  forwardZ: 0,
  rightX: 0,
  rightZ: 0,
};
const scrRect = [
  { x: 0, y: 0 },
  { x: 0, y: 0 },
  { x: 0, y: 0 },
  { x: 0, y: 0 },
];
const scrRoadTri = [
  { x: 0, y: 0 },
  { x: 0, y: 0 },
  { x: 0, y: 0 },
];
const scrRoadLine = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
const scrPlayer = { x: 0, y: 0 };
const scrRemote = { x: 0, y: 0 };
const scrPin = { x: 0, y: 0 };
const remoteObjectCache = new Map();
let remoteCacheRefreshTimer = 0;

const projectionCache = {
  valid: false,
  w: 0,
  h: 0,
  cx: 0,
  cz: 0,
  mapYaw: 0,
  viewRadius: 0,
  miniBasisRef: null,
  miniForwardX: 0,
  miniForwardZ: 0,
  miniRightX: 0,
  miniRightZ: 0,
  worldMinX: 0,
  worldMaxX: 0,
  worldMinZ: 0,
  worldMaxZ: 0,
  scale: 1,
  ax: 0,
  az: 0,
  bx: 0,
  bz: 0,
  tx: 0,
  ty: 0,
};

const tmpP2A = { x: 0, y: 0 };
const tmpP2B = { x: 0, y: 0 };
const tmpP2C = { x: 0, y: 0 };
const tmpP2D = { x: 0, y: 0 };

const registeredEvents = [];

// --- Road geometry (footprints, mesh → segments) ---

function isScannableWorldMesh(obj) {
  if (!obj || !obj.visible) return false;
  if (obj.userData && obj.userData.isUIKit) return false;
  if (obj.isMesh || obj.isInstancedMesh) {
    const geometry = obj.geometry;
    return !!(geometry && geometry.attributes && geometry.attributes.position);
  }
  return false;
}

function trySetBoxFromObject(obj) {
  try {
    tmpBox.setFromObject(obj);
    return !tmpBox.isEmpty();
  } catch (_err) {
    return false;
  }
}

function roadStrokeWidthFromFootprint(shortSide, longSide) {
  const fromMesh = shortSide * 0.4;
  const capByLength = longSide * 0.12;
  const capDefault = defaults.defaultRoadWidthWorld * 1.2;
  return Math.max(2.25, Math.min(fromMesh, capByLength, capDefault));
}

/**
 * Minimap road from world XZ bounds of obj (Mesh or Group).
 * @param {boolean} asFillRect - if true, store exact XZ AABB (map-road); else centerline stroke (mesh scan).
 */
function tryAppendRoadFromWorldFootprint(obj, out, asFillRect) {
  if (!obj || !trySetBoxFromObject(obj)) return false;
  const minX = tmpBox.min.x;
  const maxX = tmpBox.max.x;
  const minZ = tmpBox.min.z;
  const maxZ = tmpBox.max.z;
  const sx = Math.max(0.01, maxX - minX);
  const sz = Math.max(0.01, maxZ - minZ);
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const minSide = Math.min(sx, sz);
  const maxSide = Math.max(sx, sz);

  if (asFillRect) {
    out.push({
      fillRect: { minX, maxX, minZ, maxZ },
      ax: cx,
      az: cz,
      bx: cx,
      bz: cz,
      widthWorld: roadStrokeWidthFromFootprint(minSide, maxSide),
    });
    return true;
  }

  const elongation = maxSide / Math.max(minSide, 0.01);

  if (elongation >= 1.22) {
    if (sx >= sz) {
      out.push({
        ax: minX,
        az: cz,
        bx: maxX,
        bz: cz,
        widthWorld: roadStrokeWidthFromFootprint(sz, sx),
      });
    } else {
      out.push({
        ax: cx,
        az: minZ,
        bx: cx,
        bz: maxZ,
        widthWorld: roadStrokeWidthFromFootprint(sx, sz),
      });
    }
    return true;
  }

  obj.getWorldQuaternion(tmpQuat);
  tmpEuler.setFromQuaternion(tmpQuat, "YXZ");
  const yaw = tmpEuler.y;
  const dirX = Math.sin(yaw);
  const dirZ = Math.cos(yaw);
  const len = maxSide * 0.5;
  out.push({
    ax: cx - dirX * len,
    az: cz - dirZ * len,
    bx: cx + dirX * len,
    bz: cz + dirZ * len,
    widthWorld: roadStrokeWidthFromFootprint(minSide, maxSide),
  });
  return true;
}

/**
 * Project road mesh geometry into XZ triangles for minimap fill. Splits large meshes into
 * multiple segments so nothing is skipped (avoids blocky AABB fallback for big merges).
 * @returns {number} Number of segments appended (0 if geometry unusable).
 */
function appendRoadFillFromGeometry(worldMatrix, geometry, out) {
  if (!geometry || !geometry.attributes || !geometry.attributes.position) return 0;
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  let triCountTotal = idx
    ? Math.floor(idx.count / 3)
    : Math.floor(pos.count / 3);
  let triStart = 0;
  const dr = geometry.drawRange;
  if (
    dr &&
    typeof dr.count === "number" &&
    Number.isFinite(dr.count) &&
    dr.count < Infinity &&
    dr.count > 0
  ) {
    if (idx) {
      triStart = Math.floor(dr.start / 3);
      const allow = Math.floor(dr.count / 3);
      triCountTotal = Math.min(allow, triCountTotal - triStart);
    } else {
      triStart = Math.floor(dr.start / 3);
      const allow = Math.floor(dr.count / 3);
      triCountTotal = Math.min(allow, triCountTotal - triStart);
    }
  }
  if (triCountTotal < 1) return 0;

  const maxChunk = defaults.maxRoadTrisPerSegment;
  let appended = 0;

  for (let chunkBase = 0; chunkBase < triCountTotal; chunkBase += maxChunk) {
    const chunkLen = Math.min(maxChunk, triCountTotal - chunkBase);
    const flat = new Float32Array(chunkLen * 6);
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minZ = Number.POSITIVE_INFINITY;
    let maxZ = Number.NEGATIVE_INFINITY;

    function corner(x, z) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }

    let w = 0;
    const absTri0 = triStart + chunkBase;
    if (idx) {
      for (let t = 0; t < chunkLen; t++) {
        const ti = (absTri0 + t) * 3;
        const ia = idx.getX(ti);
        const ib = idx.getX(ti + 1);
        const ic = idx.getX(ti + 2);
        tmpV3A.fromBufferAttribute(pos, ia).applyMatrix4(worldMatrix);
        flat[w] = tmpV3A.x;
        flat[w + 1] = tmpV3A.z;
        corner(tmpV3A.x, tmpV3A.z);
        tmpV3A.fromBufferAttribute(pos, ib).applyMatrix4(worldMatrix);
        flat[w + 2] = tmpV3A.x;
        flat[w + 3] = tmpV3A.z;
        corner(tmpV3A.x, tmpV3A.z);
        tmpV3A.fromBufferAttribute(pos, ic).applyMatrix4(worldMatrix);
        flat[w + 4] = tmpV3A.x;
        flat[w + 5] = tmpV3A.z;
        corner(tmpV3A.x, tmpV3A.z);
        w += 6;
      }
    } else {
      for (let t = 0; t < chunkLen; t++) {
        const vi = (absTri0 + t) * 3;
        for (let k = 0; k < 3; k++) {
          tmpV3A.fromBufferAttribute(pos, vi + k).applyMatrix4(worldMatrix);
          flat[w + k * 2] = tmpV3A.x;
          flat[w + k * 2 + 1] = tmpV3A.z;
          corner(tmpV3A.x, tmpV3A.z);
        }
        w += 6;
      }
    }

    const sx = Math.max(0.01, maxX - minX);
    const sz = Math.max(0.01, maxZ - minZ);
    const minSide = Math.min(sx, sz);
    const maxSide = Math.max(sx, sz);
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    out.push({
      fillTris: flat,
      bounds: { minX, maxX, minZ, maxZ },
      ax: cx,
      az: cz,
      bx: cx,
      bz: cz,
      widthWorld: roadStrokeWidthFromFootprint(minSide, maxSide),
    });
    appended++;
  }

  return appended;
}

function visitMapRoadNode(node, out, stats) {
  if (!node || !node.visible) return;
  if (node.isInstancedMesh && isScannableWorldMesh(node)) {
    node.updateMatrixWorld(true);
    const geom = node.geometry;
    stats.pieceVisited += node.count;
    for (let i = 0; i < node.count; i++) {
      node.getMatrixAt(i, tmpInstanceMat);
      tmpWorldGeomMat.copy(node.matrixWorld).multiply(tmpInstanceMat);
      const added = appendRoadFillFromGeometry(tmpWorldGeomMat, geom, out);
      if (added === 0) stats.boxFail++;
    }
    return;
  }
  if (node.isMesh && isScannableWorldMesh(node)) {
    stats.pieceVisited++;
    node.updateMatrixWorld(true);
    const added = appendRoadFillFromGeometry(node.matrixWorld, node.geometry, out);
    if (added === 0 && !tryAppendRoadFromWorldFootprint(node, out, true)) {
      stats.boxFail++;
    }
    return;
  }
  const ch = node.children;
  if (!ch || !ch.length) return;
  for (let i = 0; i < ch.length; i++) {
    if (ch[i]) visitMapRoadNode(ch[i], out, stats);
  }
}

// --- Map toggle key ---

function readMapToggleKeyAttr(attr, key, defaultValue) {
  const raw = attr && attr[key];
  if (raw == null || String(raw).trim() === "") return defaultValue;
  return String(raw).trim();
}

function normalizeMapToggleKeyCode(raw) {
  const value = String(raw).trim();
  if (
    value.startsWith("Key") ||
    value.startsWith("Digit") ||
    value === "Space" ||
    value.startsWith("Arrow")
  )
    return value;
  if (value.length === 1) {
    const upper = value.toUpperCase();
    if (/[A-Z]/.test(upper)) return `Key${upper}`;
    if (/[0-9]/.test(value)) return `Digit${value}`;
  }
  if (value.toLowerCase() === "space") return "Space";
  return value;
}

function isImageAssetRef(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.assetId === "string" &&
    typeof value.revisionId === "string"
  );
}

function normalizePinTagType(rawTagName) {
  return String(rawTagName || "").trim().toLowerCase();
}

function parseIconAttributeEntryType(entry) {
  if (!entry || typeof entry !== "object") return "";
  return normalizePinTagType(entry.tagName || entry.tag || entry.type || "");
}

function parseIconAttributeEntryImage(entry) {
  if (!entry || typeof entry !== "object") return null;
  const raw = entry.icon;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (isImageAssetRef(raw)) return raw;
  if (raw && typeof raw === "object") {
    if (typeof raw.url === "string" && raw.url.trim()) return raw.url.trim();
    if (typeof raw.path === "string" && raw.path.trim()) return raw.path.trim();
    if (typeof raw.value === "string" && raw.value.trim()) return raw.value.trim();
    if (isImageAssetRef(raw.value)) return raw.value;
  }
  return null;
}

function normalizeIconGroupRows(rawGroup) {
  if (!rawGroup) return [];
  if (Array.isArray(rawGroup)) return rawGroup;
  if (rawGroup && typeof rawGroup === "object") {
    if (Array.isArray(rawGroup.items)) return rawGroup.items;
    if (Array.isArray(rawGroup.value)) return rawGroup.value;
    // Group-attribute shape: this.attributes[groupKey][attributeKey]
    // Example:
    // this.attributes.mapZones.tagName -> ["map-shop", "map-extraction"]
    // this.attributes.mapZones.icon -> [<imageRef>, <imageRef>]
    const tagArr = Array.isArray(rawGroup.tagName)
      ? rawGroup.tagName
      : Array.isArray(rawGroup.tag)
        ? rawGroup.tag
        : Array.isArray(rawGroup.type)
          ? rawGroup.type
          : null;
    const iconArr = Array.isArray(rawGroup.icon)
      ? rawGroup.icon
      : Array.isArray(rawGroup.image)
        ? rawGroup.image
        : null;
    if (tagArr || iconArr) {
      const len = Math.max(
        tagArr ? tagArr.length : 0,
        iconArr ? iconArr.length : 0,
      );
      const out = [];
      for (let i = 0; i < len; i++) {
        out.push({
          tagName: tagArr ? tagArr[i] : "",
          icon: iconArr ? iconArr[i] : null,
        });
      }
      return out;
    }
    // Single group-entry object (non-array) fallback.
    if (
      rawGroup.tagName != null ||
      rawGroup.tag != null ||
      rawGroup.type != null
    ) {
      return [rawGroup];
    }
    const vals = Object.values(rawGroup);
    if (vals.length && vals.every(function (v) { return v && typeof v === "object"; })) {
      return vals;
    }
  }
  return [];
}

function loadMapPinAttributeIcons() {
  mapPinAttributeIconRawByType.clear();
  const attr =
    script.attributes && typeof script.attributes === "object"
      ? script.attributes
      : {};
  const groups = normalizeIconGroupRows(
    attr.icons != null ? attr.icons : attr.mapZones,
  );
  for (let i = 0; i < groups.length; i++) {
    const row = groups[i];
    const type = parseIconAttributeEntryType(row);
    const iconRaw = parseIconAttributeEntryImage(row);
    if (!type || !iconRaw) continue;
    mapPinAttributeIconRawByType.set(type, iconRaw);
  }
  mapPinImageCache.clear();
}

function resolveMapPinIconUrl(iconRaw) {
  if (!iconRaw) return Promise.resolve(null);
  if (typeof iconRaw === "string") {
    const text = String(iconRaw).trim();
    if (!text) return Promise.resolve(null);
    if (/^(https?:|data:|blob:)/i.test(text)) return Promise.resolve(text);
    const endpointUrl =
      script && script.erth && script.erth.store && script.erth.store.get
        ? script.erth.store.get("endpointUrl")
        : null;
    const base = endpointUrl ? String(endpointUrl) : "";
    if (!base) return Promise.resolve(text.startsWith("/") ? text : "/" + text);
    const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
    const normalizedPath = text.startsWith("/") ? text : "/" + text;
    return Promise.resolve(normalizedBase + normalizedPath);
  }
  if (isImageAssetRef(iconRaw)) {
    if (
      script.erth &&
      script.erth.asset &&
      script.erth.asset.image &&
      typeof script.erth.asset.image.getUrl === "function"
    ) {
      return script.erth.asset.image.getUrl(iconRaw).then(function (r) {
        if (typeof r === "string") return r;
        if (r && typeof r.url === "string") return r.url;
        return null;
      });
    }
    const al = gameManager && gameManager.app && gameManager.app.assetLoader;
    if (al && typeof al.getImageDataUrl === "function") {
      return al.getImageDataUrl(iconRaw).then(function (r) {
        return r && r.url ? r.url : null;
      });
    }
  }
  return Promise.resolve(null);
}

function shouldHandleMapToggleKey() {
  const active = typeof document !== "undefined" ? document.activeElement : null;
  if (!active) return true;
  const tag = active.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (active.isContentEditable) return false;
  return true;
}

function onMapToggleKeyDown(ev) {
  if (!ev || ev.code !== mapToggleKeyCode) return;
  if (!shouldHandleMapToggleKey()) return;
  if (ev.repeat) return;
  if (typeof ev.preventDefault === "function") ev.preventDefault();
  if (typeof ev.stopPropagation === "function") ev.stopPropagation();
  if (isModalOpen) closeModal();
  else openModal();
}

function bindMapToggleKeyListener() {
  if (mapToggleKeyListenerBound || typeof window === "undefined") return;
  window.addEventListener("keydown", onMapToggleKeyDown, true);
  mapToggleKeyListenerBound = true;
}

function unbindMapToggleKeyListener() {
  if (!mapToggleKeyListenerBound || typeof window === "undefined") return;
  window.removeEventListener("keydown", onMapToggleKeyDown, true);
  mapToggleKeyListenerBound = false;
}

// --- Engine lifecycle ---

script.init = function (game) {
  gameManager = game;
  const attr =
    script.attributes && typeof script.attributes === "object"
      ? script.attributes
      : {};
  mapToggleKeyCode = normalizeMapToggleKeyCode(
    readMapToggleKeyAttr(attr, "mapToggleKey", "N"),
  );
  loadMapPinAttributeIcons();
  createUI();
  rebuildStaticMapData();
  setListeners();
};

script.update = function (deltaTime) {
  if (!mapCtx || !fullCtx) return;
  UIKitPointerEvents.update(deltaTime);

  // Retry while buildings are missing, or roads are missing and we are not yet on map-road/waypoint.
  const needsRetry =
    staticMap.buildings.length === 0 ||
    (staticRebuildRetries < 14 &&
      staticMap.roads.length === 0 &&
      roadSourceMode !== "map-road" &&
      roadSourceMode !== "waypoint");
  if (staticRebuildRetries < 14 && needsRetry) {
    staticRebuildRetryTimer += deltaTime;
    if (staticRebuildRetryTimer >= 2.0) {
      staticRebuildRetryTimer = 0;
      staticRebuildRetries += 1;
      rebuildStaticMapData();
    }
  }

  const dynamic = getDynamicState();
  if (!dynamic) {
    drawBackground(mapCtx, mapCanvas.width, mapCanvas.height, true);
    if (isModalOpen)
      drawBackground(fullCtx, fullCanvas.width, fullCanvas.height, false);
    return;
  }

  updateSmoothState(deltaTime, dynamic);
  drawMap(mapCtx, mapCanvas.width, mapCanvas.height, dynamic, true);
  if (isModalOpen) {
    updateModalZoom(deltaTime);
    drawMap(fullCtx, fullCanvas.width, fullCanvas.height, dynamic, false);
  }
};

script.dispose = function () {
  unbindMapToggleKeyListener();
  destroyUI();
  removeListeners();
  gameManager = null;
};

script.onAttributesUpdated = function () {
  const attr =
    script.attributes && typeof script.attributes === "object"
      ? script.attributes
      : {};
  mapToggleKeyCode = normalizeMapToggleKeyCode(
    readMapToggleKeyAttr(attr, "mapToggleKey", "N"),
  );
  loadMapPinAttributeIcons();
  rebuildStaticMapData();
};

function setListeners() {
  registeredEvents.push(EventBus.instance.subscribe("minimap:rebuild:request", onMinimapRebuildRequest));
}

function removeListeners() {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}

// --- UI: mini widget + modal ---

function createUI() {
  destroyUI();
  UIKitPointerEvents.initialize(gameManager);
  const renderer = gameManager?.renderer || gameManager?.app?.renderer;
  uiRoot = new UIKit.Fullscreen(renderer, {
    pointerEvents: "auto",
  });
  if (gameManager?.uiCamera?.add) gameManager.uiCamera.add(uiRoot);
  else if (gameManager?.scene?.add) gameManager.scene.add(uiRoot);
  UIKitPointerEvents.registerRoot(uiRoot);

  miniHitUi = new UIKit.Container({
    positionType: "absolute",
    positionLeft: defaults.margin,
    positionBottom: defaults.margin,
    width: defaults.size,
    height: defaults.size,
    borderRadius: defaults.size / 2,
    backgroundOpacity: 0,
    pointerEvents: "auto",
    cursor: "pointer",
    onClick: onMiniMapClick,
  });
  uiRoot.add(miniHitUi);

  container = document.createElement("div");
  container.style.cssText = [
    "position:fixed",
    `left:${defaults.margin}px`,
    `bottom:${defaults.margin}px`,
    `width:${defaults.size}px`,
    `height:${defaults.size}px`,
    "border-radius:50%",
    "overflow:hidden",
    "background:#0f1216",
    "border:5px solid rgba(0,0,0,0.95)",
    "box-shadow:0 8px 22px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08)",
    "z-index:30",
    "pointer-events:none",
    "cursor:pointer",
    "user-select:none",
  ].join(";");
  container.title = "Open map";
  container.dataset.stemcityMinimap = "true";

  mapCanvas = document.createElement("canvas");
  mapCanvas.width = defaults.size;
  mapCanvas.height = defaults.size;
  mapCanvas.style.width = "100%";
  mapCanvas.style.height = "100%";
  container.appendChild(mapCanvas);
  mapCtx = mapCanvas.getContext("2d");

  document.body.appendChild(container);

  createModal();
  bindMapToggleKeyListener();
}

function createModal() {
  modalOverlayUi = new UIKit.Container({
    positionType: "absolute",
    positionTop: 0,
    positionLeft: 0,
    positionRight: 0,
    positionBottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: 0x000000,
    backgroundOpacity: 0,
    visibility: "hidden",
    pointerEvents: "none",
    onClick: onOverlayClick,
  });
  modalCardUi = new UIKit.Container({
    width: `${Math.floor(defaults.modalScale * 100)}%`,
    height: `${Math.floor(defaults.modalScale * 100)}%`,
    minWidth: 420,
    minHeight: 320,
    maxWidth: 1100,
    maxHeight: 780,
    borderWidth: 6,
    borderColor: 0x000000,
    borderRadius: 14,
    backgroundOpacity: 0,
    pointerEvents: "auto",
    onClick: function (ev) {
      ev && ev.stopPropagation && ev.stopPropagation();
    },
  });
  var closeBtnUi = new UIKit.Container({
    positionType: "absolute",
    positionTop: 8,
    positionRight: 10,
    width: 18,
    height: 18,
    backgroundOpacity: 0,
    pointerEvents: "auto",
    cursor: "pointer",
    onClick: function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      closeModal();
    },
  });
  closeBtnUi.add(
    new UIKit.Svg({
      content: SVG_CLOSE,
      width: 18,
      height: 18,
      color: "#ff3501",
      pointerEvents: "none",
    }),
  );
  modalCardUi.add(closeBtnUi);
  modalOverlayUi.add(modalCardUi);

  modalOverlay = document.createElement("div");
  modalOverlay.style.cssText = [
    "position:fixed",
    "left:0",
    "top:0",
    "width:100vw",
    "height:100vh",
    "background:transparent",
    "display:none",
    "align-items:center",
    "justify-content:center",
    "z-index:40",
    "pointer-events:auto",
  ].join(";");
  modalOverlay.dataset.stemcityMinimapModal = "true";

  modalCard = document.createElement("div");
  modalCard.style.cssText = [
    `width:${Math.floor(defaults.modalScale * 100)}vw`,
    `height:${Math.floor(defaults.modalScale * 100)}vh`,
    "max-width:1100px",
    "max-height:780px",
    "min-width:420px",
    "min-height:320px",
    "border:6px solid rgba(0,0,0,0.95)",
    "border-radius:14px",
    "overflow:hidden",
    "position:relative",
    "background:#111417",
    "box-shadow:0 14px 44px rgba(0,0,0,0.5)",
    "cursor:grab",
    "touch-action:none",
  ].join(";");

  fullCanvas = document.createElement("canvas");
  fullCanvas.style.width = "100%";
  fullCanvas.style.height = "100%";
  modalCard.appendChild(fullCanvas);
  fullCtx = fullCanvas.getContext("2d");
  resizeFullCanvas();
  window.addEventListener("resize", resizeFullCanvas);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close map");
  closeBtn.innerHTML = SVG_CLOSE;
  closeBtn.style.cssText = [
    "position:absolute",
    "right:10px",
    "top:8px",
    "width:18px",
    "height:18px",
    "padding:0",
    "margin:0",
    "border:0",
    "background:transparent",
    "color:#ff3501",
    "cursor:pointer",
    "pointer-events:auto",
  ].join(";");
  closeBtn.addEventListener("click", function (ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (ev && ev.stopPropagation) ev.stopPropagation();
    closeModal();
  });
  modalCard.appendChild(closeBtn);

  modalOverlay.appendChild(modalCard);
  modalOverlay.addEventListener("click", onOverlayClick);
  modalCard.addEventListener("click", function (ev) {
    ev.stopPropagation();
  });
  modalOverlay.addEventListener("wheel", onModalWheel, { passive: false });
  modalCard.addEventListener("wheel", onModalWheel, { passive: false });
  modalCard.addEventListener("pointerdown", onModalPointerDown);
  window.addEventListener("pointermove", onModalPointerMove);
  window.addEventListener("pointerup", onModalPointerUp);
  window.addEventListener("pointercancel", onModalPointerUp);
  document.body.appendChild(modalOverlay);
}

function destroyUI() {
  unbindMapToggleKeyListener();
  projectionCache.valid = false;
  remoteObjectCache.clear();
  staticAtlasCanvas = null;
  staticAtlasCtx = null;
  staticAtlasMeta = null;
  window.removeEventListener("resize", resizeFullCanvas);
  window.removeEventListener("pointermove", onModalPointerMove);
  window.removeEventListener("pointerup", onModalPointerUp);
  window.removeEventListener("pointercancel", onModalPointerUp);
  if (uiRoot) {
    try {
      UIKitPointerEvents.unregisterRoot(uiRoot);
    } catch (e) {}
    if (uiRoot.parent) uiRoot.parent.remove(uiRoot);
    uiRoot.dispose();
  }
  UIKitPointerEvents.deinitialize();
  if (container) {
    if (container.parentNode) container.parentNode.removeChild(container);
  }
  if (modalOverlay) {
    modalOverlay.removeEventListener("click", onOverlayClick);
    modalOverlay.removeEventListener("wheel", onModalWheel);
    if (modalOverlay.parentNode)
      modalOverlay.parentNode.removeChild(modalOverlay);
  }
  if (modalCard) {
    modalCard.removeEventListener("wheel", onModalWheel);
    modalCard.removeEventListener("pointerdown", onModalPointerDown);
  }
  uiRoot = null;
  miniHitUi = null;
  modalOverlayUi = null;
  modalCardUi = null;
  container = null;
  mapCanvas = null;
  mapCtx = null;
  modalOverlay = null;
  modalCard = null;
  fullCanvas = null;
  fullCtx = null;
  isModalOpen = false;
  modalIsDragging = false;
}

function onMiniMapClick(ev) {
  if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  openModal();
}

function onOverlayClick() {
  closeModal();
}

function openModal() {
  if (!modalOverlay) return;
  isModalOpen = true;
  modalOverlay.style.display = "flex";
  const base = getWorldBaseRadius();
  if (
    !Number.isFinite(modalViewRadiusCurrent) ||
    modalViewRadiusCurrent == null
  ) {
    modalViewRadiusCurrent = base;
  }
  modalViewRadiusCurrent = clampModalViewRadiusValue(modalViewRadiusCurrent);
  modalViewRadiusTarget = modalViewRadiusCurrent;
  // Initialize modal center once; preserve between opens to keep user context.
  if (!Number.isFinite(modalCenterX) || !Number.isFinite(modalCenterZ)) {
    modalCenterX = (worldBounds.minX + worldBounds.maxX) * 0.5;
    modalCenterZ = (worldBounds.minZ + worldBounds.maxZ) * 0.5;
  }
  clampModalCenter();
  resizeFullCanvas();
}

function closeModal() {
  if (!modalOverlay) return;
  isModalOpen = false;
  modalIsDragging = false;
  if (modalCard) modalCard.style.cursor = "grab";
  modalOverlay.style.display = "none";
}

function onModalWheel(ev) {
  if (!isModalOpen) return;
  if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
  const base = getWorldBaseRadius();
  if (
    !Number.isFinite(modalViewRadiusTarget) ||
    modalViewRadiusTarget == null
  ) {
    modalViewRadiusTarget = base;
  }
  if (ev.deltaY > 0) modalViewRadiusTarget *= defaults.modalZoomStepOut;
  else if (ev.deltaY < 0) modalViewRadiusTarget *= defaults.modalZoomStepIn;
  modalViewRadiusTarget = clampModalViewRadiusValue(modalViewRadiusTarget);
  clampModalCenter();
}

function onModalPointerDown(ev) {
  if (!isModalOpen || !modalCard) return;
  if (ev && typeof ev.button === "number" && ev.button !== 0) return;
  if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
  modalIsDragging = true;
  modalDragClientX = ev.clientX;
  modalDragClientY = ev.clientY;
  modalCard.style.cursor = "grabbing";
}

function onModalPointerMove(ev) {
  if (!isModalOpen || !modalIsDragging || !fullCanvas) return;
  const dxPx = ev.clientX - modalDragClientX;
  const dyPx = ev.clientY - modalDragClientY;
  modalDragClientX = ev.clientX;
  modalDragClientY = ev.clientY;

  const viewRadius =
    modalViewRadiusCurrent ??
    modalViewRadiusTarget ??
    getWorldBaseRadius();
  if (!Number.isFinite(viewRadius) || viewRadius <= 0) return;
  const scale = Math.min(fullCanvas.width, fullCanvas.height) / (viewRadius * 2);
  if (!Number.isFinite(scale) || scale <= 0) return;

  // Convert screen drag to world-space center movement, accounting for map rotation.
  const drx = dxPx / scale;
  const drz = -dyPx / scale;
  const mapYaw = defaults.modalMatchMinimapOrientation ? -getCurrentMapHeading() : 0;
  const c = Math.cos(mapYaw);
  const s = Math.sin(mapYaw);
  // Invert all drag directions to match expected map panning feel.
  const dCenterX = -c * drx + s * drz;
  const dCenterZ = s * drx + c * drz;

  if (!Number.isFinite(modalCenterX) || !Number.isFinite(modalCenterZ)) {
    modalCenterX = (worldBounds.minX + worldBounds.maxX) * 0.5;
    modalCenterZ = (worldBounds.minZ + worldBounds.maxZ) * 0.5;
  }
  modalCenterX += dCenterX;
  modalCenterZ += dCenterZ;
  clampModalCenter();
}

function onModalPointerUp() {
  if (!modalIsDragging) return;
  modalIsDragging = false;
  if (modalCard) modalCard.style.cursor = "grab";
}

function getCurrentMapHeading() {
  if (defaults.modalMatchMinimapOrientation) return lastCameraYaw;
  return 0;
}

function clampModalCenter() {
  if (!Number.isFinite(modalCenterX) || !Number.isFinite(modalCenterZ)) return;
  const base = getWorldBaseRadius();
  const viewRadius =
    modalViewRadiusCurrent ??
    modalViewRadiusTarget ??
    base;
  const halfX = Math.max(2, viewRadius);
  const halfZ = Math.max(2, viewRadius);
  modalCenterX = clamp(
    modalCenterX,
    worldBounds.minX - halfX * 0.35,
    worldBounds.maxX + halfX * 0.35,
  );
  modalCenterZ = clamp(
    modalCenterZ,
    worldBounds.minZ - halfZ * 0.35,
    worldBounds.maxZ + halfZ * 0.35,
  );
}

function resizeFullCanvas() {
  if (!fullCanvas || !modalCard) return;
  const rect = modalCard.getBoundingClientRect();
  fullCanvas.width = Math.max(2, Math.floor(rect.width));
  fullCanvas.height = Math.max(2, Math.floor(rect.height));
}

// --- Static map from scene (tags, roads, surfaces) ---

function rebuildStaticMapData() {
  if (!gameManager?.scene) return;
  gameManager.scene.updateMatrixWorld(true);
  loadMapPinAttributeIcons();
  const prevRoads = Array.isArray(staticMap.roads) ? staticMap.roads.slice() : [];
  const prevRoadSourceMode = roadSourceMode;
  projectionCache.valid = false;
  remoteObjectCache.clear();
  staticMap.roads = [];
  staticMap.grass = [];
  staticMap.buildings = [];
  staticMap.lands = [];
  staticMap.pins = [];
  roadSourceMode = "none";

  const mapRoadRoots = findObjectsWithExactMapTag(gameManager.scene, "map-road");
  const mapRoadRoot = mapRoadRoots[0] || null;
  let mapRoadSegs = [];
  if (mapRoadRoot) {
    mapRoadSegs = collectRoadSegmentsFromMapRoadGroup(mapRoadRoot);
  }

  const mapGrassRoots = findObjectsWithExactMapTag(gameManager.scene, "map-grass");
  const mapGrassRoot = mapGrassRoots[0] || null;
  if (mapGrassRoot) {
    staticMap.grass = collectRoadSegmentsFromMapRoadGroup(mapGrassRoot).slice(
      0,
      defaults.maxRoadSegments,
    );
  }

  if (mapRoadSegs.length > 0) {
    staticMap.roads = mapRoadSegs.slice(0, defaults.maxRoadSegments);
    roadSourceMode = "map-road";
    lockMapRoadProjection = true;
  } else if (
    lockMapRoadProjection &&
    prevRoadSourceMode === "map-road" &&
    prevRoads.length > 0
  ) {
    // Keep map-road projection stable if map-road nodes briefly fail to resolve.
    staticMap.roads = prevRoads.slice(0, defaults.maxRoadSegments);
    roadSourceMode = "map-road";
  } else {
    const waypointRoads = collectRoadSegmentsFromWaypoints();
    if (waypointRoads.length > 0) {
      staticMap.roads = waypointRoads.slice(0, defaults.maxRoadSegments);
      roadSourceMode = "waypoint";
    } else {
      staticMap.roads = collectRoadSegmentsFromMeshes().slice(
        0,
        defaults.maxRoadSegments,
      );
      roadSourceMode = staticMap.roads.length > 0 ? "mesh" : "none";
    }
  }
  const surfaces = collectSurfaceRects();
  staticMap.buildings = surfaces.buildings.slice(0, defaults.maxSurfaceRects);
  staticMap.lands = surfaces.lands.slice(0, defaults.maxSurfaceRects);
  staticMap.pins = collectMapPinsFromTags();
  computeWorldBounds();
  rebuildStaticAtlas();
}

function ensureStaticAtlasSurface() {
  if (!staticAtlasCanvas) {
    staticAtlasCanvas = document.createElement("canvas");
    staticAtlasCtx = staticAtlasCanvas.getContext("2d");
  }
}

function atlasWorldToPixel(out, x, z, meta) {
  out.x = (x - meta.minX) * meta.scaleX;
  out.y = (meta.maxZ - z) * meta.scaleZ;
  return out;
}

function drawAtlasRect(ctx, rect, meta) {
  const x = (rect.minX - meta.minX) * meta.scaleX;
  const y = (meta.maxZ - rect.maxZ) * meta.scaleZ;
  const w = Math.max(1, (rect.maxX - rect.minX) * meta.scaleX);
  const h = Math.max(1, (rect.maxZ - rect.minZ) * meta.scaleZ);
  ctx.fillRect(x, y, w, h);
}

function drawAtlasGrass(ctx, meta) {
  if (!staticMap.grass.length) return;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = defaults.grassColor;
  ctx.fillStyle = defaults.grassColor;
  ctx.globalAlpha = 0.92;
  const worldToPx = Math.min(meta.scaleX, meta.scaleZ);
  for (let i = 0; i < staticMap.grass.length; i++) {
    const r = staticMap.grass[i];
    if (r.fillTris && r.fillTris.length >= 6) {
      const ft = r.fillTris;
      for (let ti = 0; ti < ft.length; ti += 6) {
        atlasWorldToPixel(tmpP2A, ft[ti], ft[ti + 1], meta);
        atlasWorldToPixel(tmpP2B, ft[ti + 2], ft[ti + 3], meta);
        atlasWorldToPixel(tmpP2C, ft[ti + 4], ft[ti + 5], meta);
        ctx.beginPath();
        ctx.moveTo(tmpP2A.x, tmpP2A.y);
        ctx.lineTo(tmpP2B.x, tmpP2B.y);
        ctx.lineTo(tmpP2C.x, tmpP2C.y);
        ctx.closePath();
        ctx.fill();
      }
      continue;
    }
    if (r.fillRect) {
      drawAtlasRect(ctx, r.fillRect, meta);
      continue;
    }
    atlasWorldToPixel(tmpP2A, r.ax, r.az, meta);
    atlasWorldToPixel(tmpP2B, r.bx, r.bz, meta);
    const widthPx = Math.max(
      1,
      (r.widthWorld || defaults.defaultRoadWidthWorld) * worldToPx,
    );
    ctx.lineWidth = widthPx;
    ctx.beginPath();
    ctx.moveTo(tmpP2A.x, tmpP2A.y);
    ctx.lineTo(tmpP2B.x, tmpP2B.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawAtlasRoads(ctx, meta) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = defaults.roadColor;
  ctx.fillStyle = defaults.roadColor;
  ctx.globalAlpha = 0.96;
  const worldToPx = Math.min(meta.scaleX, meta.scaleZ);
  for (let i = 0; i < staticMap.roads.length; i++) {
    const r = staticMap.roads[i];
    if (r.fillTris && r.fillTris.length >= 6) {
      const ft = r.fillTris;
      for (let ti = 0; ti < ft.length; ti += 6) {
        atlasWorldToPixel(tmpP2A, ft[ti], ft[ti + 1], meta);
        atlasWorldToPixel(tmpP2B, ft[ti + 2], ft[ti + 3], meta);
        atlasWorldToPixel(tmpP2C, ft[ti + 4], ft[ti + 5], meta);
        ctx.beginPath();
        ctx.moveTo(tmpP2A.x, tmpP2A.y);
        ctx.lineTo(tmpP2B.x, tmpP2B.y);
        ctx.lineTo(tmpP2C.x, tmpP2C.y);
        ctx.closePath();
        ctx.fill();
      }
      continue;
    }
    if (r.fillRect) {
      drawAtlasRect(ctx, r.fillRect, meta);
      continue;
    }
    atlasWorldToPixel(tmpP2A, r.ax, r.az, meta);
    atlasWorldToPixel(tmpP2B, r.bx, r.bz, meta);
    const widthPx = Math.max(
      1,
      (r.widthWorld || defaults.defaultRoadWidthWorld) * worldToPx,
    );
    ctx.lineWidth = widthPx;
    ctx.beginPath();
    ctx.moveTo(tmpP2A.x, tmpP2A.y);
    ctx.lineTo(tmpP2B.x, tmpP2B.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function rebuildStaticAtlas() {
  ensureStaticAtlasSurface();
  if (!staticAtlasCanvas || !staticAtlasCtx) return;
  const worldWidth = Math.max(1, worldBounds.maxX - worldBounds.minX);
  const worldHeight = Math.max(1, worldBounds.maxZ - worldBounds.minZ);
  const maxDim = 1536;
  const scale = Math.max(
    1,
    Math.min(maxDim / worldWidth, maxDim / worldHeight),
  );
  const atlasW = Math.max(64, Math.min(maxDim, Math.ceil(worldWidth * scale)));
  const atlasH = Math.max(64, Math.min(maxDim, Math.ceil(worldHeight * scale)));

  staticAtlasCanvas.width = atlasW;
  staticAtlasCanvas.height = atlasH;
  staticAtlasMeta = {
    minX: worldBounds.minX,
    maxX: worldBounds.maxX,
    minZ: worldBounds.minZ,
    maxZ: worldBounds.maxZ,
    worldWidth,
    worldHeight,
    scaleX: atlasW / worldWidth,
    scaleZ: atlasH / worldHeight,
  };

  staticAtlasCtx.clearRect(0, 0, atlasW, atlasH);
  staticAtlasCtx.fillStyle = "#12161b";
  staticAtlasCtx.fillRect(0, 0, atlasW, atlasH);

  staticAtlasCtx.fillStyle = "#2b5532";
  staticAtlasCtx.globalAlpha = 0.85;
  for (let i = 0; i < staticMap.lands.length; i++) {
    drawAtlasRect(staticAtlasCtx, staticMap.lands[i], staticAtlasMeta);
  }
  staticAtlasCtx.globalAlpha = 1;

  drawAtlasGrass(staticAtlasCtx, staticAtlasMeta);

  if (roadSourceMode === "map-road") {
    drawAtlasRoads(staticAtlasCtx, staticAtlasMeta);
  }

  staticAtlasCtx.fillStyle = "#e5e7ec";
  staticAtlasCtx.globalAlpha = 0.95;
  for (let i = 0; i < staticMap.buildings.length; i++) {
    drawAtlasRect(staticAtlasCtx, staticMap.buildings[i], staticAtlasMeta);
  }
  staticAtlasCtx.globalAlpha = 1;

  if (roadSourceMode !== "map-road") {
    drawAtlasRoads(staticAtlasCtx, staticAtlasMeta);
  }
}

function onMinimapRebuildRequest(event, data) {
  rebuildStaticMapData();
}

// --- Scene tag helpers ---

function getObjectTagsLower(obj) {
  const out = [];
  if (!obj?.userData) return out;
  const rawArray = obj.userData.tags;
  if (Array.isArray(rawArray)) {
    for (let i = 0; i < rawArray.length; i++) {
      const t = rawArray[i];
      if (typeof t === "string" && t.trim()) out.push(t.trim().toLowerCase());
    }
  }
  const rawString = obj.userData.Tags;
  if (typeof rawString === "string" && rawString.trim()) {
    const parts = rawString
      .split(/[,\s]+/)
      .map(function (x) {
        return String(x || "").trim().toLowerCase();
      })
      .filter(Boolean);
    for (let i = 0; i < parts.length; i++) out.push(parts[i]);
  }
  return out;
}

function hasExcludedMinimapTagBranch(obj) {
  let cur = obj;
  while (cur) {
    const tags = getObjectTagsLower(cur);
    for (let i = 0; i < tags.length; i++) {
      if (MINIMAP_EXCLUDED_TAGS.has(tags[i])) return true;
    }
    cur = cur.parent;
  }
  return false;
}

/** Meshes under `map-road` / `map-grass` roots are projected by those passes; skip heuristic surfaces. */
function hasDedicatedMapMeshRootBranch(obj) {
  let cur = obj;
  while (cur) {
    const tags = getObjectTagsLower(cur);
    for (let i = 0; i < tags.length; i++) {
      if (tags[i] === "map-road" || tags[i] === "map-grass") return true;
    }
    cur = cur.parent;
  }
  return false;
}

function collectMapPinsFromTags() {
  const out = [];
  const seen = new Set();
  const scene = gameManager?.scene;
  if (!scene?.traverse) return out;
  scene.traverse(function (obj) {
    if (!obj || !obj.visible || typeof obj.getWorldPosition !== "function") return;
    if (hasExcludedMinimapTagBranch(obj)) return;
    const tags = getObjectTagsLower(obj);
    if (!tags.length) return;
    for (let i = 0; i < tags.length; i++) {
      if (tags[i] === "map-road" || tags[i] === "map-grass") continue;
      if (MINIMAP_EXCLUDED_TAGS.has(tags[i])) continue;
      const type = String(tags[i] || "").trim().toLowerCase();
      if (!type) continue;
      // Exact match only: object tag must equal configured tagName.
      if (!mapPinAttributeIconRawByType.has(type)) continue;
      const unique = `${type}:${obj.uuid || obj.id || i}`;
      if (seen.has(unique)) continue;
      seen.add(unique);
      obj.getWorldPosition(tmpV3A);
      out.push({
        type: type,
        id: "",
        x: tmpV3A.x,
        z: tmpV3A.z,
      });
    }
  });
  return out;
}

function findObjectsWithExactMapTag(scene, tagLower) {
  const out = [];
  if (!scene?.traverse || typeof tagLower !== "string") return out;
  const want = tagLower.trim().toLowerCase();
  scene.traverse(function (obj) {
    if (!obj) return;
    const tags = getObjectTagsLower(obj);
    for (let i = 0; i < tags.length; i++) {
      if (tags[i] === want) {
        out.push(obj);
        return;
      }
    }
  });
  return out;
}

function collectRoadSegmentsFromMapRoadGroup(root) {
  const out = [];
  if (!root) {
    return out;
  }
  if (typeof root.traverse !== "function") {
    return out;
  }

  const stats = { pieceVisited: 0, boxFail: 0 };
  const kids = root.children;
  if (kids && kids.length > 0) {
    for (let i = 0; i < kids.length; i++) {
      if (kids[i]) visitMapRoadNode(kids[i], out, stats);
    }
  } else {
    visitMapRoadNode(root, out, stats);
  }

  return out;
}

function collectRoadSegmentsFromWaypoints() {
  const out = [];
  const system = script.erth?.store?.get?.("WaypointSystem");
  if (!system || typeof system.getAllWaypoints !== "function") {
    return out;
  }
  const all = system.getAllWaypoints() || [];
  const idToWp = new Map();
  for (let i = 0; i < all.length; i++) {
    const wp = all[i];
    if (wp?.target?.uuid) idToWp.set(wp.target.uuid, wp);
  }
  const seen = new Set();
  for (let i = 0; i < all.length; i++) {
    const wp = all[i];
    if (!wp?.target) continue;
    if (hasExcludedMinimapTagBranch(wp.target)) continue;
    const group = String(wp.attributes?.group || "").toLowerCase();
    const isRoadGroup =
      group.includes("road") ||
      group.includes("street") ||
      group.includes("lane") ||
      group.includes("drive");
    if (!isRoadGroup) continue;
    const cons = Array.isArray(wp.attributes?.connections)
      ? wp.attributes.connections
      : [];
    wp.target.getWorldPosition(tmpV3A);
    for (let j = 0; j < cons.length; j++) {
      const c = cons[j];
      const otherWp = idToWp.get(c?.uuid);
      if (!otherWp?.target) continue;
      if (hasExcludedMinimapTagBranch(otherWp.target)) continue;
      const aId = wp.target.uuid;
      const bId = otherWp.target.uuid;
      const edgeKey = aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
      if (seen.has(edgeKey)) continue;
      seen.add(edgeKey);

      otherWp.target.getWorldPosition(tmpV3B);
      out.push({
        ax: tmpV3A.x,
        az: tmpV3A.z,
        bx: tmpV3B.x,
        bz: tmpV3B.z,
        widthWorld: defaults.defaultRoadWidthWorld,
      });
    }
  }
  return out;
}

function collectRoadSegmentsFromMeshes() {
  const out = [];
  const scene = gameManager?.scene;
  if (!scene?.traverse) return out;

  scene.traverse(function (obj) {
    if (hasExcludedMinimapTagBranch(obj) || hasDedicatedMapMeshRootBranch(obj)) return;
    const nm = String(obj.name || "").toLowerCase();
    const tags = Array.isArray(obj.userData?.tags)
      ? obj.userData.tags.join(" ").toLowerCase()
      : "";
    const label = `${nm} ${tags}`;
    const isRoad =
      label.includes("road") ||
      label.includes("street") ||
      label.includes("lane") ||
      label.includes("asphalt");
    if (!isRoad) return;

    if (obj.isInstancedMesh && isScannableWorldMesh(obj)) {
      obj.updateMatrixWorld(true);
      const geom = obj.geometry;
      let instSegs = 0;
      for (let i = 0; i < obj.count; i++) {
        obj.getMatrixAt(i, tmpInstanceMat);
        tmpWorldGeomMat.copy(obj.matrixWorld).multiply(tmpInstanceMat);
        instSegs += appendRoadFillFromGeometry(tmpWorldGeomMat, geom, out);
      }
      if (instSegs === 0) tryAppendRoadFromWorldFootprint(obj, out, false);
      return;
    }
    if (isScannableWorldMesh(obj)) {
      obj.updateMatrixWorld(true);
      if (appendRoadFillFromGeometry(obj.matrixWorld, obj.geometry, out) > 0) {
        return;
      }
    }
    tryAppendRoadFromWorldFootprint(obj, out, false);
  });
  return out;
}

function collectSurfaceRects() {
  const buildings = [];
  const lands = [];
  const scene = gameManager?.scene;
  if (!scene?.traverse) return { buildings, lands };

  scene.traverse(function (obj) {
    if (!isScannableWorldMesh(obj)) return;
    if (hasExcludedMinimapTagBranch(obj) || hasDedicatedMapMeshRootBranch(obj)) return;
    const nm = String(obj.name || "").toLowerCase();
    const tags = Array.isArray(obj.userData?.tags)
      ? obj.userData.tags.join(" ").toLowerCase()
      : "";
    const lbl = `${nm} ${tags}`;
    const isRoad =
      lbl.includes("road") ||
      lbl.includes("street") ||
      lbl.includes("lane") ||
      lbl.includes("asphalt");
    if (isRoad) return;

    if (!trySetBoxFromObject(obj)) return;
    const sx = Math.max(0.01, tmpBox.max.x - tmpBox.min.x);
    const sy = Math.max(0.01, tmpBox.max.y - tmpBox.min.y);
    const sz = Math.max(0.01, tmpBox.max.z - tmpBox.min.z);
    if (sx * sz < 1.0) return;

    const rect = {
      minX: tmpBox.min.x,
      maxX: tmpBox.max.x,
      minZ: tmpBox.min.z,
      maxZ: tmpBox.max.z,
    };

    const isLand =
      lbl.includes("park") ||
      lbl.includes("grass") ||
      lbl.includes("terrain") ||
      lbl.includes("land");
    const looksBuilding =
      sy > 1.2 ||
      lbl.includes("build") ||
      lbl.includes("house") ||
      lbl.includes("tower");
    if (isLand) lands.push(rect);
    else if (looksBuilding) buildings.push(rect);
  });
  return { buildings, lands };
}

function computeWorldBounds() {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;

  function include(x, z) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  for (let i = 0; i < staticMap.roads.length; i++) {
    const s = staticMap.roads[i];
    if (s.bounds) {
      const b = s.bounds;
      include(b.minX, b.minZ);
      include(b.maxX, b.maxZ);
    } else if (s.fillRect) {
      const fr = s.fillRect;
      include(fr.minX, fr.minZ);
      include(fr.maxX, fr.maxZ);
    } else {
      include(s.ax, s.az);
      include(s.bx, s.bz);
    }
  }
  for (let i = 0; i < staticMap.buildings.length; i++) {
    const b = staticMap.buildings[i];
    include(b.minX, b.minZ);
    include(b.maxX, b.maxZ);
  }
  for (let i = 0; i < staticMap.lands.length; i++) {
    const l = staticMap.lands[i];
    include(l.minX, l.minZ);
    include(l.maxX, l.maxZ);
  }
  for (let i = 0; i < staticMap.grass.length; i++) {
    const g = staticMap.grass[i];
    if (g.bounds) {
      const b = g.bounds;
      include(b.minX, b.minZ);
      include(b.maxX, b.maxZ);
    } else if (g.fillRect) {
      const fr = g.fillRect;
      include(fr.minX, fr.minZ);
      include(fr.maxX, fr.maxZ);
    } else {
      include(g.ax, g.az);
      include(g.bx, g.bz);
    }
  }
  for (let i = 0; i < staticMap.pins.length; i++) {
    const pin = staticMap.pins[i];
    include(pin.x, pin.z);
  }

  const p = getLocalPlayer();
  if (p) {
    p.getWorldPosition(tmpV3A);
    include(tmpV3A.x, tmpV3A.z);
  }

  if (
    !Number.isFinite(minX) ||
    !Number.isFinite(maxX) ||
    !Number.isFinite(minZ) ||
    !Number.isFinite(maxZ)
  ) {
    worldBounds.minX = -120;
    worldBounds.maxX = 120;
    worldBounds.minZ = -120;
    worldBounds.maxZ = 120;
    return;
  }

  const pad = 8;
  worldBounds.minX = minX - pad;
  worldBounds.maxX = maxX + pad;
  worldBounds.minZ = minZ - pad;
  worldBounds.maxZ = maxZ + pad;
}

// --- Player / camera state ---

function getDynamicState() {
  const playerPos = dynamicScratch.playerPos;
  const cameraPos = dynamicScratch.cameraPos;
  const localPlayer = getLocalPlayer();
  if (!localPlayer) return null;
  const isPlayerHidden = localPlayer.visible === false;
  let playerYaw = 0;
  let cameraYaw = 0;
  if (!isPlayerHidden) {
    localPlayer.getWorldPosition(playerPos);
    localPlayer.getWorldQuaternion(tmpQuat);
    tmpEuler.setFromQuaternion(tmpQuat, "YXZ");
    playerYaw = tmpEuler.y;
  }
  const cam = gameManager?.camera;
  if (cam) {
    cam.getWorldPosition(cameraPos);
    cam.getWorldQuaternion(tmpQuat);
    tmpEuler.setFromQuaternion(tmpQuat, "YXZ");
    cameraYaw = tmpEuler.y;
    // When player is hidden (e.g. inside a vehicle), use camera-followed actor as tracking source.
    if (isPlayerHidden) {
      playerPos.copy(cameraPos);
      playerYaw = cameraYaw;
    }
  } else {
    cameraPos.copy(playerPos);
    cameraYaw = playerYaw;
  }

  dynamicScratch.playerYaw = playerYaw;
  dynamicScratch.cameraYaw = cameraYaw;
  getRemotePlayers(localPlayer, dynamicScratch.remote);

  return dynamicScratch;
}

function getLocalPlayer() {
  if (gameManager?.player) return gameManager.player;
  return gameManager?.scene?.getObjectByName?.("Player") || null;
}

function getRemotePlayers(localPlayer, outArr) {
  outArr.length = 0;
  const scene = gameManager?.scene;
  const ms = gameManager?.multiplayerState;
  const localUuid = localPlayer?.uuid || "";
  remoteCacheRefreshTimer += 1;
  const shouldRefreshRemoteCache = remoteCacheRefreshTimer >= 120;
  if (shouldRefreshRemoteCache) {
    remoteCacheRefreshTimer = 0;
    remoteObjectCache.clear();
  }

  let players = null;
  if (ms && typeof ms.getPlayers === "function") {
    try {
      players = ms.getPlayers();
    } catch (e) {
      players = null;
    }
  }
  if (!players || typeof players.forEach !== "function" || !scene?.getObjectByProperty)
    return outArr;

  players.forEach(function (p, key) {
    if (outArr.length >= defaults.maxRemoteDots) return;
    const uuidFromKey = typeof key === "string" ? key : "";
    const uuid = p?.uuid || uuidFromKey;
    if (!uuid || uuid === localUuid) return;

    let obj = remoteObjectCache.get(uuid) || null;
    if (!obj || obj.uuid !== uuid || !obj.parent) {
      obj = scene.getObjectByProperty("uuid", uuid);
      if (obj) remoteObjectCache.set(uuid, obj);
      else remoteObjectCache.delete(uuid);
    }
    if (!obj || typeof obj.getWorldPosition !== "function") return;
    if (obj === localPlayer || (localUuid && obj.uuid === localUuid)) return;
    obj.getWorldPosition(tmpV3A);
    let entry = remoteEntryPool[outArr.length];
    if (!entry) {
      entry = { x: 0, z: 0 };
      remoteEntryPool.push(entry);
    }
    entry.x = tmpV3A.x;
    entry.z = tmpV3A.z;
    outArr.push(entry);
  });

  return outArr;
}

// --- Draw map ---

function drawMap(ctx, width, height, dynamic, isMini) {
  ctx.clearRect(0, 0, width, height);
  drawBackground(ctx, width, height, isMini);

  const player = dynamic.playerPos;
  const yaw = dynamic.playerYaw;
  const cameraYaw = dynamic.cameraYaw;
  const cameraMapHeading = isMini ? smoothedMiniHeading : cameraYaw;
  const useCameraOrientation = isMini
    ? defaults.rotationFollowsPlayer
    : defaults.modalMatchMinimapOrientation;
  const mapYaw = useCameraOrientation ? -cameraMapHeading : 0;
  const miniBasis = useCameraOrientation ? getMiniBasis(dynamic) : null;
  // Keep mini-map anchored on player so camera movement does not shift pointer position.
  const centerX = isMini
    ? player.x
    : Number.isFinite(modalCenterX)
      ? modalCenterX
      : (worldBounds.minX + worldBounds.maxX) * 0.5;
  const centerZ = isMini
    ? player.z
    : Number.isFinite(modalCenterZ)
      ? modalCenterZ
      : (worldBounds.minZ + worldBounds.maxZ) * 0.5;
  const viewRadius = isMini
    ? defaults.miniViewRadius
    : (modalViewRadiusCurrent ?? getWorldBaseRadius());
  worldToScreen(
    scrPlayer,
    player.x,
    player.z,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    viewRadius,
    miniBasis,
  );
  // Rotate arrow by player heading relative to camera-facing map basis.
  // Pointer follows camera-facing map orientation.
  const arrowYaw = 0;

  drawStaticAtlasToMap(
    ctx,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    isMini,
    viewRadius,
    miniBasis,
  );
  drawRemotePlayers(
    ctx,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    dynamic.remote,
    isMini,
    viewRadius,
    miniBasis,
  );
  drawTaggedPins(
    ctx,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    isMini,
    viewRadius,
    miniBasis,
  );
  drawPlayerArrow(
    ctx,
    scrPlayer.x,
    scrPlayer.y,
    isMini ? 11 : 15,
    isMini ? 19 : 26,
    arrowYaw,
  );
  if (defaults.showNorthMarker) {
    drawNorthMarker(ctx, width, height, mapYaw, isMini);
  }
}

function drawStaticAtlasToMap(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  isMini,
  viewRadius,
  miniBasis,
) {
  if (!staticAtlasCanvas || !staticAtlasMeta) {
    drawLands(ctx, width, height, centerX, centerZ, mapYaw, viewRadius, miniBasis);
    drawGrass(
      ctx,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      isMini,
      viewRadius,
      miniBasis,
    );
    if (roadSourceMode === "map-road") {
      drawRoads(
        ctx,
        width,
        height,
        centerX,
        centerZ,
        mapYaw,
        isMini,
        viewRadius,
        miniBasis,
      );
    }
    drawBuildings(
      ctx,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    if (roadSourceMode !== "map-road") {
      drawRoads(
        ctx,
        width,
        height,
        centerX,
        centerZ,
        mapYaw,
        isMini,
        viewRadius,
        miniBasis,
      );
    }
    return;
  }

  // Ensure projection coefficients match this current frame's map view.
  worldToScreen(tmpP2A, centerX, centerZ, width, height, centerX, centerZ, mapYaw, viewRadius, miniBasis);

  const pc = projectionCache;
  const m = staticAtlasMeta;
  const worldPerPxX = m.worldWidth / staticAtlasCanvas.width;
  const worldPerPxZ = m.worldHeight / staticAtlasCanvas.height;
  const a = pc.ax * worldPerPxX;
  const b = pc.bx * worldPerPxX;
  const c = -pc.az * worldPerPxZ;
  const d = -pc.bz * worldPerPxZ;
  const e = pc.ax * m.minX + pc.az * m.maxZ + pc.tx;
  const f = pc.bx * m.minX + pc.bz * m.maxZ + pc.ty;

  ctx.save();
  ctx.setTransform(a, b, c, d, e, f);
  ctx.drawImage(staticAtlasCanvas, 0, 0);
  ctx.restore();
}

// --- Pin assets & layer drawing ---

function getPinSvgByType(type) {
  switch (String(type || "").toLowerCase()) {
    case "hospital":
      return SVG_MAP_HOSPITAL;
    case "fuel":
      return SVG_MAP_FUEL;
    case "airport":
      return SVG_MAP_AIRPORT;
    default:
      return null;
  }
}

function getPinImageForType(type) {
  const key = String(type || "").toLowerCase();
  const existing = mapPinImageCache.get(key);
  if (existing) return existing;
  const attrIconRaw = mapPinAttributeIconRawByType.get(key) || null;
  if (attrIconRaw) {
    const img = new Image();
    mapPinImageCache.set(key, img);
    resolveMapPinIconUrl(attrIconRaw)
      .then(function (url) {
        if (!url) {
          mapPinImageCache.delete(key);
          return;
        }
        img.src = url;
      })
      .catch(function () {
        mapPinImageCache.delete(key);
      });
    return img;
  }
  mapPinImageCache.set(key, null);
  return null;
}

function drawTaggedPins(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  isMini,
  viewRadius,
  miniBasis,
) {
  if (!staticMap.pins.length) return;
  // Keep map icons equal to local player pointer scale.
  const iconSize = (isMini ? 19 : 26) * 2.1;
  const edgePad = iconSize * 0.5 + 2;
  for (let i = 0; i < staticMap.pins.length; i++) {
    const pin = staticMap.pins[i];
    if (viewRadius != null && !isMini) {
      const dx = pin.x - centerX;
      const dz = pin.z - centerZ;
      if (dx * dx + dz * dz > viewRadius * viewRadius * 1.2) continue;
    }
    worldToScreen(
      scrPin,
      pin.x,
      pin.z,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    if (isMini) {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const edgeR = Math.min(width, height) * 0.5 - edgePad;
      const vx = scrPin.x - cx;
      const vy = scrPin.y - cy;
      const d2 = vx * vx + vy * vy;
      const edgeR2 = edgeR * edgeR;
      if (d2 > edgeR2 && d2 > 1e-6) {
        const invLen = 1 / Math.sqrt(d2);
        scrPin.x = cx + vx * invLen * edgeR;
        scrPin.y = cy + vy * invLen * edgeR;
      }
    }
    const img = getPinImageForType(pin.type);
    if (img && img.complete) {
      ctx.drawImage(
        img,
        Math.round(scrPin.x - iconSize * 0.5),
        Math.round(scrPin.y - iconSize * 0.5),
        iconSize,
        iconSize,
      );
      continue;
    }
    // Fallback for unsupported/failed icon types.
    ctx.fillStyle = "#ffd54a";
    ctx.beginPath();
    ctx.arc(scrPin.x, scrPin.y, isMini ? 4.6 : 6.2, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.strokeStyle = "#1b1f25";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawBackground(ctx, w, h, isMini) {
  ctx.fillStyle = "#12161b";
  ctx.fillRect(0, 0, w, h);
}

function drawLands(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  viewRadius,
  miniBasis,
) {
  ctx.fillStyle = "#2b5532";
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < staticMap.lands.length; i++) {
    const l = staticMap.lands[i];
    if (
      viewRadius != null &&
      !isRectNearCenter(l, centerX, centerZ, viewRadius * 1.45)
    )
      continue;
    drawRectFootprint(
      ctx,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      l,
      viewRadius,
      miniBasis,
    );
  }
  ctx.globalAlpha = 1;
}

function drawBuildings(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  viewRadius,
  miniBasis,
) {
  ctx.fillStyle = "#e5e7ec";
  ctx.globalAlpha = 0.95;
  for (let i = 0; i < staticMap.buildings.length; i++) {
    const b = staticMap.buildings[i];
    if (
      viewRadius != null &&
      !isRectNearCenter(b, centerX, centerZ, viewRadius * 1.45)
    )
      continue;
    drawRectFootprint(
      ctx,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      b,
      viewRadius,
      miniBasis,
    );
  }
  ctx.globalAlpha = 1;
}

function drawRectFootprint(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  rect,
  viewRadius,
  miniBasis,
) {
  worldToScreen(
    scrRect[0],
    rect.minX,
    rect.minZ,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    viewRadius,
    miniBasis,
  );
  worldToScreen(
    scrRect[1],
    rect.maxX,
    rect.minZ,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    viewRadius,
    miniBasis,
  );
  worldToScreen(
    scrRect[2],
    rect.maxX,
    rect.maxZ,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    viewRadius,
    miniBasis,
  );
  worldToScreen(
    scrRect[3],
    rect.minX,
    rect.maxZ,
    width,
    height,
    centerX,
    centerZ,
    mapYaw,
    viewRadius,
    miniBasis,
  );
  ctx.beginPath();
  ctx.moveTo(scrRect[0].x, scrRect[0].y);
  ctx.lineTo(scrRect[1].x, scrRect[1].y);
  ctx.lineTo(scrRect[2].x, scrRect[2].y);
  ctx.lineTo(scrRect[3].x, scrRect[3].y);
  ctx.closePath();
  ctx.fill();
}

function drawGrass(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  isMini,
  viewRadius,
  miniBasis,
) {
  if (!staticMap.grass.length) return;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = defaults.grassColor;
  ctx.globalAlpha = 0.92;
  const minPx = isMini ? defaults.minRoadPxMini : defaults.minRoadPxFull;
  for (let i = 0; i < staticMap.grass.length; i++) {
    const r = staticMap.grass[i];
    if (
      viewRadius != null &&
      !isSegmentNearCenter(r, centerX, centerZ, viewRadius * 1.35)
    )
      continue;
    if (r.fillTris && r.fillTris.length >= 6) {
      ctx.fillStyle = defaults.grassColor;
      const ft = r.fillTris;
      for (let ti = 0; ti < ft.length; ti += 6) {
        worldToScreen(
          scrRoadTri[0],
          ft[ti],
          ft[ti + 1],
          width,
          height,
          centerX,
          centerZ,
          mapYaw,
          viewRadius,
          miniBasis,
        );
        worldToScreen(
          scrRoadTri[1],
          ft[ti + 2],
          ft[ti + 3],
          width,
          height,
          centerX,
          centerZ,
          mapYaw,
          viewRadius,
          miniBasis,
        );
        worldToScreen(
          scrRoadTri[2],
          ft[ti + 4],
          ft[ti + 5],
          width,
          height,
          centerX,
          centerZ,
          mapYaw,
          viewRadius,
          miniBasis,
        );
        ctx.beginPath();
        ctx.moveTo(scrRoadTri[0].x, scrRoadTri[0].y);
        ctx.lineTo(scrRoadTri[1].x, scrRoadTri[1].y);
        ctx.lineTo(scrRoadTri[2].x, scrRoadTri[2].y);
        ctx.closePath();
        ctx.fill();
      }
      continue;
    }
    if (r.fillRect) {
      ctx.fillStyle = defaults.grassColor;
      drawRectFootprint(
        ctx,
        width,
        height,
        centerX,
        centerZ,
        mapYaw,
        r.fillRect,
        viewRadius,
        miniBasis,
      );
      continue;
    }
    worldToScreen(
      scrRoadLine[0],
      r.ax,
      r.az,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    worldToScreen(
      scrRoadLine[1],
      r.bx,
      r.bz,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    const widthPx = Math.max(
      minPx,
      worldDistanceToPixels(
        r.widthWorld || defaults.defaultRoadWidthWorld,
        width,
        height,
        viewRadius,
      ),
    );
    ctx.fillStyle = defaults.grassColor;
    ctx.lineWidth = isMini ? widthPx * 0.9 : widthPx;
    ctx.beginPath();
    ctx.moveTo(scrRoadLine[0].x, scrRoadLine[0].y);
    ctx.lineTo(scrRoadLine[1].x, scrRoadLine[1].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRoads(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  isMini,
  viewRadius,
  miniBasis,
) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = defaults.roadColor;
  ctx.globalAlpha = 0.96;
  const minPx = isMini ? defaults.minRoadPxMini : defaults.minRoadPxFull;
  for (let i = 0; i < staticMap.roads.length; i++) {
    const r = staticMap.roads[i];
    if (
      viewRadius != null &&
      !isSegmentNearCenter(r, centerX, centerZ, viewRadius * 1.35)
    )
      continue;
    if (r.fillTris && r.fillTris.length >= 6) {
      ctx.fillStyle = defaults.roadColor;
      const ft = r.fillTris;
      for (let ti = 0; ti < ft.length; ti += 6) {
        worldToScreen(
          scrRoadTri[0],
          ft[ti],
          ft[ti + 1],
          width,
          height,
          centerX,
          centerZ,
          mapYaw,
          viewRadius,
          miniBasis,
        );
        worldToScreen(
          scrRoadTri[1],
          ft[ti + 2],
          ft[ti + 3],
          width,
          height,
          centerX,
          centerZ,
          mapYaw,
          viewRadius,
          miniBasis,
        );
        worldToScreen(
          scrRoadTri[2],
          ft[ti + 4],
          ft[ti + 5],
          width,
          height,
          centerX,
          centerZ,
          mapYaw,
          viewRadius,
          miniBasis,
        );
        ctx.beginPath();
        ctx.moveTo(scrRoadTri[0].x, scrRoadTri[0].y);
        ctx.lineTo(scrRoadTri[1].x, scrRoadTri[1].y);
        ctx.lineTo(scrRoadTri[2].x, scrRoadTri[2].y);
        ctx.closePath();
        ctx.fill();
      }
      continue;
    }
    if (r.fillRect) {
      ctx.fillStyle = defaults.roadColor;
      drawRectFootprint(
        ctx,
        width,
        height,
        centerX,
        centerZ,
        mapYaw,
        r.fillRect,
        viewRadius,
        miniBasis,
      );
      continue;
    }
    worldToScreen(
      scrRoadLine[0],
      r.ax,
      r.az,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    worldToScreen(
      scrRoadLine[1],
      r.bx,
      r.bz,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    const widthPx = Math.max(
      minPx,
      worldDistanceToPixels(
        r.widthWorld || defaults.defaultRoadWidthWorld,
        width,
        height,
        viewRadius,
      ),
    );
    // Render as a single solid road band (no lane-like inner styling).
    ctx.lineWidth = isMini ? widthPx * 0.9 : widthPx;
    ctx.beginPath();
    ctx.moveTo(scrRoadLine[0].x, scrRoadLine[0].y);
    ctx.lineTo(scrRoadLine[1].x, scrRoadLine[1].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRemotePlayers(
  ctx,
  width,
  height,
  centerX,
  centerZ,
  mapYaw,
  remotes,
  isMini,
  viewRadius,
  miniBasis,
) {
  ctx.fillStyle = defaults.remoteDotColor;
  // Keep remote dots noticeably smaller than the local player pointer.
  const dotRadius = isMini ? 4.4 : 6.0;
  for (let i = 0; i < remotes.length; i++) {
    const p = remotes[i];
    if (viewRadius != null && !isMini) {
      const dx = p.x - centerX;
      const dz = p.z - centerZ;
      if (dx * dx + dz * dz > viewRadius * viewRadius * 1.2) continue;
    }
    worldToScreen(
      scrRemote,
      p.x,
      p.z,
      width,
      height,
      centerX,
      centerZ,
      mapYaw,
      viewRadius,
      miniBasis,
    );
    if (isMini) {
      // keep off-range players pinned to minimap edge.
      const cx = width * 0.5;
      const cy = height * 0.5;
      const edgeR = Math.min(width, height) * 0.5 - (dotRadius + 3);
      const vx = scrRemote.x - cx;
      const vy = scrRemote.y - cy;
      const d2 = vx * vx + vy * vy;
      const edgeR2 = edgeR * edgeR;
      if (d2 > edgeR2 && d2 > 1e-6) {
        const invLen = 1 / Math.sqrt(d2);
        scrRemote.x = cx + vx * invLen * edgeR;
        scrRemote.y = cy + vy * invLen * edgeR;
      }
    }
    ctx.beginPath();
    ctx.arc(scrRemote.x, scrRemote.y, dotRadius, 0, Math.PI * 2, false);
    ctx.fill();
  }
}

function drawPlayerArrow(ctx, x, y, halfW, h, yaw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(yaw || 0);
  ctx.beginPath();
  // Sharp dart-like icon (more pointy than a simple triangle)
  ctx.moveTo(0, -h * 0.62); // tip
  ctx.lineTo(halfW * 0.62, h * 0.42); // right shoulder
  ctx.lineTo(halfW * 0.18, h * 0.22); // right inner
  ctx.lineTo(0, h * 0.56); // tail point
  ctx.lineTo(-halfW * 0.18, h * 0.22); // left inner
  ctx.lineTo(-halfW * 0.62, h * 0.42); // left shoulder
  ctx.closePath();
  ctx.fillStyle = defaults.playerArrowColor;
  ctx.fill();
  ctx.restore();
}

function drawNorthMarker(ctx, width, height, mapYaw, isMini) {
  const r = isMini ? 14 : 18;
  const ringR = Math.min(width, height) * 0.5 - (isMini ? 16 : 20);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const nx = Math.sin(-mapYaw);
  const nz = Math.cos(-mapYaw);
  const tx = cx + nx * ringR;
  const ty = cy - nz * ringR;

  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(tx, ty, isMini ? 13 : 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = isMini ? "bold 13px Arial" : "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", tx, ty);
}

// --- Projection, smoothing & helpers ---

function worldToScreen(out, x, z, w, h, cx, cz, mapYaw, viewRadius, miniBasis) {
  const pc = projectionCache;
  const miniForwardX = miniBasis ? miniBasis.forwardX : 0;
  const miniForwardZ = miniBasis ? miniBasis.forwardZ : 0;
  const miniRightX = miniBasis ? miniBasis.rightX : 0;
  const miniRightZ = miniBasis ? miniBasis.rightZ : 0;
  const sameProjection =
    pc.valid &&
    pc.w === w &&
    pc.h === h &&
    pc.cx === cx &&
    pc.cz === cz &&
    pc.mapYaw === mapYaw &&
    pc.viewRadius === viewRadius &&
    pc.miniBasisRef === miniBasis &&
    pc.miniForwardX === miniForwardX &&
    pc.miniForwardZ === miniForwardZ &&
    pc.miniRightX === miniRightX &&
    pc.miniRightZ === miniRightZ &&
    (typeof viewRadius === "number" && viewRadius > 0
      ? true
      : pc.worldMinX === worldBounds.minX &&
        pc.worldMaxX === worldBounds.maxX &&
        pc.worldMinZ === worldBounds.minZ &&
        pc.worldMaxZ === worldBounds.maxZ);

  if (!sameProjection) {
    pc.valid = true;
    pc.w = w;
    pc.h = h;
    pc.cx = cx;
    pc.cz = cz;
    pc.mapYaw = mapYaw;
    pc.viewRadius = viewRadius;
    pc.miniBasisRef = miniBasis;
    pc.miniForwardX = miniForwardX;
    pc.miniForwardZ = miniForwardZ;
    pc.miniRightX = miniRightX;
    pc.miniRightZ = miniRightZ;
    pc.worldMinX = worldBounds.minX;
    pc.worldMaxX = worldBounds.maxX;
    pc.worldMinZ = worldBounds.minZ;
    pc.worldMaxZ = worldBounds.maxZ;

    if (typeof viewRadius === "number" && viewRadius > 0) {
      pc.scale = Math.min(w, h) / (viewRadius * 2);
    } else {
      const worldWidth = Math.max(1, worldBounds.maxX - worldBounds.minX);
      const worldHeight = Math.max(1, worldBounds.maxZ - worldBounds.minZ);
      pc.scale = Math.min(w / worldWidth, h / worldHeight);
    }

    if (miniBasis) {
      const s = pc.scale;
      pc.ax = s * miniRightX;
      pc.az = s * miniRightZ;
      pc.bx = -s * miniForwardX;
      pc.bz = -s * miniForwardZ;
      pc.tx = w * 0.5 - s * (cx * miniRightX + cz * miniRightZ);
      pc.ty = h * 0.5 + s * (cx * miniForwardX + cz * miniForwardZ);
    } else {
      const s = pc.scale;
      const cos = Math.cos(mapYaw);
      const sin = Math.sin(mapYaw);
      pc.ax = s * cos;
      pc.az = -s * sin;
      pc.bx = -s * sin;
      pc.bz = -s * cos;
      pc.tx = w * 0.5 - s * (cx * cos - cz * sin);
      pc.ty = h * 0.5 + s * (cx * sin + cz * cos);
    }
  }

  out.x = projectionCache.ax * x + projectionCache.az * z + projectionCache.tx;
  out.y = projectionCache.bx * x + projectionCache.bz * z + projectionCache.ty;
  return out;
}

function getMiniBasis(_dynamic) {
  const cam = gameManager?.camera;
  if (!cam) return null;
  cam.getWorldDirection(tmpV3D);
  tmpV3D.y = 0;
  if (tmpV3D.lengthSq() < 1e-6) return null;
  tmpV3D.normalize();
  // Flip only horizontal axis (left/right) while preserving up/down.
  miniBasisScratch.rightX = -tmpV3D.z;
  miniBasisScratch.rightZ = tmpV3D.x;
  miniBasisScratch.forwardX = tmpV3D.x;
  miniBasisScratch.forwardZ = tmpV3D.z;
  return miniBasisScratch;
}

function updateSmoothState(deltaTime, dynamic) {
  const heading = dynamic?.cameraYaw ?? 0;
  lastCameraYaw = heading;
  if (!hasSmoothedMiniHeading) {
    smoothedMiniHeading = heading;
    hasSmoothedMiniHeading = true;
    return;
  }
  const t = Math.max(0, Math.min(1, deltaTime * defaults.headingSmoothing));
  smoothedMiniHeading = lerpAngle(smoothedMiniHeading, heading, t);
}

function updateModalZoom(deltaTime) {
  if (!isModalOpen) return;
  const base = getWorldBaseRadius();
  if (
    !Number.isFinite(modalViewRadiusCurrent) ||
    modalViewRadiusCurrent == null
  ) {
    modalViewRadiusCurrent = base;
  }
  if (
    !Number.isFinite(modalViewRadiusTarget) ||
    modalViewRadiusTarget == null
  ) {
    modalViewRadiusTarget = modalViewRadiusCurrent;
  }
  modalViewRadiusCurrent = clampModalViewRadiusValue(modalViewRadiusCurrent);
  modalViewRadiusTarget = clampModalViewRadiusValue(modalViewRadiusTarget);
  const t = Math.max(0, Math.min(1, deltaTime * 10.0));
  modalViewRadiusCurrent +=
    (modalViewRadiusTarget - modalViewRadiusCurrent) * t;
  modalViewRadiusCurrent = clampModalViewRadiusValue(modalViewRadiusCurrent);
}

function getWorldBaseRadius() {
  const worldWidth = Math.max(1, worldBounds.maxX - worldBounds.minX);
  const worldHeight = Math.max(1, worldBounds.maxZ - worldBounds.minZ);
  return Math.max(worldWidth, worldHeight) * 0.55;
}

function getModalMaxRadius() {
  const worldWidth = Math.max(1, worldBounds.maxX - worldBounds.minX);
  const worldHeight = Math.max(1, worldBounds.maxZ - worldBounds.minZ);
  const canvasW = Math.max(1, fullCanvas ? fullCanvas.width : 1);
  const canvasH = Math.max(1, fullCanvas ? fullCanvas.height : 1);
  const minDim = Math.max(1, Math.min(canvasW, canvasH));
  // Radius that fits current world bounds in modal canvas with slight visual margin.
  const fitRadiusX = (worldWidth * minDim) / (2 * canvasW);
  const fitRadiusZ = (worldHeight * minDim) / (2 * canvasH);
  const fitRadius = Math.max(fitRadiusX, fitRadiusZ);
  return Math.max(2, fitRadius * 1.02);
}

function clampModalViewRadiusValue(value) {
  const base = getWorldBaseRadius();
  const minR = base * defaults.modalZoomMinFactor;
  const maxR = Math.max(minR, getModalMaxRadius());
  return clamp(value, minR, maxR);
}

function lerpAngle(a, b, t) {
  const diff = wrapAngle(b - a);
  return a + diff * t;
}

function wrapAngle(rad) {
  let out = rad;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function worldDistanceToPixels(worldDistance, w, h, viewRadius) {
  if (typeof viewRadius === "number" && viewRadius > 0) {
    return (Math.min(w, h) / (viewRadius * 2)) * worldDistance;
  }
  const worldWidth = Math.max(1, worldBounds.maxX - worldBounds.minX);
  const worldHeight = Math.max(1, worldBounds.maxZ - worldBounds.minZ);
  const scale = Math.min(w / worldWidth, h / worldHeight);
  return worldDistance * scale;
}

function isRectNearCenter(rect, cx, cz, radius) {
  const nx = Math.max(rect.minX, Math.min(cx, rect.maxX));
  const nz = Math.max(rect.minZ, Math.min(cz, rect.maxZ));
  const dx = nx - cx;
  const dz = nz - cz;
  return dx * dx + dz * dz <= radius * radius;
}

function isSegmentNearCenter(seg, cx, cz, radius) {
  if (seg.bounds) {
    return isRectNearCenter(seg.bounds, cx, cz, radius);
  }
  if (seg.fillRect) {
    return isRectNearCenter(seg.fillRect, cx, cz, radius);
  }
  const ax = seg.ax - cx;
  const az = seg.az - cz;
  const bx = seg.bx - cx;
  const bz = seg.bz - cz;
  const abx = bx - ax;
  const abz = bz - az;
  const abLen2 = abx * abx + abz * abz;
  if (abLen2 <= 0.0001) {
    return ax * ax + az * az <= radius * radius;
  }
  const t = Math.max(0, Math.min(1, -(ax * abx + az * abz) / abLen2));
  const qx = ax + abx * t;
  const qz = az + abz * t;
  return qx * qx + qz * qz <= radius * radius;
}
