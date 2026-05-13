/**
 * Snake 3D — background music (behavior id: snake.audio)
 * Attributes:
 *   music   — audio asset (import name or binding)
 *   volume  — 1–100 (default 50 = 50%)
 */

let game;
let htmlAudio = null;
let loadStarted = false;
let lastPlayNonce = 0;
let wantStart = false;

const LOG_TAG = "[snake.audio]";

function volumePercentTo01(self) {
  let v = self.getAttribute("volume");
  if (v == null || v === "") return 0.5;
  let n = typeof v === "number" ? v : parseFloat(String(v), 10);
  if (!isFinite(n)) return 0.5;
  n = Math.max(1, Math.min(100, Math.round(n)));
  return n / 100;
}

function tryPlayHtml(self) {
  if (!htmlAudio) return;
  try {
    htmlAudio.volume = volumePercentTo01(self);
    const p = htmlAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(function (err) {
        console.warn(LOG_TAG, "play() rejected", err);
      });
    }
  } catch (e) {
    console.warn(LOG_TAG, "play failed", e);
  }
  wantStart = false;
}

function setupHtmlAudio(self) {
  if (htmlAudio || loadStarted) return;
  const ref = self.getAttribute("music") || self.getAttribute("soundFile");
  if (!ref || !self.erth || !self.erth.asset || !self.erth.asset.audio) {
    console.warn(LOG_TAG, "missing music attribute or erth.asset.audio");
    return;
  }
  loadStarted = true;
  if (self.erth && self.erth.store) {
    lastPlayNonce = (self.erth.store.get("snake_play_nonce") || 0) | 0;
  }

  self.erth.asset.audio
    .getUrl(ref)
    .then(function (url) {
      htmlAudio = new Audio(url);
      htmlAudio.loop = true;
      htmlAudio.volume = volumePercentTo01(self);
      if (wantStart) {
        tryPlayHtml(self);
      }
    })
    .catch(function (e) {
      console.warn(LOG_TAG, "getUrl failed", e);
      loadStarted = false;
    });
}

function setupAudio(self, _game) {
  game = _game;
  if (!game) return;
  setupHtmlAudio(self);
}

this.init = function (_game) {
  setupAudio(this, _game);
};

this.onStart = function (_game) {
  setupAudio(this, _game);
};

this.update = function () {
  if (!this.erth || !this.erth.store) return;
  if (htmlAudio) {
    htmlAudio.muted = !!this.erth.store.get("snake_bgm_muted");
  }
  const n = (this.erth.store.get("snake_play_nonce") || 0) | 0;
  if (n > lastPlayNonce) {
    lastPlayNonce = n;
    wantStart = true;
  }
  if (wantStart && htmlAudio) {
    tryPlayHtml(this);
  }
};

this.dispose = function () {
  if (htmlAudio) {
    try {
      htmlAudio.pause();
      htmlAudio.src = "";
    } catch (_e) {}
    htmlAudio = null;
  }
  loadStarted = false;
  game = null;
};

this.onStop = function () {
  this.dispose();
};
