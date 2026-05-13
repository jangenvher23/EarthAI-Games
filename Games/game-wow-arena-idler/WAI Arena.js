let game;

this.init = function(_game) {
  game = _game;

  // Arena dimensions from source TERRAIN constants
  this.TERRAIN = {
    groundLevel: 0,
    platformHeight: 0.6,
    platformRadius: 4,
    bridgeHeight: 5,
    bridgeWidth: 10,
    bridgeLength: 30,
    rampWidth: 10,
    rampLength: 12
  };

  this.meshes = [];
  this.pillars = [];
};

this.onStart = async function() {
  await this.createArena();
};

this.createArena = async function() {
  const parent = this.gameObject._internal.three;

  // Floor - Deep abyss beneath the bridge
  const floorGeo = new THREE.CircleGeometry(40, 32);
  const floorMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(0x1a1a1a),
    metalness: 0.1,
    roughness: 0.9
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -5;
  floor.receiveShadow = true;
  floor.userData.isRuntimeOnly = true;
  parent.add(floor);
  this.meshes.push(floor);

  // Main Bridge - Central spine
  const bridgeGeo = new THREE.BoxGeometry(
    this.TERRAIN.bridgeLength,
    1,
    this.TERRAIN.bridgeWidth
  );
  const bridgeMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(0x4a4035),
    metalness: 0.2,
    roughness: 0.8
  });
  const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
  bridge.position.y = this.TERRAIN.bridgeHeight - 0.5;
  bridge.receiveShadow = true;
  bridge.castShadow = true;
  bridge.userData.isRuntimeOnly = true;
  parent.add(bridge);
  this.meshes.push(bridge);

  // Ramps
  const rampGeo = new THREE.BoxGeometry(
    this.TERRAIN.rampLength,
    1,
    this.TERRAIN.rampWidth
  );

  // Left Ramp
  const leftRamp = new THREE.Mesh(rampGeo, bridgeMat);
  leftRamp.position.set(
    -(this.TERRAIN.bridgeLength / 2 + this.TERRAIN.rampLength / 2),
    this.TERRAIN.bridgeHeight / 2 - 0.5,
    0
  );
  leftRamp.rotation.z = Math.atan2(this.TERRAIN.bridgeHeight, this.TERRAIN.rampLength);
  leftRamp.receiveShadow = true;
  leftRamp.castShadow = true;
  leftRamp.userData.isRuntimeOnly = true;
  parent.add(leftRamp);
  this.meshes.push(leftRamp);

  // Right Ramp
  const rightRamp = new THREE.Mesh(rampGeo, bridgeMat);
  rightRamp.position.set(
    this.TERRAIN.bridgeLength / 2 + this.TERRAIN.rampLength / 2,
    this.TERRAIN.bridgeHeight / 2 - 0.5,
    0
  );
  rightRamp.rotation.z = -Math.atan2(this.TERRAIN.bridgeHeight, this.TERRAIN.rampLength);
  rightRamp.receiveShadow = true;
  rightRamp.castShadow = true;
  rightRamp.userData.isRuntimeOnly = true;
  parent.add(rightRamp);
  this.meshes.push(rightRamp);

  // Ground platforms at each end
  const platformGeo = new THREE.CircleGeometry(this.TERRAIN.platformRadius, 32);

  // Left Platform
  const leftPlatform = new THREE.Mesh(platformGeo, bridgeMat);
  leftPlatform.rotation.x = -Math.PI / 2;
  leftPlatform.position.set(
    -(this.TERRAIN.bridgeLength / 2 + this.TERRAIN.rampLength),
    this.TERRAIN.platformHeight,
    0
  );
  leftPlatform.receiveShadow = true;
  leftPlatform.userData.isRuntimeOnly = true;
  parent.add(leftPlatform);
  this.meshes.push(leftPlatform);

  // Right Platform
  const rightPlatform = new THREE.Mesh(platformGeo, bridgeMat);
  rightPlatform.rotation.x = -Math.PI / 2;
  rightPlatform.position.set(
    this.TERRAIN.bridgeLength / 2 + this.TERRAIN.rampLength,
    this.TERRAIN.platformHeight,
    0
  );
  rightPlatform.receiveShadow = true;
  rightPlatform.userData.isRuntimeOnly = true;
  parent.add(rightPlatform);
  this.meshes.push(rightPlatform);

  // Pillars (4 positions from source)
  const pillarPositions = [
    { x: -8, z: 5 },
    { x: -8, z: -5 },
    { x: 8, z: 5 },
    { x: 8, z: -5 }
  ];

  const largeAsset = this.getAttribute("LargePillarAsset");
  const smallAsset = this.getAttribute("SmallPillarAsset");
  if (largeAsset || smallAsset) {
    for (let pi = 0; pi < pillarPositions.length; pi++) {
      const pos = pillarPositions[pi];
      const asset = (pi < 4 && largeAsset) ? largeAsset : (smallAsset || largeAsset);
      try {
        const pillar = await this.erth.asset.model.createInstance(asset);
        pillar.position.set(pos.x, this.TERRAIN.bridgeHeight - 5, pos.z);
        pillar.scale.set(6, 6, 6);

        // Enable shadows on pillar meshes
        pillar._internal.three.traverse(node => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
          }
        });

        await this.erth.scene.addObject(pillar, this.gameObject);
        this.pillars.push(pillar);
      } catch (e) {
        console.warn("Failed to load pillar:", e);
      }
    }

    this.erth.store.set('wai_pillars', this.pillars);
  }

  // Spectator rocks around arena perimeter
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const distance = 25;
    const rockGroup = new THREE.Group();
    rockGroup.position.set(
      Math.cos(angle) * distance,
      0,
      Math.sin(angle) * distance
    );
    rockGroup.userData.isRuntimeOnly = true;

    // Rock base
    const rockSize = 2 + Math.random() * 1.5;
    const rockGeo = new THREE.DodecahedronGeometry(rockSize, 0);
    const rockMat = new THREE.MeshStandardNodeMaterial({
      color: new THREE.Color(0x2a2520),
      metalness: 0.1,
      roughness: 0.95
    });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.castShadow = true;
    rock.receiveShadow = true;
    rockGroup.add(rock);

    // Simple spectator figures
    const spectatorCount = Math.floor(Math.random() * 4) + 2;
    for (let j = 0; j < spectatorCount; j++) {
      const spectator = new THREE.Group();
      const localAngle = (j / spectatorCount) * Math.PI * 2;
      spectator.position.set(
        Math.cos(localAngle) * rockSize * 0.6,
        rockSize * 0.8,
        Math.sin(localAngle) * rockSize * 0.6
      );

      // Body
      const bodyGeo = new THREE.CapsuleGeometry(0.1, 0.3, 4, 8);
      const bodyMat = new THREE.MeshStandardNodeMaterial({
        color: new THREE.Color(0x4a3a2a)
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = true;
      spectator.add(body);

      // Head
      const headGeo = new THREE.SphereGeometry(0.15, 8, 8);
      const head = new THREE.Mesh(headGeo, bodyMat);
      head.position.y = 0.3;
      head.castShadow = true;
      spectator.add(head);

      rockGroup.add(spectator);
    }

    parent.add(rockGroup);
    this.meshes.push(rockGroup);
  }

  // Arena ring boundary
  const ringGeo = new THREE.RingGeometry(35, 37, 64);
  const ringMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(0x3a3030),
    metalness: 0.3,
    roughness: 0.7
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.1;
  ring.receiveShadow = true;
  ring.userData.isRuntimeOnly = true;
  parent.add(ring);
  this.meshes.push(ring);
};

this.onEditorAdded = function() {
  // Preview stubs - create simple placeholder geometry
  const parent = this.gameObject._internal.three;

  const previewGeo = new THREE.BoxGeometry(30, 1, 6);
  const previewMat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(0x4a4035),
    wireframe: true
  });
  const preview = new THREE.Mesh(previewGeo, previewMat);
  preview.position.y = 5;
  preview.userData.isRuntimeOnly = true;
  parent.add(preview);
  this.meshes.push(preview);
};

this.onEditorDispose = function() {
  this.dispose();
};

this.dispose = function() {
  // Dispose all created meshes
  this.meshes.forEach(mesh => {
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
    if (mesh.parent) mesh.parent.remove(mesh);
  });
  this.meshes = [];

  // Pillars are GameObjects managed by scene
  this.pillars = [];
};
