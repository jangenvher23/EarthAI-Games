// TR HUD — TriggerRally racing HUD overlay
// CanvasTexture on plane parented to uiCamera for reliable cross-platform text

let game;
let hudCanvas, hudCtx, hudTexture, hudMesh, hudGeo, hudMat;
let splitShowTime = 0;
let lastSplitValue = null;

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

function formatTime(t) {
  if (t < 0) { t = 0; }
  let mins = Math.floor(t / 60);
  let secs = Math.floor(t) % 60;
  let cs = Math.floor((t * 100) % 100);
  let sStr = secs < 10 ? '0' + secs : '' + secs;
  let csStr = cs < 10 ? '0' + cs : '' + cs;
  return mins + ':' + sStr + '.' + csStr;
}

function drawPanel(ctx, x, y, w, h, radius) {
  ctx.fillStyle = 'rgba(0, 10, 30, 0.55)';
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

function textWithShadow(ctx, text, x, y, color) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

this.init = function(_game) {
    game = _game;
  hudCanvas = document.createElement('canvas'); // @check-ok
  hudCanvas.width = 1024;
  hudCanvas.height = 512;
  hudCtx = hudCanvas.getContext('2d');

  hudTexture = new THREE.CanvasTexture(hudCanvas);
  hudTexture.minFilter = THREE.LinearFilter;
  hudTexture.magFilter = THREE.LinearFilter;

  hudMat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  hudMat.colorNode = THREE.TSL.texture(hudTexture);
  hudMat.opacityNode = THREE.TSL.texture(hudTexture).a;

  hudGeo = new THREE.PlaneGeometry(2, 1);
  hudMesh = new THREE.Mesh(hudGeo, hudMat);
  hudMesh.renderOrder = 9999;
  hudMesh.frustumCulled = false;
  markRuntimeOnly(hudMesh);

  if (game.uiCamera) {
    hudMesh.position.set(0, 0, -1);
    game.uiCamera.add(hudMesh);
  } else {
    hudMesh.position.set(0, 0, -1);
    game.camera.add(hudMesh);
  }

  splitShowTime = 0;
  lastSplitValue = null;
};

this.update = function(deltaTime) {
  if (!hudCtx) { return; }

  let w = hudCanvas.width;
  let h = hudCanvas.height;
  hudCtx.clearRect(0, 0, w, h);

  let state = this.erth.store.get('tr_raceState') || 'waiting';
  let currentTime = this.erth.store.get('tr_currentTime') || 0;
  let countdown = this.erth.store.get('tr_countdownValue');
  let cp = this.erth.store.get('tr_currentCheckpoint') || 0;
  let totalCp = this.erth.store.get('tr_totalCheckpoints') || 7;
  let speed = this.erth.store.get('tr_speed') || 0;
  let rpm = this.erth.store.get('tr_rpm') || 0;
  let gear = this.erth.store.get('tr_gear') || 1;
  let splitDelta = this.erth.store.get('tr_lastSplitDelta');
  let bestTime = this.erth.store.get('tr_bestTime');
  let finalTime = this.erth.store.get('tr_finalTime');

  // Track split delta display timer
  if (splitDelta !== null && splitDelta !== lastSplitValue) {
    lastSplitValue = splitDelta;
    splitShowTime = this.getAttribute("splitDisplayDuration") || 2.0;
  }
  if (splitShowTime > 0) {
    splitShowTime -= deltaTime;
  }

  if (state === 'waiting') {
    this._drawWaiting(w, h);
  } else if (state === 'countdown') {
    this._drawCountdown(w, h, countdown);
  } else if (state === 'racing') {
    this._drawRacing(w, h, currentTime, cp, totalCp, speed, rpm, gear);
    if (splitShowTime > 0 && lastSplitValue !== null) {
      this._drawSplit(w, h, lastSplitValue);
    }
  } else if (state === 'finished') {
    this._drawFinish(w, h, finalTime, bestTime);
  }

  hudTexture.needsUpdate = true;
};

// ── Waiting State ──────────────────────────────────────────
this._drawWaiting = function(w, h) {
  let trackName = this.getAttribute("trackName") || 'Trigger Rally — Alpine';

  // Track name at top
  hudCtx.textAlign = 'center';
  hudCtx.textBaseline = 'middle';
  drawPanel(hudCtx, w * 0.2, 20, w * 0.6, 50, 8);
  hudCtx.font = 'bold 28px sans-serif';
  textWithShadow(hudCtx, trackName, w / 2, 46, '#b0d0ff');

  // Start prompt
  drawPanel(hudCtx, w * 0.25, h * 0.45, w * 0.5, 60, 8);
  hudCtx.font = 'bold 32px sans-serif';
  textWithShadow(hudCtx, 'Press ENTER to start', w / 2, h * 0.45 + 30, '#ffffff');
};

// ── Countdown ──────────────────────────────────────────────
this._drawCountdown = function(w, h, countdown) {
  let text = (countdown !== null && countdown > 0) ? '' + Math.ceil(countdown) : 'GO!';
  let color = (countdown !== null && countdown > 0) ? '#ffffff' : '#33ff55';

  hudCtx.textAlign = 'center';
  hudCtx.textBaseline = 'middle';
  hudCtx.font = 'bold 120px sans-serif';

  // Drop shadow
  hudCtx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  hudCtx.fillText(text, w / 2 + 4, h * 0.38 + 4);
  hudCtx.fillStyle = color;
  hudCtx.fillText(text, w / 2, h * 0.38);
};

// ── Racing HUD ─────────────────────────────────────────────
this._drawRacing = function(w, h, currentTime, cp, totalCp, speed, rpm, gear) {
  // ── Timer panel (top center) ──
  drawPanel(hudCtx, w * 0.35, 8, w * 0.3, 52, 8);
  hudCtx.textAlign = 'center';
  hudCtx.textBaseline = 'middle';
  hudCtx.font = 'bold 38px monospace';
  textWithShadow(hudCtx, formatTime(currentTime), w / 2, 34, '#ffffff');

  // ── Checkpoint panel (top right) ──
  drawPanel(hudCtx, w - 185, 8, 175, 52, 8);
  hudCtx.textAlign = 'right';
  hudCtx.font = 'bold 28px sans-serif';
  textWithShadow(hudCtx, 'CP  ' + cp + ' / ' + totalCp, w - 20, 34, '#b0d0ff');

  // ── Speed + gear panel (bottom right) ──
  let panelX = w - 260;
  let panelY = h - 160;
  drawPanel(hudCtx, panelX, panelY, 250, 150, 10);

  // RPM bar
  let maxRpm = this.getAttribute("maxRpm") || 9500;
  let redlineRpm = this.getAttribute("redlineRpm") || 9200;
  let rpmFrac = Math.min(rpm / maxRpm, 1.0);
  let barX = panelX + 15;
  let barY = panelY + 12;
  let barW = 220;
  let barH = 14;

  // Bar background
  hudCtx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  hudCtx.fillRect(barX, barY, barW, barH);

  // RPM fill with gradient
  let redlineFrac = redlineRpm / maxRpm;
  let fillW = barW * rpmFrac;
  if (rpmFrac > 0) {
    let grad = hudCtx.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, '#33cc33');
    grad.addColorStop(redlineFrac * 0.7, '#cccc33');
    grad.addColorStop(redlineFrac, '#ff4444');
    grad.addColorStop(1.0, '#ff0000');
    hudCtx.fillStyle = grad;
    hudCtx.fillRect(barX, barY, fillW, barH);
  }

  // Redline marker
  let redlineX = barX + barW * redlineFrac;
  hudCtx.strokeStyle = '#ff2222';
  hudCtx.lineWidth = 2;
  hudCtx.beginPath();
  hudCtx.moveTo(redlineX, barY - 2);
  hudCtx.lineTo(redlineX, barY + barH + 2);
  hudCtx.stroke();

  // Speed (km/h)
  let kmh = Math.round(speed * 3.6);
  hudCtx.textAlign = 'right';
  hudCtx.textBaseline = 'middle';
  hudCtx.font = 'bold 58px monospace';
  textWithShadow(hudCtx, '' + kmh, panelX + 200, panelY + 72, '#ffffff');

  hudCtx.font = 'bold 20px sans-serif';
  textWithShadow(hudCtx, 'km/h', panelX + 235, panelY + 72, '#8899bb');

  // Gear indicator
  let gearText = 'N';
  if (gear === -1) { gearText = 'R'; }
  else if (gear === 0) { gearText = 'N'; }
  else { gearText = '' + gear; }

  hudCtx.textAlign = 'center';
  hudCtx.font = 'bold 42px monospace';
  let gearColor = (rpmFrac > redlineFrac) ? '#ff4444' : '#b0d0ff';
  textWithShadow(hudCtx, gearText, panelX + 40, panelY + 120, gearColor);

  // Gear label
  hudCtx.font = '16px sans-serif';
  textWithShadow(hudCtx, 'GEAR', panelX + 40, panelY + 145, '#667799');
};

// ── Split Time Delta ───────────────────────────────────────
this._drawSplit = function(w, h, delta) {
  let sign = delta >= 0 ? '+' : '-';
  let absDelta = Math.abs(delta);
  let text = sign + absDelta.toFixed(2) + 's';
  let color = delta < 0 ? '#33ff55' : '#ff4444';

  // Fade out as splitShowTime approaches 0
  let maxDur = this.getAttribute("splitDisplayDuration") || 2.0;
  let alpha = Math.min(splitShowTime / (maxDur * 0.3), 1.0);

  hudCtx.save();
  hudCtx.globalAlpha = alpha;
  hudCtx.textAlign = 'center';
  hudCtx.textBaseline = 'middle';

  drawPanel(hudCtx, w * 0.38, h * 0.42, w * 0.24, 50, 8);
  hudCtx.font = 'bold 36px monospace';
  textWithShadow(hudCtx, text, w / 2, h * 0.42 + 25, color);

  hudCtx.restore();
};

// ── Finish Display ─────────────────────────────────────────
this._drawFinish = function(w, h, finalTime, bestTime) {
  hudCtx.textAlign = 'center';
  hudCtx.textBaseline = 'middle';

  // FINISH banner
  drawPanel(hudCtx, w * 0.15, h * 0.15, w * 0.7, 200, 12);

  hudCtx.font = 'bold 80px sans-serif';
  textWithShadow(hudCtx, 'FINISH!', w / 2, h * 0.25, '#33ff55');

  // Final time
  let timeStr = finalTime != null ? formatTime(finalTime) : '--:--.--';
  hudCtx.font = 'bold 44px monospace';
  textWithShadow(hudCtx, timeStr, w / 2, h * 0.36, '#ffffff');

  // Best time comparison
  if (bestTime != null && finalTime != null) {
    let diff = finalTime - bestTime;
    let diffSign = diff >= 0 ? '+' : '-';
    let diffText = diffSign + Math.abs(diff).toFixed(2) + 's';
    let diffColor = diff <= 0 ? '#33ff55' : '#ff4444';
    let label = diff <= 0 ? 'NEW BEST!' : 'Best: ' + formatTime(bestTime);

    hudCtx.font = 'bold 26px monospace';
    textWithShadow(hudCtx, diffText, w / 2, h * 0.44, diffColor);
    hudCtx.font = '22px sans-serif';
    textWithShadow(hudCtx, label, w / 2, h * 0.50, '#b0d0ff');
  }

  // Restart prompt
  drawPanel(hudCtx, w * 0.28, h * 0.68, w * 0.44, 48, 8);
  hudCtx.font = 'bold 26px sans-serif';
  textWithShadow(hudCtx, 'Press R to restart', w / 2, h * 0.68 + 24, '#ffffff');
};

// ── Dispose ────────────────────────────────────────────────
this.dispose = function() {
  if (hudMesh && hudMesh.parent) {
    hudMesh.parent.remove(hudMesh);
  }
  if (hudGeo) { hudGeo.dispose(); }
  if (hudMat) { hudMat.dispose(); }
  if (hudTexture) { hudTexture.dispose(); }
  hudCanvas = null;
  hudCtx = null;
  hudTexture = null;
  hudMesh = null;
  hudGeo = null;
  hudMat = null;
};

this.onEditorAdded = function() {};
this.onEditorDispose = function() {};
