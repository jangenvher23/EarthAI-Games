// Mario Kart JS — Racing HUD
// Ported from GameUI.jsx (React → CanvasTexture overlay on uiCamera)
// Uses CanvasTexture for reliable cross-platform text rendering.

let game;
let hudCanvas, hudCtx, hudTexture, hudMesh;
const HUD_MESH_NAME = "MKJS_HUD_RUNTIME";

function markRuntimeOnly(obj) {
  obj.userData = obj.userData || {};
  obj.userData.isRuntimeOnly = true;
  if (obj.children) {
    for (let i = 0; i < obj.children.length; i++) {
      markRuntimeOnly(obj.children[i]);
    }
  }
  return obj;
}

this._formatTime = function(ms) {
  if (!ms || ms <= 0) return "00:00.00";
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  const centis = Math.floor((ms % 1000) / 10);
  return (min < 10 ? "0" : "") + min + ":" + (sec < 10 ? "0" : "") + sec + "." + (centis < 10 ? "0" : "") + centis;
};

this.init = function(_game) {
    game = _game;
  // Read attributes
  this._showLapTimer = this.getAttribute("showLapTimer");
  this._showBestLap = this.getAttribute("showBestLap");
  this._countdownFontSize = this.getAttribute("countdownFontSize");
  this._timerFontSize = this.getAttribute("timerFontSize");

  // Cached store values to avoid redundant redraws
  this._prevPhase = "";
  this._prevCountdown = -99;
  this._prevLap = -1;
  this._prevLapTime = -1;
  this._prevTotalTime = -1;
  this._prevBestLap = -1;
  this._prevGameOver = false;

  // Create canvas HUD
  hudCanvas = document.createElement("canvas"); // @check-ok
  hudCanvas.width = 2048;
  hudCanvas.height = 1024;
  hudCtx = hudCanvas.getContext("2d");

  hudTexture = new THREE.CanvasTexture(hudCanvas);
  hudTexture.minFilter = THREE.LinearFilter;
  hudTexture.magFilter = THREE.LinearFilter;
  hudTexture.generateMipmaps = false;

  let mat = new THREE.MeshBasicNodeMaterial({
    map: hudTexture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  let geom = new THREE.PlaneGeometry(2, 1);
  hudMesh = new THREE.Mesh(geom, mat);
  hudMesh.name = HUD_MESH_NAME;
  hudMesh.renderOrder = 9999;
  hudMesh.frustumCulled = false;
  markRuntimeOnly(hudMesh);

  // Attach to UI camera for fullscreen overlay (deferred retry if uiCamera not ready)
  hudMesh.position.set(0, 0, -1);
  this._hudParented = false;
  if (game.uiCamera) {
    const existingHud = game.uiCamera.getObjectByName(HUD_MESH_NAME);
    if (existingHud && existingHud.parent) {
      existingHud.parent.remove(existingHud);
    }
    game.uiCamera.add(hudMesh);
    this._hudParented = true;
  }
};

this.update = function(deltaTime) {
  if (!hudCtx) return;

  // Deferred retry: parent HUD mesh to uiCamera if not yet parented
  if (!this._hudParented && game.uiCamera && hudMesh) {
    game.uiCamera.add(hudMesh);
    this._hudParented = true;
  }

  // Read store values — derive phase from gameManager store keys
  let countdown = this.erth.store.get("mkjs_countdown");
  let gameStarted = this.erth.store.get("mkjs_gameStarted");
  let gameOver = this.erth.store.get("mkjs_gameOver");
  let currentLap = this.erth.store.get("mkjs_currentLap") || 0;
  let totalLaps = this.erth.store.get("mkjs_totalLaps") || 3;
  let currentLapTime = this.erth.store.get("mkjs_currentLapTime") || 0;
  let totalTime = this.erth.store.get("mkjs_totalTime") || 0;
  let bestLapTime = this.erth.store.get("mkjs_bestLapTime") || 0;
  let isTimeTrial = this.erth.store.get("mkjs_isTimeTrial");

  // Derive phase from store state
  let phase = "idle";
  if (gameOver) {
    phase = "gameOver";
  } else if (gameStarted) {
    phase = "racing";
  } else if (countdown !== undefined && countdown >= 0) {
    phase = "countdown";
  }

  // Skip redraw if nothing changed (except during racing — timer ticks)
  let needsRedraw = false;
  if (phase !== this._prevPhase) needsRedraw = true;
  if (countdown !== this._prevCountdown) needsRedraw = true;
  if (currentLap !== this._prevLap) needsRedraw = true;
  if (gameOver !== this._prevGameOver) needsRedraw = true;
  if (phase === "racing") needsRedraw = true;

  if (!needsRedraw) return;

  this._prevPhase = phase;
  this._prevCountdown = countdown;
  this._prevLap = currentLap;
  this._prevTotalTime = totalTime;
  this._prevBestLap = bestLapTime;
  this._prevGameOver = gameOver;

  let w = hudCanvas.width;
  let h = hudCanvas.height;
  hudCtx.clearRect(0, 0, w, h);

  if (phase === "countdown") {
    this._drawCountdown(w, h, countdown);
  } else if (phase === "racing") {
    this._drawRacingHUD(w, h, currentLap, totalLaps, currentLapTime, totalTime, bestLapTime, isTimeTrial);
  } else if (phase === "gameOver") {
    this._drawGameOver(w, h, totalTime, bestLapTime, isTimeTrial);
  }

  hudTexture.needsUpdate = true;
};

this._drawCountdown = function(w, h, countdown) {
  let text = countdown > 0 ? "" + countdown : "GO!";
  let color = countdown > 0 ? "#ff3333" : "#33ff33";
  let fontSize = this._countdownFontSize;

  hudCtx.textAlign = "center";
  hudCtx.textBaseline = "middle";
  hudCtx.font = "900 " + fontSize + "px Arial";

  // Shadow
  hudCtx.fillStyle = "#000000";
  hudCtx.fillText(text, w / 2 + 3, h / 2 + 3);

  // Foreground
  hudCtx.fillStyle = color;
  hudCtx.fillText(text, w / 2, h / 2);
};

this._drawRacingHUD = function(w, h, currentLap, totalLaps, currentLapTime, totalTime, bestLapTime, isTimeTrial) {
  let fontSize = this._timerFontSize * 1.35;

  // Top-right: Lap counter
  hudCtx.textAlign = "right";
  hudCtx.textBaseline = "top";
  hudCtx.font = "900 " + (fontSize + 8) + "px Arial";

  hudCtx.fillStyle = "#000000";
  hudCtx.fillText("LAP " + currentLap + " / " + totalLaps, w - 24, 26);
  hudCtx.fillStyle = "#ffffff";
  hudCtx.fillText("LAP " + currentLap + " / " + totalLaps, w - 28, 22);

  if (isTimeTrial && this._showLapTimer) {
    // Lap time
    hudCtx.textAlign = "center";
    hudCtx.font = "400 " + fontSize + "px monospace";

    let lapLabel = "Lap Time: " + this._formatTime(currentLapTime);
    hudCtx.fillStyle = "#000000";
    hudCtx.fillText(lapLabel, w / 2 + 2, 26 + 2);
    hudCtx.fillStyle = "#ffffff";
    hudCtx.fillText(lapLabel, w / 2, 26);

    // Best lap
    if (this._showBestLap && bestLapTime > 0) {
      let bestLabel = "Best: " + this._formatTime(bestLapTime);
      hudCtx.fillStyle = "#000000";
      hudCtx.fillText(bestLabel, w / 2 + 2, 26 + fontSize + 12 + 2);
      hudCtx.fillStyle = "#ffdd44";
      hudCtx.fillText(bestLabel, w / 2, 26 + fontSize + 12);
    }

    // Total time
    let totalLabel = "Total: " + this._formatTime(totalTime);
    let totalY = 26 + (fontSize + 12) * 2;
    hudCtx.fillStyle = "#000000";
    hudCtx.fillText(totalLabel, w / 2 + 2, totalY + 2);
    hudCtx.fillStyle = "#cccccc";
    hudCtx.fillText(totalLabel, w / 2, totalY);
  } else {
    // Regular mode: just total time
    hudCtx.textAlign = "left";
    hudCtx.font = "400 " + fontSize + "px monospace";

    let timeLabel = "Time: " + this._formatTime(totalTime);
    hudCtx.fillStyle = "#000000";
    hudCtx.fillText(timeLabel, 22, 18 + 1);
    hudCtx.fillStyle = "#ffffff";
    hudCtx.fillText(timeLabel, 20, 18);
  }
};

this._drawGameOver = function(w, h, totalTime, bestLapTime, isTimeTrial) {
  // Semi-transparent backdrop
  hudCtx.fillStyle = "rgba(0, 0, 0, 0.6)";
  hudCtx.fillRect(w * 0.15, h * 0.15, w * 0.7, h * 0.7);

  hudCtx.textAlign = "center";
  hudCtx.textBaseline = "middle";

  // Title
  hudCtx.font = "900 56px Arial";
  hudCtx.fillStyle = "#000000";
  hudCtx.fillText("RACE COMPLETE", w / 2 + 3, h * 0.3 + 3);
  hudCtx.fillStyle = "#ffcc00";
  hudCtx.fillText("RACE COMPLETE", w / 2, h * 0.3);

  // Total time
  hudCtx.font = "700 28px monospace";
  hudCtx.fillStyle = "#ffffff";
  hudCtx.fillText("Total Time: " + this._formatTime(totalTime), w / 2, h * 0.45);

  // Best lap (time trial only)
  if (isTimeTrial && bestLapTime > 0) {
    hudCtx.fillStyle = "#ffdd44";
    hudCtx.fillText("Best Lap: " + this._formatTime(bestLapTime), w / 2, h * 0.55);
  }

  // Restart hint
  hudCtx.font = "400 22px Arial";
  hudCtx.fillStyle = "#aaaaaa";
  hudCtx.fillText("Press R to restart", w / 2, h * 0.7);
};

this.dispose = function() {
  if (hudMesh && hudMesh.parent) {
    hudMesh.parent.remove(hudMesh);
  }
  if (hudMesh) {
    hudMesh.geometry.dispose();
    hudMesh.material.dispose();
  }
  if (hudTexture) {
    hudTexture.dispose();
  }
  hudCanvas = null;
  hudCtx = null;
  hudTexture = null;
  hudMesh = null;
};

// HUD uses CanvasTexture on a mesh — editor preview stubs required
this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
