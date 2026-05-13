/*
Weapon holder behavior

attributes = {
  mountPointObjectUUID: string, // child object name used as weapon mount point
  startingWeaponPrefab: prefab, // optional prefab to equip on start
  crosshair: Image, // crosshair image
  crosshairSize: number, // size of the crosshair in pixels
  adsEnabled: boolean, // if true, weapon requires aiming to fire
  adsDistance: number, // camera distance when aiming down sights
  adsSensitivity: number, // camera sensitivity when aiming down sights
  adsSideOffset: number, // camera side offset when aiming down sights
}
*/

const script = this;

// Event constants
const EVENTS = {
  // Events to forward to weapon
  EQUIP: 'weapon:equip',
  UNEQUIP: 'weapon:unequip',
  FIRE_BEGIN: 'weapon:fireBegin',
  FIRE_END: 'weapon:fireEnd',
  RELOAD: 'weapon:reload',
  AIM_BEGIN: 'weapon:aimBegin',
  AIM_END: 'weapon:aimEnd',

  // Events received from weapon
  HIT: 'weapon:hit', // called when weapon hits something
  SHOOT: 'weapon:shoot', // called when weapon is fired
  SHOW_CROSSHAIR: 'weapon:showCrosshair',
  HIDE_CROSSHAIR: 'weapon:hideCrosshair',
  UPDATE_AMMO: 'weapon:updateAmmo', // called when ammo count changes
  CONFIGURED: 'weapon:configured', // called when weapon is configured

  // Events received from player/input
  PICKUP: 'weapon:pickup',

  // Events to forward to NPCs
  WEAPON_FIRED: 'weapon:fired',
};

const defaults = {
  isPlayer: false,
  crosshairSize: 32,
  adsEnabled: false,
  adsDistance: 1.5,
  adsSensitivity: 0.5,
  adsSideOffset: 0.4
};

let gameManager;
let currentWeapon;
let eventTokens = [];
let isAiming = false;
let crosshairElement = null;
let ammoDisplayElement = null;
let currentWeaponSupportsADS = true; // Track if current weapon supports ADS
let activeMarkers = [];

let isHolderPlayer = false;

// Camera animation state
let targetCameraSettings = null;
let isAnimatingCamera = false;
const CAMERA_TRANSITION_SPEED = 16.0;

// Default camera settings to restore after aiming
const defaultCameraSettings = {
  distance: 3.5,
  sensitivity: 5,
  sideOffset: 0.0,
  rotateCharacterWithCamera: false
};

// Local tracking of current camera settings (for smooth interpolation)
let currentCameraSettings = {
  distance: defaultCameraSettings.distance,
  sensitivity: defaultCameraSettings.sensitivity,
  sideOffset: defaultCameraSettings.sideOffset,
  rotateCharacterWithCamera: defaultCameraSettings.rotateCharacterWithCamera
};

script.init = function (game) {
  console.warn("WeaponHolder script initialized with attributes:", script.attributes);
  gameManager = game;
  syncCameraDefaults();
  initializeCrosshair();
  listenEvents();

  isHolderPlayer = script.attributes.isPlayer ?? defaults.isPlayer;

  const prefab = script.attributes.startingWeaponPrefab;
  if (prefab) {
    // console.warn("WeaponHolder: Equipping startingWeaponPrefab:", prefab);
    equipWeaponPrefab(prefab);
  }
};

script.dispose = function () {
  unlistenEvents();
  unequipWeapon();
  if (crosshairElement) {
    crosshairElement.remove();
    crosshairElement = null;
  }
  if (ammoDisplayElement) {
    ammoDisplayElement.remove();
    ammoDisplayElement = null;
  }

  clearImpactMarkers();
};

script.update = function (deltaTime) {
  if (isAnimatingCamera && targetCameraSettings) {
    animateCameraSettings(deltaTime);
  }

  updateImpactMarkers(deltaTime);
};

script.onAttributesUpdated = function () {
  updateCrosshairFromAttributes();
};

script.onEvent = function (msg, data) {
  // console.warn("WeaponHolder received event:", msg);
  if (msg === EVENTS.EQUIP) {
    const weaponInstance = data && data.weaponInstance;
    if (weaponInstance) {
      equipWeaponInstance(weaponInstance);
    }
    return;
  }

  if (msg === EVENTS.UNEQUIP) {
    unequipWeapon();
    return;
  }

  const adsEnabled = script.attributes.adsEnabled ?? defaults.adsEnabled;

  if (msg === EVENTS.CONFIGURED) {
    currentWeaponSupportsADS = data.supportsADS ?? adsEnabled;
    return;
  }

  if (adsEnabled && currentWeapon && currentWeaponSupportsADS) {
    if (msg === EVENTS.AIM_BEGIN) {
      setAimState(true);
      setCrosshairVisible(true);
      forwardEventToWeapon(msg, data);
      return;
    }

    if (msg === EVENTS.AIM_END) {
      setAimState(false);
      setCrosshairVisible(false);
      forwardEventToWeapon(msg, data);
      return;
    }
  }

  if (msg === EVENTS.SHOW_CROSSHAIR) {
    setCrosshairVisible(true);
    return;
  }

  if (msg === EVENTS.HIDE_CROSSHAIR) {
    setCrosshairVisible(false);
    return;
  }

  if (msg === EVENTS.SHOOT) {
    // console.warn("Weapon shoot event received with data:", data);
    if (data) {
      EventBus.instance.send('camera:addRotationImpulse', data.recoil);
    }

    EventBus.instance.send(EVENTS.WEAPON_FIRED, { attacker: script.target, weapon: currentWeapon.name });
    return;
  }

  if (msg === EVENTS.UPDATE_AMMO) {
    updateAmmoDisplay(data);
    return;
  }

  if (msg === EVENTS.HIT) {
    handleWeaponHit(data);
    return;
  }

  const canShoot = currentWeaponSupportsADS && adsEnabled ? isAiming : true;

  if (msg === EVENTS.FIRE_BEGIN) {
    if (!canShoot) {
      return;
    }
    forwardEventToWeapon(msg, data);
    return;
  }

  if (msg === EVENTS.FIRE_END) {
    if (!canShoot) {
      return;
    }
    forwardEventToWeapon(msg, data);
  }

  if (msg === EVENTS.RELOAD) {
    forwardEventToWeapon(msg, data);
  }
};

function listenEvents() {
  eventTokens.push(EventBus.instance.subscribe('weapon:pickup', (msg, data) => onPickup(data)));
}

function unlistenEvents() {
  eventTokens.forEach(token => EventBus.instance.unsubscribe(token));
  eventTokens = [];
}

function onPickup(data) {
  console.warn("WeaponHolder received pickup event with data:", data);
  if (data && data.prefab) {
    equipWeaponPrefab(data.prefab);
  }
}

function syncCameraDefaults() {
  const cam = script.erth.store.get('CameraControl');
  console.warn("WeaponHolder Syncing camera defaults from CameraControl:", cam);
  if (!cam) {
    return;
  }

  const attrs = cam.attributes;
  if (attrs.distance !== undefined) defaultCameraSettings.distance = attrs.distance;
  if (attrs.sensitivity !== undefined) defaultCameraSettings.sensitivity = attrs.sensitivity;
  if (attrs.sideOffset !== undefined) defaultCameraSettings.sideOffset = attrs.sideOffset;
  if (attrs.rotateCharacterWithCamera !== undefined) defaultCameraSettings.rotateCharacterWithCamera = attrs.rotateCharacterWithCamera;

  Object.assign(currentCameraSettings, defaultCameraSettings);
  console.warn("WeaponHolder Default camera settings set to:", defaultCameraSettings);
}

function setAimState(state) {
  isAiming = state;

  if (state) {
    targetCameraSettings = {
      distance: script.attributes.adsDistance ?? defaults.adsDistance,
      sensitivity: script.attributes.adsSensitivity ?? defaults.adsSensitivity,
      sideOffset: script.attributes.adsSideOffset ?? defaults.adsSideOffset,
      rotateCharacterWithCamera: true
    };
  } else {
    targetCameraSettings = { ...defaultCameraSettings };
  }

  isAnimatingCamera = true;
}

function animateCameraSettings(deltaTime) {
  const t = Math.min(1.0, CAMERA_TRANSITION_SPEED * deltaTime);

  currentCameraSettings.distance = THREE.MathUtils.lerp(currentCameraSettings.distance, targetCameraSettings.distance, t);
  currentCameraSettings.sensitivity = THREE.MathUtils.lerp(currentCameraSettings.sensitivity, targetCameraSettings.sensitivity, t);
  currentCameraSettings.sideOffset = THREE.MathUtils.lerp(currentCameraSettings.sideOffset, targetCameraSettings.sideOffset, t);
  currentCameraSettings.rotateCharacterWithCamera = targetCameraSettings.rotateCharacterWithCamera;

  EventBus.instance.send('camera:update_settings', { ...currentCameraSettings });

  const threshold = 0.001;
  if (
    Math.abs(currentCameraSettings.distance - targetCameraSettings.distance) < threshold &&
    Math.abs(currentCameraSettings.sensitivity - targetCameraSettings.sensitivity) < threshold &&
    Math.abs(currentCameraSettings.sideOffset - targetCameraSettings.sideOffset) < threshold
  ) {
    isAnimatingCamera = false;
    targetCameraSettings = null;
  }
}

function equipWeaponPrefab(prefab) {
  console.warn("Try equipping weapon prefab:", prefab);
  if (!prefab) {
    return;
  }

  gameManager.prefabManager.createPrefabInstance(prefab)
    .then(async (weaponInstance) => {
      if (!weaponInstance) {
        return;
      }

      await equipWeaponInstance(weaponInstance);
    })
    .catch((err) => {
      console.error('Failed to equip weapon prefab:', err);
    });
}

async function equipWeaponInstance(weaponInstance) {
  console.warn("Equipping weapon:", weaponInstance);
  unequipWeapon();
  currentWeapon = weaponInstance;

  const mountObject = getMountObject();
  weaponInstance.position.set(0, 0, 0);

  const weaponMountRotation = {
    x: script.attributes.weaponMountRotationX || 0,
    y: script.attributes.weaponMountRotationY || 0,
    z: script.attributes.weaponMountRotationZ || 0
  };
  weaponInstance.rotation.set(
    THREE.MathUtils.degToRad(weaponMountRotation.x),
    THREE.MathUtils.degToRad(weaponMountRotation.y),
    THREE.MathUtils.degToRad(weaponMountRotation.z)
  );

  await gameManager.addObject(weaponInstance, mountObject);

  // Wait one frame for weapon behaviors to initialize before sending equip event
  await new Promise(resolve => requestAnimationFrame(resolve));

  // Abort if weapon was swapped out while waiting
  if (currentWeapon !== weaponInstance) {
    return;
  }

  forwardEventToWeapon(EVENTS.EQUIP, { holder: script.target, isPlayer: isHolderPlayer });

  // Show crosshair unless ADS is required
  const adsEnabled = script.attributes.adsEnabled ?? defaults.adsEnabled;
  setCrosshairVisible(!adsEnabled);
}

function unequipWeapon() {
  if (!currentWeapon) {
    return;
  }

  console.warn("Unequipping weapon:", currentWeapon);

  // Reset Aim State if we were aiming
  if (isAiming) {
    setAimState(false);
  }

  setCrosshairVisible(false);
  hideAmmoDisplay();
  currentWeaponSupportsADS = true; // Reset to default

  forwardEventToWeapon(EVENTS.UNEQUIP, { holder: script.target, isPlayer: isHolderPlayer });

  if (currentWeapon.parent) {
    currentWeapon.parent.remove(currentWeapon);
  }

  currentWeapon = null;
}

function forwardEventToWeapon(eventName, data) {
  if (!currentWeapon) {
    return;
  }

  // console.warn("WeaponHolder forwarding event to weapon:", eventName, data);

  currentWeapon.traverse((child) => {
    gameManager.behaviorManager.sendEventToObjectBehaviors(child, eventName, data || null);
  });
}

function handleWeaponHit(hitData) {
  // console.warn("Weapon hit detected:", hitData);
  if (!hitData) {
    return;
  }

  handleObjectHit(hitData);
  createImpactMarker(hitData.point, hitData.object);
}

function handleObjectHit(hitData) {
  if (!hitData || !hitData.object) return;

  const stemObject = findStemObjectFromHit(hitData.object);
  if (!stemObject) {
    console.warn("No stem object found for hit on object:", hitData.object);
    return;
  }

  console.warn("Handling hit on object:", stemObject, "with damage:", hitData.damage);

  gameManager.behaviorManager.sendEventToObjectBehaviors(
    stemObject,
    'object:hit',
    {
      damage: hitData.damage,
      knockbackForce: hitData.knockbackForce,
      point: hitData.point,
      normal: hitData.normal,
      attacker: script.target
    }
  );
}

function findStemObjectFromHit(hitObject) {
  let result = null;

  if (!hitObject) {
    return result;
  }

  // Traverse up the hierarchy to find the stem object that has isStemObject = true in userData
  let current = hitObject;
  while (current) {
    if (current.userData && current.userData.isStemObject) {
      result = current;
      break;
    }
    current = current.parent;
  }

  return result;
}

function createImpactMarker(worldPosition, hitObject) {
  const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const cube = new THREE.Mesh(geometry, material);

  const parent = hitObject || gameManager.scene;
  parent.add(cube);

  // Convert world position to local space of the parent
  const localPos = parent.worldToLocal(worldPosition.clone());
  cube.position.copy(localPos);

  // Compensate for parent's world scale so marker stays constant size
  const worldScale = new THREE.Vector3();
  parent.getWorldScale(worldScale);
  cube.scale.set(1 / worldScale.x, 1 / worldScale.y, 1 / worldScale.z);

  activeMarkers.push({
    mesh: cube,
    life: 5.0
  });
}

function updateImpactMarkers(deltaTime) {
  for (let i = activeMarkers.length - 1; i >= 0; i--) {
    const marker = activeMarkers[i];
    marker.life -= deltaTime;

    if (marker.life <= 0) {
      disposeMarker(marker);
      activeMarkers.splice(i, 1);
    }
  }
}

function clearImpactMarkers() {
  for (const marker of activeMarkers) {
    disposeMarker(marker);
  }
  activeMarkers = [];
}

function disposeMarker(marker) {
  if (!marker.mesh) return;

  if (marker.mesh.parent) marker.mesh.parent.remove(marker.mesh);
  if (marker.mesh.geometry) marker.mesh.geometry.dispose();
  if (marker.mesh.material) marker.mesh.material.dispose();
}

function getMountObject() {
  const mountPointObjectUUID = script.attributes.mountPointObjectUUID;
  if (!mountPointObjectUUID) {
    return script.target;
  }

  return script.target.getObjectByProperty('uuid', mountPointObjectUUID) || script.target;
}

function createCrosshair() {
  if (crosshairElement) {
    return;
  }

  crosshairElement = document.createElement('img');
  crosshairElement.style.cssText = [
    'position: fixed',
    'top: 50%',
    'left: 50%',
    'transform: translate(-50%, -50%)',
    'pointer-events: none',
    'z-index: 1000',
    'display: none',
    'object-fit: contain'
  ].join(';');

  const container = (gameManager && gameManager.app && gameManager.app.container) || document.body;
  container.appendChild(crosshairElement);
}

function initializeCrosshair() {
  if (!script.attributes.crosshair) {
    return;
  }

  createCrosshair();
  updateCrosshairFromAttributes();
}

function updateCrosshairFromAttributes() {
  const crosshair = script.attributes.crosshair;
  const size = script.attributes.crosshairSize ?? defaults.crosshairSize;

  if (!crosshair) {
    if (crosshairElement) {
      crosshairElement.style.display = 'none';
    }
    return;
  }

  if (!crosshairElement) {
    createCrosshair();
  }

  let src = '';
  if (typeof crosshair === 'string') {
    src = crosshair;
  } else if (crosshair && crosshair.url) {
    src = crosshair.url;
  }

  if (src) {
    crosshairElement.src = src;
    setCrosshairSize(size);
  } else {
    crosshairElement.style.display = 'none';
  }
}

function setCrosshairVisible(isVisible) {
  if (!crosshairElement) {
    return;
  }

  if (!crosshairElement.src) {
    crosshairElement.style.display = 'none';
    return;
  }

  crosshairElement.style.display = isVisible ? 'block' : 'none';
}

function setCrosshairSize(size = 64) {
  if (!crosshairElement) {
    return;
  }

  size = Math.max(0, size);
  crosshairElement.style.width = size + 'px';
  crosshairElement.style.height = size + 'px';
}

function createAmmoDisplay() {
  if (ammoDisplayElement) {
    return;
  }

  ammoDisplayElement = document.createElement('div');
  ammoDisplayElement.style.cssText = [
    'position: fixed',
    'bottom: 40px',
    'left: 40px',
    'font-family: monospace',
    'font-size: 32px',
    'font-weight: bold',
    'color: white',
    'text-shadow: 2px 2px 4px rgba(0,0,0,0.8)',
    'pointer-events: none',
    'z-index: 1000',
    'display: none'
  ].join(';');

  const container = (gameManager && gameManager.app && gameManager.app.container) || document.body;
  container.appendChild(ammoDisplayElement);
}

function updateAmmoDisplay(data) {
  if (!data) {
    return;
  }

  if (!ammoDisplayElement) {
    createAmmoDisplay();
  }

  const current = data.current ?? 0;
  const capacity = data.capacity ?? 0;
  const isReloading = data.isReloading ?? false;

  if (isReloading) {
    ammoDisplayElement.textContent = 'RELOADING...';
    ammoDisplayElement.style.color = 'yellow';
  } else {
    ammoDisplayElement.textContent = `${current} / ${capacity}`;
    ammoDisplayElement.style.color = current === 0 ? 'red' : 'white';
  }

  ammoDisplayElement.style.display = 'block';
}

function hideAmmoDisplay() {
  if (ammoDisplayElement) {
    ammoDisplayElement.style.display = 'none';
  }
}
