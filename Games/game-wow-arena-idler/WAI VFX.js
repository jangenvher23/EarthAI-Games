let game;
const activeVFX = [];
const projectilePool = [];
const POOL_SIZE = 10;

this.init = function(_game) {
  game = _game;

  // Initialize projectile pool
  for (let i = 0; i < POOL_SIZE; i++) {
    const geom = new THREE.SphereGeometry(0.15, 8, 8);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.8 });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.userData.isRuntimeOnly = true;
    mesh.visible = false;
    this.gameObject._internal.three.add(mesh);
    projectilePool.push(mesh);
  }

  this.lastVfxSignal = null;
  this.lastDmgSignal = null;
};

this.createAbilityVFX = function(trigger) {
  const { type, casterPos, targetPos, school, abilityName, onComplete } = trigger;

  switch (type) {
    case 'projectile':
      this.createProjectile(casterPos, targetPos, school, onComplete);
      break;
    case 'melee':
      this.createMeleeFlash(targetPos, school);
      break;
    case 'aoe':
      this.createAOERing(targetPos);
      break;
    case 'heal':
      this.createHealParticles(targetPos);
      break;
    case 'shield':
      this.createShield(targetPos);
      break;
    case 'cc':
      this.createCCIndicator(targetPos, abilityName);
      break;
  }
};

this.createProjectile = function(from, to, school, onComplete) {
  const proj = projectilePool.find(p => !p.visible);
  if (!proj) return;

  // School colors
  const colors = {
    arcane: 0x8800ff,
    fire: 0xff4400,
    frost: 0x00ddff,
    holy: 0xffee00,
    nature: 0x00ff44,
    shadow: 0x8800cc,
    physical: 0xcccccc
  };

  proj.position.copy(from);
  proj.material.color.setHex(colors[school] || 0xffffff);
  proj.visible = true;

  const duration = 0.6;
  const dir = new THREE.Vector3().subVectors(to, from);
  const dist = dir.length();
  dir.normalize();

  activeVFX.push({
    mesh: proj,
    startTime: game.app.clock.getElapsedTime(),
    duration,
    startPos: from.clone(),
    endPos: to.clone(),
    onComplete: () => { 
      proj.visible = false; 
      onComplete();
    }
  });
};

this.createMeleeFlash = function(pos, school) {
  const geom = new THREE.PlaneGeometry(0.5, 0.5);
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    opacity: 1.0,
    color: school === 'holy' ? 0xffee00 : 0xff8800
  });
  const flash = new THREE.Mesh(geom, mat);
  flash.position.copy(pos);
  flash.position.y += 1.0;
  flash.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(flash);

  activeVFX.push({
    mesh: flash,
    startTime: game.app.clock.getElapsedTime(),
    duration: 0.2,
    fadeOut: true,
    onComplete: () => {
      this.gameObject._internal.three.remove(flash);
      flash.geometry.dispose();
      flash.material.dispose();
    }
  });
};

this.createAOERing = function(pos) {
  const geom = new THREE.RingGeometry(0.7, 0.8, 16);
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    opacity: 0.6,
    color: 0xff0000,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(geom, mat);
  ring.position.copy(pos);
  ring.position.y = 0.05;
  ring.rotation.x = -Math.PI / 2;
  ring.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(ring);

  activeVFX.push({
    mesh: ring,
    startTime: game.app.clock.getElapsedTime(),
    duration: 0.8,
    expand: true,
    maxScale: 3.0,
    fadeOut: true,
    onComplete: () => {
      this.gameObject._internal.three.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
    }
  });
};

this.createHealParticles = function(pos) {
  const count = 5;
  for (let i = 0; i < count; i++) {
    const geom = new THREE.SphereGeometry(0.1, 6, 6);
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      opacity: 0.8,
      color: i % 2 === 0 ? 0x00ff44 : 0xffee00
    });
    const particle = new THREE.Mesh(geom, mat);
    particle.position.copy(pos);
    particle.position.x += (Math.random() - 0.5) * 0.5;
    particle.position.z += (Math.random() - 0.5) * 0.5;
    particle.userData.isRuntimeOnly = true;
    this.gameObject._internal.three.add(particle);

    activeVFX.push({
      mesh: particle,
      startTime: game.app.clock.getElapsedTime(),
      duration: 1.0,
      riseSpeed: 1.5,
      fadeOut: true,
      onComplete: () => {
        this.gameObject._internal.three.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
      }
    });
  }
};

this.createShield = function(pos) {
  const geom = new THREE.SphereGeometry(0.6, 16, 16);
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    opacity: 0.3,
    color: 0x00ddff,
    side: THREE.DoubleSide
  });
  const shield = new THREE.Mesh(geom, mat);
  shield.position.copy(pos);
  shield.position.y += 1.0;
  shield.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(shield);

  activeVFX.push({
    mesh: shield,
    startTime: game.app.clock.getElapsedTime(),
    duration: 0.5,
    fadeOut: true,
    onComplete: () => {
      this.gameObject._internal.three.remove(shield);
      shield.geometry.dispose();
      shield.material.dispose();
    }
  });
};

this.createCCIndicator = function(pos, abilityName) {
  const canvas = document.createElement('canvas'); // @check-ok
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffee00';
  ctx.font = 'bold 60px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('★', 64, 80);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteNodeMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.position.copy(pos);
  sprite.position.y += 2.0;
  sprite.scale.set(0.5, 0.5, 1);
  sprite.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(sprite);

  activeVFX.push({
    mesh: sprite,
    startTime: game.app.clock.getElapsedTime(),
    duration: 1.5,
    spin: true,
    fadeOut: true,
    onComplete: () => {
      this.gameObject._internal.three.remove(sprite);
      sprite.material.map.dispose();
      sprite.material.dispose();
    }
  });
};

this.createDamageNumber = function(data) {
  const { amount, position, type } = data;

  const canvas = document.createElement('canvas'); // @check-ok
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Color by type
  const colors = {
    damage: '#ff4444',
    heal: '#44ff44',
    crit: '#ffee00',
    cc: '#ffffff'
  };
  ctx.fillStyle = colors[type] || '#ffffff';
  ctx.font = type === 'crit' ? 'bold 64px Arial' : 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(amount.toString(), 128, 80);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteNodeMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.position.copy(position);
  sprite.position.y += 1.5;
  sprite.scale.set(1.0, 0.5, 1);
  sprite.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(sprite);

  activeVFX.push({
    mesh: sprite,
    startTime: game.app.clock.getElapsedTime(),
    duration: 1.5,
    riseSpeed: 0.8,
    fadeOut: true,
    onComplete: () => {
      this.gameObject._internal.three.remove(sprite);
      sprite.material.map.dispose();
      sprite.material.dispose();
    }
  });
};

this.update = function(dt) {
  const _dtCapped = Math.min(dt, 0.1);
  // Poll for VFX signals
  let vfxData = this.erth.store.get('wai_abilityVFX');
  if (vfxData && vfxData !== this.lastVfxSignal) {
    this.lastVfxSignal = vfxData;
    this.createAbilityVFX(vfxData);
    this.erth.store.set('wai_abilityVFX', null);
  }
  let dmgData = this.erth.store.get('wai_damageNumber');
  if (dmgData && dmgData !== this.lastDmgSignal) {
    this.lastDmgSignal = dmgData;
    this.createDamageNumber(dmgData);
    this.erth.store.set('wai_damageNumber', null);
  }

  const now = game.app.clock.getElapsedTime();

  for (let i = activeVFX.length - 1; i >= 0; i--) {
    const vfx = activeVFX[i];
    const elapsed = now - vfx.startTime;
    const progress = Math.min(elapsed / vfx.duration, 1.0);

    // Projectile movement
    if (vfx.startPos && vfx.endPos) {
      vfx.mesh.position.lerpVectors(vfx.startPos, vfx.endPos, progress);
    }

    // Rise effect
    if (vfx.riseSpeed) {
      vfx.mesh.position.y += vfx.riseSpeed * dt;
    }

    // Expansion
    if (vfx.expand) {
      const scale = 1.0 + (vfx.maxScale - 1.0) * progress;
      vfx.mesh.scale.set(scale, scale, scale);
    }

    // Spin
    if (vfx.spin) {
      vfx.mesh.rotation.z += dt * 3.0;
    }

    // Fade out
    if (vfx.fadeOut && vfx.mesh.material) {
      vfx.mesh.material.opacity = 1.0 - progress;
    }

    // Cleanup
    if (progress >= 1.0) {
      if (vfx.onComplete) vfx.onComplete();
      activeVFX.splice(i, 1);
    }
  }
};

this.dispose = function() {
  // Clean up active VFX
  activeVFX.forEach(vfx => {
    if (vfx.onComplete) vfx.onComplete();
  });
  activeVFX.length = 0;

  // Clean up pool
  projectilePool.forEach(proj => {
    proj.geometry.dispose();
    proj.material.dispose();
  });
  projectilePool.length = 0;
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
