// Game Manager Variables
let game;
let camera;
let scene;
let renderer;
let object;

let forwardOffset;

let maxTalkDistance;
let maxTalkDistanceSq;

let detectionRadius;
let detectionRadiusSq;

let aiInteractDistance;
let aiInteractDistanceSq;

let visualize;

let visualSphere;
let debugSphere;
let detectionSphere;

let nearestInteractable;
let nearestAiInteractable;

let canHarvest = true;
let harvestTimer = 0;
let harvestCooldown = 0;

let minYPos = 0;

let activeAction = undefined;
let mobileInteractButtonIds;

let harvestAudio;

let isMobileHoldingHarvest = false;
let mobileHarvestInterval = null;
let mobileHarvestButton = null;
let mobileHarvestBindInterval = null;

// Added for optimization (updateDetectionSphere)
let lastUpdateTime = 0;
let updateInterval = 8; // Update every 8 frames
let frameCount = 0;
let cachedCamForward = new THREE.Vector3();
let cachedCamFlatForward = new THREE.Vector3();
let cachedHorizontalOffsetVec = new THREE.Vector3();
let cachedFullDir = new THREE.Vector3();
let cachedSpherePos = new THREE.Vector3();

// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  scene = _game.scene;
  camera = _game.camera;
  renderer = _game.renderer;

  globalThis.interactables = [];
  globalThis.aiInteractables = [];
  globalThis.canInteract = true;
  globalThis.pendingTeleportInteract = false;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  object = game.player;
  detectionRadius = this.attributes.detectionRadius;
  visualize = this.attributes.visualize;
  forwardOffset = this.attributes.forwardOffset;
  maxTalkDistance = this.attributes.maxTalkDistance;
  harvestCooldown = this.attributes.harvestCooldown;
  minYPos = this.attributes.minYPos;
  mobileInteractButtonIds = this.attributes.mobileInteractButtonIds;
  aiInteractDistance = this.attributes.aiInteractDistance;

  createDetectionSphere();
  document.addEventListener('keydown', onKeyDown);
  EventBus.instance.subscribe("remote-interact", onRemoteInteractEvent);
  EventBus.instance.subscribe("remote-ai-interact", onRemoteAiInteractEvent);
  EventBus.instance.subscribe("refresh-prompt-data", onRefreshPromptDataEvent);

  game.objectPicker.off("cursor-pick", onObjectPicked);
  game.objectPicker.on("cursor-pick", onObjectPicked);
  loadAudio();

  if (globalThis.isMobile) {
    bindMobileHarvestButton();
    if (!mobileHarvestBindInterval) {
      mobileHarvestBindInterval = setInterval(bindMobileHarvestButton, 300);
    }
  }
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  document.removeEventListener('keydown', onKeyDown);
  globalThis.interactables.length = 0;
  globalThis.aiInteractables.length = 0;
  EventBus.instance.unsubscribe("remote-interact", onRemoteInteractEvent);
  EventBus.instance.unsubscribe("remote-ai-interact", onRemoteAiInteractEvent);
  EventBus.instance.unsubscribe("refresh-prompt-data", onRefreshPromptDataEvent);

  game.objectPicker.off("cursor-pick", onObjectPicked);

  if (mobileHarvestInterval) {
    clearInterval(mobileHarvestInterval);
    mobileHarvestInterval = null;
  }
  if (mobileHarvestBindInterval) {
    clearInterval(mobileHarvestBindInterval);
    mobileHarvestBindInterval = null;
  }
  if (mobileHarvestButton) {
    mobileHarvestButton.removeEventListener('touchstart', onMobileHarvestStart);
    mobileHarvestButton.removeEventListener('touchend', onMobileHarvestStop);
    mobileHarvestButton.removeEventListener('touchcancel', onMobileHarvestStop);
    mobileHarvestButton.removeEventListener('pointerdown', onMobileHarvestStart);
    mobileHarvestButton.removeEventListener('pointerup', onMobileHarvestStop);
    mobileHarvestButton.removeEventListener('pointerleave', onMobileHarvestStop);
    mobileHarvestButton = null;
  }
}

// Called every (8 - updateInterval) frames to update the behavior..
this.update = function (deltaTime) {
  frameCount++;
  if (frameCount % updateInterval === 0) {
    updateDetectionSphere();
  }
  if (!canHarvest) {
    harvestTimer += deltaTime;

    if (harvestTimer >= harvestCooldown) canHarvest = true;

  }
}

let a = 0, b = 0, c = 0;
function onKeyDown(event) {

  if (event.code === 'KeyE')
    tryAction();

}

function onRemoteInteractEvent(event, data) {
  globalThis.pendingTeleportInteract = false;
  tryAction();
}

function onRemoteAiInteractEvent(event, data) {
  tryAiAction();
}

function createDetectionSphere() {
  detectionRadiusSq = detectionRadius * detectionRadius;
  detectionSphere = new THREE.Sphere(object.position.clone(), detectionRadius);

  maxTalkDistanceSq = maxTalkDistance * maxTalkDistance;
  aiInteractDistanceSq = aiInteractDistance * aiInteractDistance;

  if (visualize) {
    visualSphere = new THREE.Mesh(
      new THREE.SphereGeometry(detectionRadius, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff00ff, wireframe: true, transparent: true, opacity: 0.4 })
    );
    visualSphere.position.copy(detectionSphere.center);
    scene.add(visualSphere);
    visualSphere.userData.disableCameraCollision = true;
  }

}

let allowInteract = false;
const interactableWorldPos = new THREE.Vector3();
const aiInteractableWorldPos = new THREE.Vector3();
function updateDetectionSphere() {
  if (!detectionSphere)
    return;

  // Update Position
  camera.getWorldDirection(cachedCamForward);
  cachedCamFlatForward.copy(cachedCamForward);
  cachedCamFlatForward.y = 0;
  cachedCamFlatForward.normalize();

  cachedHorizontalOffsetVec.copy(cachedCamFlatForward).multiplyScalar(forwardOffset);
  cachedFullDir.copy(cachedCamForward).normalize();

  const verticalScale = 2;
  cachedSpherePos.copy(object.position);
  cachedSpherePos.add(cachedHorizontalOffsetVec);
  cachedSpherePos.y += cachedFullDir.y * forwardOffset * verticalScale;

  const minY = object.position.y + 0.25;
  cachedSpherePos.y = Math.max(cachedSpherePos.y, minY);

  if (game.player && game.player?.userData.animation?.clip?.name?.toLowerCase().includes("climb")) {
    const climbPos = game.player.position.clone().add(cachedSpherePos).divideScalar(2);
    detectionSphere.center.copy(climbPos);
  } else {
    detectionSphere.center.copy(cachedSpherePos);
  }

  detectionSphere.radius = detectionRadius;
  detectionRadiusSq = detectionRadius * detectionRadius;

  if (visualize && visualSphere) {
    if (game.player && game.player?.userData.animation?.clip?.name?.toLowerCase().includes("climb")) {
      const climbPos = game.player.position.clone().add(cachedSpherePos).divideScalar(2);
      visualSphere.position.copy(climbPos);
    } else {
      visualSphere.position.copy(cachedSpherePos);
    }

    visualSphere.scale.set(
      1,
      1,
      1
    );
  }

  interactableWorldPos.set(0, 0, 0);

  // Normal Interactables
  let nearestInteractableTemp = undefined;
  let nearestNonInteractable = undefined;
  let minDistSq = Infinity;
  let minDistSqNonInteract = Infinity;
  let minDistSqAi = Infinity;
  let newNearest = undefined;
  let newNearestAi = undefined;
  allowInteract = false;

  for (let i = 0; i < globalThis.interactables.length; i++) {
    const interactable = globalThis.interactables[i];
    interactable.getWorldPosition(interactableWorldPos);

    const isInsideSphere = detectionSphere.containsPoint(interactableWorldPos);
    if (!isInsideSphere)
      continue;

    const distSqToPlayer = game.player.position.distanceToSquared(interactableWorldPos);

    const canTalk = interactable.userData.canTalk === true;
    const canPickup = interactable.userData.canPickup === true;
    const canHarvest = interactable.userData.canHarvest === true;
    const canInteract = interactable.userData.variable === 'Player';
    const isGuest = interactable.userData.variable === 'Guest';
    const canHarvestAll = interactable.userData.variable === 'HarvestAll';
    const canGrowAll = interactable.userData.variable === 'GrowAll';
    const canHatch = interactable.userData.canHatch === true;

    let validNearest = false;

    if ((canTalk || canInteract || canHarvestAll || canGrowAll || isGuest) && distSqToPlayer <= maxTalkDistanceSq) {
      validNearest = true;

      if (globalThis.ftueProgress[0] < 5 && interactable?.userData.canTalk) {
        if (globalThis.ftueProgress[0] === 3 && interactable.userData?.interactableData?.merchantId === 'sellMerchant') {
          EventBus.instance.send("ftue.nearbySell");
        }

        if (globalThis.ftueProgress[0] === 4 && interactable.userData?.interactableData?.merchantId === 'SHOP001') {
          EventBus.instance.send("ftue.nearbyBuy");
        }
      }
    } else if (canHarvest || canPickup || canHatch) {
      validNearest = true;
    }

    if (validNearest) {
      if (distSqToPlayer < minDistSq) {
        minDistSq = distSqToPlayer;
        nearestInteractableTemp = interactable;
      }

      if (!canInteract && distSqToPlayer < minDistSqNonInteract) {
        minDistSqNonInteract = distSqToPlayer;
        nearestNonInteractable = interactable;
      }
    }
  }

  // Final decision: prefer non-canInteract if available
  newNearest = nearestNonInteractable ?? nearestInteractableTemp;


  allowInteract = true;

  if (newNearest !== nearestInteractable) {

    if (!!nearestInteractable && nearestInteractable.userData.canTalk) {
      nearestInteractable.dispatchEvent({ type: 'action.talk', talk: false });
    }

    nearestInteractable = newNearest;

    toggleMobileInteractButtons();
    sendPromptData();

    if (!nearestInteractable) return;

    if (nearestInteractable.userData.canTalk) {
      const movementBehaviours = game.behaviorManager.getTargetBehaviorsById(nearestInteractable, "nico.a*movement");
      if (movementBehaviours.length > 0) {
        const movementBehaviour = movementBehaviours[0];
        movementBehaviour.switchAction('lookAtPlayer');
      }
    }

  }

  // AI Interactables
  for (let i = 0; i < globalThis.aiInteractables.length; i++) {
    const aiInteractable = globalThis.aiInteractables[i];
    aiInteractable.getWorldPosition(aiInteractableWorldPos);

    const isInsideSphere = detectionSphere.containsPoint(aiInteractableWorldPos);
    if (!isInsideSphere)
      continue;

    const distSqToPlayer = game.player.position.distanceToSquared(aiInteractableWorldPos);

    const canChangeImage = aiInteractable.userData.canChangeImage === true;
    const canEditFence = aiInteractable.userData.canEditFence === true;

    let validNearest = false;

    if ((canChangeImage || canEditFence) && distSqToPlayer <= aiInteractDistanceSq) {
      validNearest = true;
    }

    if (validNearest) {
      if (distSqToPlayer < minDistSqAi) {
        minDistSqAi = distSqToPlayer;
        newNearestAi = aiInteractable;
      }
    }
  }

  if (newNearestAi !== nearestAiInteractable) {
    nearestAiInteractable = newNearestAi;
    sendAIPromptData();
  }

  // createDebuggerSphere();
  // if (debugSphere) {
  //     debugSphere.position.copy(object.position);
  //     debugSphere.scale.set(
  //         detectionSphere.radius,
  //         detectionSphere.radius,
  //         detectionSphere.radius
  //     );
  // }
}

function createDebuggerSphere() {
  if (debugSphere) return;

  const geometry = new THREE.SphereGeometry(1, 16, 16);
  const material = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    wireframe: true,
    transparent: true,
    opacity: 0.3
  });

  debugSphere = new THREE.Mesh(geometry, material);
  scene.add(debugSphere);
}

function onRefreshPromptDataEvent(event, data) {
  const { forceRefresh } = data;
  if (nearestInteractable || forceRefresh)
    sendPromptData();
}

function toggleMobileInteractButtons() {
  if (!globalThis.isMobile)
    return;

  if (nearestInteractable && !nearestInteractable.userData.canPickup) {
    if (nearestInteractable.userData.canTalk)
      activeAction = "talkAction";
    else if (nearestInteractable.userData.canHarvest)
      activeAction = "harvestAction";
    else
      activeAction = "defaultAction";
  } else {
    activeAction = undefined;
  }

  for (let i = 0; i < mobileInteractButtonIds.length; i++) {
    const buttonId = mobileInteractButtonIds[i];
    const eventName = buttonId === activeAction ? "touchControls:showButton" : "touchControls:hideButton";

    EventBus.instance.send(eventName, { buttonId: buttonId });
  }
}

function sendPromptData() {
  if (globalThis.pendingTeleportInteract) {
    return;
  }

  let mobileIcon;

  switch (activeAction) {
    case "harvestAction":
      mobileIcon = "harvest-mobile-icon";
      break;
    case "talkAction":
      mobileIcon = "talk-mobile-icon";
      break;
    case "defaultAction":
      mobileIcon = "default-mobile-icon";
      break;
  }

  // disable Ui
  if (!nearestInteractable || !nearestInteractable.userData.canPickup) {
    togglePetStatus(false);
    togglePetMenu(false);
  }

  if (!nearestInteractable || nearestInteractable.userData.variable !== 'Player') {
    toggleGiftUI(false);
  }

  if (!nearestInteractable || nearestInteractable.userData.variable !== 'HarvestAll') {
    toggleHarvestAllUI(false);
  }

  if (!nearestInteractable || nearestInteractable.userData.variable !== 'GrowAll') {
    toggleGrowAllUI(false);
  }

  if (!nearestInteractable || nearestInteractable.userData.variable !== 'Guest') {
    toggleAvatarInformation(false);
  }

  // enable Ui
  if (nearestInteractable && nearestInteractable.userData.canPickup) {
    togglePetStatus(true);

    EventBus.instance.send("toggle-prompt", {
      toggle: false,
      interactableData: nearestInteractable?.userData?.interactableData,
      mobileIcon: mobileIcon
    });
    return;
  }

  if (nearestInteractable && nearestInteractable.userData.variable === 'Player') {
    toggleGiftUI(true);
    return;
  }

  if (nearestInteractable && nearestInteractable.userData.variable === 'HarvestAll') {
    toggleHarvestAllUI(true);
    toggleGrowAllUI(false);
    EventBus.instance.send("toggle-prompt", {
      toggle: false,
      interactableData: nearestInteractable?.userData?.interactableData,
      mobileIcon: mobileIcon
    });
    return;
  }

  if (nearestInteractable && nearestInteractable.userData.variable === 'GrowAll') {
    toggleGrowAllUI(true);
    toggleHarvestAllUI(false);
    EventBus.instance.send("toggle-prompt", {
      toggle: false,
      interactableData: nearestInteractable?.userData?.interactableData,
      mobileIcon: mobileIcon
    });
    return;
  }

  if (nearestInteractable && nearestInteractable.userData.variable === 'Guest') {
    toggleAvatarInformation(true);
    return;
  }

  EventBus.instance.send("toggle-prompt", {
    toggle: nearestInteractable ? true : false,
    interactableData: nearestInteractable?.userData?.interactableData,
    mobileIcon: mobileIcon
  });

}

function sendAIPromptData() {
  EventBus.instance.send("toggle-ai-prompt", {
    toggle: nearestAiInteractable ? true : false,
    aiInteractableData: nearestAiInteractable?.userData?.aiInteractableData
  })
}

function tryAction() {
  if (!globalThis.canInteract)
    return;

  if (!nearestInteractable)
    return;

  if (game.player.userData.isEmoting)
    game.player.userData.stopEmote();

  if (nearestInteractable.userData.canHarvest) {
    harvestAction(nearestInteractable);
  } else if (nearestInteractable.userData.canTalk) {
    talkAction(nearestInteractable);
  } else if (nearestInteractable.userData.canPickup) {
    return; // disable for now
    if (!globalThis.isMobile) return;

    togglePetMenu(true);
    togglePetStatus(false);

  }
  // else if ( nearestInteractable.userData.variable === 'Player' ) {
  // 	console.log('[INTERACT] TRY GIFTING...');
  // } 
  else if (nearestInteractable.userData.canHatch) {
    hatchEgg(nearestInteractable);
  }
}

function tryAiAction() {
  if (!globalThis.canInteract)
    return;

  if (!nearestAiInteractable)
    return;

  if (game.player.userData.isEmoting)
    game.player.userData.stopEmote();

  if (nearestAiInteractable.userData.canEditFence) {
    editFence(nearestAiInteractable);
  } else if (nearestAiInteractable.userData.canChangeImage) {
    changeImageAction(nearestAiInteractable);
  }
}

function onObjectPicked(origin, obj) {
  if (!globalThis.canInteract)
    return;

  if (globalThis.hoverUi)
    return;

  if (!!origin?.userData?.canHarvest || !!origin?.parent?.children[0]?.userData?.canHarvest) {
    const distance = object.position.distanceToSquared(obj.position);

    if (distance <= detectionRadiusSq && !object.userData.activeInventoryItem) {
      if (game.player.userData.isEmoting)
        game.player.userData.stopEmote();
      harvestAction(origin);
    }
  }

  if (origin?.parent?.parent?.userData?.canTalk) {
    const npc = origin.parent.parent;
    const distance = object.position.distanceToSquared(obj.position);

    if (distance <= maxTalkDistanceSq) {
      if (game.player.userData.isEmoting)
        game.player.userData.stopEmote();
      talkAction(npc);
    }
  }

  if (origin?.userData?.canPickup || obj?.userData?.canPickup) {
    //const distance = object.position.distanceToSquared(obj.position);

    //if ( distance <= detectionRadiusSq && !object.userData.activeInventoryItem ) {
    if (game.player.userData.isEmoting)
      game.player.userData.stopEmote();

    togglePetMenu(true, obj);
    togglePetStatus(false, obj);

  }

  if (origin?.userData?.canHatch || obj?.userData?.canHatch) {
    const egg = origin?.userData?.canHatch ? origin : obj;
    const distance = object.position.distanceToSquared(egg.position);

    if (distance <= detectionRadiusSq && !object.userData.activeInventoryItem) {
      if (game.player.userData.isEmoting)
        game.player.userData.stopEmote();
      hatchEgg(egg);
    }
  }
}

function harvestAction(target) {
  const playCashModal = document.querySelector('#currency-shop');
  const avatarCustomModal = document.querySelector('#avatar-customization');

  const playCashModalActive = playCashModal && playCashModal.style.display === 'flex';
  const avatarCustomModalActive = avatarCustomModal && avatarCustomModal.style.display === 'flex';

  if (playCashModalActive || avatarCustomModalActive) {
    return;
  }
  if (game.player.userData.isInventoryFull) {
    game.player.userData.announceFullInventory();
    return;
  }

  target.traverseAncestors(o => {
    if (!!o.parent && o.parent.isScene && canHarvest) {
      o.dispatchEvent({ type: 'action.harvest-crop', crop: target, sellImmediately: false, valueMultiplier: 1 });
      harvestTimer = 0;
      canHarvest = false;
      return;
    }
  });
}

function talkAction(target) {
  target.dispatchEvent({ type: 'action.talk', talk: true });

  globalThis.canInteract = false;
}

async function loadAudio() {
  harvestAudio = await globalThis.loadSound("SFX_HARVEST", "Crop_Harvest", "sfx", false);
  game.player.userData.playHarvestAudio = () => {
    harvestAudio.stop();
    harvestAudio.play();
  }
}

function pickupAction(target) {
  const data = { petObj: target }
  EventBus.instance.send('pool.remove-pet', data);
}

function changeImageAction(target) {
  target.dispatchEvent({ type: 'action.changeImage' });
}

function hatchEgg(target) {
  target.userData.hatchEgg();
}

function editFence(target) {
  target.userData.editFence();
}

function onMobileHarvestStart(event) {
  if (!globalThis.isMobile) return;
  if (event.type === 'pointerdown' && event.pointerType !== 'touch') return;
  isMobileHoldingHarvest = true;
  if (nearestInteractable?.userData?.canHarvest) {
    harvestAction(nearestInteractable);
  }
  const intervalMs = harvestCooldown > 0 ? Math.max(50, harvestCooldown * 1000) : 300;
  if (mobileHarvestInterval) clearInterval(mobileHarvestInterval);
  mobileHarvestInterval = setInterval(() => {
    if (isMobileHoldingHarvest && nearestInteractable?.userData?.canHarvest) {
      harvestAction(nearestInteractable);
    }
  }, intervalMs);
  if (event.preventDefault) event.preventDefault();
  if (event.stopPropagation) event.stopPropagation();
}

function onMobileHarvestStop() {
  isMobileHoldingHarvest = false;
  if (mobileHarvestInterval) {
    clearInterval(mobileHarvestInterval);
    mobileHarvestInterval = null;
  }
}

function bindMobileHarvestButton() {
  if (!globalThis.isMobile) return;

  if (mobileHarvestButton && document.body.contains(mobileHarvestButton)) return;
  const el1 = document.getElementById('mobile-controls-button-2');
  const el2 = document.getElementById('harvest-action');
  const el3 = document.querySelector('[data-button-id="harvest-action"]');
  const el4 = document.querySelector('#mobile-controls button[data-action="harvest"], #mobile-controls [data-action="harvest"]');
  mobileHarvestButton = el1 || el2 || el3 || el4 || null;
  if (!mobileHarvestButton) return;
  mobileHarvestButton.addEventListener('touchstart', onMobileHarvestStart, { passive: false });
  mobileHarvestButton.addEventListener('touchend', onMobileHarvestStop);
  mobileHarvestButton.addEventListener('touchcancel', onMobileHarvestStop);
  mobileHarvestButton.addEventListener('pointerdown', onMobileHarvestStart);
  mobileHarvestButton.addEventListener('pointerup', onMobileHarvestStop);
  mobileHarvestButton.addEventListener('pointerleave', onMobileHarvestStop);
  addHarvestButtonScaleAnimation(mobileHarvestButton);
  if (mobileHarvestBindInterval) {
    clearInterval(mobileHarvestBindInterval);
    mobileHarvestBindInterval = null;
  }

}

function addHarvestButtonScaleAnimation(button) {
  if (!button) return;
  button.style.transition = 'transform 0.1s ease-in-out';
  const getCurrentTransform = () => button.style.transform || window.getComputedStyle(button).transform || 'none';

  const scaleUp = () => {
    const current = getCurrentTransform();
    button.style.transform = `${current} scale(1.10)`;
  }
  const scaleDown = () => {
    const current = getCurrentTransform();
    button.style.transform = current.replace(/scale\([^\)]+\)/, '') || 'none';
  }

  button.addEventListener('touchstart', scaleUp, { passive: true });
  button.addEventListener('pointerdown', scaleUp);
  button.addEventListener('touchend', scaleDown);
  button.addEventListener('pointerup', scaleDown);
  button.addEventListener('touchcancel', scaleDown);
  button.addEventListener('pointerleave', scaleDown);
  window.addEventListener('blur', scaleDown);
}


function togglePetStatus(toggle, target = nearestInteractable) {
  if (game?.petMenu?.isOpen) return;
  EventBus.instance.send("toggle-pet-status", {
    toggle: toggle,
    pet: target,
    offsetPos: target?.userData?.interactableData?.offsetPos
  });
}

function togglePetMenu(toggle, target = nearestInteractable) {
  EventBus.instance.send("toggle-pet-menu", {
    toggle: toggle,
    pet: target,
    offsetPos: { x: 0, y: 0.5, z: 0 }
  });
}

function toggleGiftUI(toggle, target = nearestInteractable) {
  if (toggle) {
    if (target && target.userData?.interactableData?.name) {
      EventBus.instance.send("toggle-gift-ui", {
        toggle: true,
        otherPlayer: target,
        offsetPos: { x: 0, y: 2, z: 0 }
      });
    }
  } else {
    EventBus.instance.send("toggle-gift-ui", {
      toggle: false,
      otherPlayer: null,
      offsetPos: { x: 0, y: 2, z: 0 }
    });
  }
}

function toggleAvatarInformation(toggle, target = nearestInteractable) {
  if (toggle) {
    if (target) {
      EventBus.instance.send("toggle-avatar-info", {
        toggle: true,
        informationData: {
          target: target,
          name: globalThis?.gardenElderData?.name ?? 'Guest',
          offsetPos: { x: 0, y: 2.5, z: 0 }
        }
      });
    }
  } else {
    EventBus.instance.send("toggle-avatar-info", {
      toggle: false,
      informationData: {
        target: target,
        name: 'Guest',
        offsetPos: { x: 0, y: 2.5, z: 0 }
      }
    });
  }
}

function toggleHarvestAllUI(toggle) {
  if (toggle) {
    EventBus.instance.send("toggle-harvestAll-ui", {
      toggle: true,
    });
  } else {
    EventBus.instance.send("toggle-harvestAll-ui", {
      toggle: false,
    });
  }
}

function toggleGrowAllUI(toggle) {
  if (toggle) {
    EventBus.instance.send("toggle-growAll-ui", {
      toggle: true,
    });
  } else {
    EventBus.instance.send("toggle-growAll-ui", {
      toggle: false,
    });
  }
}

//09/01/25
// Added hold to harvest func on mobile devices similar to holding "E" key on desktop
//09/04/25
// Added animation to harvest button when touched or hold to harvest