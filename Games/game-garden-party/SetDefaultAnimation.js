let controller;
let object;

let animationName;
let animationSpeed;
let playOnce;

this.init = function(_game) {
	controller = _game.animationController;

	animationName = this.attributes.animationName;
	animationSpeed = this.attributes.animationSpeed;
	playOnce = this.attributes.playOnce;
}

this.onStart = function() {
	object = this.target;

	playAnimation(animationName, animationSpeed, playOnce);
}

function playAnimation(animation, speed, playOnce) {

    if ( object && animation === object.userData.animation?.action._clip.name ) return;

    controller.playAnimation( object, animation, speed, playOnce );

}