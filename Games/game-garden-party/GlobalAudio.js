let game;
let camera;
let scene;
let object;
let sound;

let isMute = false;

// Called only once when the behavior is instantiated
this.init = function(_game) {
	game = _game;
	scene = game.scene;
	camera = game.camera;

    getMutePref();
    globalThis.toggleAudioMute = toggleAudioMute;
    globalThis.getMute = getMute;
}

// const music = [
//     "https://fit-macaque-adjusted.ngrok-free.app/api/v1/sound/music/Liebesleid.ogg",
//     "https://fit-macaque-adjusted.ngrok-free.app/api/v1/sound/music/CanonInDMajor.ogg"
// ];

const music = [ '/sound/music/Liebesleid.ogg', '/sound/music/CanonInDMajor.ogg' ];
//const music = [ "https://server-growafarm.onrender.com/api/v1/sound/music/Liebesleid.ogg", "https://server-growafarm.onrender.com/api/v1/sound/music/CanonInDMajor.ogg"];
// Called when the behavior is added to the target
this.onAdded = function() {

	object = game.player;
	
    const randomMusic = Math.floor(Math.random() * 2);

    // create a global audio source
    console.error(music[randomMusic]);

    getMusic(globalThis.endpointUrl + music[randomMusic]).then((data) => {
 
        // load a sound and set it as the Audio object's buffer
        sound = new THREE.Audio( data.listener );
        const audioLoader = new THREE.AudioLoader();
        //audioLoader.load( arrayBuffer, function( buffer ) {

            sound.setBuffer( data.arrayBuffer );
            sound.setLoop( true );
            const volume = isMute ? 0 : 0.35;
            sound.setVolume(volume);
            sound.play();

        //});

    });
}

// Called when the behavior is removed from the target
this.onRemoved = function() {

    if (sound)
        sound.stop();

}

function getMutePref() {
    const storedMute = localStorage.getItem('audioMute') ?? "false";
    isMute = storedMute === 'true';
}

function getMute() {
    return isMute;
}

function toggleAudioMute() {
    isMute = !isMute;

    const volume = isMute ? 0 : 0.35;
    sound.setVolume(volume);

    localStorage.setItem('audioMute', isMute.toString());
    return isMute;
}

async function getMusic(url) {

	try {

		const res = await fetch(url, {
			  
			headers: {
				"Content-Type": "application/json"
			}

		});
		
		if ( !res.ok ) throw new Error("Cannot Retrieve Field Data");

        const listener = new THREE.AudioListener();
        camera.add( listener );
		const arrayBuffer = await res.arrayBuffer();

        const audioContext = listener.context;

        const buffer = await audioContext.decodeAudioData(arrayBuffer);

        return { arrayBuffer: buffer, listener: listener };

	} catch (err) {

		console.error('Error:', err);

		return undefined;

	}

}
