// TR Audio Controller — ported from TriggerRally audio system
// Engine, transmission, wind, skid loops + crash/checkpoint/wing one-shots

let game;
let erth;
const TWO_PI = 2 * Math.PI;
const SKID_THRESHOLD = 0.5;
const CRASH_THRESHOLD = 50000;
const CRASH_MAX_FORCE = 200000;

// Pre-allocated audio infrastructure (never allocate in update)
let listener = null;
let audioLoader = null;
let audioCtxResumed = false;

// Looping audio nodes
let engineAudio = null;
let transAudio = null;
let windAudio = null;
let skidAudio = null;

// One-shot audio pool
let crashAudios = [];
let crashIndex = 0;
let checkpointAudio = null;
let hydraulicAudio = null;
let slamAudio = null;

// State tracking for one-shot triggers
let prevCheckpoint = -1;
let prevWingFold = 1;
let initialized = false;

// No DOM listeners — AudioContext is unlocked via update() polling.

/**
 * Create a THREE.Audio node and load its buffer from an asset attribute.
 * Returns the audio object immediately; buffer loads asynchronously.
 */
function createAudioNode(assetId, loop) {
  const audio = new THREE.Audio(listener);
  audio.setLoop(loop);
  audio.setVolume(0);
  if (!assetId) return audio;
  const loadBuffer = function (url) {
    if (!url) return;
    audioLoader.load(url, function (buffer) {
      audio.setBuffer(buffer);
      if (loop) audio.play();
    });
  };
  const urlResult = erth.asset.audio.getUrl(assetId);
  if (typeof urlResult === "string") {
    loadBuffer(urlResult);
  } else if (urlResult && typeof urlResult.then === "function") {
    urlResult.then(loadBuffer).catch(function () {});
  }
  return audio;
}

this.init = function (_game) {
    game = _game;
    erth = this.erth;
  const cam = game.camera;
  if (!cam) return;

  // Audio listener attached to camera
  listener = new THREE.AudioListener();
  listener.userData = listener.userData || {};
  listener.userData.isRuntimeOnly = true;
  cam.add(listener);

  audioLoader = new THREE.AudioLoader();

  // AudioContext unlock polled per-frame in update() via InputManager.
  this._primaryPrev = 0;

  // --- Looping sounds ---
  engineAudio = createAudioNode(this.getAttribute("engineAsset"), true);
  transAudio = createAudioNode(this.getAttribute("transmissionAsset"), true);
  windAudio = createAudioNode(this.getAttribute("windAsset"), true);
  skidAudio = createAudioNode(this.getAttribute("skidAsset"), true);

  // --- One-shot crash pool (2 buffers, alternating) ---
  const crashAssets = [this.getAttribute("crash1Asset"), this.getAttribute("crash2Asset")];
  for (let i = 0; i < 2; i++) {
    const ca = createAudioNode(crashAssets[i], false);
    crashAudios.push(ca);
  }

  // --- Other one-shots ---
  checkpointAudio = createAudioNode(this.getAttribute("checkpointAsset"), false);
  hydraulicAudio = createAudioNode(this.getAttribute("hydraulicAsset"), false);
  slamAudio = createAudioNode(this.getAttribute("slamAsset"), false);

  // Seed checkpoint tracking
  const cp = this.erth.store.get("tr_currentCheckpoint");
  prevCheckpoint = (cp !== undefined && cp !== null) ? cp : -1;

  // Seed wing fold tracking
  const wf = this.erth.store.get("tr_wingFold");
  prevWingFold = (wf !== undefined && wf !== null) ? wf : 1;

  initialized = true;
};

this.update = function (deltaTime) {
  if (!initialized || !listener) return;

  // First-interaction unlock for AudioContext
  if (!audioCtxResumed && game && game.inputManager && listener.context) {
    const im = game.inputManager;
    const primary = im.getMotion ? (im.getMotion('primary') || 0) : 0;
    const fwd = im.getMotion ? (im.getMotion('forward') || 0) : 0;
    const lat = im.getMotion ? (im.getMotion('lateral') || 0) : 0;
    const jump = !!im.getAction('jump');
    if ((this._primaryPrev <= 0.5 && primary > 0.5) || jump || Math.abs(fwd) > 0.1 || Math.abs(lat) > 0.1) {
      if (listener.context.state === "suspended") listener.context.resume();
      audioCtxResumed = true;
    }
    this._primaryPrev = primary;
  }

  const attrs = this.attributes;
  const store = this.erth.store;
  const master = this.getAttribute("masterVolume");

  // --- Read vehicle state from store ---
  const rpm = store.get("tr_rpm") || 0;
  const throttle = store.get("tr_throttle") || 0;
  const speed = store.get("tr_speed") || 0;
  const driftIntensity = store.get("tr_driftIntensity") || 0;

  // ===== ENGINE =====
  if (engineAudio && engineAudio.buffer) {
    const engPitch = Math.max(0.1, Math.min(3, rpm / this.getAttribute("engineRefRpm")));
    const engVol = Math.max(0, Math.min(1, throttle * 0.2 + 0.4));
    engineAudio.setPlaybackRate(engPitch);
    engineAudio.setVolume(engVol * master);
  }

  // ===== TRANSMISSION (gear whine) =====
  if (transAudio && transAudio.buffer) {
    const diffAngVel = rpm * TWO_PI / 60;
    const transRefAngVel = this.getAttribute("transmissionRefRpm") * TWO_PI / 60;
    const transPitch = Math.max(0.1, Math.min(3, diffAngVel / transRefAngVel));
    const transVol = Math.max(0, Math.min(1, throttle * 0.3 + 0.15));
    transAudio.setPlaybackRate(transPitch);
    transAudio.setVolume(transVol * master);
  }

  // ===== WIND =====
  if (windAudio && windAudio.buffer) {
    const windPitch = Math.max(0.5, Math.min(2, speed / this.getAttribute("windRefSpeed")));
    const windVol = Math.min(1, speed / this.getAttribute("windRefSpeed")) * 0.5;
    windAudio.setPlaybackRate(windPitch);
    windAudio.setVolume(windVol * master);
  }

  // ===== SKID =====
  if (skidAudio && skidAudio.buffer) {
    let skidVol = 0;
    let skidPitch = 1;
    if (driftIntensity > SKID_THRESHOLD) {
      skidVol = Math.min(1, Math.log(1 + driftIntensity) * 0.5);
      skidPitch = 0.8 + driftIntensity * 0.1;
    }
    skidAudio.setPlaybackRate(Math.max(0.5, Math.min(2, skidPitch)));
    skidAudio.setVolume(skidVol * master);
  }

  // ===== CRASH ONE-SHOTS =====
  const impact = store.get("tr_impact") || 0;
  if (impact > CRASH_THRESHOLD && crashAudios.length > 0) {
    const ca = crashAudios[crashIndex % crashAudios.length];
    if (ca && ca.buffer) {
      const crashVol = Math.min(1, impact / CRASH_MAX_FORCE);
      ca.setVolume(crashVol * master);
      if (ca.isPlaying) ca.stop();
      ca.play();
      crashIndex++;
    }
    store.set("tr_impact", 0);
  }

  // ===== CHECKPOINT ONE-SHOT =====
  const currentCp = store.get("tr_currentCheckpoint");
  if (currentCp !== undefined && currentCp !== null && currentCp > prevCheckpoint) {
    if (checkpointAudio && checkpointAudio.buffer) {
      checkpointAudio.setVolume(0.7 * master);
      if (checkpointAudio.isPlaying) checkpointAudio.stop();
      checkpointAudio.play();
    }
    prevCheckpoint = currentCp;
  }

  // ===== WING SOUNDS (Icarus only) =====
  const wingFold = store.get("tr_wingFold");
  if (wingFold !== undefined && wingFold !== null) {
    // Hydraulic: wing starts unfolding (wingFold begins decreasing from 1)
    if (prevWingFold >= 1 && wingFold < 1) {
      if (hydraulicAudio && hydraulicAudio.buffer) {
        hydraulicAudio.setVolume(0.6 * master);
        if (hydraulicAudio.isPlaying) hydraulicAudio.stop();
        hydraulicAudio.play();
      }
    }
    // Slam: wing fold completes (wingFold reaches 1 from below)
    if (prevWingFold < 1 && wingFold >= 1) {
      if (slamAudio && slamAudio.buffer) {
        slamAudio.setVolume(0.8 * master);
        if (slamAudio.isPlaying) slamAudio.stop();
        slamAudio.play();
      }
    }
    prevWingFold = wingFold;
  }
};

this.dispose = function () {
  // Stop all looping audio
  if (engineAudio && engineAudio.isPlaying) engineAudio.stop();
  if (transAudio && transAudio.isPlaying) transAudio.stop();
  if (windAudio && windAudio.isPlaying) windAudio.stop();
  if (skidAudio && skidAudio.isPlaying) skidAudio.stop();

  // Stop one-shots
  for (let i = 0; i < crashAudios.length; i++) {
    if (crashAudios[i] && crashAudios[i].isPlaying) crashAudios[i].stop();
  }
  if (checkpointAudio && checkpointAudio.isPlaying) checkpointAudio.stop();
  if (hydraulicAudio && hydraulicAudio.isPlaying) hydraulicAudio.stop();
  if (slamAudio && slamAudio.isPlaying) slamAudio.stop();

  // Remove listener from camera
  if (listener && listener.parent) {
    listener.parent.remove(listener);
  }

  this._primaryPrev = 0;

  // Clear references
  engineAudio = null;
  transAudio = null;
  windAudio = null;
  skidAudio = null;
  crashAudios = [];
  checkpointAudio = null;
  hydraulicAudio = null;
  slamAudio = null;
  listener = null;
  audioLoader = null;
  initialized = false;
};
