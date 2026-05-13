let scene;
let game;
let object;
let rippleEffect;
let tasks = [];
// Called only once when the behavior is instantiated
this.init = function(_game) {

	game = _game;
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

	object = this.target;

  rainEffect = scene.getObjectByProperty('uuid', this.attributes.rainEffect);
	rippleEffect = scene.getObjectByProperty('uuid', this.attributes.rippleEffect);

	object.addEventListener( 'weather.toggle-rain', toggleRain );

}

// Called when the behavior is removed from the target
this.onRemoved = function() {

	object.removeEventListener( 'weather.toggle-rain', toggleRain );

}

// Called every frame to update the behavior
this.update = function(deltaTime) {

}

// Called when attributes are updated
this.onAttributesUpdated = function() {

}
let isRain = false;
let mutationStartTimer = 0;

function toggleRain(data) {

	const toggleState = data?.isRain === true;
	isRain = toggleState;

	if (rainEffect) {
		rainEffect.dispatchEvent({ type: 'vfx.toggle', toggle: toggleState });
	} else {
		console.warn('[WeatherRain] rainEffect not found, skipping toggle');
	}
	setTimeout(() => {
		requestAnimationFrame(toggleRippleVFX);
	}, 1000 );

	if (!toggleState) {
		return;
	}

	const reason = data?.reason ?? '';
	const isCustomTrigger = typeof reason === 'string' && reason.startsWith('custom-');

	if (isCustomTrigger) {
		return;
	}

	mutationStartTimer = Date.now();

	rafDelayFunc(1_000).then(() => {
    tasks.length = 0;
		const plants = scene.getObjectsByProperty('isPlant', true);
		for ( let i = 0; i < plants.length; i++ ) {
			tasks.push(() => {
				plants[i].dispatchEvent( { type: 'weather.add-mutation', mutation: 'wet'} );
			});
		}
		processQueue();
	});

}
function toggleRippleVFX() {
	if (rippleEffect) {
		rippleEffect.dispatchEvent( { type: 'vfx.toggle', toggle: isRain } );
	}
}

const rafDelayFunc = (ms) => {
	return new Promise(resolve => {
	  let start;
	  function step(timestamp) {
		 if (!start) start = timestamp;
		 (timestamp - start >= ms) ? resolve() : requestAnimationFrame(step);
	  }
	  requestAnimationFrame(step);
	});
}

async function processQueue(perFrame = 5) {
	let count = 0;
  globalThis.shuffleArray?.(tasks);
	while(count < perFrame &&  tasks.length > 0) {
		const task = tasks.shift();
		task();
		count++
    await rafDelayFunc(1_000);
	}

  if (tasks.length > 0 && isRain) {
    await rafDelayFunc(10_000);

    if (isRain)
      await processQueue(5);
  }
} 