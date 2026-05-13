/* Main menu UI for BBall: name, duration, create room / join. */

const BB_MAIN_EVENTS = {
  OPEN_LOBBY: "bball:openLobby"
};

function defaultPlayerName() {
  return "Player" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");
}

let playerName = "";
let durationMinutes = 5;
let leaveLobbyToken = null;
let openLobbyToken = null;
let joinCodeInputRef = null;
let createRoomBtnRef = null;
let joinBtnRef = null;
let mpLoadingRef = null;
let lastJoinCodeValue = "";
let loginFinishedToken = null;
let loginFailedToken = null;
let nameInputRef = null;
let pendingMpAction = null; // "create" | "join"
let blurOverlayRef = null;
let isLoggedIn = false;

function genRuntimeUuid() {
  if (typeof THREE !== "undefined" && THREE.MathUtils && typeof THREE.MathUtils.generateUUID === "function") {
    return THREE.MathUtils.generateUUID();
  }
  return "bb-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

const PURPLE = 0xBB86FC;
const PURPLE_DARK = 0x6200EE;
const BORDER_LIGHT = 0xE0E0E0;
const BG_DARK = 0x1A1A1A;
const BG_INPUT = 0x2D2D2D;
const TEXT_WHITE = 0xFFFFFF;
const TEXT_MUTED = 0x888888;

function isUserLoggedInNow() {
  let sessionUser = (typeof globalThis !== "undefined") ? globalThis.sessionUser : null;
  return !!(sessionUser && sessionUser._id);
}

function ensureLocalPlayerUuidBound(game) {
  if (!game) return;
  let scenePlayer = (game.scene && typeof game.scene.getObjectByName === "function")
    ? game.scene.getObjectByName("Player")
    : null;
  if (scenePlayer && !scenePlayer.userData.bbRuntimeUuidAssigned) {
    let runtimeUuid = genRuntimeUuid();
    scenePlayer.uuid = runtimeUuid;
    scenePlayer.userData.bbRuntimeUuidAssigned = true;
    if (game.player) game.player.uuid = runtimeUuid;
    if (game.player && game.player._internal && game.player._internal.three) {
      game.player._internal.three.uuid = runtimeUuid;
    }
  }
  let playerObj = game.player || null;
  let playerThree = scenePlayer || ((playerObj && playerObj._internal && playerObj._internal.three) ? playerObj._internal.three : null);
  if ((!playerObj || !playerObj.uuid) && game.scene && typeof game.scene.getObjectByName === "function") {
    let fallbackThree = game.scene.getObjectByName("Player");
    if (fallbackThree) {
      playerThree = fallbackThree;
      if (!playerObj) playerObj = fallbackThree;
    }
  }
  let playerUuid = (playerObj && playerObj.uuid) ? playerObj.uuid : (playerThree && playerThree.uuid ? playerThree.uuid : "");
  if (!playerUuid) {
    console.error("[BBALL][UUID] pre-connect bind failed: no local player uuid", {
      hasGamePlayer: !!playerObj,
      gamePlayerUuid: playerObj && playerObj.uuid,
      playerThreeUuid: playerThree && playerThree.uuid
    });
    return;
  }
  let ms = game.multiplayerState;
  if (ms && typeof ms.setPlayer === "function" && scenePlayer) {
    try { ms.setPlayer(scenePlayer); } catch (e) {}
  }
  if (!ms || !ms.player) {
    return;
  }
  if (!ms.player.uuid || !String(ms.player.uuid).trim()) ms.player.uuid = playerUuid;
}

function hideBlurOverlay(self) {
  if (!blurOverlayRef || !self || !self.root) return;
  try {
    if (blurOverlayRef.parent && blurOverlayRef.parent.remove) blurOverlayRef.parent.remove(blurOverlayRef);
    else self.root.remove(blurOverlayRef);
  } catch (e) {}
  try { if (blurOverlayRef.dispose) blurOverlayRef.dispose(); } catch (e2) {}
  blurOverlayRef = null;
}

function openLoginPopup(self) {
  hideBlurOverlay(self);
  blurOverlayRef = new UIKit.Container({
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    positionType: "absolute",
    inset: 0,
    backgroundColor: 0x0f0c18,
    backgroundOpacity: 0.35,
    pointerEvents: "auto",
    zIndex: 999,
    onClick: function() {
      if (self.gameManager && typeof self.gameManager.hideLoginPopup === "function") self.gameManager.hideLoginPopup();
      hideBlurOverlay(self);
    }
  });
  self.root.add(blurOverlayRef);
  if (typeof EventBus !== "undefined" && EventBus.instance) EventBus.instance.send("toggle-login", { toggle: true });
}

function hideMpLoading(self) {
  if (!mpLoadingRef || !self || !self.root) return;
  try {
    if (mpLoadingRef.parent && mpLoadingRef.parent.remove) mpLoadingRef.parent.remove(mpLoadingRef);
    else self.root.remove(mpLoadingRef);
  } catch (e) {}
  try { if (mpLoadingRef.dispose) mpLoadingRef.dispose(); } catch (e2) {}
  mpLoadingRef = null;
  if (createRoomBtnRef) createRoomBtnRef.setProperties({ pointerEvents: "auto", cursor: "pointer" });
  if (joinBtnRef) joinBtnRef.setProperties({ pointerEvents: "auto", cursor: "pointer" });
}

function showMpLoading(self, text) {
  hideMpLoading(self);
  mpLoadingRef = new UIKit.Container({
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    positionType: "absolute",
    inset: 0,
    backgroundColor: 0x0f0c18,
    backgroundOpacity: 0.85,
    pointerEvents: "auto",
    zIndex: 998
  });
  mpLoadingRef.add(new UIKit.Text({ text: text || "Connecting...", fontSize: 16, color: TEXT_WHITE }));
  self.root.add(mpLoadingRef);
  if (createRoomBtnRef) createRoomBtnRef.setProperties({ pointerEvents: "none", cursor: "default" });
  if (joinBtnRef) joinBtnRef.setProperties({ pointerEvents: "none", cursor: "default" });
}

function openLobby(self) {
  if (self.root) {
    try { UIKitPointerEvents.unregisterRoot(self.root); } catch (e) {}
    self.root.visible = false;
    self.root.setProperties({ pointerEvents: "none" });
  }
  if (typeof EventBus !== "undefined" && EventBus.instance) {
    EventBus.instance.send(BB_MAIN_EVENTS.OPEN_LOBBY, {
      name: playerName || "Player",
      durationMinutes: durationMinutes
    });
  }
}

function doCreateRoom(self) {
  if (!isUserLoggedInNow()) {
    pendingMpAction = "create";
    openLoginPopup(self);
    return;
  }
  let game = self.gameManager;
  if (!game || !game.multiplayerState) return;
  ensureLocalPlayerUuidBound(game);
  let ms = game.multiplayerState;
  showMpLoading(self, "Creating room...");
  ms.getPrivateRooms()
    .then(function(rooms) {
      if (rooms && rooms.length > 0) {
        return Promise.all(rooms.map(function(r) {
          return r.inviteCode ? ms.deletePrivateRoom(r.inviteCode) : Promise.resolve();
        }));
      }
      return Promise.resolve();
    })
    .then(function() { return ms.createPrivateRoom("BBall"); })
    .then(function(info) {
      if (info && info.inviteCode) return ms.reconnect(info.inviteCode, false);
      return Promise.reject(new Error("Failed to create room"));
    })
    .then(function() {
      hideMpLoading(self);
      openLobby(self);
    })
    .catch(function() {
      hideMpLoading(self);
    });
}

function doJoinByCode(self) {
  if (!isUserLoggedInNow()) {
    pendingMpAction = "join";
    openLoginPopup(self);
    return;
  }
  let game = self.gameManager;
  if (!game || !game.multiplayerState) return;
  ensureLocalPlayerUuidBound(game);
  let ms = game.multiplayerState;
  let code = String(lastJoinCodeValue || "").trim();
  if (!code) return;
  showMpLoading(self, "Joining room...");
  ms.reconnect(code, false)
    .then(function() {
      hideMpLoading(self);
      openLobby(self);
    })
    .catch(function() {
      hideMpLoading(self);
    });
}

this.init = function init(game) {
  this.gameManager = game;
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);
  this.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: "column",
    alignItems: "stretch",
    justifyContent: "flex-start",
    padding: 0,
    backgroundColor: 0x0f0c18,
    backgroundOpacity: 1
  });
  game.uiCamera.add(this.root);
  UIKitPointerEvents.registerRoot(this.root);
  this.root.setProperties({ pointerEvents: "auto" });
};

this.onStart = function onStart() {
  if (!this.root || typeof UIKit === "undefined") return;
  let self = this;
  if (typeof EventBus !== "undefined" && EventBus.instance) {
    leaveLobbyToken = EventBus.instance.subscribe("bball:leaveLobby", function() {
      if (self.root) {
        try { UIKitPointerEvents.registerRoot(self.root); } catch (e) {}
        self.root.visible = true;
        self.root.setProperties({ pointerEvents: "auto" });
      }
    });
    openLobbyToken = EventBus.instance.subscribe("bball:openLobby", function() {
      if (self.root) {
        try { UIKitPointerEvents.unregisterRoot(self.root); } catch (e) {}
        self.root.visible = false;
        self.root.setProperties({ pointerEvents: "none" });
      }
    });
    loginFinishedToken = EventBus.instance.subscribe("login.finished", function(msg, data) {
      hideBlurOverlay(self);
      isLoggedIn = true;
      let user = (data && data.user) || (data && data.data);
      let name = (user && (user.name || user.username)) || playerName || "Player";
      playerName = String(name).trim() || "Player";
      if (nameInputRef) {
        nameInputRef.setProperties({ pointerEvents: "none", defaultValue: playerName, backgroundColor: 0x1a1a2e });
      }
      if (pendingMpAction === "create") {
        pendingMpAction = null;
        doCreateRoom(self);
      } else if (pendingMpAction === "join") {
        pendingMpAction = null;
        doJoinByCode(self);
      }
    });
    loginFailedToken = EventBus.instance.subscribe("login.failed", function() {
      hideBlurOverlay(self);
      pendingMpAction = null;
    });
  }

  let contentColumn = new UIKit.Container({
    flexDirection: "column",
    gap: 0,
    padding: 24,
    paddingTop: 16,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    flex: 1
  });

  let titleBlock = new UIKit.Container({ flexDirection: "column", alignItems: "center", gap: 4 });
  titleBlock.add(new UIKit.Text({ text: "BBALL", fontSize: 36, fontWeight: "bold", color: PURPLE }));
  titleBlock.add(new UIKit.Text({ text: "3v3 Multiplayer Arcade Basketball", fontSize: 12, color: TEXT_WHITE }));
  contentColumn.add(new UIKit.Container({ width: "100%", height: 80 }));
  contentColumn.add(titleBlock);
  contentColumn.add(new UIKit.Container({ width: "100%", height: 40 }));

  let card = new UIKit.Container({
    flexDirection: "column",
    alignItems: "center",
    gap: 20,
    padding: 36,
    paddingBottom: 40,
    backgroundColor: BG_DARK,
    backgroundOpacity: 0.95,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 0x3d3d50,
    width: 420,
    overflow: "visible"
  });

  let nameSection = new UIKit.Container({ flexDirection: "column", alignItems: "center", gap: 8, width: "100%" });
  nameSection.add(new UIKit.Text({ text: "YOUR NAME", fontSize: 11, color: TEXT_WHITE }));
  let defaultName = defaultPlayerName();
  playerName = defaultName;
  nameInputRef = new UIKit.Input({
    width: "100%",
    height: 44,
    placeholder: "Enter your name...",
    placeholderColor: TEXT_MUTED,
    defaultValue: defaultName,
    fontSize: 14,
    color: "white",
    backgroundColor: BG_INPUT,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    paddingX: 12,
    onValueChange: function(value) { playerName = value || ""; }
  });
  nameSection.add(nameInputRef);
  card.add(nameSection);

  let durOptions = [3, 5, 7, 10];
  let durLabelText = new UIKit.Text({ text: durationMinutes + " Minutes", fontSize: 14, color: TEXT_WHITE });
  let dropdownClosed = true;
  let dropdownOptionsContainer = null;
  let durationSection = new UIKit.Container({ flexDirection: "column", alignItems: "center", gap: 8, width: "100%", overflow: "visible" });
  durationSection.add(new UIKit.Text({ text: "MATCH DURATION", fontSize: 11, color: TEXT_WHITE }));
  let durationDropdownWrapper = new UIKit.Container({ flexDirection: "column", alignItems: "stretch", width: "100%", positionType: "relative", overflow: "visible", zIndex: 10 });
  let dropdownBtn = new UIKit.Container({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: 44,
    paddingX: 12,
    backgroundColor: BG_INPUT,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    cursor: "pointer",
    onClick: function() {
      if (dropdownClosed) {
        dropdownClosed = false;
        dropdownOptionsContainer = new UIKit.Container({
          flexDirection: "column",
          gap: 2,
          width: "100%",
          padding: 4,
          backgroundColor: BG_DARK,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: BORDER_LIGHT,
          positionType: "absolute",
          positionTop: 48,
          positionLeft: 0,
          positionRight: 0,
          zIndex: 100,
          overflow: "visible"
        });
        durOptions.forEach(function(m) {
          let selected = m === durationMinutes;
          let opt = new UIKit.Container({
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            padding: 10,
            paddingX: 12,
            backgroundColor: selected ? 0x3700B3 : BG_INPUT,
            borderRadius: 6,
            cursor: "pointer",
            onClick: function() {
              durationMinutes = m;
              durLabelText.setProperties({ text: m + " Minutes" });
              if (dropdownOptionsContainer && dropdownOptionsContainer.parent) {
                dropdownOptionsContainer.parent.remove(dropdownOptionsContainer);
                dropdownOptionsContainer.dispose();
              }
              dropdownOptionsContainer = null;
              dropdownClosed = true;
            }
          });
          opt.add(new UIKit.Text({ text: m + " Minutes", fontSize: 14, color: TEXT_WHITE }));
          dropdownOptionsContainer.add(opt);
        });
        durationDropdownWrapper.add(dropdownOptionsContainer);
      } else {
        if (dropdownOptionsContainer && dropdownOptionsContainer.parent) {
          dropdownOptionsContainer.parent.remove(dropdownOptionsContainer);
          dropdownOptionsContainer.dispose();
        }
        dropdownOptionsContainer = null;
        dropdownClosed = true;
      }
    }
  });
  dropdownBtn.add(durLabelText);
  dropdownBtn.add(new UIKit.Text({ text: "v", fontSize: 12, color: TEXT_WHITE }));
  durationDropdownWrapper.add(dropdownBtn);
  durationSection.add(durationDropdownWrapper);
  card.add(durationSection);

  createRoomBtnRef = new UIKit.Container({
    padding: 16,
    backgroundColor: PURPLE_DARK,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: PURPLE,
    cursor: "pointer",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    onClick: function() { doCreateRoom(self); }
  });
  createRoomBtnRef.add(new UIKit.Text({ text: "CREATE ROOM", fontSize: 16, fontWeight: "bold", color: TEXT_WHITE }));
  card.add(createRoomBtnRef);

  card.add(new UIKit.Text({ text: "or join existing", fontSize: 12, color: TEXT_MUTED }));
  let joinRow = new UIKit.Container({ flexDirection: "row", alignItems: "center", gap: 10, width: "100%" });
  let joinInputWrap = new UIKit.Container({ flex: 1, minWidth: 0 });
  joinCodeInputRef = new UIKit.Input({
    width: "100%",
    height: 44,
    placeholder: "Room code...",
    placeholderColor: TEXT_MUTED,
    defaultValue: "",
    fontSize: 14,
    color: "white",
    backgroundColor: BG_INPUT,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    paddingX: 12,
    onValueChange: function(value) { lastJoinCodeValue = value || ""; }
  });
  joinInputWrap.add(joinCodeInputRef);
  joinRow.add(joinInputWrap);
  joinBtnRef = new UIKit.Container({
    padding: 12,
    paddingX: 20,
    backgroundColor: 0x252535,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 0x444455,
    cursor: "pointer",
    alignItems: "center",
    justifyContent: "center",
    onClick: function() { doJoinByCode(self); }
  });
  joinBtnRef.add(new UIKit.Text({ text: "JOIN", fontSize: 14, fontWeight: "bold", color: TEXT_WHITE }));
  joinRow.add(joinBtnRef);
  card.add(joinRow);

  contentColumn.add(card);
  this.root.add(contentColumn);
};

this.update = function update(deltaTime) {
  UIKitPointerEvents.update(deltaTime);
};

this.dispose = function dispose() {
  if (typeof EventBus !== "undefined" && EventBus.instance) {
    if (leaveLobbyToken != null) { EventBus.instance.unsubscribe(leaveLobbyToken); leaveLobbyToken = null; }
    if (openLobbyToken != null) { EventBus.instance.unsubscribe(openLobbyToken); openLobbyToken = null; }
    if (loginFinishedToken != null) { EventBus.instance.unsubscribe(loginFinishedToken); loginFinishedToken = null; }
    if (loginFailedToken != null) { EventBus.instance.unsubscribe(loginFailedToken); loginFailedToken = null; }
  }
  hideBlurOverlay(this);
  if (this.root) {
    UIKitPointerEvents.unregisterRoot(this.root);
    if (this.root.parent) this.root.parent.remove(this.root);
    this.root.dispose();
    this.root = null;
  }
  UIKitPointerEvents.deinitialize();
};
