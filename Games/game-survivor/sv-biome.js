let game;

const BIOMES = {
  1: { name: 'Woodlands', fog: 0x8fd9b6, ground: 0x46a55a, ambientIntensity: 0.74, dirIntensity: 1.25, dirColor: 0xfff6d9, fogNear: 40, fogFar: 148, exposure: 1.08 },
  2: { name: 'Desert', fog: 0xf0ca8f, ground: 0xca9950, ambientIntensity: 0.8, dirIntensity: 1.42, dirColor: 0xffe0b0, fogNear: 46, fogFar: 158, exposure: 1.12 },
  3: { name: 'Arctic', fog: 0xc6e1fa, ground: 0xe4f1ff, ambientIntensity: 0.65, dirIntensity: 1.15, dirColor: 0xf3fbff, fogNear: 40, fogFar: 150, exposure: 1.05 },
  4: { name: 'Volcanic', fog: 0x4a1d1a, ground: 0x3a1b16, ambientIntensity: 0.5, dirIntensity: 1.02, dirColor: 0xff8a4a, fogNear: 30, fogFar: 112, exposure: 1.0 },
  5: { name: 'Rosebud', fog: 0xc798b4, ground: 0xb57ca1, ambientIntensity: 0.7, dirIntensity: 1.16, dirColor: 0xffdcf2, fogNear: 38, fogFar: 140, exposure: 1.08 }
};

this.init = function(_game) {
  game = _game;

  this.currentBiome = 0;
  this.groundMesh = null;
  this.ambientLight = null;
  this.dirLight = null;

  this.findSceneObjects();

  const initial = this.erth.store.get('sv_biome') || 1;
  this.applyBiome(initial);
};

this.findSceneObjects = function() {
  const sceneRoot = game && game.scene ? game.scene : null;
  if (!sceneRoot || typeof sceneRoot.traverse !== 'function') return;

  sceneRoot.traverse(function(child) {
    if (child.isMesh && child.geometry) {
      const geo = child.geometry;
      if (geo.type === 'PlaneGeometry' || geo.type === 'BoxGeometry') {
        if (child.scale.x >= 50 || (geo.parameters && geo.parameters.width >= 50)) {
          if (!this.groundMesh) {
            this.groundMesh = child;
          }
        }
      }
    }
    if (child.isAmbientLight && !this.ambientLight) {
      this.ambientLight = child;
    }
    if (child.isDirectionalLight && !this.dirLight) {
      this.dirLight = child;
    }
  }.bind(this));
};

this.applyBiome = function(biomeIndex) {
  const biome = BIOMES[biomeIndex];
  if (!biome) return;

  this.currentBiome = biomeIndex;

  const scene = game.scene;

  if (scene.fog) {
    scene.fog.color.setHex(biome.fog);
    scene.fog.near = biome.fogNear || 40;
    scene.fog.far = biome.fogFar || 120;
  } else {
    scene.fog = new THREE.Fog(biome.fog, biome.fogNear || 40, biome.fogFar || 120);
  }

  scene.background = new THREE.Color(biome.fog);

  if (this.groundMesh && this.groundMesh.material) {
    this.groundMesh.material.color.setHex(biome.ground);
    if (typeof this.groundMesh.material.roughness === 'number') {
      this.groundMesh.material.roughness = biome.name === 'Arctic' ? 0.72 : 0.9;
    }
    if (typeof this.groundMesh.material.metalness === 'number') {
      this.groundMesh.material.metalness = biome.name === 'Arctic' ? 0.08 : 0.02;
    }
    if (typeof this.groundMesh.material.emissive !== 'undefined') {
      this.groundMesh.material.emissive = new THREE.Color(biome.ground).multiplyScalar(0.06);
    }
    if (typeof this.groundMesh.material.emissiveIntensity === 'number') {
      this.groundMesh.material.emissiveIntensity = 0.16;
    }
  }

  if (this.ambientLight) {
    this.ambientLight.intensity = biome.ambientIntensity;
  }

  if (this.dirLight) {
    this.dirLight.intensity = biome.dirIntensity;
    this.dirLight.color.setHex(biome.dirColor);
  }

  if (game && game.renderer && typeof game.renderer.toneMappingExposure === 'number') {
    game.renderer.toneMappingExposure = biome.exposure || 1.0;
  }
};

this.onEditorAdded = function() {};

this.onEditorDispose = function() {};

this.update = function(dt) {
  const newBiome = this.erth.store.get('sv_biome');
  if (newBiome && newBiome !== this.currentBiome) {
    this.applyBiome(newBiome);
  }
};

this.dispose = function() {
};
