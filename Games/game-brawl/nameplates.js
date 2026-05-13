class Root extends UIKit.Container {
    constructor(renderer, properties, initialClasses, config) {
        var useNodeMaterial = renderer && ('backend' in renderer);
        var renderContext = (config && config.renderContext)
            ? Object.assign({}, config.renderContext, { useNodeMaterial: useNodeMaterial })
            : { requestFrame: function () {}, useNodeMaterial: useNodeMaterial };
        super(properties, initialClasses, Object.assign({}, config || {}, { renderContext: renderContext }));
    }
}

var game;
var scene = null;
var playerName = 'Player';
var nameplatesByUuid = new Map();
var openLobbyToken = null;
var startMatchToken = null;
var scanTimer = 0;
var _worldPosTmp = (typeof THREE !== 'undefined') ? new THREE.Vector3() : null;

function getDisplayName(obj, isPlayer) {
    if (!obj) return isPlayer ? 'Player' : 'Bot';
    if (obj.userData && obj.userData.displayName) return String(obj.userData.displayName);
    if (obj.userData && obj.userData.name) return String(obj.userData.name);
    if (!isPlayer && obj.userData && obj.userData.botIndex != null) return 'Bot ' + String(obj.userData.botIndex + 1);
    if (obj.name) return String(obj.name);
    return isPlayer ? 'Player' : 'Bot';
}

function getResolvedPlayerName() {
    if (playerName && playerName !== 'Player') return playerName;
    var p = game && game.player;
    if (p && p.userData) {
        if (p.userData.displayName) return String(p.userData.displayName).trim() || 'Player';
        if (p.userData.name) return String(p.userData.name).trim() || 'Player';
    }
    var su = typeof globalThis !== 'undefined' && globalThis.sessionUser;
    if (su && (su.name || su.username)) return String(su.name || su.username).trim() || 'Player';
    var ms = game && game.multiplayerState;
    if (ms && typeof ms.getPlayerData === 'function') {
        var stored = ms.getPlayerData('PlayerName');
        if (stored && String(stored).trim()) return String(stored).trim();
    }
    return playerName || 'Player';
}

function getDisplayNameForPlayerObject(obj) {
    if (!game || !obj) return 'Player';
    if (obj === game.player) return getResolvedPlayerName();
    var ms = game.multiplayerState;
    if (ms && typeof ms.getPlayers === 'function' && obj.uuid) {
        var players = ms.getPlayers();
        if (players && typeof players.forEach === 'function') {
            var name = null;
            players.forEach(function (p, sid) {
                if (p && p.uuid === obj.uuid && p.data && typeof p.data.get === 'function') {
                    var n = p.data.get('PlayerName');
                    if (n != null && String(n).trim()) name = String(n).trim();
                }
            });
            if (name) return name;
        }
    }
    return getDisplayName(obj, true);
}

function updatePlayerNameplateText() {
    nameplatesByUuid.forEach(function (data) {
        if (!data.isPlayer || !data.obj || !data.textNode || typeof data.textNode.setProperties !== 'function') return;
        var display = getDisplayNameForPlayerObject(data.obj);
        data.textNode.setProperties({ text: display });
    });
}

function addNameplateTo(obj, isPlayer) {
    if (!obj || !obj.uuid || (obj.userData && obj.userData.isTemplate)) return;
    if (nameplatesByUuid.has(obj.uuid)) return;

    var nameText = isPlayer ? getDisplayNameForPlayerObject(obj) : getDisplayName(obj, false);
    var objRoot = new THREE.Object3D();
    var root = new Root(game.app.renderer, {
        sizeX: 2,
        sizeY: 0.3,
        pixelSize: 0.01,
        anchorX: 'center',
        anchorY: 'middle',
        transformTranslateY: -80,
        depthTest: false,
        '*': {
            depthTest: false,
        },
    });

    var txt = new UIKit.Text({
        positionType: 'absolute',
        text: nameText,
        fontSize: 32,
        color: 'white',
        textAlign: 'center',
        positionLeft: 0,
        positionRight: 0,
        positionTop: 0,
        positionBottom: 0,
    });

    root.add(txt);
    objRoot.add(root);
    objRoot.position.set(0, 0, 0);
    scene.add(objRoot);
    UIKitPointerEvents.registerRoot(root);

    nameplatesByUuid.set(obj.uuid, { objRoot: objRoot, root: root, obj: obj, textNode: txt, isPlayer: isPlayer });
}

function scanForBots() {
    if (!scene || !scene.traverse) return;
    scene.traverse(function (obj) {
        if (!obj || !obj.userData || obj.userData.isTemplate) return;
        if (obj.userData.botIndex == null) return;
        if (obj.userData.team !== 'blue' && obj.userData.team !== 'red') return;
        addNameplateTo(obj, false);
    });
}

function scanForRemotePlayers() {
    var ms = game && game.multiplayerState;
    if (!ms || typeof ms.getPlayers !== 'function' || !scene) return;
    var players = ms.getPlayers();
    if (!players || typeof players.forEach !== 'function') return;
    var myUuid = game.player && game.player.uuid;
    var getByUuid = scene.getObjectByProperty && typeof scene.getObjectByProperty === 'function';
    if (!getByUuid) return;
    players.forEach(function (p, sid) {
        if (!p || !p.uuid || p.uuid === myUuid) return;
        if (nameplatesByUuid.has(p.uuid)) return;
        var sceneObj = scene.getObjectByProperty('uuid', p.uuid);
        if (sceneObj) addNameplateTo(sceneObj, true);
    });
}

this.init = function init(_game) {
    game = _game;
    scene = _game.scene;
    UIKitPointerEvents.initialize(game);
};

this.onStart = function onStart() {
    if (typeof EventBus !== 'undefined' && EventBus.instance) {
        openLobbyToken = EventBus.instance.subscribe('brawl:openLobby', function (msg, data) {
            if (data && data.name != null) playerName = String(data.name).trim() || 'Player';
            if (data && data.playerName != null) playerName = String(data.playerName).trim() || 'Player';
            updatePlayerNameplateText();
        });
        startMatchToken = EventBus.instance.subscribe('brawl:startMatch', function (msg, data) {
            if (data && data.playerName != null) playerName = String(data.playerName).trim() || 'Player';
            if (data && data.name != null) playerName = String(data.name).trim() || 'Player';
            updatePlayerNameplateText();
        });
    }

    var playerObj = (game && game.player) || null;
    if (!playerObj && scene && scene.getObjectByName) playerObj = scene.getObjectByName('PlayerSphere') || scene.getObjectByName('Player');
    if (playerObj) addNameplateTo(playerObj, true);

    scanForBots();
    scanForRemotePlayers();
};

this.update = function update(deltaTime) {
    UIKitPointerEvents.update(deltaTime);

    scanTimer += deltaTime;
    if (scanTimer >= 1) {
        scanTimer = 0;
        scanForBots();
        scanForRemotePlayers();
        updatePlayerNameplateText();
    }

    nameplatesByUuid.forEach(function (data) {
        if (!data.objRoot || !data.obj || !game || !game.camera) return;
        var obj = data.obj;
        if (obj.getWorldPosition && _worldPosTmp) {
            obj.getWorldPosition(_worldPosTmp);
            data.objRoot.position.copy(_worldPosTmp);
        } else {
            data.objRoot.position.copy(obj.position);
        }
        data.objRoot.lookAt(game.camera.position);
    });
};

this.dispose = function dispose() {
    if (typeof EventBus !== 'undefined' && EventBus.instance) {
        if (openLobbyToken != null) { EventBus.instance.unsubscribe(openLobbyToken); openLobbyToken = null; }
        if (startMatchToken != null) { EventBus.instance.unsubscribe(startMatchToken); startMatchToken = null; }
    }
    nameplatesByUuid.forEach(function (data) {
        if (data.root) {
            UIKitPointerEvents.unregisterRoot(data.root);
            data.root.removeFromParent();
            data.root.dispose();
        }
        if (data.objRoot && data.objRoot.parent) data.objRoot.parent.remove(data.objRoot);
    });
    nameplatesByUuid.clear();
    UIKitPointerEvents.deinitialize();
};
