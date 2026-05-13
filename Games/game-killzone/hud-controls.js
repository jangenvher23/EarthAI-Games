let game;
let root = null;
let mounted = false;

function cleanup() {
  if (root) {
    try { UIKitPointerEvents.unregisterRoot(root); } catch (_e) {}
    if (root.parent) root.parent.remove(root);
  }
  root = null;
  mounted = false;
}

function addRow(parent, key, text) {
  let row = new UIKit.Container({ flexDirection: "row", alignItems: "center", gap: 5, pointerEvents: "none" });
  let cap = new UIKit.Container({
    minWidth: 32,
    paddingLeft: 4,
    paddingRight: 4,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#00ffcc",
    backgroundColor: "rgba(0,0,0,0.42)",
    pointerEvents: "none"
  });
  cap.add(new UIKit.Text({ text: key, fontSize: 9, fontWeight: "bold", color: "#fff", pointerEvents: "none" }));
  row.add(cap);
  row.add(new UIKit.Text({ text: text, fontSize: 10, color: "#fff", pointerEvents: "none" }));
  parent.add(row);
}

function mount() {
  if (!game || !game.renderer || root) return;
  UIKitPointerEvents.initialize(game);
  root = new UIKit.Fullscreen(game.renderer, {
    pointerEvents: "none",
    flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: "flex-start",
    padding: 20,
    visibility: "visible"
  });

  let panel = new UIKit.Container({
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#00ffcc",
    backgroundColor: "rgba(2,2,3,0.975)",
    flexDirection: "column",
    gap: 3,
    pointerEvents: "none"
  });
  panel.add(new UIKit.Text({ text: "CONTROLS", fontSize: 10, fontWeight: "bold", color: "#00ffcc", pointerEvents: "none" }));
  addRow(panel, "WASD", "Move");
  addRow(panel, "Mouse", "Look");
  addRow(panel, "LMB", "Shoot");
  addRow(panel, "Shift", "Sprint");
  addRow(panel, "Space", "Jump");
  addRow(panel, "Q / E", "Jetpack Up / Slow");
  addRow(panel, "R", "Reload");
  addRow(panel, "Tab", "Leaderboard");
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
};

this.onStop = function() {
  cleanup();
};

this.dispose = function() {
  cleanup();
  try { UIKitPointerEvents.deinitialize(); } catch (_e) {}
};
