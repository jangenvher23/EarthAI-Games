let game;
let physics;
let camera;

let object;

const projectiles = [];
let spawnPoint = undefined;
let currentProjectileIndex = -1;
const bulletSpeed = 45;

const bulletProjectile = 'projectile';
const bulletHitscan = 'hitscan';
let currentBulletType = 'projectile';
let bulletUpdate = () => { };

const eventInfo = {
  onBulletSpawnEventName: 'onBulletSpawn', // Receiver
  onBulletHitSendEventName: 'onBulletHit', // Sender
}

this.init = function (_game) {
  game = _game;
  camera = game.camera;
  physics = _game.physics;

  const a = this.attributes;
  const spawnPointUUID = a.spawnPoint;
  spawnPoint = _game.scene.getObjectByProperty("uuid", spawnPointUUID);
  const projectileObjUUID = a.projectileObj;
  const projectileObj = _game.scene.getObjectByProperty("uuid", projectileObjUUID);
  eventInfo.onBulletSpawnEventName = a.eventInfo.onBulletSpawnEventName;
  eventInfo.onBulletHitSendEventName = a.eventInfo.onBulletHitSendEventName;

  for (let i = 0; i < 10; i++) {
    const projectileInfo = {
      bullet: i === 0 ? projectileObj : projectileObj.clone(),
      isAlive: false,
      velocity: new THREE.Vector3(),
      timeAlive: 0,
    };

    projectileInfo.bullet.visible = false;
    projectileInfo.bullet.position.set(0, -1000, 0);
    _game.addObject(projectileInfo.bullet);
    projectiles.push(projectileInfo);
  }
}

this.onStart = function () {
  object = this.target;

  console.error(`${this.target.name}.Bullet Manager.${this.id}`);

  switchBulletType(currentBulletType);
  setEventListerners();
}

this.update = function (deltaTime) {
  projectileUpdate(deltaTime);
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

function switchBulletType(type) {
  switch (type.toLowerCase()) {
    case bulletHitscan:
      break;
    case bulletProjectile:
    default:
      break;
  }
}

function projectileUpdate(dt) {
  for (let i = 0; i < projectiles.length; i++) {
    const projectileInfo = projectiles[i];
    if (!projectileInfo || !projectileInfo.isAlive) continue;
    if (projectileInfo.velocity.lengthSq() < 0 || projectileInfo.timeAlive > 3) {
      resetProjectile(projectileInfo);
      return;
    }

    projectileInfo.timeAlive += dt;
  }
}

const raycaster = new THREE.Raycaster();
const farPoint = new THREE.Vector3(0, 0, -1000);
function onFire(data) {
  shootDirection.setScalar(0);

  if (data.bulletType === 'projectile') {
    currentProjectileIndex = (currentProjectileIndex + 1) % projectiles.length;
    shootDirection.copy(getTargetPoint().point);

    const projectileInfo = projectiles[currentProjectileIndex];
    const projectile = projectileInfo.bullet;
    projectile.visible = true;
    projectileInfo.isAlive = true;

    onProjectileSpawn(projectile, projectileInfo.velocity, shootDirection);
  } else {
    const hitInfo = getTargetPoint();
    if (!hitInfo.object) return;
    const hitTarget = getParent(hitInfo.object);
    const hitPhysics = hitTarget.userData.physics;
    if (!hitPhysics || hitPhysics.ctype === 'Static') return;

    camera.getWorldDirection(shootDirection);
    shootDirection.multiplyScalar(2);

    hitTarget.dispatchEvent({ type: eventInfo.onBulletHitSendEventName, force: 2, impulse: shootDirection, point: hitInfo.point });
  }
}

function getTargetPoint() {
  farPoint.set(0, 0, -1000);
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  const hits = raycaster.intersectObjects(game.scene.children, true);
  let hitTarget = hits[0];
  for (const hit of hits) {
    if (hit.object.isCamera || hit.object.name <= 0) continue;
    hitTarget = hit;
    break;
  }
  return {
    object: hitTarget?.object,
    point: hitTarget?.point ?? camera.localToWorld(farPoint),
  }
}

const shootDirection = new THREE.Vector3();
function onProjectileSpawn(projectile, velocity, targetPoint) {
  spawnPoint.getWorldPosition(projectile.position);
  targetPoint.sub(projectile.position).normalize();
  velocity.copy(targetPoint).multiplyScalar(bulletSpeed);

  physics.setOrigin(projectile.uuid, projectile.position);
  physics.setLinearVelocity(projectile.uuid, velocity);
}

function resetProjectile(info) {
  info.timeAlive = 0;
  info.isAlive = false;
  info.velocity.setScalar(0);
  info.bullet.visible = false;
  info.bullet.position.set(0, -1000, 0);
}

function setEventListerners() {
  object.addEventListener(eventInfo.onBulletSpawnEventName, onFire);
}

function removeEventListeners() {
  object.removeEventListener(eventInfo.onBulletSpawnEventName, onFire);
}

function getParent(child) {
  if (!child) return undefined;

  let target = child;
  let iteration = 0;
  if (!target.parent) return target;
  while (!target.parent?.isScene && iteration < 100) {
    iteration++;
    target = target.parent;
  }

  return target;
}