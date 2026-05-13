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
  object.userData.toggledEquippedItem(true);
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
    object.userData.toggledEquippedItem(false);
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
  if ('Idle' !== currentAnimation) return;

  object.userData.toggledEquippedItem(false);

  blendedAction?.stop?.();
  blendedAction = mixer.clipAction(action);
  object.userData.blendedAction?.stop?.();

  if (!blendedAction) {
    console.warn(`[ANIMATION] ${action} clip was not found`);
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