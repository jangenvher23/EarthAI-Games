const dailyQuestMap = new Map();
const npcQuestMap = new Map();

const dailyQuestList = {};

let player;
let checkQuestCompletion = false;
let delayUpdate;

this.init = function (_game) {
  player = _game.player;
}
this.onStart = function () {
  setupEventListeners();
}
this.onStop = function () {
  removeEventListeners();
}

function setupEventListeners() {
  EventBus.instance.subscribe("quest:start", onQuestStart);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("quest:start", onQuestStart);
  EventBus.instance.unsubscribe("quest:onProgress", onQuestProgress);
}

function onQuestStart(event, data) {
  if (!data) return;
  const type = data.type;
  const questData = data.questData;
  switch (type) {
    case 'daily':
      deleteQuestListValues(type);
      for (const [key, value] of Object.entries(questData.list)) {
        dailyQuestMap.set(value.questId, { questId: value.questId, progress: value.progress ?? 0, targetCount: value.targetCount, description: value.description }); // value will also be used for updating quest in DB
        dailyQuestList[`${normalizedString(value.targetName)}:${normalizedString(value.action)}`] = value.questId;
      }
      break;
    case 'npc':
      npcQuestMap.set(questData.questId, { target: questData.target, progress: questData.progress ?? 0 });
      break;
  }

  EventBus.instance.subscribe("quest:onProgress", onQuestProgress);
}

function onQuestProgress(event, data) {

  if (data.progress <= 0) return;

  const targetName = data.targetName;
  const type = data.type;
  const questId = getQuestId(targetName, type);

  if (!questId) {
    console.warn(`[QUEST] Quest ID for "${targetName}:${type}" was not found`);
    return;
  }

  const quest = dailyQuestMap.get(questId);

  if (!quest) return;
  if (quest.progress >= quest.targetCount) return;

  quest.progress += data.progress;

  if (quest.progress < quest.targetCount) {
    EventBus.instance.send("show-quest-step", {
      id: "daily-quest",
      type: "update",
      name: quest.description,
      text: `[${quest.progress}/${quest.targetCount}]`,
    });
    
    checkQuestCompletion = false;
  } else {
    EventBus.instance.send("show-quest-step", {
      id: "daily-quest-complete",
      type: "complete",
      name: quest.description,
      text: `Complete!`,
      icon: "complete"
    });
    
    checkQuestCompletion = true;
  }

  const questData = {
    questId: questId,
    progress: data.progress,
  }
  updateUserDailyQuest(questData);

}

function getQuestId(name, type) {
  return dailyQuestList[`${normalizedString(name)}:${normalizedString(type)}`] || null;
}

function deleteQuestListValues(type) {
  switch (type) {
    case 'daily':
      for (let key in dailyQuestList) {
        delete dailyQuestList[key];
      }
      break;
    default:
      break;
  }
}

function normalizedString(str) {
  return str.replace(/\s+/g, "").toLowerCase();
}
function updateUserDailyQuest(questData) {
  player.userData.sendWsMessage("api:dailyQuest:update", { questData });

  if ( checkQuestCompletion ) {
    let isAllComplete = true;
    for ( const [key, value] of dailyQuestMap ) {
      if ( value.progress >= value.targetCount ) continue;
      isAllComplete = false;
      break;
    }

    if (isAllComplete) EventBus.instance.send('toggle-exclamation-icon', { tab: 'dailyQuest', enable: true });
  }

  checkQuestCompletion = false;
}