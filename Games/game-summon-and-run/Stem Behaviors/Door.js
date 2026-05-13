let game;
let multiplayerState;
let object;

const angles = {
  open: 180,
  close: 0,
}

const mp = {
  onAdded: undefined,
  onRemoved: undefined,
}

let detectionRadius = 5;
let detectSphere;
let triggerObjects = []; // objects that can trigger the door open
this.init = function (_game) {
  game = _game;
  multiplayerState = _game.multiplayerState;
  
  const attr = this.attributes;
  angles.open = THREE.MathUtils.degToRad(attr.angles?.open ?? 90);
  angles.close = THREE.MathUtils.degToRad(attr.angles?.close ?? 0);

  detectionRadius = attr.detectionRadius ?? 5;
  setTriggerObjects(attr.triggerObjects);
}

this.onStart = function () {
  object = this.target;
  setDetectSphere();

  EventBus.instance.subscribe(EVENTS.ENTER_LOBBY, onEnterLobby);
  EventBus.instance.subscribe(EVENTS.ADDED_SUMMON_TO_SCENE, onAddTriggerObject);
  EventBus.instance.subscribe(EVENTS.REMOVED_SUMMON_FROM_SCENE, onRemoveTriggerObject);

  if (multiplayerState) {
    mp.onAdded = multiplayerState.addOnPlayerAddedListener(onPlayerAdded);
    mp.onRemoved = multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
  }
}

function onEnterLobby(event, data) {
  const players = multiplayerState.getPlayers();
  players.forEach(p => {
    const obj = game.scene.getObjectByProperty('uuid', p.uuid);
    addTriggerObject(obj);
  });
}

function onPlayerAdded(_player) {
  const obj = game.scene.getObjectByProperty('uuid', _player.uuid);
  addTriggerObject(obj);
}

function onPlayerRemoved(_player) {
  removeTriggerObject(_player.uuid);
}

let frameElapsed = 0;
this.update = function (deltaTime) {
  frameElapsed++;
  if (frameElapsed < 5) return;
  frameElapsed = 0;

  detectTriggerObjects(deltaTime);
}

function setDetectSphere() {
  detectSphere = new THREE.Sphere(object.position.clone(), detectionRadius);
}

function setTriggerObjects(triggerObjectsUuids) {
  for (const uuid of triggerObjectsUuids) {
    const obj = game.scene.getObjectByProperty('uuid', uuid);
    addTriggerObject(obj);
  }

  addTriggerObject(game.player);
}


function detectTriggerObjects(deltaTime) {
  for (const obj of triggerObjects) {
    const isInsideSphere = detectSphere.containsPoint(obj.position);
    if (!isInsideSphere) continue;
    openDoor();
    return;
  }

  closeDoor();
}

function openDoor() {
  object.rotation.set(0, angles.open, 0);
}

function closeDoor() {
  object.rotation.set(0, angles.close, 0);
}

function onAddTriggerObject(event, data) {
  const { summon } = data;
  addTriggerObject(summon);
}

function addTriggerObject(obj) {
  if (!obj) return;
  triggerObjects.push(obj);
}

function onRemoveTriggerObject(event, data) {
  const { obj } = data;
  removeTriggerObject(obj?.uuid);
}

function removeTriggerObject(uuid) {
  if (!uuid) return;
  const temp = triggerObjects.filter(t => t.uuid !== uuid);
  triggerObjects = [...temp];
}