let game;
let player;
const outOfBoundsInfo = {
  oobPositionY: -15,
  oobEventName: 'onOutOfBounds',
}
this.init = function (_game) {
  game = _game;
  player = _game.player;

  const attributes = this.attributes;
  outOfBoundsInfo.oobPositionY = attributes.oobPositionY;
  outOfBoundsInfo.oobEventName = attributes.oobEventName;
}

this.onStart = function () { 

}

function onOutOfBoundsPosition() {
  EventBus.instance.send(outOfBoundsInfo.oobEventName);
}

this.update = function (deltaTime) { 
  if (!player) return;
  if (player.position.y > outOfBoundsInfo.oobPositionY) return;

  onOutOfBoundsPosition();
}

this.onStop = function () { }

this.dispose = function () { }