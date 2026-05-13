/**
 * STEM City — vehicle spawner (listens for stemcity:spawnVehicle { vehicleId }).
 * Prefers scene objects tagged per VEHICLE_TAG_BY_ID (clone + place in front of player); else prefab* attributes.
 * Optional: spawnDistance, spawnSearchRadius, spawnLateralStep, spawnForwardStep, clearanceRadius, groundRayTop,
 * minSeparationFromPlayer, minSeparationFromVehicles, spawnCooldownMs
 */

const script = this;

// -----------------------------------------------------------------------------
// Events and vehicle source mapping
// -----------------------------------------------------------------------------
const EVENT_SPAWN = "stemcity:spawnVehicle";
const EVENT_SPAWN_GATE = "stemcity:spawnGate";

const VEHICLE_TAG_BY_ID = {
	suv: "vehicle-suv",
	sedan: "vehicle-sedan",
	taxi: "vehicle-taxi",
	police: "vehicle-police",
	van: "vehicle-van",
	sportsSedan: "vehicle-sedan-sports",
	delivery: "vehicle-delivery",
	firetruck: "vehicle-firetruck",
};

const VEHICLE_PREFAB_KEYS = {
	suv: "prefabSuv",
	sedan: "prefabSedan",
	taxi: "prefabTaxi",
	police: "prefabPolice",
	van: "prefabVan",
	sportsSedan: "prefabSportsSedan",
	delivery: "prefabDelivery",
	firetruck: "prefabFiretruck",
};

const TAG_VEHICLE_TEMPLATE = "vehicle-template";
const templateRootsForIgnore = new Set();

const defaults = {
	spawnDistance: 6,
	spawnSearchRadius: 14,
	spawnLateralStep: 1.5,
	spawnForwardStep: 1.2,
	clearanceRadius: 2.35,
	groundRayTop: 80,
	minSeparationFromPlayer: 2.2,
	spawnCooldownMs: 5000,
};

// -----------------------------------------------------------------------------
// Runtime state and shared math objects
// -----------------------------------------------------------------------------
let gameManager = null;
let spawnToken = null;
let playerSpawnedByVehicleId = {};
let nextSpawnAllowedByVehicleId = {};
const raycaster = new THREE.Raycaster();
const _dummyCam = new THREE.PerspectiveCamera();
raycaster.camera = _dummyCam;

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _origin = new THREE.Vector3();
const _dir = new THREE.Vector3();
const spawnedRoots = [];

// -----------------------------------------------------------------------------
// Tag / template helpers
// -----------------------------------------------------------------------------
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

function hasTagOnBranch(obj, wantLower) {
	let cur = obj;
	while (cur) {
		const tags = getObjectTagsLower(cur);
		for (let i = 0; i < tags.length; i++) {
			if (tags[i] === wantLower) return true;
		}
		cur = cur.parent;
	}
	return false;
}

function findFirstObjectWithTag(scene, wantLower) {
	let found = null;
	if (!scene?.traverse || typeof wantLower !== "string") return null;
	const want = wantLower.trim().toLowerCase();
	scene.traverse(function (obj) {
		if (found || !obj) return;
		const tags = getObjectTagsLower(obj);
		for (let i = 0; i < tags.length; i++) {
			if (tags[i] === want) {
				found = obj;
				return;
			}
		}
	});
	return found;
}

function getAssetRootUnderScene(obj) {
	let root = obj;
	while (root && root.parent && root.parent.type !== "Scene") {
		root = root.parent;
	}
	return root || obj;
}

function registerTemplateRootForRays(obj) {
	const root = getAssetRootUnderScene(obj);
	if (root) templateRootsForIgnore.add(root);
}

function isUnderIgnoredTemplateRoot(obj) {
	let o = obj;
	while (o) {
		if (templateRootsForIgnore.has(o)) return true;
		o = o.parent;
	}
	return hasTagOnBranch(obj, TAG_VEHICLE_TEMPLATE);
}

// -----------------------------------------------------------------------------
// Script lifecycle
// -----------------------------------------------------------------------------
script.init = function (game) {
	gameManager = game;
	if (typeof EventBus !== "undefined" && EventBus.instance) {
		spawnToken = EventBus.instance.subscribe(EVENT_SPAWN, onSpawnRequest);
	}
};

script.dispose = function () {
	if (typeof EventBus !== "undefined" && EventBus.instance && spawnToken) {
		EventBus.instance.unsubscribe(spawnToken);
	}
	spawnToken = null;
	gameManager = null;
	playerSpawnedByVehicleId = {};
	nextSpawnAllowedByVehicleId = {};
	spawnedRoots.length = 0;
	templateRootsForIgnore.clear();
};

script.update = function () {};

// -----------------------------------------------------------------------------
// Event handling and validation
// -----------------------------------------------------------------------------
function emitSpawnGateForVehicle(vehicleId) {
	if (typeof EventBus === "undefined" || !EventBus.instance || !EventBus.instance.send) return;
	const nextAllowedAt = nextSpawnAllowedByVehicleId[vehicleId] || 0;
	try {
		EventBus.instance.send(EVENT_SPAWN_GATE, {
			vehicleId: vehicleId,
			nextAllowedAt: nextAllowedAt,
		});
	} catch (_e) {}
}

function onSpawnRequest(msg, data) {
	const payload = data && data.vehicleId != null ? data : msg;
	const id = payload && payload.vehicleId;
	if (!id || !gameManager) return;
	if (!isVehicleOwned(id)) return;
	void spawnVehicleById(String(id));
}

function isVehicleOwned(vehicleId) {
	const key = String(vehicleId || "");
	const set =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityOwnedVehicleIds")
			: null;
	if (!set || typeof set.has !== "function") return false;
	return set.has(key);
}

// -----------------------------------------------------------------------------
// Config and cleanup helpers
// -----------------------------------------------------------------------------
function readAttr(name, fallback) {
	const v = script.attributes && script.attributes[name];
	return v != null && v !== "" ? v : fallback;
}

function getPrefabForId(vehicleId) {
	const key = VEHICLE_PREFAB_KEYS[vehicleId];
	if (!key) return null;
	return readAttr(key, null);
}

function stripVehicleTagFromRoot(root, tagLower) {
	if (!root?.userData || !Array.isArray(root.userData.tags)) return;
	const want = tagLower.toLowerCase();
	root.userData.tags = root.userData.tags.filter(function (t) {
		return typeof t !== "string" || t.trim().toLowerCase() !== want;
	});
}

function getSpawnCooldownMs() {
	const n = Number(readAttr("spawnCooldownMs", defaults.spawnCooldownMs));
	return Number.isFinite(n) && n >= 0 ? n : defaults.spawnCooldownMs;
}

function disposeMeshUserData(root) {
	try {
		root.traverse(function (o) {
			if (!o) return;
			try {
				if (o.geometry) o.geometry.dispose();
				if (o.material) {
					if (Array.isArray(o.material)) {
						for (let m = 0; m < o.material.length; m++) {
							if (o.material[m] && o.material[m].dispose) o.material[m].dispose();
						}
					} else if (o.material.dispose) {
						o.material.dispose();
					}
				}
			} catch (_e2) {}
		});
	} catch (_e3) {}
}

function disposePlayerVehicleRoot(root) {
	if (!root) return;
	const ix = spawnedRoots.indexOf(root);
	if (ix >= 0) spawnedRoots.splice(ix, 1);
	try {
		if (typeof gameManager.removeObject === "function") {
			gameManager.removeObject(root);
		} else if (root.parent) {
			root.parent.remove(root);
		}
	} catch (_e) {}
	disposeMeshUserData(root);
}

function removePreviousSpawnOfVehicleId(vehicleId) {
	const prev = playerSpawnedByVehicleId[vehicleId];
	if (!prev) return;
	delete playerSpawnedByVehicleId[vehicleId];
	disposePlayerVehicleRoot(prev);
}

/**
 * Main spawn pipeline:
 * - validates cooldown
 * - resolves template/prefab
 * - computes clear spawn transform
 * - swaps previous spawned vehicle of same type
 */
async function spawnVehicleById(vehicleId) {
	const player = gameManager.player;
	const scene = gameManager.scene;
	if (!player || !scene) return;

	const cooldownMs = getSpawnCooldownMs();
	const now = Date.now();
	if (cooldownMs > 0) {
		const until = nextSpawnAllowedByVehicleId[vehicleId] || 0;
		if (now < until) {
			emitSpawnGateForVehicle(vehicleId);
			return;
		}
	}

	const tagName = VEHICLE_TAG_BY_ID[vehicleId];
	let instance = null;

	if (tagName) {
		const templateObj = findFirstObjectWithTag(scene, tagName);
		if (templateObj) {
			registerTemplateRootForRays(templateObj);
			try {
				instance = templateObj.clone(true);
			} catch (e) {
				console.warn("[StemCity Vehicle] clone(template) failed:", vehicleId, e);
			}
			if (instance) {
				stripVehicleTagFromRoot(instance, tagName);
				instance.userData = instance.userData || {};
				instance.userData.stemCitySpawnedVehicle = true;
				instance.userData.stemCityVehicleId = vehicleId;
			}
		}
	}

	if (!instance) {
		const prefab = getPrefabForId(vehicleId);
		if (!prefab) {
			console.warn(
				"[StemCity Vehicle] No scene object with tag",
				tagName || "(unknown)",
				"and no prefab attribute for:",
				vehicleId,
			);
			return;
		}
		const pm = gameManager.prefabManager;
		if (!pm || typeof pm.createPrefabInstance !== "function") {
			console.warn("[StemCity Vehicle] prefabManager.createPrefabInstance unavailable.");
			return;
		}
		try {
			instance = await pm.createPrefabInstance(prefab);
		} catch (e) {
			console.warn("[StemCity Vehicle] Failed to create prefab instance:", e);
			return;
		}
		if (!instance) return;
		instance.userData = instance.userData || {};
		instance.userData.stemCitySpawnedVehicle = true;
		instance.userData.stemCityVehicleId = vehicleId;
	}

	if (!instance) {
		console.warn("[StemCity Vehicle] Could not create instance for:", vehicleId);
		return;
	}

	const tf = computeSpawnTransform(player, scene);
	if (!tf) {
		console.warn("[StemCity Vehicle] Could not find a clear spawn position.");
		try {
			if (instance.parent) instance.parent.remove(instance);
		} catch (_e) {}
		return;
	}

	removePreviousSpawnOfVehicleId(vehicleId);

	instance.position.copy(tf.position);
	instance.rotation.set(0, tf.rotationY, 0);
	instance.updateMatrixWorld(true);

	try {
		await gameManager.addObject(instance, scene);
	} catch (e) {
		console.warn("[StemCity Vehicle] addObject failed:", e);
		if (instance.parent) instance.parent.remove(instance);
		return;
	}

	scheduleDisableNpcDriverAi(instance);
	spawnedRoots.push(instance);
	playerSpawnedByVehicleId[vehicleId] = instance;
	if (cooldownMs > 0) {
		nextSpawnAllowedByVehicleId[vehicleId] = Date.now() + cooldownMs;
	} else {
		delete nextSpawnAllowedByVehicleId[vehicleId];
	}
	emitSpawnGateForVehicle(vehicleId);
}

/** Cloned traffic templates may include npc-driver; disable via vehicle:disable_ai (see npc-driver.js). */
// -----------------------------------------------------------------------------
// AI behavior suppression for spawned traffic templates
// -----------------------------------------------------------------------------
function applyDisableNpcDriverAi(root) {
	const bm = gameManager.behaviorManager;
	if (!bm || !root) return;
	root.traverse(function (node) {
		if (!node) return;
		try {
			bm.sendEventToObjectBehaviors(node, "vehicle:disable_ai", null);
		} catch (_e) {}
	});
}

function scheduleDisableNpcDriverAi(root) {
	const run = function () {
		applyDisableNpcDriverAi(root);
	};
	if (typeof requestAnimationFrame !== "undefined") {
		requestAnimationFrame(function () {
			requestAnimationFrame(run);
		});
	} else {
		setTimeout(run, 50);
	}
	setTimeout(function () {
		applyDisableNpcDriverAi(root);
	}, 250);
}

// -----------------------------------------------------------------------------
// Spawn transform search and raycast-based collision checks
// -----------------------------------------------------------------------------
function computeSpawnTransform(player, scene) {
	const dist0 = Number(readAttr("spawnDistance", defaults.spawnDistance)) || defaults.spawnDistance;
	const searchR = Number(readAttr("spawnSearchRadius", defaults.spawnSearchRadius)) || defaults.spawnSearchRadius;
	const latStep = Number(readAttr("spawnLateralStep", defaults.spawnLateralStep)) || defaults.spawnLateralStep;
	const fwdStep = Number(readAttr("spawnForwardStep", defaults.spawnForwardStep)) || defaults.spawnForwardStep;

	player.getWorldPosition(_origin);
	player.getWorldDirection(_fwd);
	_fwd.y = 0;
	if (_fwd.lengthSq() < 1e-6) _fwd.set(0, 0, 1);
	else _fwd.normalize();

	_right.crossVectors(new THREE.Vector3(0, 1, 0), _fwd).normalize();

	const candidates = [];
	const maxRing = Math.ceil(searchR / Math.max(0.5, fwdStep));
	for (let ring = 0; ring <= maxRing; ring++) {
		const base = dist0 + ring * fwdStep;
		const lateralRange = ring === 0 ? [0] : [];
		if (ring > 0) {
			for (let s = -ring; s <= ring; s++) lateralRange.push(s * latStep);
		}
		for (let li = 0; li < lateralRange.length; li++) {
			const lateral = lateralRange[li] || 0;
			const x = _origin.x + _fwd.x * base + _right.x * lateral;
			const z = _origin.z + _fwd.z * base + _right.z * lateral;
			candidates.push({ x, z, ring });
		}
	}

	const rotationY = Math.atan2(_fwd.x, _fwd.z);

	// Pass 1: strict spawn validation.
	for (let i = 0; i < candidates.length; i++) {
		const c = candidates[i];
		const groundY = sampleGroundHeight(scene, player, c.x, c.z);
		if (groundY == null) continue;
		const pos = new THREE.Vector3(c.x, groundY + 0.05, c.z);
		if (pos.distanceTo(_origin) < defaults.minSeparationFromPlayer) continue;
		if (!isHorizontalDiskClear(scene, player, pos)) continue;
		if (!isSeparatedFromSpawnedVehicles(pos)) continue;
		return { position: pos, rotationY };
	}

	// Pass 2: relaxed fallback if dense geometry blocks strict horizontal rays.
	for (let i = 0; i < candidates.length; i++) {
		const c = candidates[i];
		const groundY = sampleGroundHeight(scene, player, c.x, c.z);
		if (groundY == null) continue;
		const pos = new THREE.Vector3(c.x, groundY + 0.05, c.z);
		if (pos.distanceTo(_origin) < defaults.minSeparationFromPlayer) continue;
		if (!isSeparatedFromSpawnedVehicles(pos)) continue;
		return { position: pos, rotationY };
	}

	// Last resort: place in front of player at current Y so spawn does not hard-fail.
	return {
		position: new THREE.Vector3(_origin.x + _fwd.x * dist0, _origin.y + 0.05, _origin.z + _fwd.z * dist0),
		rotationY,
	};
}

function sampleGroundHeight(scene, player, x, z) {
	const top = Number(readAttr("groundRayTop", defaults.groundRayTop)) || defaults.groundRayTop;
	raycaster.set(new THREE.Vector3(x, top, z), new THREE.Vector3(0, -1, 0));
	raycaster.far = top + 200;
	let hits;
	try {
		hits = raycaster.intersectObject(scene, true);
	} catch (_e) {
		return null;
	}
	for (let i = 0; i < hits.length; i++) {
		const h = hits[i];
		if (!h || !h.object) continue;
		if (shouldIgnoreForGroundRay(h.object, player)) continue;
		return h.point.y;
	}
	return null;
}

function shouldIgnoreForGroundRay(obj, player) {
	if (isUnderIgnoredTemplateRoot(obj)) return true;
	let o = obj;
	while (o) {
		if (o === player) return true;
		if (o.type && String(o.type).includes("Camera")) return true;
		if (o.layers && o.layers.isEnabled && !o.layers.isEnabled(0)) return true;
		o = o.parent;
	}
	return isLikelyUiOrHelper(obj);
}

function isLikelyUiOrHelper(obj) {
	let o = obj;
	while (o) {
		if (o.userData && (o.userData.isUI || o.userData.skipStemCitySpawnRay)) return true;
		o = o.parent;
	}
	return false;
}

function isHorizontalDiskClear(scene, player, center) {
	const clearance = Number(readAttr("clearanceRadius", defaults.clearanceRadius)) || defaults.clearanceRadius;
	const rayHeight = 0.85;
	const dirs = 12;
	for (let i = 0; i < dirs; i++) {
		const a = (i / dirs) * Math.PI * 2;
		_dir.set(Math.cos(a), 0, Math.sin(a));
		const o = new THREE.Vector3(center.x, center.y + rayHeight, center.z);
		raycaster.set(o, _dir);
		raycaster.far = clearance;
		let hits;
		try {
			hits = raycaster.intersectObject(scene, true);
		} catch (_e) {
			continue;
		}
		for (let j = 0; j < hits.length; j++) {
			const h = hits[j];
			if (!h || !h.object) continue;
			if (shouldIgnoreHorizontalHit(h.object, player)) continue;
			if (h.distance < clearance - 0.15) return false;
		}
	}
	return true;
}

function shouldIgnoreHorizontalHit(obj, player) {
	if (isUnderIgnoredTemplateRoot(obj)) return true;
	let o = obj;
	while (o) {
		if (o === player) return true;
		o = o.parent;
	}
	o = obj;
	while (o) {
		if (o.userData && o.userData.stemCitySpawnedVehicle) return true;
		if (o.isTrigger) return true;
		o = o.parent;
	}
	return isLikelyUiOrHelper(obj);
}

function isSeparatedFromSpawnedVehicles(pos) {
	const minD = Number(readAttr("minSeparationFromVehicles", 3.8)) || 3.8;
	for (let i = 0; i < spawnedRoots.length; i++) {
		const r = spawnedRoots[i];
		if (!r) continue;
		try {
			const p = new THREE.Vector3();
			r.getWorldPosition(p);
			if (p.distanceTo(pos) < minD) return false;
		} catch (_e) {}
	}
	return true;
}
