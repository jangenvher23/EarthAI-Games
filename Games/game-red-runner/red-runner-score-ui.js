let game;
const self = this;

const scoreUi = {
  root: undefined,
  main: undefined,
}

this.init = async function (_game) {
  game = _game;

  initUi();
  buildUi();
}

this.onStart = function () {
  // Store this scripts' id, which will be used by other scripts to access this
  this.erth.store.set("redRunner.scoreUiId", this.id);
}

const FRAMETHRESHOLD = 30;
let frameCount = 0;
this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);

  frameCount++;
  if (frameCount < FRAMETHRESHOLD) return;
  frameCount = 0;

  const score = self.erth.store.get("redRunner.score");
  const scoreText = score.toString().padStart(5, "0");
  scoreUi.score.setProperties({ text: `Score: ${scoreText}` });
};

this.onEvent = function (msg, data) {
  if (msg === "updateHighscoreUi") {
    updateHighscoreUi(data);
  } else if (msg === "updateCoinsUi") {
    updateCoinsUi(data);
  } else if (msg === "resetScoreUi") {
    resetScoreUi();
  }
};

this.dispose = function () {
  detachUi();
}

function initUi() {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  scoreUi.root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  });
  game.uiCamera.add(scoreUi.root);
  UIKitPointerEvents.registerRoot(scoreUi.root);
}

function buildUi() {
  if (!scoreUi.root || typeof UIKit === 'undefined') return;
  const scale = window.innerWidth / 1920;

  scoreUi.main = new UIKit.Container({
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    width: '100%',
  });

  const leftContainer = new UIKit.Container({
    flexDirection: "column",
    gap: 4,
    width: "50%",
    height: "100%",
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  });

  scoreUi.score = new UIKit.Text({
    text: "Score: 00000",
    fontSize: 26,
    fontWeight: 700,
    fontColor: "#1a1a1a",
    textAlign: "left",
    zIndex: 1,
    renderOrder: 2,
    paddingTop: 20,
    paddingLeft: 20,
  });

  scoreUi.coins = new UIKit.Text({
    text: "Coins: 00000",
    fontSize: 26,
    fontWeight: 700,
    fontColor: "#1a1a1a",
    textAlign: "left",
    zIndex: 1,
    renderOrder: 2,
    paddingLeft: 20,
  });

  const rightContainer = new UIKit.Container({
    flexDirection: "column",
    gap: 8,
    width: "50%",
    height: "100%",
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  });

  scoreUi.highscore = new UIKit.Text({
    text: "Highscore: 00000",
    fontSize: 26,
    fontWeight: 700,
    fontColor: "#1a1a1a",
    textAlign: "right",
    zIndex: 1,
    renderOrder: 2,
    paddingTop: 20,
    paddingRight: 20,
  });

  leftContainer.add(scoreUi.score);
  leftContainer.add(scoreUi.coins);
  rightContainer.add(scoreUi.highscore);

  scoreUi.main.add(leftContainer);
  scoreUi.main.add(rightContainer);
  scoreUi.root.add(scoreUi.main);
}

function detachUi() {
  const root = scoreUi.root;
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    root.dispose();
    scoreUi.root = null;
  }

  UIKitPointerEvents.deinitialize();
}

function updateHighscoreUi(data) {
  const highscore = data.highscore;
  const highscoreText = highscore.toString().padStart(5, "0");
  scoreUi.highscore.setProperties({ text: `Highscore: ${highscoreText}` });
}

function updateCoinsUi(data) {
  const coins = data.coins;
  const coinsText = coins.toString().padStart(5, "0");
  scoreUi.coins.setProperties({ text: `Coins: ${coinsText}` });
}

function resetScoreUi() {
  scoreUi.score.setProperties({ text: "Score: 00000" });
  scoreUi.coins.setProperties({ text: "Coins: 00000" });
}