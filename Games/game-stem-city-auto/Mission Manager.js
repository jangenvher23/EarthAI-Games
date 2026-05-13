const script = this;
let gameManager = undefined;
let root;

const EVENTS = {
  TOGGLEMISSION: "mission:base:toggle",
  TOGGLEMISSIONCOMPLETE: "mission:complete:toggle",
  MISSIONPROGRESS: "mission:progress",
};

const registeredEvents = [];

let camLockPrev = null;
let camLockSaved = false;

const missionUi = {
  root: undefined,
  main: undefined,
  title: undefined,
  buttonContainer: undefined,
  decline: undefined,
  accept: undefined,
};

const missionListUi = {
  main: undefined,
  missions: new Map(),
};

const missionCompleteUi = {
  main: undefined,
  title: undefined,
  subtitle: undefined,
  reward: undefined,
};

const MODETYPE = {
  WORLD: "WRL",
  EXTRACTION: "EXT",
};

const MISSIONTYPE = {
  FETCH: "FET",
  KILL: "KIL",
  DELIVER: "DEL",
  ASSASSINATE: "ASN",
  STEAL: "STL",
};

let title = 'Title';
let timer = 99;
let modeType = 'Extraction';
let missionType = 'Fetch';
let description = 'Fetch 5 items from extraction zone';
let reward = '$1000';

let activeMissions = new Map();
let currentMissionData = {};

script.init = function (game) {
  gameManager = game;

  initUi(game);

  script.erth.store.set("mission:modeType", MODETYPE);
  script.erth.store.set("mission:missionType", MISSIONTYPE);
};

const uiProperties = {
  // Color
  white: '#e8e0d8',
  gray: '#5c524e',
  green: '#358747',
  lightGreen: '#50b472',
  lightGray: '#797168',
  darkGray: '#2a2520',
  semiBlack: '#313233',
  black: '#020203',

  //Font
  fontXSmall: 12,
  fontSmall: 16,
  fontMedium: 24,
  fontLarge: 32,
  fontXLarge: 48,
};

function initUi(game) {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
    '*': {
      depthTest: false,
    },
    renderOrder: 1,
    '*': { renderOrder: 1 },
  });
  game.uiCamera.add(root);
  UIKitPointerEvents.registerRoot(root);
}

script.onStart = function () {
  const scale = window.innerWidth / 1920;
  buildMissionUi(scale);
  buildMissionListUi(scale);
  buildMissionCompleteUI(scale);

  if (script.attributes.enableDebug) registerDebugCommands();
  registeredEvents.push(EventBus.instance.subscribe("game.loginSuccess", onLoginSuccess));
};

function onLoginSuccess(event, data) {
  setTimeout(() => {
    setListeners();
    getBackendData();
  }, 1500);
}

script.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

script.dispose = function (deltaTime) {
  detachUI();
  removeListeners();
}

function getBackendData() {
  sendMissionData("api:gameProgress:get", {},
    function (response) {
      if (!response || !response.success) {
        console.error("[Mission Manager] No game progress to retrieve from the backend", response);
        return;
      }

      const _missions = response.data.metadata.missions;
      console.warn("[Mission Manager] Missions retrieved:", _missions);
      activeMissions = objectToMap(_missions);

      const currentTime = Date.now();
      let callClearMetdataKey = false;
      for (const [_key, _missions] of activeMissions.entries()) {
        if (_key === undefined || _key === "undefined") {
          callClearMetdataKey = true;
        };

        if (!Array.isArray(_missions)) {
          callClearMetdataKey = true;
          continue;
        }

        for (let i = _missions.length - 1; i >= 0; i--) {
          const mission = _missions[i];
          if (!mission || mission.startDate == null || mission.timer == null) continue;

          const isTimeUp = !mission.startDate || currentTime - mission.startDate >= mission.timer * 60 * 60 * 1000;
          if (isTimeUp && !mission.isComplete) {
            _missions.splice(i, 1);
            callClearMetdataKey = true;
            continue;
          }

          if ((mission.isComplete && mission.rewardReceived) || mission.rewardReceived === undefined) {
            _missions.splice(i, 1);
            callClearMetdataKey = true;
          }

          currentMissionData = mission;
          addMissionTab();
        }
      }

      if (callClearMetdataKey) {
        clearProgressMetadataKeys(['missions'], function (resp) { console.warn('[Mission Manager] Cleared selected key(s)', resp); });
        updateBackendMissionData();
      }
      // for (const _activeMission of activeMissions.entries()) {
      //   if (_activeMission[0] === "undefined") continue;
      //   for (const _missions of _activeMission[1].entries()) {
      //     if (_missions[0] === "undefined") continue;
      //     for (const _data of _missions[1].entries()) {
      //       if (_data[0] === "undefined") continue;
      //       currentMissionData = _data[1];
      //       addMissionTab();
      //     }
      //   }
      // }
    }
  );
}

//#region UI
function buildMissionUi(scale) {
  missionUi.main = new UIKit.Container({
    positionType: 'absolute',
    positionTop: '50%',
    positionLeft: '50%',
    flexDirection: 'column',
    transformTranslateX: '-50%',
    transformTranslateY: '-50%',
    backgroundColor: uiProperties.black,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: uiProperties.semiBlack,
    padding: 12,
    renderOrder: 4,
    '*': { renderOrder: 5 },
  });

  const header = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
  });

  const iconContainer = new UIKit.Container({
    width: 48,
    height: 48,
    margin: 8,
    backgroundColor: '#1b1b1b',
  });

  missionUi.icon = new UIKit.Svg({
    content: SVG.deliver,
    width: 48,
    height: 48,
  })

  const headerTextContainer = new UIKit.Container({
    flexDirection: "column",
  });

  const headerText = new UIKit.Container({
    flexDirection: "row",
    gapRow: 8,
  });

  const subHeaderText = new UIKit.Container({
    flexDirection: "column",
  });

  missionUi.title = new UIKit.Text({
    text: title,
    fontSize: uiProperties.fontMedium,
    fontWeight: '700',
    color: uiProperties.white,
    paddingX: 12,
    renderOrder: 5,
  });

  missionUi.subtitle = new UIKit.Text({
    text: `[${modeType}: ${missionType}]`,
    fontSize: uiProperties.fontSmall,
    fontWeight: '100',
    color: uiProperties.white,
    paddingX: 12,
    renderOrder: 5,
  });

  missionUi.timer = new UIKit.Text({
    text: formatHours(timer),
    fontSize: uiProperties.fontXSmall,
    fontWeight: '100',
    color: uiProperties.white,
    renderOrder: 5,
  });

  const textContainer = new UIKit.Container({
    flexDirection: 'column',
    gap: 8,
    width: 500,
    minHeight: 200,
    maxHeight: 300,
    justifyContent: 'center',
    alignItems: 'center',
    renderOrder: 5,
  });

  missionUi.description = new UIKit.Text({
    text: description,
    fontSize: uiProperties.fontSmall,
    textAlign: 'center',
    color: uiProperties.white,
    renderOrder: 5,
  });

  const rewardContainer = new UIKit.Container({
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 12,
    renderOrder: 5,
  });

  missionUi.progress = new UIKit.Text({
    text: `${currentMissionData.progress}/${currentMissionData.targetCount}`,
    fontSize: uiProperties.fontSmall,
    textAlign: 'center',
    color: uiProperties.white,
    renderOrder: 5,
  });

  const rewardTitle = new UIKit.Text({
    text: 'Rewards: ',
    fontSize: uiProperties.fontSmall,
    textAlign: 'center',
    color: uiProperties.white,
    renderOrder: 5,
  });

  missionUi.reward = new UIKit.Text({
    text: reward,
    fontSize: uiProperties.fontSmall,
    textAlign: 'center',
    color: uiProperties.white,
    renderOrder: 5,
  });

  missionUi.buttonContainer = new UIKit.Container({
    flexDirection: 'row',
    gap: 32,
    marginX: 18,
    marginY: 12,
    justifyContent: 'center',
    alignItems: 'center',
    renderOrder: 5,
  });

  const buttonProperties = {
    width: 210,
    height: 44,
    borderRadius: 12,
    renderOrder: 6,
  };

  missionUi.decline = createButton({ ...buttonProperties, text: "Decline", bgColor: uiProperties.gray, hoverColor: uiProperties.lightGray }, onCloseMissionClick);
  missionUi.accept = createButton({ ...buttonProperties, text: "Accept", bgColor: uiProperties.green, hoverColor: uiProperties.lightGreen }, onAcceptClick);
  missionUi.close = createButton({ ...buttonProperties, text: "Close", bgColor: uiProperties.gray, hoverColor: uiProperties.lightGray }, onCloseMissionClick);

  missionUi.buttonContainer.add(missionUi.decline);
  missionUi.buttonContainer.add(missionUi.accept);
  missionUi.buttonContainer.add(missionUi.close);

  headerText.add(missionUi.title);
  headerText.add(missionUi.timer);
  subHeaderText.add(missionUi.subtitle);

  header.add(iconContainer);
  header.add(headerTextContainer);

  iconContainer.add(missionUi.icon);
  headerTextContainer.add(headerText);
  headerTextContainer.add(subHeaderText);

  rewardContainer.add(rewardTitle);
  rewardContainer.add(missionUi.reward);

  textContainer.add(missionUi.description);
  textContainer.add(missionUi.progress);
  textContainer.add(rewardContainer);

  missionUi.main.add(header);
  missionUi.main.add(textContainer);
  missionUi.main.add(missionUi.buttonContainer);

  root.add(missionUi.main);
  toggleWindow(missionUi.main, false);
  missionUi.close.setProperties({ positionType: "absolute", visibility: "hidden" });
}

function buildMissionCompleteUI(scale) {
  missionCompleteUi.main = new UIKit.Container({
    positionType: 'absolute',
    positionTop: '50%',
    positionLeft: '50%',
    flexDirection: 'column',
    transformTranslateX: '-50%',
    transformTranslateY: '-50%',
    backgroundColor: uiProperties.black,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: uiProperties.semiBlack,
    padding: 12,
  });

  missionCompleteUi.title = new UIKit.Text({
    text: "Mission Complete",
    fontSize: uiProperties.fontMedium,
    fontWeight: '700',
    color: uiProperties.white,
    renderOrder: 2,
    paddingX: 12,
    paddingTop: 12,
  });

  missionCompleteUi.subtitle = new UIKit.Text({
    text: `${modeType}: ${missionType}`,
    fontSize: 18,
    fontWeight: '400',
    color: uiProperties.white,
    renderOrder: 2,
    paddingX: 12,
  });

  missionCompleteUi.reward = new UIKit.Text({
    text: `Reward: ${reward}`,
    fontSize: uiProperties.fontSmall,
    textAlign: 'center',
    color: uiProperties.white,
    renderOrder: 2,
    minWidth: 500,
    minHeight: 100,
  });

  missionCompleteUi.buttonContainer = new UIKit.Container({
    width: "100%",
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    margin: 12,
  });

  const buttonProperties = {
    width: 210,
    height: 44,
    borderRadius: 12,
    renderOrder: 3,
  };

  missionCompleteUi.accept = createButton({ ...buttonProperties, text: "Accept Reward", bgColor: uiProperties.green, hoverColor: uiProperties.lightGreen }, onAcceptRewardClick);

  missionCompleteUi.buttonContainer.add(missionCompleteUi.accept);

  missionCompleteUi.main.add(missionCompleteUi.title);
  missionCompleteUi.main.add(missionCompleteUi.subtitle);
  missionCompleteUi.main.add(missionCompleteUi.reward);
  missionCompleteUi.main.add(missionCompleteUi.buttonContainer);

  root.add(missionCompleteUi.main);

  toggleWindow(missionCompleteUi.main, false);
}

function buildMissionListUi(scale) {
  missionListUi.main = new UIKit.Container({
    positionType: 'absolute',
    positionTop: '50%',
    positionLeft: '50%',
    flexDirection: 'column',
    transformTranslateX: '-50%',
    transformTranslateY: '-50%',
    backgroundColor: uiProperties.black,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: uiProperties.semiBlack,
    padding: 12,
    pointerEvents: "auto",
  });

  const title = new UIKit.Text({
    text: "Mission List",
    fontSize: uiProperties.fontMedium,
    fontWeight: '700',
    color: uiProperties.white,
    renderOrder: 2,
    paddingX: 12,
    paddingTop: 12,
    paddingBottom: 24,
  });

  // const subtitle = new UIKit.Text({
  //   text: "Select a contract to earn rewards",
  //   fontSize: uiProperties.fontSmall,
  //   fontWeight: '100',
  //   color: uiProperties.white,
  //   renderOrder: 2,
  //   paddingX: 12,
  //   paddingTop: 12,
  //   paddingBottom: 24,
  // });

  missionListUi.listContainer = new UIKit.Container({
    flexDirection: "column",
    gap: 8,
    renderOrder: 2,
    overflow: "scroll",
    width: 672 * scale,
    height: 540 * scale,
    flexShrink: 0,
    justifyContent: "flex-start",
    alignItems: "center",
    pointerEvents: "auto",
  });

  missionListUi.status = new UIKit.Text({
    text: "You have no active missions.",
    textAlign: "center",
    fontSize: uiProperties.fontSmall,
    color: uiProperties.lightGray,
    positionType: "absolute",
    positionTop: "50%",
    positionLeft: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    width: "100%",
    renderOrder: 3,
  });

  missionListUi.buttonContainer = new UIKit.Container({
    width: "100%",
    justifyContent: 'center',
    alignItems: 'center',
    margin: 12,
  });

  const buttonProperties = {
    width: 210,
    height: 44,
    borderRadius: 12,
    renderOrder: 3,
  };

  missionListUi.close = createButton({ ...buttonProperties, text: "Close", bgColor: uiProperties.gray, hoverColor: uiProperties.lightGray }, onCloseMissionListClick);

  missionListUi.buttonContainer.add(missionListUi.close);

  missionListUi.main.add(title);
  missionListUi.main.add(missionListUi.status);
  missionListUi.main.add(missionListUi.listContainer);
  missionListUi.main.add(missionListUi.buttonContainer);

  root.add(missionListUi.main);
  toggleWindow(missionListUi.main, false);
}

function addMissionTab() {
  const missionTab = {};
  const scale = window.innerWidth / 1920;
  const mD = currentMissionData;

  missionTab.main = new UIKit.Container({
    width: "98%",
    height: 80 * scale,
    backgroundColor: uiProperties.darkGray,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: uiProperties.lightGray,
    flexDirection: "row",
    alignItems: 'center',
    onPointerEnter: () => {
      missionTab.main.setProperties({ backgroundColor: uiProperties.gray });
    },
    onPointerLeave: () => {
      missionTab.main.setProperties({ backgroundColor: uiProperties.darkGray });
    },
    onPointerDown: () => {
      missionTab.main.setProperties({ opacity: 0.4 });
    },
    onPointerUp: () => {
      missionTab.main.setProperties({ opacity: 1 });
    },
    onClick: () => {
      const mTMain = missionTab.main;
      const mData = getMission(mTMain.missionKey, mTMain.owner, mTMain.index);

      if (!mData) {
        console.error("[Mission Manager] No mission data found.");
        return;
      }

      currentMissionData = mData;

      if (mData.isComplete) {
        updateUiDetails('mission-complete', mData);
        toggleWindow(missionCompleteUi.main, true);
      } else {
        updateUiDetails('mission', mData);
        toggleMissionButton(false);
        toggleWindow(missionUi.main, true);
      }
    },
  });

  const iconContainer = new UIKit.Container({
    width: 64 * scale,
    height: 64 * scale,
    backgroundColor: '#1b1b1b',
    marginLeft: 8,
  });

  missionTab.icon = new UIKit.Svg({
    content: getIcon(mD),
    width: 64 * scale,
    height: 64 * scale,
  });

  const mainInfoContainer = new UIKit.Container({
    flexDirection: 'column',
    height: '100%',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    paddingTop: 8,
    paddingLeft: 24,
  });

  const header = new UIKit.Container({
    flexDirection: 'row',
    gapRow: 2,
  });

  const subHeader = new UIKit.Container({
    flexDirection: 'row',
  });

  missionTab.title = new UIKit.Text({
    text: mD.title ?? '[mission_title]',
    color: uiProperties.white,
    fontWeight: '700',
    fontSize: 18,
  });

  missionTab.timer = new UIKit.Text({
    text: formatHours(mD.timer) ?? '99hr 59m 59s',
    color: uiProperties.white,
    fontWeight: '100',
    fontSize: uiProperties.fontXSmall,
    paddingLeft: 16,
  });

  missionTab.subtitle = new UIKit.Text({
    text: `[${modeType}: ${missionType}]`,
    color: uiProperties.white,
    fontWeight: '400',
    fontSize: 14,
  });

  missionTab.description = new UIKit.Text({
    text: getDescription(mD),
    color: uiProperties.white,
    fontWeight: '100',
    fontSize: uiProperties.fontSmall,
    paddingTop: 8,
    paddingLeft: 32,
  });

  const isComplete = currentMissionData.isComplete || currentMissionData.progress >= currentMissionData.targetCount;
  missionTab.progress = new UIKit.Text({
    text: `${mD.progress}/${mD.targetCount}`,
    fontSize: uiProperties.fontLarge,
    color: uiProperties.white,
    positionType: "absolute",
    positionRight: 18,
    positionTop: "50%",
    transformTranslateY: isComplete ? "-1000%" : "-50%",
    borderRadius: 12,
  });

  missionTab.complete = new UIKit.Container({
    backgroundColor: uiProperties.green,
    positionType: "absolute",
    positionRight: 18,
    positionTop: "50%",
    transformTranslateY: isComplete ? "-50%" : "-1000%",
    visibility: isComplete ? "visible" : "hidden",
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    padding: 10,
  })

  const completeText = new UIKit.Text({
    text: "Complete",
    fontSize: uiProperties.fontLarge,
    color: uiProperties.white,
  })

  header.add(missionTab.title);
  header.add(missionTab.timer);
  subHeader.add(missionTab.subtitle);

  mainInfoContainer.add(header);
  mainInfoContainer.add(subHeader);
  mainInfoContainer.add(missionTab.description);

  iconContainer.add(missionTab.icon);

  missionTab.complete.add(completeText);

  missionTab.main.add(iconContainer);
  missionTab.main.add(mainInfoContainer);
  missionTab.main.add(missionTab.progress);
  missionTab.main.add(missionTab.complete);
  // Add to mission list UI
  missionListUi.listContainer.add(missionTab.main);
  missionListUi.status.setProperties({ opacity: 0 });

  // Add mission key variable to mission tab
  missionTab.main.missionKey = getMissionKey(mD);
  missionTab.main.owner = mD.owner;
  missionTab.main.index = mD.index;

  missionListUi.missions.set(`${missionTab.main.missionKey}:${mD.owner}:${mD.index}`, missionTab);
}

function createButton(options, onClick = () => { }) {
  const button = new UIKit.Container({
    width: options.width,
    height: options.height,
    borderRadius: options.borderRadius,
    backgroundColor: options.bgColor,
    pointerEvents: 'all',
    cursor: 'pointer',
    renderOrder: options.renderOrder ?? 2,
    onPointerEnter: () => {
      button.setProperties({ backgroundColor: options.hoverColor });
    },
    onPointerLeave: () => {
      button.setProperties({ backgroundColor: options.bgColor });
    },
    onPointerDown: () => {
      button.setProperties({ opacity: 0.4 });
    },
    onPointerUp: () => {
      button.setProperties({ opacity: 1 });
    },
    onClick: onClick
  });

  const btnText = new UIKit.Text({
    text: options.text,
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 24,
    width: '100%',
    height: '100%',
    color: uiProperties.white,
    renderOrder: options.renderOrder + 1 ?? 3,
  });

  button.add(btnText);
  return button;
}

function onCloseMissionClick() {
  toggleWindow(missionUi.main, false);
}

// function onDeclineClick() {
//   toggleWindow(missionUi.main, false);
// }

function onAcceptClick() {
  registerMissionAsActive();
  addMissionTab();
  toggleWindow(missionUi.main, false);
}

function onAcceptRewardClick() {
  const mD = currentMissionData;

  const key = getMissionKey(mD);
  const missions = activeMissions.get(key);

  if (!missions || missions.length === 0) {
    console.error("[Mission Manager] Cannot Accept Reward. Mission was not found");
    toggleWindow(missionCompleteUi.main, false);
    return;
  }

  let listIndex = -1;
  let mission = undefined;
  for (let i = 0; i < missions.length; i++) {
    const currMission = missions[i];
    if (currMission.owner !== mD.owner || currMission.index !== mD.index) continue;
    mission = currMission;
    listIndex = i;
    break;
  }

  missions.splice(listIndex, 1);
  removeMissionTab(key, mD.owner, mD.index);
  updateBackendMissionData();

  toggleWindow(missionCompleteUi.main, false);
}

function onCloseMissionListClick() {
  toggleWindow(missionListUi.main, false);
}

function getMission(key, owner, index) {
  if (!activeMissions.has(key)) {
    console.error("[Mission Manager] Mission Key not found:", key);
    return undefined;
  }

  const missions = activeMissions.get(key);

  let mission = undefined;
  for (const currMission of missions) {
    if (currMission.owner !== owner || currMission.index !== index) continue;
    mission = currMission;
    break;
  }

  // if (!ownerMissions.has(owner)) {
  //   console.error("[Mission Manager] OWner not found:", owner);
  //   return undefined;
  // }

  // const _mission = ownerMissions.get(owner);
  return mission;
}

// Looks up the camera script object --->>> turn "click to capture mouse" off while the mission popup is open and restore it after.
function getCameraControlScript() {
  if (!script || !script.erth || !script.erth.store || !script.erth.store.get) return null;
  return script.erth.store.get("CameraControl") || null;
}

// Saves the camera's lock-on-click setting the first time we open a modal, forces it off while open, and restores the saved value when the last modal closes.
function setCameraPointerLockOnStartEnabled(enabled) {
  const cam = getCameraControlScript();
  if (!cam) return;
  if (!cam.attributes || typeof cam.attributes !== "object") cam.attributes = {};
  if (enabled) {
    if (!camLockSaved) return;
    if (camLockPrev == null) delete cam.attributes.lockPointerOnStart;
    else cam.attributes.lockPointerOnStart = camLockPrev;
    camLockPrev = null;
    camLockSaved = false;
    return;
  }
  if (!camLockSaved) {
    camLockPrev = cam.attributes.lockPointerOnStart;
    camLockSaved = true;
  }
  cam.attributes.lockPointerOnStart = false;
}

// First mission window opening: release mouse lock, nudge the camera script, and let the fullscreen UI receive clicks.
function missionModalOpenEffects() {
  setCameraPointerLockOnStartEnabled(false);
  if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
    try {
      EventBus.instance.send("camera:pointer_unlock");
    } catch (_e) { }
  }
  if (typeof document !== "undefined" && document.pointerLockElement === document.body) {
    try {
      document.exitPointerLock();
    } catch (_e) { }
  }
  if (root) {
    try {
      root.setProperties({ pointerEvents: "auto" });
    } catch (_e) { }
  }
}

// Last mission window closed: put lock-on-click and the UI root back so the game (and E interact) behaves normally again.
function missionModalCloseEffects() {
  setCameraPointerLockOnStartEnabled(true);
  if (root) {
    try {
      root.setProperties({ pointerEvents: "none" });
    } catch (_e) { }
  }
}

// Returns true if any mission popup is currently considered open (used so we only run open/close side effects once for stacked windows).
function anyMissionWindowOpen() {
  return !!(missionUi.main && missionUi.main.isEnabled) || !!(missionCompleteUi.main && missionCompleteUi.main.isEnabled) || !!(missionListUi.main && missionListUi.main.isEnabled);
}

// Opens or closes a mission panel: when closed, removes it from the scene tree (like the inventory shop) so leftover UIKit doesn’t break picking or bounding-box code.
function toggleWindow(mainUi, toggle = undefined) {
  if (toggle === undefined) toggle = !mainUi.isEnabled;

  if (!mainUi.isEnabled && toggle) {
    const hadAny = anyMissionWindowOpen();
    if (!mainUi.parent || mainUi.parent !== root) {
      try {
        root.add(mainUi);
      } catch (_e) { }
    }
    mainUi.setProperties({
      opacity: 1,
      transformTranslateY: "-50%",
      visibility: "visible",
      pointerEvents: "auto",
    });
    mainUi.isEnabled = true;
    if (!hadAny) missionModalOpenEffects();
  } else {
    const wasShowing = !!mainUi.isEnabled;
    mainUi.setProperties({
      opacity: 0,
      transformTranslateY: "-1000%",
      visibility: "hidden",
      pointerEvents: "none",
    });
    mainUi.isEnabled = false;
    if (wasShowing && !anyMissionWindowOpen()) missionModalCloseEffects();
    try {
      if (mainUi.parent && mainUi.parent.remove) mainUi.parent.remove(mainUi);
    } catch (_e) { }
  }
}

function toggleMissionButton(isNewMission) {
  if (isNewMission) {
    missionUi.accept.setProperties({ positionType: "relative", visibility: "visible" });
    missionUi.decline.setProperties({ positionType: "relative", visibility: "visible" });
    missionUi.close.setProperties({ positionType: "absolute", visibility: "hidden" });
  } else {
    missionUi.accept.setProperties({ positionType: "absolute", visibility: "hidden" });
    missionUi.decline.setProperties({ positionType: "absolute", visibility: "hidden" });
    missionUi.close.setProperties({ positionType: "relative", visibility: "visible" });
  }
}

function onToggleMission(event, data) {
  let mainUi = undefined;
  let ui = 'mission';
  switch (event) {
    case EVENTS.TOGGLEMISSION:
      mainUi = missionUi.main;
      ui = 'mission';
      break;
    case EVENTS.TOGGLEMISSIONCOMPLETE:
      mainUi = missionCompleteUi.main;
      ui = 'mission-complete';
      break;
    default:
      return;
  }

  console.warn("[Mission Manager] Toggle Mission UI");

  let progressData = undefined;
  const missionKey = getMissionKey(data.missionData);
  if (activeMissions.has(missionKey)) {
    const missionData = getMission(missionKey, data.missionData.owner, data.missionData.index);
    progressData = missionData ?? data.missionData;
    const toggle = missionData ? false : true;
    toggleMissionButton(toggle);
  } else {
    progressData = data.missionData; // We'll use missionData's default progress data 
    toggleMissionButton(true);
  }

  currentMissionData = data.missionData;
  updateUiDetails(ui, progressData);
  toggleWindow(mainUi, data.toggle);
}

function updateUiDetails(ui, progressData) {
  switch (ui) {
    case 'mission':
      updateMissionUiDetails(progressData);
      return;
    case 'missionList':
      updateMissionListUiDetails(progressData);
      return;
    case 'mission-complete':
      updateMissionCompleteUiDetails(progressData);
      return;
    default:
      console.error("[Mission Manager] Cannot Update UI Details. UI not found:", ui);
      return;
  }
}

function updateMissionUiDetails(progressData) {
  const mD = currentMissionData;
  missionUi.title.setProperties({ text: mD.title ?? '[mission_title]' });
  missionUi.subtitle.setProperties({ text: `[${getMissionSubtitle(mD)}]` });
  missionUi.description.setProperties({ text: getDescription(mD) ?? '[mission_description]' });
  missionUi.progress.setProperties({ text: `Progress: ${progressData.progress}/${progressData.targetCount}` });
  missionUi.reward.setProperties({ text: mD.reward ?? '[mission_reward]' });
  missionUi.timer.setProperties({ text: formatHours(mD.timer) ?? '99hr 59m 59s' });
  missionUi.icon.setProperties({ content: getIcon(mD) });
}

function updateMissionListUiDetails(progressData) {
  const mD = currentMissionData;
  const tab = getMissionTab(getMissionKey(mD), mD.owner, mD.index);

  if (!tab) return;

  if (!progressData.isComplete) {
    tab.progress.setProperties({ text: `${mD.progress}/${mD.targetCount}` });
  } else {
    tab.complete.setProperties({ transformTranslateY: "-50%", visibility: "visible" });
    tab.progress.setProperties({ transformTranslateY: "-10000%", visibility: "hidden" });
  }
}

function getMissionTab(key, owner, index) {
  const tab = missionListUi.missions.get(`${key}:${owner}:${index}`);
  return tab;
}

function removeMissionTab(key, owner, index) {
  const tab = missionListUi.missions.get(`${key}:${owner}:${index}`);
  
  //tab.main.setProperties({ transformTranslateY: "-1000%" }); // In case .remove doesn't work

  missionListUi.listContainer.remove(tab.main);
  missionListUi.missions.delete(`${key}:${owner}:${index}`);

  if (missionListUi.missions.size <= 0) {
    missionListUi.status.setProperties({ opacity: 1 });
  }
}

function updateMissionCompleteUiDetails(progressData) {
  const mD = currentMissionData;
  missionCompleteUi.subtitle.setProperties({ text: getMissionSubtitle(mD) });
  missionCompleteUi.reward.setProperties({ text: `Reward: ${mD.reward}` ?? 'Reward: [mission_reward]' });
}

function getMissionSubtitle(mD) {
  switch (mD.modeType) {
    case MODETYPE.WORLD:
      modeType = "World";
      break;
    case MODETYPE.EXTRACTION:
      modeType = "Extraction";
      break;
    default:
      return;
  }

  switch (mD.missionType) {
    case MISSIONTYPE.FETCH:
      missionType = "Fetch";
      break;
    case MISSIONTYPE.KILL:
      missionType = "Kill";
      break;
    case MISSIONTYPE.DELIVER:
      missionType = "Deliver";
      break;
    case MISSIONTYPE.ASSASSINATE:
      missionType = "Assassinate";
      break;
    case MISSIONTYPE.STEAL:
      missionType = "Steal";
      break;
    default:
      return;
  }

  return `${modeType}: ${missionType}`;
}

function getIcon(mD) {
  switch (mD.missionType) {
    case MISSIONTYPE.KILL:
      return SVG.kill;
    case MISSIONTYPE.DELIVER:
      return SVG.deliver;
    case MISSIONTYPE.ASSASSINATE:
      return SVG.assassinate
    case MISSIONTYPE.STEAL:
      return SVG.steal
    default:
    case MISSIONTYPE.FETCH:
      return SVG.fetch;
  }
}

// Allows the description to automatically adjust targetCount depending on the target count provided
function getDescription(data) {
  const templateDescription = data.description;
  const adjustedDescriptionTargetCount = templateDescription.replace("[target_count]", data.targetCount);

  return adjustedDescriptionTargetCount;
}

function detachUI() {
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    root.dispose();
    missionUi.main = null;
    missionCompleteUi.main = null;
    missionListUi.main = null;
  }

  UIKitPointerEvents.deinitialize();
}

function registerDebugCommands() {
  Object.defineProperty(window, 'showMissionWindow', {
    get() {
      toggleWindow(missionUi.main, true);
      const warning = "[Misison Manager] Opening Mission Window";
      console.warn(warning);
      return warning;
    }
  });

  Object.defineProperty(window, 'closeMissionWindow', {
    get() {
      toggleWindow(missionUi.main, false);
      const warning = "[Misison Manager] Close Mission Window";
      console.warn(warning);
      return warning;
    }
  });

  Object.defineProperty(window, 'showMissionCompleteWindow', {
    get() {
      toggleWindow(missionCompleteUi.main, true);
      const warning = "[Misison Manager] Opening Mission Complete Window";
      console.warn(warning);
      return warning;
    }
  });

  Object.defineProperty(window, 'closeMissionCompleteWindow', {
    get() {
      toggleWindow(missionCompleteUi.main, false);
      const warning = "[Misison Manager] Close Mission Complete Window";
      console.warn(warning);
      return warning;
    }
  });
}
//#endregion

function setListeners() {
  registeredEvents.push(EventBus.instance.subscribe(EVENTS.TOGGLEMISSION, onToggleMission));
  registeredEvents.push(EventBus.instance.subscribe(EVENTS.TOGGLEMISSIONCOMPLETE, onToggleMission));

  registeredEvents.push(EventBus.instance.subscribe(EVENTS.MISSIONPROGRESS, onMissionProgress));
  document.addEventListener("keyup", onKeyUp);
}

function removeListeners() {
  for (const event of registeredEvents) {
    EventBus.instance.unsubscribe(event);
  }
}

function onKeyUp(event) {
  if (event.code === "KeyB") {
    toggleWindow(missionListUi.main);
  }
}

//#region Mission Logic
function registerMissionAsActive() {
  try {
    const mD = currentMissionData;
    const missionKey = getMissionKey(mD);

    if (!missionKey) {
      console.error("[Mission Manager] Failed to register mission. Reason: missionKey is undefined");
      return;
    }

    const missionData = {
      ...mD,
      progress: mD.progress ?? 0,
      startDate: Date.now(),
      targetCount: mD.targetCount,
      isComplete: false,
      rewardReceived: false,
    };

    if (!activeMissions.has(missionKey)) {
      activeMissions.set(missionKey, []);
    }

    const ownerMissions = activeMissions.get(missionKey);
    ownerMissions.push(missionData);

    // if (!ownerMissions.has(mD.owner)) {
    //   ownerMissions.set(mD.owner, new Map());
    // }

    // const _mission = ownerMissions.get(mD.owner);
    // _mission.set(mD.index.toString(), missionData);

    updateBackendMissionData();
  } catch (e) {
    console.error("[Mission Manager] Failed to register mission. Reason:", e);
  }
}

function updateBackendMissionData() {
  const missionsToUpdate = {
    metadata: { missions: mapToObject(activeMissions) },
  };

  sendMissionData("api:gameProgress:update", missionsToUpdate,
    function (response) {
      if (!response.success) {
        console.error("[Mission Manager] Mission Backend to Update failed.", response);
        return;
      } else {
        console.warn("[Mission Manager] Mission Backend update successful.", missionsToUpdate, "was added to", response);
        return;
      }
    }
  )
}

function onMissionProgress(event, data) {
  addMissionProgress(data);
}

function addMissionProgress(progressData) {
  console.warn("[Mission Manager] Mission Progress:", progressData);

  const pD = progressData;
  const missionKey = getMissionKey(pD);

  const missions = activeMissions.get(missionKey);

  if (!missions) {
    console.error("[Mission Manager] No Mission Found. Mission Key:", missionKey);
    return;
  }

  let updateBackend = false;
  for (let i = 0; i < missions.length; i++) {
    const missionData = missions[i];
    if (!pD.tags || (!pD.tags.includes(missionData.target) && !pD.tags.includes(missionData.destination))) continue;

    if (missionData.progress >= missionData.targetCount) {
      missionData.isComplete = true;
      console.warn("[Mission Manager] Mission is already complete. Mission Key:", missionKey);
      continue;
    }

    missionData.progress += pD.newProgress;

    if (missionData.progress >= missionData.targetCount) {
      missionData.isComplete = true;
    }

    updateUiDetails('missionList', missionData);

    updateBackend = true;
  }

  if (updateBackend) updateBackendMissionData();
}

function getMissionKey(mD) {
  if (!mD.modeType || !mD.missionType) {
    return undefined;
  }

  return `${mD.modeType}:${mD.missionType}`;
}
//#endregion

function formatHours(hours) {
  let totalSeconds = Math.round(hours * 3600);

  const h = Math.floor(totalSeconds / 3600);
  totalSeconds %= 3600;

  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;

  return `${String(h).padStart(2, '0')}hr ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function getSendWs() {
  if (gameManager?.player?.userData?.sendWsMessage) return gameManager.player.userData.sendWsMessage;
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}

function sendMissionData(action, payload, cb) {
  const send = getSendWs();
  if (!send) {
    if (cb) cb({ success: false });
    return;
  }
  send(action, payload || {}, cb || function () { });
}


function mapToObject(map) {
  const obj = {};

  for (const [key, value] of map.entries()) {
    obj[key] = value instanceof Map
      ? mapToObject(value)
      : value;
  }

  return obj;
}

function objectToMap(obj, recursionCount = 0) {
  const map = new Map();

  for (const key in obj) {
    const value = obj[key];
    map.set(
      key,
      value && typeof value === "object" && !Array.isArray(value) && recursionCount < 2
        ? objectToMap(value, recursionCount + 1)
        : value
    );
  }

  return map;
}

function clearAllProgressMetadataViaReset(onDone) {
  sendMissionData('api:gameProgress:reset', { keepMetadata: false }, function (resp) {
    if (onDone) onDone(resp);
  });
}

//clear by keys
function clearProgressMetadataKeys(keys, onDone) {
  if (!Array.isArray(keys) || keys.length === 0) {
    if (onDone) onDone({ success: false, message: 'No metadata keys provided' });
    return;
  }

  var metadataPatch = {};
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (typeof key === 'string' && key.length > 0) {
      metadataPatch[key] = null;
    }
  }

  sendMissionData('api:gameProgress:update', { metadata: metadataPatch }, function (resp) {
    if (onDone) onDone(resp);
  });
}

const SVG = {
  fetch: `
  <svg viewBox="0 0 130 130">
  <g>
    <path d="m83.041 14.484c0.52416-0.4669-2.7781 2.0826-6.6146 4.4478-3.8365 2.3652-6.2213 0.46405-6.2213 0.46405s-2.9734 3.9574-10.678 6.0482c-7.7046 2.0908-14.414-1.3214-14.414-1.3214s-0.4108-0.0038 5.0281 7.2073c5.4389 7.2111 5.4555 11.317 5.4555 11.317 4.1364-3.0072 18.077-1.2805 18.077-1.2805s0.04563-4.457 2.0707-13.175c2.025-8.7179 7.2962-13.707 7.2962-13.707zm-61.611 12.333s6.9062 18.545 6.1681 21.881c-0.59087 2.6702-4.9484 6.7602-6.6657 8.2884-4.9023 3.965-7.754 9.9501-7.7551 16.277 1.19e-4 10.432 7.6039 19.077 17.542 20.64-1.103-3.1522-1.6668-6.4442-1.6712-9.757 0.0084-9.3985 4.5097-18.314 12.298-24.358l4.331-3.7719c-0.57296-0.39367-1.1681-0.76101-1.7854-1.0992-0.50969-0.58197-1.6701-2.0205-3.5197-4.963-2.9224-4.9188 4.2786-13.6 6.7159-16.54-5.2232 0.89191-13.198 0.96505-17.128-3.6391-0.0061-0.0072-0.02687-0.0088-0.02687-0.0088-3.1663 0.69712-8.5034-2.9492-8.5034-2.9492zm65.738 13.745c0.84344 1.4609 5.3845 8.1656 5.7159 12.652 0.25397 3.4383-2.7789 5.8741-4.2158 6.8296 2.8871 3.5211 5.0822 7.5286 6.7089 12.398 1.3304 3.9824 2.1032 7.6252 2.1949 11.687 0.13157 5.8278-1.7529 11.544-5.0617 16.507 1.071 0.1722 2.1682 0.26407 3.2871 0.26407 11.474 0 20.775-9.4049 20.775-21.006-1.2e-4 -6.4857-2.9631-12.608-8.0279-16.587-1.1462-1.4112-3.4031-4.3468-3.8297-6.0797-0.57655-2.3417-0.36057-2.2071 3.161-15.35-11.521 4.1193-20.708-1.3141-20.708-1.3141zm-15.638 11.717c-1.8952-0.0185-4.0125 0.10628-5.9361 0.55345-5.1296 1.1925-15.272 2.743-15.272 2.743l-7.0833 6.1686c-7.1241 5.5283-11.241 13.682-11.249 22.279-1.4e-4 16.085 14.111 29.124 31.518 29.124 17.407-1e-5 31.518-13.039 31.518-29.124-0.06117-4.044-1.1825-7.4572-2.0014-10.752-2.9332-11.599-15.793-20.532-15.793-20.532s-2.5418-0.42912-5.7004-0.45992z" fill="#381c97"/>
    <path d="m48.848 54.483 1.0936-0.83917s8.4456-0.82003 13.277-2.1215c2.9275-0.78869 8.0235-1.7357 14.195-0.17666 0.24736-6.9474-3.0267-8.5053-3.0267-8.5053s-10.28-0.45931-13.257-0.28357c-2.7868 0.16452-6.1224 1.7343-6.7658 2.9421-0.91778 1.7229-5.2985 7.784-5.2985 7.784z" fill="#d3c6ff" stroke="#d3c6ff" stroke-width=".26458px"/>
  </g>
  </svg>
  `,
  deliver: `
  <svg viewBox="0 0 130 130">
    <g>
      <path d="m33.175 29.912-4e-3 -1.214 16.341-9.1382 49 28.461 0.20992 14.33-15.442 15.418-0.15029-20.942-48.433-27.875z" fill="#fffad6" stroke="#fffad6" stroke-width=".26458px"/>
      <path transform="scale(.26458)" d="m247.83 46.127-50.105 28.551 180.4 103.35 0.10547 59.279-69.199 69.551-0.48047-88.764-179.78-104.16-54.434 31.23 176.91 102.85-0.21094 199.21 163.5-93.717 10.453-204.28-177.16-103.1zm-177.23 105.35 10.881 200.39 163.63 95.277-0.50391-195.31-174.01-100.36z" fill="#ffe000" stroke="#ffe000" stroke-width="1px"/>
    </g>
  </svg>
  `,
  steal: `
  <svg viewBox="0 0 130 130">
    <g>
      <path transform="scale(.26458)" d="m242.41 54.23s-38.985-0.11999-58.316 0.46289c-14.052 0.42369-35.624 3.3584-39.789 13.98-4.1646 10.622-6.3535 64.803-6.3535 64.803s-17.169 0.44681-20.266 6.8594c-3.0964 6.4126 0.27734 26.867 0.27734 26.867s-1.1412 8.436 17.236 10c18.378 1.564 107.2 15.566 107.2 15.566s89.06-14.002 107.44-15.566 17.236-10 17.236-10 3.3737-20.455 0.27734-26.867-20.266-6.8594-20.266-6.8594-2.1889-54.181-6.3535-64.803c-4.1646-10.622-25.737-13.58-39.789-13.98-19.498-0.55509-58.531-0.46289-58.531-0.46289zm-121.33 133.92c21.369 72.5 70.889 85.303 70.889 85.303l50.443-23 50.654 23s49.52-12.803 70.889-85.303l-94.283 13.086s-9.4114 13.386-27.266 16.434c-17.854-3.0472-27.043-16.434-27.043-16.434zm-4.3418 36.184c-21.498 123.44 125.67 226.59 125.67 226.59s147.39-103.15 125.89-226.59c0 0-21.986 70.377-98.148 79.795l-27.748 73.102-27.514-73.102c-76.163-9.4179-98.148-79.795-98.148-79.795z" fill="#2da676"/>
      <path transform="scale(.26458)" d="m170.05 212.51s9.6866 49.675 53.82 19.932c-29.173-1.2121-53.82-19.932-53.82-19.932zm144.93 0s-24.647 18.72-53.82 19.932c44.134 29.743 53.82-19.932 53.82-19.932z" fill="#c6ffe8" stroke="#c6ffe8" stroke-width="1px"/>
    </g>
  </svg>
  `,
  kill: `
  <svg viewBox="0 0 130 130">
    <g>
      <path d="m64.733 6.843c-2.1587 0-3.8964 1.7382-3.8964 3.8969v8.7266a45.403 45.403 0 0 0-41.501 41.214h-8.5426c-2.1587 0-3.8964 1.7377-3.8964 3.8964 0 2.1587 1.7377 3.8969 3.8964 3.8969h8.538a45.403 45.403 0 0 0 41.505 41.281v8.7178c0 2.1587 1.7377 3.8969 3.8964 3.8969s3.8964-1.7382 3.8964-3.8969v-8.6568a45.403 45.403 0 0 0 41.055-41.342h8.7721c2.1587-2e-6 3.8964-1.7382 3.8964-3.8969 0-2.1587-1.7377-3.8964-3.8964-3.8964h-8.878a45.403 45.403 0 0 0-40.949-41.174v-8.7659c0-2.1587-1.7377-3.8969-3.8964-3.8969zm3.8964 23.429a34.735 34.735 0 0 1 30.203 30.408h-12.651a21.994 21.994 0 0 0-17.552-17.554zm-7.7928 5.16e-4v12.796a21.994 21.994 0 0 0-17.861 17.612h-13.053a34.735 34.735 0 0 1 30.914-30.408zm0 18.113v2.7781c0 2.1587 1.7377 3.8969 3.8964 3.8969s3.8964-1.7382 3.8964-3.8969v-2.6918a16.827 16.827 0 0 1 12.208 12.209h-2.804c-2.1587 0-3.8964 1.7377-3.8964 3.8964 0 2.1587 1.7377 3.8969 3.8964 3.8969h2.9042a16.827 16.827 0 0 1-12.308 12.63v-3.0546c0-2.1587-1.7377-3.8969-3.8964-3.8969s-3.8964 1.7382-3.8964 3.8969v3.1409a16.827 16.827 0 0 1-12.717-12.716h3.0975c2.1587-2e-6 3.8964-1.7382 3.8964-3.8969 0-2.1587-1.7377-3.8964-3.8964-3.8964h-3.004a16.827 16.827 0 0 1 12.624-12.295zm-30.939 20.088h13.02a21.994 21.994 0 0 0 17.918 17.916v12.802a34.735 34.735 0 0 1-30.939-30.718zm56.352 0h12.618a34.735 34.735 0 0 1-30.238 30.718v-12.846a21.994 21.994 0 0 0 17.621-17.872z" fill="#7820a6" stroke="#7820a6" stroke-width=".37493"/>
      <circle cx="64.518" cy="64.909" r="3.5527" fill="#f3d9ff" stroke="#f3d9ff"/>
    </g>
  </svg>
  `,
  assassinate: `
  <svg viewBox="0 0 130 130">
    <g transform="translate(-39.962 -78.589)" stroke-width=".26458px">
      <path d="m62.45 112.14-0.72925-4.7037s-0.38282-0.71989 1.7331-2.5889c2.116-1.869 4.2308-4.3738 6.3022-7.3871 2.0715-3.0134 16.417-16.18 33.421-12.439 17.004 3.7412 23.679 14.623 23.679 14.623s11.101 20.665-5.1482 35.615-12.173 19.097-12.173 19.097-0.67461 1.9511 9.2398-0.44089c9.9144-2.392-27.275 12.597-27.275 12.597s-17.14-8.3613-20.872-9.2869c-3.7318-0.92567-14.503-3.1948-14.503-3.1948s-5.0917-2.7882-2.6424-7.7945 2.9117-5.3011 1.2588-6.954c-0.25667-1.2712 0.92754-2.7145 0.92754-2.7145l-0.85088-1.694s1.2668-2.6304 1.432-5.0044c-4.6683-3.0433-5.2639-4.2291-5.2639-4.2291s-1.0207-1.8632 0.84167-3.3078 4.9929-4.8414 4.9929-4.8414 4.0655-2.0421 5.6278-5.3512z" fill="#931163" stroke="#931163"/>
      <path d="m57.955 199.51 27.54-24.374-16.839-14.33 22.28 9.437 69.025-29.643-58.096 38.512 21.756 18.584-26.909-15.381z" fill="#ffe2f7" stroke="#ffe2f7"/>
      <path d="m81.478 193.05s-3.3755 9.0304-3.121 10.346c0.25459 1.316 20.686-15.699 20.686-15.699l-2.4192-1.8912z" fill="#931163" stroke="#931163"/>
      <path d="m108.12 179.32 1.7026 2.139 11.67-7.0853 10.845-11.153z" fill="#931163" stroke="#931163"/>
    </g>
  </svg>
  `
}