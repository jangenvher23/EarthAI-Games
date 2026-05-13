// Game Manager — countdown, lap timing, time trial mode, audio
// Source: mario-kart-js/src/gameManager.js

let game;
this.init = function(_game) {
    game = _game;
  // Game state
  this._gameStarted = false;
  this._gameOver = false;
  this._countdown = -1;
  this._countdownTimer = 0;
  this._goTimer = 0;
  this._showGo = false;

  // Lap tracking
  this._currentLap = 0;
  this._currentLapTime = 0;
  this._totalTime = 0;
  this._bestLapTime = 0;
  this._lapTimes = [];
  this._playerObj = null;
  this._startLinePos = new THREE.Vector3();
  this._startLineForward = new THREE.Vector3(0, 0, -1);
  this._prevLineSide = 0;
  this._lapArmed = false;
  this._lapArmDistance = 10;
  this._lapTriggerRadius = 18;
  this._lapExitRadius = 22;
  this._hasExitedStartZone = false;
  this._lapCooldown = 1.5;
  this._lapCooldownTimer = 0;

  // Audio
  this._bgm = null;
  this._startSfx = null;
  this._gameOverSfx = null;
  this._audioLoaded = false;
  this._restartKeyPending = false;
  this._onKeyDown = function(evt) {
    if (!evt || !evt.code) return;
    if (evt.code === "KeyR") {
      this._restartKeyPending = true;
    }
  }.bind(this);
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("keydown", this._onKeyDown);
  }

  // Read attributes
  this._totalLaps = this.getAttribute("totalLaps");
  this._countdownSeconds = this.getAttribute("countdownSeconds");
  this._bgmVolume = this.getAttribute("bgmVolume");
  this._sfxVolume = this.getAttribute("sfxVolume");
  this._isTimeTrial = this.getAttribute("isTimeTrial");
  this._autoStart = this.getAttribute("autoStart");

  // Write initial state to store
  this.erth.store.set("mkjs_isTimeTrial", this._isTimeTrial);
  this.erth.store.set("mkjs_gameStarted", false);
  this.erth.store.set("mkjs_gameOver", false);
  this.erth.store.set("mkjs_countdown", -1);
  this.erth.store.set("mkjs_currentLap", 0);
  this.erth.store.set("mkjs_currentLapTime", 0);
  this.erth.store.set("mkjs_totalTime", 0);
  this.erth.store.set("mkjs_bestLapTime", 0);
  this.erth.store.set("mkjs_totalLaps", this._totalLaps);
};

this.onStart = function() {
  this._playerObj = game.scene.getObjectByName("Player");
  if (this._playerObj) {
    this._startLinePos.copy(this._playerObj.position);
    this._startLineForward.set(
      -Math.sin(this._playerObj.rotation.y),
      0,
      -Math.cos(this._playerObj.rotation.y)
    ).normalize();
    this._prevLineSide = 0;
    this._lapArmed = false;
    this._hasExitedStartZone = false;
  }
  this._loadAudio();
  if (this._autoStart) {
    this._startCountdown();
  }
};

this._loadAudio = function() {
  // Load BGM from asset attribute
  let bgmAttr = this.getAttribute("bgmAsset");
  if (bgmAttr) {
    this.erth.asset.audio.getUrl(bgmAttr).then(function(url) {
      this._bgm = new Audio(url);
      this._bgm.loop = true;
      this._bgm.volume = this._bgmVolume;
      this._bgm.preload = "auto";
      this._bgm.load();
    }.bind(this));
  }

  // Load start SFX
  let startAttr = this.getAttribute("startSfxAsset");
  if (startAttr) {
    this.erth.asset.audio.getUrl(startAttr).then(function(url) {
      this._startSfx = new Audio(url);
      this._startSfx.volume = this._sfxVolume;
      this._startSfx.preload = "auto";
      this._startSfx.load();
    }.bind(this));
  }

  // Load game over SFX
  let goAttr = this.getAttribute("gameOverSfxAsset");
  if (goAttr) {
    this.erth.asset.audio.getUrl(goAttr).then(function(url) {
      this._gameOverSfx = new Audio(url);
      this._gameOverSfx.volume = this._sfxVolume;
      this._gameOverSfx.preload = "auto";
      this._gameOverSfx.load();
    }.bind(this));
  }

  this._audioLoaded = true;
};

this._startCountdown = function() {
  this._countdown = this._countdownSeconds;
  this._countdownTimer = 0;
  this.erth.store.set("mkjs_countdown", this._countdown);
};

this.update = function(deltaTime) {
  const dt = Math.min(deltaTime, 0.1);
  if (this._gameOver && this._restartKeyPending) {
    this._restartKeyPending = false;
    this._restart();
    return;
  }
  // --- Countdown phase ---
  if (this._countdown > 0) {
    this._countdownTimer += deltaTime;
    if (this._countdownTimer >= 1.0) {
      this._countdownTimer -= 1.0;
      this._countdown--;
      this.erth.store.set("mkjs_countdown", this._countdown);

      // When countdown reaches 0: play sounds, show "GO!"
      if (this._countdown === 0) {
        this._showGo = true;
        this._goTimer = 0;

        // Play start SFX and BGM
        if (this._startSfx) {
          this._startSfx.play().catch(function() {});
        }
        if (this._bgm) {
          this._bgm.play().catch(function() {});
        }
      }
    }
    return;
  }

  // --- "GO!" display phase (source: 800ms before game starts) ---
  if (this._countdown === 0 && this._showGo) {
    this._goTimer += deltaTime;
    if (this._goTimer >= 0.8) {
      this._showGo = false;
      this._countdown = -1;
      this._gameStarted = true;
      this._currentLap = 1;
      this.erth.store.set("mkjs_countdown", -1);
      this.erth.store.set("mkjs_gameStarted", true);
      this.erth.store.set("mkjs_currentLap", 1);
    }
    return;
  }

  // --- Game active phase ---
  if (this._gameStarted && !this._gameOver) {
    // Accumulate time (source uses milliseconds, we store ms too)
    let deltaMs = deltaTime * 1000;
    this._currentLapTime += deltaMs;
    this._totalTime += deltaMs;

    this.erth.store.set("mkjs_currentLapTime", this._currentLapTime);
    this.erth.store.set("mkjs_totalTime", this._totalTime);
    this._updateLapTrigger(dt);
  }
};

this._updateLapTrigger = function(dt) {
  if (!this._playerObj) {
    this._playerObj = game.scene.getObjectByName("Player");
    if (!this._playerObj) return;
  }
  if (this._lapCooldownTimer > 0) {
    this._lapCooldownTimer -= dt;
    return;
  }

  const dx = this._playerObj.position.x - this._startLinePos.x;
  const dz = this._playerObj.position.z - this._startLinePos.z;
  const radialDist = Math.sqrt(dx * dx + dz * dz);
  if (!this._lapArmed && radialDist >= this._lapArmDistance) {
    this._lapArmed = true;
  }
  if (!this._hasExitedStartZone && radialDist >= this._lapExitRadius) {
    this._hasExitedStartZone = true;
  }
  if (!this._lapArmed || !this._hasExitedStartZone) return;

  const speed = Math.abs(this.erth.store.get("mkjs_speed") || 0);
  if (radialDist <= this._lapTriggerRadius && speed > 3) {
    this._completeLap();
    this._lapArmed = false;
    this._hasExitedStartZone = false;
    this._lapCooldownTimer = this._lapCooldown;
  }
};

// Called by external trigger (e.g., checkpoint behavior) to complete a lap
this._completeLap = function() {
  if (!this._gameStarted || this._gameOver) return;

  let lapTime = this._currentLapTime;
  if (lapTime <= 0) return;

  this._lapTimes.push(lapTime);

  // Update best lap
  if (this._bestLapTime === 0 || lapTime < this._bestLapTime) {
    this._bestLapTime = lapTime;
    this.erth.store.set("mkjs_bestLapTime", this._bestLapTime);
  }

  // Check if race is complete
  if (this._currentLap >= this._totalLaps) {
    this._endGame();
    return;
  }

  // Start next lap
  this._currentLap++;
  this._currentLapTime = 0;
  this.erth.store.set("mkjs_currentLap", this._currentLap);
  this.erth.store.set("mkjs_currentLapTime", 0);
};

this._endGame = function() {
  this._gameOver = true;
  this.erth.store.set("mkjs_gameOver", true);

  // Stop BGM, play game over SFX
  if (this._bgm) {
    this._bgm.pause();
    this._bgm.currentTime = 0;
  }
  if (this._gameOverSfx) {
    this._gameOverSfx.play().catch(function() {});
  }
};

this._restart = function() {
  // Reset all state
  this._gameStarted = false;
  this._gameOver = false;
  this._countdown = -1;
  this._currentLap = 0;
  this._currentLapTime = 0;
  this._totalTime = 0;
  this._bestLapTime = 0;
  this._lapTimes = [];
  this._lapArmed = false;
  this._hasExitedStartZone = false;
  this._lapCooldownTimer = 0;

  // Write reset state to store
  this.erth.store.set("mkjs_gameStarted", false);
  this.erth.store.set("mkjs_gameOver", false);
  this.erth.store.set("mkjs_countdown", -1);
  this.erth.store.set("mkjs_currentLap", 0);
  this.erth.store.set("mkjs_currentLapTime", 0);
  this.erth.store.set("mkjs_totalTime", 0);
  this.erth.store.set("mkjs_bestLapTime", 0);

  // Broadcast reset to all behaviors on Player
  let playerObj = game.scene.getObjectByName("Player");
  if (playerObj && game.behaviorManager) {
    game.behaviorManager.sendEventToObjectBehaviors(playerObj, "reset", {});
    playerObj.traverse(function(child) {
      if (child !== playerObj) {
        game.behaviorManager.sendEventToObjectBehaviors(child, "reset", {});
      }
    }.bind(this));
  }

  // Restart countdown
  this._startCountdown();
};

this.onEvent = function(msg, data) {
  if (msg === "lapComplete") {
    this._completeLap();
  }
  if (msg === "restart") {
    this._restart();
  }
  if (msg === "startCountdown") {
    this._startCountdown();
  }
};

this.dispose = function() {
  if (this._bgm) {
    this._bgm.pause();
    this._bgm = null;
  }
  if (this._startSfx) {
    this._startSfx = null;
  }
  if (this._gameOverSfx) {
    this._gameOverSfx = null;
  }
  if (typeof window !== "undefined" && window.removeEventListener && this._onKeyDown) {
    window.removeEventListener("keydown", this._onKeyDown);
  }
  this.game = null;
};

// Time format helper: ms → "MM:SS.MS"
this._formatTime = function(milliseconds) {
  let ms = Math.max(0, milliseconds);
  let totalSeconds = Math.floor(ms / 1000);
  let minutes = Math.floor(totalSeconds / 60);
  let seconds = totalSeconds % 60;
  let centiseconds = Math.floor((ms % 1000) / 10);
  let minStr = minutes < 10 ? "0" + minutes : "" + minutes;
  let secStr = seconds < 10 ? "0" + seconds : "" + seconds;
  let csStr = centiseconds < 10 ? "0" + centiseconds : "" + centiseconds;
  return minStr + ":" + secStr + "." + csStr;
};
