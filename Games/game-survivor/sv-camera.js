let game;
const targetPos = new THREE.Vector3();
const playerPos = new THREE.Vector3();
const CAMERA_ZOOM_MULTIPLIER = 2.25;

this.init = function(_game) {
  game = _game;

  const angleRad = ((this.getAttribute("followAngle") + 1) * Math.PI) / 180;
  const dist = this.getAttribute("followDistance") * CAMERA_ZOOM_MULTIPLIER;
  const offsetY = Math.sin(angleRad) * dist;
  const offsetZ = Math.cos(angleRad) * dist;

  const initialPlayerPos = this.erth.store.get('sv_playerPos') || new THREE.Vector3(0, 0, 0);
  game.camera.position.set(
    initialPlayerPos.x,
    initialPlayerPos.y + offsetY,
    initialPlayerPos.z + offsetZ
  );
  game.camera.lookAt(initialPlayerPos);
  // Engine manages camera aspect on viewport resize — no manual handler needed.
};

this.update = function(dt) {
  const _dtCapped = Math.min(dt, 0.1);
  const storedPos = this.erth.store.get('sv_playerPos');
  if (!storedPos) return;

  playerPos.copy(storedPos);

  const angleRad = ((this.getAttribute("followAngle") + 1) * Math.PI) / 180;
  const dist = this.getAttribute("followDistance") * CAMERA_ZOOM_MULTIPLIER;
  const offsetY = Math.sin(angleRad) * dist;
  const offsetZ = Math.cos(angleRad) * dist;

  targetPos.set(
    playerPos.x,
    playerPos.y + offsetY,
    playerPos.z + offsetZ
  );

  game.camera.position.lerp(targetPos, this.getAttribute("lerpSpeed") * dt);
  game.camera.lookAt(playerPos);
};

this.onStart = function() {};

this.onEditorAdded = function() {};

this.onEditorDispose = function() {};

this.dispose = function() {};
