let petInstanceId = '';
let game;
let object;
const petTick = `pet-tick-${Date.now + (Math.random() * 10000)}`;
this.init = function (_game) {
  game = _game;
}

this.onStart = function () {
  object = this.target;

  object.userData.icon = this.attributes.icon ?? '';
  setEventListeners();
}

function setEventListeners() {
  object.addEventListener('pet.on-placed', onPlaced);
  object.addEventListener('pet:addFood', addFood);
}

this.onStop = function () {
  globalThis.gameLoops.delete(petTick);
  removeEventListeners();
}

function removeEventListeners() {
  object.removeEventListener('pet.on-placed', onPlaced);
  object.removeEventListener('pet:addFood', addFood);
}

function onPlaced(data) {
  petInstanceId = object.userData._id ?? undefined;
  globalThis.gameLoops.set(petTick, onPetTick);

  const elapsedTime = Date.now() - data.petData.lastUpdated;
  assignAge(data.petData.age);
  assignExp(data.petData.exp);
  //exp = data.petData.exp;

  assignTotalFood(data.petData.totalFood);
  const food = data.petData.food;
  const foodReductionCount = (elapsedTime / 1000) / 2700;
  assignFood(reduceFood(food, totalFood * 0.05 * foodReductionCount));
  assignNormalizedExp(data.petData);
  //totalFood = data.petData.petTotalFood;
  object.removeEventListener('pet.on-placed', onPlaced);
}

let timeOnField = 0;
let age = 1;
let exp = 0;
let normalizedExp = 0;
let normalizedToNextAge = 0;
let food = 0;
let totalFood = 1000;
let willUpdate = false;
function onPetTick() {
  timeOnField++;

  if (timeOnField % 60 === 0) { // every minute
    const newExp = addExpBasedOnFood(food, exp);
    //exp = isNaN(newExp) ? exp : newExp;
    assignExp(newExp);
    willUpdate = true;
  }

  if (timeOnField % 2700 === 0) { // every 45 minutes ( 60 * 45 = 2700 )
    assignFood(reduceFood(food, totalFood * 0.05));
    willUpdate = true;
  }

  if (willUpdate) {
    const petData = {
      id: petInstanceId ?? object.userData._id,
      age: age,
      exp: exp,
      food: food
    }

    updatePetStatus(petData).then(result => {
      if (age != result.data.pet.age && !isNaN(age))
        assignAge(result.data.pet.age);


      assignNormalizedExp(result.data.pet);

      EventBus.instance.send('pet:dataChange', object);
      willUpdate = false;
    });

  }

  //console.log(`>>> Pet ${object.name}.${petInstanceId}, age: ${age}, exp: ${exp}, food: ${food}`);
}

function assignExp(petExp) {
  if (isNaN(petExp)) return;
  exp = petExp;
  object.userData.exp = petExp;
}

function assignNormalizedExp(data) {
  normalizedExp = isNaN(data.normalizedExp) ? 0 : data.normalizedExp;
  normalizedToNextAge = isNaN(data.normalizedToNextAge) ? 10000 : data.normalizedToNextAge;

  object.userData.normalizedExp = normalizedExp;
  object.userData.toNextAge = normalizedToNextAge;
}

function assignAge(petAge) {
  if (isNaN(petAge)) return;
  age = petAge;
  object.userData.age = petAge;
  object.dispatchEvent({ type: 'pet.ageChange' });
}

function assignFood(petFood) {
  if (isNaN(petFood)) return;
  food = petFood;
  object.userData.food = petFood;
}

function assignTotalFood(petTotalFood) {
  if (isNaN(petTotalFood)) return;
  totalFood = petTotalFood;
  object.userData.totalFood = petTotalFood;
}

const feedPetAction = 'feed-pet';

function addFood(data) {

  if (food >= totalFood) {
    EventBus.instance.send("show-announcement-notif", {
      id: `add-food-${petInstanceId}`,
      notif: `${object.name} is Full`,
      type: "update",
      isStackable: true
    });
    return;
  }

  const foodData = {
    name: data.food.itemData.name,
    mass: data.food.itemData.customData.mass,
    rarity: data.food.itemData.rarity
  }

  const actionData = {
    userId: globalThis.userModel._id,
    id: petInstanceId,
    inventoryItemId: data.inventoryItemId,
    foodData: foodData
  }

  const _data = {
    action: feedPetAction,
    actionData: actionData
  }

  performGameAction(_data).then((result) => {
    if (result.success) {
      if (result.data?.inventory) {
        globalThis.updateUserWholeInventory(result.data.inventory);
      }

      if ( result.data?.food ) {
        const foodPercentage = ((result.data?.food - food) / totalFood) * 100;
        EventBus.instance.send("show-announcement-notif", {
          id: `add-food-${petInstanceId}`,
          notif: `Fed ${foodData.name} to ${object.name} for ${foodPercentage.toFixed(2)}% hunger`,
          type: "update",
          isStackable: true
        });
        assignFood(result.data?.food);
        EventBus.instance.send('pet:dataChange', object);
      }
    }
  });


}

function reduceFood(petFood, value = 10) {
  return THREE.MathUtils.clamp(petFood - value, 0, 100_000);
}

function addExpBasedOnFood(petFood, petExp) {
  let value = 0;

  if (petFood > (totalFood * 0.60)) {
    value = 78;
  } else if (petFood > (totalFood * 0.30)) {
    value = 45;
  } else if (petFood >= (totalFood * 0.01)) {
    value = 20;
  }

  return addExp(petExp, value);
}

function addExp(petExp, value) {
  return petExp + value;
}

async function updatePetStatus() {
  const coopMode = await isCooperativeMode();
  const inviteCode = coopMode && game.multiplayerState ? await game.multiplayerState.getInviteCode() : null;

  return new Promise((resolve, reject) => {
    const data = {
      id: petInstanceId,
      age: age,
      exp: exp,
      food: food
    };
    
    if (coopMode && inviteCode) {
      data.inviteCode = inviteCode;
    }
    
    game.player.userData.sendWsMessage("api:farm:updatePet", data, (response) => {
      if (!response.success)
        console.error(response);

      resolve(response);
    })
  })
}

// Check coop mode
async function isCooperativeMode() {
  if (!game.multiplayerState) return false;
  try {
    const inviteCode = await game.multiplayerState.getInviteCode();
    if (!inviteCode) return false;

    const response = await new Promise((resolve) => {
      game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
        inviteCode: inviteCode
      }, (response) => {
        resolve(response);
      });
    });
    return response?.data?.isEnabled || false;
  } catch (error) {
    console.error('>>>[PetSystem] Error checking cooperative mode:', error);
    return false;
  }
}

async function performGameAction(body) {
  return new Promise((resolve, reject) => {
    game.player.userData.sendWsMessage("api:game:action", body, (response) => {
      if (!response.success) console.error(response);

      resolve(response);
    });
  });
}
