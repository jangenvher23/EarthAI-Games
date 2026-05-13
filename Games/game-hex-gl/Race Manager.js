/* HGL Race Manager — port of Gameplay.js with original-style launch flow */

let game;
let step = 0;
let raceActive = false;
let elapsedMs = 0;
let countdownStartMs = 0;
let lap = 1;
let lapTimes = [];
let lapTimeElapsed = 0;
let previousCheckPoint = -1;
let maxLaps = 3;
let startDelay = 1000;
let countDownDelay = 1500;
let pixelRatio = 0.3413;
let finishTimer = 0;
let showLaunchMenu = true;
let menuVisible = false;
let pendingStart = false;
let menuRoot = null;
let menuStyleEl = null;
let menuStep = "stepMenu";
let menuSelectionIndex = 0;
let menuItems = [];
let menuElements = {};
let controlMode = "keyboard";
let qualityMode = "high";
let hudMode = "on";
let loadingTimer = 0;

const RESULTS = { FINISH: 1, DESTROYED: 2, NONE: -1 };
let result = RESULTS.NONE;
let spawnPos = null;
let spawnQuat = null;

let checkPixels = null, checkW = 0, checkH = 0;
const checkpoints = { list: [0, 1, 2], start: 0, last: 2 };
let sounds = {};

function loadAudio(attr, id, loop, erth) {
  if (!attr) return;
  erth.asset.audio.getUrl(attr).then(function (url) {
    let audio = new Audio(url);
    audio.loop = !!loop;
    audio.volume = id === "bg" ? 0.6 : id === "wind" ? 0.3 : 0.8;
    sounds[id] = audio;
  });
}

function playSound(id) {
  let s = sounds[id];
  if (!s) return;
  if (s.loop) {
    if (s.paused || s.currentTime === 0) s.play().catch(function () { });
  } else {
    s.currentTime = 0;
    s.play().catch(function () { });
  }
}

function stopSound(id) {
  let s = sounds[id];
  if (s) {
    s.pause();
    s.currentTime = 0;
  }
}

function setMenuVisibility(visible) {
  menuVisible = visible;
  if (menuRoot) menuRoot.style.display = visible ? "block" : "none";
}

function ensureMenuStyles() {
  if (menuStyleEl || typeof document === "undefined") return;
  menuStyleEl = document.createElement("style"); // @check-ok
  menuStyleEl.id = "hexgl-launch-style";
  menuStyleEl.textContent = [
    "#hexgl-launch-root{position:fixed;inset:0;z-index:12000;color:#fff;font-family:BebasNeueRegular,Impact,Arial,sans-serif;letter-spacing:.08em;}",
    "#hexgl-launch-root *{box-sizing:border-box;}",
    ".hexgl-step{position:absolute;inset:0;display:none;}",
    ".hexgl-step.is-visible{display:flex;}",
    ".hexgl-bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 18%, rgba(79,166,211,.24), transparent 34%),linear-gradient(180deg,#0a1018 0%,#04070c 100%);overflow:hidden;}",
    ".hexgl-bg::before{content:'';position:absolute;inset:-20%;background:repeating-linear-gradient(60deg, rgba(65,144,187,.08) 0 2px, transparent 2px 38px),repeating-linear-gradient(-60deg, rgba(65,144,187,.06) 0 2px, transparent 2px 38px);transform:perspective(900px) rotateX(72deg) translateY(10%);transform-origin:center top;opacity:.7;animation:hexglGrid 18s linear infinite;}",
    ".hexgl-bg::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 12%, rgba(246,100,57,.14), transparent 20%),radial-gradient(circle at 50% 50%, transparent 50%, rgba(0,0,0,.45) 100%);}",
    "@keyframes hexglGrid{0%{transform:perspective(900px) rotateX(72deg) translateY(10%) translateX(0);}100%{transform:perspective(900px) rotateX(72deg) translateY(18%) translateX(2%);}}",
    "@keyframes hexglPulse{0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);}}",
    ".hexgl-menu{position:relative;z-index:1;width:100%;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 24px;}",
    ".hexgl-title{font-size:clamp(76px,12vw,170px);line-height:.82;color:#fff;text-shadow:0 0 18px rgba(255,255,255,.4),0 0 34px rgba(65,144,187,.5);animation:hexglPulse 4.8s ease-in-out infinite;}",
    ".hexgl-subtitle{margin-top:10px;font-size:clamp(18px,2vw,28px);color:#8ec7e5;text-shadow:0 0 14px rgba(65,144,187,.45);}",
    ".hexgl-menu-list{margin-top:42px;display:flex;flex-direction:column;align-items:center;gap:10px;}",
    ".hexgl-menu-item{min-width:320px;border:0;padding:0;background:transparent;color:#4190bb;font:inherit;font-size:clamp(28px,3vw,42px);text-transform:uppercase;cursor:pointer;text-shadow:0 0 8px rgba(255,255,255,.3);transition:color .15s ease,text-shadow .15s ease,transform .15s ease;}",
    ".hexgl-menu-item:hover,.hexgl-menu-item.is-selected{color:#f66439;text-shadow:0 0 14px rgba(246,100,57,.55),0 0 3px rgba(255,255,255,.7);transform:translateX(4px);}",
    ".hexgl-menu-hint{margin-top:32px;font-size:clamp(14px,1.5vw,20px);color:rgba(255,255,255,.72);text-align:center;}",
    ".hexgl-panel{position:relative;z-index:1;margin:auto;max-width:min(920px,calc(100vw - 48px));padding:36px 40px;border:1px solid rgba(65,144,187,.38);background:rgba(1,6,12,.84);box-shadow:0 0 30px rgba(0,0,0,.35), inset 0 0 24px rgba(65,144,187,.08);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;}",
    ".hexgl-panel-title{font-size:clamp(40px,5vw,68px);color:#f1f7fb;text-shadow:0 0 16px rgba(255,255,255,.25);}",
    ".hexgl-panel-copy{margin-top:18px;max-width:760px;font-size:clamp(18px,2vw,28px);line-height:1.25;color:#9fcae2;white-space:pre-line;}",
    ".hexgl-progress-shell{margin-top:34px;width:min(680px,80vw);height:16px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.05);}",
    ".hexgl-progress-bar{width:0;height:100%;background:#fff;box-shadow:0 0 18px rgba(255,255,255,.55);transition:width .18s linear;}",
    ".hexgl-credits{max-width:min(980px,calc(100vw - 40px));max-height:calc(100vh - 80px);overflow:auto;align-items:flex-start;text-align:left;}",
    ".hexgl-credits p{margin:10px 0;font-size:clamp(18px,2vw,28px);line-height:1.2;color:#b8d8e9;}",
    ".hexgl-result-time{margin-top:18px;font-size:clamp(28px,3vw,42px);color:#fff;}",
    "@media (max-width:640px){.hexgl-menu-item{min-width:0;font-size:28px;}.hexgl-panel{padding:28px 20px;}.hexgl-menu{padding:24px 16px;}}"
  ].join("");
  document.head.appendChild(menuStyleEl); // @check-ok
}

function updateHelpCopy() {
  if (!menuElements.helpCopy) return;
  menuElements.helpCopy.textContent = controlMode === "keyboard"
    ? "Arrow Up or W to accelerate\nArrow Left or Right to steer\nA/Q and D/E trigger air brakes\nEsc returns to menu"
    : "Touch control layout is not yet mapped in the StemStudio port\nUse keyboard input for the closest match to the original build\nEsc returns to menu";
}

function refreshMenuLabels() {
  if (menuElements.controlButton) menuElements.controlButton.textContent = "Controls: " + (controlMode === "keyboard" ? "Keyboard" : "Touch");
  if (menuElements.qualityButton) menuElements.qualityButton.textContent = "Quality: " + (qualityMode === "high" ? "High" : "Low");
  if (menuElements.hudButton) menuElements.hudButton.textContent = "HUD: " + (hudMode === "on" ? "On" : "Off");
  updateHelpCopy();
}

function refreshMenuSelection() {
  for (let i = 0; i < menuItems.length; i++) {
    menuItems[i].classList.toggle("is-selected", i === menuSelectionIndex);
  }
}

function setActiveStep(nextStep) {
  menuStep = nextStep;
  ["stepMenu", "stepHelp", "stepLoading", "stepCredits", "stepResult"].forEach(function (key) {
    if (menuElements[key]) menuElements[key].classList.toggle("is-visible", key === nextStep);
  });
  if (nextStep === "stepMenu") {
    menuSelectionIndex = Math.max(0, Math.min(menuItems.length - 1, menuSelectionIndex));
    refreshMenuSelection();
    refreshMenuLabels();
  }
}

function buildMenuButton(label, onClick) {
  let button = document.createElement("button"); // @check-ok
  button.type = "button";
  button.className = "hexgl-menu-item";
  button.textContent = label;
  button.addEventListener("mouseenter", function () {
    menuSelectionIndex = menuItems.indexOf(button);
    refreshMenuSelection();
  });
  button.addEventListener("click", function (e) {
    e.preventDefault();
    onClick();
  });
  menuItems.push(button);
  return button;
}

function beginLaunchLoading(self) {
  loadingTimer = 0;
  pendingStart = true;
  if (menuElements.progressBar) menuElements.progressBar.style.width = "0%";
  if (menuElements.loadingText) menuElements.loadingText.textContent = "Loading Cityscape...";
  setActiveStep("stepLoading");
}

function createLaunchMenu(self) {
  if (typeof document === "undefined" || !document.body) return;

  ensureMenuStyles();
  menuItems = [];
  menuElements = {};

  menuRoot = document.createElement("div"); // @check-ok
  menuRoot.id = "hexgl-launch-root";
  menuRoot.innerHTML = [ // @check-ok
    '<div class="hexgl-step" id="hexgl-stepMenu"><div class="hexgl-bg"></div><div class="hexgl-menu"><div class="hexgl-title">HEXGL</div><div class="hexgl-subtitle">Cityscape / Feisar / Time Attack</div><div class="hexgl-menu-list" id="hexgl-menu-list"></div><div class="hexgl-menu-hint">Arrow keys to select. Enter to confirm. Esc returns to menu.</div></div></div>',
    '<div class="hexgl-step" id="hexgl-stepHelp"><div class="hexgl-bg"></div><div class="hexgl-panel"><div class="hexgl-panel-title">Controls</div><div class="hexgl-panel-copy" id="hexgl-help-copy"></div><div class="hexgl-menu-hint">Press Enter or click to continue</div></div></div>',
    '<div class="hexgl-step" id="hexgl-stepLoading"><div class="hexgl-bg"></div><div class="hexgl-panel"><div class="hexgl-panel-title">Loading</div><div class="hexgl-panel-copy" id="hexgl-loading-copy">Loading Cityscape...</div><div class="hexgl-progress-shell"><div class="hexgl-progress-bar" id="hexgl-progress-bar"></div></div></div></div>',
    '<div class="hexgl-step" id="hexgl-stepCredits"><div class="hexgl-bg"></div><div class="hexgl-panel hexgl-credits"><div class="hexgl-panel-title">Credits</div><div class="hexgl-panel-copy"><p>HexGL was created by Thibaut \"BKcore\" Despoulain.</p><p>Original game and art direction: BKcore and contributors.</p><p>This StemStudio port recreates the original Cityscape time-attack presentation with runtime behaviors and imported assets.</p><p>Original project: github.com/BKcore/HexGL</p></div><div class="hexgl-menu-hint">Press Esc or click to go back</div></div></div>',
    '<div class="hexgl-step" id="hexgl-stepResult"><div class="hexgl-bg"></div><div class="hexgl-panel"><div class="hexgl-panel-title" id="hexgl-result-title">Finish</div><div class="hexgl-result-time" id="hexgl-result-time"></div><div class="hexgl-panel-copy" id="hexgl-result-copy"></div><div class="hexgl-menu-hint">Press Enter to race again or Esc for menu</div></div></div>'
  ].join("");

  document.body.appendChild(menuRoot); // @check-ok

  menuElements.stepMenu = menuRoot.querySelector("#hexgl-stepMenu");
  menuElements.stepHelp = menuRoot.querySelector("#hexgl-stepHelp");
  menuElements.stepLoading = menuRoot.querySelector("#hexgl-stepLoading");
  menuElements.stepCredits = menuRoot.querySelector("#hexgl-stepCredits");
  menuElements.stepResult = menuRoot.querySelector("#hexgl-stepResult");
  menuElements.helpCopy = menuRoot.querySelector("#hexgl-help-copy");
  menuElements.loadingText = menuRoot.querySelector("#hexgl-loading-copy");
  menuElements.progressBar = menuRoot.querySelector("#hexgl-progress-bar");
  menuElements.resultTitle = menuRoot.querySelector("#hexgl-result-title");
  menuElements.resultTime = menuRoot.querySelector("#hexgl-result-time");
  menuElements.resultCopy = menuRoot.querySelector("#hexgl-result-copy");

  let menuList = menuRoot.querySelector("#hexgl-menu-list");
  let startButton = buildMenuButton("Start", function () { setActiveStep("stepHelp"); });
  controlMode = getControlType();
  self.erth.store.set("hgl_controlMode", controlMode);
  menuElements.controlButton = buildMenuButton("Controls: Keyboard", function () {
    // controlMode = controlMode === "keyboard" ? "touch" : "keyboard";
    // refreshMenuLabels();
  });
  menuElements.controlButton.style.color = "#3f3f3f";
  menuElements.controlButton.style.pointerEvents = "none";

  menuElements.qualityButton = buildMenuButton("Quality: High", function () {
    qualityMode = qualityMode === "high" ? "low" : "high";
    refreshMenuLabels();
  });
  menuElements.hudButton = buildMenuButton("HUD: On", function () {
    hudMode = hudMode === "on" ? "off" : "on";
    self.erth.store.set("hgl_uiHudVisible", hudMode === "on");
    refreshMenuLabels();
  });
  let creditsButton = buildMenuButton("Credits", function () { setActiveStep("stepCredits"); });

  [startButton, menuElements.controlButton, menuElements.qualityButton, menuElements.hudButton, creditsButton].forEach(function (button) {
    menuList.appendChild(button); // @check-ok
  });

  menuRoot.addEventListener("click", function () {
    if (!menuVisible) return;
    if (menuStep === "stepHelp") {
      beginLaunchLoading(self);
    } else if (menuStep === "stepCredits") {
      setActiveStep("stepMenu");
    }
  });

  refreshMenuLabels();
  setActiveStep("stepMenu");
  setMenuVisibility(true);
}

function getControlType() {
  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i
      .test(navigator.userAgent);
  }

  function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  const type = (isMobileDevice() || isTouchDevice()) ? "touch" : "keyboard";
  return type;
}

function formatTime(ms) {
  let mins = Math.floor(ms / 60000);
  let secs = Math.floor((ms % 60000) / 1000);
  let centis = Math.floor((ms % 1000) / 10);
  let m = mins < 10 ? "0" + mins : "" + mins;
  let s = secs < 10 ? "0" + secs : "" + secs;
  let c = centis < 10 ? "0" + centis : "" + centis;
  return m + "'" + s + "''" + c;
}

function loadImageData(attr, erth, callback) {
  if (!attr) {
    console.warn("[HGL-RACE] loadImageData: attr is falsy");
    return;
  }
  erth.asset.image.createTexture(attr).then(function (texture) {
    let img = texture.image;
    if (!img) {
      console.warn("[HGL-RACE] loadImageData: texture.image is null");
      return;
    }
    let canvas = document.createElement("canvas"); // @check-ok
    canvas.width = img.width;
    canvas.height = img.height;
    let ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    let data = ctx.getImageData(0, 0, img.width, img.height);
    callback(data.data, img.width, img.height);
  }).catch(function (err) {
    console.error("[HGL-RACE] Map load FAILED:", err);
  });
}

function getPixel(pixels, w, h, x, y) {
  let px = Math.max(0, Math.min(w - 1, Math.round(x)));
  let py = Math.max(0, Math.min(h - 1, Math.round(y)));
  let i = (py * w + px) * 4;
  return { r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] };
}

function checkPoint(shipPos) {
  if (!checkPixels) return -1;
  let x = Math.round(checkW / 2 + shipPos.x * pixelRatio);
  let z = Math.round(checkH / 2 + shipPos.z * pixelRatio);
  let c = getPixel(checkPixels, checkW, checkH, x, z);

  // Match original HexGL Gameplay.checkPoint(): lap gates are encoded as
  // yellow pixels where the blue channel stores checkpoint id 0/1/2.
  // Red markers in the map are not lap gates and must be ignored.
  if (c.r === 255 && c.g === 255 && c.b < 250) {
    return c.b;
  }

  return -1;
}

function startRaceSequence() {
  if (raceActive) return;

  step = 0;
  raceActive = true;
  elapsedMs = 0;
  countdownStartMs = 0;
  lap = 1;
  lapTimes = [];
  lapTimeElapsed = 0;
  previousCheckPoint = checkpoints.start;
  result = RESULTS.NONE;
  finishTimer = 0;
  pendingStart = false;
  loadingTimer = 0;

  stopSound("bg");
  stopSound("wind");

  let player = game.player || game.scene.getObjectByName("Player");
  if (player) {
    game.behaviorManager.sendEventToObjectBehaviors(player, "hgl_deactivate", {});
    game.behaviorManager.sendEventToObjectBehaviors(player, "hgl_reset", {});
    if (spawnPos) player.position.copy(spawnPos);
    if (spawnQuat) player.quaternion.copy(spawnQuat);
  }
  this.erth.store.set("hgl_time", 0);
  this.erth.store.set("hgl_lap", "1/" + maxLaps);
  this.erth.store.set("hgl_message", "");
  this.erth.store.set("hgl_raceActive", true);
  this.erth.store.set("hgl_destroyed", false);
  this.erth.store.set("hgl_uiHudVisible", hudMode === "on");

  setMenuVisibility(false);
}
startRaceSequence = startRaceSequence.bind(this);

function restartRace() {
  pendingStart = false;
  loadingTimer = 0;
  step = 0;
  raceActive = false;
  elapsedMs = 0;
  countdownStartMs = 0;
  lap = 1;
  lapTimes = [];
  lapTimeElapsed = 0;
  previousCheckPoint = checkpoints.start;
  result = RESULTS.NONE;
  finishTimer = 0;

  stopSound("bg");
  stopSound("wind");

  let player = game.player || game.scene.getObjectByName("Player");
  if (player) {
    game.behaviorManager.sendEventToObjectBehaviors(player, "hgl_deactivate", {});
    game.behaviorManager.sendEventToObjectBehaviors(player, "hgl_reset", {});
    if (spawnPos) player.position.copy(spawnPos);
    if (spawnQuat) player.quaternion.copy(spawnQuat);
  }

  this.erth.store.set("hgl_time", 0);
  this.erth.store.set("hgl_lap", "1/" + maxLaps);
  this.erth.store.set("hgl_message", "");
  this.erth.store.set("hgl_raceActive", false);
  this.erth.store.set("hgl_destroyed", false);
  this.erth.store.set("hgl_uiHudVisible", hudMode === "on");

  if (showLaunchMenu) {
    setMenuVisibility(true);
    setActiveStep("stepMenu");
  } else {
    startRaceSequence();
  }
}
restartRace = restartRace.bind(this);

function onEscapeKey(e) {
  if (e.keyCode !== 27) return;
  if (showLaunchMenu && menuVisible && menuStep !== "stepMenu") {
    setActiveStep("stepMenu");
    return;
  }
  restartRace();
}

function onStartKey(e) {
  if (!showLaunchMenu || !menuVisible) return;
  if (menuStep === "stepMenu") {
    if (e.keyCode === 38) {
      menuSelectionIndex = (menuSelectionIndex - 1 + menuItems.length) % menuItems.length;
      refreshMenuSelection();
      return;
    }
    if (e.keyCode === 40) {
      menuSelectionIndex = (menuSelectionIndex + 1) % menuItems.length;
      refreshMenuSelection();
      return;
    }
    if (e.keyCode === 13 && menuItems[menuSelectionIndex]) {
      menuItems[menuSelectionIndex].click();
    }
  } else if (menuStep === "stepHelp") {
    if (e.keyCode === 13 || e.keyCode === 32) beginLaunchLoading(this);
  } else if (menuStep === "stepCredits") {
    if (e.keyCode === 13 || e.keyCode === 27) setActiveStep("stepMenu");
  } else if (menuStep === "stepResult") {
    if (e.keyCode === 13) restartRace();
    if (e.keyCode === 27) setActiveStep("stepMenu");
  }
}
onStartKey = onStartKey.bind(this);

this.init = function (_game) {
  game = _game;
  maxLaps = this.attributes.maxLaps || 3;
  startDelay = this.attributes.startDelay || 1000;
  countDownDelay = this.attributes.countDownDelay || 1500;
  pixelRatio = this.attributes.pixelRatio || 0.3413;
  showLaunchMenu = this.attributes.showLaunchMenu !== false;

  loadImageData(this.attributes.collisionMapAsset, this.erth, function (data, w, h) {
    checkPixels = data;
    checkW = w;
    checkH = h;
  });

  loadAudio(this.attributes.bgMusicAsset, "bg", true, this.erth);
  loadAudio(this.attributes.windAsset, "wind", true, this.erth);
  loadAudio(this.attributes.crashAsset, "crash", false, this.erth);
  loadAudio(this.attributes.boostAsset, "boost", false, this.erth);
  loadAudio(this.attributes.destroyedAsset, "destroyed", false, this.erth);

  document.addEventListener("keydown", onEscapeKey, false);
  document.addEventListener("keydown", onStartKey, false);
  this.erth.store.set("hgl_uiHudVisible", true);

  if (showLaunchMenu) createLaunchMenu(this);
};

this.onStart = function () {
  step = 0;
  raceActive = false;
  elapsedMs = 0;
  countdownStartMs = 0;
  lap = 1;
  lapTimes = [];
  lapTimeElapsed = 0;
  previousCheckPoint = checkpoints.start;
  result = RESULTS.NONE;
  finishTimer = 0;

  let player = game.player || game.scene.getObjectByName("Player");
  if (player) {
    spawnPos = player.position.clone();
    spawnQuat = player.quaternion.clone();
  }

  this.erth.store.set("hgl_time", 0);
  this.erth.store.set("hgl_lap", "1/" + maxLaps);
  this.erth.store.set("hgl_message", "");
  this.erth.store.set("hgl_raceActive", false);
  this.erth.store.set("hgl_uiHudVisible", hudMode === "on");

  if (showLaunchMenu) {
    setMenuVisibility(true);
    setActiveStep("stepMenu");
  } else {
    startRaceSequence();
  }
};

this.update = function (deltaTime) {
  if (menuVisible && menuStep === "stepLoading" && pendingStart) {
    loadingTimer += deltaTime;
    let progress = Math.min(1, loadingTimer / 1.35);
    if (menuElements.progressBar) menuElements.progressBar.style.width = Math.round(progress * 100) + "%";
    if (menuElements.loadingText) {
      menuElements.loadingText.textContent = progress < 0.5 ? "Loading Cityscape..." : progress < 0.9 ? "Preparing race systems..." : "Synchronizing start sequence...";
    }
    if (progress >= 1) startRaceSequence();
  }

  if (!raceActive) return;

  elapsedMs += deltaTime * 1000;

  if (step === 0 && elapsedMs >= countDownDelay + startDelay) {
    this.erth.store.set("hgl_message", "3");
    step = 1;
  } else if (step === 1 && elapsedMs >= 2 * countDownDelay + startDelay) {
    this.erth.store.set("hgl_message", "2");
    step = 2;
  } else if (step === 2 && elapsedMs >= 3 * countDownDelay + startDelay) {
    this.erth.store.set("hgl_message", "1");
    step = 3;
  } else if (step === 3 && elapsedMs >= 4 * countDownDelay + startDelay) {
    this.erth.store.set("hgl_message", "Go");
    step = 4;
    countdownStartMs = elapsedMs;

    let player = game.player || game.scene.getObjectByName("Player");
    if (player) {
      game.behaviorManager.sendEventToObjectBehaviors(player, "hgl_activate", {});
    }
    playSound("bg");
    playSound("wind");
  } else if (step === 4) {
    let raceMs = elapsedMs - countdownStartMs;
    this.erth.store.set("hgl_time", raceMs);

    if (this.erth.store.get("hgl_destroyed")) {
      endRace(RESULTS.DESTROYED);
      return;
    }

    let boostHit = this.erth.store.get("hgl_boostHit");
    if (boostHit) {
      playSound("boost");
      this.erth.store.set("hgl_boostHit", false);
    }

    let collision = this.erth.store.get("hgl_collision");
    if (collision && (collision.left || collision.right || collision.front)) playSound("crash");

    let player = game.player || game.scene.getObjectByName("Player");
    if (!player) return;

    let cp = checkPoint(player.position);
    if (cp === checkpoints.start && previousCheckPoint === checkpoints.last) {
      previousCheckPoint = cp;
      let lapTime = raceMs - lapTimeElapsed;
      lapTimes.push(lapTime);
      lapTimeElapsed = raceMs;

      if (lap >= maxLaps) {
        endRace(RESULTS.FINISH);
        return;
      }

      lap++;
      this.erth.store.set("hgl_lap", lap + "/" + maxLaps);
      this.erth.store.set("hgl_message", lap === maxLaps ? "Final lap" : "Lap " + lap);
    } else if (cp !== -1 && cp !== previousCheckPoint) {
      previousCheckPoint = cp;
    }
  } else if (step === 100) {
    finishTimer += deltaTime * 1000;
    if (finishTimer >= 2000) {
      raceActive = false;
      this.erth.store.set("hgl_raceActive", false);
    }
  }
};

function endRace(r) {
  result = r;
  step = 100;
  finishTimer = 0;

  let player = game.player || game.scene.getObjectByName("Player");
  if (player) {
    game.behaviorManager.sendEventToObjectBehaviors(player, "hgl_deactivate", {});
  }

  if (r === RESULTS.FINISH) {
    this.erth.store.set("hgl_message", "Finish");
    playSound("wind");
  } else if (r === RESULTS.DESTROYED) {
    this.erth.store.set("hgl_message", "Destroyed");
    playSound("destroyed");
    stopSound("bg");
  }

  if (showLaunchMenu && menuRoot) {
    if (menuElements.resultTitle) menuElements.resultTitle.textContent = r === RESULTS.FINISH ? "Finish" : "Destroyed";
    if (menuElements.resultTime) menuElements.resultTime.textContent = "Time " + formatTime(this.erth.store.get("hgl_time") || elapsedMs);
    if (menuElements.resultCopy) {
      menuElements.resultCopy.textContent = r === RESULTS.FINISH
        ? "Cityscape completed. Press Enter to launch another run."
        : "The ship was destroyed. Press Enter to retry from the grid.";
    }
    setMenuVisibility(true);
    setActiveStep("stepResult");
  }
}
endRace = endRace.bind(this);

this.dispose = function () {
  document.removeEventListener("keydown", onEscapeKey, false);
  document.removeEventListener("keydown", onStartKey, false);
  Object.keys(sounds).forEach(function (id) {
    let s = sounds[id];
    if (s) {
      s.pause();
      s.currentTime = 0;
      if (typeof s.load === "function") s.load();
      s.src = "";
    }
  });
  if (menuRoot && menuRoot.parentNode) menuRoot.parentNode.removeChild(menuRoot); // @check-ok
  if (menuStyleEl && menuStyleEl.parentNode) menuStyleEl.parentNode.removeChild(menuStyleEl); // @check-ok
  menuRoot = null;
  menuStyleEl = null;
  menuElements = {};
  menuItems = [];
  sounds = {};
  checkPixels = null;
};
