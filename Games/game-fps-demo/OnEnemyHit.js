let game;
let object;

const EVENTS = {
  ENEMY_DAMAGE: 'enemy:onTakeDamage',
  ENEMY_DEATH: 'enemy:onDeath',
  ON_HIT: 'onBulletHit',
  ON_SCORE: 'onScore',
}

const sfx = {
  hit: [],
}

this.init = function (_game) {
  game = _game;

  const a = this.attributes;
  EVENTS.ON_HIT = a.onHitEventName ?? 'onBulletHit';
}

this.onStart = async function () {
  console.error("On Hit .", this.id);
  object = this.target;

  for (const hitSfx of this.attributes.sfx.hit) {
    const hitSfxUrl = await getSFX(hitSfx);
    const sfxHit = await loadPositionalAudio(hitSfxUrl, object, new THREE.Vector3(), 2, false, 0.5, false);
    sfx.hit.push(sfxHit);
  }

  setEventListeners();
}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

function onHit(data) {
  const damage = data.damage ?? 10;

  EventBus.instance.send(EVENTS.ON_HIT, { point: data.point, damage });
  object.dispatchEvent({ type: EVENTS.ENEMY_DAMAGE, attacker: game.player, damage });
  object.dispatchEvent({ type: "enemy:onHealthDecrease", damage });

  const randInt = THREE.MathUtils.randInt(0, sfx.hit.length - 1);
  sfx.hit[randInt].stop();
  sfx.hit[randInt].play();
}

function onEnemyDeath(data) {
  const { enemy } = data.data;
  EventBus.instance.send(EVENTS.ON_SCORE, { score: 50 });

  game.removeObject(enemy);
}

function setEventListeners() {
  object.addEventListener(EVENTS.ON_HIT, onHit);
  object.addEventListener(EVENTS.ENEMY_DEATH, onEnemyDeath);
}

function removeEventListeners() {
  object.removeEventListener(EVENTS.ON_HIT, onHit);
  object.removeEventListener(EVENTS.ENEMY_DEATH, onEnemyDeath);
}