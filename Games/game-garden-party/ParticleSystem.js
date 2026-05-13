let scene;
let game;
let object;

// Called only once when the behavior is instantiated
this.init = function(_game) {

	game = _game;
	scene = _game.scene;

	// Initialize quality helper
	if (typeof EngineQualityBridge !== 'undefined') {
		EngineQualityBridge.init(game);
	}

}

// Called when the behavior is disposed
this.dispose = function() {
	// Clean up event listeners (backup in case onRemoved wasn't called)
	if (object) {
		object.removeEventListener(enableParticleEventName, toggleParticle);
		object.removeEventListener(disableParticleEventName, disableParticle);
		object.removeEventListener('effect.update-transform', updateTransform);
	}

	// Dispose Three.js resources
	if (particleGeometry) {
		particleGeometry.dispose();
		particleGeometry = null;
	}

	if (particlePoints) {
		if (particlePoints.material) {
			// Dispose shader material uniforms textures
			if (particlePoints.material.uniforms && particlePoints.material.uniforms.pointTexture) {
				const texture = particlePoints.material.uniforms.pointTexture.value;
				if (texture && texture.dispose) {
					texture.dispose();
				}
			}
			particlePoints.material.dispose();
		}
		if (particlePoints.parent) {
			particlePoints.parent.remove(particlePoints);
		}
		particlePoints = null;
	}

	// Clear large arrays to free memory
	_origin = null;
	positions = null;
	initialXYZ = null;
	scale = null;
	lifeTimes = null;
	currentLife = null;
	movementSpeed = null;
	colors = null;
	additionalRadius = null;
	usedVFXIndex = [];
	unusedVFXIndex = [];

	// Clear references
	scene = null;
	game = null;
	object = null;
	particleParent = null;
}

let particleCount;
let bufferedCount;

let enableParticleEventName;
let disableParticleEventName;

let particleTexture;
let startOnAwake;

const parentToThisObject = this.attributes.parentToThisObject;
const setCirclePosition = this.attributes.setCirclePosition;
const customPositionRadius = this.attributes.customPositionRadius;
const setSpherePosition = this.attributes.setSpherePosition;
const useFibonacciSphere = this.attributes.useFibonacciSphere;

const particleHexColor = {start: new THREE.Color(), end: new THREE.Color()};
const particleSize = {min: 0, max: 0};

const particleMovementX = {min: 0, max: 0};
const particleMovementY = {min: 0, max: 0};
const particleMovementZ = {min: 0, max: 0};

const particleTotalLifeTime = {min: 0, max: 0};

const particlePositionX = {min: 0, max: 0};
const particlePositionY = {min: 0, max: 0};
const particlePositionZ = {min: 0, max: 0};

let initialXYZ;

let lifeTimes;
let positions;
let scale;
let currentLife;
let movementSpeed;
let colors;

let _origin;

let particleGeometry;
let particlePoints;
let particleParent;
let enableParticle = false;
let gravity = 0.981;

const vfxGroup = new Map();
let usedVFXIndex = []
let startIndex = 0;
let vfxGroupKey = 0;

let additionalRadius;
// Called when the behavior is added to the target
this.onAdded = function() {

	object = this.target;

	// Optimize buffer and particle counts based on device capabilities
	let originalBufferedCount = this.attributes.bufferedCount;
	let originalParticleCount = this.attributes.particleCount;

	if (typeof EngineQualityBridge !== 'undefined') {
		// Check if particles should be disabled entirely
		if (!EngineQualityBridge.shouldEnableVFX('particles')) {
			console.log('Particles disabled for low-end device');
			return; // Exit early, don't create particle system
		}

		// Optimize counts based on device tier
		bufferedCount = EngineQualityBridge.getOptimizedBufferSize(originalBufferedCount);
		particleCount = EngineQualityBridge.getOptimizedParticleCount(originalParticleCount);
		console.log('Particle optimization - Original buffer:', originalBufferedCount, 'Optimized:', bufferedCount);
		console.log('Particle optimization - Original count:', originalParticleCount, 'Optimized:', particleCount);
	} else {
		bufferedCount = originalBufferedCount;
		particleCount = originalParticleCount;
		console.log('!!! BUFFERED COUNT !!!', bufferedCount);
	}

	_origin = new Float32Array(bufferedCount * 3);
	positions = new Float32Array(bufferedCount * 3);
	initialXYZ = new Float32Array(bufferedCount * 3);

	scale = new Float32Array(bufferedCount);
	lifeTimes = new Float32Array(bufferedCount);
	currentLife = new Float32Array(bufferedCount);
	movementSpeed = new Float32Array(bufferedCount * 3);
	colors = new Float32Array(bufferedCount * 3);

	additionalRadius = new Float32Array(bufferedCount);

	enableParticleEventName = this.attributes.enableParticleEventName;

	disableParticleEventName = this.attributes.disableParticleEventName;

	particleTexture = this.attributes.particleTexture;

	particleSize.min = this.attributes.particleSize_min;
	particleSize.max = this.attributes.particleSize_max;

	startOnAwake = this.attributes.startOnAwake;
	
	gravity = this.attributes.gravity;

	particleMovementX.min = this.attributes.particleMovement_minX;
	particleMovementX.max = this.attributes.particleMovement_maxX;
	particleMovementY.min = this.attributes.particleMovement_minY;
	particleMovementY.max = this.attributes.particleMovement_maxY;
	particleMovementZ.min = this.attributes.particleMovement_minZ;
	particleMovementZ.max = this.attributes.particleMovement_maxZ;

	particleTotalLifeTime.min = this.attributes.particleTotalLifeTime_min;
	particleTotalLifeTime.max = this.attributes.particleTotalLifeTime_max;

	particlePositionX.min = this.attributes.particlePosition_minX;
	particlePositionX.max = this.attributes.particlePosition_maxX;
	particlePositionY.min = this.attributes.particlePosition_minY;
	particlePositionY.max = this.attributes.particlePosition_maxY;
	particlePositionZ.min = this.attributes.particlePosition_minZ;
	particlePositionZ.max = this.attributes.particlePosition_maxZ;

	const startColor =  this.attributes.particleHexColor_start[0] === '#' ? this.attributes.particleHexColor_start : `#${this.attributes.particleHexColor_start}`;
	const endColor =  this.attributes.particleHexColor_end[0] === '#' ? this.attributes.particleHexColor_end : `#${this.attributes.particleHexColor_end}`;
	
	particleHexColor.start = new THREE.Color(startColor);
	particleHexColor.end = new THREE.Color(endColor);

	particleGeometry = new THREE.BufferGeometry();

	const _particleTexture = new THREE.TextureLoader().load(particleTexture);
	_particleTexture.encoding = THREE.LinearSRGBColorSpace;

	// Adjust particle size based on device capabilities
	let particleSizeMultiplier = 1.0;
	if (typeof EngineQualityBridge !== 'undefined') {
		const tier = EngineQualityBridge.getDeviceTier();
		if (tier === 'low') particleSizeMultiplier = 0.7;
		else if (tier === 'medium') particleSizeMultiplier = 0.85;
	}

	const particleMaterial = new THREE.ShaderMaterial({
		uniforms: {
			size: { value: 10.0 * particleSizeMultiplier },
			pointTexture: { value: _particleTexture },
		},
		vertexShader: `
			attribute float scale;
			attribute vec3 pColor;
			varying vec3 vColor;

			uniform float size;

			void main() {
				vColor = pColor;
				vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
				gl_PointSize = size * scale / -mvPosition.z;
				gl_Position = projectionMatrix * mvPosition;
			}
		`,
		fragmentShader: `
			uniform sampler2D pointTexture;
			varying vec3 vColor;

			void main() {
				vec4 texColor = texture2D(pointTexture, gl_PointCoord);
				if (texColor.a < 0.05) discard;
				gl_FragColor = vec4(vColor, 1.0) * texColor;
			}
		`,
		vertexColors: true,
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
	});
	// depthTest: (typeof EngineQualityBridge !== 'undefined' && EngineQualityBridge.isMobile()) ? true : false
	resetValues(0, bufferedCount);

	particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
	particleGeometry.setAttribute('pColor', new THREE.BufferAttribute(colors, 3));
	particleGeometry.setAttribute('scale', new THREE.BufferAttribute(scale, 1));
	particleGeometry.setDrawRange(0, 0);

	particlePoints = new THREE.Points(particleGeometry, particleMaterial);

	particlePoints.raycast = () => {};
	particlePoints.frustumCulled = false;
	
	if ( parentToThisObject ) {

		particleParent = object;
		
	}

	if ( startOnAwake ) {

		object.add(particlePoints);
		particleParent = object;
		enableParticle = startOnAwake;
		const origin = { x: 0, y: 0, z: 0 };
		addVFX(origin, object, 0);

	}
	
	particlePoints.position.set(0,0,0);

	object.addEventListener( enableParticleEventName, toggleParticle );
	object.addEventListener( disableParticleEventName, disableParticle );
	object.addEventListener( 'effect.update-transform', updateTransform );

}

// Called when the behavior is removed from the target
this.onRemoved = function() {

	object.removeEventListener( enableParticleEventName, toggleParticle );
	object.removeEventListener( disableParticleEventName, disableParticle );
	object.removeEventListener( 'effect.update-transform', updateTransform );

	// Call dispose to clean up all resources
	if (this.dispose) {
		this.dispose();
	}
}

// Called every frame to update the behavior
this.update = function(deltaTime) {

	if ( enableParticle && object.visible ) animateParticle(deltaTime);

}

// Called when attributes are updated
this.onAttributesUpdated = function() {}

function toggleParticle(data) {

	const addParticle = data.addParticle;
	const obj = data.obj;
	const origin = data.origin;
	const addRadius = data.objSize;

	if ( addParticle ) { 

		if ( !particlePoints.parent?.isScene ) scene.add(particlePoints);
		particlePoints.visible = true;
		particlePoints.position.set(0,0,0);
		addVFX(origin, obj, addRadius);
		enableParticle = true;

	} else {

		removeVFX(obj);
		if ( usedVFXIndex.length <= 0 ) enableParticle = false;

	}
	
}

const color = new THREE.Color(1,1,1);
let _positions;
let _colors;
let _scale;
function animateParticle(deltaTime) {

	_positions = particleGeometry.attributes.position.array;
	_colors = particleGeometry.attributes.pColor;
	_scale = particleGeometry.attributes.scale;
	
	for ( let j = 0; j < usedVFXIndex.length; j++ ) {
		const index = usedVFXIndex[j];
		
		//if ( index === 0 && bufferedCount === 10000 ) {
			// console.log ('!!! Position X !!!', _positions[index * 3 + 0]);
			// console.log ('!!! Position Y !!!', _positions[index * 3 + 1]);
			// console.log ('!!! Position Z !!!', _positions[index * 3 + 2]);
			// console.log ('!!! CurrentLife !!!', currentLife[index]);
			// console.log ('1!! Lifetime !!!', lifeTimes[index]);
		//}

		if ( currentLife[index] <= lifeTimes[index] ) {

			color.lerpColors(particleHexColor.start, particleHexColor.end, currentLife[index] / lifeTimes[index]);

			_positions[index * 3 + 0] +=  movementSpeed[index * 3 + 0] * deltaTime;
			movementSpeed[index * 3 + 1] -= gravity * deltaTime;
			_positions[index * 3 + 1] +=  movementSpeed[index * 3 + 1] * deltaTime;
			_positions[index * 3 + 2] +=  movementSpeed[index * 3 + 2] * deltaTime;

			//if ( index === 0 && bufferedCount === 10000 ) {
				// console.log ('!!! Position X !!!', _positions[index * 3 + 0]);
				// console.log ('!!! Position Y !!!', _positions[index * 3 + 1]);
				// console.log ('!!! Position Z !!!', _positions[index * 3 + 2]);
				// console.log ('!!! CurrentLife !!!', currentLife[index]);
				// console.log ('1!! Lifetime !!!', lifeTimes[index]);
			//}
			_colors.setXYZ(index, color.r, color.g, color.b);
			currentLife[index] += deltaTime;

		} else { //RESET

			if ( setCirclePosition ) circlePosition(_positions, false, 0, 0, index);
			else if ( setSpherePosition ) spherePosition(_positions, false, 0, 0, index);
			else if ( useFibonacciSphere ) fibonacciSpherePosition(_positions, false, 0, 0, index);
			else setPosition(_positions, false, 0, 0, index);

			_scale[index] = randomRange(particleSize.min, particleSize.max); 

			lifeTimes[index] = randomRange(particleTotalLifeTime.min, particleTotalLifeTime.max);

			movementSpeed[index * 3 + 0] = randomRange(particleMovementX.min, particleMovementX.max);
			movementSpeed[index * 3 + 1] = randomRange(particleMovementY.min, particleMovementY.max);
			movementSpeed[index * 3 + 2] = randomRange(particleMovementZ.min, particleMovementZ.max);

			const c = particleHexColor.start;
			
			_colors.setXYZ(index, c.r, c.g, c.b);
			currentLife[index] = 0;

		}

	}

	particleGeometry.attributes.position.needsUpdate = true;
	_scale.needsUpdate = true;
	_colors.needsUpdate = true;

}

function disableParticle() {

	//particleParent.remove(particlePoints);

}

function circlePosition(pos, resetAll = false, start = 0, end = 0, index = -1) {

	if ( resetAll ) {

		let theta = 0;
		const _theta = 360 / (end - start);

		for (let i = start; i < end; i++) {

			theta = i * _theta;
			const thetaRad = theta * (Math.PI / 180);
			const x = (customPositionRadius + additionalRadius[i]) * Math.cos(thetaRad) + _origin[i * 3 + 0];
			const y = _origin[i * 3 + 1];
			const z = (customPositionRadius + additionalRadius[i]) * Math.sin(thetaRad) + _origin[i * 3 + 2];

			initialXYZ[i * 3 + 0] = x;
			initialXYZ[i * 3 + 1] = y;
			initialXYZ[i * 3 + 2] = z;

			pos[i * 3 + 0] = x + randomRange(particlePositionX.min, particlePositionX.max); 
			pos[i * 3 + 1] = y + randomRange(particlePositionY.min, particlePositionY.max);    
			pos[i * 3 + 2] = z + randomRange(particlePositionZ.min, particlePositionZ.max); 

		}	

	} else {
		
		const x = initialXYZ[index * 3 + 0];
		const y = initialXYZ[index * 3 + 1];
		const z = initialXYZ[index * 3 + 2];

		pos[index * 3 + 0] = x + randomRange(particlePositionX.min, particlePositionX.max); 
		pos[index * 3 + 1] = y + randomRange(particlePositionY.min, particlePositionY.max);    
		pos[index * 3 + 2] = z + randomRange(particlePositionZ.min, particlePositionZ.max); 

	}

}

function spherePosition(pos, resetAll, start = 0, end = 0, index = -1) {

	if ( resetAll ) {

		let theta = 0;
		let phi = 0;
		const stacks = Math.floor(Math.sqrt(end));
		const segments = stacks;

		for(let i = start; i < stacks; i++) {

			phi = 90 - i * 180 / stacks;
			for(let j = start; j < segments; j++) {

				theta = j * 360 / segments;
				const thetaRad = theta * (Math.PI / 180);
				const x = (customPositionRadius + additionalRadius[i]) * Math.cos(phi) * Math.cos(thetaRad) + _origin[i * 3 + 0];
				const y = (customPositionRadius + additionalRadius[i]) * Math.cos(phi) * Math.sin(thetaRad) + _origin[i * 3 + 1];
				const z = (customPositionRadius + additionalRadius[i]) * Math.sin(phi) + _origin[i * 3 + 2];

				initialXYZ[i * 3 + 0] = x;
				initialXYZ[i * 3 + 1] = y;
				initialXYZ[i * 3 + 2] = z;

				pos[(j + (i * segments)) * 3 + 0] = x + randomRange(particlePositionX.min, particlePositionX.max); 
				pos[(j + (i * segments)) * 3 + 1] = y + randomRange(particlePositionY.min, particlePositionY.max);    
				pos[(j + (i * segments)) * 3 + 2] = z + randomRange(particlePositionZ.min, particlePositionZ.max);

			}

		}

	} else {

		const x = initialXYZ[index * 3 + 0];
		const y = initialXYZ[index * 3 + 1];
		const z = initialXYZ[index * 3 + 2];

		pos[index * 3 + 0] = x + randomRange(particlePositionX.min, particlePositionX.max); 
		pos[index * 3 + 1] = y + randomRange(particlePositionY.min, particlePositionY.max);    
		pos[index * 3 + 2] = z + randomRange(particlePositionZ.min, particlePositionZ.max);


	}

}

function fibonacciSpherePosition(pos, resetAll, start = 0, end = 0, index = -1) {

	if ( resetAll ) { 

		const goldenAngle = Math.PI * (3 - Math.sqrt(5));
		for (let i = start; i < end; i++) {

			const y = (1 - (i / (end - 1)) * 2);
			const r = Math.sqrt(1 - y * y);

			const theta = i * goldenAngle;

			const x = (Math.cos(theta) * r);
			const z = (Math.sin(theta) * r);

			const fx = x + _origin[i * 3 + 0];
			const fy = y + _origin[i * 3 + 1];
			const fz = z + _origin[i * 3 + 2];

			initialXYZ[i * 3 + 0] = fx;
			initialXYZ[i * 3 + 1] = fy;
			initialXYZ[i * 3 + 2] = fz;

			pos[i * 3 + 0] = (fx * (customPositionRadius + additionalRadius[i])) + randomRange(particlePositionX.min, particlePositionX.max); 
			pos[i * 3 + 1] = (fy * (customPositionRadius + additionalRadius[i])) + randomRange(particlePositionY.min, particlePositionY.max);    
			pos[i * 3 + 2] = (fz * (customPositionRadius + additionalRadius[i])) + randomRange(particlePositionZ.min, particlePositionZ.max); 

		}

	} else {

		const x = initialXYZ[index * 3 + 0];
		const y = initialXYZ[index * 3 + 1];
		const z = initialXYZ[index * 3 + 2];

		pos[index * 3 + 0] = (x * customPositionRadius) + randomRange(particlePositionX.min, particlePositionX.max); 
		pos[index * 3 + 1] = (y * customPositionRadius) + randomRange(particlePositionY.min, particlePositionY.max);    
		pos[index * 3 + 2] = (z * customPositionRadius) + randomRange(particlePositionZ.min, particlePositionZ.max); 

	}

}

function setPosition(pos, resetAll, start = 0, end = 0, index = -1) {

	if ( !resetAll ) {
		pos[index * 3 + 0] = _origin[index * 3 + 0] + randomRange(particlePositionX.min, particlePositionX.max); 
		pos[index * 3 + 1] = _origin[index * 3 + 1] + randomRange(particlePositionY.min, particlePositionY.max);    
		pos[index * 3 + 2] = _origin[index * 3 + 2] + randomRange(particlePositionZ.min, particlePositionZ.max); 

		return;
	}

	for ( let i = start; i < end; i++ ) {

		pos[i * 3 + 0] = _origin[i * 3 + 0] + randomRange(particlePositionX.min, particlePositionX.max); 
		pos[i * 3 + 1] = _origin[i * 3 + 1] + randomRange(particlePositionY.min, particlePositionY.max);    
		pos[i * 3 + 2] = _origin[i * 3 + 2] + randomRange(particlePositionZ.min, particlePositionZ.max); 

	}
}


function randomRange(min, max) {
	return (Math.random() * (max - min)) + min;
}

function resetValues( start, end = -1 ) {

	const _end = end < 0 ? bufferedCount : end;
	for (let i = start; i <= _end; i++) {

		positions[i * 3 + 0] = 0;
		positions[i * 3 + 1] = 0;
		positions[i * 3 + 2] = 0;

		scale[i] = 0;
		lifeTimes[i] = 0;
		
		movementSpeed[i * 3 + 0] = 0;
		movementSpeed[i * 3 + 1] = 0;
		movementSpeed[i * 3 + 2] = 0;

		colors[i * 3 + 0] = 0; 
		colors[i * 3 + 1] = 0; 
		colors[i * 3 + 2] = 0;

		_origin[i * 3 + 0] = 0;
		_origin[i * 3 + 1] = -50_000;
		_origin[i * 3 + 2] = 0;

	}

}

function setValues( start, countToReset = -1 ) {

	const count = countToReset < 0 ? bufferedCount : countToReset;

	if ( setCirclePosition ) circlePosition(positions, true, start, count);
	else if ( setSpherePosition ) spherePosition(positions, true, start, count);
	else if ( useFibonacciSphere ) fibonacciSpherePosition(positions, true, start, count);
	else setPosition(positions, true, start, count);

	for (let i = start; i < count + start; i++) {

		// positions[i * 3 + 0] = randomRange(particlePositionX.min, particlePositionX.max);
		// positions[i * 3 + 1] = randomRange(particlePositionY.min, particlePositionY.max);
		// positions[i * 3 + 2] = randomRange(particlePositionZ.min, particlePositionZ.max);

		scale[i] = randomRange(particleSize.min, particleSize.max);
		lifeTimes[i] = randomRange(particleTotalLifeTime.min, particleTotalLifeTime.max);
		
		movementSpeed[i * 3 + 0] = randomRange(particleMovementX.min, particleMovementX.max);
		movementSpeed[i * 3 + 1] = randomRange(particleMovementY.min, particleMovementY.max);
		movementSpeed[i * 3 + 2] = randomRange(particleMovementZ.min, particleMovementZ.max);

		colors[i * 3 + 0] = particleHexColor.start.r; 
		colors[i * 3 + 1] = particleHexColor.start.g; 
		colors[i * 3 + 2] = particleHexColor.start.b;

	}

}

function addVFX(origin, obj, addRadius) {

	if ( vfxGroup.has(obj.uuid) ) return;

	const newVFXGroup = [];
	const start = startIndex; // will be used for resetValues();
	//console.log(`*** START: ${start} ***`);
	for ( ; startIndex < particleCount + start; ++startIndex ) {

		_origin[startIndex * 3 + 0] = origin.x;
		_origin[startIndex * 3 + 1] = origin.y;
		_origin[startIndex * 3 + 2] = origin.z;
		additionalRadius[startIndex] = addRadius;
		newVFXGroup.push(startIndex);
		
	}


	//console.log(`*** START: ${startIndex} ***`);
	usedVFXIndex = usedVFXIndex.concat(newVFXGroup);
	// console.log(`*** UsedVFXIndex: ***` , usedVFXIndex);
	// console.log(`*** NewVFXGroup: ***` , newVFXGroup);
	vfxGroup.set(obj.uuid, newVFXGroup);
	// console.log(`*** vfxGroup: ***` , vfxGroup);
	// console.log(`*** _origin: ***` , _origin);

	setValues(start, particleCount + start);
	//console.log('*** ADDED VFXGROUP: ', new Map(vfxGroup));
	particleGeometry.setDrawRange(0, startIndex - 1);
}

function removeVFX(obj) {

	//console.log('VFX GROUP:', vfxGroup);
	if ( !obj || !vfxGroup.has(obj.uuid) ) return;

	// ------------- NON-SHIFT --------------//
	const vfx = vfxGroup.get(obj.uuid);

	resetValues(vfx[0], vfx[vfx.length - 1]);
	const setOfUsedIndex = new Set(usedVFXIndex);
	
	for ( const v in vfx ) {
		setOfUsedIndex.delete(v);
	} 

	usedVFXIndex = Array.from(setOfUsedIndex);

	// ------------- SHIFT --------------// FOR PERFORMANCE
	// const a = vfxGroup.get(obj.uuid);
	// shiftArrays( a[0], startIndex );

	// shiftMap(obj.uuid);

	// //console.log('*** REMOVED VFXGROUP: ', new Map(vfxGroup));
	// resetValues(usedVFXIndex.length - 3, usedVFXIndex.length - 1);
	// usedVFXIndex.length -= 3;
	// startIndex -= 3;
	// particleGeometry.setDrawRange(0, startIndex - 1);
	
}

function shiftMap(givenKey) {

	let given = givenKey;
	let iterator = vfxGroup.entries();
	let key;
	let nextValue;
	let oldValue;
	let givenChanged = false;

	for ( let i = 0; i < vfxGroup.size - 1; i++ ) {

		if ( !givenChanged ) key = iterator.next().value[0];
		if ( given === key ) {
			
			const next = iterator.next().value[0];
			nextValue = vfxGroup.get(next);
			vfxGroup.set(next, vfxGroup.get(given));
			
			key = -1;
			givenChanged = true;

		} else if ( givenChanged ) {

			const next = iterator.next().value[0];
			oldValue = nextValue;
			nextValue = vfxGroup.get(next);
			vfxGroup.set(next, oldValue);

		} 

	}

	vfxGroup.delete(given);

}

function shiftArrays(start, end) {

	for ( let i = start; i < end; i++ ) {
		initialXYZ[i * 3 + 0] = initialXYZ[ (i + 3) * 3 + 0 ];
		initialXYZ[i * 3 + 1] = initialXYZ[ (i + 3) * 3 + 1 ];
		initialXYZ[i * 3 + 2] = initialXYZ[ (i + 3) * 3 + 2 ];

		_origin[i * 3 + 0] = _origin[ (i + 3) * 3 + 0 ];
		_origin[i * 3 + 1] = _origin[ (i + 3) * 3 + 1 ];
		_origin[i * 3 + 2] = _origin[ (i + 3) * 3 + 2 ];
	}
	
}

function updateTransform(data){

	if ( !data.obj ) return;
	const vfx = vfxGroup.get(data.obj.uuid);
	if ( !vfx ) return;

	const size = data.objSize;

	for ( const v of vfx ) {

		additionalRadius[v] = size;

	}

}