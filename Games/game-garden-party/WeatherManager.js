let scene;
let game;
let object;
let behaviorId;
let fog;
let skybox;
let skyboxSpeed;
let clouds;
let cloudSpeed;
let skies = [];
let tasks = [];

let enableWeatherEvents = true;
let multiplayerState;

let currentTimeOfDay = 'Day';
let currentWeather = 'None';
let currentBgm = "BGM_DAYTIME";

let weatherSnowVFX;

// Custom weather event state
let customWeatherEvent = null;
let customSkyboxMesh = null;
let customMusicAudio = null;
let customMusicRequestId = 0;
let customMusicMuteUnsubscribe = null;
let customMusicTargetVolume = 0.5;
let customDominantColor = null;
let customPrecipitationOverrides = null;
let customPrecipitationColorLocked = false;

const CUSTOM_PRECIPITATION_CONFIG = {
  particleCount: 2500,
  halfWidth: 70,
  halfDepth: 70,
  top: 90,
  bottom: -20,
  minFallSpeed: 12,
  maxFallSpeed: 28,
  pointSize: 1.6,
  opacity: 0.85
};
let customPrecipitationActive = false;
let customWeatherActive = false;
let activeCustomWeatherId = null;
let activeCustomWeatherName = null;

// [TEMP] Hardcoded mutation front for testing
let customMutationFrontInterval = null;

let lastCustomScheduleAnnouncement = null;

// Server-authoritative weather - latest schedule cache
let latestWeatherSchedule = null;

// Fog and Lighting variables

let isTransition;
let elapsed = 0;

const frost = {
  fog: {
    color: new THREE.Color(0x44C4E4), // #44C4E4
    near: 10,
    far: 100,
    density: 0.0045
  }
}

const rain = {
  fog: {
    color: new THREE.Color(0x6b7078), // #6b7078
    near: 10,
    far: 500,
    density: 0.0045
  }
}

const directionalLight = {
  object: null,
  dayColor: 0xeb9f23, // #eb9f23
  nightColor: 0xc99bec, // #c99bec
  frostColor: 0x55C1F7, // #55C1F7
  rainColor: 0xB5C7E3, // #B5C7E3
  defaultIntensity: 7.5
}

const ambientLight = {
  object: null,
  dayColor: 0xfecdc6, // #fecdc6
  nightColor: 0x9390fe, // #9390fe
  frostColor: 0x7679D0, // #7679D0
  rainColor: 0xA9B8C6, // #A9B8C6
  defaultIntensity: 0
}

const hemisphereLight = {
  object: null,
  sky_dayColor: 0xfecdc6, // #fff4e2
  sky_nightColor: 0x4d58b7, // #4d58b7
  sky_frostColor: 0x7679D0, // #7679D0
  sky_rainColor: 0xAEC6D9, // #AEC6D9

  ground_dayColor: 0xfecdc6, // #364e53
  ground_nightColor: 0x666189, // #666189
  ground_frostColor: 0x7679D0, // #7679D0
  ground_rainColor: 0x7F8B95, // #7F8B95

  defaultIntensity: 3.15
}

const skybox_phase = 'skybox-phase';

let onTransitionEnd = () => { };
let densityStart = 0;
const colorStart = new THREE.Color(0xffffff);
let densityEnd = 0;
const colorEnd = new THREE.Color(0xffffff);
// Ensure fogColor exists for any legacy references in other behaviors
let fogColor = null;

let transitionElapsedTime = 0;
const ambientTargetColor = new THREE.Color(0xffffff);
const directionalTargetColor = new THREE.Color(0xffffff);
const hemiSkyTargetColor = new THREE.Color(0xffffff);
const hemiGroundTargetColor = new THREE.Color(0xffffff);
let ambientTargetIntensity = 1;
let directionalTargetIntensity = 8;
let hemisphereTargetIntensity = 3.15;

let skybox_index = 0;
//let nightTime = 0;
//let elapsedTime = 0;
//let elapsedWeatherTime = 0;

let useBackend = true;
let localSetting = {}

function resolveAssetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const base = globalThis?.endpointUrl ?? '';
  if (!base) return path;
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

function resolveTextureAssetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const lower = path.toLowerCase();
  if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('data:')) {
    return path;
  }
  return resolveAssetUrl(path);
}

function dispatchPrecipitationConfig(overrides, reason) {
  if (!object) {
    console.error('[WeatherManager] dispatchPrecipitationConfig skipped - object missing', { reason });
    return;
  }
  object.dispatchEvent({ type: 'vfx.configure', config: overrides, reason });
}

function restorePrecipitationDefaults(reason) {
  if (!object) {
    console.error('[WeatherManager] restorePrecipitationDefaults skipped - object missing', { reason });
    return;
  }
  object.dispatchEvent({ type: 'vfx.configure', restoreDefaults: true, reason });
  customPrecipitationOverrides = null;
  customPrecipitationColorLocked = false;
}

// Called only once when the behavior is instantiated
this.init = function (_game) {

  game = _game;
  scene = _game.scene;

  game.globalMultiplier = 1;

  if (typeof EngineQualityBridge !== 'undefined') {
    EngineQualityBridge.init(game);
  }

  enableWeatherEvents = this.attributes.enableWeatherEvents;
  useBackend = this.attributes.useBackend;
  if (useBackend) {
    localSetting = {};
  } else {
    localSetting = {
      dayTimeLength: this.attributes.dayTimeLength ?? 3000, // 50 mins
      nightTimeLength: this.attributes.nightTimeLength ?? 600, // 10 mins
      currentTimeLength: 0,
      rainDuration: this.attributes.rainDuration ?? [180, 300], // 3 - 5 mins
      rainChance: this.attributes.rainChance ?? 0.1,
      frostDuration: this.attributes.frostDuration ?? [180, 300],
      frostChance: this.attributes.frostChance ?? 0.1,
      normalWeatherDuration: this.attributes.normalWeatherDuration ?? [1000, 1200],
      normalWeatherChance: this.attributes.normalWeatherChance ?? 0.8,
      currentWeatherTimeLength: 0,
    };
  }
}

// Called when the behavior is disposed
this.dispose = function () {
  // Remove all event listeners
  removeListeners();

  // Clear fog from scene
  if (scene && fog) {
    scene.fog = null;
    fog = null;
  }

  // Clear object references to prevent memory leaks
  directionalLight.object = null;
  ambientLight.object = null;
  hemisphereLight.object = null;
  weatherSnowVFX = null;
  skybox = null;
  clouds = null;

  // Clear tasks array
  tasks.length = 0;

  // Clear other references
  scene = null;
  game = null;
  ms = null;
  object = null;

  // Clear color objects
  if (fogColor) fogColor = null;
  if (ambientTargetColor) ambientTargetColor = null;
  if (directionalTargetColor) directionalTargetColor = null;
  if (hemiSkyTargetColor) hemiSkyTargetColor = null;
  if (hemiGroundTargetColor) hemiGroundTargetColor = null;
}
this.onResumend = function () { }
this.onPaused = function () { }

// Called when the behavior is added to the target
this.onAdded = function () {

  object = this.target;
  behaviorId = this.id;
  multiplayerState = game?.multiplayerState;

  // Optimize fog based on device capabilities
  let fogDensity = 0.00025;
  if (typeof EngineQualityBridge !== 'undefined') {
    if (!EngineQualityBridge.shouldEnableFeature('fog')) {
      fog = null; // Disable fog on low-end devices
    } else if (EngineQualityBridge.isMobile()) {
      fogDensity = 0.00015; // Reduce fog density on mobile
    }
  }
  if (fogDensity > 0) {
    fog = new THREE.FogExp2(0x000000, fogDensity);
  }

  directionalLight.object = scene.getObjectByProperty('uuid', this.attributes.directionalLight);
  directionalLight.dayColor = directionalLight.object.color.getHex();

  // Reduce light intensity on mobile for better performance
  let lightIntensityMultiplier = 1.0;
  if (typeof EngineQualityBridge !== 'undefined' && EngineQualityBridge.isMobile()) {
    lightIntensityMultiplier = 0.8;
  }
  directionalLight.defaultIntensity = directionalLight.object.intensity * lightIntensityMultiplier;

  ambientLight.object = scene.getObjectByName('AmbientLight');
  ambientLight.dayColor = ambientLight.object.color.getHex();
  ambientLight.defaultIntensity = ambientLight.object.intensity;

  hemisphereLight.object = scene.getObjectByName('HemisphereLight');
  hemisphereLight.sky_dayColor = hemisphereLight.object.color.getHex();
  hemisphereLight.ground_dayColor = hemisphereLight.object.groundColor.getHex();
  hemisphereLight.defaultIntensity = hemisphereLight.object.intensity;

  skybox = scene.getObjectByProperty('uuid', this.attributes.skybox);
  skyboxSpeed = this.attributes.skyboxSpeed / 1000;
  //cloudSpeed = this.attributes.cloudSpeed / 1000;

  setupSkybox();

  // Only enable weather VFX if supported by device
  let enableWeatherEffects = true;
  if (typeof EngineQualityBridge !== 'undefined') {
    enableWeatherEffects = EngineQualityBridge.shouldEnableVFX('weather');
    if (!enableWeatherEffects) {
      console.log('Weather effects disabled for low-end device');
    }
  }

  if (enableWeatherEvents && enableWeatherEffects) {
    weatherSnowVFX = scene.getObjectByProperty('uuid', this.attributes.weatherSnowVFX);
  }
  resetWeather();
  setupListeners();

  onDayTime();
}

function onLoginSuccess() {
  currentBgm = "BGM_DAYTIME";
  playMusic();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  removeListeners();
}

function setupListeners() {

  EventBus.instance.subscribe("login.success", onLoginSuccess);
  EventBus.instance.subscribe("trigger-custom-weather", onTriggerCustomWeather);

  if (useBackend) {
    EventBus.instance.subscribe("weather-server-snapshot", onWeatherSnapshot);
    EventBus.instance.subscribe("weather-server-updated", onWeatherUpdated);
    EventBus.instance.subscribe("weather-server-event-state", onWeatherEventState);
  }

  if (multiplayerState) {
    multiplayerState.addOnPlayerDataChangedListener(onMultiplayerWeatherDataChanged);
  }

  if (!globalThis.enabledDebugMode) return;
  document.addEventListener('keydown', onKeyDown);

}

function removeListeners() {

  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
  EventBus.instance.unsubscribe("trigger-custom-weather", onTriggerCustomWeather);
  EventBus.instance.unsubscribe("weather-server-snapshot", onWeatherSnapshot);
  EventBus.instance.unsubscribe("weather-server-updated", onWeatherUpdated);
  EventBus.instance.unsubscribe("weather-server-event-state", onWeatherEventState);

  if (multiplayerState && multiplayerState.removeOnPlayerDataChangedListener) {
    multiplayerState.removeOnPlayerDataChangedListener(onMultiplayerWeatherDataChanged);
  }

  if (!globalThis.enabledDebugMode) return;
  document.removeEventListener('keydown', onKeyDown);
}

function setupSkybox() {
  if (!skybox) {
    console.error("[Weather] No Skybox has been assigned to the Weather Manager.");
    return;
  }

  for (let i = 1; i < skybox.children.length; i++) {
    skybox.children[i].visible = false;
  }
}

function shouldAnnounceScheduledCustomWeather(active) {
  if (!active || active.kind !== 'Custom') return false;
  const weatherId = active.weatherId;
  if (!weatherId) return true;
  const startAt = active.startAtEpochMs ?? null;
  if (!lastCustomScheduleAnnouncement) return true;
  return !(lastCustomScheduleAnnouncement.weatherId === weatherId && lastCustomScheduleAnnouncement.startAtEpochMs === startAt);
}

function markScheduledCustomWeatherAnnouncement(active) {
  if (!active || !active.weatherId) {
    lastCustomScheduleAnnouncement = null;
    return;
  }
  lastCustomScheduleAnnouncement = {
    weatherId: active.weatherId,
    startAtEpochMs: active.startAtEpochMs ?? null
  };
}

function resetScheduledCustomWeatherAnnouncement(weatherId) {
  if (!lastCustomScheduleAnnouncement) return;
  if (!weatherId || lastCustomScheduleAnnouncement.weatherId === weatherId) {
    lastCustomScheduleAnnouncement = null;
  }
}

// Multiplayer weather sync
function onMultiplayerWeatherDataChanged(_player, _key) {
  if (!multiplayerState || !_key || _key !== 'CustomWeatherEvent') {
    return;
  }

  // Don't process own broadcasts ---other playersonly
  if (_player.uuid === game?.player?.uuid) {
    console.log('>>>[WeatherSync] Ignoring own weather broadcast', {
      playerUuid: game?.player?.uuid?.slice(0, 8)
    });
    return;
  }

  try {
    const value = _player.data.get(_key);
    if (!value) {
      console.warn('>>>[WeatherSync] No value found for weather data key', { key: _key });
      return;
    }

    const weatherData = JSON.parse(value);
    console.log('>>>[WeatherSync] Received weather event from MP', {
      fromPlayer: _player.uuid?.slice(0, 8),
      eventName: weatherData?.event?.name,
      weatherId: weatherData?.weatherId,
      state: weatherData?.state,
      kind: weatherData?.kind,
      hasEvent: !!weatherData?.event,
      hasSchedule: !!weatherData?.schedule
    });

    if (weatherData?.state === 'active' && weatherData?.event && weatherData?.kind === 'Custom') {
      // Apply the weather event
      console.log('[WeatherSync] Applying custom weather from MP broadcast', {
        eventName: weatherData.event.name,
        weatherId: weatherData.weatherId
      });
      triggerCustomWeather(weatherData.event);
      // Store the weatherId from MP broadcasts
      // Ensure don't reset it prematurely when server updates come in
      if (weatherData.weatherId) {
        activeCustomWeatherId = weatherData.weatherId;
        customWeatherActive = true;
      }
      // If schedule data is included, update latestWeatherSchedule for better tracking
      if (weatherData?.schedule) {
        latestWeatherSchedule = weatherData.schedule;
        console.log('>>>[WeatherSync] Updated latestWeatherSchedule from MP broadcast');
      }
    } else if (weatherData?.schedule) {
      // Handle schedule update
      console.log('>>>[WeatherSync] Processing schedule update from MP', {
        hasActive: !!weatherData.schedule?.schedule?.active,
        activeKind: weatherData.schedule?.schedule?.active?.kind
      });
      onWeatherUpdated(null, weatherData.schedule);
    } else {
      console.warn('>>>[WeatherSync] Weather data received but no action taken', {
        state: weatherData?.state,
        hasEvent: !!weatherData?.event,
        hasSchedule: !!weatherData?.schedule
      });
    }
  } catch (error) {
    console.error('>>>[WeatherSync] Error processing multiplayer weather data', {
      error: error.message,
      key: _key,
      playerUuid: _player.uuid?.slice(0, 8)
    });
  }
}

// Server weather handlers
function onWeatherSnapshot(evtOrData, maybeData) {
  const data = (maybeData !== undefined && typeof evtOrData === 'string') ? maybeData : evtOrData;
  const currentRoom = globalThis.roomId;
  const incomingRoom = data?.roomId;
  const activeWeather = data?.schedule?.active;
  const isCustomWeather = activeWeather?.kind === 'Custom';
  const isGlobalOrMissing = !incomingRoom || incomingRoom === 'global';

  if (currentRoom && isCustomWeather) {
    if (isGlobalOrMissing) {
      return;
    }
    if (incomingRoom !== currentRoom) {
      return;
    }
  }

  latestWeatherSchedule = data;

  try {
    applyTimeOfDayFromSchedule(data?.schedule?.timeOfDay);
  } catch (error) {
    console.error('[Weather] Failed to apply time of day from snapshot:', error);
  }

  const active = data?.schedule?.active;
  if (active && enableWeatherEvents) {
    // Handle both active and scheduled states for full recovery
    if (active.state === 'active') {
      applyActiveFromSchedule(active);
    } else if (active.state === 'scheduled') {
      const now = Date.now();
      const timeUntilStart = Math.max(0, active.startAtEpochMs - now);

      // Show notification that an event is scheduled
      if (timeUntilStart > 0 && shouldAnnounceScheduledCustomWeather(active)) {
        const minutesUntilStart = Math.ceil(timeUntilStart / 60000);
        EventBus.instance.send("show-announcement-notif", {
          id: "weather-event-scheduled",
          notif: `<b>${active.event?.name || 'Weather Event'}</b> starts in ${minutesUntilStart} minute${minutesUntilStart > 1 ? 's' : ''}`,
          type: "info",
          isStackable: false
        });
        markScheduledCustomWeatherAnnouncement(active);
      }
    }
  } else {
    resetWeather();
  }
}

function onWeatherUpdated(evtOrData, maybeData) {
  const data = (maybeData !== undefined && typeof evtOrData === 'string') ? maybeData : evtOrData;
  const currentRoom = globalThis.roomId;
  const incomingRoom = data?.roomId;
  const incomingActive = data?.schedule?.active;
  const isIncomingCustom = incomingActive?.kind === 'Custom';
  const isGlobalOrMissing = !incomingRoom || incomingRoom === 'global';

  const currentlyActiveCustom = customWeatherActive || currentWeather === 'Custom';

  if (currentRoom) {
    if (currentlyActiveCustom && isGlobalOrMissing && !isIncomingCustom) {
      return;
    }

    if (isIncomingCustom) {
      if (isGlobalOrMissing) {
        return;
      }
      if (incomingRoom !== currentRoom) {
        return;
      }
    }
  }

  // Allow same-version updates (could be legitimate retries or multiple triggers)
  // Only reject if incoming version is strictly older
  if (latestWeatherSchedule?.version && data?.version && data.version < latestWeatherSchedule.version) {
    return;
  }

  const previousActive = latestWeatherSchedule?.schedule?.active;
  const previousQueue = latestWeatherSchedule?.schedule?.queue || [];
  const newActive = data?.schedule?.active;
  const newQueue = data?.schedule?.queue || [];
  const activeChanged = previousActive?.weatherId !== newActive?.weatherId;

  latestWeatherSchedule = data;
  try {
    applyTimeOfDayFromSchedule(data?.schedule?.timeOfDay);
  } catch (error) {
    console.error('[Weather] Failed to apply time of day from update:', error);
  }

  if (activeChanged) {
    const transitioningCustomToCustom = previousActive?.kind === 'Custom' && newActive?.kind === 'Custom';

    if (previousActive?.kind === 'Custom' && !transitioningCustomToCustom) {
      resetScheduledCustomWeatherAnnouncement(previousActive.weatherId);
      stopCustomWeather();
    } else if (previousActive?.kind === 'Normal') {
      resetWeather();
    } else if (transitioningCustomToCustom) {
      resetScheduledCustomWeatherAnnouncement(previousActive.weatherId);
    }
  }

  const now = Date.now();

  try {
    if (newActive && enableWeatherEvents) {
      const shouldBeActive = newActive.state === 'active' ||
        (newActive.kind === 'Custom' && newActive.startAtEpochMs && newActive.startAtEpochMs <= now);

      if (shouldBeActive) {
        applyActiveFromSchedule(newActive);
      } else if (newActive.state === 'scheduled' && newActive.kind === 'Custom') {
        const timeUntilStart = Math.max(0, newActive.startAtEpochMs - now);
        if (timeUntilStart > 0 && shouldAnnounceScheduledCustomWeather(newActive)) {
          const minutesUntilStart = Math.ceil(timeUntilStart / 60000);
          EventBus.instance.send("show-announcement-notif", {
            id: "weather-event-scheduled",
            notif: `<b>${newActive.event?.name || 'Weather Event'}</b> starts in ${minutesUntilStart} minute${minutesUntilStart > 1 ? 's' : ''}`,
            type: "update",
            isStackable: false
          });
          markScheduledCustomWeatherAnnouncement(newActive);
        }
      }
    } else {
      // Don't reset weather if have an active custom weather fromMP broadcast
      // that hasn't been ended yet. Only reset if:
      const hasActiveCustomFromMP = customWeatherActive && activeCustomWeatherId && currentWeather === 'Custom';
      const isIncomingForDifferentRoom = currentRoom && incomingRoom && incomingRoom !== currentRoom;
      
      if (!hasActiveCustomFromMP || isIncomingForDifferentRoom) {
        resetWeather();
      } else {
        // Keep the custom weather active - don't reset
        // The event will be stopped only when we receive weather:eventState with state: 'ended'
        console.log('[Weather] Preserving active custom weather from MP broadcast', {
          activeWeatherId: activeCustomWeatherId,
          incomingRoom,
          currentRoom
        });
      }
    }

    for (const queuedEvent of newQueue) {
      if (queuedEvent.kind !== 'Custom' || !queuedEvent.event) continue;

      const wasInPreviousQueue = previousQueue.some(prev => prev.weatherId === queuedEvent.weatherId);
      if (wasInPreviousQueue) continue;

      // This is a newly queued event - announce it
      const timeUntilStart = Math.max(0, queuedEvent.startAtEpochMs - now);
      if (timeUntilStart > 0 && shouldAnnounceScheduledCustomWeather(queuedEvent)) {
        const minutesUntilStart = Math.ceil(timeUntilStart / 60000);
        EventBus.instance.send("show-announcement-notif", {
          id: "weather-event-scheduled",
          notif: `<b>${queuedEvent.event?.name || 'Weather Event'}</b> starts in ${minutesUntilStart} minute${minutesUntilStart > 1 ? 's' : ''}`,
          type: "update",
          isStackable: false
        });
        markScheduledCustomWeatherAnnouncement(queuedEvent);
      }
    }
  } catch (error) {
    console.error('[Weather] Failed to apply active weather from update:', error);
  }
}

function onWeatherEventState(evtOrData, maybeData) {
  if (!enableWeatherEvents) return;

  const data = (maybeData !== undefined && typeof evtOrData === 'string') ? maybeData : evtOrData;
  const currentRoom = globalThis.roomId;
  const incomingRoom = data?.roomId;
  const isCustomEvent = data?.kind === 'Custom';
  const isGlobalOrMissing = !incomingRoom || incomingRoom === 'global';

  // Check if we have an active custom weather that should block global updates
  const currentlyActiveCustom = customWeatherActive || currentWeather === 'Custom';

  if (currentRoom) {
    // Block global Normal weather state changes while custom weather is active
    if (currentlyActiveCustom && isGlobalOrMissing && !isCustomEvent) {
      return;
    }

    // Custom weather must be room-specific and match current room
    if (isCustomEvent) {
      if (isGlobalOrMissing) {
        return;
      }
      if (incomingRoom !== currentRoom) {
        return;
      }
    }
  }

  // If we have event data in the broadcast, use it as fallback even if schedule isn't synced
  // This handles cases where weather:updated was missed or rejected
  if (data.state === 'active' && data.event && data.kind === 'Custom') {
    triggerCustomWeather(data.event);
    resetScheduledCustomWeatherAnnouncement(data.weatherId);
    return;
  }

  if (!latestWeatherSchedule || !latestWeatherSchedule.schedule) {
    return;
  }

  const active = latestWeatherSchedule.schedule.active;
  if (!active) {
    return;
  }

  const weatherIdMismatch = data.weatherId && active.weatherId && data.weatherId !== active.weatherId;

  if (weatherIdMismatch) {

    // If this is an 'ended' event for a DIFFERENT weatherId than what's currently active,
    // it means a previous event ended but we already have a new event scheduled/active.
    // Do NOT call stopCustomWeather() as it would stop the NEW event incorrectly.
    if (data.state === 'ended') {
      resetScheduledCustomWeatherAnnouncement(data.weatherId);
      return;
    }
  }

  if (data.state === 'active') {
    applyActiveFromSchedule(active);
  } else if (data.state === 'ended') {
    // Only stop if this is the same weatherId as MP broadcast
    const shouldStop = !activeCustomWeatherId || 
                       !data.weatherId || 
                       activeCustomWeatherId === data.weatherId ||
                       (active && active.weatherId === data.weatherId);
    
    if (shouldStop && (active.kind === 'Custom' || data.kind === 'Custom')) {
      console.log('>>>[WeatherSync] Stopping custom weather - event ended', {
        weatherId: data.weatherId,
        activeWeatherId: activeCustomWeatherId
      });
      stopCustomWeather();
    } else if (!shouldStop) {
      console.log('>>>[WeatherSync] Ignoring ended state for different weatherId', {
        incomingWeatherId: data.weatherId,
        activeWeatherId: activeCustomWeatherId
      });
    } else {
      resetWeather();
    }
  }
  if (data.state === 'active' || data.state === 'ended') {
    resetScheduledCustomWeatherAnnouncement(data.weatherId);
  }
}

function applyTimeOfDayFromSchedule(tod) {
  if (!tod) return;
  setTimeOfDay(tod.current);
}

function applyActiveFromSchedule(active) {
  if (!active) return;
  if (active.kind === 'Normal' || active.kind === 'Debug') {
    // Both Normal and Debug kinds use the same weather effects (Rain/Frost)
    // Debug is just room-independent and gets its own timer
    if (active.type === 'Rain') triggerRain();
    else if (active.type === 'Frost') triggerFrost();
  } else if (active.kind === 'Custom' && active.event) {
    resetScheduledCustomWeatherAnnouncement(active.weatherId);
    triggerCustomWeather(active.event);
    
    // Broadcast active state change via MPSTate
    if (multiplayerState && active.weatherId) {
      try {
        const broadcastData = {
          weatherId: active.weatherId,
          state: 'active',
          kind: active.kind,
          event: active.event
        };
        multiplayerState.setPlayerData('CustomWeatherEvent', JSON.stringify(broadcastData));
        console.log('>>>[WeatherSync] Broadcasted active weather state via multiplayer', {
          eventName: active.event?.name,
          weatherId: active.weatherId
        });
      } catch (error) {
        console.error('>>>[WeatherSync] Error broadcasting active weather state', error);
      }
    }
  }
}

// Called every frame to update the behavior
this.update = function (deltaTime) {
  onLocalWeatherUpdate(deltaTime);
  if (!!skybox) skybox.rotation.y = (skybox.rotation.y + skyboxSpeed) % 6.283;
  //if (!!clouds) clouds.rotation.y = (clouds.rotation.y + cloudSpeed) % 6.283;
  if (isTransition) transitionTimeAndWeather(deltaTime);
}

function onLocalWeatherUpdate(deltaTime) {
  if(useBackend) return;

  const currentTime = currentTimeOfDay === "Day" ? localSetting.dayTimeLength : localSetting.nightTimeLength;
  
  localSetting.currentTimeLength += deltaTime;
  localSetting.currentWeatherTimeLength += deltaTime;

  if (localSetting.currentTimeLength >= currentTime) {
    invertTimeOfDay(currentTimeOfDay);
  } 

  const currentWeatherTime = getCurrentWeatherTime(currentWeather);

  if (localSetting.currentWeatherTimeLength >= currentWeatherTime) {
    const chance = Math.random();
    localWeatherChange(chance);
    localSetting.currentWeatherTimeLength = 0;
  }

}

function getCurrentWeatherTime(weather) {
  let start, end;
  switch(weather) {
    case "Rain":
      start = localSetting.rainDuration[0] ?? 180;
      end = localSetting.rainDuration.length < 2 ? start : localSetting.rainDuration[1];
      break;
    case "Frost":
      start = localSetting.frostDuration[0] ?? 180;
      end = localSetting.frostDuration.length < 2 ? start : localSetting.frostDuration[1];
      break;
    case "Custom":
      return 1200;
    case "None":
    default:
      start = localSetting.normalWeatherDuration[0] ?? 1200;
      end = localSetting.normalWeatherDuration.length < 2 ? start : localSetting.normalWeatherDuration[1];
      break;
  }

  return THREE.MathUtils.randFloat(start, end);
}

function localWeatherChange(chance) {
  const chances = [localSetting.normalWeatherChance, localSetting.rainChance, localSetting.frostChance];

  let currentChanceChecked = 0;
  let index = 0;

  for (let i = 0; i < chances.length; i++) {
    currentChanceChecked += chances[i];
    if (chance > currentChanceChecked) continue;

    index = i; 
    break;
  }

  switch(index) {
    case 0:
      resetWeather();
      break;
    case 1:
      triggerRain();
      break;
    case 2:
      triggerFrost();
      break;
    default:
      resetWeather();
      break;
  }
}

function wrapAngle90(angle) {
  return THREE.MathUtils.euclideanModulo(angle + 90, 180) - 90;
}

function setTimeOfDay(timeOfDay) {
  switch (timeOfDay) {
    case "Day":
      onDayTime();
      break;
    case "Night":
      onNightTime();
      break;
  }
}

function invertTimeOfDay(current) {
  switch (current) {
    case 'Night': // current is NIGHT switch to DAY
      //resetWeather();
      onDayTime();
      break;
    case 'Day': // current is DAY switch to NIGHT
      //resetWeather();
      onNightTime();
      break;
    default:
      resetWeather();
      break;
  }
  localSetting.currentTimeLength = 0;
}

// For Testing - Debug keys trigger room-independent weather via api:weatherSchedule:debug
// This weather runs independently for the full duration without syncing to global
function onKeyDown(event) {
  if (!globalThis.enabledDebugMode) return;
  switch (event.code) {

    case 'BracketLeft':
      // Frost weather (room-independent Debug kind)
      if (game?.player?.userData?.sendWsMessage) {
        const roomId = globalThis.roomId || 'global';
        game.player.userData.sendWsMessage("api:weatherSchedule:debug", { roomId, type: 'Frost', countdownSeconds: 0, durationMinutes: 4 }, () => { });
      }
      break;
    case 'BracketRight':
      // Rain weather (room-independent Debug kind)
      if (game?.player?.userData?.sendWsMessage) {
        const roomId = globalThis.roomId || 'global';
        game.player.userData.sendWsMessage("api:weatherSchedule:debug", { roomId, type: 'Rain', countdownSeconds: 0, durationMinutes: 4 }, () => { });
      }
      break;

    case 'Backslash':
      if (game?.player?.userData?.sendWsMessage) {
        const roomId = globalThis.roomId || 'global';
        game.player.userData.sendWsMessage("api:weatherSchedule:get", { roomId }, () => { });
      }
      break;
    case 'Semicolon':
      // Set time of day to Day (room-independent via debug endpoint)
      if (game?.player?.userData?.sendWsMessage) {
        const roomId = globalThis.roomId || 'global';
        game.player.userData.sendWsMessage("api:weatherSchedule:debug", { roomId, timeOfDay: 'Day' }, () => { });
      }
      break;
    case 'Quote':
      // Set time of day to Night (room-independent via debug endpoint)
      if (game?.player?.userData?.sendWsMessage) {
        const roomId = globalThis.roomId || 'global';
        game.player.userData.sendWsMessage("api:weatherSchedule:debug", { roomId, timeOfDay: 'Night' }, () => { });
      }
      break;
    default:
      break;

  }

}

function environmentLightShift(tick, duration) {
  if (currentTimeOfDay === 'Day') {
    elapsed += tick / duration;
  }
}

function triggerFrost() {

  if (useBackend && customPrecipitationActive) {
    restorePrecipitationDefaults('triggerFrost');
    customPrecipitationActive = false;
  }

  if (!scene.fog) scene.fog = fog;

  colorStart.copy(scene.fog.color);
  colorEnd.copy(frost.fog.color);

  if (currentTimeOfDay === 'Day') {
    ambientTargetColor.setHex(ambientLight.frostColor);
    ambientTargetIntensity = ambientLight.defaultIntensity;

    directionalTargetColor.setHex(directionalLight.frostColor);
    directionalTargetIntensity = directionalLight.defaultIntensity;

    hemiSkyTargetColor.setHex(hemisphereLight.sky_frostColor);
    hemiGroundTargetColor.setHex(hemisphereLight.ground_frostColor);
    hemisphereTargetIntensity = hemisphereLight.defaultIntensity;
  }

  isTransition = true;
  densityStart = scene.fog.density;
  densityEnd = frost.fog.density;
  transitionElapsedTime = 0;
  onTransitionEnd = () => { };

  if (currentWeather === 'Rain')
    object.dispatchEvent({ type: 'weather.toggle-rain', isRain: false, reason: 'triggerFrost' });

  if (weatherSnowVFX) {
    weatherSnowVFX.dispatchEvent({ type: 'vfx.toggle', toggle: true });
  }

  game.globalMultiplier = 1.5;

  EventBus.instance.send("set-weather-icons", { timeOfDay: undefined, weather: "Frost", precipitationTexture: undefined });
  rafDelayFunc(1_000).then(() => {

    const plants = scene.getObjectsByProperty('isPlant', true);
    tasks.length = 0;
    for (let i = 0; i < plants.length; i++) {
      const plant = plants[i];
      tasks.push(() => {
        plant.dispatchEvent({ type: 'weather.add-mutation', mutation: 'chilled' });
      })

    }

    processQueue();

  });

  EventBus.instance.send("debug.set-values", {
    ambientColor: ambientLight.frostColor,
    ambientIntensity: ambientTargetIntensity,
    directionalColor: directionalLight.frostColor,
    directionalIntensity: directionalTargetIntensity,
    hemisphereSkyColor: hemisphereLight.sky_frostColor,
    hemisphereGroundColor: hemisphereLight.ground_frostColor,
    hemisphereIntensity: hemisphereTargetIntensity,
    fogEnable: true,
    fogColor: frost.fog.color,
    fogDensity: frost.fog.density
  });

  currentWeather = 'Frost';
  playMusic();
}

function triggerRain() {

  restorePrecipitationDefaults('triggerRain');
  customPrecipitationActive = false;

  if (!scene.fog) scene.fog = fog;

  isTransition = true;

  colorStart.copy(scene.fog.color);
  colorEnd.copy(rain.fog.color);

  if (currentTimeOfDay === 'Day') {
    ambientTargetColor.setHex(ambientLight.rainColor);
    ambientTargetIntensity = ambientLight.defaultIntensity;

    directionalTargetColor.setHex(directionalLight.rainColor);
    directionalTargetIntensity = 4.8;

    hemiSkyTargetColor.setHex(hemisphereLight.sky_rainColor);
    hemiGroundTargetColor.setHex(hemisphereLight.ground_rainColor);
    hemisphereTargetIntensity = hemisphereLight.defaultIntensity;
  }

  densityStart = scene.fog.density;
  densityEnd = rain.fog.density;

  transitionElapsedTime = 0;

  onTransitionEnd = () => { };

  if (currentWeather === 'Frost' && weatherSnowVFX) {
    weatherSnowVFX.dispatchEvent({ type: 'vfx.toggle', toggle: false });
  }

  object.dispatchEvent({ type: 'weather.toggle-rain', isRain: true, reason: 'triggerRain' });

  game.globalMultiplier = 1.5;

  EventBus.instance.send("set-weather-icons", { timeOfDay: undefined, weather: "Rain", precipitationTexture: undefined });
  EventBus.instance.send("debug.set-values", {
    ambientColor: ambientLight.rainColor,
    ambientIntensity: ambientTargetIntensity,
    directionalColor: directionalLight.rainColor,
    directionalIntensity: directionalTargetIntensity,
    hemisphereSkyColor: hemisphereLight.sky_rainColor,
    hemisphereGroundColor: hemisphereLight.ground_rainColor,
    hemisphereIntensity: hemisphereTargetIntensity,
    fogEnable: true,
    fogColor: rain.fog.color,
    fogDensity: rain.fog.density
  });

  currentWeather = 'Rain';
  playMusic();

}

function resetWeather() {

  customDominantColor = null;
  customPrecipitationOverrides = null;
  customPrecipitationColorLocked = false;

  if (!scene.fog) return;
  if (customPrecipitationActive) {
    restorePrecipitationDefaults('resetWeather');
    customPrecipitationActive = false;
  }
  //scene.fog = undefined;
  colorStart.copy(scene.fog.color);
  colorEnd.set(0x808080);

  switch (currentTimeOfDay) {
    case 'Day':
      ambientTargetColor.setHex(ambientLight.dayColor);
      ambientTargetIntensity = ambientLight.defaultIntensity;
      directionalTargetColor.setHex(directionalLight.dayColor);
      directionalTargetIntensity = directionalLight.defaultIntensity;
      hemisphereTargetIntensity = hemisphereLight.defaultIntensity;
      break;
    case 'Night':
      ambientTargetColor.setHex(ambientLight.nightColor);
      ambientTargetIntensity = 0;
      directionalTargetColor.setHex(directionalLight.nightColor);
      directionalTargetIntensity = 5.5;
      hemisphereTargetIntensity = 4.5;
      break;
    default:
      break;
  }

  transitionElapsedTime = 0;
  densityStart = scene.fog?.density ?? 0;
  densityEnd = 0;
  onTransitionEnd = () => {
    scene.fog = undefined;
  }
  isTransition = true;

  switch (currentWeather) {
    case 'Rain':
      object.dispatchEvent({ type: 'weather.toggle-rain', isRain: false, reason: 'resetWeather' });
      break;
    case 'Frost':
      if (weatherSnowVFX) {
        weatherSnowVFX.dispatchEvent({ type: 'vfx.toggle', toggle: false });
      }
      break;
    case 'Custom':
      stopCustomWeather();
      break;
    default:
      break;
  }

  game.globalMultiplier = 1;
  EventBus.instance.send("set-weather-icons", { timeOfDay: undefined, weather: "None", precipitationTexture: undefined });
  EventBus.instance.send("debug.set-values", {
    ambientColor: currentTimeOfDay === 'Day' ? ambientLight.dayColor : ambientLight.nightColor,
    ambientIntensity: ambientTargetIntensity,
    directionalColor: currentTimeOfDay === 'Day' ? directionalLight.dayColor : directionalLight.nightColor,
    directionalIntensity: directionalTargetIntensity,
    hemisphereSkyColor: currentTimeOfDay === 'Day' ? hemisphereLight.sky_dayColor : hemisphereLight.sky_nightColor,
    hemisphereGroundColor: currentTimeOfDay === 'Day' ? hemisphereLight.ground_dayColor : hemisphereLight.ground_nightColor,
    hemisphereIntensity: hemisphereTargetIntensity,
    fogEnable: false
  });

  currentWeather = 'None';
  playMusic();

}

function onDayTime() {

  currentTimeOfDay = 'Day';
  //currentTimeLength = dayTimeLength;
  updateSkybox(0);
  elapsed = 0;

  isTransition = true;

  ambientTargetColor.setHex(ambientLight.dayColor);
  ambientTargetIntensity = ambientLight.defaultIntensity;

  directionalTargetColor.setHex(directionalLight.dayColor);
  directionalTargetIntensity = directionalLight.defaultIntensity;

  hemiSkyTargetColor.setHex(hemisphereLight.sky_dayColor);
  hemiGroundTargetColor.setHex(hemisphereLight.ground_dayColor);
  hemisphereTargetIntensity = 3.15;

  transitionElapsedTime = 0;

  onTransitionEnd = () => { };

  playMusic();
  EventBus.instance.send("set-weather-icons", { timeOfDay: "Day", weather: undefined });
  EventBus.instance.send("debug.set-values", {
    ambientColor: ambientLight.dayColor,
    ambientIntensity: ambientTargetIntensity,
    directionalColor: directionalLight.dayColor,
    directionalIntensity: directionalTargetIntensity,
    hemisphereSkyColor: hemisphereLight.sky_dayColor,
    hemisphereGroundColor: hemisphereLight.ground_dayColor,
    hemisphereIntensity: hemisphereTargetIntensity,
    fogEnable: false
  });

}

function onNightTime() {

  currentTimeOfDay = 'Night';
  //currentTimeLength = nightTimeLength;
  updateSkybox(2);
  //nightTime = 0;

  isTransition = true;

  ambientTargetColor.setHex(ambientLight.nightColor);
  ambientTargetIntensity = 0;

  directionalTargetColor.setHex(directionalLight.nightColor);
  directionalTargetIntensity = 5.5;

  hemiSkyTargetColor.setHex(hemisphereLight.sky_nightColor);
  hemiGroundTargetColor.setHex(hemisphereLight.ground_nightColor);
  hemisphereTargetIntensity = 4.5;

  transitionElapsedTime = 0;

  onTransitionEnd = () => { };

  EventBus.instance.send("set-weather-icons", { timeOfDay: "Night", weather: undefined });
  playMusic();
  EventBus.instance.send("debug.set-values", {
    ambientColor: ambientLight.nightColor,
    ambientIntensity: ambientTargetIntensity,
    directionalColor: directionalLight.nightColor,
    directionalIntensity: directionalTargetIntensity,
    hemisphereSkyColor: hemisphereLight.sky_nightColor,
    hemisphereGroundColor: hemisphereLight.ground_nightColor,
    hemisphereIntensity: hemisphereTargetIntensity,
    fogEnable: false
  });

}

function updateSkybox(toSkyboxIndex) {
  if (!skybox) return;

  skybox.children[skybox_index].visible = false;
  skybox_index = toSkyboxIndex;

  const customActive = currentWeather === 'Custom' && customSkyboxMesh;
  if (customActive) {
    for (let i = 0; i < skybox.children.length; i++) {
      skybox.children[i].visible = false;
    }
    customSkyboxMesh.visible = true;
    return;
  }

  if (customSkyboxMesh) {
    customSkyboxMesh.visible = false;
  }
  skybox.children[skybox_index].visible = true;
}

function transitionTimeAndWeather(deltaTime) {

  if (!!scene.fog) {
    scene.fog.density = THREE.MathUtils.lerp(densityStart, densityEnd, transitionElapsedTime);
    scene.fog.color.lerpColors(colorStart, colorEnd, transitionElapsedTime);
  }

  ambientLight.object.color.lerpColors(ambientLight.object.color, ambientTargetColor, transitionElapsedTime);
  ambientLight.object.intensity = THREE.MathUtils.lerp(ambientLight.object.intensity, ambientTargetIntensity, transitionElapsedTime);

  directionalLight.object.color.lerpColors(directionalLight.object.color, directionalTargetColor, transitionElapsedTime);
  directionalLight.object.intensity = THREE.MathUtils.lerp(directionalLight.object.intensity, directionalTargetIntensity, transitionElapsedTime);

  hemisphereLight.object.color.lerpColors(hemisphereLight.object.color, hemiSkyTargetColor, transitionElapsedTime);
  hemisphereLight.object.groundColor.lerpColors(hemisphereLight.object.groundColor, hemiGroundTargetColor, transitionElapsedTime);
  hemisphereLight.object.intensity = THREE.MathUtils.lerp(hemisphereLight.object.intensity, hemisphereTargetIntensity, transitionElapsedTime);

  transitionElapsedTime += (deltaTime / 5);

  if (transitionElapsedTime >= 1) {

    if (!!scene.fog) scene.fog.density = densityEnd;
    ambientLight.object.color.set(ambientTargetColor);
    ambientLight.object.intensity = ambientTargetIntensity;

    directionalLight.object.color.set(directionalTargetColor);
    directionalLight.object.intensity = directionalTargetIntensity;

    hemisphereLight.object.color.set(hemiSkyTargetColor);
    hemisphereLight.object.groundColor.set(hemiGroundTargetColor);
    hemisphereLight.object.intensity = hemisphereTargetIntensity;

    isTransition = false;
    onTransitionEnd();
  }

}

const rafDelayFunc = (ms) => {

  return new Promise(resolve => {
    let start;
    function step(timestamp) {
      if (!start) start = timestamp;
      (timestamp - start >= ms) ? resolve() : requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

}

async function processQueue(perFrame = 5) {

  let count = 0;

  globalThis.shuffleArray?.(tasks);

  while (count < perFrame && tasks.length > 0) {
    const task = tasks.shift();
    task();
    count++;
    await rafDelayFunc(1_000);
  }

  if (tasks.length > 0 && currentWeather !== 'None') {
    await rafDelayFunc(10_000);

    if (currentWeather !== 'None') // If it is still Raining / Snowing
      await processQueue(5);
  }

}

function playMusic() {

  // Weather Music Takes precedence over Time of Day Music
  let newBgm = undefined;
  if (currentWeather === 'None') {
    switch (currentTimeOfDay) {
      case "Day":
        newBgm = "BGM_DAYTIME";
        break;
      case "Night":
        newBgm = "BGM_NIGHTTIME";
        break;
    }
  } else {
    switch (currentWeather) {
      case "Rain":
        newBgm = "BGM_RAIN";
        break;


      case "Frost":
        newBgm = "BGM_FROST";
        break;
    }
  }

  if (!newBgm)
    return;

  if (newBgm === currentBgm)
    return;

  currentBgm = newBgm;
  globalThis.playMusic(newBgm);

}

//#region Custom Weather Events

function onTriggerCustomWeather(_, data) {
  const { event, countdownSeconds } = data;

  if (!event) {
    console.error('No event data provided for custom weather');
    return;
  }

  console.log(`Custom weather event triggered: ${event.name}. Countdown: ${countdownSeconds}s`);
  customWeatherEvent = event;
}

function triggerCustomWeather(event) {
  if (!event) {
    console.error('[CustomWeather] No event data provided');
    return;
  }

  if (isDuplicateActiveCustomEvent(event)) {
    return;
  }

  console.log(`[CustomWeather] Applying weather event: ${event.name}`);
  //console.error('[CustomWeather] Full event object:', JSON.stringify(event, null, 2));
  customWeatherEvent = event;
  resetScheduledCustomWeatherAnnouncement();

  // Dismiss any "scheduled" notification since the event is now starting
  EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
  EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-2' });

  EventBus.instance.send("show-announcement-notif", {
    id: "weather-event-started",
    notif: `<b>${event.name}</b> weather event has begun!`,
    type: "update",
    isStackable: false
  });

  resetWeather();

  if (event.skybox?.texture) {
    applyCustomSkybox(event.skybox);
  }

  const allowRainParticles = event.mutation?.useRainParticles !== false;
  const precipitationTextureUrl = event.precipitation?.texture
    ? resolveTextureAssetUrl(event.precipitation.texture)
    : undefined;

  if (event.precipitation) {
    applyCustomPrecipitation(event.precipitation, allowRainParticles);
  } else if (!allowRainParticles) {
    console.error('[WeatherManager] Custom weather disabled precipitation via mutation flag');
    customPrecipitationActive = false;
    restorePrecipitationDefaults('custom-precip-disabled');
    object.dispatchEvent({ type: 'weather.toggle-rain', isRain: false, reason: 'custom-precip-disabled' });
  }

  if (event.mutation) {
    applyCustomMutations(event.mutation);
  } else {
    console.warn('[CustomWeather] No mutation data in event object');
  }

  if (event.music?.enabled && event.music?.audioUrl) {
    playCustomMusic(event.music);
  } else {
    if (customMusicAudio) {
      disposeCustomMusicAudio(customMusicAudio);
      customMusicAudio = null;
    }
    customMusicRequestId++;

    const precipType = event.precipitation?.type;
    let fallbackBgm;
    if (precipType === 'Rain') {
      fallbackBgm = 'BGM_RAIN';
    } else if (precipType === 'Snow' || precipType === 'Hail') {
      fallbackBgm = 'BGM_FROST';
    } else {
      fallbackBgm = currentTimeOfDay === 'Night' ? 'BGM_NIGHTTIME' : 'BGM_DAYTIME';
    }

    currentBgm = fallbackBgm;
    globalThis.playMusic(fallbackBgm);
  }

  currentWeather = 'Custom';
  //currentWeatherDuration = THREE.MathUtils.randInt(rainDuration[0], rainDuration[1]);
  //elapsedWeatherTime = 0;
  EventBus.instance.send("set-weather-icons", {
    timeOfDay: undefined,
    weather: 'Custom',
    precipitationTexture: precipitationTextureUrl
  });
  setActiveCustomWeather(event);
}

function applyCustomSkybox(skyboxData) {
  if (!skyboxData?.texture) {
    console.warn('[CustomWeather] No skybox texture provided');
    return;
  }

  try {
    const textureLoader = new THREE.TextureLoader();
    if (typeof textureLoader.setCrossOrigin === 'function') {
      textureLoader.setCrossOrigin('anonymous');
    } else {
      textureLoader.crossOrigin = 'anonymous';
    }

    textureLoader.load(
      skyboxData.texture,
      (texture) => {
        // Avoid blocking the load handler
        setTimeout(() => {
          try {
            if ('colorSpace' in texture) {
              texture.colorSpace = THREE.SRGBColorSpace;
            } else if ('encoding' in texture) {
              texture.encoding = THREE.sRGBEncoding;
            }
            texture.needsUpdate = true;
            texture.wrapS = THREE.ClampToEdgeWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.magFilter = THREE.LinearFilter;
            texture.minFilter = THREE.LinearFilter;

            // Defer geometry and material creation
            requestAnimationFrame(() => {
              try {
                const geometry = new THREE.SphereGeometry(500, 64, 32);

                const material = new THREE.MeshBasicMaterial({
                  map: texture,
                  side: THREE.BackSide,
                  depthWrite: false,
                  fog: false,
                  toneMapped: false
                });
                material.needsUpdate = true;

                customSkyboxMesh = new THREE.Mesh(geometry, material);
                customSkyboxMesh.name = 'CustomWeatherSkybox';
                customSkyboxMesh.renderOrder = -1000;

                for (let i = 0; i < skybox.children.length; i++) {
                  skybox.children[i].visible = false;
                }

                skybox.add(customSkyboxMesh);
                console.log('[CustomWeather] Skybox applied successfully');

                // Defer color extraction to avoid forced reflow
                setTimeout(() => {
                  if (texture?.image) {
                    extractDominantColorFromImageAsync(texture.image).then((dominantColor) => {
                      if (dominantColor) {
                        applyCustomLightingTint(dominantColor);
                      }
                    }).catch((err) => {
                      console.warn('>>>[CustomWeather] Color extraction failed:', err);
                    });
                  }
                }, 0);
              } catch (error) {
                console.error('>>>[CustomWeather] Error creating skybox mesh:', error);
              }
            });
          } catch (error) {
            console.error('>>>[CustomWeather] Error processing texture:', error);
          }
        }, 0);
      },
      undefined,
      (error) => {
        console.error('>>>[CustomWeather] Failed to load skybox texture:', error);
      }
    );

    if (skyboxData.fogEnabled && fog) {
      scene.fog = fog;
    }
  } catch (error) {
    console.error('>>>[CustomWeather] Error applying skybox:', error);
  }
}

function applyCustomPrecipitation(precipData, allowRainParticles = true) {
  if (!allowRainParticles) {
    console.error('[WeatherManager] Custom precipitation disabled by event');
    customPrecipitationActive = false;
    restorePrecipitationDefaults('custom-precip-disabled');
    if (object) {
      object.dispatchEvent({ type: 'weather.toggle-rain', isRain: false, reason: 'custom-precip-disabled' });
    }
    return;
  }

  if (!precipData?.texture) {
    console.warn('[WeatherManager] No custom precipitation texture provided, using default mesh');
    customPrecipitationActive = false;
    restorePrecipitationDefaults('custom-precip-missing');
    if (object) {
      object.dispatchEvent({ type: 'weather.toggle-rain', isRain: true, reason: 'custom-precip-fallback' });
    }
    return;
  }

  const overrides = {
    texture: precipData.texture,
    color: '#ffffff',
    particleCount: Math.max(500, Math.min(5000, precipData.particleCount ?? CUSTOM_PRECIPITATION_CONFIG.particleCount)),
    particleSize: {
      width: CUSTOM_PRECIPITATION_CONFIG.pointSize,
      height: CUSTOM_PRECIPITATION_CONFIG.pointSize
    },
    spawnBox: {
      min: {
        x: -CUSTOM_PRECIPITATION_CONFIG.halfWidth,
        y: CUSTOM_PRECIPITATION_CONFIG.bottom,
        z: -CUSTOM_PRECIPITATION_CONFIG.halfDepth
      },
      max: {
        x: CUSTOM_PRECIPITATION_CONFIG.halfWidth,
        y: CUSTOM_PRECIPITATION_CONFIG.top,
        z: CUSTOM_PRECIPITATION_CONFIG.halfDepth
      }
    },
    movement: {
      min: { x: -0.5, y: -CUSTOM_PRECIPITATION_CONFIG.maxFallSpeed, z: -0.5 },
      max: { x: 0.5, y: -CUSTOM_PRECIPITATION_CONFIG.minFallSpeed, z: 0.5 }
    },
    rotation: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: Math.PI * 2, z: 0 }
    },
    scale: {
      minStart: { x: 1, y: 1, z: 1 },
      maxStart: { x: 1, y: 1, z: 1 },
      multiplierEnd: { x: 1, y: 1, z: 1 }
    },
    lifeTime: {
      min: 4,
      max: 6
    },
    alpha: {
      start: 1,
      end: 0
    },
    gravity: 0
  };

  const explicitColor = safeColorFromString(precipData.color);
  let resolvedColor = '#ffffff';
  if (explicitColor) {
    resolvedColor = colorToHexString(explicitColor);
  } else if (customDominantColor) {
    resolvedColor = colorToHexString(lightenColor(customDominantColor, 0.3));
  }
  customPrecipitationColorLocked = !!explicitColor;
  overrides.color = resolvedColor;

  const appliedOverrides = JSON.parse(JSON.stringify(overrides));

  dispatchPrecipitationConfig(appliedOverrides, 'custom-precip-apply');
  customPrecipitationOverrides = appliedOverrides;
  customPrecipitationActive = true;

  if (object) {
    object.dispatchEvent({ type: 'weather.toggle-rain', isRain: true, reason: 'custom-precip-active' });
  }
}

function applyCustomMutations(mutationData) {
  if (!mutationData?.type) {
    console.warn('[CustomWeather] No mutation type provided');
    return;
  }

  // Clear any existing mutation front interval
  if (customMutationFrontInterval) {
    clearInterval(customMutationFrontInterval);
    customMutationFrontInterval = null;
  }

  try {
    const mutationType = `custom_${mutationData.type.toLowerCase()}`;
    const mutationDisplayName = mutationData.name
      || mutationData.displayName
      || (mutationData.type ? `Custom ${mutationData.type}` : 'Custom Mutation');

    const eventId = customWeatherEvent?.id || `custom_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

    // Initial mutation trigger
    const triggerMutations = () => {
      const plants = scene.getObjectsByProperty('isPlant', true);
      tasks.length = 0;
      for (let i = 0; i < plants.length; i++) {
        const plant = plants[i];
        tasks.push(() => {
          plant.dispatchEvent({
            type: 'weather.add-mutation',
            mutation: mutationType,
            customColor: mutationData.color,
            emissive: mutationData.emissive,
            useRainParticles: mutationData.useRainParticles,
            mutationDisplayName,
            eventId,
            isCustomWeather: true
          });

        });
      }

      processQueue();
    };

    // Trigger initial mutation after 1 second
    rafDelayFunc(1_000).then(triggerMutations);

    // [TEMP] Set up repeating mutation front every 15 seconds
    console.log('[TEMP MUTATION FRONT] Starting hardcoded mutation front interval (every 15s)');
    customMutationFrontInterval = setInterval(() => {
      if (currentWeather !== 'Custom') {
        console.log('[TEMP MUTATION FRONT] Stopping - custom weather not active');
        if (customMutationFrontInterval) {
          clearInterval(customMutationFrontInterval);
          customMutationFrontInterval = null;
        }
        return;
      }
      triggerMutations();
    }, 15_000);

  } catch (error) {
    console.error('[CustomWeather] Error applying mutations:', error);
  }
}

async function playCustomMusic(musicData) {
  if (!musicData?.audioUrl) {
    console.warn('[CustomWeather] No audio URL provided');
    return;
  }

  try {
    const requestId = ++customMusicRequestId;
    disposeCustomMusicAudio(customMusicAudio);
    customMusicAudio = null;

    if (globalThis.stopMusic) {
      globalThis.stopMusic(2);
    }

    const fullMusicUrl = musicData.audioUrl.startsWith('http')
      ? musicData.audioUrl
      : `${globalThis.endpointUrl}${musicData.audioUrl}`;

    const camera = game.camera;
    let listener = camera.children.find(child => child instanceof THREE.AudioListener);

    if (!listener) {
      listener = new THREE.AudioListener();
      camera.add(listener);
    }

    const audio = new THREE.Audio(listener);
    const audioLoader = new THREE.AudioLoader();

    audioLoader.load(
      fullMusicUrl,
      (buffer) => {
        // Defer heavy audio operations to avoid blocking the load handler
        setTimeout(() => {
          if (requestId !== customMusicRequestId) {
            disposeCustomMusicAudio(audio);
            return;
          }

          try {
            audio.setBuffer(buffer);
            audio.setLoop(true);

            const gain = audio.getOutput().gain;
            const ctx = audio.context;
            const fadeInSeconds = typeof musicData.fadeInSeconds === 'number'
              ? THREE.MathUtils.clamp(musicData.fadeInSeconds, 0, 10)
              : 4;
            const targetVolume = THREE.MathUtils.clamp(musicData.volume ?? 0.5, 0, 1);
            const shouldMute = typeof globalThis.getMute === 'function' ? !!globalThis.getMute() : false;

            gain.cancelScheduledValues(ctx.currentTime);
            gain.setValueAtTime(0, ctx.currentTime);
            if (!shouldMute) {
              gain.linearRampToValueAtTime(targetVolume, ctx.currentTime + Math.max(0.01, fadeInSeconds));
            }
            audio.play();

            customMusicAudio = audio;
            customMusicTargetVolume = targetVolume;
            currentBgm = 'CUSTOM_WEATHER';

            if (typeof globalThis.registerAudioMuteListener === 'function') {
              registerCustomMusicMuteSync();
            } else {
              applyCustomMusicMuteState(shouldMute, { immediate: true });
            }

            console.log('>>>[CustomWeather] Music playing successfully');
          } catch (error) {
            console.error('>>>[CustomWeather] Error setting up audio:', error);
            disposeCustomMusicAudio(audio);
          }
        }, 0);
      },
      undefined,
      (error) => {
        disposeCustomMusicAudio(audio);
        console.error('[CustomWeather] Failed to load music:', error);
      }
    );
  } catch (error) {
    console.error('[CustomWeather] Error playing music:', error);
  }
}

function safeColorFromString(input) {
  if (!input || typeof input !== 'string') return null;
  try {
    const color = new THREE.Color();
    color.set(input);
    return color;
  } catch (error) {
    console.error('[CustomWeather] Failed to parse color string', { input, error });
    return null;
  }
}

function lightenColor(color, amount = 0.2) {
  const clamped = THREE.MathUtils.clamp(amount, 0, 1);
  return color.clone().lerp(new THREE.Color(0xffffff), clamped);
}

function darkenColor(color, amount = 0.2) {
  const clamped = THREE.MathUtils.clamp(amount, 0, 1);
  return color.clone().lerp(new THREE.Color(0x000000), clamped);
}

function colorToHexString(color) {
  const r = THREE.MathUtils.clamp(color.r, 0, 1);
  const g = THREE.MathUtils.clamp(color.g, 0, 1);
  const b = THREE.MathUtils.clamp(color.b, 0, 1);
  const safeColor = new THREE.Color(r, g, b);
  return `#${safeColor.getHexString()}`;
}

function extractDominantColorFromImage(image) {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;

    const width = Math.max(1, Math.min(128, image.naturalWidth || image.videoWidth || image.width || 0));
    const height = Math.max(1, Math.min(64, image.naturalHeight || image.videoHeight || image.height || 0));

    canvas.width = width;
    canvas.height = height;
    context.drawImage(image, 0, 0, width, height);

    const imageData = context.getImageData(0, 0, width, height);
    const data = imageData.data;
    const buckets = new Map();

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha < 32) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { count: 0, r: 0, g: 0, b: 0 };
        buckets.set(key, bucket);
      }
      bucket.count++;
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
    }

    if (!buckets.size) return null;
    let dominant = null;
    for (const bucket of buckets.values()) {
      if (!dominant || bucket.count > dominant.count) {
        dominant = bucket;
      }
    }
    const count = dominant.count || 1;
    return new THREE.Color(
      (dominant.r / count) / 255,
      (dominant.g / count) / 255,
      (dominant.b / count) / 255
    );
  } catch (error) {
    console.error('[CustomWeather] Failed to extract dominant color', error);
    return null;
  }
}

// Async version to avoid blocking main thread
function extractDominantColorFromImageAsync(image) {
  return new Promise((resolve) => {
    // Use requestIdleCallback if available, otherwise setTimeout
    const scheduleWork = typeof requestIdleCallback !== 'undefined' 
      ? requestIdleCallback 
      : (fn) => setTimeout(fn, 0);
    
    scheduleWork(() => {
      try {
        const result = extractDominantColorFromImage(image);
        resolve(result);
      } catch (error) {
        console.error('[CustomWeather] Failed to extract dominant color async', error);
        resolve(null);
      }
    });
  });
}

function applyCustomLightingTint(color) {
  if (!color || !ambientLight?.object || !directionalLight?.object || !hemisphereLight?.object) {
    return;
  }

  customDominantColor = color.clone();
  const ambientTint = lightenColor(customDominantColor, 0.4);
  const directionalTint = lightenColor(customDominantColor, 0.2);
  const hemiSkyTint = lightenColor(customDominantColor, 0.35);
  const hemiGroundTint = darkenColor(customDominantColor, 0.25);

  ambientTargetColor.copy(ambientTint);
  ambientTargetIntensity = ambientLight.defaultIntensity > 0 ? ambientLight.defaultIntensity * 1.1 : 0.35;

  directionalTargetColor.copy(directionalTint);
  directionalTargetIntensity = directionalLight.defaultIntensity > 0 ? directionalLight.defaultIntensity * 1.05 : 4.5;

  hemiSkyTargetColor.copy(hemiSkyTint);
  hemiGroundTargetColor.copy(hemiGroundTint);
  hemisphereTargetIntensity = hemisphereLight.defaultIntensity > 0 ? hemisphereLight.defaultIntensity * 1.05 : 3.0;

  if (scene.fog || fog) {
    if (!scene.fog && fog) {
      scene.fog = fog;
    }
    colorStart.copy(scene.fog.color);
    colorEnd.copy(darkenColor(customDominantColor, 0.4));
    densityStart = scene.fog.density;
    densityEnd = scene.fog.density;
  } else {
    colorStart.copy(customDominantColor);
    colorEnd.copy(customDominantColor);
    densityStart = 0;
    densityEnd = 0;
  }

  transitionElapsedTime = 0;
  onTransitionEnd = () => { };
  isTransition = true;

  updateCustomPrecipitationTint();
}

function updateCustomPrecipitationTint() {
  if (!customPrecipitationActive || customPrecipitationColorLocked || !customPrecipitationOverrides || !customDominantColor) {
    return;
  }

  const tintedHex = colorToHexString(lightenColor(customDominantColor, 0.3));
  if (customPrecipitationOverrides.color === tintedHex) {
    return;
  }

  const updatedConfig = JSON.parse(JSON.stringify(customPrecipitationOverrides));
  updatedConfig.color = tintedHex;
  customPrecipitationOverrides = updatedConfig;
  dispatchPrecipitationConfig(updatedConfig, 'custom-precip-tint-update');
}

function stopCustomWeather() {
  console.log('[CustomWeather] Stopping custom weather');
  resetScheduledCustomWeatherAnnouncement();

  // [TEMP] Clear mutation front interval
  if (customMutationFrontInterval) {
    console.log('[TEMP MUTATION FRONT] Clearing interval on custom weather stop');
    clearInterval(customMutationFrontInterval);
    customMutationFrontInterval = null;
  }

  if (customPrecipitationActive) {
    restorePrecipitationDefaults('stop-custom-weather');
    customPrecipitationActive = false;
  }
  if (object) {
    object.dispatchEvent({ type: 'weather.toggle-rain', isRain: false, reason: 'stop-custom-weather' });
  }

  try {
    if (customSkyboxMesh) {
      if (customSkyboxMesh.geometry) {
        customSkyboxMesh.geometry.dispose();
      }
      if (customSkyboxMesh.material) {
        if (customSkyboxMesh.material.map) {
          customSkyboxMesh.material.map.dispose();
        }
        customSkyboxMesh.material.dispose();
      }

      skybox.remove(customSkyboxMesh);
      customSkyboxMesh = null;
    }
  } catch (error) {
    console.error('[CustomWeather] Error cleaning up skybox:', error);
  }

  try {
    for (let i = 0; i < skybox.children.length; i++) {
      skybox.children[i].visible = false;
    }

    const correctIndex = currentTimeOfDay === 'Day' ? 0 : 2;
    if (skybox.children[correctIndex]) {
      skybox.children[correctIndex].visible = true;
      console.log(`[CustomWeather] Default skybox restored (index ${correctIndex} for ${currentTimeOfDay})`);
    }
  } catch (error) {
    console.error('[CustomWeather] Error restoring skybox:', error);
  }

  try {
    if (customMusicAudio) {
      disposeCustomMusicAudio(customMusicAudio);
      customMusicAudio = null;
      console.log('[CustomWeather] Music stopped');
    }
  } catch (error) {
    console.error('[CustomWeather] Error stopping music:', error);
  } finally {
    customMusicRequestId++;
  }

  customWeatherEvent = null;
  currentWeather = 'None';
  customDominantColor = null;
  customPrecipitationOverrides = null;
  customPrecipitationColorLocked = false;
  clearActiveCustomWeather();
  EventBus.instance.send("set-weather-icons", { timeOfDay: undefined, weather: 'None', precipitationTexture: undefined });
  console.log('[CustomWeather] Cleanup complete');
  resumeDefaultWeatherMusic();
}

function isDuplicateActiveCustomEvent(event) {
  const incomingId = event?.id ?? null;
  if (!customWeatherActive) {
    return false;
  }

  if (incomingId && activeCustomWeatherId && incomingId === activeCustomWeatherId) {
    return true;
  }

  return false;
}

function setActiveCustomWeather(event) {
  customWeatherActive = true;
  activeCustomWeatherId = event?.id ?? null;
  activeCustomWeatherName = event?.name ?? null;
}

function clearActiveCustomWeather() {
  customWeatherActive = false;
  activeCustomWeatherId = null;
  activeCustomWeatherName = null;
}

function resumeDefaultWeatherMusic() {
  if (customWeatherActive || currentWeather === 'Custom') {
    return;
  }

  try {
    playMusic();
  } catch (error) {
    console.error('[CustomWeather] Failed to resume default music', error);
  }
}

function disposeCustomMusicAudio(audio) {
  if (!audio) return;

  if (audio === customMusicAudio) {
    cleanupCustomMusicMuteListener();
  }

  try {
    if (audio.isPlaying) {
      audio.stop();
    }
  } catch (err) {
    console.error('[CustomWeather] Error stopping music instance:', err);
  }

  if (audio.parent) {
    audio.parent.remove(audio);
  }
}

function registerCustomMusicMuteSync() {
  cleanupCustomMusicMuteListener();
  if (typeof globalThis.registerAudioMuteListener !== 'function') {
    return;
  }

  customMusicMuteUnsubscribe = globalThis.registerAudioMuteListener((mute) => {
    applyCustomMusicMuteState(!!mute);
  });
}

function cleanupCustomMusicMuteListener() {
  if (typeof customMusicMuteUnsubscribe === 'function') {
    customMusicMuteUnsubscribe();
    customMusicMuteUnsubscribe = null;
  }
}

function applyCustomMusicMuteState(mute, { immediate = false } = {}) {
  if (!customMusicAudio) {
    return;
  }

  const gain = customMusicAudio.getOutput().gain;
  const ctx = customMusicAudio.context;
  const duration = immediate ? 0 : 0.5;
  const target = mute ? 0 : customMusicTargetVolume;

  gain.cancelScheduledValues(ctx.currentTime);
  if (duration <= 0) {
    gain.setValueAtTime(target, ctx.currentTime);
    return;
  }

  gain.setValueAtTime(gain.value, ctx.currentTime);
  gain.linearRampToValueAtTime(target, ctx.currentTime + duration);
}

//#endregion
