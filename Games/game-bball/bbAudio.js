let game = null;
let store = null;
let audioCtx = null;
let buffers = {};
let lastAudioEvent = "";
const erth = this.erth;
const attributes = this.attributes;

function loadSoundFromRef(ref, key) {
  if (!ref) return;
  erth.asset.audio.getUrl(ref).then(function(url) {
    if (!url || !audioCtx) return;
    fetch(url).then(function(res) {
      return res.arrayBuffer();
    }).then(function(data) {
      return audioCtx.decodeAudioData(data);
    }).then(function(buffer) {
      buffers[key] = buffer;
    }).catch(function() {});
  }).catch(function() {});
}

function loadSound(attrName, assetName, key) {
  let ref = attributes[attrName];
  if (ref) {
    loadSoundFromRef(ref, key);
  } else {
    erth.asset.audio.findByName(assetName).then(function(foundRef) {
      loadSoundFromRef(foundRef, key);
    }).catch(function() {});
  }
}

function playSound(key, volume) {
  if (!audioCtx || !buffers[key]) return;
  let source = audioCtx.createBufferSource();
  source.buffer = buffers[key];
  let gain = audioCtx.createGain();
  gain.gain.value = volume || 0.5;
  source.connect(gain);
  gain.connect(audioCtx.destination);
  source.start(0);
}

this.init = function(_game) {
  game = _game;
  store = this.erth.store;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    audioCtx = null;
  }
  loadSound("bounceSound", "BBBounce", "bounce");
  loadSound("catchSound", "BBCatch", "catch");
  loadSound("throwSound", "BBThrow", "throw");
  loadSound("scoreSound", "BBScore", "score");
};

this.update = function(deltaTime) {
  if (!store) return;
  let evt = store.get("bb_audio") || "";
  if (evt && evt !== lastAudioEvent) {
    lastAudioEvent = evt;
    let sep = evt.indexOf(":");
    let sep2 = evt.indexOf(":", sep + 1);
    let name = evt.substring(0, sep);
    let vol = parseFloat(evt.substring(sep + 1, sep2)) || 0.5;
    playSound(name, vol);
  }
};

this.dispose = function() {
  if (audioCtx) {
    audioCtx.close().catch(function() {});
    audioCtx = null;
  }
  buffers = {};
  game = null;
  store = null;
};
