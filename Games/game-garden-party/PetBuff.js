//#region VARIABLES
let game;
let player;
let scene;
let spatialHashGridBehaviour;

let object;
let gameTick = 0;
let buffTick = 0;
let actionBuff = '';

// Activation Time: Time needed before the buff is called
let baseBuffActivationtime = 0;
let buffActivationtime = 0;

// Chance: For probabilities (10% chance)
let baseChance = 0;
let chance = 0;

// Stud: Distance, approximately 2.8 stud per meter
let baseStud = 0;
let stud = 0;

// SpeedRate: Used for increasing speed
let baseSpeedRate = 0;
let speedRate = 0;

// Multiplier: Used for increasing chances/probabilities as a multiplier (x2 chance)
let baseMultiplier = 0;
let multiplier;

let buffDuration = 0;

let detectionSphere;

let cropTargetName = [];
let buffModifier;
let action = () => { };
const modifyBuff = [];
const petBuffTick = `petBuff-tick-${Date.now + (Math.random() * 10000)}`;
//#endregion
this.init = function (_game) {
	game = _game;
	player = _game.player;
	scene = _game.scene;
}
this.onAdded = function () {
	object = this.target;

	actionBuff = this.attributes.actionBuff;

	baseBuffActivationtime = this.attributes.buffActivationtime;
	buffActivationtime = baseBuffActivationtime;

	baseChance = this.attributes.chance;
	chance = baseChance;

	baseStud = this.attributes.stud;
	stud = baseStud;

	baseSpeedRate = this.attributes.speedRate;
	speedRate = baseSpeedRate;
	speedRate /= 100;

	baseMultiplier = this.attributes.multiplier;
	multiplier = baseMultiplier;

	buffDuration = this.attributes.buffDuration;

	cropTargetName = this.attributes.cropTargetName;
	for (let i = 0; i < cropTargetName.length; i++) {
		cropTargetName[i] = cropTargetName[i].toLowerCase();
	}

	const spatialHashGridObject = scene.getObjectByName('Spatial Hash Grid');
	const spatialHashGridBehaviours = game.behaviorManager.getTargetBehaviorsById(spatialHashGridObject, "nico.spatialhashgrid");
    spatialHashGridBehaviour = spatialHashGridBehaviours[0]; 

	object.addEventListener('pet.on-placed', onPlaced);
	object.addEventListener('pet.ageChange', onAgeChange);
}

this.onRemoved = function () {
	object.removeEventListener('pet.on-placed', onPlaced);
	object.removeEventListener('pet.ageChange', onAgeChange);
	globalThis.gameLoops.delete(petBuffTick);

	const _id = object?.userData?._id;

	const petBuff = game?.player?.petBuff;
	if (petBuff?.refundChance)
		petBuff.refundChance = deleteMultiplierMap(game.player.petBuff.refundChanceMap, _id, petBuff?.refundChance);

  if (petBuff?.eggHatchMultiplier)
	  petBuff.eggHatchMultiplier = deleteMultiplierMap(petBuff.eggHatchMultiplierMap, _id, petBuff.eggHatchMultiplier);

  if (petBuff?.replantChance)
	  petBuff.replantChance = deleteChanceMap(petBuff.replantChanceMap, _id, petBuff.replantChance);

  if (petBuff?.replantArray)
	  petBuff.replantArray = deleteArrayMap(petBuff.replantArrayMap, _id, petBuff.replantArray);
	// Note: If there is a bug where some buff where not remove, try removing by calling ALL plants, instead of just the stored plants
	deleteGrowthMultiplierEntry(fastGrowthBuffedPlants, object.userData._id);

	game?.player?.petBuff?.variantChanceMultiplierMap?.delete(object);
}

function onPlaced(data) {
	globalThis.gameLoops.set(petBuffTick, onBuffTick);

	assignBuffProperties();

	getAgeBuffModifier().then(result => {
		if (result.success) {
			buffModifier = result.data.ageBuffModifier;
			onAgeChange(null);
		}

		console.log('>>> BUFF MODIFIER: ', buffModifier);
	});
}


function onBuffTick() {

	if (isVariant) {
		// Will get called once the action() in this.update is called
		// This is when the 'aura' of the pet will try to transform some plants into a variant (Gold, Rainbow, etc.)
		// i.e. this.update action() for variant-buff is just a trigger, while this is the main effect
		action();
		buffTick++;

		if (buffTick >= buffDuration) {
			isVariant = false;
			buffTick = 0;
		}
		return;
	}

}

let elapsedTime = 0;
this.update = function (deltaTime) {
	if (!isNapping) elapsedTime += deltaTime;
	if (elapsedTime >= buffActivationtime) {
		// call buff...
		action();
		elapsedTime = 0;
	}
}

function onAgeChange(data) {

	if (!buffModifier) return;

	const age = object.userData.age;
	let modifierIndex;

	if (age < 2) {
		if (actionBuff === ACTION_BUFF.BUFF_HATCH) {
			hatch();
		} else if (actionBuff === ACTION_BUFF.BUFF_REPLANT) {
			replant();
		} else if (actionBuff === ACTION_BUFF.BUFF_REFUND) {
			refund();
		}
		return;
	} else if (age <= 15) {
		modifierIndex = 0;
	} else if (age <= 25) {
		modifierIndex = 1;
	} else if (age <= 40) {
		modifierIndex = 2;
	} else if (age <= 50) {
		modifierIndex = 3;
	}

	modifyBuff.forEach(m => m(age, modifierIndex));

}

//#region BUFF MODIFIERS
function modifyActivationTimePerAge(age, modifierIndex) {
	buffActivationtime = baseBuffActivationtime - (age * buffModifier.time[modifierIndex]);
}

function modifyActivationChance(age, modifierIndex) {
	chance = baseChance + buffModifier.chance[modifierIndex];
}

function modifyActivationChancePerAge(age, modifierIndex) {
	chance = baseChance + (age * buffModifier.chance[modifierIndex]);
	if (actionBuff === ACTION_BUFF.BUFF_REPLANT) {
		replant();
	} else if (actionBuff === ACTION_BUFF.BUFF_REFUND) {
		refund();
	}
}

function modifyStud(age, modifierIndex) {
	stud = baseStud + buffModifier.stud[modifierIndex];
	detectionSphere.radius = stud * 0.28;
}

function modifySpeedRatePerAge(age, modifierIndex) {
	speedRate = baseSpeedRate + (age * buffModifier.speedRate[modifierIndex]);
	speedRate /= 100;
	if (actionBuff === ACTION_BUFF.BUFF_HATCH) {
		hatch();
	}
}

function modifyMultiplier(age, modifierIndex) {
	multiplier = baseMultiplier + buffModifier.speedRate[modifierIndex];
}

//#endregion

//#region ACTIONS
function eat() {
	const { target, parent } = findCrop();
	if (!target || !parent) {
		console.log(`[PET] ${object.name} didn't find any crop to sell...`);
		return;
	}
	parent.dispatchEvent({ type: 'action.harvest-crop', crop: target, sellImmediately: true, valueMultiplier: 1.5, seller: object });

	// remove crop then sell...
	EventBus.instance.send("show-item-get-notif", { id: `${parent}.${Date.now()}`, source: `${object.name} has eaten: `, icon: undefined, item: parent.name, count: 1 });
}

function dig() {
	const luck = chance / 100;
	if (Math.random() < luck) {
		//...dig
		console.log(`[PET] ${object.name} has dug and found a seed...`);
		const seedNumber = THREE.MathUtils.randInt(1, 20);
		const itemId = `SEED0${String(seedNumber).padStart(2, '0')}`;
		addSeedToInventory(itemId);
	}
}

let isNapping = false;
function nap() {
	console.log(`[PET] ${object.name} is napping...`);
	if (isNapping) return;
	//...play Animation Sleep
	object.dispatchEvent({ type: 'pet.playAction', action: 'sleep', duration: buffDuration });
	isNapping = true;
	// After 10 seconds, increase size of close new fruits (10 *studs) *0.28m per stud
	globalThis.rafDelay(buffDuration * 1000).then(() => {
		isNapping = false;
		const plants = scene.getObjectsByProperty('isPlant', true);

		if (plants.length < 1) {
			console.log(`[PET] No new plant has increased. ${object.name} will roam again.`);
		} else {
			for (let i = 0; i < plants.length; i++) {
				const plant = plants[i];

				detectionSphere.center.copy(object.position);
				const isInsideSphere = detectionSphere.containsPoint(plant.position);

				if (!isInsideSphere) continue;

				console.log(`[PET] ${object.name} has increased the size of the new crop of the ${plant.name}`);
				plant.dispatchEvent({ type: 'plant.increaseSize', cIndex: -1, sizeIncrease: multiplier });
			}
		}

	});

}

function replant() {

	game.player.petBuff.replantChanceMap.set(object.userData._id, chance);

	let totalChance = 1;

	if (game.player.petBuff.replantChanceMap.size < 1) {
		totalChance = 0
	} else {
		for (const c of game.player.petBuff.replantChanceMap.values()) {
			totalChance += c;
		}
	}

	totalChance = THREE.MathUtils.clamp(totalChance, 0, 100);

	game.player.petBuff.replantChance = totalChance;
	console.log(`[PET] ${(game.player.petBuff.replantChance)}`);
	console.log(`[PET] ${object.name} has increased the replant chance by ${game.player.petBuff.replantChance}%`);

	// Set replantArray
	game.player.petBuff.replantArrayMap.set(object.userData._id, cropTargetName);
	const replantMap = game.player.petBuff.replantArrayMap;
	let plantArr = []
	for (let i = 0; i < replantMap.size; i++) {
		const iterator = replantMap.entries();
		const value = iterator.next().value[1];
		plantArr = plantArr.concat(value);
	}

	game.player.petBuff.replantArray = plantArr;

}

function hatch() {
	//...increase hatch speed
	const hatchMultiplier = speedRate;
	game.player.petBuff.eggHatchMultiplierMap.set(object.userData._id, hatchMultiplier);

	let totalMultiplier = 0;
	for (const m of game.player.petBuff.eggHatchMultiplierMap.values()) {
		totalMultiplier += m;
	}
	totalMultiplier += 1; // Basically: (0.25 + 0.25 + 0.25) + 1 = 1.75

	game.player.petBuff.eggHatchMultiplier = totalMultiplier;
	console.log(`[PET] ${(game.player.petBuff.eggHatchMultiplier)}`);
	console.log(`[PET] ${object.name} has increased the hatch speed by ${(game.player.petBuff.eggHatchMultiplier - 1) * 100}%`);
}

function refund() {
	//...increase refund multiplier
	const petBuff = player.petBuff;
	const refundChance = chance;
	petBuff.refundChanceMap.set(object.userData._id, refundChance);

	let totalMultiplier = 0;
	for (const m of petBuff.refundChanceMap.values()) {
		totalMultiplier += m;
	}

	petBuff.refundChance = totalMultiplier;
	console.log(`[PET] ${(petBuff.refundChance)}`);
	console.log(`[PET] ${object.name} has increased the refund chance by ${petBuff.refundChance}%`);
}

let isVariant = false;
function variant() {
	isVariant = true;
	const plants = scene.getObjectsByProperty('isPlant', true);
	const petBuff = player.petBuff;

	if (plants.length < 1) return;

	for (let i = 0; i < plants.length; i++) {
		const plant = plants[i];

		detectionSphere.center.copy(object.position);
		const isInsideSphere = detectionSphere.containsPoint(plant.position);

		if (!isInsideSphere) continue;

		plant.dispatchEvent({ type: 'plant.increaseVariantChance', pet: object, multiplier: multiplier, distance: detectionSphere.radius });
	}
	petBuff.variantChanceMultiplierMap.set(object, { multiplier: multiplier, distance: detectionSphere.radius });
	console.log(`[PET] ${object.name} is increasing the chances of variant crop on nearby plants`);
	
}

let fastGrowthBuffedPlants = new Set();
const tempFastGrowthBuffedPlants = new Set();
let debugSphere;

function createDebuggerSphere() {
    if (debugSphere) return;

    const geometry = new THREE.SphereGeometry(1, 16, 16);
    const material = new THREE.MeshBasicMaterial({
        color: 0x00ff00,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });

    debugSphere = new THREE.Mesh(geometry, material);
    scene.add(debugSphere);
}

function fastgrowth() {
    detectionSphere.center.copy(object.position);
    detectionSphere.radius = stud * 0.28;

	//Added for debbuging the sphere radius ...
    // createDebugSphere();
    // if (debugSphere) {
    //     debugSphere.position.copy(object.position);
    //     debugSphere.scale.set(
    //         detectionSphere.radius,
    //         detectionSphere.radius,
    //         detectionSphere.radius
    //     );
    // }

    const nearbyPlants = spatialHashGridBehaviour.queryNeighbors(object.position, detectionSphere.radius);

    if (nearbyPlants.length < 1) {
        if (fastGrowthBuffedPlants.size < 1) return;
        deleteGrowthMultiplierEntry(fastGrowthBuffedPlants, object.userData._id);
        return;
    }
    
    for (let i = 0; i < nearbyPlants.length; i++) {
        const plant = nearbyPlants[i];
		if ( !plant?.isPlant ) continue;
        if (!detectionSphere.containsPoint(plant.position)) continue;

        plant.growthMultiplierMap.set(object.userData._id, multiplier);

        if (plant.recomputeGrowthMultiplier) {
            plant.recomputeGrowthMultiplier();
        }

        tempFastGrowthBuffedPlants.add(plant);
    }

    const toBeRemoved = [...fastGrowthBuffedPlants].filter(p => !tempFastGrowthBuffedPlants.has(p));
    deleteGrowthMultiplierEntry(new Set(toBeRemoved), object.userData._id);

    fastGrowthBuffedPlants = new Set(tempFastGrowthBuffedPlants);
    tempFastGrowthBuffedPlants.clear();
}


function water() {

	const nearbyPlants = spatialHashGridBehaviour.queryNeighbors(object.position, stud * 0.28);
	if ( nearbyPlants.length < 1 ) return;

	for (let i = 0; i < nearbyPlants.length; i++) {
		const plant = nearbyPlants[i];
		if ( !plant?.isPlant ) continue;

		detectionSphere.center.copy(object.position);
		const isInsideSphere = detectionSphere.containsPoint(plant.position);

		if (!isInsideSphere) continue;

		plant.dispatchEvent({
			type: "action.water-plant",
			inventoryItemId: undefined,
		});

	}
}

function polar() {

	const nearbyPlants = spatialHashGridBehaviour.queryNeighbors(object.position, stud * 0.28);
	if ( nearbyPlants.length < 1 ) return;

	for (let i = 0; i < nearbyPlants.length; i++) {
		const plant = nearbyPlants[i];
		if ( !plant?.isPlant ) continue;

		detectionSphere.center.copy(object.position);
		const isInsideSphere = detectionSphere.containsPoint(plant.position);

		if (!isInsideSphere) continue;
		
		plant.dispatchEvent( { type: 'weather.add-mutation', mutation: 'chilled', chance: chance / 100} );

	}
	
}

//#endregion

//#region ASSIGN BUFF
function assignBuffProperties() {

	action = () => { };
	modifyBuff.length = 0;

	switch (actionBuff) {
		case ACTION_BUFF.BUFF_EAT:
			action = eat;
			modifyBuff.push(modifyActivationTimePerAge);
			break;
		case ACTION_BUFF.BUFF_DIG:
			action = dig;
			modifyBuff.push(modifyActivationTimePerAge);
			modifyBuff.push(modifyActivationChance);
			break;
		case ACTION_BUFF.BUFF_NAP:
			action = nap;
			isNapping = false;
			detectionSphere = new THREE.Sphere(object.position.clone(), baseStud * 0.28);
			modifyBuff.push(modifyActivationTimePerAge);
			modifyBuff.push(modifyStud);
			break;
		case ACTION_BUFF.BUFF_HATCH:
			modifyBuff.push(modifySpeedRatePerAge);
			break;
		case ACTION_BUFF.BUFF_REPLANT:
			modifyBuff.push(modifyActivationChancePerAge);
			break;
		case ACTION_BUFF.BUFF_REFUND:
			modifyBuff.push(modifyActivationChancePerAge);
			break;
		case ACTION_BUFF.BUFF_VARIANT:
			action = variant;
			detectionSphere = new THREE.Sphere(object.position.clone(), baseStud * 0.28);
			modifyBuff.push(modifyActivationTimePerAge);
			modifyBuff.push(modifyStud);
			break;
		case ACTION_BUFF.BUFF_STAY:
			break;
		case ACTION_BUFF.BUFF_FASTGROWTH:
			action = fastgrowth;
			detectionSphere = new THREE.Sphere(object.position.clone(), baseStud * 0.28);
			modifyBuff.push(modifyMultiplier);
			modifyBuff.push(modifyStud);
			break;
		case ACTION_BUFF.BUFF_POLAR:
			action = polar;
			detectionSphere = new THREE.Sphere(object.position.clone(), baseStud * 0.28);
			modifyBuff.push(modifyActivationTimePerAge);
			modifyBuff.push(modifyActivationChance);
			break;
		case ACTION_BUFF.BUFF_WATER:
			action = water;
			detectionSphere = new THREE.Sphere(object.position.clone(), baseStud * 0.28);
			modifyBuff.push(modifyActivationTimePerAge);
			break;
		case ACTION_BUFF.BUFF_SPRINKLERDURATION:
			break;
		case ACTION_BUFF.BUFF_LEAFYPLANTS:
			break;
		default:
			break;
	}
}

async function getAgeBuffModifier() {
	return new Promise((resolve, reject) => {
		game.player.userData.sendWsMessage("api:farm:getAgeBuffModifier", {
			petId: object.userData.poolId
		}, (response) => {
			if (!response.success)
				console.error(response);

			resolve(response);
		})
	})
}

function addSeedToInventory(itemId) {
	if (!itemId)
		return;

	game.player.userData.sendWsMessage("api:inventory:addItem", { itemId: itemId, itemType: 'seed' }, onAddToInventory);
}

function onAddToInventory(response) {

	if (!response.success)
		return;

	globalThis.updateUserWholeInventory(response.data);

	const itemData = response.data.content.find(c => c.inventoryItemId === response.data.latestInventoryItemId)?.itemData;
	EventBus.instance.send("show-item-get-notif", { id: itemData.itemId, source: `${object.name} dug up:`, icon: undefined, item: itemData.name, count: 1 });
}

const ACTION_BUFF = {
	BUFF_EAT: 'buff-eat',
	BUFF_DIG: 'buff-dig',
	BUFF_NAP: 'buff-nap',
	BUFF_HATCH: 'buff-hatch',
	BUFF_REPLANT: 'buff-replant',
	BUFF_REFUND: 'buff-refund',
	BUFF_VARIANT: 'buff-variant',
	BUFF_STAY: 'buff-stay',
	BUFF_FASTGROWTH: 'buff-fastgrowth',
	BUFF_POLAR: 'buff-polar',
	BUFF_WATER: 'buff-water',
	BUFF_SPRINKLERDURATION: 'buff-sprinklerduration',
	BUFF_LEAFYPLANTS: 'buff-leafyplants'
}

function shuffle(array) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1)); // random index
		[array[i], array[j]] = [array[j], array[i]];   // swap
	}
	return array;
}
//#endregion

//#region HELPER
function findCrop(willShuffle = false) {
	let target = undefined;
	let parent = undefined;
	let hasFoundCrop = false;

	let interactables = [...globalThis.interactables];

	if (willShuffle) shuffle(interactables);

	// Will try to traverse interactables
	// to find the target crop
	for (let i = 0; i < interactables.length; i++) {

		// will filter harvestable interactables
		const canHarvest = interactables[i].userData.canHarvest === true;

		if (canHarvest) {
			interactables[i].traverseAncestors(o => { // Find highest parent object in Scene
				if (!!o.parent && o.parent.isScene && cropTargetName.includes(o.name.toLowerCase())) { // compare if the name of the plant is the same as the target crop
					target = interactables[i];  // assign to target
					hasFoundCrop = true; // set hasFoundCrop to true, will be later used to cancel the for-loop
					parent = o;
				}
			});
		}

		if (hasFoundCrop) break; // cancel the for-loop
	}

	return { target, parent };
}

function deleteGrowthMultiplierEntry(plantSet, key) {
	plantSet.forEach(plant => {
		plant.growthMultiplierMap.delete(key);
		plant.recomputeGrowthMultiplier();
	});
}

function deleteMultiplierMap(map, key, buffEffect) {
	if (map.has(key)) {
		map.delete(key);
		let total = 0;
		for (const m of map.values()) {
			total += m;
		}
		total += 1;
		return total;
	}
	return buffEffect;
}

function deleteChanceMap(map, key, buffEffect) {
	if (map.has(key)) {
		map.delete(key);
		let total = 1;
		if (map.size < 1) {
			total = 0
		} else {
			for (const c of map.values()) {
				total *= c;
			}
		}
		return total;
	}
	return buffEffect;
}

function deleteArrayMap(map, key, baseArray) {
	if (map.has(key)) {
		map.delete(key);
		const newMap = map;
		let arr = []
		for (let i = 0; i < newMap.size; i++) {
			const iterator = newMap.entries();
			const value = iterator.next().value[1];
			arr = arr.concat(value);
		}

		return arr;
	}
	return baseArray;
}
//#endregion