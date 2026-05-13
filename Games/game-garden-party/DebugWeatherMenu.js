const body =
  `
<div class='testColorWindow' style='display: none;'>
    <div class = 'debugWeatherUI'> <span> Room: </span><span id='weather_room_label'>-</span></div>
    <div class = 'debugWeatherUI'> <span> Directional Light Color: </span>
                <input placeholder='#808080'/ id='directional_color_text'>
                <input id='directional_color' type='color' value='#808080'/>
    </div>
    <div class = 'debugWeatherUI'> <span> Directional Light Intensity: </span>
                <input placeholder='8'/ id='directional_intensity'>
    </div>
    <div class = 'debugWeatherUI'> <span> Ambient Light Color: </span>
                <input placeholder='#808080'/ id = 'ambient_color_text'>
                <input id='ambient_color' type='color' value='#808080'/>
    </div>
    <div class = 'debugWeatherUI'> <span> Ambient Light Intensity: </span>
                <input placeholder='3'/ id='ambient_intensity'>
    </div>
    <div class = 'debugWeatherUI'> <span> Hemisphere Light Sky Color: </span>
                <input placeholder='#808080'/ id='hemisphere_skyColor_text'>
                <input id='hemisphere_skyColor' type='color' value='#808080'/>
    </div>
    <div class = 'debugWeatherUI'> <span> Hemisphere Light Ground Color: </span>
                <input placeholder='#808080'/ id='hemisphere_groundColor_text'>
                <input id='hemisphere_groundColor' type='color' value='#808080'/>
    </div>
    <div class = 'debugWeatherUI'> <span> Hemisphere Intensity: </span>
                <input placeholder='8'/ id='hemisphere_intensity'>
    </div>\
    <div class = 'debugWeatherUI'> <span> Enable Fog: </span>
                <input id='fog_enable' type="checkbox">
    </div>
    <div class = 'debugWeatherUI'> <span> Fog Color: </span>
                <input placeholder='#808080'/ id='fog_color_text'>
                <input id='fog_color' type='color' value='#808080'/>
    </div>
    <div class = 'debugWeatherUI'> <span> Fog Density: </span>
                <input placeholder='0.0075'/ id='fog_density'>
    </div>

</div>
`
const style =
  `
.testColorWindow {

    position: absolute;
	bottom: 0%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: #aaaaaa;
    padding: 10px 10px 10px 10px;

}

.debugWeatherUI {
  padding: 0px 0px 5px 0px;
}
`
let scene;
let game;
let app;
// Called only once when the behavior is instantiated
this.init = function (_game) {

  scene = _game.scene;
  game = _game;
  app = _game.app;

}

let object;
let testUI;
let ambient_color;
let ambient_color_text;
let directional_color;
let directional_color_text;
let hemisphere_skyColor;
let hemisphere_skyColor_text;
let hemisphere_groundColor;
let hemisphere_groundColor_text;
let ambient_intensity;
let directional_intensity;
let hemisphere_intensity;
let weather_room_label;

let fog_enable;
let fog_color;
let fog_color_text;
let fog_density;

let _ambientLight;
let _directionalLight;
let _hemisphereLight;
let _fog;


function updateRoomLabel() {
  const rid = (globalThis && globalThis.roomId) || 'global';
  if (weather_room_label) weather_room_label.textContent = rid;
}

let newFog;
// Called when the behavior is added to the target
this.onAdded = function () {

  object = this.target;

  if (!globalThis.enabledDebugMode) return;
  testUI = drawUI();

  newFog = new THREE.FogExp2(0x000000, 0.00025);

  _ambientLight = scene.getObjectByName('AmbientLight');
  _directionalLight = scene.getObjectByName('Directional');
  _hemisphereLight = scene.getObjectByName('HemisphereLight');
  _fog = scene.fog ?? newFog;

  ambient_color = document.getElementById('ambient_color');
  ambient_color_text = document.getElementById('ambient_color_text');

  directional_color = document.getElementById('directional_color');
  directional_color_text = document.getElementById('directional_color_text');

  hemisphere_skyColor = document.getElementById('hemisphere_skyColor');
  hemisphere_skyColor_text = document.getElementById('hemisphere_skyColor_text');

  hemisphere_groundColor = document.getElementById('hemisphere_groundColor');
  hemisphere_groundColor_text = document.getElementById('hemisphere_groundColor_text');

  ambient_intensity = document.getElementById('ambient_intensity');
  directional_intensity = document.getElementById('directional_intensity');
  hemisphere_intensity = document.getElementById('hemisphere_intensity');

  fog_enable = document.getElementById('fog_enable');
  fog_color = document.getElementById('fog_color');
  weather_room_label = document.getElementById('weather_room_label');
  fog_color_text = document.getElementById('fog_color_text');
  fog_density = document.getElementById('fog_density');

  EventBus.instance.subscribe("debug.set-values", onUpdateValues);
  EventBus.instance.subscribe("weather-server-snapshot", onRoomSignal);
  EventBus.instance.subscribe("weather-server-updated", onRoomSignal);
  EventBus.instance.subscribe("room:assigned", onRoomSignal);
  document.addEventListener('keydown', onKeyDown);

  updateRoomLabel();
}

function onRoomSignal(data) {
  updateRoomLabel();
}


// Called when the behavior is removed from the target
this.onRemoved = function () {

  EventBus.instance.unsubscribe("debug.set-values", onUpdateValues);
  EventBus.instance.unsubscribe("weather-server-snapshot", onRoomSignal);
  EventBus.instance.unsubscribe("weather-server-updated", onRoomSignal);
  removeInputListeners();

}

function addInputListeners() {

  ambient_color.addEventListener('input', onAmbientColorChange);
  ambient_color_text.addEventListener('input', onAmbientColorTextChange);

  directional_color.addEventListener('input', onDirectionalColorChange);
  directional_color_text.addEventListener('input', onDirectionalColorTextChange);

  hemisphere_skyColor.addEventListener('input', onHemisphereSkyColorChange);
  hemisphere_skyColor_text.addEventListener('input', onHemisphereSkyColorTextChange);
  hemisphere_groundColor.addEventListener('input', onHemisphereGroundColorChange);
  hemisphere_groundColor_text.addEventListener('input', onHemisphereGroundColorTextChange);

  ambient_intensity.addEventListener('input', onAmbientIntensityChange);
  directional_intensity.addEventListener('input', onDirectionalIntensityChange);
  hemisphere_intensity.addEventListener('input', onHemisphereIntensityChange);

  fog_enable.addEventListener('input', onFogEnableChange);
  fog_color.addEventListener('input', onFogColorChange);
  fog_color_text.addEventListener('input', onFogColorTextChange);
  fog_density.addEventListener('input', onFogDensityChange);

}

function removeInputListeners() {

  ambient_color.removeEventListener('input', onAmbientColorChange);
  ambient_color_text.removeEventListener('input', onAmbientColorTextChange);

  directional_color.removeEventListener('input', onDirectionalColorChange);
  directional_color_text.removeEventListener('input', onDirectionalColorTextChange);

  hemisphere_skyColor.removeEventListener('input', onHemisphereSkyColorChange);
  hemisphere_skyColor_text.removeEventListener('input', onHemisphereSkyColorTextChange);
  hemisphere_groundColor.removeEventListener('input', onHemisphereGroundColorChange);
  hemisphere_groundColor_text.removeEventListener('input', onHemisphereGroundColorTextChange);

  ambient_intensity.removeEventListener('input', onAmbientIntensityChange);
  directional_intensity.removeEventListener('input', onDirectionalIntensityChange);
  hemisphere_intensity.removeEventListener('input', onHemisphereIntensityChange);

}

// Called every frame to update the behavior
this.update = function (deltaTime) { }

// let target;
// function onObjectPicked(origin, obj) {

// 	if ( !!obj.userData.testObject ) {

//         target = obj;
//         selected.innerHTML = obj.name;
//         testUI.style = 'display: block; pointer-events: all;';

//         s_color.removeEventListener('input', onAmbientColorChange);
//         s_emissive.removeEventListener('input', onAmbientColorTextChange);
//         t_color.removeEventListener('input', onAmbientIntensityChange);
//         t_emissive.removeEventListener('input', onDirectionalIntensityChange);

//         t_color.value = `#${obj.children[0].material.color.getHexString().toUpperCase()}`;
//         t_emissive.value =  `#${obj.children[0].material.emissive.getHexString().toUpperCase()}`;
//         s_color.value = `#${obj.children[0].material.color.getHexString().toUpperCase()}`;
//         s_emissive.value =  `#${obj.children[0].material.emissive.getHexString().toUpperCase()}`;

//         s_color.addEventListener('input', onAmbientColorChange);
//         s_emissive.addEventListener('input', onAmbientColorTextChange);
//         t_color.addEventListener('input', onAmbientIntensityChange);
//         t_emissive.addEventListener('input', onDirectionalIntensityChange);
//         // button.removeEventListener("click", changeColors);
//         // button.addEventListener("click", changeColors);

// 	}

// }

function drawUI() {
  const element = document.createElement('div');
  element.id = 'test'
  element.innerHTML = body;

  const hudContainer = document.querySelector(`#hud-view-container`);
  hudContainer.appendChild(element);

  const _style = document.createElement("style");
  _style.textContent = style;
  document.head.appendChild(_style);

  return document.querySelector(`.testColorWindow`);

}

let toggle = false;
function onKeyDown(event) {

  if (globalThis.enabledDebugMode && event.code === 'Slash') {
    toggle = !toggle;
    toggleUI(toggle);
  }
}

function toggleUI(toggle) {

  if (toggle) {
    testUI.style = 'display: block; pointer-events: all;';
    updateValues();
    addInputListeners();
  } else {
    testUI.style = 'display: none; pointer-events: none;';
    removeInputListeners();
  }

}

function onUpdateValues(event, data) {
  updateValues(data);
  const rid = (globalThis && globalThis.roomId) || 'global';
  if (weather_room_label) weather_room_label.textContent = rid;
}

function updateValues(data = null) {
  if (!data) {
    ambient_color.value = "#" + _ambientLight.color.getHexString();
    ambient_color_text.value = "#" + _ambientLight.color.getHexString();
    ambient_intensity.value = _ambientLight.intensity;

    directional_color.value = "#" + _directionalLight.color.getHexString();
    directional_color_text.value = "#" + _directionalLight.color.getHexString();
    directional_intensity.value = _directionalLight.intensity;

    hemisphere_skyColor.value = "#" + _hemisphereLight.color.getHexString();
    hemisphere_skyColor_text.value = "#" + _hemisphereLight.color.getHexString();
    hemisphere_groundColor.value = "#" + _hemisphereLight.groundColor.getHexString();
    hemisphere_groundColor_text.value = "#" + _hemisphereLight.groundColor.getHexString();
    hemisphere_intensity.value = _hemisphereLight.intensity;

    if (!scene.fog) return;
    _fog = scene.fog;
    fog_enable.checked = true;
    fog_color.value = '#' + _fog.color.getHexString();
    fog_color_text.value = '#' + _fog.color.getHexString();
    fog_density.value = _fog.density;
  } else {

    ambient_color.value = "#" + data.ambientColor.toString(16).padStart(6, "0");
    ambient_color_text.value = "#" + data.ambientColor.toString(16).padStart(6, "0");
    ambient_intensity.value = data.ambientIntensity;

    directional_color.value = "#" + data.directionalColor.toString(16).padStart(6, "0");
    directional_color_text.value = "#" + data.directionalColor.toString(16).padStart(6, "0");
    directional_intensity.value = data.directionalIntensity;

    hemisphere_skyColor.value = "#" + data.hemisphereSkyColor.toString(16).padStart(6, "0");
    hemisphere_skyColor_text.value = "#" + data.hemisphereSkyColor.toString(16).padStart(6, "0");
    hemisphere_groundColor.value = "#" + data.hemisphereGroundColor.toString(16).padStart(6, "0");
    hemisphere_groundColor_text.value = "#" + data.hemisphereGroundColor.toString(16).padStart(6, "0");
    hemisphere_intensity.value = data.hemisphereIntensity;

    if (!data.fogEnable) return;
    _fog = scene.fog;
    fog_enable.checked = data.fogEnable;
    fog_color.value = "#" + data.fogColor.getHexString();
    fog_color_text.value = "#" + data.fogColor.getHexString();
    fog_density.value = data.fogDensity;
  }
}

function onAmbientColorChange() {
  ambient_color_text.value = ambient_color.value.toUpperCase();
  _ambientLight.color.setHex(parseInt(ambient_color_text.value.replace('#', ''), 16));
}
function onAmbientColorTextChange() {
  ambient_color.value = ambient_color_text.value.toUpperCase();
  _ambientLight.color.setHex(parseInt(ambient_color_text.value.replace('#', ''), 16));
}
function onAmbientIntensityChange() {
  _ambientLight.intensity = parseInt(ambient_intensity.value);
}

function onDirectionalColorChange() {
  directional_color_text.value = directional_color.value.toUpperCase();
  _directionalLight.color.setHex(parseInt(directional_color_text.value.replace('#', ''), 16));
}

function onDirectionalColorTextChange() {
  directional_color.value = directional_color_text.value.toUpperCase();
  _directionalLight.color.setHex(parseInt(directional_color_text.value.replace('#', ''), 16));
}

function onDirectionalIntensityChange() {
  _directionalLight.intensity = parseInt(directional_intensity.value);
}

function onHemisphereSkyColorChange() {
  hemisphere_skyColor_text.value = hemisphere_skyColor.value.toUpperCase();
  _hemisphereLight.color.setHex(parseInt(hemisphere_skyColor_text.value.replace('#', ''), 16));
}

function onHemisphereSkyColorTextChange() {
  hemisphere_skyColor.value = hemisphere_skyColor_text.value.toUpperCase();
  _hemisphereLight.color.setHex(parseInt(hemisphere_skyColor_text.value.replace('#', ''), 16));
}

function onHemisphereGroundColorChange() {
  hemisphere_groundColor_text.value = hemisphere_groundColor.value.toUpperCase();
  _hemisphereLight.groundColor.setHex(parseInt(hemisphere_groundColor_text.value.replace('#', ''), 16));
}

function onHemisphereGroundColorTextChange() {
  hemisphere_groundColor.value = hemisphere_groundColor_text.value.toUpperCase();
  _hemisphereLight.groundColor.setHex(parseInt(hemisphere_groundColor_text.value.replace('#', ''), 16));
}

function onHemisphereIntensityChange() {
  _hemisphereLight.intensity = parseInt(hemisphere_intensity.value);
}

function onFogEnableChange() {

  if (fog_enable.checked) {
    _fog = scene.fog ?? newFog;
  } else {
    _fog = undefined;
  }

  if (!_fog) return;
  _fog.density = parseFloat(fog_density.value);
  _fog.color.setHex(parseInt(fog_color_text.value.replace('#', ''), 16));
}

function onFogColorChange() {
  if (!scene.fog) return;
  fog_color_text.value = fog_color.value.toUpperCase();
  _fog.color.setHex(parseInt(fog_color_text.value.replace('#', ''), 16));
}

function onFogColorTextChange() {
  if (!scene.fog) return;
  fog_color.value = fog_color_text.value.toUpperCase();
  _fog.color.setHex(parseInt(fog_color_text.value.replace('#', ''), 16));
}

function onFogDensityChange() {
  if (!scene.fog) return;
  _fog.density = parseFloat(fog_density.value);
}