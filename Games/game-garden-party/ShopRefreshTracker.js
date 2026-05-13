const gameLoopKey = "shop-refresh-tracker-loop";
let shopRefreshData = undefined;

let player;

// Called only once when the behavior is instantiated
this.init = function (_game) {
  player = _game.player;
}

this.onAdded = function () {
  assignGameLoopToHandler();
  EventBus.instance.subscribe("login.success", onLoginSuccess);
  EventBus.instance.subscribe("toggle-tracker", onToggleTracker);
}

this.onRemoved = function () {
  removeGameLoopFromHandler();
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
  EventBus.instance.unsubscribe("toggle-tracker", onToggleTracker);
}

function onLoginSuccess(event, data) {
  fetchShopTimers();
}

function onToggleTracker(event, data) {
  const { track, shopId, lastRefresh } = data;
  const refreshData = shopRefreshData.find(x => x.shopId === shopId);

  if (!refreshData)
    return;

  if (lastRefresh)
    refreshData.lastRefresh = lastRefresh;

  refreshData.track = track;
}

function assignGameLoopToHandler() {
  globalThis.gameLoops.set(gameLoopKey, gameLoop);
}

function removeGameLoopFromHandler() {
  globalThis.gameLoops.delete(gameLoopKey);
}

function gameLoop() {
  if (!shopRefreshData)
    return;

  for (let i = 0; i < shopRefreshData.length; i++) {
    
    let refreshData = shopRefreshData[i];

    if (refreshData.shopId === "SHOP002") // Disable Gear Shop Tracking for now
      continue;

    if (!refreshData.track)
      continue;

    const elapsed = (Date.now() - refreshData.lastRefresh) / 1000;

    if (elapsed >= refreshData.refreshTime) {
      EventBus.instance.send("show-announcement-notif", { id: "shop-refresh", notif: `Your ${refreshData.name} has been reset!`, type: "update", isStackable: false });
      updateShopTimer(refreshData, i);
    }
  }

}

function onGetShopTimers(response) {
  shopRefreshData = response.data;
  for (let i = 0; i < shopRefreshData.length; i++)
    shopRefreshData[i].track = true;
}

//#region Purchase Shop API
async function fetchShopTimers() {
  player.userData.sendWsMessage("api:shop:getTimers", {}, onGetShopTimers);
}

async function updateShopTimer(refreshData, index) {
  refreshData.track = false;
  player.userData.sendWsMessage("api:shop:updateTimer", { shopId: refreshData.shopId }, (response) => {
    shopRefreshData[index] = response.data;
    shopRefreshData[index].track = true;
  });
}
//#endregion
