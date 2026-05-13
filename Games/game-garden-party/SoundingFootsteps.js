let animationController;
let player;
let multiplayerState;
let walkAudio;
let runAudio;

let playerAnimation;
// Called only once when the behavior is instantiated
this.init = function(game) {
    player = game.player;
	multiplayerState = game.multiplayerState;
	animationController = game.animationController;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    getMovementAudio();

	//playerAnimation = animationController.animations.find(a => a.object.uuid === player.uuid);
}


// Called every frame to update the behavior
this.update = function(deltaTime) {
    if (!walkAudio || !runAudio)
        return;

	const clipName = player.userData.animation.clip.name; //playerAnimation?.clip.name;

    switch(clipName) {
        case "Walk":
			if (walkAudio.isPlaying) break;
            walkAudio.play();
            runAudio.stop();
            break;
        case "Run":
			if (runAudio.isPlaying) break;
            walkAudio.stop();
            runAudio.play();
            break;
        default:
            walkAudio.stop(0.5);
            runAudio.stop(0.5);
    }
}

async function getMovementAudio() {
    const [
        walk,
        run
    ] = await Promise.all([
        globalThis.loadSound("SFX_WALK", "Footstep_Grass_1", "sfx", false),
        globalThis.loadSound("SFX_RUN", "Footstep_Grass_Fast_1", "sfx", false)
    ]);

    walkAudio = walk;
	walkAudio.playbackRate = 0.575;
    runAudio = run;
	runAudio.playbackRate = 0.5;
}
