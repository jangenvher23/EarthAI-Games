const dailyQuestMainHtml = `
  <div id="daily-quest" class="daily-quest-window">
    <section class="header">
      <section class="refresh-timer">
        <span class="text">New Quests in</span>
        <svg class="timer-icon" viewBox="0 0 128 128">
          <path d="M52.2737 21.5066C50.8809 21.5066 49.7477 21.0416 48.8742 20.1115C48.0007 19.1823 47.5639 18.0369 47.5639 16.6754C47.5639 15.3147 48.0007 14.1953 48.8742 13.3172C49.7477 12.4391 50.8809 12 52.2737 12H75.6118C77.0054 12 78.1385 12.4387 79.0113 13.316C79.8848 14.1934 80.3216 15.3269 80.3216 16.7167C80.3216 18.0774 79.8848 19.2159 79.0113 20.1322C78.1385 21.0485 77.0054 21.5066 75.6118 21.5066H52.2737ZM63.9382 75.1101C65.2683 75.1101 66.3843 74.66 67.2861 73.7597C68.1879 72.8595 68.6388 71.7443 68.6388 70.4141V53.2335C68.6388 51.9033 68.189 50.7881 67.2895 49.8878C66.3908 48.9876 65.2767 48.5374 63.9473 48.5374C62.6179 48.5374 61.5019 48.9876 60.5994 49.8878C59.6976 50.7881 59.2467 51.9033 59.2467 53.2335V70.4141C59.2467 71.7443 59.6965 72.8595 60.596 73.7597C61.4947 74.66 62.6088 75.1101 63.9382 75.1101ZM63.9164 116C57.7894 116 52.0557 114.842 46.7152 112.525C41.3747 110.208 36.7065 107.058 32.7107 103.076C28.7156 99.0928 25.5727 94.4341 23.2819 89.0997C20.9912 83.7661 19.8458 78.0392 19.8458 71.9191C19.8458 65.7998 20.9946 60.0695 23.2923 54.7282C25.5899 49.3862 28.7362 44.7104 32.7313 40.7008C36.7271 36.692 41.3953 33.5216 46.7358 31.1896C52.0763 28.8576 57.8119 27.6916 63.9427 27.6916C69.2115 27.6916 74.1748 28.5316 78.8326 30.2115C83.4905 31.8913 87.6138 34.2966 91.2027 37.4273L94.7533 33.8767C95.746 32.884 96.8913 32.3877 98.1894 32.3877C99.4875 32.3877 100.633 32.9031 101.626 33.9339C102.618 34.9648 103.115 36.1292 103.115 37.4273C103.115 38.7254 102.618 39.8708 101.626 40.8634L98.1894 44.2996C101.015 47.5066 103.382 51.3627 105.291 55.8678C107.2 60.373 108.154 65.7181 108.154 71.9031C108.154 78.0392 106.994 83.7814 104.672 89.1295C102.351 94.4777 99.187 99.1382 95.1805 103.111C91.174 107.083 86.4933 110.224 81.1382 112.534C75.7832 114.845 70.0426 116 63.9164 116Z" fill="#F7F0E7" />
        </svg>
        <span class="time">3m 23s</span>
      </section>
      <div class="close-btn btn">
        <svg viewBox="0 0 128 128" fill="none">
          <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8" />
        </svg>
      </div>
    </section>

    <section class="body">
      <div class="quest-item-list">
        <section class="item-list">
			<!-- dailyQuestItem goes here -->
        </section>
        <section class="reward-details">
          <div class="reward-box">
            <div class="details">
              <span class="reward-info">+2 Seed Packs</span>
              <span class="reward-reminder incomplete">Complete all 3 quests to claim</span>
            </div>
            <div id="claim-button" class="btn">
              <span id="claim-text"> CLAIM </span>
            </div>
          </div>
        </section>
      </div>
    </section>
  </div>
`
const dailyQuestStyle = `
#ui-daily-quest {
  display: flex;
  position: absolute;
  justify-content: center;
  align-items: center;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 820px;
  height: 720px;
}

.daily-quest-window[data-mode="default"] {
  box-shadow: 0px 4px 0px 2px #1f171440;
}

.daily-quest-window {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  font-family: var(--default-font-family);
  box-sizing: border-box;
  font-size: var(--default-font-size);
  pointer-events: all;
  border-radius: 28px;

  .header {
    display: flex;
    flex-direction: row;
    height: 96px;
    width: 100%;
    align-items: center;
    padding: 20px;
    box-sizing: border-box;
    column-gap: 12px;
  }
  
  .header[data-mode="default"] {
    background: var(--Shops-Green-600, #358747);
    border-top-left-radius: 28px;
    border-top-right-radius: 28px;
    border: 2px solid var(--Shops-Green-800, #1a4424);
    border-bottom: none;
  }

  .body {
    width: 100%;
    height: 624px;
    padding: 32px;
    box-sizing: border-box;
  }

  .body[data-mode="default"] {
    background: var(--Shops-Brown-600, #683f26);
    border-bottom-left-radius: 28px;
    border-bottom-right-radius: 28px;
    border: 2px solid var(--Shops-Brown-700, #4e2f1c);
    border-top: none;
  }

  .refresh-timer[data-mode="journal"] {
    justify-content: center;
  }

  .refresh-timer {
    display: flex;
    flex: 1;
    height: 48px;
    font-weight: 700;
    font-size: 40px;
    color: var(--brown-100);
    column-gap: 7px;
    align-items: center;
    line-height: 100%;
    paint-order: stroke fill;

    .text {
      font-family: var(--default-font-family);
      letter-spacing: 2px;
      text-align: center;
      -webkit-text-stroke: 5px #1a4424;
    }

    .timer-icon {
      width: 40px;
      height: 40px;
      stroke: #1a4424;
      stroke-width: 14;
    }

    .time {
      font-weight: bold;
      font-family: var(--default-font-family);
      -webkit-text-stroke: 5px #1a4424;
    }
  }

.btn {
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 24px;
}

.disabled-btn {
  opacity: 50%;
}

.btn:hover {
  cursor: pointer;
}

.disabled-btn:hover {
  cursor: auto;
}

.hidden-btn {
	display: none;
}

.close-btn[data-mode="default"] {
  display: flex;
}

.close-btn[data-mode="journal"] {
  display: none;
}

.close-btn {
  
  justify-content: center;
  align-items: center;
  height: 56px;
  width: 56px;
  background: var(--red-gradient);
  cursor: pointer;
  border: 2px solid var(--Red-600, #a2453a);
  border-radius: 16px;
  box-shadow: var(--button-shadows-red);
  color: var(--brown-100);
  z-index: 1;
  padding: 6px;
  box-sizing: border-box;
}

.close-btn svg {
  width: 40px;
  height: 40px;
  display: block;
}

.quest-item-list {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  flex: 1;
  row-gap: 12px;

  .item-list {
    display: flex;
    flex-direction: column;
    row-gap: 8px;
    overflow-y: auto;
    height: 100%;
  }
}

.quest-item {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  background: var(--Shops-Brown-800, #342013);
  border-width: solid 2px var(--Shops-Brown-800, #342013);
  justify-content: center;
  height: 122px;
  width: 100%;
  box-sizing: border-box;
  border-radius: 8px;

  .item-info {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 112px;
    column-gap: 24px;
    cursor: pointer;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 12px;

    .details {
      display: flex;
      flex-direction: column;
      row-gap: 12px;
      height: 100%;
      width: 97%;
      align-items: flex-start;
      flex-grow: 0;
      box-sizing: border-box;
      justify-content: center;

      .quest-name {
        display: flex;
        align-items: center;
        color: var(--brown-100);
        text-shadow: var(--text-outline);
        font-weight: 700;
        font-size: 32px;
        width: 100%;
        font-family: var(--default-font-family);
      }

      .progress-bar {
        display: flex;
        position: relative;
        background: #79342c;
        justify-content: flex-start;
        border-radius: 8px;
        align-content: center;
        padding: 3 4px;
        height: 40px;
        width: 100%;

        .progress-value {
          border-radius: 8px;
          background: #8dc130;
          height: 40px;
          width: 50%;
        }

        .progress-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--default-font-family);
          font-weight: 700;
          font-size: 28px;
          color: var(--brown-100);
          text-shadow: var(--text-outline);
        }
      }
    }
  }
}

.reward-details {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  background: var(--Shops-Brown-800, #342013);
  border-width: solid 2px var(--Shops-Brown-800, #342013);
  justify-content: center;
  height: 130px;
  width: 100%;
  box-sizing: border-box;
  border-radius: 8px;
  padding: 16px 28px;
  
  .reward-box {
    display: flex;
    flex-direction: row;
    row-gap: 0px;
    height: 100%;
    width: 100%;
    align-items: center;
    flex-grow: 0;
    box-sizing: border-box;
    justify-content: space-between;
    
    .details {
      display: flex;
      flex-direction: column;
      
      .reward-info {
        display: flex;
        align-items: left;
        color: var(--brown-100);
        text-shadow: var(--text-outline);
        font-weight: 700;
        font-size: 32px;
        width: 100%;
        height: 48px;
        font-family: var(--default-font-family);
      }
      .reward-reminder {
        display: flex;
        align-items: left;
        text-shadow: var(--text-outline);
        font-weight: 700;
        font-size: 24px;
        width: 100%;
        height: 32px;
        font-family: var(--default-font-family);
      }
	  .reward-reminder.incomplete {
	  	color: #E06457;
		display: flex;
	  }
	  .reward-reminder.unclaimed {
	  	display: none;
	  }
	  .reward-reminder.claimed {
	    color: #8DC130;
	  	display: flex;
	  }
    }
    #claim-button {
      background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
      box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
      -webkit-text-stroke: 5px #358747;
      paint-order: var(--paint-fill-outer-stroke);
      border: 4px solid var(--Shops-Green-600, #358747);
      border-bottom: none;
      border-radius: 24px;
      width: 200px;
      height: 56px;
    }
    #claim-text {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--brown-100);
      text-shadow: var(--text-outline);
      font-weight: 700;
      font-size: 32px;
      width: 100%;
      height: 38px;
      font-family: var(--default-font-family);
    }
  }
}
`
const dailyQuestItem = `
<section class="item-info">
	<div id="quest-01" class="details">
		<span class="quest-name">Daily_Quest_Info_000</span>
		<div class="progress-bar">
			<div class="progress-value"></div>
			<span class="progress-text"> 0% </span>
		</div>
	</div>
</section>
`
const dailyQuestUi = {
  root: undefined,
  main: undefined,
  header: undefined,
  body: undefined,
  questListParent: undefined,
  quests: [], // array of { text, barValue, barText }
  claimBtn: undefined,
  rewardReminder: undefined,
  refreshTimer: {
    main: undefined,
    text: undefined,
    time: undefined,
  },
  closeBtn: undefined,
}

const INCOMPLETE_TEXT = "Complete all 3 quests to claim";
const CLAIMED_TEXT = "Claimed! Check back tomorrow for more quests";
let player;
let inputManager;

const gameLoopKey = "dailyQuest-loop";

let dailyQuestId;
let dailyQuestOpen = false;
let dailyQuestData;
let dailyQuestInitialized = false;

let toggleInput = false;
let currentMode = 'none';
// AUDIO
let buyItemAudio;
let softTransactionAudio;
let buttonClickAudio;
let openUiAudio;
let closeAudio;

globalThis.quest = {
  earnPlayCoin: false,
  harvestCrop: false,
  plantSeed: false
}

this.init = function (_game) {
  player = _game.player;
  inputManager = _game.inputManager;
}

this.onStart = function () {
  dailyQuestOpen = false;
  globalThis.gameLoops.set(gameLoopKey, gameLoop);

  globalThis.quest = {
    earnPlayCoin: false,
    harvestCrop: false,
    plantSeed: false
  };

  setEventListeners();
  loadAudio();
}
this.onStop = function () {
  globalThis.gameLoops.delete(gameLoopKey);
  removeEventListeners();
}

function gameLoop() {

  if (!dailyQuestUi.main) return;
  if (!dailyQuestOpen) return;

  const timer = calculateRefreshTimer();
  if (dailyQuestUi.refreshTimer.time.textContent === timer) return;
  dailyQuestUi.refreshTimer.time.textContent = timer;

}

function setEventListeners() {
  EventBus.instance.subscribe("display-daily-quest", showDailyQuest);
  EventBus.instance.subscribe("login.success", onLoginSuccess);
}
function removeEventListeners() {
  EventBus.instance.unsubscribe("display-daily-quest", showDailyQuest);
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
}

function drawUI() {
  const element = document.createElement('div');
  element.id = "ui-daily-quest";
  element.classList.add("hud");
  element.classList.add("modal");
  element.innerHTML = dailyQuestMainHtml;

  dailyQuestUi.root = element;
  dailyQuestUi.main = element.querySelector("#daily-quest");
  dailyQuestUi.main.addEventListener("pointerenter", () => {
    globalThis.hoverUi = dailyQuestUi.main.id;
  });
  dailyQuestUi.main.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });

  dailyQuestUi.header = dailyQuestUi.main.querySelector(".header");
  dailyQuestUi.body = dailyQuestUi.main.querySelector(".body");

  dailyQuestUi.rewardReminder = dailyQuestUi.main.querySelector(".reward-reminder.incomplete");
  dailyQuestUi.claimBtn = dailyQuestUi.main.querySelector("#claim-button");

  dailyQuestUi.questListParent = dailyQuestUi.main.querySelector(".item-list");
  dailyQuestUi.quests = createQuestItems();

  dailyQuestUi.refreshTimer.main = dailyQuestUi.main.querySelector(".refresh-timer");
  dailyQuestUi.refreshTimer.text = dailyQuestUi.refreshTimer.main.querySelector(".text");
  dailyQuestUi.refreshTimer.time = dailyQuestUi.refreshTimer.main.querySelector(".time");

  dailyQuestUi.closeBtn = dailyQuestUi.main.querySelector(".close-btn");
  dailyQuestUi.closeBtn.addEventListener("click", onCloseBtnClicked);

  globalThis.registerHudElement('ui-daily-quest', element, { isHorizontalCentered: true, isVerticalCentered: true, anchor: "left top" });

  const style = document.createElement("style");
  style.id = "daily-quest-style";
  style.textContent = dailyQuestStyle;
  document.head.appendChild(style);

  toggleDailyQuestUI(false);
  toggleInput = true;
  dailyQuestInitialized = true;
}

function createQuestItems() {
  const quests = [];

  // Reset the Items List children
  dailyQuestUi.questListParent.replaceChildren();
  quests.length = 0;

  for (const [key, value] of Object.entries(dailyQuestData.list)) {
    const item = document.createElement("section");
    item.classList.add("quest-item");
    item.innerHTML = dailyQuestItem;
    item.setAttribute("id", value?.questId);
    const quest = {
      text: item.querySelector('.quest-name'),
      barValue: item.querySelector('.progress-bar').querySelector('.progress-value'),
      barText: item.querySelector('.progress-bar').querySelector('.progress-text')
    }
    quest.text.textContent = value?.description;

    const progress = dailyQuestData.isCompleted ? value.targetCount : (value?.progress ?? 0);
    const questComplete = progress >= value.targetCount;
    const progressText = questComplete ? 'Completed!' : `${progress}/${value.targetCount}`;
    quest.barValue.style.width = `${(progress / value.targetCount) * 100}%`;
    quest.barText.textContent = progressText;

    dailyQuestUi.questListParent.appendChild(item);
    quests.push(quest);
  }

  return quests;
}

function onCloseBtnClicked() {
  toggleDailyQuestUI(false);
}

function onClaimBtnClicked() {
  fetchReward();
}

function toggleDailyQuestUI(toggle) {
  if (dailyQuestUi.main)
    dailyQuestUi.main.style.display = toggle ? "flex" : "none";
  if (!toggle && toggle !== dailyQuestOpen) {
    closeAudio?.stop();
    closeAudio?.play();
  } else {
    openUiAudio?.stop();
    openUiAudio?.play();
  }

  dailyQuestOpen = toggle;
  if (currentMode === "default") EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 1 });

  if (!toggleInput) return;
  if (!toggle) {
    dailyQuestId = undefined;
    inputManager.resume();
    globalThis.blockHotbarKeys = false;
    globalThis.blockItem = false;
    EventBus.instance.send("touchControls:enable");
    globalThis.canInteract = true;
  } else {
    inputManager.pause();
    globalThis.blockHotbarKeys = true;
    globalThis.blockItem = true;
    EventBus.instance.send("touchControls:disable");
    globalThis.canInteract = false;
  }


}

function showDailyQuest(event, data) {
  const { toggle, mode } = data;

  if (toggle) {
    let parent = data.parent;
    setMode(mode);

    if (!parent) parent = dailyQuestUi.root;
    if (dailyQuestUi.main.parentNode !== parent) parent.appendChild(dailyQuestUi.main);
    fetchClientUserDailyQuest(onDailyQuestReceived);
  } else {
    toggleDailyQuestUI(false);
  }
}

function assignDataToDailyQuestData(data) {
  dailyQuestData = data;
}

function onDailyQuestReceived(response) {
  assignDataToDailyQuestData(response.data);

  if (!dailyQuestInitialized) {
    drawUI();
  } else {
    dailyQuestUi.quests = createQuestItems();
  }

  dailyQuestUi.refreshTimer.time.textContent = calculateRefreshTimer();

  updateRewardBox();
  toggleDailyQuestUI(true);
}

function updateRewardBox() {

  const rewardReminder = dailyQuestUi.rewardReminder;
  const claimBtn = dailyQuestUi.claimBtn;
  if (dailyQuestData.isCompleted) {
    if (dailyQuestData.isClaimed) {
      rewardReminder.textContent = CLAIMED_TEXT;
      rewardReminder.classList.remove("incomplete");
      rewardReminder.classList.remove("unclaimed");
      rewardReminder.classList.add("claimed");
      claimBtn.classList.add('hidden-btn');
      claimBtn.removeEventListener("click", onClaimBtnClicked);
      EventBus.instance.send('toggle-exclamation-icon', { tab: 'dailyQuest', enable: false });
    } else {
      rewardReminder.classList.remove("incomplete");
      rewardReminder.classList.add("unclaimed");
      rewardReminder.classList.remove("claimed");
      claimBtn.classList.remove('disabled-btn');
      claimBtn.classList.remove('hidden-btn');
      claimBtn.removeEventListener("click", onClaimBtnClicked);
      claimBtn.addEventListener("click", onClaimBtnClicked);
      EventBus.instance.send('toggle-exclamation-icon', { tab: 'dailyQuest', enable: true });
    }
  } else {
    if (rewardReminder.textContent !== INCOMPLETE_TEXT) {
      rewardReminder.textContent = INCOMPLETE_TEXT;
      rewardReminder.classList.remove("incomplete");
      rewardReminder.classList.remove("unclaimed");
      rewardReminder.classList.add("claimed");
    }

    claimBtn.classList.remove('hidden-btn');
    claimBtn.classList.add('disabled-btn');
    claimBtn.removeEventListener("click", onClaimBtnClicked);
  }

}

function onRewardReceived(response) {
  if (!response.data) return;
  dailyQuestData = response.data.questData;
  globalThis.updateUserWholeInventory(response.data.inventory);

  const reward = {
    id: 'PACK0001',
    source: undefined,
    icon: undefined,
    item: 'Seed Pack',
    count: 2
  }

  updateRewardBox();
  EventBus.instance.send("show-item-get-notif", reward);
}

function calculateRefreshTimer() {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0);

  return globalThis.getRemainingTimeInHours(now.getTime() / 1000, next / 1000);
}

function setMode(mode) {
  if (currentMode === mode) return;

  currentMode = mode;
  dailyQuestUi.main.dataset.mode = mode;
  dailyQuestUi.header.dataset.mode = mode;
  dailyQuestUi.body.dataset.mode = mode;
  dailyQuestUi.refreshTimer.main.dataset.mode = mode;
  dailyQuestUi.closeBtn.dataset.mode = mode;
}

function onLoginSuccess(event, data) {
  fetchClientUserDailyQuest((response) => {
    dailyQuestData = response.data
    if (!dailyQuestData) {
      console.warn('[QUEST] Daily Quest data is empty...');
      return;
    }

    for (const [key, value] of Object.entries(dailyQuestData.list)) {
      switch (value.action) {
        case 'earn-playcoin':
          globalThis.quest.earnPlayCoin = true;
          break;
        case 'harvest-crop':
          globalThis.quest.harvestCrop = true;
          break;
        case 'plant-seed':
          globalThis.quest.plantSeed = true;
          break;
      }
    }

    EventBus.instance.send("quest:start", { type: 'daily', questData: dailyQuestData });
    drawUI();
    updateRewardBox();
  });

}

function fetchClientUserDailyQuest(onResponseReceived = () => { }) {
  player.userData.sendWsMessage("api:dailyQuestList:getOrUpdate", {}, onResponseReceived);
}

function fetchReward() {
  player.userData.sendWsMessage("api:dailyQuest:reward", {}, onRewardReceived);
}

async function loadAudio() {
  const [
    buyItem,
    softTransaction,
    buttonClick,
    openUi,
    close
  ] = await Promise.all([
    globalThis.loadSound("SFX_BUY_ITEM", "Money Prize", "sfx", false),
    globalThis.loadSound("SFX_SOFT_TRANSACTION", "Soft Transaction", "sfx", false),
    globalThis.loadSound("SFX_BUTTON_CLICK_SHOP", "UI_2_3", "sfx", false),
    globalThis.loadSound("SFX_OPEN_UI_SHOP", "UI_2_4", "sfx", false),
    globalThis.loadSound("SFX_CLOSE_UI_SHOP", "UI_1_2", "sfx", false),
  ]);

  buyItemAudio = buyItem;
  softTransactionAudio = softTransaction;
  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}