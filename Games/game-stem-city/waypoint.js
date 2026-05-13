const script = this;

// --- ИГРА ---

script.onStart = function() {
    const system = script.erth.store.get('WaypointSystem');
    if (system) {
        system.registerWaypoint(script);
    } else {
        console.warn('[Waypoint] WaypointSystem not found on start');
    }
};

script.onAttributesUpdated = function() {
    const system = script.erth.store.get('WaypointSystem');
    if (system) system.updateWaypointGroup(script);
};

script.onStop = function() {
    const system = script.erth.store.get('WaypointSystem');
    if (system) system.unregisterWaypoint(script);
    script.target.userData.waypointLocked = false;
};

script.onEvent = function(msg, data) {
    if (msg === 'waypoint:set_locked') {
        script.target.userData.waypointLocked = Boolean(data?.locked);
    }
};

// --- РЕДАКТОР (только визуал) ---

const tempPos = new THREE.Vector3();
let editorLastPos = null;

script.onEditorAdded = function() {
    const viz = script.erth.store.get('WaypointEditorViz');
    if (viz) {
        const notifyChanged = () => script.onEditorAttributesUpdated?.();
        viz.registerWaypoint(script.target.uuid, script.target, script.attributes, notifyChanged);
    }
};

script.onEditorRemoved = function() {
    const viz = script.erth.store.get('WaypointEditorViz');
    if (viz) viz.unregisterWaypoint(script.target.uuid);
    editorLastPos = null;
};

script.onEditorAttributesUpdated = function() {
    const viz = script.erth.store.get('WaypointEditorViz');
    if (viz) viz.updateWaypoint(script.target.uuid, script.target, script.attributes);
};

script.onEditorUpdate = function() {
    if (!script.target) return;

    script.target.getWorldPosition(tempPos);
    if (!editorLastPos) {
        editorLastPos = tempPos.clone();
        return;
    }

    if (editorLastPos.distanceToSquared(tempPos) > 0.001) {
        editorLastPos.copy(tempPos);
        const viz = script.erth.store.get('WaypointEditorViz');
        if (viz) viz.updateWaypoint(script.target.uuid, script.target, script.attributes);
    }
};
