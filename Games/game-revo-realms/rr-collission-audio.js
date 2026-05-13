let game;
let _tmpVel = new THREE.Vector3();
let _deltaVel = new THREE.Vector3();

this.init = function (_game) {
  game = _game;
  this._hitWoodAudio = null;
  this._hitStoneAudio = null;
  this._listener = null;
  this._ownsListener = false;
  this._prevVelocity = new THREE.Vector3();
  this._cooldown = 0;
};

this.onStart = async function () {

  // Use existing listener from camera or create one
  let cam = game.camera;
  if (!cam) return;

  // Try to find existing listener
  let existingListener = null;
  cam.traverse(function (child) {
    if (child.type === "AudioListener") existingListener = child;
  });

  if (existingListener) {
    this._listener = existingListener;
  } else {
    this._listener = new THREE.AudioListener();
    this._ownsListener = true;
    cam.add(this._listener);
  }

  // Load hit sounds
  let woodUrl = null;
  let stoneUrl = null;
  try {
    woodUrl = await this.erth.asset.audio.getUrl({ name: "HitWood" });
  } catch (_error) {
    woodUrl = null;
  }
  try {
    stoneUrl = await this.erth.asset.audio.getUrl({ name: "HitStone" });
  } catch (_error) {
    stoneUrl = null;
  }

  if (woodUrl) {
    const behavior = this;
    this._hitWoodAudio = new THREE.Audio(this._listener);
    let loader = new THREE.AudioLoader();
    loader.load(woodUrl, function (buffer) {
      if (!behavior._hitWoodAudio) return;
      behavior._hitWoodAudio.setBuffer(buffer);
      behavior._hitWoodAudio.setLoop(false);
      behavior._hitWoodAudio.setVolume(0);
    });
  }

  if (stoneUrl) {
    const behavior = this;
    this._hitStoneAudio = new THREE.Audio(this._listener);
    let loader = new THREE.AudioLoader();
    loader.load(stoneUrl, function (buffer) {
      if (!behavior._hitStoneAudio) return;
      behavior._hitStoneAudio.setBuffer(buffer);
      behavior._hitStoneAudio.setLoop(false);
      behavior._hitStoneAudio.setVolume(0);
    });
  }
};

this.update = function (deltaTime) {
  if (this._cooldown > 0) {
    this._cooldown -= deltaTime;
  }
  if (deltaTime <= 0) return;

  let physics = game.physics;
  let uuid = this.gameObject._internal.three.uuid;

  // Read velocity directly from physics engine
  let velObj = physics.getLinearVelocity ? physics.getLinearVelocity(uuid) : null;
  if (!velObj) return;

  _tmpVel.set(velObj.x, velObj.y, velObj.z);

  // Detect impact from velocity change between frames
  _deltaVel.subVectors(this._prevVelocity, _tmpVel);
  let impactSq = _deltaVel.lengthSq();

  // Source thresholds: minImpactSq=5, maxImpactSq=400
  let minImpactSq = 5;
  let maxImpactSq = 400;

  if (impactSq > minImpactSq && this._cooldown <= 0) {
    let minVol = this.getAttribute("minImpactVolume");
    let maxVol = this.getAttribute("maxImpactVolume");
    let t = Math.min(1, Math.max(0, (impactSq - minImpactSq) / (maxImpactSq - minImpactSq)));
    let volume = minVol + t * (maxVol - minVol);

    // Play stone sound (most collisions are with rocks/terrain)
    this._playImpact(this._hitStoneAudio, volume);
    this._cooldown = 0.1;
  }

  this._prevVelocity.copy(_tmpVel);
};

this._playImpact = function (audio, volume) {
  if (!audio || !audio.buffer) return;
  audio.setVolume(volume);
  if (audio.isPlaying) audio.stop();
  audio.play();
};

this.onStop = function () {
  if (this._hitWoodAudio) {
    if (this._hitWoodAudio.isPlaying) this._hitWoodAudio.stop();
    this._hitWoodAudio.disconnect();
    this._hitWoodAudio = null;
  }
  if (this._hitStoneAudio) {
    if (this._hitStoneAudio.isPlaying) this._hitStoneAudio.stop();
    this._hitStoneAudio.disconnect();
    this._hitStoneAudio = null;
  }
  if (this._listener && this._ownsListener && this._listener.parent) {
    this._listener.parent.remove(this._listener);
  }
  this._listener = null;
  this._ownsListener = false;
  this._lastPosition = null;
};
