this.init = function (_game) { }

this.onAdded = function () {
  object = this.target;

  const textureImg = this.attributes.texture;
  const tilingX = this.attributes.tilingX;
  const tilingY = this.attributes.tilingY;
  const roughness = this.attributes.roughness;
  const metallic = this.attributes.metallic;

  const disposeOldTexture = this.attributes.disposeOldTexture;

  const textureLoader = new THREE.TextureLoader();
  const texture = textureLoader.load(textureImg);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(tilingX, tilingY);

  let mesh;
  object.traverse(o => {
    if (o.isMesh) {
      mesh = o;
      return;
    }
  });

  if (disposeOldTexture) {

    const _material = mesh.material;
    disposeTexture(_material.map);
    _material.map = undefined;

    disposeTexture(_material.aoMap);
    _material.aoMap = undefined;

    disposeTexture(_material.normalMap);
    _material.normalMap = undefined;
    
    _material.needsUpdate = true;
  }

  const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: roughness, metallic: metallic });
  mesh.material.dispose();
  mesh.material = mat;

}

function disposeTexture(texture) {
  if (texture) {
    texture.dispose();
  }
}