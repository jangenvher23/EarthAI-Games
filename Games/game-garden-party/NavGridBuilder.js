const gridSize = {
	col: 0,
	row: 0
}

let scene;
const raycaster = new THREE.Raycaster();
const down = new THREE.Vector3(0, -1, 0);
this.init = function (_game) {
	scene = _game.scene;
}
this.onStart = function () {
	
	gridSize.col = this.attributes.col;
	gridSize.row = this.attributes.row;
	
	if (!globalThis.enabledDebugMode) return;
	document.addEventListener('keydown', build);
}
this.onStop = function () {
	document.removeEventListener('keydown', build);
}

function build(event) {
	if ( event.shiftKey && event.code === 'Minus') {
		const navGrid = buildNavGrid(2);
		exportGridToJson(navGrid);
		// buildNavGrid(2).then(navGrid => {
		// 	exportGridToJson(navGrid);
		// })
		
	}
}

function buildNavGrid(step) {
	if (!globalThis.enabledDebugMode) return;
	console.log('[NavGrid] Building a Navigation Grid. Please Wait...');
	const grid = [];

	let indexZ = 0;
	for ( let z = 0; z < gridSize.row * 2; z += step ) {
		grid[indexZ] = [];
		let indexX = 0;
		for ( let x = 0; x < gridSize.col * 2; x += step ) {
			const xCoordinate = x - gridSize.col;
			const zCoordinate = z - gridSize.row;

			const raycastPosition = new THREE.Vector3(xCoordinate, 20, zCoordinate);
			raycaster.set(raycastPosition, down);

			const visibleObjects = new Set();
			scene.children.forEach(o => {
				//const isWorldVisible = checkWorldVisible(o);
				if ( o.visible ) visibleObjects.add(o);
			})

			const arrayOfVisibleObjects = [...visibleObjects];
			let hits = raycaster.intersectObjects(arrayOfVisibleObjects, true);

			if ( hits.length <= 0) {
				walkable = false; // outside floor
			} else {
				let walkable = true;
				let hitY = hits[0].point.y;
				let hitObject = hits[0].object;

				const isHitObjectWorldVisible = checkWorldVisible(hitObject);
				if ( hitY > 0.5 && isHitObjectWorldVisible ) {
					walkable = false;
				} else {
					const spherePosition = new THREE.Vector3(xCoordinate, hitY, zCoordinate);
					const sphere = new THREE.Sphere();
					const pos = new THREE.Vector3();
					sphere.radius = step / 2;
					sphere.center.copy(spherePosition);
					const checked = new Set();
					scene.traverse(obj => {
						if ( obj.visible ) {
							let hasMesh = false;
							let _obj = null;
							
							obj.traverse(o => {
								if ( o.isMesh && !hasMesh && o.visible && !checked.has(o) && !checked.has(o.parent) ) {
									hasMesh = true;
									_obj = o.parent.name === 'Scene' ? o : o.parent;
									_obj.localToWorld(pos);
								}
							})	
							
							const isWorldVisible = checkWorldVisible(_obj);
							const isSkybox = _obj?.name.toLowerCase().match('skybox');
							const isBillboard = _obj?.name.toLowerCase().match('billboard');
							const excludedNames =  _obj?.name.trim().length > 0 && _obj?.name !== 'Ground' && !isSkybox;
							
							if ( !checked.has(_obj) && !!_obj && hasMesh && excludedNames && (isWorldVisible || isBillboard)  ) {
								const box = new THREE.Box3().setFromObject(_obj);
								if (box.intersectsSphere(sphere)) {
									walkable = false;
									console.log('[NavGrid] obj: ', _obj?.name ?? 'unknown');
								}
								checked.add(_obj);
							}
						}
					});
				}

				grid[indexZ][indexX] = walkable ? 0 : 1;
			}
			indexX++;
		}
		indexZ++;
	} 

	return grid;
	
}

function exportGridToJson(navGrid) {
	if (!globalThis.enabledDebugMode) return;
	const json = JSON.stringify(navGrid);
	const readableNavGrid = [...navGrid];
	for ( let i = 0; i < readableNavGrid.length; i++ ) {
		for ( let j = 0; j < readableNavGrid[i].length; j++ ) {
			readableNavGrid[i][j] = readableNavGrid[i][j] === 0 ? '⬜' : '⬛';
		}
	}
	console.log('[NavGrid] LEGEND: 0 = ⬜ (walkable) | 1 = ⬛ (not walkable)');
	console.log('[NavGrid] GENERATED GRID: ', readableNavGrid);

	const blob = new Blob([json], { type: "application/json"});
	const url = URL.createObjectURL(blob);

	const a = document.createElement('a');
	a.href = url;
	a.download = "navGrid.json";
	a.click();

	URL.revokeObjectURL(url);
}

function checkWorldVisible(obj) {
	let current = obj;
	while(current) {
		if ( !current.visible ) return false;
		current = current?.parent;
	}

	return true;
}