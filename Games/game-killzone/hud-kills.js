let game;
let root = null;
let crosshairRoot = null;
let mounted = false;
let killText = null;
let crosshairDot = null;

function cleanup() {
  if (root) {
    try { UIKitPointerEvents.unregisterRoot(root); } catch (_e) {}
    if (root.parent) root.parent.remove(root);
  }
  if (crosshairRoot) {
    try { UIKitPointerEvents.unregisterRoot(crosshairRoot); } catch (_e) {}
    if (crosshairRoot.parent) crosshairRoot.parent.remove(crosshairRoot);
  }
  root = null;
  crosshairRoot = null;
  mounted = false;
  killText = null;
  crosshairDot = null;
}

function mount() {
  if (!game || !game.renderer || root) return;
  UIKitPointerEvents.initialize(game);

  root = new UIKit.Fullscreen(game.renderer, {
    pointerEvents: "none",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    padding: 20,
    visibility: "visible"
  });

  let panel = new UIKit.Container({
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#00ffcc",
    backgroundColor: "rgba(2,2,3,0.975)",
    pointerEvents: "none"
  });
  killText = new UIKit.Text({
    text: "KILLS: 0",
    fontSize: 18,
    fontWeight: "bold",
    color: "#00ffcc",
    pointerEvents: "none"
  });
  panel.add(killText);
  root.add(panel);

  crosshairRoot = new UIKit.Fullscreen(game.renderer, {
    pointerEvents: "none",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    visibility: "visible"
  });
  crosshairDot = new UIKit.Text({
    text: "✚",
    fontSize: 24,
    fontWeight: "bold",
    color: "#9aff9a",
    pointerEvents: "none"
  });
  crosshairRoot.add(crosshairDot);

  if (game.uiCamera) {
    game.uiCamera.add(root);
    game.uiCamera.add(crosshairRoot);
    UIKitPointerEvents.registerRoot(root);
    UIKitPointerEvents.registerRoot(crosshairRoot);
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
  let kills = this.erth.store.get("kz_kills") || 0;
  if (killText) killText.setProperties({ text: "KILLS: " + kills });
  if (crosshairDot) {
    let aiming = !!this.erth.store.get("kz_isAiming");
    crosshairDot.setProperties({
      text: aiming ? "✚" : "+",
      color: aiming ? "#42ff42" : "#9aff9a",
      fontSize: aiming ? 28 : 24
    });
  }
};

this.onStop = function() {
  cleanup();
};

this.dispose = function() {
  cleanup();
  try { UIKitPointerEvents.deinitialize(); } catch (_e) {}
};
