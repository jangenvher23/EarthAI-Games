let game;
let player;
let object;

let parentObj;
const finishLineInfo = {
  disableIfInvisible: true,
  radius: 15,
  finishEventName: 'onFinish',
}

let detectionSphere;
this.init = function (_game) {
  game = _game;
  player = _game.player;

  const attributes = this.attributes;
  finishLineInfo.disableIfInvisible = attributes.disableIfInvisible;
  finishLineInfo.radius = attributes.radius;
  finishLineInfo.finishEventName = attributes.finishEventName;
}

this.onStart = function () { 
  object = this.target;
  detectionSphere = new THREE.Sphere(this.target.position, finishLineInfo.radius);

  if (finishLineInfo.disableIfInvisible) {
    parentObj = getTopLevelObject(this.target);
  }
}

function onFinishEvent() {
  EventBus.instance.send(finishLineInfo.finishEventName);
  console.warn("FINISH LINE REACHED!!!");
}

this.update = function (deltaTime) { 
  if (!player) return;
  if (finishLineInfo.disableIfInvisible && (!parentObj.visible || !object.visible)) return;
  if (!detectionSphere.containsPoint(player.position)) return;

  onFinishEvent();
}

this.onStop = function () { }

this.dispose = function () { }

function getTopLevelObject(obj) {
  let current = obj;
  while (current.parent && !current.parent.isScene) {
    current = current.parent;
  }
  return current;
}