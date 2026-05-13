let game;
let erth;
let root;
const _scratchLogColor = "#ffffcc";
let ratingText, honorText, conquestText, timerText;
let barsContainer;
let allyBars = [], enemyBars = [];
let announcementText;
let startButton, forfeitButton;
let combatLogContainer;
let bottomLeftButtons;

let isPlaying = false;
const registeredEvents = [];
this.init = function (_game) {
  game = _game;
  erth = this.erth;
  UIKitPointerEvents.initialize(game);

  root = new UIKit.Fullscreen(game.renderer || game.app?.renderer, {
    visibility: "visible",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  });

  game.uiCamera.add(root);
  UIKitPointerEvents.registerRoot(root);

  registeredEvents.push(EventBus.instance.subscribe("wai_combatLog", this.onCombatLogEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_announcement", this.onAnnouncementEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_startCountdown", this.onStartCountDownEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_exitTitleScreen", this.onExitTitleScreenEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_startMatch", this.onMatchStartEvent.bind(this)));
  registeredEvents.push(EventBus.instance.subscribe("wai_matchEnd", this.onMatchEndEvent.bind(this)));
};

this.onExitTitleScreenEvent = function (event, data) {
  createTopBar();
  createTeamHealthBars();
  createCenterAnnouncement();
  createBottomControls();
  createCombatLog();
  createBottomLeftButtons();

  isPlaying = true;
}

function createTopBar() {
  const topBar = new UIKit.Container({
    positionType: "absolute",
    positionTop: "2.5%",
    positionLeft: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    visibility: "visible",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: 60,
    marginTop: 20,
    marginBottom: 20,
    gap: 40
  });

  ratingText = new UIKit.Text({
    visibility: "visible",
    text: "Rating: 0",
    fontSize: 24,
    color: "#ffcc00",
    fontWeight: "bold"
  });

  honorText = new UIKit.Text({
    visibility: "visible",
    text: "Honor: 0",
    fontSize: 20,
    color: "#99cc01",
  });

  conquestText = new UIKit.Text({
    visibility: "visible",
    text: "Conquest: 0",
    fontSize: 20,
    color: "#ff6633",
  });

  timerText = new UIKit.Text({
    visibility: "visible",
    text: "0:00",
    fontSize: 22,
    color: "#ffffff",
    fontWeight: "bold"
  });

  topBar.add(ratingText);
  topBar.add(honorText);
  topBar.add(conquestText);
  topBar.add(timerText);
  root.add(topBar);
}

function createTeamHealthBars() {
  barsContainer = new UIKit.Container({
    positionType: "absolute",
    positionTop: "12%",
    positionLeft: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    visibility: "hidden",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "40%",
    height: 200,
    marginTop: 80,
  });

  const allyContainer = new UIKit.Container({
    visibility: "visible",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 10
  });

  const enemyContainer = new UIKit.Container({
    visibility: "visible",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 10
  });

  for (let i = 0; i < 3; i++) {
    const allyBar = createHealthBar("Ally " + (i + 1), true);
    allyBars.push(allyBar);
    allyContainer.add(allyBar.container);

    const enemyBar = createHealthBar("Enemy " + (i + 1), false);
    enemyBars.push(enemyBar);
    enemyContainer.add(enemyBar.container);
  }

  barsContainer.add(allyContainer);
  barsContainer.add(enemyContainer);
  root.add(barsContainer);
}

function createHealthBar(name, isAlly) {
  const container = new UIKit.Container({
    visibility: "visible",
    flexDirection: "column",
    alignItems: isAlly ? "flex-start" : "flex-end",
    gap: 5
  });

  const nameText = new UIKit.Text({
    visibility: "visible",
    text: name,
    fontSize: 16,
    color: "#ffffff"
  });

  const barBg = new UIKit.Container({
    visibility: "visible",
    width: 200,
    height: 25,
    backgroundColor: "#333333",
    opacity: 0.8
  });

  const barFill = new UIKit.Container({
    visibility: "visible",
    width: 200,
    height: 25,
    backgroundColor: isAlly ? "#00cc00" : "#cc0000",
    opacity: 1
  });

  container.add(nameText);
  container.add(barBg);
  barBg.add(barFill);

  return {
    container: container,
    nameText: nameText,
    barFill: barFill
  };
}

function createCenterAnnouncement() {
  announcementText = new UIKit.Text({
    positionType: "absolute",
    positionTop: "50%",
    positionLeft: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    visibility: "hidden",
    text: "",
    fontSize: 124,
    color: "#ffcc00",
    fontWeight: "bold",
    textAlign: "center",
  });

  root.add(announcementText);
}

function createBottomControls() {
  const bottomContainer = new UIKit.Container({
    positionType: "absolute",
    positionLeft: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    positionBottom: 10,
    visibility: "visible",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    gap: 20,
    marginTop: 500,
    marginRight: 0,
    marginBotton: 40,
    marginLeft: 0,
  });

  startButton = new UIKit.Container({
    visibility: "visible",
    width: 200,
    height: 50,
    backgroundColor: "#009900",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.9,
    cursor: "pointer",
    hover: { opacity: 0.8 },
    onClick: function () {
      //erth.store.set("wai_startMatch", true);
      EventBus.instance.send("wai_prepareStartMatch");
    }
  });

  const startText = new UIKit.Text({
    visibility: "visible",
    text: "START MATCH",
    width: "100%",
    textAlign: "center",
    fontSize: 20,
    color: "#ffffff",
    fontWeight: "bold"
  });
  startButton.add(startText);

  forfeitButton = new UIKit.Container({
    visibility: "hidden",
    width: 200,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#cc0000",
    opacity: 0.9,
    cursor: "pointer",
    hover: { opacity: 0.8 },
    onClick: function () {
      erth.store.set("wai_forfeit", true);
      EventBus.instance.send("wai_matchEnd", { victory: false });
    }
  });

  const forfeitText = new UIKit.Text({
    visibility: "visible",
    text: "FORFEIT",
    width: "100%",
    textAlign: "center",
    fontSize: 20,
    color: "#ffffff",
    fontWeight: "bold"
  });
  forfeitButton.add(forfeitText);

  bottomContainer.add(startButton);
  bottomContainer.add(forfeitButton);
  root.add(bottomContainer);
}

function createCombatLog() {
  combatLogContainer = new UIKit.Container({
    positionType: "absolute",
    positionLeft: "50%",
    transformTranslateX: "-50%",
    transformTranslateY: "-50%",
    positionBottom: 50,
    visibility: "visible",
    flexDirection: "column",
    flexShrink: 0,
    alignItems: "flex-start",
    width: 440,
    height: 150,
    marginTop: 450,
    marginRight: 40,
    gap: 8,
    opacity: 0.7,
    backgroundColor: "#000000",
    overflow: "scroll",
  });

  root.add(combatLogContainer);
}

function createBottomLeftButtons() {
  bottomLeftButtons = new UIKit.Container({
    positionType: "absolute",
    positionBottom: 10,
    positionLeft: 0,
    visibility: "visible",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    marginTop: 500,
    marginLeft: 40,
  });

  const settingsBtn = createIconButton("SETTINGS", false);
  const shopBtn = createIconButton("SHOP");
  const rosterBtn = createIconButton("ROSTER", false);

  shopBtn.setProperties({
    onClick: () => {
      EventBus.instance.send("wai_openShop");
    }
  });

  bottomLeftButtons.add(settingsBtn);
  bottomLeftButtons.add(shopBtn);
  bottomLeftButtons.add(rosterBtn);

  root.add(bottomLeftButtons);
}

function createIconButton(label, enabled = true) {
  const btn = new UIKit.Container({
    visibility: "visible",
    width: 200,
    height: 40,
    backgroundColor: "#4c4c4c",
    justifyContent: "center",
    alignItems: "center",
    opacity: enabled ? 0.8 : 0.25,
    cursor: "pointer",
  });

  const text = new UIKit.Text({
    visibility: "visible",
    text: label,
    textAlign: "center",
    fontSize: 14,
    color: "#ffffff"
  });

  btn.add(text);
  return btn;
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);

  if (!isPlaying) return;

  const state = erth.store.get("wai_state");
  const rating = erth.store.get("wai_rating");
  const honor = erth.store.get("wai_honor");
  const conquest = erth.store.get("wai_conquest");
  const matchTimer = erth.store.get("wai_matchTimer");
  const allyTeam = erth.store.get("wai_allyTeam");
  const enemyTeam = erth.store.get("wai_enemyTeam");
  const announcement = erth.store.get("wai_announcement");

  if (rating !== undefined) {
    ratingText.setProperties({ text: "Rating: " + rating });
  }

  if (honor !== undefined) {
    honorText.setProperties({ text: "Honor: " + honor });
  }

  if (conquest !== undefined) {
    conquestText.setProperties({ text: "Conquest: " + conquest });
  }

  if (matchTimer !== undefined) {
    const minutes = Math.floor(matchTimer / 60);
    const seconds = Math.floor(matchTimer % 60);
    timerText.setProperties({ text: minutes + ":" + (seconds < 10 ? "0" : "") + seconds });
  }

  if (allyTeam && Array.isArray(allyTeam)) {
    for (let i = 0; i < Math.min(3, allyTeam.length); i++) {
      const unit = allyTeam[i];
      if (unit) {
        allyBars[i].nameText.setProperties({ text: unit.name || ("Ally " + (i + 1)) });
        const healthPct = unit.userData.health / unit.userData.maxHealth;
        allyBars[i].barFill.setProperties({ width: 200 * healthPct });
      }
    }
  }

  if (enemyTeam && Array.isArray(enemyTeam)) {
    for (let i = 0; i < Math.min(3, enemyTeam.length); i++) {
      const unit = enemyTeam[i];
      if (unit) {
        enemyBars[i].nameText.setProperties({ text: unit.name || ("Enemy " + (i + 1)) });
        const healthPct = unit.userData.health / unit.userData.maxHealth;
        enemyBars[i].barFill.setProperties({ width: 200 * healthPct });
      }
    }
  }

  if (state === "idle") {
    startButton.setProperties({ visibility: "visible", opacity: 1, pointerEvent: "all", cursor: "pointer", backgroundColor: "#009900" });
    forfeitButton.setProperties({ visibility: "visible", opacity: 0.5, pointerEvent: "none", cursor: "default", backgroundColor: "#808080" });
  } else if (state === "fighting") {
    startButton.setProperties({ visibility: "visible", opacity: 0.5, pointerEvent: "none", cursor: "default", backgroundColor: "#808080" });
    forfeitButton.setProperties({ visibility: "visible", opacity: 1, pointerEvent: "all", cursor: "pointer", backgroundColor: "#cc0000" });
  }
};

this.onMatchStartEvent = function (event, data) {
  barsContainer.setProperties({ visibility: "visible" });
}

this.onMatchEndEvent = function (event, data) {
  barsContainer.setProperties({ visibility: "hidden" });
}

let turn = 0;
this.onCombatLogEvent = function (event, data) {
  if (data && (!data.log || data.log.length <= 0)) return;
  ++turn;

  for (const log of data.log) {
    const logText = new UIKit.Text({
      visibility: "visible",
      text: log,
      fontSize: 14,
      color: _scratchLogColor,
      width: "100%",
      paddingTop: 4,
      paddingLeft: 4,
    });

    combatLogContainer.add(logText);
  }

  requestAnimationFrame(() => {
    this.scrollToBottom(combatLogContainer);
  });
}

let announcementTimeout = undefined;
this.onAnnouncementEvent = function (event, data) {
  const announcement = data.announcement;
  const textColor = data.color || "#ffcc00";
  if (announcement !== undefined && announcement !== "") {
    announcementText.setProperties({
      text: announcement,
      visibility: "visible",
      color: textColor,
    });

    if (announcementTimeout) clearTimeout(announcementTimeout);
    announcementTimeout = setTimeout(() => {
      announcementText.setProperties({ visibility: "hidden" });
    }, 1500);
  }
}

let countdownInterval = undefined;
this.onStartCountDownEvent = function (event, data) {
  let _countdown = 3;

  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    if (_countdown === 0) {
      data.onCountDownEnd();
      clearInterval(countdownInterval);
      return;
    }

    announcementText.setProperties({
      text: _countdown.toString(),
      visibility: "visible",
      color: "#ffcc00",
    });

    --_countdown;
  }, 1000);
}

this.dispose = function () {
  UIKitPointerEvents.deinitialize();
  if (root && root.parent) {
    root.parent.remove(root);
  }
  this.removeEventListener();
};

let scrollTimeout = undefined;
this.scrollToBottom = function (container) {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    try {
      const current = container.scrollPosition.value;
      const maxY = container.maxScrollPosition.value[1];

      container.scrollPosition.value = [current[0] ?? 0, maxY ?? 0];
    } catch (e) {
      console.error("Scroll To Bottom Error. Reason:", e);
    }
  }, 100);
}

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}