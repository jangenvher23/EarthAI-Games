let game;

const BOSS_CONFIGS = {
  1: { name: "Ancient Treant",     hp: 250, color: 0x228b22, weaponUnlock: "thornWhip" },
  2: { name: "Sand Emperor",       hp: 300, color: 0xdaa520, weaponUnlock: "dustStorm" },
  3: { name: "Glacier Colossus",   hp: 350, color: 0x4169e1, weaponUnlock: "frostNova" },
  4: { name: "Magma Behemoth",     hp: 400, color: 0xff4500, weaponUnlock: "lavaStream" },
  5: { name: "Void Archon",        hp: 500, color: 0x8b008b, weaponUnlock: "voidPulse" }
};

this.init = function(_game) {
  game = _game;
  this.boss = null;
  this.projectiles = [];
  this.attackTimer = 0;
  this.currentAttack = null;
  this.nextShot = null;
  this.slamExecuted = false;
  this.chargeTarget = null;
  this.chargeHitApplied = false;
  this.bossDefeating = false;
  this.bossDeathToken = 0;
};

function createBossNameSprite(label) {
  const canvas = document.createElement('canvas'); // @check-ok
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = 'bold 52px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#0b1018';
  ctx.lineWidth = 10;
  ctx.fillStyle = '#ffd77d';
  ctx.strokeText(label || 'BOSS', 256, 64);
  ctx.fillText(label || 'BOSS', 256, 64);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteNodeMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.name = 'Boss.NameSprite';
  sprite.scale.set(5.2, 1.2, 1);
  sprite.userData.isRuntimeOnly = true;
  return sprite;
}

this.onStart = function() {
  const bossActive = this.erth.store.get('sv_bossActive');
  if (bossActive && !this.boss) {
    this.spawnBoss();
  }
};

this.update = function(dt) {
  const bossActive = this.erth.store.get('sv_bossActive');

  if (bossActive && !this.boss) {
    this.spawnBoss();
  }

  if (this.boss) {
    if (!this.bossDefeating) {
      this.updateBoss(dt);
      this.updateProjectiles(dt);
    }
    this.checkDamage();
  }

  if (!bossActive && this.boss && !this.bossDefeating) {
    this.cleanupBoss();
  }
};

this.spawnBoss = function() {
  const biome = this.erth.store.get('sv_biome') || 1;
  const cfg = BOSS_CONFIGS[biome] || BOSS_CONFIGS[1];
  const level = this.erth.store.get('sv_level') || 6;
  const hpScale = 1 + (level - 6) * 0.15;

  const group = new THREE.Group();
  group.name = 'Boss.Root.' + cfg.name.replace(/\s+/g, '');
  group.userData.isRuntimeOnly = true;

  const bodyGeo = new THREE.IcosahedronGeometry(2, 1);
  const bodyMat = new THREE.MeshStandardNodeMaterial();
  bodyMat.color = new THREE.Color(cfg.color);
  bodyMat.roughness = 0.4;
  bodyMat.metalness = 0.6;
  bodyMat.emissive = new THREE.Color(cfg.color).multiplyScalar(0.5);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.name = 'Boss.Body';
  body.position.y = 2;
  body.castShadow = true;
  body.userData.isRuntimeOnly = true;
  group.add(body);

  const ringGeo = new THREE.TorusGeometry(2.5, 0.2, 16, 32);
  const ringMat = new THREE.MeshStandardNodeMaterial();
  ringMat.color = new THREE.Color(0xffffff);
  ringMat.metalness = 0.9;
  ringMat.roughness = 0.1;
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.name = 'Boss.Ring';
  ring.position.y = 2;
  ring.rotation.x = Math.PI / 2;
  ring.userData.isRuntimeOnly = true;
  group.add(ring);

  const coreGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const coreMat = new THREE.MeshBasicNodeMaterial();
  coreMat.color = new THREE.Color(0xff0000);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.name = 'Boss.Core.' + i;
    core.position.set(Math.cos(angle) * 1.5, 2, Math.sin(angle) * 1.5);
    core.userData.isRuntimeOnly = true;
    group.add(core);
  }

  const spikeGeo = new THREE.ConeGeometry(0.3, 1.5, 8);
  const spikeMat = new THREE.MeshStandardNodeMaterial();
  spikeMat.color = new THREE.Color(0x440088);
  spikeMat.roughness = 0.5;
  spikeMat.metalness = 0.7;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    spike.name = 'Boss.Spike.' + i;
    spike.position.set(Math.cos(angle) * 2, 2.5, Math.sin(angle) * 2);
    spike.rotation.z = -Math.PI / 2;
    spike.rotation.y = angle;
    spike.userData.isRuntimeOnly = true;
    group.add(spike);
  }

  const glowLight = new THREE.PointLight(cfg.color, 2, 15);
  glowLight.name = 'Boss.GlowLight';
  glowLight.position.y = 2;
  group.add(glowLight);

  // Overhead health bar
  const hpBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.26),
    new THREE.MeshBasicNodeMaterial({
      color: 0x1a1a1a,
      transparent: true,
      opacity: 0.9,
      depthTest: false
    })
  );
  hpBarBg.name = 'Boss.HpBarBg';
  hpBarBg.position.set(0, 4.6, 0);
  hpBarBg.userData.isRuntimeOnly = true;
  group.add(hpBarBg);

  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.16),
    new THREE.MeshBasicNodeMaterial({
      color: 0xff5a5a,
      transparent: true,
      opacity: 0.95,
      depthTest: false
    })
  );
  hpBarFill.name = 'Boss.HpBarFill';
  hpBarFill.position.set(0, 0, 0.01);
  hpBarFill.userData.isRuntimeOnly = true;
  hpBarBg.add(hpBarFill);

  const nameSprite = createBossNameSprite(cfg.name);
  nameSprite.position.set(0, 5.1, 0);
  group.add(nameSprite);

  const playerPos = this.erth.store.get('sv_playerPos');
  const spawnX = playerPos ? playerPos.x + 20 : 20;
  const spawnZ = playerPos ? playerPos.z : 0;
  group.position.set(spawnX, 0, spawnZ);
  this.gameObject._internal.three.add(group);

  const scaledHp = Math.round(cfg.hp * hpScale);

  this.boss = {
    mesh: group,
    body: body,
    ring: ring,
    hpBarBg: hpBarBg,
    hpBarFill: hpBarFill,
    nameSprite: nameSprite,
    hp: scaledHp,
    maxHp: scaledHp,
    moveSpeed: 3,
    attackCooldown: 0,
    phase: 1,
    biome: biome,
    weaponUnlock: cfg.weaponUnlock
  };

  this.erth.store.set('sv_bossHP', scaledHp);
  this.erth.store.set('sv_bossMaxHP', scaledHp);
  this.erth.store.set('sv_bossName', cfg.name);
  this.erth.store.set('sv_bossActive', true);
  this.erth.store.set('sv_bossPos', { x: group.position.x, y: 2, z: group.position.z });
  this.currentAttack = null;
  this.attackTimer = 0;
  this.nextShot = null;
  this.bossDefeating = false;
};

this.updateBoss = function(dt) {
  if (!this.boss) return;

  this.boss.body.rotation.y += dt * 0.5;
  this.boss.ring.rotation.z += dt * 1.5;
  this.boss.mesh.position.y = Math.sin(Date.now() * 0.001) * 0.3;
  this.erth.store.set('sv_bossPos', {
    x: this.boss.mesh.position.x,
    y: this.boss.mesh.position.y + 2,
    z: this.boss.mesh.position.z
  });
  if (this.boss.hpBarBg) {
    this.boss.hpBarBg.lookAt(game.camera.position);
  }
  if (this.boss.nameSprite) {
    this.boss.nameSprite.lookAt(game.camera.position);
  }
  if (this.boss.hpBarFill) {
    const hpPct = Math.max(0, Math.min(1, this.boss.hp / this.boss.maxHp));
    this.boss.hpBarFill.scale.x = hpPct;
    this.boss.hpBarFill.position.x = -1.5 * (1 - hpPct);
  }

  if (this.boss.phase === 1 && this.boss.hp <= this.boss.maxHp * 0.5) {
    this.enterPhase2();
  }

  if (this.boss.attackCooldown > 0) {
    this.boss.attackCooldown -= dt;
  }

  if (this.boss.attackCooldown <= 0 && !this.currentAttack) {
    this.startNewAttack();
  }

  if (this.currentAttack) {
    this.attackTimer += dt;
    this.executeAttack(dt);
  }

  const playerPos = this.erth.store.get('sv_playerPos');
  if (playerPos && (!this.currentAttack || this.currentAttack === 'circleShot' || this.currentAttack === 'spiralShot')) {
    const dx = playerPos.x - this.boss.mesh.position.x;
    const dz = playerPos.z - this.boss.mesh.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist > 15) {
      this.boss.mesh.position.x += (dx / dist) * this.boss.moveSpeed * dt * 0.5;
      this.boss.mesh.position.z += (dz / dist) * this.boss.moveSpeed * dt * 0.5;
    }
  }
};

this.enterPhase2 = function() {
  this.boss.phase = 2;
  this.boss.moveSpeed *= 1.5;
  this.boss.body.material.color = new THREE.Color(0xff0000);
  this.boss.body.material.emissive = new THREE.Color(0xaa0000).multiplyScalar(0.8);
  this.boss.mesh.scale.multiplyScalar(1.2);
};

this.startNewAttack = function() {
  const attacks = this.boss.phase === 1
    ? ['circleShot', 'chargeAttack']
    : ['circleShot', 'chargeAttack', 'spiralShot', 'areaSlam'];
  this.currentAttack = attacks[Math.floor(Math.random() * attacks.length)];
  this.attackTimer = 0;
  this.boss.attackCooldown = 2;
  this.nextShot = null;
  this.slamExecuted = false;
  this.chargeTarget = null;
  this.chargeHitApplied = false;
};

this.executeAttack = function(dt) {
  if (this.currentAttack === 'circleShot') {
    this.circleShot(dt);
  } else if (this.currentAttack === 'chargeAttack') {
    this.chargeAttack(dt);
  } else if (this.currentAttack === 'spiralShot') {
    this.spiralShot(dt);
  } else if (this.currentAttack === 'areaSlam') {
    this.areaSlam(dt);
  }
};

this.circleShot = function(dt) {
  if (this.attackTimer < 2) {
    if (!this.nextShot) this.nextShot = 0;
    this.nextShot -= dt;
    if (this.nextShot <= 0) {
      const numBullets = this.boss.phase === 1 ? 8 : 12;
      for (let i = 0; i < numBullets; i++) {
        const angle = (i / numBullets) * Math.PI * 2 + this.attackTimer;
        this.createProjectile(angle);
      }
      this.nextShot = 0.3;
    }
  } else {
    this.currentAttack = null;
  }
};

this.chargeAttack = function(dt) {
  const playerPos = this.erth.store.get('sv_playerPos');
  if (!playerPos) {
    this.currentAttack = null;
    return;
  }

  if (this.attackTimer < 0.5) {
    this.boss.mesh.scale.setScalar(this.boss.phase === 2 ? 1.44 : 1.2);
    if (!this.chargeTarget) {
      this.chargeTarget = { x: playerPos.x, z: playerPos.z };
    }
  } else if (this.attackTimer < 1.5) {
    const dx = this.chargeTarget.x - this.boss.mesh.position.x;
    const dz = this.chargeTarget.z - this.boss.mesh.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist > 1) {
      const speed = 25;
      this.boss.mesh.position.x += (dx / dist) * speed * dt;
      this.boss.mesh.position.z += (dz / dist) * speed * dt;
    }

    const pdx = this.boss.mesh.position.x - playerPos.x;
    const pdz = this.boss.mesh.position.z - playerPos.z;
    if (!this.chargeHitApplied && pdx * pdx + pdz * pdz < 4) {
      this.erth.store.set('sv_damagePlayer', {
        damage: 10,
        source: 'bossCharge'
      });
      this.chargeHitApplied = true;
    }
  } else {
    this.boss.mesh.scale.setScalar(this.boss.phase === 2 ? 1.2 : 1);
    this.currentAttack = null;
  }
};

this.spiralShot = function(dt) {
  if (this.attackTimer < 3) {
    if (!this.nextShot) this.nextShot = 0;
    this.nextShot -= dt;
    if (this.nextShot <= 0) {
      const angle = this.attackTimer * 3;
      this.createProjectile(angle);
      this.createProjectile(angle + Math.PI);
      this.nextShot = 0.1;
    }
  } else {
    this.currentAttack = null;
  }
};

this.areaSlam = function(dt) {
  if (this.attackTimer < 0.5) {
    this.boss.mesh.position.y += dt * 10;
  } else if (this.attackTimer < 1.0) {
    // hover
  } else if (this.attackTimer < 1.3) {
    this.boss.mesh.position.y -= dt * 30;
    if (this.boss.mesh.position.y <= 0 && !this.slamExecuted) {
      for (let ring = 0; ring < 3; ring++) {
        const delay = ring * 0.2;
        setTimeout(() => {
          const numBullets = 16;
          for (let i = 0; i < numBullets; i++) {
            const angle = (i / numBullets) * Math.PI * 2;
            this.createProjectile(angle);
          }
        }, delay * 1000);
      }
      this.slamExecuted = true;

      const playerPos = this.erth.store.get('sv_playerPos');
      if (playerPos) {
        const dx = this.boss.mesh.position.x - playerPos.x;
        const dz = this.boss.mesh.position.z - playerPos.z;
        if (dx * dx + dz * dz < 36) {
          this.erth.store.set('sv_damagePlayer', {
            damage: 14,
            source: 'bossSlam'
          });
        }
      }
    }
  } else {
    this.currentAttack = null;
  }
};

this.createProjectile = function(angle) {
  const geo = new THREE.SphereGeometry(0.3, 8, 8);
  const mat = new THREE.MeshBasicNodeMaterial();
  mat.color = new THREE.Color(0xff00ff);
  const proj = new THREE.Mesh(geo, mat);
  proj.name = 'Boss.Projectile';
  proj.position.copy(this.boss.mesh.position);
  proj.position.y = 2;
  proj.userData.isRuntimeOnly = true;
  const speed = 15;
  proj.userData.vx = Math.cos(angle) * speed;
  proj.userData.vz = Math.sin(angle) * speed;
  proj.userData.lifetime = 5;
  this.gameObject._internal.three.add(proj);
  this.projectiles.push(proj);
};

this.updateProjectiles = function(dt) {
  for (let i = this.projectiles.length - 1; i >= 0; i--) {
    const p = this.projectiles[i];
    p.position.x += p.userData.vx * dt;
    p.position.z += p.userData.vz * dt;
    p.rotation.x += dt * 5;
    p.rotation.y += dt * 5;
    p.userData.lifetime -= dt;

    if (p.userData.lifetime <= 0) {
      this.gameObject._internal.three.remove(p);
      p.geometry.dispose();
      p.material.dispose();
      this.projectiles.splice(i, 1);
      continue;
    }

    const playerPos = this.erth.store.get('sv_playerPos');
    if (playerPos) {
      const dx = p.position.x - playerPos.x;
      const dz = p.position.z - playerPos.z;
      if (dx * dx + dz * dz < 1) {
        this.erth.store.set('sv_damagePlayer', {
          damage: 6,
          source: 'bossProjectile'
        });
        this.gameObject._internal.three.remove(p);
        p.geometry.dispose();
        p.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }
};

this.checkDamage = function() {
  if (this.bossDefeating) {
    this.erth.store.set('sv_damageBoss', 0);
    return;
  }
  const dmg = this.erth.store.get('sv_damageBoss');
  if (dmg && dmg > 0) {
    this.boss.hp -= dmg;
    this.erth.store.set('sv_damageBoss', 0);
    this.erth.store.set('sv_bossHP', this.boss.hp);

    const origColor = this.boss.body.material.colorNode;
    this.boss.body.material.color = new THREE.Color(0xffffff);
    setTimeout(() => {
      if (this.boss) {
        this.boss.body.material.colorNode = origColor;
      }
    }, 50);

    if (this.boss.hp <= 0) {
      this.bossDefeating = true;
      this.erth.store.set('sv_bossDefeated', true);
      this.erth.store.set('sv_weaponUnlock', this.boss.weaponUnlock);

      this.bossDeath();
    }
  }
};

this.bossDeath = function() {
  const token = ++this.bossDeathToken;
  const startTime = Date.now();
  const duration = 1500;

  for (let i = 0; i < 30; i++) {
    const pGeo = new THREE.SphereGeometry(0.3, 8, 8);
    const pMat = new THREE.MeshBasicNodeMaterial();
    pMat.color = new THREE.Color(Math.random() > 0.5 ? 0xff00ff : 0x8800ff);
    const particle = new THREE.Mesh(pGeo, pMat);
    particle.name = 'Boss.DeathParticle.' + i;
    particle.position.copy(this.boss.mesh.position);
    particle.userData.isRuntimeOnly = true;
    const angle = (i / 30) * Math.PI * 2;
    const speed = 5 + Math.random() * 5;
    particle.userData.vx = Math.cos(angle) * speed;
    particle.userData.vy = Math.random() * 8 + 2;
    particle.userData.vz = Math.sin(angle) * speed;
    this.gameObject._internal.three.add(particle);

    const animateParticle = () => {
      if (token !== this.bossDeathToken || !this.boss) return;
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;
      if (progress < 1) {
        particle.position.x += particle.userData.vx * 0.016;
        particle.position.y += particle.userData.vy * 0.016;
        particle.position.z += particle.userData.vz * 0.016;
        particle.userData.vy -= 9.8 * 0.016;
        particle.material.opacity = 1 - progress;
        particle.material.transparent = true;
        requestAnimationFrame(animateParticle);
      } else {
        this.gameObject._internal.three.remove(particle);
      }
    };
    animateParticle();
  }

  const animate = () => {
    if (token !== this.bossDeathToken || !this.boss) return;
    const elapsed = Date.now() - startTime;
    const progress = elapsed / duration;
    if (progress < 1) {
      this.boss.mesh.scale.setScalar(1 + progress * 2);
      this.boss.mesh.rotation.y += 0.2;
      this.boss.body.material.opacity = 1 - progress;
      this.boss.body.material.transparent = true;
      requestAnimationFrame(animate);
    } else {
      this.erth.store.set('sv_bossActive', false);
      this.cleanupBoss();
    }
  };
  animate();
};

this.cleanupBoss = function() {
  this.bossDeathToken += 1;
  if (this.boss) {
    this.gameObject._internal.three.remove(this.boss.mesh);
    this.boss = null;
  }
  this.bossDefeating = false;
  this.erth.store.delete('sv_bossName');
  this.erth.store.delete('sv_bossPos');
  this.erth.store.delete('sv_bossHP');
  this.erth.store.delete('sv_bossMaxHP');
  for (const p of this.projectiles) {
    this.gameObject._internal.three.remove(p);
  }
  this.projectiles = [];
};

this.dispose = function() {
  this.cleanupBoss();
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
