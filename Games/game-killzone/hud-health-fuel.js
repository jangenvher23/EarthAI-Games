let game;
let root = null;
let mounted = false;

let hpFill = null;
let fuelFill = null;
let hpText = null;

const PANEL_BG = "rgba(2,2,3,0.975)";
const ACCENT = "#00ffcc";
const HP_OK = "#00ffcc";
const HP_LOW = "#ff3366";
const FUEL_OK = "#3399ff";
const FUEL_LOW = "#ff6633";

const BAR_W = 220;
const BAR_H = 12;

function cleanup() {
  if (root) {
    try { UIKitPointerEvents.unregisterRoot(root); } catch (_e) {}
    if (root.parent) root.parent.remove(root);
  }
  root = null;
  mounted = false;
  hpFill = null;
  fuelFill = null;
  hpText = null;
}

function mount() {
  if (!game || !game.renderer) return;
  if (root) return;

  UIKitPointerEvents.initialize(game);
  root = new UIKit.Fullscreen(game.renderer, {
    pointerEvents: "none",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    padding: 20,
    visibility: "visible"
  });

  let panel = new UIKit.Container({
    width: BAR_W + 20,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: ACCENT,
    backgroundColor: PANEL_BG,
    flexDirection: "column",
    gap: 3,
    pointerEvents: "none"
  });

  hpText = new UIKit.Text({
    text: "HP: 100/100",
    fontSize: 13,
    fontWeight: "bold",
    color: "#ffffff",
    pointerEvents: "none"
  });
  let hpBg = new UIKit.Container({
    width: BAR_W,
    height: BAR_H,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: ACCENT,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.5)",
    pointerEvents: "none"
  });
  hpFill = new UIKit.Container({ width: BAR_W, height: BAR_H, backgroundColor: HP_OK, pointerEvents: "none" });
  hpBg.add(hpFill);

  panel.add(hpText);
  panel.add(hpBg);
  panel.add(new UIKit.Text({ text: "FUEL", fontSize: 10, fontWeight: "bold", color: FUEL_OK, pointerEvents: "none" }));

  let fuelBg = new UIKit.Container({
    width: BAR_W,
    height: BAR_H,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: FUEL_OK,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.5)",
    pointerEvents: "none"
  });
  fuelFill = new UIKit.Container({ width: BAR_W, height: BAR_H, backgroundColor: FUEL_OK, pointerEvents: "none" });
  fuelBg.add(fuelFill);
  panel.add(fuelBg);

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

  let s = this.erth.store;
  let hp = s.get("kz_health");
  if (hp === undefined || hp === null) hp = 100;
  let maxHp = s.get("kz_maxHealth") || 100;
  let hpRatio = Math.max(0, Math.min(1, hp / maxHp));
  if (hpFill) hpFill.setProperties({ width: BAR_W * hpRatio, backgroundColor: hpRatio < 0.3 ? HP_LOW : HP_OK });
  if (hpText) hpText.setProperties({ text: "HP: " + Math.round(hp) + "/" + Math.round(maxHp), color: hpRatio < 0.3 ? HP_LOW : "#ffffff" });

  let fuel = s.get("kz_fuel");
  if (fuel === undefined || fuel === null) fuel = 0;
  let maxFuel = s.get("kz_maxFuel");
  if (!maxFuel || maxFuel <= 0) maxFuel = 100;
  let fuelRatio = Math.max(0, Math.min(1, fuel / maxFuel));
  if (fuelFill) fuelFill.setProperties({ width: BAR_W * fuelRatio, backgroundColor: fuelRatio < 0.25 ? FUEL_LOW : FUEL_OK });
};

this.onStop = function() {
  cleanup();
};

this.dispose = function() {
  cleanup();
  try { UIKitPointerEvents.deinitialize(); } catch (_e) {}
};
