let cellSize = 0; // How big the cell will be. 1 = 1 unit in Stem Studio
const cells = new Map(); // Map of cells. Key will be generated via the Hash function (this.hash(x,z))

this.onAdded = function () {
	cellSize = this.attributes.cellSize; // Get cellSize value from the attributes field in Stem Studio
}

/**
 * Find the cell coordinates of the given position
 * @param {THREE.Vector3} pos - Position of an object 
 * @returns - x,z coordinates
 */
this.getCellsCoords = function (pos) {
	return [
		Math.floor(pos.x / cellSize),
		Math.floor(pos.z / cellSize),
	];
}

/**
 * Generate Key for the cell Map
 * @param {number} x - Cell X
 * @param {number} z - Cell Z
 * @returns {number} - Generated Key
 */
this.hash = function (x, z) {
	//return `${x},${z}`;
	return ((x & 0xFFFF) << 16) | (z & 0xFFFF);
}

/**
 * Add an object to a cell
 * @param {THREE.Object3D} obj - Object to add 
 * @param {THREE.Vector3} pos - Position of the object
 */
this.insert = function (obj, pos) {
	const [cx, cz] = this.getCellsCoords(pos);
	const key = this.hash(cx, cz);

	/**
	 * If key doesn't exist yet - 
	 * Add a new Map using the Hash Key as the key,
	 * And, a new Set as the value
	 */
	if ( !cells.has(key) ) {
		cells.set(key, new Set());
	}

	cells.get(key).add(obj);
	console.log(`[SHG] Object Added to Cell [${cx}, ${cz}]: `, `${obj.name}.${obj.uuid}`);
}

/**
 * Remove an object from a cell
 * @param {THREE.Object3D} obj - Object to remove
 * @param {THREE.Vector3} pos - Position of the object
 */
this.detach = function (obj, pos) {
	const [cx, cz] = this.getCellsCoords(pos);
	const key = this.hash(cx, cz);

	if ( !cells.has(key) ) return;
	
	const assignedCell = cells.get(key);
	assignedCell.delete(obj);
	
	console.log(`[SHG] Object Remove from Cell [${cx}, ${cz}]: `, `${obj.name}.${obj.uuid}`);
	if ( assignedCell.size === 0 ) {
		cells.delete(key);
		console.log(`[SHG] Cell [${cx}, ${cz}] is now empty. Removing...`);
	}
}

/**
 * Search for close objects based on the position of the trigger and the radius
 * @param {THREE.Vector3} pos - origin / where the trigger is located
 * @param {number} radius  - how big we are searching / looking
 * @returns {THREE.Object3D[]} - Contents (Object3D) of the cells nearby 
 */
this.queryNeighbors = function (pos, radius) {
	const [cx, cz] = this.getCellsCoords(pos);
	const nearby = new Set();

	const adjustedRadius = Math.ceil(radius / cellSize);

	for ( let x = -adjustedRadius; x <= adjustedRadius; x++ ) {
		for ( let z = -adjustedRadius; z <= adjustedRadius; z++ ) {
			const key = this.hash(cx + x, cz + z);
			if (!cells.has(key)) continue;
			for (const obj of cells.get(key)) {
				nearby.add(obj);
			}
		}
	}

	return [...nearby];
}

/**
 * Clear all cells
 */
this.clear = function () {
	cells.clear();
}