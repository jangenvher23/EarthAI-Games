const listener = new THREE.AudioListener();
const loader = new THREE.AudioLoader();

let game;
let erth;
this.init = function (_game) {
  game = _game;
  erth = this.erth;

  game.camera.add(listener);
}

this.onStart = function () { }

window.getSFX = async function (data) {
  const derivatives = await erth.asset.getAssetDerivatives(data);
  const sfxData = derivatives.find(d => d.type === 'audio');
  const sfx = sfxData.dataUrl;
  return sfx;
}

window.loadSound = async function (
  dataUrl,
  loop = false,
  volume = 1,
  autoplay = false
) {
  const sound = new THREE.Audio(listener);

  return new Promise((resolve, reject) => {
    loader.load(
      dataUrl,
      (buffer) => {
        sound.setBuffer(buffer);
        sound.setLoop(loop);

        sound.setVolume(volume);
        if (autoplay) {
          sound.play();
        }

        resolve(sound);
      },
      undefined,
      (err) => reject(err)
    );
  });
}

window.loadPositionalAudio = function (
  dataUrl,
  parent,
  position = new THREE.Vector3(),
  refDistance = 1,
  loop = false,
  volume = 1,
  autoplay = false
) {
  const positionalSound = new THREE.PositionalAudio(listener);
  positionalSound.position.copy(position);
  parent.add(positionalSound);

  return new Promise((resolve, reject) => {
    loader.load(
      dataUrl,
      (buffer) => {
        positionalSound.setBuffer(buffer);
        positionalSound.setLoop(loop);
        positionalSound.setVolume(volume);
        positionalSound.setRefDistance(refDistance);

        if (autoplay) {
          positionalSound.play();
        }

        resolve(positionalSound);
      },
      undefined,
      (err) => reject(err)
    );
  });
}