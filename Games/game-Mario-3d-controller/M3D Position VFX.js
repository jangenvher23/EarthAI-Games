const self = this;
let repositionOnEventName = null;

this.init = function (game) {

}

this.onStart = function () {
  self.target.userData.disableCameraCollision = true;
  EventBus.instance.subscribe(getAttributes("repositionOnEventName"), onRepositionEvent);
}

function getAttributes(attributeName) {
  return self.attributes[attributeName];
}

function onRepositionEvent(event, data) {
  self.target.position.copy(data.position);
}