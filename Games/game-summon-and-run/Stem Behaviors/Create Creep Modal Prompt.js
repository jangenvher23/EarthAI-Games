class Root extends UIKit.Container {
    constructor(renderer, properties, initialClasses, config) {
        const useNodeMaterial = "backend" in renderer;
        const renderContext = config?.renderContext
            ? { ...config.renderContext, useNodeMaterial }
            : { requestFrame: () => { }, useNodeMaterial };

        super(properties, initialClasses, {
            ...config,
            renderContext,
        });
    }
}

let game;
let object;

let root;
let mainContainer = undefined;
const position = new THREE.Vector3();
this.init = function init(_game) {
    game = _game;
    UIKitPointerEvents.initialize(game);

    position.copy(this.attributes.indicatorPosition)
};

let objRoot = new THREE.Object3D();
this.onStart = function onStart() {
    object = this.target;
    root = new Root(game.app.renderer, {
        sizeX: 2,
        sizeY: 0.3,
        pixelSize: 0.01,
        anchorX: "center",
        anchorY: "middle",
    });

    mainContainer = new UIKit.Container({
        width: 180,
        height: 36,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: 0x0e0401, // #0e0401ff
        borderWidth: 2,
        borderRadius: 12,
    });

    const textContainer = new UIKit.Container({
        width: '100%',
        backgroundColor: 0x240d06, // #240d06ff
        borderRadius: 10,
        zIndex: 5,
    });
    mainContainer.add(textContainer);

    const miniTextContainer = new UIKit.Container({
        width: 32,
        height: 32,
        backgroundColor: 0x42302d, // #42302d69
        borderRadius: 10,
        zIndex: 5,
    });
    textContainer.add(miniTextContainer);

    const eText = new UIKit.Text({
        text: 'E',
        fontSize: 30,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        zIndex: 15,
        paddingLeft: 20,
    });
    miniTextContainer.add(eText);

    const mainText = new UIKit.Text({
        text: 'TO SUMMON',
        fontSize: 20,
        color: 'white',
        textAlign: 'center',
        zIndex: 15,
        paddingLeft: 10,
    });
    textContainer.add(mainText);

    root.add(mainContainer);
    object.add(objRoot);
    objRoot.position.copy(position);
    objRoot.add(root);
    UIKitPointerEvents.registerRoot(root);
};

this.update = function update(deltaTime) {
    UIKitPointerEvents.update(deltaTime);
    objRoot.lookAt(game.camera.position);
};

this.dispose = function dispose() {
    if (mainContainer) {
        UIKitPointerEvents.unregisterRoot(mainContainer);
        mainContainer.removeFromParent();
        mainContainer.dispose();
        mainContainer = null;
    }
    UIKitPointerEvents.deinitialize();
};