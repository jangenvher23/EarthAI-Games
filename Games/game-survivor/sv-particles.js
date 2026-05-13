let game;
const particles = [];
let currentBiome = 1;
let animationTime = 0;

let leafGeometry, dustGeometry, snowGeometry, emberGeometry, ashGeometry, darkGeometry;

this.init = function(_game) {
  game = _game;

  leafGeometry = new THREE.PlaneGeometry(0.2, 0.25);
  dustGeometry = new THREE.SphereGeometry(0.05, 3, 3);
  snowGeometry = new THREE.SphereGeometry(0.07, 4, 4);
  emberGeometry = new THREE.SphereGeometry(0.1, 6, 6);
  ashGeometry = new THREE.SphereGeometry(0.06, 4, 4);
  darkGeometry = new THREE.SphereGeometry(0.08, 4, 4);

  const initialBiome = this.erth.store.get('sv_biome') || 1;
  createParticles.call(this, initialBiome);
};

function createParticles(biomeNumber) {
  clearParticles.call(this);
  currentBiome = biomeNumber;

  if (biomeNumber === 1) createWoodlandsParticles.call(this);
  else if (biomeNumber === 2) createDesertParticles.call(this);
  else if (biomeNumber === 3) createArcticParticles.call(this);
  else if (biomeNumber === 4) createVolcanicParticles.call(this);
  else if (biomeNumber === 5) createRosebudParticles.call(this);
}

function createWoodlandsParticles() {
  const count = this.attributes.particleCount;
  const leafColors = [0x66bb66, 0x55aa55, 0x77cc77, 0x88dd88];

  for (let i = 0; i < count; i++) {
    const color = leafColors[Math.floor(Math.random() * leafColors.length)];
    const material = new THREE.MeshBasicNodeMaterial({
      color: color,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });

    const particle = new THREE.Mesh(leafGeometry, material);
    particle.name = 'Particles.WoodlandsLeaf.' + i;
    particle.userData.isRuntimeOnly = true;

    particle.position.set(
      (Math.random() - 0.5) * 180,
      Math.random() * 25 + 3,
      (Math.random() - 0.5) * 180
    );
    particle.rotation.set(
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2
    );

    particle.userData.vx = (Math.random() - 0.5) * 0.4;
    particle.userData.vy = -0.08 - Math.random() * 0.08;
    particle.userData.vz = (Math.random() - 0.5) * 0.4;
    particle.userData.rotationSpeed = {
      x: (Math.random() - 0.5) * 1.5,
      y: (Math.random() - 0.5) * 1.5,
      z: (Math.random() - 0.5) * 1.5
    };
    particle.userData.swayPhase = Math.random() * Math.PI * 2;
    particle.userData.swaySpeed = 0.4 + Math.random() * 0.4;
    particle.userData.swayAmount = 1 + Math.random() * 1.5;
    particle.userData.baseOpacity = 0.6;

    this.gameObject._internal.three.add(particle);
    particles.push(particle);
  }
}

function createDesertParticles() {
  const count = this.attributes.particleCount;
  const sandColors = [0xd2b48c, 0xc19a6b, 0xdaa520, 0xf4a460];

  for (let i = 0; i < count; i++) {
    const color = sandColors[Math.floor(Math.random() * sandColors.length)];
    const baseOpacity = 0.3 + Math.random() * 0.2;

    const material = new THREE.MeshBasicNodeMaterial({
      color: color,
      transparent: true,
      opacity: baseOpacity
    });

    const particle = new THREE.Mesh(dustGeometry, material);
    particle.name = 'Particles.DesertDust.' + i;
    particle.userData.isRuntimeOnly = true;

    particle.position.set(
      (Math.random() - 0.5) * 180,
      Math.random() * 12 + 0.5,
      (Math.random() - 0.5) * 180
    );

    particle.userData.vx = 0.5 + Math.random() * 1.5;
    particle.userData.vy = (Math.random() - 0.5) * 0.2;
    particle.userData.vz = (Math.random() - 0.5) * 0.5;
    particle.userData.swayPhase = Math.random() * Math.PI * 2;
    particle.userData.swaySpeed = 1 + Math.random() * 1;
    particle.userData.swayAmount = 0.5 + Math.random() * 1;
    particle.userData.baseOpacity = baseOpacity;

    this.gameObject._internal.three.add(particle);
    particles.push(particle);
  }
}

function createArcticParticles() {
  const count = this.attributes.particleCount;
  const snowColors = [0xffffff, 0xf0f8ff, 0xe6f2ff];

  for (let i = 0; i < count; i++) {
    const color = snowColors[Math.floor(Math.random() * snowColors.length)];
    const material = new THREE.MeshBasicNodeMaterial({
      color: color,
      transparent: true,
      opacity: 0.7
    });

    const particle = new THREE.Mesh(snowGeometry, material);
    particle.name = 'Particles.ArcticSnow.' + i;
    particle.userData.isRuntimeOnly = true;

    particle.position.set(
      (Math.random() - 0.5) * 180,
      Math.random() * 35 + 8,
      (Math.random() - 0.5) * 180
    );

    particle.userData.vx = (Math.random() - 0.5) * 0.6;
    particle.userData.vy = -0.25 - Math.random() * 0.35;
    particle.userData.vz = (Math.random() - 0.5) * 0.6;
    particle.userData.swayPhase = Math.random() * Math.PI * 2;
    particle.userData.swaySpeed = 0.3 + Math.random() * 0.4;
    particle.userData.swayAmount = 0.5 + Math.random() * 1.5;
    particle.userData.baseOpacity = 0.7;

    this.gameObject._internal.three.add(particle);
    particles.push(particle);
  }
}

function createVolcanicParticles() {
  const count = this.attributes.particleCount;
  const ashColors = [0x3a3a3a, 0x2a2a2a, 0x4a4a4a];
  const emberColors = [0xff4400, 0xff6600, 0xff8800];

  for (let i = 0; i < count; i++) {
    const isEmber = Math.random() < 0.3;
    const colors = isEmber ? emberColors : ashColors;
    const color = colors[Math.floor(Math.random() * colors.length)];

    const geometry = isEmber ? emberGeometry : ashGeometry;

    const material = isEmber
      ? new THREE.MeshStandardNodeMaterial({
          color: color,
          transparent: true,
          opacity: 0.7,
          emissive: new THREE.Color(color),
          emissiveIntensity: 0.6,
          roughness: 0.5,
          metalness: 0.3
        })
      : new THREE.MeshBasicNodeMaterial({
          color: color,
          transparent: true,
          opacity: 0.4
        });

    const particle = new THREE.Mesh(geometry, material);
    particle.name = isEmber ? 'Particles.VolcanicEmber.' + i : 'Particles.VolcanicAsh.' + i;
    particle.userData.isRuntimeOnly = true;

    particle.position.set(
      (Math.random() - 0.5) * 180,
      Math.random() * 20 + 0.5,
      (Math.random() - 0.5) * 180
    );

    particle.userData.vx = (Math.random() - 0.5) * 0.3;
    particle.userData.vy = isEmber ? (0.2 + Math.random() * 0.4) : (-0.1 - Math.random() * 0.2);
    particle.userData.vz = (Math.random() - 0.5) * 0.3;
    particle.userData.swayPhase = Math.random() * Math.PI * 2;
    particle.userData.swaySpeed = 0.5 + Math.random() * 0.5;
    particle.userData.swayAmount = 0.8 + Math.random() * 1.2;
    particle.userData.isEmber = isEmber;
    particle.userData.baseOpacity = isEmber ? 0.7 : 0.4;
    particle.userData.pulseSpeed = isEmber ? (2 + Math.random() * 2) : 0;

    this.gameObject._internal.three.add(particle);
    particles.push(particle);
  }
}

function createRosebudParticles() {
  const count = this.attributes.particleCount;
  const darkColors = [0x1a0a15, 0x220e1a, 0x150815, 0x0a0508];

  for (let i = 0; i < count; i++) {
    const color = darkColors[Math.floor(Math.random() * darkColors.length)];
    const baseOpacity = 0.4 + Math.random() * 0.2;

    const material = new THREE.MeshBasicNodeMaterial({
      color: color,
      transparent: true,
      opacity: baseOpacity
    });

    const particle = new THREE.Mesh(darkGeometry, material);
    particle.name = 'Particles.RosebudDark.' + i;
    particle.userData.isRuntimeOnly = true;

    particle.position.set(
      (Math.random() - 0.5) * 180,
      Math.random() * 20 + 1,
      (Math.random() - 0.5) * 180
    );

    particle.userData.vx = (Math.random() - 0.5) * 0.3;
    particle.userData.vy = 0.05 + Math.random() * 0.15;
    particle.userData.vz = (Math.random() - 0.5) * 0.3;
    particle.userData.swayPhase = Math.random() * Math.PI * 2;
    particle.userData.swaySpeed = 0.4 + Math.random() * 0.4;
    particle.userData.swayAmount = 0.8 + Math.random() * 1.2;
    particle.userData.baseOpacity = baseOpacity;

    this.gameObject._internal.three.add(particle);
    particles.push(particle);
  }
}

function clearParticles() {
  for (let i = 0; i < particles.length; i++) {
    const particle = particles[i];
    this.gameObject._internal.three.remove(particle);
    if (particle.material) particle.material.dispose();
  }
  particles.length = 0;
}

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  const newBiome = this.erth.store.get('sv_biome');
  if (newBiome !== undefined && newBiome !== currentBiome) {
    createParticles.call(this, newBiome);
  }

  animationTime += deltaTime;

  for (let i = 0; i < particles.length; i++) {
    const particle = particles[i];
    const ud = particle.userData;

    particle.position.x += ud.vx * deltaTime;
    particle.position.y += ud.vy * deltaTime;
    particle.position.z += ud.vz * deltaTime;

    const sway = Math.sin(animationTime * ud.swaySpeed + ud.swayPhase);
    particle.position.x += sway * ud.swayAmount * deltaTime;

    if (ud.rotationSpeed) {
      particle.rotation.x += ud.rotationSpeed.x * deltaTime;
      particle.rotation.y += ud.rotationSpeed.y * deltaTime;
      particle.rotation.z += ud.rotationSpeed.z * deltaTime;
    }

    // Ember pulse
    if (currentBiome === 4 && ud.isEmber && ud.pulseSpeed > 0) {
      const pulse = 0.5 + Math.sin(animationTime * ud.pulseSpeed) * 0.5;
      particle.material.opacity = ud.baseOpacity * pulse;
      if (particle.material.emissiveIntensity !== undefined) {
        particle.material.emissiveIntensity = 0.3 + pulse * 0.5;
      }
    }

    // Bounds reset
    if (currentBiome === 1) {
      if (particle.position.y < 0) {
        particle.position.y = 25 + Math.random() * 5;
        particle.position.x = (Math.random() - 0.5) * 180;
        particle.position.z = (Math.random() - 0.5) * 180;
      }
    } else if (currentBiome === 2) {
      if (particle.position.x > 90 || particle.position.x < -90) {
        particle.position.x = -90 + Math.random() * 20;
        particle.position.z = (Math.random() - 0.5) * 180;
        particle.position.y = Math.random() * 12 + 0.5;
      }
      if (particle.position.y < 0) particle.position.y = 0.5;
      else if (particle.position.y > 15) particle.position.y = Math.random() * 5;
    } else if (currentBiome === 3) {
      if (particle.position.y < 0) {
        particle.position.y = 35 + Math.random() * 8;
        particle.position.x = (Math.random() - 0.5) * 180;
        particle.position.z = (Math.random() - 0.5) * 180;
      }
    } else if (currentBiome === 4) {
      if (ud.isEmber) {
        if (particle.position.y > 25) {
          particle.position.y = 0.5 + Math.random() * 2;
          particle.position.x = (Math.random() - 0.5) * 180;
          particle.position.z = (Math.random() - 0.5) * 180;
        }
      } else {
        if (particle.position.y < 0) {
          particle.position.y = 18 + Math.random() * 5;
          particle.position.x = (Math.random() - 0.5) * 180;
          particle.position.z = (Math.random() - 0.5) * 180;
        }
      }
    } else if (currentBiome === 5) {
      if (particle.position.y > 25) {
        particle.position.y = 1 + Math.random() * 2;
        particle.position.x = (Math.random() - 0.5) * 180;
        particle.position.z = (Math.random() - 0.5) * 180;
      }
    }

    // General horizontal bounds
    const px = particle.position.x;
    const pz = particle.position.z;
    if (px > 90 || px < -90 || pz > 90 || pz < -90) {
      particle.position.x = (Math.random() - 0.5) * 180;
      particle.position.z = (Math.random() - 0.5) * 180;
    }

    // Distance fade
    const dx = particle.position.x;
    const dz = particle.position.z;
    const distSq = dx * dx + dz * dz;

    if (distSq > 5625) {
      const dist = Math.sqrt(distSq);
      const fadeProgress = Math.min((dist - 75) / 15, 1);
      particle.material.opacity = ud.baseOpacity * (1 - fadeProgress);
    } else {
      particle.material.opacity = ud.baseOpacity;
    }
  }
};

this.dispose = function() {
  clearParticles.call(this);

  if (leafGeometry) leafGeometry.dispose();
  if (dustGeometry) dustGeometry.dispose();
  if (snowGeometry) snowGeometry.dispose();
  if (emberGeometry) emberGeometry.dispose();
  if (ashGeometry) ashGeometry.dispose();
  if (darkGeometry) darkGeometry.dispose();
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
