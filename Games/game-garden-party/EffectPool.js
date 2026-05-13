let object;
let scene;
let game;
let multiplayerState;
let behaviorId;
let batchedRenderer;
const assignedEffectsMap = new Map();
// Called only once when the behavior is instantiated
this.init = function(_game) {
	game = _game;
	scene = game.scene;
	multiplayerState = _game.multiplayerState;

  batchedRenderer = scene.getObjectByProperty('type', "BatchedRenderer");
	// Initialize quality helper
	if (typeof EngineQualityBridge !== 'undefined') {
		EngineQualityBridge.init(game);
	}
}

// Called when the behavior is disposed
this.dispose = function() {
	// Unsubscribe from all EventBus events
	EventBus.instance.unsubscribe('pool.effect', saveEffectPool);
	EventBus.instance.unsubscribe('effect.frozen', onFrozen);
	EventBus.instance.unsubscribe('effect.gold', onGold);
	EventBus.instance.unsubscribe('effect.chilled', onChilled);
	EventBus.instance.unsubscribe('effect.wet', onWet);
	EventBus.instance.unsubscribe('effect.smoke', onSmoke);
	EventBus.instance.unsubscribe('effect.disableSmoke', onDisableSmoke);
	EventBus.instance.unsubscribe('effect.update-transform', updateTransform);
	EventBus.instance.unsubscribe('effect.hide', hideEffects);
	EventBus.instance.unsubscribe('effect.disable', disableEffects);

	// Clear Maps to free memory
	if (instancedFrozenMap) {
		instancedFrozenMap.clear();
	}
	if (hiddenPosition) {
		hiddenPosition.clear();
	}

	// Clear arrays
	if (instanceIndices) {
		instanceIndices.length = 0;
	}

	// Clear effect map
	if (effectMap) {
		effectMap.clear();
		effectMap = null;
	}

	// Dispose of InstancedMesh if it exists
	if (frozenInstancedMesh) {
		if (frozenInstancedMesh.geometry) frozenInstancedMesh.geometry.dispose();
		if (frozenInstancedMesh.material) frozenInstancedMesh.material.dispose();
		if (frozenInstancedMesh.parent) frozenInstancedMesh.parent.remove(frozenInstancedMesh);
		frozenInstancedMesh = null;
	}

	// Clear references
	scene = null;
	game = null;
	multiplayerState = null;
	object = null;
	particleEffectUUIDs = null;
}

this.onResumend = function() {

}
	
this.onPaused = function() {

}

let effectMap;
let particleEffectUUIDs;
// Called when the behavior is added to the target
this.onAdded = function() {

	object = this.target;
	behaviorId = this.id;

	particleEffectUUIDs = this.attributes.particleEffects;

	EventBus.instance.subscribe( 'pool.effect', saveEffectPool );
	EventBus.instance.subscribe( 'effect.frozen', onFrozen );
	EventBus.instance.subscribe( 'effect.gold', onGold );
	EventBus.instance.subscribe( 'effect.chilled', onChilled );
	EventBus.instance.subscribe( 'effect.wet', onWet );
	EventBus.instance.subscribe( 'effect.smoke', onSmoke );
	EventBus.instance.subscribe( 'effect.disableSmoke', onDisableSmoke );
	EventBus.instance.subscribe( 'effect.update-transform', updateTransform );
	EventBus.instance.subscribe( 'effect.hide', hideEffects );
	EventBus.instance.subscribe( 'effect.disable', disableEffects );
	EventBus.instance.subscribe( 'account:switch:cleanup:effects', onAccountSwitchCleanup );

}

// Called when the behavior is removed from the target
this.onRemoved = function() {

	EventBus.instance.unsubscribe( 'effect.frozen', onFrozen );
	EventBus.instance.unsubscribe( 'effect.gold', onGold );
	EventBus.instance.unsubscribe( 'effect.chilled', onChilled );
	EventBus.instance.unsubscribe( 'effect.wet', onWet );
	EventBus.instance.unsubscribe( 'effect.smoke', onSmoke );
	EventBus.instance.unsubscribe( 'effect.disableSmoke', onDisableSmoke );
	EventBus.instance.unsubscribe( 'pool.effect', saveEffectPool );
	EventBus.instance.unsubscribe( 'effect.update-transform', updateTransform );
	EventBus.instance.unsubscribe( 'effect.hide', hideEffects );
	EventBus.instance.unsubscribe( 'effect.disable', disableEffects );
	EventBus.instance.unsubscribe( 'account:switch:cleanup:effects', onAccountSwitchCleanup );

}

// Called every frame to update the behavior
this.update = function(deltaTime) {}
// Called when attributes are updated
this.onAttributesUpdated = function() {}

const instanceIndices = [];
let frozenInstancedMesh;
function saveEffectPool(event, data) {

	effectMap = data;

	// for ( const uuid of particleEffectUUIDs ) {
	// 	const effect = scene.getObjectByProperty('uuid', uuid);
	// 	effectMap.set(effect.userData.poolId, effect);
	// }

	const frozenInstancedMeshMap = effectMap.get('EFFECT0001');
	// Optimize pool count based on device capabilities
	let poolCount = frozenInstancedMeshMap.pool.count;
	if (typeof EngineQualityBridge !== 'undefined') {
		poolCount = EngineQualityBridge.getPoolSize('effect', poolCount);
		
    effectMap.forEach((effect, key) => {
      effect.pool.count = Math.min(effect.pool.count, poolCount);
    });
	}

	for ( let i = 0; i < poolCount; i++ ) {

		instanceIndices.push(i);

	}
	frozenInstancedMesh = frozenInstancedMeshMap.pool;


	if ( !!multiplayerState ) {
		
		const matrix = multiplayerState.getBehaviorData(object, behaviorId, 'allMatrix');
		
		if ( !!matrix ) {

			const parsed = JSON.parse(matrix);
			const floatArray = new Float32Array(parsed);

			frozenInstancedMesh.instanceMatrix.array.set(floatArray);
			frozenInstancedMesh.instanceMatrix.needsUpdate = true;

		}

	}

	EventBus.instance.unsubscribe( 'pool.effect', saveEffectPool );

}

const center = new THREE.Vector3();
const size = new THREE.Vector3();
const instancedFrozenMap = new Map();
function onFrozen(event, data) {
	// Skip effect if VFX disabled on low-end devices
	if (typeof EngineQualityBridge !== 'undefined' && !EngineQualityBridge.shouldEnableVFX('particles')) {
		return;
	}

	size.set(0,0,0);
	center.set(0,0,0);

	const mesh = data.isMesh? data : data.children.find( m => m.isMesh );
	mesh.geometry.computeBoundingBox();

	const box = new THREE.Box3();
	box.copy( mesh.geometry.boundingBox ).applyMatrix4( mesh.matrixWorld );

	box.getCenter( center );
  box.getSize( size );
	const matrix = new THREE.Matrix4();
	const position = new THREE.Vector3( center.x, center.y, center.z);
	const rotation = new THREE.Euler( 0, 0, 0 );
	const scale = new THREE.Vector3( size.x * 115, size.y * 115, size.z * 115);

	const index = instanceIndices.shift();
	setMatrix(frozenInstancedMesh, position, rotation, scale, matrix, index);
  const keyUUID = data.parent.uuid;
	instancedFrozenMap.set( keyUUID, index );

  // Disable Wet and Chill VFX
  const vfxArray = assignedEffectsMap.get(keyUUID);
  if (!vfxArray || vfxArray.length < 1) return;
	for ( const vfx of vfxArray ) {
    const vfxPoolId = vfx?.userData?.poolId;
    // skip frozen, gold, or undefined
    if ( !vfxPoolId  ) continue; 
    if ( !(vfxPoolId === 'EFFECT0003' || vfxPoolId === 'EFFECT0004') ) continue;
    vfx.dispatchEvent({
      type: 'vfx.toggle',
      toggle: false,
    });
    const effectArray = effectMap.get(vfxPoolId);
    if (effectArray) effectArray.pool.push(vfx);
    game.removeObject(vfx);
  }

}

function setMatrix(mesh, position, rotation, scale, newMatrix, index) {

	newMatrix.compose( position, new THREE.Quaternion().setFromEuler(rotation), scale );

	mesh.setMatrixAt(index, newMatrix);
	mesh.instanceMatrix.needsUpdate = true;
	
	if (!multiplayerState)
		return;

	const mjson = JSON.stringify(newMatrix.elements);
	const allMatrices = JSON.stringify(mesh.instanceMatrix.array);
	updateMultiplayerFrozenVFXState(mjson, allMatrices);

}

let timeout;
let count = 0;
function updateMultiplayerFrozenVFXState(json, allMatrices) {
	if (!multiplayerState)
		return;

	//multiplayerState.setBehaviorData(object, behaviorId, "matrix", json);

	// clearTimeout(timeout);
	// timeout = setTimeout( () => {
	// 	console.log('>>> count: ', ++count);
	// 	//multiplayerState.setBehaviorData(object, behaviorId, "allMatrix", allMatrices)
	// }, 1000);
}

this.onStateUpdated = function(key, value) {
	if ( multiplayerState.isHost() )
		return;

	if ( key === "matrix" ) {

		const parsed = JSON.parse(value);
		const newMatrix = new THREE.Matrix4();
		newMatrix.fromArray(parsed);

		const index = instanceIndices.shift();
		frozenInstancedMesh.setMatrixAt(index, newMatrix);
		frozenInstancedMesh.instanceMatrix.needsUpdate = true;
	}
}

const worldPosition = new THREE.Vector3();
function onGold(event, data) {
  const goldArray = effectMap.get('EFFECT0002');
  if (!goldArray) return;
  setupVFX(goldArray, data, data.parent.uuid);
}

function onChilled(event, data) {
  const chillArray = effectMap.get('EFFECT0003');
  if (!chillArray) return;
  setupVFX(chillArray, data, data.parent.uuid);
}

function onWet(event, data) {
  const wetArray = effectMap.get('EFFECT0004');
  if (!wetArray) return;
  setupVFX(wetArray, data, data.parent.uuid);
}

function onSmoke(event, data) {
  const smokeArray = effectMap.get('EFFECT0005');
  if (!smokeArray) return;
  setupVFX(smokeArray, data, data.uuid, 'attach');
}

async function setupVFX(vfxArray, targetObject, keyUUID, addType = 'add') {
  await checkPool(vfxArray);
  const vfx = vfxArray.pool.shift();
  
  const particleSystem = vfx.children.find(v => "system" in v);
  if (particleSystem) batchedRenderer.addSystem(particleSystem.system);
  await game.addObject(vfx);

  if (addType === 'attach') {
    vfx.position.set(0,0,0);
    targetObject.attach(vfx);
  } else {
    const box = new THREE.Box3().setFromObject(targetObject);
    const center = new THREE.Vector3();
    box.getCenter(center);

    targetObject.worldToLocal(center);

    vfx.position.copy(center);
    targetObject.add(vfx);
  }
  
  if ( assignedEffectsMap.has(keyUUID) ) {
    const effectArray = assignedEffectsMap.get(keyUUID);
    effectArray.push(vfx);
  } else {
    const effectArray = [];
    effectArray.push(vfx);
    assignedEffectsMap.set(keyUUID, effectArray);
  }

  vfx.dispatchEvent( { type: 'vfx.toggle', toggle: true  }  );
  vfx.visible = true;
}

function onDisableSmoke(event, data) {
  const keyUUID = data.uuid;
	const vfxArray = assignedEffectsMap.get(keyUUID);
  if (!vfxArray || vfxArray.length < 1) return;
  for(const vfx of vfxArray) {
    vfx.dispatchEvent({
      type: 'vfx.toggle',
      toggle: false,
    });

    const effectArray = effectMap.get(vfx?.userData?.poolId);
    if (effectArray) effectArray.pool.push(vfx);

    const particleSystem = vfx.children.find(v => "system" in v);
    if (particleSystem) batchedRenderer.deleteSystem(particleSystem.system);
    game.removeObject(vfx);
  }
}

const tempPosition = new THREE.Vector3();
const tempQuaternion = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const hiddenPosition = new Map();

function hideEffects(event, data) {
  const keyUUID = data.plant.parent.uuid;
	if (!instancedFrozenMap.has(keyUUID)) return;

	const index = instancedFrozenMap.get(keyUUID);
	const matrix = new THREE.Matrix4();
  frozenInstancedMesh.getMatrixAt(index, matrix);

  if (data.hide) {
    matrix.decompose(tempPosition, tempQuaternion, tempScale);
    hiddenPosition.set(index, tempPosition.clone());
    matrix.setPosition(0, -10_000, 0);
  } else {
    const _position = hiddenPosition.get(index);
    matrix.setPosition(_position.x, _position.y, _position.z);
  }

  frozenInstancedMesh.setMatrixAt(index, matrix);
  frozenInstancedMesh.instanceMatrix.needsUpdate = true;

  const vfxArray = assignedEffectsMap.get(keyUUID);
  if (!vfxArray || vfxArray.length < 1) return;
  for(const vfx of vfxArray) {
    vfx.dispatchEvent({
      type: 'vfx.toggle',
      toggle: !data.hide,
    });
  }
}

function disableEffects (event, data) {
  const keyUUID = data.parent.uuid;
  if (instancedFrozenMap.has(keyUUID)) {
    const index = instancedFrozenMap.get(keyUUID);
    const matrix = new THREE.Matrix4();

    frozenInstancedMesh.getMatrixAt(index, matrix);
    matrix.setPosition(0, -10_000, 0);
    frozenInstancedMesh.setMatrixAt(index, matrix);
    frozenInstancedMesh.instanceMatrix.needsUpdate = true;

    instanceIndices.push(index);
    instancedFrozenMap.delete(keyUUID);
    hiddenPosition.delete(index);
  }

  const vfxArray = assignedEffectsMap.get(keyUUID);
  if (!vfxArray || vfxArray.length < 1) return;
  for(const vfx of vfxArray) {
    vfx.dispatchEvent({
      type: 'vfx.toggle',
      toggle: false,
    });

    const effectArray = effectMap.get(vfx?.userData?.poolId);
    if (effectArray) effectArray.pool.push(vfx);

    const particleSystem = vfx.children.find(v => "system" in v);
    if (particleSystem) batchedRenderer.deleteSystem(particleSystem.system);
    game.removeObject(vfx);
  }
}

function updateTransform (event, data) {

	const index = instancedFrozenMap.get( data.parent.uuid );
	const mesh = data.isMesh? data : data.children.find( m => m.isMesh );
	mesh.geometry.computeBoundingBox();

	const box = new THREE.Box3();
	box.copy( mesh.geometry.boundingBox ).applyMatrix4( mesh.matrixWorld );

	box.getCenter( center );
    box.getSize( size );

	const matrix = new THREE.Matrix4();
	const position = new THREE.Vector3( center.x, center.y, center.z);
	const rotation = new THREE.Euler( 0, 0, 0 );
	const scale = new THREE.Vector3( size.x * 115, size.y * 115, size.z * 115);

	matrix.compose( position, new THREE.Quaternion().setFromEuler(rotation), scale );

	frozenInstancedMesh.setMatrixAt(index, matrix);
	frozenInstancedMesh.instanceMatrix.needsUpdate = true;

	// const chill = effectMap.get('EFFECT0003');
	// chill.dispatchEvent( { type: 'effect.update-transform', obj: data.parent, objSize: data.scale.x / 4 }  );

	// const gold = effectMap.get('EFFECT0002');
	// gold.dispatchEvent( { type: 'effect.update-transform', obj: data.parent, objSize: data.scale.x / 4  }  );

}

function onAccountSwitchCleanup() {
	
	// Reset all effcx
	if (frozenInstancedMesh && instancedFrozenMap) {
		const matrix = new THREE.Matrix4();
		const quaternion = new THREE.Quaternion();
		const scale = new THREE.Vector3(100, 100, 100);
		const position = new THREE.Vector3(0, -10_000, 0);
		
		const usedIndices = Array.from(instancedFrozenMap.values());
		
		usedIndices.forEach(index => {
			matrix.compose(position, quaternion, scale);
			frozenInstancedMesh.setMatrixAt(index, matrix);
			instanceIndices.push(index);
		});
		
		frozenInstancedMesh.instanceMatrix.needsUpdate = true;
		instancedFrozenMap.clear();
		hiddenPosition.clear();
	}
	
	// Disable all active particle effects
	if (assignedEffectsMap) {
		assignedEffectsMap.forEach((effect, key) => {
      // Disable all particle effects
      effect.dispatchEvent({
        type: 'vfx.toggle',
        addParticle: false,
        obj: null,
        objSize: 1,
        origin: { x: 0, y: 0, z: 0 }
      });
      const effectArray = effectMap.get(effect?.userData?.poolId);
      if (effectArray) effectArray.pool.push(effect);

      const particleSystem = effect.children.find(v => "system" in v);
      if (particleSystem) batchedRenderer.deleteSystem(particleSystem.system);

      game.removeObject(effect);
		});
	}
	
	console.log('[EffectPool] Frozen effects cleaned up');
}

async function checkPool(vfx) {
  if ( vfx.pool.length <= 0 ) { // If pool is empty

    console.warn('Effect Current Limit Reached...Pooling 10 more');

    const toPool = scene.getObjectByProperty('uuid', vfx.baseObjectUUID);

    const pooled = await poolObject(toPool, 10);

    vfx.pool = pooled;

  }

}

async function poolObject(toPool, count) {

  const objectPool = [];
  for (let i = 0; i < count; i++) {

    const pooled = await game.cloneObject(toPool);

    objectPool.push(pooled);
    scene.remove(pooled);

  }

  return objectPool;

}