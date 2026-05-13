let game;
let erth;
let behaviorState;

let fireLight = null;
let flickerSpeed = 2;
let decayBias = 3;
let distanceBias = 9;
let normalization = 2;
this.init = function (_game) {
  game = _game;
  behaviorState = this;
  erth = this.erth;

  console.error("Fire Light");
  fireLight = game.scene.getObjectByName(behaviorState.getAttribute("fireLightName")) ?? "rr-firelight";
  flickerSpeed = behaviorState.getAttribute("flickerSpeed") ?? 2;
  decayBias = behaviorState.getAttribute("decayBias") ?? 3;
  distanceBias = behaviorState.getAttribute("distanceBias") ?? 9;
  normalization = behaviorState.getAttribute("normalization") ?? 2;
}

let timeElapsed = 0;
this.update = function (deltaTime) {
  timeElapsed += deltaTime;
  fireLight.decay = (Math.cos(flickerSpeed * timeElapsed + Math.PI) + decayBias) / normalization;
  fireLight.distance = (Math.cos(flickerSpeed * timeElapsed) + distanceBias) / normalization;
}