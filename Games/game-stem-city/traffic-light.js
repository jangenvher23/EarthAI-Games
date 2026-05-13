const script = this;

// Traffic light — controls two groups of waypoints with green / yellow / red phases.
//
// Attributes:
//   waypointGroupA  : string[]  UUIDs of waypoints. Green during green phase, blocked otherwise.
//   waypointGroupB  : string[]  UUIDs of waypoints. Green during red phase, blocked otherwise.
//   greenDuration   : number    Seconds in green phase  (default 5)
//   yellowDuration  : number    Seconds in yellow phase (default 1.5) — all groups blocked
//   redDuration     : number    Seconds in red phase    (default 5)
//
// Cycle: green → yellow → red → yellow → green → ...
// During yellow: ALL waypoints in both groups are locked.
//
// Each waypoint receives a 'waypoint:set_locked' event and has userData.waypointLocked set directly.

const defaults = {
    greenDuration:  5.0,
    yellowDuration: 1.5,
    redDuration:    5.0,
    debugLights:    false,
};

const COLOR_GREEN  = 0x00dd44;
const COLOR_YELLOW = 0xffcc00;
const COLOR_RED    = 0xff2200;

// Phase indices
const PHASE_GREEN  = 0;
const PHASE_YELLOW = 1;
const PHASE_RED    = 2;
const PHASE_YELLOW2 = 3;

let gameManager = null;
let elapsed = 0;
let phase = PHASE_GREEN;

// Resolved waypoint targets (THREE.Object3D) for each group
let groupA = []; // unlocked on green
let groupB = []; // unlocked on red

// Debug spheres — one per group, positioned near the traffic light object
let debugSphereA = null;
let debugSphereB = null;
// Debug lines — from each sphere to its waypoints
let debugLinesA = []; // { line, mat }[]
let debugLinesB = [];

// region — helpers

function getDurations() {
    const green  = Number(script.attributes?.greenDuration)  || defaults.greenDuration;
    const yellow = Number(script.attributes?.yellowDuration) || defaults.yellowDuration;
    const red    = Number(script.attributes?.redDuration)    || defaults.redDuration;
    return { green, yellow, red };
}

function resolveWaypointTargets(uuids) {
    if (!Array.isArray(uuids) || uuids.length === 0) return [];
    const result = [];
    for (const uuid of uuids) {
        const obj = gameManager.scene.getObjectByProperty('uuid', uuid);
        if (obj) result.push(obj);
    }
    return result;
}

function setLocked(targets, locked) {
    for (const target of targets) {
        target.userData.waypointLocked = locked;
        if (gameManager?.behaviorManager) {
            gameManager.behaviorManager.sendEventToObjectBehaviors(target, 'waypoint:set_locked', { locked });
        }
    }
}

function createDebugSpheres() {
    const geo = new THREE.SphereGeometry(0.3, 8, 6);
    const matA = new THREE.MeshBasicMaterial({ color: COLOR_GREEN, depthTest: false });
    const matB = new THREE.MeshBasicMaterial({ color: COLOR_RED,   depthTest: false });
    debugSphereA = new THREE.Mesh(geo, matA);
    debugSphereB = new THREE.Mesh(geo.clone(), matB);

    // Position A left, B right relative to the traffic light object
    const worldPos = new THREE.Vector3();
    script.target.getWorldPosition(worldPos);
    debugSphereA.position.set(worldPos.x - 0.8, worldPos.y + 2.5, worldPos.z);
    debugSphereB.position.set(worldPos.x + 0.8, worldPos.y + 2.5, worldPos.z);

    gameManager.sceneHelpers.add(debugSphereA);
    gameManager.sceneHelpers.add(debugSphereB);

    // Draw lines from each sphere to all waypoints in its group
    const sphereWorldA = new THREE.Vector3();
    const sphereWorldB = new THREE.Vector3();
    debugSphereA.getWorldPosition(sphereWorldA);
    debugSphereB.getWorldPosition(sphereWorldB);
    debugLinesA = createGroupLines(sphereWorldA, groupA, COLOR_GREEN);
    debugLinesB = createGroupLines(sphereWorldB, groupB, COLOR_RED);
}

function createGroupLines(fromWorldPos, targets, color) {
    const result = [];
    const THICKNESS = 0.08;
    for (const target of targets) {
        const toWorldPos = new THREE.Vector3();
        target.getWorldPosition(toWorldPos);

        const dir = new THREE.Vector3().subVectors(toWorldPos, fromWorldPos);
        const length = dir.length();
        if (length < 0.001) continue;

        const geo = new THREE.CylinderGeometry(THICKNESS, THICKNESS, length, 6);
        const mat = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.85 });
        const mesh = new THREE.Mesh(geo, mat);

        // Position at midpoint, orient along dir
        const midWorld = new THREE.Vector3().addVectors(fromWorldPos, toWorldPos).multiplyScalar(0.5);
        mesh.position.copy(gameManager.sceneHelpers.worldToLocal(midWorld));
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());

        gameManager.sceneHelpers.add(mesh);
        result.push({ line: mesh, mat });
    }
    return result;
}

function updateDebugSpheres(currentPhase) {
    if (!debugSphereA || !debugSphereB) return;
    let colorA, colorB;
    switch (currentPhase) {
        case PHASE_GREEN:   colorA = COLOR_GREEN;  colorB = COLOR_RED;   break;
        case PHASE_YELLOW:
        case PHASE_YELLOW2: colorA = COLOR_YELLOW; colorB = COLOR_YELLOW; break;
        case PHASE_RED:     colorA = COLOR_RED;    colorB = COLOR_GREEN; break;
    }
    debugSphereA.material.color.setHex(colorA);
    debugSphereB.material.color.setHex(colorB);
    for (const { mat } of debugLinesA) mat.color.setHex(colorA);
    for (const { mat } of debugLinesB) mat.color.setHex(colorB);
}

function disposeDebugSpheres() {
    for (const sphere of [debugSphereA, debugSphereB]) {
        if (!sphere) continue;
        gameManager.sceneHelpers.remove(sphere);
        sphere.geometry.dispose();
        sphere.material.dispose();
    }
    debugSphereA = null;
    debugSphereB = null;

    for (const { line, mat } of [...debugLinesA, ...debugLinesB]) {
        gameManager.sceneHelpers.remove(line);
        line.geometry.dispose();
        mat.dispose();
    }
    debugLinesA = [];
    debugLinesB = [];
}

function applyPhase(currentPhase) {
    switch (currentPhase) {
        case PHASE_GREEN:
            setLocked(groupA, false);
            setLocked(groupB, true);
            break;
        case PHASE_YELLOW:
        case PHASE_YELLOW2:
            setLocked(groupA, true);
            setLocked(groupB, true);
            break;
        case PHASE_RED:
            setLocked(groupA, true);
            setLocked(groupB, false);
            break;
    }
    updateDebugSpheres(currentPhase);
}

function advancePhase() {
    const { green, yellow, red } = getDurations();
    const phaseDurations = [green, yellow, red, yellow];
    elapsed -= phaseDurations[phase];
    phase = (phase + 1) % 4;
    applyPhase(phase);
}

// region — lifecycle

script.init = function(game) {
    gameManager = game;
    elapsed = 0;
    phase = PHASE_GREEN;

    groupA = resolveWaypointTargets(script.attributes?.waypointGroupA);
    groupB = resolveWaypointTargets(script.attributes?.waypointGroupB);

    if (script.attributes?.debugLights ?? defaults.debugLights) {
        createDebugSpheres();
    }

    applyPhase(phase);
};

script.update = function(deltaTime) {
    elapsed += deltaTime;

    const { green, yellow, red } = getDurations();
    const phaseDurations = [green, yellow, red, yellow];

    while (elapsed >= phaseDurations[phase]) {
        advancePhase();
    }
};

script.dispose = function() {
    // Unlock everything so NPC drivers are not stuck after scene stop
    setLocked(groupA, false);
    setLocked(groupB, false);
    groupA = [];
    groupB = [];
    disposeDebugSpheres();
};
