let object;
let scene;
let game;
// Called only once when the behavior is instantiated
this.init = function(_game) {
	game = _game;
	scene = game.scene;
}

// Called when the behavior is disposed
this.dispose = function() {
}

this.onResumend = function() {

}
	
this.onPaused = function() {

}

const poolMap = new Map();
// Called when the behavior is added to the target
this.onAdded = function() {

	object = this.target;
	const count = this.attributes.poolCount;
	const instancedCount = this.attributes.instancedCount;
	const objectToPoolUUID = this.attributes.objectToPool;
	const sendEventName = this.attributes.sendEventName;
	const createAsInstancedMesh = this.attributes.createAsInstancedMesh;
	//const clone = object.clone(true);

	EventBus.instance.subscribe( 'account:switch:cleanup:objects', onAccountSwitchCleanup );

	setTimeout(async () => {

		for ( let o = 0; o < objectToPoolUUID.length; o++ ) {

			if ( createAsInstancedMesh.length - 1 <= o ) createAsInstancedMesh.push(false);

      const uuid = objectToPoolUUID[o];
      if (!uuid) {
        console.error(`[${object.name}] Missing UUID to Pool`);
        continue;
      }
			const toClone = scene.getObjectByProperty('uuid', uuid);
      if (!toClone) {
        console.error(`[${object.name}] Object not found. Skipping Pool of the missing object`);
        continue;
      }
			const poolCount = createAsInstancedMesh[o] ? instancedCount : count;
			const pool = await poolObject(toClone, poolCount, createAsInstancedMesh[o])

			poolMap.set(toClone.userData.poolId.toUpperCase(), { baseObjectUUID: uuid, baseObject: toClone, pool: pool, planted: [], isInstacedMesh: createAsInstancedMesh[o] });

			toClone.visible = false;
		}
		
		EventBus.instance.send( sendEventName.trim(), poolMap );

	}, 100);

}

// Called when the behavior is removed from the target
this.onRemoved = function() {
	EventBus.instance.unsubscribe( 'account:switch:cleanup:objects', onAccountSwitchCleanup );
}

// Called every frame to update the behavior
this.update = function(deltaTime) {

}

// Called when attributes are updated
this.onAttributesUpdated = function() {

}

async function poolObject(toPool, count, createAsInstancedMesh) {

	if ( createAsInstancedMesh ) { 

		let mesh; 
		toPool.traverse( m => { 

			if ( m.isMesh ) {

				mesh = m;

			}

		});
		console.log('### MESH: ', mesh);

		const geometry = mesh.geometry;
		const material = mesh.material;

		const instancedMesh = new THREE.InstancedMesh( geometry, material, count );
		instancedMesh.position.set( 0, 0, 0 );
		const matrix = new THREE.Matrix4();
		
		const quaternion = new THREE.Quaternion();
		const scale = new THREE.Vector3( 100, 100, 100 );
		const position = new THREE.Vector3( 0, -10_000, 0 );

		for ( let i = 0; i < instancedMesh.count; i++ ) {
			
			matrix.compose(position, quaternion, scale);
			instancedMesh.setMatrixAt(i, matrix);
			
		}
		instancedMesh.boundingBox = new THREE.Box3(
			new THREE.Vector3(-1000, -1000, -1000),
			new THREE.Vector3(1000, 1000, 1000)
		);
		instancedMesh.boundingSphere = new THREE.Sphere(
			new THREE.Vector3(0, 0, 0),
			2000
		);
		scene.add(instancedMesh);

		console.log('### InstancedMesh: ', instancedMesh);

		return instancedMesh;

	} else {

		const newPool = [];
		for ( let i = 0; i < count; i++ ) {

			const c = await game.cloneObject(toPool);

			c.userData.physics.type = "rigidBody";
			c.userData.templateType = "uuid";
			c.userData.template = toPool.uuid;
			c.userData.synchronizeChildren = true;

			newPool.push(c);
			scene.remove(c);

		}

		return newPool;

	}

}

function onAccountSwitchCleanup() {
	if (!poolMap) return;
	
	// Remove all objs
	poolMap.forEach((poolData, poolId) => {
		if (poolData.planted && Array.isArray(poolData.planted)) {
			poolData.planted.forEach(pooledObj => {
				if (pooledObj && pooledObj.uuid) {
					const idx = globalThis.interactables?.findIndex(interactable => interactable.uuid === pooledObj.uuid);
					if (idx > -1) {
						globalThis.interactables.splice(idx, 1);
					}
					
					// Remove object from scene
					game.removeObject(pooledObj);
				}
			});
			poolData.planted = [];
		}
		
		if (poolData.isInstacedMesh && poolData.pool && poolData.pool.isInstancedMesh) {
			const instancedMesh = poolData.pool;
			const matrix = new THREE.Matrix4();
			const quaternion = new THREE.Quaternion();
			const scale = new THREE.Vector3(100, 100, 100);
			const position = new THREE.Vector3(0, -10_000, 0);
			
			for (let i = 0; i < instancedMesh.count; i++) {
				matrix.compose(position, quaternion, scale);
				instancedMesh.setMatrixAt(i, matrix);
			}
			instancedMesh.instanceMatrix.needsUpdate = true;
		}
	});
	
	console.log('>>>[ObjectPooler] Pooled objects cleaned up');
}