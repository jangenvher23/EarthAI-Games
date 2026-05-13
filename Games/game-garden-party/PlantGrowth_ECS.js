
//#region ECS Implementation

let nextEntityId = 0;

//#region ENTITY
class Entity {

	constructor() { 

		this.id = nextEntityId++;
		this.components = new Map();

	}

	addComponent(componentClass, component) {

		this.components.set(componentClass, component);

	}

	getComponent(componentClass) {

		return this.components.get(componentClass);

	}

	hasComponent(componentClass) {

		return this.components.has(componentClass);

	}

}
//#endregion 

//#region COMPONENTS
class PlantIdComponent {

	constructor(id = undefined){

		this.id = id;

	}

}

class PlantObjectComponent {

	constructor(obj = undefined) {

		this.object = obj;

	}

}

class PositionComponent {

	constructor(x = 0, y = 0, z = 0) {

		this.x = x;
		this.y = y;
		this.z = z;

	}

}

class PlantGrowthTimeComponent {

	constructor(timer = 0) {

		this.timer = timer;

	}

}

class CropGrowthTimeComponent {

	constructor(timer = 0) {

		this.timer = timer;

	}

}

class PlantTimeComponent {

	constructor(time = 0) {

		this.time = time;

	}

}

class GrowthMultiplierComponent {

	constructor(multiplier = 1) {

		this.multiplier = multiplier;

	}

}

class IsSingleHarvestComponent {

	constructor(IsSingleHarvest = true) {

		this.IsSingleHarvest = IsSingleHarvest;

	}

}

class IsHarvestableComponent {

	constructor(isHarvestable = false) {

		this.isHarvestable = isHarvestable;

	}

}

class IsBasePlantFullGrownComponent {

	constructor(isFullGrown = false) {

		this.isFullGrown = isFullGrown;

	}

}

class StatusComponent {

	constructor(status = 0) {

		this.status = status;

	}

}

class StagesComponent {

	constructor(currentStage = 0) {

		this.currentStage = currentStage;
		this.stages = [];

	}

}

class MutationComponent {

	constructor(mutation = 'None') {

		this.mutation = mutation;

	}

}

class CurrentCropCountComponent {

	constructor(currentCropCount = 0) {

		this.currentCropCount = currentCropCount;

	}

}

class IsPlantedComponent {

	constructor(isPlanted = false) {

		this.isPlanted = isPlanted;

	}

}

//#endregion

//#region SYSTEMS

class SetupPlantSystem {

	setupPlant(entity) {

		if ( !entity.hasComponent(PlantObjectComponent) ) return;
		if ( !entity.hasComponent(StagesComponent) ) return;
		if ( !entity.hasComponent(PositionComponent) ) return;

		const plantObjectComponent = entity.getComponent(PlantObjectComponent);
		const stagesComponent = entity.getComponent(StagesComponent);
		const positionComponent = entity.getComponent(PositionComponent);

		plantObjectComponent.object.position.set(positionComponent.x, positionComponent.y, positionComponent.z);
		for ( let i = 0; i < plantObjectComponent.object.children.length; i++ ) {

			if ( !plantObjectComponent.object.children[i].isMesh ) continue;

			const stage = plantObjectComponent.object.children[i];
			stage.visible = false;
			
			//const stage = scene.getObjectById(plantObjectComponent.object.children[i].id);
			if ( !!stage ) stagesComponent.stages.push(stage);

		}

	}

}

class UpdateGrowthSystem {

	update(deltaTime, entities) {

		for ( let i = 0; i < growingPlants.length; i++ ) {

			if ( !growingPlants[i].getComponent(IsPlantedComponent).isPlanted ) continue;

			//if ( !entities.hasComponent(IsSingleHarvest) ) continue;

			//#region const assignment
			const plantGrowthTimer = growingPlants[i].getComponent(PlantGrowthTimeComponent).timer;
			const cropGrowthTimer = growingPlants[i].getComponent(CropGrowthTimeComponent).timer;
			const growthMultiplier = growingPlants[i].getComponent(GrowthMultiplierComponent).multiplier;

			const isHarvestableComponent = growingPlants[i].getComponent(IsHarvestableComponent);
			const isBasePlantFullGrownComponent = growingPlants[i].getComponent(IsBasePlantFullGrownComponent);
			const plantTimeComponent = growingPlants[i].getComponent(PlantTimeComponent);
			const statusComponent = growingPlants[i].getComponent(StatusComponent);
			const stagesComponent = growingPlants[i].getComponent(StagesComponent);
			//#endregion

			if ( this.checkHarvestable(isBasePlantFullGrownComponent, isHarvestableComponent, plantGrowthTimer, cropGrowthTimer, plantTimeComponent) ) {
				
				growingPlants[i].getComponent(IsPlantedComponent).isPlanted = false;
				growingPlants.splice(i, 1);
				continue;

			}

			plantTimeComponent.time += deltaTime * growthMultiplier;
			const timer = isBasePlantFullGrownComponent.isFullGrown && !isHarvestableComponent.isHarvestable ? cropGrowthTimer : plantGrowthTimer;

			statusComponent.status = plantTimeComponent.time / timer;
			stagesComponent.currentStage = Math.max(0, Math.floor(statusComponent.status * stagesComponent.stages.length) - 1);

			this.plantGrowth(stagesComponent);
			
		}

	}

	checkHarvestable(isBasePlantFullGrownComponent, isHarvestableComponent, plantGrowthTimer, cropGrowthTimer, plantTimeComponent) {

		if ( !isBasePlantFullGrownComponent.isFullGrown && plantTimeComponent.time >= plantGrowthTimer ) {

			if ( cropGrowthTimer <= 0 ) {
				
				isBasePlantFullGrownComponent.isFullGrown = true;
				isHarvestableComponent.isHarvestable = true;

				return true;
		
			} else {

				isBasePlantFullGrownComponent.isFullGrown = true;
				plantTimeComponent.time = 0;

				return false;
				
			}

		} else if ( isBasePlantFullGrownComponent.isFullGrown && !isHarvestableComponent.isHarvestable && plantTimeComponent.time >= cropGrowthTimer ) {

			isHarvestableComponent.isHarvestable = true;

			return true;

		}

	}

	plantGrowth(stagesComponent) {

		if ( stagesComponent.currentStage > 0 ) stagesComponent.stages[stagesComponent.currentStage - 1].visible = false;
		else stagesComponent.stages[stagesComponent.stages.length - 1].visible = false;

		if ( stagesComponent.currentStage >= 0 ) stagesComponent.stages[stagesComponent.currentStage].visible = true;

	}

}
//#endregion

//#region ECS MANAGER

class ECSManager {

	constructor(){

		this.entities = new Map();
		this.systems = [];

	}

	addEntity(entity) {

		this.entities.set(entity.id, entity);

	}

	getEntity(entityId) {
		
		return this.entities.get(entityId);

	}

	addSystem(system) {

		this.systems.push(system);

	}

	update(deltaTime) {

		for ( let i = 0; i < this.systems.length; i++ ) {

			this.systems[i].update(deltaTime, this.entities);

		}

	}

	query(requiredComponents) {

		const result = [];

		for ( const entity of this.entities.values() ) {

			let match = true;

			for ( const compType of requiredComponents ) {

				if ( !entity.hasComponent(compType)) {

					match = false;
					break;

				}

			}

			if ( match ) result.push(entity);

		}

		return result;

	}

}

//#endregion

//#endregion


let scene;
//let plantObject;
let plantPoolCount = 1000;

let indexToPlant = 0;
const freePlants = [];

const ecsManager = new ECSManager();
const growingPlants = [];
const clonedPlantObjects = new Map();
const setupPlantSystem = new SetupPlantSystem();

// todo: add to server data then fetch this
const plantData = [ 'corn', 'pumpkin' ]
// Called only once when the behavior is instantiated
this.init = function(_game) {

	scene = _game.scene;

}

// Called when the behavior is disposed
this.dispose = function() {

}

this.onResumend = function() {

}
    
this.onPaused = function() {

}

// Called when the behavior is added to the target
this.onAdded = function() {

	// const plantUUID = this.attributes.plant;
	// plantObject = scene.getObjectByProperty('uuid', plantUUID);

	//console.log(plantObject);
	
	for ( let i = 0; i < this.attributes.plant.length; i++ ) {

		const plantUUID = this.attributes.plant[i];
		const plantObject = scene.getObjectByProperty('uuid', plantUUID);

		const instancedPlants = [];
		poolObjects(instancedPlants, plantObject, plantPoolCount);
		clonedPlantObjects.set(plantData[i], instancedPlants);

	}

	
	//for ( let i = 0; i < plantObject.children.length; i++ ) {

		//const instance = new THREE.InstancedMesh(plantObject.children[i].geometry, plantObject.children[i].material, 100);
		//instancedPlants.push(instance);
		//console.log(instancedPlants[i]);

	//}

	//const tempMatrix = new THREE.Matrix4();

	//let z = -10;
	//let x = -10;
	//for ( let i = 0; i < plantPoolCount; i++ ) {

		//clonedPlantObjects.set(i, { object: plantObject.clone(), plantEntity: new Entity() } );

		// const clonedPlantObject = plantObject.clone();
		//const plantEntity = new Entity();

		// x++;
		// if ( i % 50 === 0 ) {
		
		// 	x = -10;
		// 	z++;

		// }

		// const position = { x: x, y: -1, z: z };
		// const rand = (Math.random() * 15) + 10;

		// const plantAttributes = {

		// 	clonedPlantObject: clonedPlantObject,
		// 	plantEntity: plantEntity,
		// 	id: i,
		// 	position: position,
		// 	plantGrowthTime: rand,
		// 	cropGrowthTime: 0,
		// 	growthMultiplier: 1,
		// 	isSingleHarvest: true,
		// 	isPlanted: true,

		// }

		//tempMatrix.setPosition(position.x, position.y, position.z);
		//addSeed(plantAttributes, setupPlantSystem);

	//}

	//scene.remove(plantObject);
	ecsManager.addSystem(new UpdateGrowthSystem());

	EventBus.instance.subscribe( 'use-item.plant-seed', onPlantSeed );

}

// Called when the behavior is removed from the target
this.onRemoved = function() {

}

// Called every frame to update the behavior
this.update = function(deltaTime) {

	if ( !!ecsManager ) ecsManager.update(deltaTime);
	else console.warn(`ECS Manager is undefined`);

}

// Called when attributes are updated
this.onAttributesUpdated = function() {

}


function poolObjects( poolArray, objectToPool, poolCount ) {

	for ( let i = 0; i < poolCount; i++ ) {

		poolArray.push( { object: objectToPool.clone(), entity: new Entity() } );
		
	}

}

function onPlantSeed(event, data) {

	if ( indexToPlant >= clonedPlantObjects.get(data.name.toLowerCase()).length ) {

		console.warn('Plant Limit Reached');
		return;

	}

	const rand = (Math.random() * 10) + 5;
	const position = { x: data.point.x, y: data.point.y + 0.001, z: data.point.z };
	const plantAttributes = {

		clonedPlantObject: clonedPlantObjects.get(data.name.toLowerCase())[indexToPlant].object,
		plantEntity: clonedPlantObjects.get(data.name.toLowerCase())[indexToPlant].entity,
		id: indexToPlant,
		position: position,
		plantGrowthTime: rand,
		cropGrowthTime: 0,
		growthMultiplier: 1,
		isSingleHarvest: true,
		isPlanted: true,

	}

	console.log(`### EVENT RECEIVED. PLANTING SEED AT: (${position.x}, ${position.y}, ${position.z})`);
	addSeed(plantAttributes, setupPlantSystem);

	indexToPlant++;

}

function addSeed(_data, _setupPlantSystem) {

	_data.plantEntity.addComponent(PlantIdComponent, new PlantIdComponent(_data.id));
	_data.plantEntity.addComponent(PlantObjectComponent, new PlantObjectComponent(_data.clonedPlantObject));
	_data.plantEntity.addComponent(PositionComponent, new PositionComponent(_data.position.x, _data.position.y, _data.position.z));

	_data.plantEntity.addComponent(PlantGrowthTimeComponent, new PlantGrowthTimeComponent(_data.plantGrowthTime));
	_data.plantEntity.addComponent(CropGrowthTimeComponent, new CropGrowthTimeComponent(_data.cropGrowthTime));
	_data.plantEntity.addComponent(PlantTimeComponent, new PlantTimeComponent());
	_data.plantEntity.addComponent(GrowthMultiplierComponent, new GrowthMultiplierComponent(_data.growthMultiplier));
	_data.plantEntity.addComponent(IsSingleHarvestComponent, new IsSingleHarvestComponent(_data.isSingleHarvest));
	_data.plantEntity.addComponent(IsHarvestableComponent, new IsHarvestableComponent());
	_data.plantEntity.addComponent(IsBasePlantFullGrownComponent, new IsBasePlantFullGrownComponent());
	_data.plantEntity.addComponent(StatusComponent, new StatusComponent());
	//plant.addComponent(MutationComponent, new MutationComponent());
	_data.plantEntity.addComponent(CurrentCropCountComponent, new CurrentCropCountComponent());
	_data.plantEntity.addComponent(IsPlantedComponent, new IsPlantedComponent(true));
	
	_data.plantEntity.addComponent(StagesComponent, new StagesComponent());
	_setupPlantSystem.setupPlant(_data.plantEntity);

	addToScene(_data.clonedPlantObject, _data.plantEntity);
	growingPlants.push(_data.plantEntity);

}

function addToScene(obj, entity) {

	ecsManager.addEntity(entity);
	obj.userData.entityId = entity.id;
	scene.add(obj);

}