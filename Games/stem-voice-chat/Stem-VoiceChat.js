/**
 * Stem Voice Chat (Push-to-Talk)
 *
 * Attribs required:
 * - voiceChatPlacement: string enum ("top-left" | "top-right" | "bottom-left" | "bottom-right" | "custom")
 * - micPositionX: number percentage 0..100 (used when voiceChatPlacement === "custom")
 * - micPositionY: number percentage 0..100 (used when voiceChatPlacement === "custom")
 * - uiWidth: number in pixels (voice control panel width)
 * - uiHeight: number in pixels (voice control panel height)
 * - speakKey: string (examples: "V", "KeyV", "Space", "Digit1")
 *
 * Default values:
 * - signalingKey: "StemVoIP_v1"
 * - maxVoicePeers: 12
 * - rtcIceServers: [{ urls: "stun:stun.l.google.com:19302" }]
 * - preloadMicrophone: true
 * - uiWidth: 100
 * - uiHeight: 50
 */

const script = this;

// --- Constants (layout, timing, VoIP defaults) ---

const MIC_ICON_OFF = '<svg width="50" height="50" viewBox="0 0 3.5 3.5" xmlns="http://www.w3.org/2000/svg"><path d="M2.112 1.599V.704c0-.271-.182-.472-.442-.472a.437.437 0 0 0-.444.456v.023Zm.784 1.348a.11.11 0 0 0 .158 0 .11.11 0 0 0 0-.16L.605.338a.115.115 0 0 0-.161 0 .115.115 0 0 0 0 .16Zm-1.91.1a.115.115 0 0 0-.111.111c0 .059.053.11.111.11h1.367a.113.113 0 0 0 .111-.11.115.115 0 0 0-.111-.111H1.78v-.321a.97.97 0 0 0 .482-.17l-.157-.157a.8.8 0 0 1-.435.124c-.46 0-.781-.328-.781-.775v-.34c0-.069-.044-.111-.108-.111s-.107.043-.107.111v.34c0 .536.351.93.885.977v.321Zm1.678-1.638c0-.069-.043-.111-.107-.111-.065 0-.108.043-.108.111v.34a1 1 0 0 1-.018.17l.179.177q.053-.16.054-.347Zm-.792.757-.646-.646v.23c0 .27.182.472.444.472a.4.4 0 0 0 .202-.056"/></svg>';
const MIC_ICON_ON = '<svg width="50" height="50" viewBox="0 0 3.5 3.5" xmlns="http://www.w3.org/2000/svg"><path d="M2.194 1.75V.704c0-.271-.183-.472-.444-.472s-.444.201-.444.472V1.75c0 .27.183.472.444.472s.444-.202.444-.472M1.066 3.046a.114.114 0 0 0-.11.111c0 .059.051.11.11.11h1.368c.059 0 .11-.051.11-.11a.113.113 0 0 0-.11-.111H1.86v-.321c.533-.047.886-.441.886-.977v-.344a.11.11 0 0 0-.108-.107.11.11 0 0 0-.107.107v.344c0 .447-.322.775-.781.775s-.781-.328-.781-.775v-.344c0-.057-.05-.107-.107-.107s-.108.05-.108.107v.344c0 .536.353.93.885.977v.321Z"/></svg>';
const AUDIO_ICON_OFF = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M45.313 46.875c-.469 0-.781-.156-1.094-.469L3.594 5.781c-.625-.625-.625-1.563 0-2.188s1.563-.625 2.188 0l40.625 40.625c.625.625.625 1.563 0 2.188-.313.313-.625.469-1.094.469"/><path d="M42.188 44.375V4.688c0-.625-.313-1.094-.781-1.406s-1.094-.313-1.563 0L21.406 14.063h-9.531zM8.125 14.688c-.156.313-.313.625-.313.938v18.75c0 .938.625 1.563 1.563 1.563h12.031L39.844 46.72c.156 0 .313.156.313.156z"/></svg>';
const AUDIO_ICON_ON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M31.875 4.531c-.469-.313-1.094-.156-1.563.156L15.156 15.625H4.688c-.938 0-1.563.625-1.563 1.563v15.625c0 .938.625 1.563 1.563 1.563h10.469L30.313 45.47c.313.156.625.313.938.313s.469 0 .781-.156c.469-.313.781-.781.781-1.406V5.938c0-.625-.313-1.25-.938-1.406m10.469 9.999c-.625-.625-1.563-.625-2.188 0s-.625 1.563 0 2.188C42.5 18.906 43.75 21.875 43.75 25s-1.25 6.094-3.594 8.281c-.625.625-.625 1.563 0 2.188.313.313.781.469 1.094.469s.781-.156 1.094-.469c2.969-2.813 4.531-6.406 4.531-10.469s-1.563-7.656-4.531-10.469"/><path d="M38.594 19.844c-.625-.625-1.563-.625-2.188.156-.625.625-.469 1.563.156 2.188.781.781 1.25 1.875 1.25 2.969s-.469 2.188-1.25 2.969a1.674 1.674 0 0 0-.156 2.188c.313.313.781.469 1.094.469s.781-.156 1.094-.469c1.563-1.406 2.344-3.281 2.344-5.156s-.938-4.063-2.344-5.313"/></svg>';

const PLACEMENT_MAP = {
  'top-left': 'topleft',
  'top-right': 'topright',
  'bottom-left': 'bottomleft',
  'bottom-right': 'bottomright',
  custom: 'custom',
};

const PLACEMENT_CONFIG = {
  topleft: { container: { top: 48, left: 48 }, anchor: 'left top' },
  topright: { container: { top: 48, right: 48 }, anchor: 'right top' },
  bottomleft: { container: { bottom: 48, left: 48 }, anchor: 'left bottom' },
  bottomright: { container: { bottom: 48, right: 48 }, anchor: 'right bottom' },
};

const PTT_RELEASE_GRACE_MS = 320;
const ICE_FLUSH_MS = 140;
const DEFAULT_SIGNALING_KEY = "StemVoIP_v1";
const DEFAULT_MAX_VOICE_PEERS = 12;
const DEFAULT_ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];
const DEFAULT_PRELOAD_MICROPHONE = true;
const DEFAULT_UI_WIDTH = 100;
const DEFAULT_UI_HEIGHT = 50;
const TOGGLE_BUTTON_SIZE = 42;
const TOGGLE_ICON_SIZE = 22;
const DEFAULT_DARK_MODE = false;

// --- WebRTC peer state (maps init once at load) ---

const peers = new Map();
const pendingIce = new Map();
const remoteAudio = new Map();

// --- Module state ---

let game = null;
let player = null;
let multiplayerState = null;

let voiceChatPlacement = null;
let micPositionX = null;
let micPositionY = null;
let uiWidth = null;
let uiHeight = null;
let speakKeyCode = null;
let signalingKey = null;
let maxVoicePeers = null;
let iceServers = null;
let preloadMicrophone = null;
let isDarkMode = null;

let voicePanelEl = null;
let micToggleButtonEl = null;
let audioToggleButtonEl = null;
let panelStyleEl = null;
let keyDownSpeaking = false;
let pttReleaseTimer = null;

let localStream = null;
let localStreamPromise = null;

let playerDataToken = null;
let playerAddedToken = null;
let playerRemovedToken = null;

let voiceChatActive = false;
let voiceChatInitComplete = false;
let micEnabled = true;
let outputEnabled = true;

const THEME_CONFIG = {
  dark: {
    panelBorder: 'rgba(247, 240, 231, 0.22)',
    panelBackground: 'rgba(31, 23, 20, 0.8)',
    buttonOnBackground: 'rgba(247, 240, 231, 0.16)',
    buttonOffBackground: 'rgba(247, 240, 231, 0.08)',
    buttonOnBorder: 'rgba(247, 240, 231, 0.48)',
    buttonOffBorder: 'rgba(247, 240, 231, 0.28)',
    iconColor: '#f7f0e7',
  },
  light: {
    panelBorder: '#d8d8d8',
    panelBackground: 'rgba(255, 255, 255, 0.98)',
    buttonOnBackground: '#d9f4ff',
    buttonOffBackground: '#f4f4f4',
    buttonOnBorder: '#3ea5cc',
    buttonOffBorder: '#bcbcbc',
    iconColor: '#111111',
  },
};

// --- Engine lifecycle ---

script.init = function (gameManager) {
  voiceChatInitComplete = false;
  game = gameManager;
  player = gameManager.player;
  multiplayerState = gameManager.multiplayerState;

  const attr = script.attributes && typeof script.attributes === 'object' ? script.attributes : {};
  if (!script.attributes || typeof script.attributes !== 'object') {
    console.error('[Stem-VoiceChat] Missing attributes object; using defaults');
  }

  voiceChatPlacement = readStringAttr(attr, 'voiceChatPlacement', 'bottom-right');
  micPositionX = readNumberAttr(attr, 'micPositionX', 50);
  micPositionY = readNumberAttr(attr, 'micPositionY', 50);
  uiWidth = readNumberAttr(attr, 'uiWidth', DEFAULT_UI_WIDTH);
  uiHeight = readNumberAttr(attr, 'uiHeight', DEFAULT_UI_HEIGHT);
  speakKeyCode = normalizeSpeakKeyCode(readStringAttr(attr, 'speakKey', 'V'));
  signalingKey = DEFAULT_SIGNALING_KEY;
  maxVoicePeers = DEFAULT_MAX_VOICE_PEERS;
  iceServers = DEFAULT_ICE_SERVERS;
  preloadMicrophone = DEFAULT_PRELOAD_MICROPHONE;
  isDarkMode = readDarkModeAttr(attr);
  micEnabled = true;
  outputEnabled = true;

  if (maxVoicePeers <= 0) {
    console.error('[Stem-VoiceChat] maxVoicePeers must be > 0; using default');
    maxVoicePeers = DEFAULT_MAX_VOICE_PEERS;
  }
  if (uiWidth <= 0) {
    console.error('[Stem-VoiceChat] uiWidth must be > 0; using default');
    uiWidth = DEFAULT_UI_WIDTH;
  }
  if (uiHeight <= 0) {
    console.error('[Stem-VoiceChat] uiHeight must be > 0; using default');
    uiHeight = DEFAULT_UI_HEIGHT;
  }

  voiceChatInitComplete = true;
};

script.onAdded = function () {
  if (isMultiplayerEnabledForStem()) startVoiceChatFeatures();
};

script.update = function (deltaTime) {
  if (isMultiplayerEnabledForStem()) {
    if (!voiceChatActive) startVoiceChatFeatures();
  } else if (voiceChatActive) {
    stopVoiceChatFeatures();
  }
};

script.onRemoved = function () {
  stopVoiceChatFeatures();
};

// --- Attributes & placement ---

function readStringAttr(attr, key, defaultValue) {
  const value = attr[key];
  if (typeof value !== 'string' || value.trim() === '') {
    console.error(`[Stem-VoiceChat] Missing/invalid string attribute: ${key}; using default`);
    return defaultValue;
  }
  return value.trim();
}

function readNumberAttr(attr, key, defaultValue) {
  const value = Number(attr[key]);
  if (Number.isNaN(value)) {
    console.error(`[Stem-VoiceChat] Missing/invalid number attribute: ${key}; using default`);
    return defaultValue;
  }
  return value;
}

function readBooleanAttr(attr, key, defaultValue) {
  const value = attr[key];
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  if (value == null) return defaultValue;
  console.error(`[Stem-VoiceChat] Missing/invalid boolean attribute: ${key}; using default`);
  return defaultValue;
}

function readDarkModeAttr(attr) {
  if (!attr || typeof attr !== 'object') return DEFAULT_DARK_MODE;
  if (Object.prototype.hasOwnProperty.call(attr, 'isDarkMode')) {
    return readBooleanAttr(attr, 'isDarkMode', DEFAULT_DARK_MODE);
  }
  if (Object.prototype.hasOwnProperty.call(attr, 'darkMode')) {
    return readBooleanAttr(attr, 'darkMode', DEFAULT_DARK_MODE);
  }
  if (Object.prototype.hasOwnProperty.call(attr, 'darkmode')) {
    return readBooleanAttr(attr, 'darkmode', DEFAULT_DARK_MODE);
  }
  return DEFAULT_DARK_MODE;
}

function normalizePlacement(value) {
  const normalized = String(value).toLowerCase();
  return PLACEMENT_MAP[normalized] || value;
}

function resolvePlacementConfig() {
  const placement = normalizePlacement(voiceChatPlacement);
  if (placement === 'custom') {
    const x = Math.max(0, Math.min(100, Number(micPositionX)));
    const y = Math.max(0, Math.min(100, Number(micPositionY)));
    const renderer = game && game.app && game.app.renderer ? game.app.renderer : null;
    const width = renderer && renderer.domElement ? renderer.domElement.clientWidth : 1920;
    const height = renderer && renderer.domElement ? renderer.domElement.clientHeight : 1080;
    return {
      container: {
        left: Math.round((x / 100) * width),
        top: Math.round((y / 100) * height),
      },
      anchor: 'center center',
    };
  }
  const config = PLACEMENT_CONFIG[placement];
  if (!config) {
    console.error(`[Stem-VoiceChat] Unsupported voiceChatPlacement: ${voiceChatPlacement}; using bottom-right`);
    return PLACEMENT_CONFIG.bottomright;
  }
  return config;
}

function normalizeSpeakKeyCode(raw) {
  const value = String(raw).trim();
  if (value.startsWith('Key') || value.startsWith('Digit') || value === 'Space' || value.startsWith('Arrow')) return value;
  if (value.length === 1) {
    const upper = value.toUpperCase();
    if (/[A-Z]/.test(upper)) return `Key${upper}`;
    if (/[0-9]/.test(value)) return `Digit${value}`;
  }
  if (value.toLowerCase() === 'space') return 'Space';
  return value;
}

// --- Multiplayer: session ids & player iteration ---

function getLocalSessionId() {
  if (multiplayerState && multiplayerState.player && multiplayerState.player.sessionId != null) return String(multiplayerState.player.sessionId);
  if (multiplayerState && typeof multiplayerState.getPlayers === 'function' && player && player.uuid) {
    let sid = null;
    multiplayerState.getPlayers().forEach((mpPlayer, sessionId) => {
      if (!mpPlayer || mpPlayer.uuid !== player.uuid) return;
      sid = sessionId != null ? String(sessionId) : (mpPlayer.sessionId != null ? String(mpPlayer.sessionId) : null);
    });
    return sid;
  }
  if (multiplayerState && multiplayerState.players && player && player.uuid) {
    let sid = null;
    multiplayerState.players.forEach((mpPlayer) => {
      if (!mpPlayer || mpPlayer.uuid !== player.uuid) return;
      if (mpPlayer.sessionId != null) sid = String(mpPlayer.sessionId);
    });
    return sid;
  }
  return null;
}

function getPeerSessionId(mpPlayer) {
  if (!mpPlayer) return null;
  if (mpPlayer.sessionId != null) return String(mpPlayer.sessionId);
  if (multiplayerState && typeof multiplayerState.getPlayers === 'function') {
    let sid = null;
    multiplayerState.getPlayers().forEach((candidate, sessionId) => {
      if (!candidate) return;
      if (candidate === mpPlayer || (candidate.uuid && mpPlayer.uuid && candidate.uuid === mpPlayer.uuid)) sid = sessionId != null ? String(sessionId) : (candidate.sessionId != null ? String(candidate.sessionId) : null);
    });
    return sid;
  }
  if (multiplayerState && multiplayerState.players) {
    let sid = null;
    multiplayerState.players.forEach((candidate) => {
      if (!candidate) return;
      if (candidate === mpPlayer || (candidate.uuid && mpPlayer.uuid && candidate.uuid === mpPlayer.uuid)) {
        if (candidate.sessionId != null) sid = String(candidate.sessionId);
      }
    });
    return sid;
  }
  return null;
}

function forEachPeerPlayer(callback) {
  if (!multiplayerState) return;
  if (typeof multiplayerState.getPlayers === 'function') {
    multiplayerState.getPlayers().forEach((mpPlayer) => callback(mpPlayer));
    return;
  }
  if (multiplayerState.players) multiplayerState.players.forEach((mpPlayer) => callback(mpPlayer));
}

function isMultiplayerEnabledForStem() {
  return !!multiplayerState;
}

// --- Start/stop voice UI + mesh (only when MP available) ---

function startVoiceChatFeatures() {
  if (!voiceChatInitComplete || voiceChatActive) return;
  voiceChatActive = true;
  drawUI();
  bindPushToTalkInput();
  attachMultiplayerListeners();
  if (preloadMicrophone) ensureLocalStream();
}

function stopVoiceChatFeatures() {
  if (!voiceChatActive) return;
  voiceChatActive = false;
  unbindPushToTalkInput();
  detachMultiplayerListeners();
  cleanupVoice();
  removeUI();
}

// --- Push-to-talk & microphone ---

function canUsePushToTalk() {
  if (globalThis.blockHotbarKeys) return false;
  const active = document.activeElement;
  if (!active) return true;
  const tag = active.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
  if (active.isContentEditable) return false;
  return true;
}

function isSpeaking() {
  return micEnabled || keyDownSpeaking;
}

function setMicButtonState() {
  if (!micToggleButtonEl) return;
  const theme = isDarkMode ? THEME_CONFIG.dark : THEME_CONFIG.light;
  const active = isSpeaking();
  micToggleButtonEl.style.background = active ? theme.buttonOnBackground : theme.buttonOffBackground;
  micToggleButtonEl.style.borderColor = active ? theme.buttonOnBorder : theme.buttonOffBorder;
  micToggleButtonEl.style.color = theme.iconColor;
  micToggleButtonEl.innerHTML = active ? MIC_ICON_ON : MIC_ICON_OFF;
}

function setAudioButtonState() {
  if (!audioToggleButtonEl) return;
  const theme = isDarkMode ? THEME_CONFIG.dark : THEME_CONFIG.light;
  audioToggleButtonEl.style.background = outputEnabled ? theme.buttonOnBackground : theme.buttonOffBackground;
  audioToggleButtonEl.style.borderColor = outputEnabled ? theme.buttonOnBorder : theme.buttonOffBorder;
  audioToggleButtonEl.style.color = theme.iconColor;
  audioToggleButtonEl.innerHTML = outputEnabled ? AUDIO_ICON_ON : AUDIO_ICON_OFF;
}

function applyOutputStateToRemoteAudio() {
  remoteAudio.forEach((audio) => {
    if (!audio) return;
    audio.muted = !outputEnabled;
  });
}

function updateMicState() {
  if (pttReleaseTimer) {
    clearTimeout(pttReleaseTimer);
    pttReleaseTimer = null;
  }
  if (!isSpeaking()) {
    setMicButtonState();
    pttReleaseTimer = setTimeout(() => {
      if (!isSpeaking() && localStream) {
        localStream.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
      pttReleaseTimer = null;
    }, PTT_RELEASE_GRACE_MS);
    return;
  }
  if (localStream) {
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = true;
    });
  }
  setMicButtonState();
}

async function ensureLocalStream() {
  if (localStream) return localStream;
  if (localStreamPromise) return localStreamPromise;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.error('[Stem-VoiceChat] getUserMedia is not available');
    return null;
  }

  localStreamPromise = navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: 48000,
      sampleSize: 16,
      echoCancellation: true,
      noiseSuppression: false,
      autoGainControl: false,
    },
    video: false,
  }).then((stream) => {
    localStream = stream;
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = isSpeaking();
    });
    return localStream;
  }).finally(() => {
    localStreamPromise = null;
  });

  return localStreamPromise;
}

// --- Data-channel signaling (player data JSON broadcastung) ---

function sendSignal(payload) {
  if (!multiplayerState || typeof multiplayerState.setPlayerData !== 'function') return;
  multiplayerState.setPlayerData(signalingKey, JSON.stringify(payload));
}

function flushIce(peerSid) {
  const peer = peers.get(peerSid);
  if (!peer || peer.iceQueue.length === 0) return;
  const mySid = getLocalSessionId();
  if (!mySid) return;
  const batch = peer.iceQueue.splice(0, peer.iceQueue.length);
  sendSignal({ to: peerSid, from: mySid, t: 'ice', ice: batch });
  peer.iceTimer = null;
}

function queueIce(peerSid, candidate) {
  const peer = peers.get(peerSid);
  if (!peer) return;
  peer.iceQueue.push(candidate);
  if (peer.iceTimer) clearTimeout(peer.iceTimer);
  peer.iceTimer = setTimeout(() => flushIce(peerSid), ICE_FLUSH_MS);
}

// --- Remote playback ---

function removeRemoteAudio(peerSid) {
  const audio = remoteAudio.get(peerSid);
  if (!audio) return;
  audio.pause();
  audio.removeAttribute('src');
  if (audio.parentNode) audio.parentNode.removeChild(audio);
  remoteAudio.delete(peerSid);
}

function attachRemoteAudio(peerSid, stream) {
  removeRemoteAudio(peerSid);
  const audio = document.createElement('audio');
  audio.autoplay = true;
  audio.playsInline = true;
  audio.setAttribute('playsinline', '');
  audio.volume = 1;
  audio.muted = !outputEnabled;
  audio.srcObject = stream;
  audio.style.display = 'none';
  document.body.appendChild(audio);
  remoteAudio.set(peerSid, audio);
  audio.play().catch(() => {});
}

function closePeer(peerSid) {
  const peer = peers.get(peerSid);
  if (peer) {
    if (peer.iceTimer) clearTimeout(peer.iceTimer);
    try {
      peer.pc.close();
    } catch (_err) {}
    peers.delete(peerSid);
  }
  removeRemoteAudio(peerSid);
}

async function applyPendingIce(peerSid) {
  const peer = peers.get(peerSid);
  if (!peer || !peer.pc) return;
  const queue = pendingIce.get(peerSid);
  if (!queue || queue.length === 0) return;
  pendingIce.delete(peerSid);
  for (let i = 0; i < queue.length; i++) {
    try {
      await peer.pc.addIceCandidate(queue[i]);
    } catch (_err) {}
  }
}

// --- SDP exchange ---

async function onOffer(fromSid, sdp) {
  const mySid = getLocalSessionId();
  if (!mySid || String(fromSid) === String(mySid)) return;
  let peer = peers.get(fromSid);
  if (!peer) {
    await connectToPeer(fromSid, false);
    peer = peers.get(fromSid);
  }
  if (!peer) return;
  await peer.pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: sdp }));
  await applyPendingIce(fromSid);
  const answer = await peer.pc.createAnswer();
  await peer.pc.setLocalDescription(answer);
  flushIce(fromSid);
  sendSignal({ to: fromSid, from: mySid, t: 'answer', sdp: answer.sdp });
}

async function onAnswer(fromSid, sdp) {
  const peer = peers.get(fromSid);
  if (!peer) return;
  await peer.pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: sdp }));
  await applyPendingIce(fromSid);
}

async function onIce(fromSid, candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) return;
  const peer = peers.get(fromSid);
  if (!peer || !peer.pc || !peer.pc.remoteDescription) {
    const queue = pendingIce.get(fromSid) || [];
    queue.push(...candidates);
    pendingIce.set(fromSid, queue);
    return;
  }
  for (let i = 0; i < candidates.length; i++) {
    try {
      await peer.pc.addIceCandidate(candidates[i]);
    } catch (_err) {}
  }
}

async function tuneVoiceSender(sender) {
  if (!sender || typeof sender.getParameters !== 'function' || typeof sender.setParameters !== 'function') return;
  try {
    const params = sender.getParameters() || {};
    if (!params.encodings || params.encodings.length === 0) params.encodings = [{}];
    params.encodings[0].maxBitrate = 96000;
    params.encodings[0].dtx = 'disabled';
    await sender.setParameters(params);
  } catch (_err) {}
}

async function connectToPeer(peerSid, initiatesOffer) {
  const mySid = getLocalSessionId();
  const remoteSid = String(peerSid);
  if (!mySid || remoteSid === String(mySid)) return;
  if (peers.has(remoteSid)) return;
  if (peers.size >= maxVoicePeers) return;

  const stream = await ensureLocalStream();
  const pc = new RTCPeerConnection({ iceServers: iceServers });
  const peer = { pc: pc, iceQueue: [], iceTimer: null };
  peers.set(remoteSid, peer);

  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    queueIce(remoteSid, event.candidate.toJSON());
  };
  pc.ontrack = (event) => {
    if (event.streams && event.streams[0]) attachRemoteAudio(remoteSid, event.streams[0]);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') closePeer(remoteSid);
  };

  if (stream) {
    stream.getAudioTracks().forEach((track) => {
      const sender = pc.addTrack(track, stream);
      tuneVoiceSender(sender);
    });
  }

  if (!initiatesOffer) return;
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  flushIce(remoteSid);
  sendSignal({ to: remoteSid, from: mySid, t: 'offer', sdp: offer.sdp });
}

function shouldInitiate(peerSid) {
  const mySid = getLocalSessionId();
  if (!mySid) return false;
  return String(mySid).localeCompare(String(peerSid)) < 0;
}

async function connectToKnownPlayer(mpPlayer) {
  if (!player || !mpPlayer || mpPlayer.uuid === player.uuid) return;
  const peerSid = getPeerSessionId(mpPlayer);
  if (!peerSid) return;
  if (shouldInitiate(peerSid)) await connectToPeer(peerSid, true);
}

function syncPeers() {
  forEachPeerPlayer((mpPlayer) => {
    connectToKnownPlayer(mpPlayer);
  });
}

function onPlayerDataChanged(mpPlayer, key) {
  if (key !== signalingKey) return;
  if (!player || !mpPlayer || mpPlayer.uuid === player.uuid) return;
  const raw = mpPlayer.data && mpPlayer.data.get ? mpPlayer.data.get(signalingKey) : null;
  if (!raw || typeof raw !== 'string') return;

  let msg = null;
  try {
    msg = JSON.parse(raw);
  } catch (_err) {
    return;
  }

  const mySid = getLocalSessionId();
  if (!mySid || String(msg.to) !== String(mySid)) return;
  const fromSid = msg.from != null ? String(msg.from) : '';
  if (!fromSid || fromSid === String(mySid)) return;

  if (msg.t === 'offer' && msg.sdp) onOffer(fromSid, msg.sdp);
  else if (msg.t === 'answer' && msg.sdp) onAnswer(fromSid, msg.sdp);
  else if (msg.t === 'ice' && Array.isArray(msg.ice)) onIce(fromSid, msg.ice);
}

function onPlayerAdded(mpPlayer) {
  connectToKnownPlayer(mpPlayer);
}

function onPlayerRemoved(mpPlayer) {
  const sid = getPeerSessionId(mpPlayer);
  if (sid) closePeer(String(sid));
}

function cleanupVoice() {
  peers.forEach((_value, sid) => closePeer(sid));
  peers.clear();
  pendingIce.clear();
  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }
  localStreamPromise = null;
}

function onMicToggleClick() {
  micEnabled = !micEnabled;
  if (!micEnabled && !keyDownSpeaking && localStream) {
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = false;
    });
  }
  if (micEnabled) ensureLocalStream().then(() => updateMicState());
  else updateMicState();
}

function onAudioToggleClick() {
  outputEnabled = !outputEnabled;
  setAudioButtonState();
  applyOutputStateToRemoteAudio();
}

function attachMultiplayerListeners() {
  if (!multiplayerState) return;
  if (typeof multiplayerState.addOnPlayerDataChangedListener === 'function') playerDataToken = multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);
  if (typeof multiplayerState.addOnPlayerAddedListener === 'function') playerAddedToken = multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
  if (typeof multiplayerState.addOnPlayerRemovedListener === 'function') playerRemovedToken = multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);

  const sync = () => syncPeers();
  if (preloadMicrophone) ensureLocalStream().finally(sync);
  else sync();
}

function detachMultiplayerListeners() {
  if (multiplayerState && playerDataToken != null && typeof multiplayerState.removeOnPlayerDataChangedListener === 'function') {
    multiplayerState.removeOnPlayerDataChangedListener(playerDataToken);
  }
  if (multiplayerState && playerAddedToken != null && typeof multiplayerState.removeOnPlayerAddedListener === 'function') {
    multiplayerState.removeOnPlayerAddedListener(playerAddedToken);
  }
  if (multiplayerState && playerRemovedToken != null && typeof multiplayerState.removeOnPlayerRemovedListener === 'function') {
    multiplayerState.removeOnPlayerRemovedListener(playerRemovedToken);
  }
  playerDataToken = null;
  playerAddedToken = null;
  playerRemovedToken = null;
}

// --- HTML/CSS voice controls ---

function ensureVoicePanelStyle() {
  if (panelStyleEl) return;
  const theme = isDarkMode ? THEME_CONFIG.dark : THEME_CONFIG.light;
  const widthScale = uiWidth / DEFAULT_UI_WIDTH;
  const heightScale = uiHeight / DEFAULT_UI_HEIGHT;
  const scale = Math.max(0.6, Math.min(2.2, Math.min(widthScale, heightScale)));
  const buttonSize = Math.max(24, Math.round(TOGGLE_BUTTON_SIZE * scale));
  const iconSize = Math.max(14, Math.round(TOGGLE_ICON_SIZE * scale));
  panelStyleEl = document.createElement('style');
  panelStyleEl.id = 'stem-voice-chat-style';
  panelStyleEl.textContent = `
    #stem-voice-chat-panel {
      position: fixed;
      width: ${uiWidth}px;
      height: ${uiHeight}px;
      border-radius: 10px;
      border: 1px solid ${theme.panelBorder};
      background: ${theme.panelBackground};
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-evenly;
      z-index: 12000;
      pointer-events: auto;
      box-sizing: border-box;
    }
    #stem-voice-chat-panel .voice-toggle-btn {
      width: ${buttonSize}px;
      height: ${buttonSize}px;
      border-radius: 8px;
      border: 1px solid ${theme.buttonOffBorder};
      background: ${theme.buttonOffBackground};
      color: ${theme.iconColor};
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      margin: 0;
      cursor: pointer;
      outline: none;
      box-sizing: border-box;
    }
    #stem-voice-chat-panel .voice-toggle-btn svg {
      width: ${iconSize}px !important;
      height: ${iconSize}px !important;
      display: block;
    }
    #stem-voice-chat-panel .voice-toggle-btn svg,
    #stem-voice-chat-panel .voice-toggle-btn svg path {
      fill: currentColor !important;
    }
  `;
  document.head.appendChild(panelStyleEl);
}

function applyPanelPlacement(cfg) {
  if (!voicePanelEl || !cfg || !cfg.container) return;
  const style = voicePanelEl.style;
  style.transform = cfg.anchor === 'center center' ? 'translate(-50%, -50%)' : '';
  style.transformOrigin = cfg.anchor || 'left top';
  style.top = cfg.container.top != null ? `${cfg.container.top}px` : 'auto';
  style.bottom = cfg.container.bottom != null ? `${cfg.container.bottom}px` : 'auto';
  style.left = cfg.container.left != null ? `${cfg.container.left}px` : 'auto';
  style.right = cfg.container.right != null ? `${cfg.container.right}px` : 'auto';
}

function drawUI() {
  ensureVoicePanelStyle();
  if (voicePanelEl && voicePanelEl.parentNode) {
    voicePanelEl.parentNode.removeChild(voicePanelEl);
  }

  voicePanelEl = document.createElement('div');
  voicePanelEl.id = 'stem-voice-chat-panel';

  micToggleButtonEl = document.createElement('button');
  micToggleButtonEl.type = 'button';
  micToggleButtonEl.className = 'voice-toggle-btn';
  micToggleButtonEl.addEventListener('click', onMicToggleClick);

  audioToggleButtonEl = document.createElement('button');
  audioToggleButtonEl.type = 'button';
  audioToggleButtonEl.className = 'voice-toggle-btn';
  audioToggleButtonEl.addEventListener('click', onAudioToggleClick);

  voicePanelEl.appendChild(micToggleButtonEl);
  voicePanelEl.appendChild(audioToggleButtonEl);
  document.body.appendChild(voicePanelEl);

  applyPanelPlacement(resolvePlacementConfig());
  setMicButtonState();
  setAudioButtonState();
}

function removeUI() {
  if (voicePanelEl) {
    if (micToggleButtonEl) micToggleButtonEl.removeEventListener('click', onMicToggleClick);
    if (audioToggleButtonEl) audioToggleButtonEl.removeEventListener('click', onAudioToggleClick);
    if (voicePanelEl.parentNode) voicePanelEl.parentNode.removeChild(voicePanelEl);
  }
  voicePanelEl = null;
  micToggleButtonEl = null;
  audioToggleButtonEl = null;
}

// --- Keyboard ---

function bindPushToTalkInput() {
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
}

function onKeyDown(event) {
  if (event.code !== speakKeyCode) return;
  if (!canUsePushToTalk()) return;
  if (event.repeat) return;
  keyDownSpeaking = true;
  ensureLocalStream().then(() => updateMicState());
}

function onKeyUp(event) {
  if (event.code !== speakKeyCode) return;
  keyDownSpeaking = false;
  updateMicState();
}

function unbindPushToTalkInput() {
  window.removeEventListener('keydown', onKeyDown, true);
  window.removeEventListener('keyup', onKeyUp, true);
}
