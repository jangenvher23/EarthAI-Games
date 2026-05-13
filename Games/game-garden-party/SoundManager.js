let game;
let camera;
let scene;
let player;

let object;
let sound;

// Attributes
let musicVolume;
let sfxVolume;
let music

let listener;
let musicTracks = new Map();
let sfxTracks = new Map();

let currentMusic;
// let musics;
// let sfx;

// TODO: TEMPORARY
let daytimeMusic;
let nighttimeMusic;
let rainMusic;
let snowMusic;
// END

const audioLoader = new THREE.AudioLoader();


let isMute = false;
const muteListeners = new Set();

// Called only once when the behavior is instantiated
this.init = function(_game) {
    console.log(`QQQ Initializing Sounds`);
	game = _game;
	scene = game.scene;
	camera = game.camera;
    player = game.player;

    musicVolume = this.attributes.musicVolume;
    sfxVolume = this.attributes.sfxVolume;

    initializeListener();
    getMutePref();
    globalThis.toggleAudioMute = toggleAudioMute;
    globalThis.getMute = getMute;
    globalThis.playMusic = playMusic;
    globalThis.stopMusic = stopMusic;
    globalThis.loadSound = loadSound;
    globalThis.registerAudioMuteListener = registerAudioMuteListener;
    globalThis.unregisterAudioMuteListener = unregisterAudioMuteListener;
}


// Called when the behavior is added to the target
this.onAdded = function() {
	object = game.player;
    
    loadMusic();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    // removeEventListeners();
    stopAllAudio();
}

function initializeListener() {
    listener = new THREE.AudioListener();
    camera.add(listener);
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

    // sound.setVolume(volume);
    for (const [id, music] of musicTracks.entries()) {
        const multiplier = getMultiplier(id);
		
		const gain = music.getOutput().gain;
		const ctx = music.context;
		gain.cancelScheduledValues(ctx.currentTime);
		music.setVolume(isMute ? 0: musicVolume * multiplier); 
    }

    for (const [id, sfx] of sfxTracks.entries()) {
		const multiplier = getMultiplier(id);
        sfx.setVolume(isMute ? 0 : musicVolume * multiplier);
	}

    localStorage.setItem('audioMute', isMute.toString());
    notifyMuteListeners();
    return isMute;
}

function registerAudioMuteListener(listener) {
    if (typeof listener !== 'function') {
        return () => {};
    }

    muteListeners.add(listener);
    try {
        listener(isMute);
    } catch (err) {
        console.error('[SoundManager] Error invoking mute listener', err);
    }

    return () => unregisterAudioMuteListener(listener);
}

function unregisterAudioMuteListener(listener) {
    if (!listener) {
        return;
    }
    muteListeners.delete(listener);
}

function notifyMuteListeners() {
    for (const listener of muteListeners) {
        try {
            listener(isMute);
        } catch (err) {
            console.error('[SoundManager] Error notifying mute listener', err);
        }
    }
}

function playMusic(id) {
    const music = musicTracks.get(id);
    if (!music)
        return;

	if ( currentMusic ) {
		fadeOut(currentMusic, 2);
	}

	const multiplier = id === "BGM_DAYTIME" ? 0.4 : 1;
	const targetVolume = isMute ? 0 : musicVolume * multiplier;
	fadeIn(music, targetVolume, 4);
	currentMusic = music;

}

function stopMusic(duration = 2) {
	if (currentMusic) {
		fadeOut(currentMusic, duration);
		currentMusic = null;
	}
}

function playSfx() {

}

function fadeIn(music, volume = 1, duration = 1) {
	const gain = music.getOutput().gain;
	const ctx = music.context;
	gain.cancelScheduledValues(ctx.currentTime);
	gain.setValueAtTime(0, ctx.currentTime);
	gain.linearRampToValueAtTime(volume, ctx.currentTime + duration);
	music.play();
}

function fadeOut(music, duration = 1) {
	const gain = music.getOutput().gain;
	const ctx = music.context;
	gain.cancelScheduledValues(ctx.currentTime);
	gain.setValueAtTime(gain.value, ctx.currentTime);
	gain.linearRampToValueAtTime(0.0, ctx.currentTime + duration);
	globalThis.rafDelay(duration * 1000).then(() => {
		music.stop();
	});
}

function fadeOutAllMusic(duration = 1) {
	for (const music of musicTracks.values())
        fadeOut(music, duration);
}

function stopAllAudio() {
    stopAllMusic();
    stopAllSfx();
}

function stopAllMusic() {
    for (const music of musicTracks.values())
        music.stop();
}

function stopAllSfx() {
    for (const sfx of sfxTracks.values())
        sfx.stop();
}

async function loadMusic() {
    const [
        daytime,
        nighttime,
        rain,
        snow
    ] = await Promise.all([
        loadSound("BGM_DAYTIME", "Wonder of the Garden Loop 1", "music", true, true),
        loadSound("BGM_NIGHTTIME", "Farming RPG - Stargazing (Loopable)", "music", true),
        loadSound("BGM_RAIN", "weather_rain", "music", true),
        loadSound("BGM_FROST", "Weather_Snow", "music", true)
    ]);

    daytimeMusic = daytime;
    nighttimeMusic = nighttime;
    rainMusic = rain;
    snowMusic = snow;
}

async function loadSound(id, name, type = "music" | "sfx", loop, playNow = false) {
    const soundUrl =`${globalThis.endpointUrl}/sound/${type}/${name}.mp3`;
    const soundAudio = new THREE.Audio(listener);
    
    return new Promise((resolve, reject) => {
        audioLoader.load(
        soundUrl,
        (buffer) => {
            soundAudio.setBuffer(buffer);
            soundAudio.setLoop(loop);
            let multiplier = getMultiplier(id);

            soundAudio.setVolume(isMute ? 0 : musicVolume * multiplier);
            if (playNow) {
                soundAudio.play();
				currentMusic = soundAudio;
			}
            
            switch (type) {
                case "music":
                    musicTracks.set(id, soundAudio);
                    break;
                case "sfx":
                    sfxTracks.set(id, soundAudio);
                    break;
            }
            
            resolve(soundAudio);
        },
        undefined,
        (err) => reject(err)
        );
    });
}

function getMultiplier(id) {
	let multiplier = 0;
	switch (id) {
		case "BGM_DAYTIME":
			multiplier = 0.4;
			break;
		case "SFX_WALK":
			multiplier = 0.5;
			break;
		case "SFX_RUN":
			multiplier = 0.5;
			break;
		default:
			multiplier = 1;
			break;
	}

	return multiplier;
}
