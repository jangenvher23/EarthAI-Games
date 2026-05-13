let game;
let shopRoot, modal, honorTab, conquestTab, currentTab = "honor";
let itemsContainer;
let erth;

const GEAR_TIERS = {
  weapon: [
    { tier: 1, cost: 100, stat: 5, name: "Weapon T1" },
    { tier: 2, cost: 300, stat: 12, name: "Weapon T2" },
    { tier: 3, cost: 800, stat: 25, name: "Weapon T3" }
  ],
  armor: [
    { tier: 1, cost: 100, stat: 3, name: "Armor T1" },
    { tier: 2, cost: 300, stat: 8, name: "Armor T2" },
    { tier: 3, cost: 800, stat: 15, name: "Armor T3" }
  ],
  trinket: [
    { tier: 1, cost: 100, stat: 500, name: "Trinket T1" },
    { tier: 2, cost: 300, stat: 1200, name: "Trinket T2" },
    { tier: 3, cost: 800, stat: 2500, name: "Trinket T3" }
  ]
};

const CONQUEST_UPGRADES = [
  { id: "ratingProtection", name: "Rating Protection", cost: 500, desc: "-20% rating loss" },
  { id: "quickQueue", name: "Quick Queue", cost: 300, desc: "Auto-start matches" },
  { id: "dampeningDelay", name: "Dampening Delay", cost: 400, desc: "+10s dampening start" }
];

const registeredEvents = [];

this.init = function (_game) {
  game = _game;
  erth = this.erth;

  UIKitPointerEvents.initialize(game);

  shopRoot = new UIKit.Fullscreen(game.renderer || game.app?.renderer, {
    visibility: "hidden",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.8,
    backgroundColor: "#000000"
  });

  game.uiCamera.add(shopRoot);
  UIKitPointerEvents.registerRoot(shopRoot);

  modal = new UIKit.Container({
    visibility: "visible",
    width: 600,
    height: 500,
    borderRadius: 8,
    opacity: 0.95,
    backgroundColor: "#1a1a1a",
    padding: 20,
    flexDirection: "column",
    gap: 15,
    borderWidth: 2,
    borderColor: "#d4af37",
  });
  shopRoot.add(modal);

  const titleBar = new UIKit.Container({
    visibility: "visible",
    width: "100%",
    height: 50,
    justifyContent: "space-between",
    alignItems: "center"
  });
  modal.add(titleBar);

  const title = new UIKit.Text({
    visibility: "visible",
    text: "Shop",
    fontSize: 28,
    color: "#d4af37"
  });
  titleBar.add(title);

  const closeBtn = new UIKit.Container({
    visibility: "visible",
    width: 40,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#cc0000",
    opacity: 1,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
  });
  const closeText = new UIKit.Text({
    visibility: "visible",
    text: "X",
    fontSize: 20,
    color: "#ffffff"
  });
  closeBtn.add(closeText);
  closeBtn.setProperties({
    hover: { backgroundColor: "#ff0000" },
    onClick: () => {
      EventBus.instance.send("wai_openShop", false);
    },
  });
  titleBar.add(closeBtn);

  const tabContainer = new UIKit.Container({
    visibility: "visible",
    width: "100%",
    height: 50,
    gap: 10
  });
  modal.add(tabContainer);

  honorTab = new UIKit.Container({
    visibility: "visible",
    width: 150,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#d4af37",
    opacity: 1,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer"
  });
  const honorTabText = new UIKit.Text({
    visibility: "visible",
    text: "Honor",
    fontSize: 18,
    color: "#000000"
  });
  honorTab.add(honorTabText);
  honorTab.setProperties({
    hover: { opacity: 0.8 },
    onClick: () => {
      currentTab = "honor";
      renderItems();
    }
  });

  tabContainer.add(honorTab);

  conquestTab = new UIKit.Container({
    visibility: "visible",
    width: 150,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#555555",
    opacity: 1,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer"
  });

  const conquestTabText = new UIKit.Text({
    visibility: "visible",
    text: "Conquest",
    fontSize: 18,
    color: "#ffffff"
  });
  conquestTab.add(conquestTabText);
  conquestTab.setProperties({
    hover: { opacity: 0.8 },
    onClick: () => {
      currentTab = "conquest";
      renderItems();
    }
  });
  tabContainer.add(conquestTab);

  itemsContainer = new UIKit.Container({
    visibility: "visible",
    width: "100%",
    height: 350,
    flexDirection: "column",
    gap: 10,
    overflow: "scroll"
  });
  modal.add(itemsContainer);

  renderItems();

  registeredEvents.push(EventBus.instance.subscribe("wai_openShop", this.openShopEvent.bind(this)));
};

function renderItems() {
  while (itemsContainer.children.length > 0) {
    itemsContainer.remove(itemsContainer.children[0]);
  }

  honorTab.setProperties({
    backgroundColor: currentTab === "honor" ? "#d4af37" : "#555555"
  });
  conquestTab.setProperties({
    backgroundColor: currentTab === "conquest" ? "#d4af37" : "#555555"
  });

  if (currentTab === "honor") {
    renderHonorItems();
  } else {
    renderConquestItems();
  }
}

function renderHonorItems() {
  const playerHonor = erth.store.get("wai_honor") || 0;
  const gear = erth.store.get("wai_gear") || { weapon: 0, armor: 0, trinket: 0 };

  for (const slot in GEAR_TIERS) {
    const tiers = GEAR_TIERS[slot];
    const currentTier = gear[slot] || 0;

    const slotContainer = new UIKit.Container({
      visibility: "visible",
      width: "100%",
      height: 80,
      backgroundColor: "#2a2a2a",
      opacity: 1,
      borderRadius: 4,
      padding: 10,
      flexDirection: "column",
      gap: 5
    });
    itemsContainer.add(slotContainer);

    const slotTitle = new UIKit.Text({
      visibility: "visible",
      text: slot.toUpperCase(),
      fontSize: 16,
      color: "#d4af37"
    });
    slotContainer.add(slotTitle);

    const tierRow = new UIKit.Container({
      visibility: "visible",
      width: "100%",
      height: 35,
      gap: 10
    });
    slotContainer.add(tierRow);

    for (const tier of tiers) {
      const isPurchased = currentTier >= tier.tier;
      const canAfford = playerHonor >= tier.cost;

      const tierBtn = new UIKit.Container({
        visibility: "visible",
        width: "50%",
        height: 35,
        borderRadius: 4,
        backgroundColor: isPurchased ? "#00aa00" : (canAfford ? "#d4af37" : "#555555"),
        opacity: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 5,
        flexDirection: "column",
        cursor: "pointer",
        hover: { opacity: 0.8 },
      });

      const tierName = new UIKit.Text({
        visibility: "visible",
        text: tier.name,
        fontSize: 12,
        color: "#ffffff"
      });
      tierBtn.add(tierName);

      const statName = slot === "weapon" ? "DMG" : (slot === "armor" ? "ARM" : "HP");
      const tierCost = new UIKit.Text({
        visibility: "visible",
        text: isPurchased ? `+${tier.stat} ${statName}` : `${tier.cost} H`,
        fontSize: 10,
        color: "#ffffff"
      });
      tierBtn.add(tierCost);

      if (!isPurchased) {
        if (canAfford) {
          tierBtn.setProperties({
            onClick: () => {
              purchaseGear(slot, tier.tier, tier.cost, tier.stat);
            }
          });
        } else {
          let _buyTimeout = undefined;
          tierBtn.setProperties({
            onClick: () => {
              tierBtn.setProperties({ backgroundColor: "#ff0000", opacity: 0.8 });

              if (_buyTimeout) clearTimeout(_buyTimeout);
              _buyTimeout = setTimeout(() => {
                tierBtn.setProperties({ backgroundColor: "#555555", opacity: 1 });
              }, 500);
            }
          });
        }
      }

      tierRow.add(tierBtn);
    }
  }
}

function renderConquestItems() {
  const playerConquest = erth.store.get("wai_conquest") || 0;
  const upgrades = erth.store.get("wai_conquestUpgrades") || {};

  for (const upgrade of CONQUEST_UPGRADES) {
    const isPurchased = upgrades[upgrade.id];
    const canAfford = playerConquest >= upgrade.cost;

    const itemRow = new UIKit.Container({
      visibility: "visible",
      width: "100%",
      height: 70,
      backgroundColor: "#2a2a2a",
      opacity: 1,
      borderRadius: 4,
      padding: 10,
      justifyContent: "space-between",
      alignItems: "center",
    });
    itemsContainer.add(itemRow);

    const infoContainer = new UIKit.Container({
      visibility: "visible",
      flexDirection: "column",
      gap: 5
    });
    itemRow.add(infoContainer);

    const upgradeName = new UIKit.Text({
      visibility: "visible",
      text: upgrade.name,
      fontSize: 16,
      color: "#d4af37"
    });
    infoContainer.add(upgradeName);

    const upgradeDesc = new UIKit.Text({
      visibility: "visible",
      text: upgrade.desc,
      fontSize: 12,
      color: "#aaaaaa"
    });
    infoContainer.add(upgradeDesc);

    const buyBtn = new UIKit.Container({
      visibility: "visible",
      width: 120,
      height: 40,
      borderRadius: 4,
      backgroundColor: isPurchased ? "#00aa00" : (canAfford ? "#d4af37" : "#555555"),
      opacity: 1,
      justifyContent: "center",
      alignItems: "center",
      cursor: "pointer",
      hover: { opacity: 0.8 },
    });

    const btnText = new UIKit.Text({
      visibility: "visible",
      text: isPurchased ? "Owned" : `${upgrade.cost} C`,
      fontSize: 14,
      color: "#ffffff"
    });
    buyBtn.add(btnText);

    if (!isPurchased) {
      if (canAfford) {
        buyBtn.setProperties({
          onClick: () => {
            purchaseConquestUpgrade(upgrade.id, upgrade.cost);
          }
        });
      } else {
        let _buyTimeout = undefined;
        buyBtn.setProperties({
          onClick: () => {
            buyBtn.setProperties({ backgroundColor: "#ff0000", opacity: 0.8 });

            if (_buyTimeout) clearTimeout(_buyTimeout);
            _buyTimeout = setTimeout(() => {
              buyBtn.setProperties({ backgroundColor: "#555555", opacity: 1 });
            }, 500);
          }
        });
      }
    }

    itemRow.add(buyBtn);
  }
}

function purchaseGear(slot, tier, cost, stat) {
  const currentHonor = erth.store.get("wai_honor") || 0;
  if (currentHonor >= cost) {
    erth.store.set("wai_honor", currentHonor - cost);

    const gear = erth.store.get("wai_gear") || { weapon: 0, armor: 0, trinket: 0 };
    gear[slot] = tier;
    erth.store.set("wai_gear", gear);

    renderItems();
    updateBackend();
  }
}

function purchaseConquestUpgrade(id, cost) {
  const currentConquest = erth.store.get("wai_conquest") || 0;
  if (currentConquest >= cost) {
    erth.store.set("wai_conquest", currentConquest - cost);

    const upgrades = erth.store.get("wai_conquestUpgrades") || {};
    upgrades[id] = true;
    erth.store.set("wai_conquestUpgrades", upgrades);

    renderItems();
    updateBackend();
  }
}

let isShopOpen = false;
this.openShopEvent = function (event, data) {
  //const shouldOpen = data.open;
  isShopOpen = data ? data : !isShopOpen;
  if (isShopOpen && shopRoot) {
    shopRoot.setProperties({ visibility: "visible" });
    renderItems();
  } else if (!isShopOpen && shopRoot) {
    shopRoot.setProperties({ visibility: "hidden" });
  }
}

this.update = function () {
};

this.dispose = function () {
  if (shopRoot) {
    UIKitPointerEvents.deinitialize();
    shopRoot.parent.remove(shopRoot);
    shopRoot = null;
  }
  this.removeEventListener();
};

this.removeEventListener = function () {
  for (const e of registeredEvents) {
    EventBus.instance.unsubscribe(e);
  }
}

function updateBackend() {
  const honor = erth.store.get("wai_honor");
  const conquest = erth.store.get("wai_conquest");
  const gear = erth.store.get("wai_gear");
  const conquestUpgrades = erth.store.get("wai_conquestUpgrades");

  const resourceData = {
    metadata: {
      honor: honor,
      conquest: conquest,
      gear: gear,
      conquestUpgrades: conquestUpgrades,
    },
  };

  sendToBackend("api:gameProgress:update", resourceData,
    function (response) {
      if (!response.success) {
        console.error("[WAI] Failed to update the shop purchase. Reason:", response.message);
        return;
      } else {
        console.warn("[WAI] Shop purchase updated:", { honor, conquest, gear, conquestUpgrades });
        return;
      }
    }
  );
}

function sendToBackend(action, payload, cb) {
  const send = getSendWs();
  if (!send) {
    if (cb) cb({ success: false });
    return;
  }
  send(action, payload || {}, cb || function () { });
}

function getSendWs() {
  if (game?.player?.userData?.sendWsMessage) return game.player.userData.sendWsMessage;
  if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
  return null;
}