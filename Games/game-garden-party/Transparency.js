let isTransparent = false;
this.init = function (_game) {
  isTransparent = this.attributes.isTransparent;
}

this.onStart = function () {
  const object = this.target;
  let material;

  object.traverse(o => {
    if (!material && o.material) {
      material = o.material;
    }
  });

  material.transparent = isTransparent;
  material.aoMapIntensity = 0;
}