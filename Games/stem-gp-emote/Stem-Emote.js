let game;
let player;
let controller;
let multiplayerState;
this.init = function (_game) {
  game = _game;
  player = _game.player;
  controller = _game.animationController;
  multiplayerState = _game.multiplayerState;

  // Block emotes when pression shift+1-7 (add to attibrutes soon)
  globalThis.blockEmotes = true;
}

let object;
this.onAdded = function () {
  object = player;
  object.userData.isEmoting = false;
  mixer = controller.getMixer(object);
  //EventBus.instance.subscribe("login.finished", onLoginFinishedEvent);
  player.userData.animateEmote = animateEmote;
  player.userData.stopEmote = stopEmote;
}

let mixer;
let blendedAction;

this.update = function (deltaTime) {

  if (multiplayerState) {
    if (!object.userData.isEmoting) return;
    const currentAnimation =
      typeof object.userData.animation.clip.name === "string"
        ? object.userData.animation.clip.name
        : object.userData.animation?.action._clip.name;
    if (!['Run', 'Walk'].includes(currentAnimation)) return;
    requestAnimationFrame(() => {
      stopEmote(0.5);
    });
    return;

  }

  if (blendedAction) {
    const currentAnimation = typeof object.userData.animation === "string" ? object.userData.animation : object.userData.animation?.action._clip.name;
    if ('Idle' === currentAnimation) return;

    stopEmote(0.5);
  }

}

function stopEmote(effectiveWeight = 10) {
  //object.userData.toggledEquippedItem(true);
  object.userData.isEmoting = false;
  if (multiplayerState) {
    const currentAnimation =
      typeof object.userData.animation.clip.name === "string"
        ? object.userData.animation.clip.name
        : object.userData.animation?.action._clip.name;
    if (currentAnimation !== 'Idle') {
      const action = ['Run', 'Walk'].includes(object.userData.animation.clip.name) ? object.userData.animation.clip.name : 'Idle';
      game.physics.setCurrentAnimation(player.uuid, action);
      game.animationController.playAnimation(
        player,
        action,
        1,
        false,
        0.5,
      );
    }
    return;
  }

  blendedAction?.setEffectiveWeight(0);
  blendedAction?.stop();
  blendedAction = null;

  if (!!object.userData.blendedAction) {
    const storedAction = object.userData.blendedAction;
    storedAction.reset();
    storedAction.setEffectiveWeight(effectiveWeight);
    storedAction.setEffectiveTimeScale(1);
    storedAction.fadeIn(0.5);
    storedAction.play();
    storedAction.timeScale = 1;
  }
}

function animateEmote(action) {
  object.userData.isEmoting = true;
  
  if (multiplayerState) {
    //object.userData.toggledEquippedItem(false);
    game.physics.setCurrentAnimation(player.uuid, action);
    game.animationController.playAnimation(
      player,
      action,
      1,
      false,
      0.5,
    );
    return;
  }

  const currentAnimation = typeof object.userData.animation === "string" ? object.userData.animation : object.userData.animation?.action._clip.name;
  
  // Define emote animation names
  const emoteAnimations = ['Dance1', 'Dance2', 'Dance3', 'Dance4', 'Dance5', 'Greeting'];
  
  // Allow switching between emotes
  if (currentAnimation !== 'Idle' && !emoteAnimations.includes(currentAnimation)) {
    return; // Only allow emoting from Idle or other emotes
  }

  //object.userData.toggledEquippedItem(false);

  // Try using controller.playAnimation() first (more compatible across games)
  if (controller && typeof controller.playAnimation === 'function') {
    console.log(`[EMOTE] Using controller.playAnimation() for: ${action}`);
    controller.playAnimation(object, action, 1, false);
    return;
  } else {
    console.log(`[EMOTE] controller.playAnimation() not available, falling back to mixer.clipAction()`);
  }

  // Fallback to direct mixer approach (requires clips in object.animations)
  blendedAction?.stop?.();
  blendedAction = mixer.clipAction(action);
  object.userData.blendedAction?.stop?.();

  if (!blendedAction) {
    console.error(`[ANIMATION] ${action} clip was not found. The animation clips (Dance1, Dance2, Dance3, Dance4, Dance5, Greeting) need to be in the player object's animations array.`);
    object.userData.isEmoting = false;
    return;
  }

  blendedAction.enabled = true;
  blendedAction.reset();
  blendedAction.setEffectiveWeight(10);
  blendedAction.setEffectiveTimeScale(1);
  blendedAction.fadeIn(0.5);
  blendedAction.play();
  blendedAction.timeScale = 1;
  // blendedAction.setLoop(THREE.LoopOnce, 1);


}