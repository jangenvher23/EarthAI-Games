let hairMap = new Map();
let hatMap = new Map();

let game;
let scene;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
    scene = _game.scene;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    const hairGroup = scene.getObjectByProperty('uuid', this.attributes.hairGroup);

    storePartsToMap(hairGroup, hairMap);
    globalThis.getAvatarPart = getAvatarPart;
}

function findFirstMesh(object) {
  if (object instanceof THREE.Mesh) return object;

  for (const child of object.children) {
    const result = findFirstMesh(child);
    if (result) return result;
  }

  return null;
}

function storePartsToMap(partsGroup, partsMap) {
    for (let i = 0; i < partsGroup.children.length; i++) {
        const part = partsGroup.children[i];

        const meshPart = findFirstMesh(part);
        if (!meshPart)
            continue;

        const geo = meshPart.geometry;
        const mat = meshPart.material;

        mat.transparent = true;
        mat.opacity = 1;

        partsMap.set(part.name, {
            geometry: geo,
            material: mat
        });
    }

    while (partsGroup.children.length > 0) {
         const part = partsGroup.children[0];
        
        scene.remove(part);
        game.removeObject(part);
    }
}

function getAvatarPart(partId, type) {   
    let partMap = undefined;
    switch (type) {
        case "hair":
            partMap = hairMap;
            break;
    }

    if (!partMap)
        return undefined;

    return partMap.get(partId);
}