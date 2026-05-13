let game;
let root = null;
let mounted = false;
let timerText = null;

function cleanup() {
  if (root) {
    try { UIKitPointerEvents.unregisterRoot(root); } catch (_e) {}
    if (root.parent) root.parent.remove(root);
  }
  root = null;
  mounted = false;
  timerText = null;
}

function mount() {
  if (!game || !game.renderer || root) return;
  UIKitPointerEvents.initialize(game);

  root = new UIKit.Fullscreen(game.renderer, {
    pointerEvents: "none",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundOpacity: 0,
    visibility: "hidden"
  });

  let panel = new UIKit.Container({
    paddingLeft: 22,   // ~10% bigger than previous content footprint
    paddingRight: 22,
    paddingTop: 18,
    paddingBottom: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#7d1025",
    backgroundColor: "rgba(2,2,3,0.975)",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    pointerEvents: "none"
  });

  panel.add(new UIKit.Text({
    text: "YOU DIED",
    fontSize: 48,
    fontWeight: "bold",
    color: "#ff3366",
    pointerEvents: "none"
  }));
  timerText = new UIKit.Text({
    text: "Respawning in 3...",
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
    pointerEvents: "none"
  });
  panel.add(timerText);
  root.add(panel);

  if (game.uiCamera) {
    game.uiCamera.add(root);
    UIKitPointerEvents.registerRoot(root);
    mounted = true;
  }
}

this.init = function(_game) {
  game = _game;
};

this.onStart = function() {
  mount();
};

this.update = function(deltaTime) {
  if (!mounted) mount();
  if (!root) return;
  UIKitPointerEvents.update(deltaTime);

  let isDead = this.erth.store.get("kz_dead") || false;
  let respawnTimer = this.erth.store.get("kz_respawnTimer") || 0;
  root.setProperties({ visibility: isDead ? "visible" : "hidden" });
  if (isDead && timerText) {
    timerText.setProperties({ text: "Respawning in " + Math.ceil(respawnTimer) + "..." });
  }
};

this.onStop = function() {
  cleanup();
};

this.dispose = function() {
  cleanup();
  try { UIKitPointerEvents.deinitialize(); } catch (_e) {}
};
