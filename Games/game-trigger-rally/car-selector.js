// TR Car Selector — canvas-based car selection overlay
// Ported from TriggerRally source car selection screen

let game;
let erth;
const CANVAS_W = 1024;
const CANVAS_H = 512;
const CAR_OPTIONS = [
  { key: 'ArbusuG', label: '1 — Arbusu G', desc: '1350 kg, 130 kW, balanced handling' },
  { key: 'Icarus',  label: '2 — Icarus',   desc: '1350 kg, 170 kW, deployable wings' }
];

let canvas = null;
let ctx2d = null;
let tex = null;
let mat = null;
let geo = null;
let mesh = null;
let selectedIndex = 0;
let needsRedraw = true;
let boundKeyHandler = null;

function drawOverlay() {
  ctx2d.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // Semi-transparent background
  ctx2d.fillStyle = 'rgba(0, 0, 0, 0.82)';
  ctx2d.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Title
  ctx2d.textAlign = 'center';
  ctx2d.font = 'bold 48px sans-serif';
  ctx2d.fillStyle = '#ffffff';
  ctx2d.fillText('SELECT YOUR CAR', CANVAS_W / 2, 80);

  // Car options
  const startY = 160;
  const rowH = 100;
  for (let i = 0; i < CAR_OPTIONS.length; i++) {
    const opt = CAR_OPTIONS[i];
    const y = startY + i * rowH;

    // Highlight selected
    if (i === selectedIndex) {
      ctx2d.strokeStyle = '#00ccff';
      ctx2d.lineWidth = 3;
      ctx2d.strokeRect(140, y - 40, CANVAS_W - 280, 85);
      ctx2d.fillStyle = 'rgba(0, 204, 255, 0.12)';
      ctx2d.fillRect(140, y - 40, CANVAS_W - 280, 85);
    }

    // Car name
    ctx2d.font = 'bold 36px sans-serif';
    ctx2d.fillStyle = i === selectedIndex ? '#00ccff' : '#cccccc';
    ctx2d.fillText(opt.label, CANVAS_W / 2, y);

    // Description
    ctx2d.font = '22px sans-serif';
    ctx2d.fillStyle = '#999999';
    ctx2d.fillText(opt.desc, CANVAS_W / 2, y + 32);
  }

  // Footer
  ctx2d.font = '26px sans-serif';
  ctx2d.fillStyle = '#66ff66';
  ctx2d.fillText('Press ENTER to start', CANVAS_W / 2, CANVAS_H - 50);

  tex.needsUpdate = true;
  needsRedraw = false;
}

function pollSelector() {
  if (!game || !game.inputManager || !erth) return;
  const state = erth.store.get('tr_raceState');
  if (state !== 'waiting') return;
  const im = game.inputManager;
  const c1 = !!im.getAction('tr_Car1');
  const c2 = !!im.getAction('tr_Car2');
  if (c1 && !_carPrev1) {
    selectedIndex = 0;
    erth.store.set('tr_carSelect', CAR_OPTIONS[0].key);
    needsRedraw = true;
  } else if (c2 && !_carPrev2) {
    selectedIndex = 1;
    erth.store.set('tr_carSelect', CAR_OPTIONS[1].key);
    needsRedraw = true;
  }
  _carPrev1 = c1;
  _carPrev2 = c2;
}
let _carPrev1 = false;
let _carPrev2 = false;

this.init = function(_game) {
    game = _game;
    erth = this.erth;
  // Set default selection
  erth.store.set('tr_carSelect', CAR_OPTIONS[0].key);

  // Canvas + texture
  canvas = document.createElement('canvas'); // @check-ok
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  ctx2d = canvas.getContext('2d');

  tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  // TSL NodeMaterial
  mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  mat.colorNode = THREE.TSL.texture(tex);
  mat.opacityNode = THREE.TSL.texture(tex).a;

  // Plane geometry for the overlay
  geo = new THREE.PlaneGeometry(2.0, 1.0);
  mesh = new THREE.Mesh(geo, mat);
  mesh.userData.isRuntimeOnly = true;
  mesh.renderOrder = 9000;
  mesh.position.set(0, 0, -1.5);

  // Parent to UI camera
  game.uiCamera.add(mesh);

  // Keyboard polled per-frame in update() via InputManager.

  // Initial draw
  drawOverlay();
};

this.update = function(deltaTime) {
  pollSelector();

  const state = this.erth.store.get('tr_raceState') || 'waiting';
  const shouldShow = state === 'waiting';

  if (mesh.visible !== shouldShow) {
    mesh.visible = shouldShow;
    if (shouldShow) {
      needsRedraw = true;
    }
  }

  if (needsRedraw && mesh.visible) {
    drawOverlay();
  }
};

// Editor preview callbacks
this.onEditorAdded = function() {
  // Rendering-only preview code would go here
};

this.onEditorDispose = function() {
  // Cleanup preview objects here
};

this.dispose = function() {
  _carPrev1 = false;
  _carPrev2 = false;
  if (mesh && mesh.parent) {
    mesh.parent.remove(mesh);
  }
  if (geo) geo.dispose();
  if (mat) mat.dispose();
  if (tex) tex.dispose();
  canvas = null;
  ctx2d = null;
  mesh = null;
};
