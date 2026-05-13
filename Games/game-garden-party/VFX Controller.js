let object;
let game;

let vfx;
let vfxSystem;
let eventNames;
this.init = function(_game) {
    game = _game;
}

let unsubscribe;
this.onStart = function() {
  object = this.target;

  const playOnStart = this.attributes.playOnStart;
  eventNames = this.attributes.eventNames;

  vfx = object.children.find(c => "system" in c);
  vfxSystem = vfx?.system;

  if(!vfx || !vfxSystem) {
    console.error('[VFX] No VFX System found');
    return;
  }
  
  if (playOnStart) vfxSystem.play?.();
  else vfxSystem.stop?.();

  subscribeToEvents(eventNames);
}

this.onStop = function() {
  unsubscribeToEvents(eventNames);
}

this.dispose = function() {
  unsubscribeToEvents(eventNames);
}

function subscribeToEvents() {
  if ( eventNames.length < 1 ) return;

  for ( const event of eventNames ) {
    object.addEventListener(event, onEventCall);
  }
}

function unsubscribeToEvents() {
  for ( const event of eventNames ) {
    object.removeEventListener(event, onEventCall);
  }
}

function onEventCall(data) {
  if ( data.toggle )
    vfxSystem.play?.();
  else
    vfxSystem.stop?.();
}