// 2048 Game — ported from gabrielecirulli/2048
// UIKit-rendered fullscreen 2D puzzle

// --- Tile color map (source-faithful, hex integers for UIKit) ---
const self = this;
let game;

const SAVETHRESHOLD = 5;
let saveTimer = 0;
let savedHighscore = 0;
let gameLoginEvent = undefined;

const TILE_COLORS = {
  2: { bg: 0xeee4da, fg: 0x776e65 },
  4: { bg: 0xede0c8, fg: 0x776e65 },
  8: { bg: 0xf2b179, fg: 0xf9f6f2 },
  16: { bg: 0xf59563, fg: 0xf9f6f2 },
  32: { bg: 0xf67c5f, fg: 0xf9f6f2 },
  64: { bg: 0xf65e3b, fg: 0xf9f6f2 },
  128: { bg: 0xedcf72, fg: 0xf9f6f2 },
  256: { bg: 0xedcc61, fg: 0xf9f6f2 },
  512: { bg: 0xedc850, fg: 0xf9f6f2 },
  1024: { bg: 0xedc53f, fg: 0xf9f6f2 },
  2048: { bg: 0xedc22e, fg: 0xf9f6f2 }
};
const SUPER_COLOR = { bg: 0x3c3a32, fg: 0xf9f6f2 };

// --- UIKit layout constants ---
const GRID_TOTAL = 480;
const G_PAD = 12;
const G_GAP = 10;
const GRID_BG_C = 0xbbada0;
const EMPTY_BG_C = 0xeee4da;
const EMPTY_OP = 0.35;
const DARK_C = 0x776e65;
const SCORE_LBL_C = 0xeee4da;
const BTN_BG_C = 0x8f7a66;
const BTN_FG_C = 0xf9f6f2;

// --- Helpers ---
function uiCellSize(gs) {
  return Math.floor((GRID_TOTAL - G_PAD * 2 - G_GAP * (gs - 1)) / gs);
}

function tileFontSize(value, cs) {
  if (value >= 1000) return Math.floor(cs * 0.28);
  if (value >= 100) return Math.floor(cs * 0.35);
  return Math.floor(cs * 0.45);
}

function intToHex(n) {
  return '#' + n.toString(16).padStart(6, '0');
}

// --- Grid class ---
function Grid(size) {
  this.size = size;
  this.cells = [];
  for (let x = 0; x < size; x++) {
    this.cells[x] = [];
    for (let y = 0; y < size; y++) {
      this.cells[x][y] = null;
    }
  }
}
Grid.prototype.availableCells = function () {
  const out = [];
  for (let x = 0; x < this.size; x++)
    for (let y = 0; y < this.size; y++)
      if (!this.cells[x][y]) out.push({ x: x, y: y });
  return out;
};
Grid.prototype.cellsAvailable = function () {
  return this.availableCells().length > 0;
};
Grid.prototype.cellContent = function (c) {
  if (c.x >= 0 && c.x < this.size && c.y >= 0 && c.y < this.size)
    return this.cells[c.x][c.y];
  return null;
};
Grid.prototype.cellAvailable = function (c) { return !this.cellContent(c); };
Grid.prototype.insertTile = function (t) { this.cells[t.x][t.y] = t; };
Grid.prototype.removeTile = function (t) { this.cells[t.x][t.y] = null; };
Grid.prototype.withinBounds = function (p) {
  return p.x >= 0 && p.x < this.size && p.y >= 0 && p.y < this.size;
};
Grid.prototype.randomAvailableCell = function () {
  const c = this.availableCells();
  return c.length ? c[Math.floor(Math.random() * c.length)] : null;
};

// --- Tile class ---
function GameTile(pos, value) {
  this.x = pos.x;
  this.y = pos.y;
  this.value = value || 2;
  this.previousPosition = null;
  this.mergedFrom = null;
}
GameTile.prototype.savePosition = function () {
  this.previousPosition = { x: this.x, y: this.y };
};
GameTile.prototype.updatePosition = function (p) {
  this.x = p.x;
  this.y = p.y;
};

// --- Movement vectors (source-faithful) ---
const VECTORS = [
  { x: 0, y: -1 },  // 0 = Up
  { x: 1, y: 0 },   // 1 = Right
  { x: 0, y: 1 },   // 2 = Down
  { x: -1, y: 0 }   // 3 = Left
];

// ========== BEHAVIOR LIFECYCLE ==========

this.init = function (_game) {
  game = _game;
  const gs = this.getAttribute("gridSize") || 4;
  this._gs = gs;
  this._winTile = this.getAttribute("winTile") || 2048;
  this._spawnChance4 = this.getAttribute("spawnChance4") || 0.1;
  this._score = 0;
  this._bestScore = 0;
  this._over = false;
  this._won = false;
  this._keepGoing = false;
  this._dirty = true;
  this._inputQueue = [];
  this._touchStart = { x: 0, y: 0 };
  this._cs = uiCellSize(gs);

  self._keydown = (e) => {
    if (e.code === 'KeyR') self._restart();
  };

  gameLoginEvent = EventBus.instance.subscribe("login.finished", this._onLoginSuccessEvent.bind(this));
  document.addEventListener('keydown', self._keydown);

  // === UIKit setup ===
  UIKitPointerEvents.initialize(game);

  const root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    pointerEvents: 'none', visibility: "visible"
  });
  this._root = root;
  this._rootParented = false;
  this._parentRootToCamera(game);

  // --- Header: title + score boxes ---
  const header = new UIKit.Container({
    width: GRID_TOTAL,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', visibility: "visible"
  });
  root.add(header);

  header.add(new UIKit.Text({
    text: '2048',
    fontSize: 60,
    fontWeight: 'bold',
    color: DARK_C, visibility: "visible"
  }));

  const scoresRow = new UIKit.Container({
    flexDirection: 'row',
    gap: 8, visibility: "visible"
  });
  header.add(scoresRow);

  this._scoreValueText = this._addScoreBox(scoresRow, 'SCORE', '0');
  this._bestValueText = this._addScoreBox(scoresRow, 'BEST', '0');

  // --- Subtitle row ---
  const subRow = new UIKit.Container({
    width: GRID_TOTAL,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 4, visibility: "visible"
  });
  root.add(subRow);

  subRow.add(new UIKit.Text({
    text: 'Join the numbers and get to ' + this._winTile + '!',
    fontSize: 16,
    color: DARK_C, visibility: "visible"
  }));

  const newGameBtn = new UIKit.Container({
    backgroundColor: BTN_BG_C,
    borderRadius: 4,
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 16,
    paddingRight: 16,
    pointerEvents: 'auto',
    cursor: 'pointer',
    hover: { opacity: 0.85 },
    onClick: function () { self._restart(); }, visibility: "visible"
  });
  newGameBtn.add(new UIKit.Text({
    text: 'New Game',
    fontSize: 14,
    fontWeight: 'bold',
    color: BTN_FG_C, visibility: "visible"
  }));
  subRow.add(newGameBtn);

  // --- Grid area (positioning context for grid + overlays) ---
  const gridArea = new UIKit.Container({
    width: GRID_TOTAL,
    height: GRID_TOTAL, visibility: "visible"
  });
  root.add(gridArea);

  // Grid container (absolute fill within gridArea)
  const gridContainer = new UIKit.Container({
    positionType: 'absolute',
    positionTop: 0,
    positionLeft: 0,
    positionRight: 0,
    positionBottom: 0,
    backgroundColor: GRID_BG_C,
    borderRadius: 8,
    flexDirection: 'column',
    padding: G_PAD,
    gap: G_GAP,
    justifyContent: 'center',
    alignItems: 'center', visibility: "visible"
  });
  gridArea.add(gridContainer);

  // Build cell grid
  const cs = this._cs;
  this._cellContainers = [];
  this._cellTexts = [];
  for (let row = 0; row < gs; row++) {
    this._cellContainers[row] = [];
    this._cellTexts[row] = [];
    const rowC = new UIKit.Container({
      flexDirection: 'row',
      gap: G_GAP, visibility: "visible"
    });
    gridContainer.add(rowC);
    for (let col = 0; col < gs; col++) {
      const cell = new UIKit.Container({
        width: cs,
        height: cs,
        backgroundColor: EMPTY_BG_C,
        opacity: EMPTY_OP,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center', visibility: "visible"
      });
      const txt = new UIKit.Text({
        text: '',
        fontSize: Math.floor(cs * 0.45),
        fontWeight: 'bold',
        color: DARK_C,
        textAlign: 'center', visibility: "visible"
      });
      cell.add(txt);
      rowC.add(cell);
      this._cellContainers[row][col] = cell;
      this._cellTexts[row][col] = txt;
    }
  }

  // --- Game Over overlay (absolute over grid) ---
  this._gameOverOverlay = this._buildOverlay(
    gridArea, 'Game Over!', DARK_C, 0xeee4da, 0.73, false
  );

  // --- Win overlay (absolute over grid) ---
  this._winOverlay = this._buildOverlay(
    gridArea, 'You Win!', BTN_FG_C, 0xedc22e, 0.6, true
  );

  // --- Instructions ---
  root.add(new UIKit.Text({
    text: 'Arrow keys to move \u2022 R to restart \u2022 Swipe on mobile',
    fontSize: 14,
    color: DARK_C,
    textAlign: 'center', visibility: "visible"
  }));

  // === Input — polled per-frame via InputManager ===
  this._inputPrev = { up: false, down: false, left: false, right: false, restart: false };
  this._touchAxisLatched = false;

  // Create Grid
  this._grid = new Grid(gs);
};

this._onLoginSuccessEvent = function (event, data) {
  sendHighscore("api:gameProgress:get", {},
    function (response) {
      if (!response || !response.success) {
        console.error("[2048] No best score to retrieve from the backend...", response);
      } else {
        const _highScore = response.data.metadata.highscore;
        self._bestScore = _highScore ?? 0;
        savedHighscore = _highScore ?? 0;
        if (self._bestValueText) self._bestValueText.setProperties({ text: '' + self._bestScore });
      }

      // Start Game
      self._addStartTiles();
      self._updateUI();
    }
  );
}

// --- Camera parenting (deferred retry) ---
this._parentRootToCamera = function (game) {
  if (this._rootParented || !this._root) return;
  const uiCamera = game.uiCamera;
  if (!uiCamera) return;
  uiCamera.add(this._root);
  UIKitPointerEvents.registerRoot(this._root);
  this._rootParented = true;
};

// --- Score box builder ---
this._addScoreBox = function (parent, label, initialValue) {
  const box = new UIKit.Container({
    backgroundColor: GRID_BG_C,
    borderRadius: 4,
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 16,
    paddingRight: 16,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2, visibility: "visible"
  });
  box.add(new UIKit.Text({
    text: label,
    fontSize: 12,
    color: SCORE_LBL_C, visibility: "visible"
  }));
  const valueText = new UIKit.Text({
    text: initialValue,
    fontSize: 22,
    fontWeight: 'bold',
    color: 0xffffff, visibility: "visible"
  });
  box.add(valueText);
  parent.add(box);
  return valueText;
};

// --- Overlay builder ---
this._buildOverlay = function (parent, message, msgColor, bgColor, bgOpacity, showKeepGoing) {
  const overlay = new UIKit.Container({
    positionType: 'absolute',
    positionTop: 0,
    positionLeft: 0,
    positionRight: 0,
    positionBottom: 0,
    backgroundColor: bgColor,
    borderRadius: 8,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    pointerEvents: 'auto', visibility: "visible"
  });
  overlay.setProperties({ visibility: 'hidden' });

  overlay.add(new UIKit.Text({
    text: message,
    fontSize: 48,
    fontWeight: 'bold',
    renderOrder: 3,
    color: msgColor, visibility: "visible",
  }));

  if (showKeepGoing) {
    const keepBtn = new UIKit.Container({
      backgroundColor: BTN_BG_C,
      opacity: bgOpacity,
      borderRadius: 4,
      paddingTop: 10,
      paddingBottom: 10,
      paddingLeft: 32,
      paddingRight: 32,
      pointerEvents: 'auto',
      hover: { opacity: 0.85 },
      renderOrder: 2,
      onClick: function () {
        self._keepGoing = true;
        self._dirty = true;
      }, visibility: "visible"
    });
    keepBtn.add(new UIKit.Text({
      text: 'Keep going',
      fontSize: 18,
      fontWeight: 'bold',
      cursor: 'pointer',
      renderOrder: 3,
      color: BTN_FG_C, visibility: "visible"
    }));
    overlay.add(keepBtn);
  }

  const retryBtn = new UIKit.Container({
    backgroundColor: BTN_BG_C,
    opacity: bgOpacity,
    borderRadius: 4,
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 32,
    paddingRight: 32,
    pointerEvents: 'auto',
    renderOrder: 2,
    hover: { opacity: 0.85 },
    onClick: function () { self._restart(); }, visibility: "visible"
  });
  retryBtn.add(new UIKit.Text({
    text: 'Try again',
    fontSize: 18,
    fontWeight: 'bold',
    cursor: 'pointer',
    renderOrder: 3,
    color: BTN_FG_C, visibility: "visible"
  }));
  overlay.add(retryBtn);

  parent.add(overlay);
  return overlay;
};

// --- Game state queries ---
this._isTerminated = function () {
  return this._over || (this._won && !this._keepGoing);
};

// --- Game actions ---
this._restart = function () {
  this._grid = new Grid(this._gs);
  this._score = 0;
  this._over = false;
  this._won = false;
  this._keepGoing = false;
  this._addStartTiles();
  this._dirty = true;
};

this._addStartTiles = function () {
  for (let i = 0; i < 2; i++) this._addRandomTile();
};

this._addRandomTile = function () {
  if (this._grid.cellsAvailable()) {
    const val = Math.random() < (1 - this._spawnChance4) ? 2 : 4;
    this._grid.insertTile(new GameTile(this._grid.randomAvailableCell(), val));
  }
};

this._move = function (direction) {
  if (this._isTerminated()) return;
  const vector = VECTORS[direction];
  const traversals = { x: [], y: [] };
  for (let i = 0; i < this._gs; i++) {
    traversals.x.push(i);
    traversals.y.push(i);
  }
  if (vector.x === 1) traversals.x.reverse();
  if (vector.y === 1) traversals.y.reverse();

  for (let x = 0; x < this._gs; x++)
    for (let y = 0; y < this._gs; y++) {
      const t = this._grid.cells[x][y];
      if (t) { t.mergedFrom = null; t.savePosition(); }
    }

  let moved = false;

  traversals.x.forEach((x) => {
    traversals.y.forEach((y) => {
      const cell = { x: x, y: y };
      const tile = this._grid.cellContent(cell);
      if (!tile) return;

      let prev = cell;
      let cur = { x: prev.x + vector.x, y: prev.y + vector.y };
      while (this._grid.withinBounds(cur) && this._grid.cellAvailable(cur)) {
        prev = cur;
        cur = { x: prev.x + vector.x, y: prev.y + vector.y };
      }
      const farthest = prev;
      const next = this._grid.cellContent(cur);

      if (next && next.value === tile.value && !next.mergedFrom) {
        const merged = new GameTile(cur, tile.value * 2);
        merged.mergedFrom = [tile, next];
        this._grid.insertTile(merged);
        this._grid.removeTile(tile);
        tile.updatePosition(cur);
        this._score += merged.value;
        if (this._bestScore < this._score) this._bestScore = this._score;
        if (merged.value === this._winTile) this._won = true;
      } else {
        this._grid.cells[tile.x][tile.y] = null;
        this._grid.cells[farthest.x][farthest.y] = tile;
        tile.updatePosition(farthest);
      }

      if (cell.x !== tile.x || cell.y !== tile.y) moved = true;
    });
  });

  if (moved) {
    this._addRandomTile();
    if (!this._movesAvailable()) this._over = true;
    this._dirty = true;
  }
};

this._movesAvailable = function () {
  if (this._grid.cellsAvailable()) return true;
  for (let x = 0; x < this._gs; x++)
    for (let y = 0; y < this._gs; y++) {
      const tile = this._grid.cellContent({ x: x, y: y });
      if (!tile) continue;
      for (let d = 0; d < 4; d++) {
        const v = VECTORS[d];
        const other = this._grid.cellContent({ x: x + v.x, y: y + v.y });
        if (other && other.value === tile.value) return true;
      }
    }
  return false;
};

// --- UI Update (replaces canvas _renderBoard) ---
this._updateUI = function () {
  const gs = this._gs;
  const cs = this._cs;

  // Update scores
  this._scoreValueText.setProperties({ text: '' + this._score });
  this._bestValueText.setProperties({ text: '' + this._bestScore });

  // Update grid cells
  for (let row = 0; row < gs; row++) {
    for (let col = 0; col < gs; col++) {
      const tile = this._grid.cells[col][row];
      const cellC = this._cellContainers[row][col];
      const cellT = this._cellTexts[row][col];
      if (tile) {
        const colors = TILE_COLORS[tile.value] || SUPER_COLOR;
        cellC.setProperties({
          backgroundColor: colors.bg,
          opacity: 1
        });
        cellT.setProperties({
          text: '' + tile.value,
          color: colors.fg,
          fontSize: tileFontSize(tile.value, cs)
        });
      } else {
        cellC.setProperties({
          backgroundColor: EMPTY_BG_C,
          opacity: EMPTY_OP
        });
        cellT.setProperties({ text: '' });
      }
    }
  }

  // Overlay visibility (UIKit uses setProperties, not .visible)
  if (this._over) {
    this._updateBackend();
    this._gameOverOverlay.setProperties({ visibility: 'visible' });
    this._winOverlay.setProperties({ visibility: 'hidden' });
  } else if (this._won && !this._keepGoing) {
    this._updateBackend();
    this._gameOverOverlay.setProperties({ visibility: 'hidden' });
    this._winOverlay.setProperties({ visibility: 'visible' });
  } else {
    this._gameOverOverlay.setProperties({ visibility: 'hidden' });
    this._winOverlay.setProperties({ visibility: 'hidden' });
  }

  this._dirty = false;
};

// --- Update loop ---
this._pollInput = function () {
  if (!game || !game.inputManager) return;
  const im = game.inputManager;
  const cur = {
    up: !!im.getAction('g2048_Up'),
    down: !!im.getAction('g2048_Down'),
    left: !!im.getAction('g2048_Left'),
    right: !!im.getAction('g2048_Right'),
    restart: !!im.getAction('g2048_Restart'),
  };
  const prev = this._inputPrev;
  if (cur.restart && !prev.restart) this._restart();
  if (!this._isTerminated()) {
    if (cur.up && !prev.up) this._inputQueue.push(0);
    if (cur.right && !prev.right) this._inputQueue.push(1);
    if (cur.down && !prev.down) this._inputQueue.push(2);
    if (cur.left && !prev.left) this._inputQueue.push(3);
  }
  this._inputPrev = cur;

  // Touch swipe via lateral/forward motion edges
  if (im.getMotion) {
    const lateral = im.getMotion('lateral') || 0;
    const forward = im.getMotion('forward') || 0;
    const aL = Math.abs(lateral);
    const aF = Math.abs(forward);
    const engage = 0.4;
    const release = 0.2;
    if (this._touchAxisLatched) {
      if (aL < release && aF < release) this._touchAxisLatched = false;
    } else if (!this._isTerminated()) {
      let dir = -1;
      if (aL > aF && aL > engage) dir = lateral > 0 ? 1 : 3;
      else if (aF > engage) dir = forward > 0 ? 0 : 2;
      if (dir !== -1) {
        this._inputQueue.push(dir);
        this._touchAxisLatched = true;
      }
    }
  }
};

this.update = function (deltaTime) {
  if (!this._rootParented) this._parentRootToCamera(game);
  this._pollInput();
  if (this._inputQueue.length > 0) {
    this._move(this._inputQueue.shift());
  }
  if (this._dirty) this._updateUI();
  if (this._rootParented) {
    UIKitPointerEvents.update(deltaTime);
  }

  // Update Backend every 5 seconds
  saveTimer += deltaTime;
  if (saveTimer < SAVETHRESHOLD) return;
  saveTimer = 0;
  this._updateBackend();
};

this._updateBackend = function () {
  if (savedHighscore >= self._bestScore) {
    saveTimer = 0;
    return;
  }

  const highscoreData = {
    metadata: { highscore: self._bestScore },
  };

  sendHighscore("api:gameProgress:update", highscoreData,
    function (response) {
      if (!response.success) {
        console.error("[2048] Failed to update the best score. Reason:", response.message);
        return;
      } else {
        console.warn("[2048] Best score updated:", self._bestScore);
        savedHighscore = self._bestScore;
        return;
      }
    }
  );

  saveTimer = 0;
}

// --- Cleanup ---
this.dispose = function () {
  if (this._root) {
    UIKitPointerEvents.unregisterRoot(this._root);
    if (this._root.parent) this._root.parent.remove(this._root);
    this._root.dispose();
  }
  UIKitPointerEvents.deinitialize();

  EventBus.instance.unsubscribe(gameLoginEvent);
  document.removeEventListener('keydown', self._keydown);
};

// --- Editor preview (rendering-only, canvas-based static snapshot) ---
// Canvas constants for editor preview only
const EDITOR_CW = 1024;
const EDITOR_CH = 1280;
const EDITOR_GRID_X = 52;
const EDITOR_GRID_Y = 220;
const EDITOR_GRID_PX = 920;
const EDITOR_GRID_PAD = 15;
const EDITOR_GRID_GAP = 15;

const editorCellSize = (gs) =>
  Math.floor((EDITOR_GRID_PX - EDITOR_GRID_PAD * 2 - EDITOR_GRID_GAP * (gs - 1)) / gs);

const editorCellPos = (col, row, gs) => {
  const cs = editorCellSize(gs);
  return {
    x: EDITOR_GRID_X + EDITOR_GRID_PAD + col * (cs + EDITOR_GRID_GAP),
    y: EDITOR_GRID_Y + EDITOR_GRID_PAD + row * (cs + EDITOR_GRID_GAP),
  };
};

const editorRoundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const disposeEditorPreview = () => {
  if (this._editorMeshes) {
    this._editorMeshes.forEach((m) => {
      m.geometry.dispose();
      if (m.parent) m.parent.remove(m);
    });
  }
  if (this._editorMats) this._editorMats.forEach((m) => m.dispose());
  if (this._editorTextures) this._editorTextures.forEach((t) => t.dispose());
  this._editorMeshes = null;
  this._editorMats = null;
  this._editorTextures = null;
};

const buildEditorPreview = () => {
  disposeEditorPreview();

  const canvas = document.createElement('canvas'); // @check-ok — editor-only 2D canvas texture
  canvas.width = EDITOR_CW;
  canvas.height = EDITOR_CH;
  const ctx = canvas.getContext('2d');
  const gs = this.getAttribute("gridSize") || 4;
  const cs = editorCellSize(gs);

  // Background + title
  ctx.fillStyle = '#faf8ef';
  ctx.fillRect(0, 0, EDITOR_CW, EDITOR_CH);
  ctx.fillStyle = '#776e65';
  ctx.font = 'bold 80px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('2048', 52, 70);

  // Grid background
  ctx.fillStyle = '#bbada0';
  editorRoundRect(ctx, EDITOR_GRID_X, EDITOR_GRID_Y, EDITOR_GRID_PX, EDITOR_GRID_PX, 8);
  ctx.fill();

  // Empty cells
  for (let x = 0; x < gs; x++) {
    for (let y = 0; y < gs; y++) {
      const p = editorCellPos(x, y, gs);
      ctx.fillStyle = 'rgba(238, 228, 218, 0.35)';
      editorRoundRect(ctx, p.x, p.y, cs, cs, 5);
      ctx.fill();
    }
  }

  // Sample tiles — scale down to fit smaller grids
  const samples = [
    { x: 0, y: 0, v: 2 }, { x: 1, y: 1, v: 4 },
    { x: 2, y: 0, v: 8 }, { x: 3, y: 3, v: 2048 },
  ];
  samples.forEach((s) => {
    if (s.x < gs && s.y < gs) {
      const p = editorCellPos(s.x, s.y, gs);
      const c = TILE_COLORS[s.v] || SUPER_COLOR;
      ctx.fillStyle = intToHex(c.bg);
      editorRoundRect(ctx, p.x, p.y, cs, cs, 5);
      ctx.fill();
      ctx.fillStyle = intToHex(c.fg);
      let fs = cs * 0.45;
      if (s.v >= 100) fs = cs * 0.35;
      if (s.v >= 1000) fs = cs * 0.28;
      ctx.font = 'bold ' + Math.floor(fs) + 'px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(s.v), p.x + cs / 2, p.y + cs / 2);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicNodeMaterial();
  mat.map = tex;
  // Aspect-ratio-preserving plane. GameBoard is a group (no scale
  // inheritance), so these are world-space sizes.
  const geo = new THREE.PlaneGeometry(4, 5);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0.01, 0);
  mesh.userData.isRuntimeOnly = true;
  this.gameObject._internal.three.add(mesh);
  this._editorMeshes = [mesh];
  this._editorMats = [mat];
  this._editorTextures = [tex];
};

this.onEditorAdded = function (editor) {
  buildEditorPreview();
};

this.onEditorAttributesUpdated = function () {
  buildEditorPreview();
};

this.onEditorDispose = function () {
  disposeEditorPreview();
};

function getSendWs() {
  if (game?.player?.userData?.sendWsMessage) return game.player.userData.sendWsMessage;
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}

function sendHighscore(action, payload, cb) {
  const send = getSendWs();
  if (!send) {
    if (cb) cb({ success: false });
    return;
  }
  send(action, payload || {}, cb || function () { });
}