let game;
this.init = function (_game) {
  game = _game;
  this._listener = null;
  this._ambientAudio = null;
  this._lakeAudio = null;
  this._started = false;
  this._isMuted = true;
};

this.onStart = async function () {
  let cam = game.camera;
  if (!cam) return;

  // Audio listener on camera
  this._listener = new THREE.AudioListener();
  cam.add(this._listener);

  // Ambient music (non-positional)
  let ambientUrl = null;
  try {
    ambientUrl = await this.erth.asset.audio.getUrl({ name: "AmbientMusic" });
  } catch (_error) {
    ambientUrl = null;
  }
  if (ambientUrl) {
    this._ambientAudio = new THREE.Audio(this._listener);
    let loader = new THREE.AudioLoader();
    const behavior = this;
    loader.load(ambientUrl, function (buffer) {
      if (!behavior._ambientAudio) return;
      behavior._ambientAudio.setBuffer(buffer);
      behavior._ambientAudio.setLoop(true);
      behavior._ambientAudio.setVolume(behavior.getAttribute("ambientVolume"));
    });
  }

  // Lake positional audio
  let lakeUrl = null;
  try {
    lakeUrl = await this.erth.asset.audio.getUrl({ name: "LakeAmbient" });
  } catch (_error) {
    lakeUrl = null;
  }
  if (lakeUrl) {
    // Find water mesh to attach positional audio
    let waterMesh = null;
    game.scene.traverse(function (child) {
      if (child.name === "water") waterMesh = child;
    });

    if (waterMesh) {
      this._lakeAudio = new THREE.PositionalAudio(this._listener);
      const behavior = this;
      let lakeLoader = new THREE.AudioLoader();
      lakeLoader.load(lakeUrl, function (buffer) {
        if (!behavior._lakeAudio) return;
        behavior._lakeAudio.setBuffer(buffer);
        behavior._lakeAudio.setLoop(true);
        behavior._lakeAudio.setVolume(behavior.getAttribute("lakeVolume"));
        behavior._lakeAudio.setRefDistance(0.05);
        behavior._lakeAudio.setMaxDistance(behavior.getAttribute("lakeMaxDistance"));
      });
      waterMesh.add(this._lakeAudio);
    }
  }

  // Start audio on first user interaction (autoplay policy) — polled in update()
  this._primaryPrev = 0;
};

this._tryStart = function () {
  if (this._started) return;
  this._started = true;
  this._isMuted = false;
  if (this._listener && this._listener.context.state === "suspended") {
    this._listener.context.resume();
  }
  if (this._ambientAudio && this._ambientAudio.buffer && !this._ambientAudio.isPlaying) {
    this._ambientAudio.play();
  }
  if (this._lakeAudio && this._lakeAudio.buffer && !this._lakeAudio.isPlaying) {
    this._lakeAudio.play();
  }
};

this.update = function () {
  if (this._started) return;
  if (!game || !game.inputManager) return;
  const im = game.inputManager;
  // Detect primary down edge or any movement/jump action
  const primary = im.getMotion ? (im.getMotion('primary') || 0) : 0;
  const anyKey = !!(im.getAction('jump') || im.getAction('use')
    || (im.getMotion && (im.getMotion('forward') || im.getMotion('lateral'))));
  if ((this._primaryPrev <= 0.5 && primary > 0.5) || anyKey) {
    this._tryStart();
  }
  this._primaryPrev = primary;
};

this.onStop = function () {
  if (this._ambientAudio) {
    if (this._ambientAudio.isPlaying) this._ambientAudio.stop();
    this._ambientAudio.disconnect();
    this._ambientAudio = null;
  }
  if (this._lakeAudio) {
    if (this._lakeAudio.isPlaying) this._lakeAudio.stop();
    if (this._lakeAudio.parent) this._lakeAudio.parent.remove(this._lakeAudio);
    this._lakeAudio.disconnect();
    this._lakeAudio = null;
  }
  if (this._listener) {
    if (this._listener.parent) this._listener.parent.remove(this._listener);
    this._listener = null;
  }
};
