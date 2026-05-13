
const farmMarkerStyle = `
    #ui-farm-marker {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      height: 244px;
      width: 300px;
    }
    
    .farm-marker {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      width: 100%;
      height: 100%;
      row-gap: 8px;
      pointer-events: none;
      
      .marker {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 160px;
        width: 160px;
        background: var(--Shops-Yellow-500, #FBD24A);
        border: 8px solid var(--Shops-Yellow-700, #977E2C);
        box-sizing: border-box;
        border-radius: 100%;
        box-shadow: 0px 4px 0px 0px #64541E;
        flex-shrink: 0;
        
        /* Modified to avoid weird image rendering on safari mac and iPhone */
        .icon {
          width: 106.67px;
          height: 106.67px;
          transform: translateZ(0);
          backface-visibility: hidden;
          shape-rendering: geometricPrecision;
          text-rendering: geometricPrecision;
          image-rendering: -webkit-optimize-contrast;
        }
      }
      
      /* Label modified to force single-line vertical alignment */
      /* Prevent Safari from wrapping */

      .label {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 58px;
      font-family: var(--default-font-family);
      color: var(--Shops-Yellow-500, #FBD24A);
      -webkit-text-stroke: 5px #64541E;
      paint-order: var(--paint-fill-outer-stroke);
      font-size: 48px;
      line-height: 58px; 
      font-weight: 700;
      letter-spacing: 1.5px;
      text-shadow: 0px 4px 2px #322A0F;
      white-space: nowrap; 
      overflow: hidden; 
    }
    }

    @supports (-webkit-touch-callout: none) {
      #ui-farm-marker {
        display: flex;
        justify-content: center !important;
        align-items: center !important;
        -webkit-transform: translateZ(0);
        transform: translateZ(0);
        will-change: transform;
      }

      .farm-marker {
        display: flex !important;
        justify-content: center !important;
        align-items: center !important;
        flex-direction: column;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
      }

      .farm-marker .label {
        position: relative;
        top: 0;
        margin: 0 auto;
        transform: translateY(0);
        text-align: center;
      }
    }
`;

const farmMarkerHtml = `
    <div id="farm-marker" class="farm-marker">
      <div class="marker">
        <svg class="icon" viewBox="0 0 130 128" fill="none">
          <g filter="url(#filter0_i_894_13691)">
            <path d="M16.5737 65.9058C16.5737 65.0727 16.7689 64.2512 17.1436 63.5071L31.39 35.2164C31.7918 34.4186 32.3875 33.7345 33.1224 33.2268L58.5427 15.6686C60.3669 14.4085 62.7805 14.4085 64.6048 15.6686L90.0251 33.2268C90.76 33.7345 91.3557 34.4186 91.7574 35.2164L106.004 63.5071C106.379 64.2512 106.574 65.0727 106.574 65.9058V106.539C106.574 109.485 104.186 111.873 101.24 111.873H21.9071C18.9615 111.873 16.5737 109.485 16.5737 106.539V65.9058Z" fill="#D3351E"/>
          </g>
          <path d="M57.7847 14.571C60.065 12.996 63.0825 12.996 65.3628 14.571L90.7827 32.1296C91.7014 32.7642 92.4466 33.6197 92.9487 34.6169L107.195 62.907C107.663 63.8371 107.907 64.8646 107.907 65.906V106.54C107.907 110.221 104.922 113.206 101.241 113.206H21.9067C18.2251 113.206 15.2409 110.221 15.2407 106.54V65.906C15.2407 64.8646 15.4843 63.8371 15.9526 62.907L30.1987 34.6169C30.7009 33.6197 31.4461 32.7642 32.3647 32.1296L57.7847 14.571Z" stroke="#310904" stroke-width="2.66667"/>
          <path d="M58.5723 5.95239C60.585 4.90556 63.0177 4.9805 64.9707 6.177L95.1855 24.6877L95.2227 24.7112L95.4912 24.8879L95.5234 24.9104C96.2 25.3855 96.7809 25.9854 97.2314 26.6799L97.416 26.9827L116.059 59.5364L116.077 59.5686L116.201 59.801L116.215 59.8274C117.761 62.8771 116.641 66.6226 113.629 68.3235C110.621 70.0215 106.819 69.0656 104.975 66.1926C104.969 66.184 104.963 66.175 104.958 66.1663L104.821 65.9426C104.815 65.9322 104.809 65.921 104.803 65.9104L86.9775 34.7874L66.4492 22.2102C63.4574 20.3774 59.6902 20.3775 56.6982 22.2102L36.166 34.7883L18.3447 65.9104C16.5741 69.0021 12.622 70.0757 9.51855 68.3235C6.40967 66.5681 5.31433 62.6336 7.08789 59.5364L25.7314 26.9827L25.9434 26.6379C26.4637 25.8492 27.153 25.1834 27.9619 24.6877L58.1768 6.177L58.2168 6.15356L58.5312 5.97485L58.5723 5.95239Z" fill="#293249" stroke="#011220" stroke-width="2.66667" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M68.5171 32.6672V32.8176C71.1883 33.4203 73.1919 35.7919 73.1919 38.6428V49.7834C73.1919 53.0924 70.4934 55.7588 67.1841 55.759H55.9634C52.6539 55.759 49.9546 53.0926 49.9546 49.7834V38.6428C49.9546 35.7919 51.9583 33.4204 54.6294 32.8176V32.6672H68.5171ZM55.9634 38.1184C55.658 38.1184 55.4263 38.3626 55.4263 38.6428V49.7834C55.4263 50.0637 55.658 50.3069 55.9634 50.3069H67.1841C67.4893 50.3067 67.7202 50.0635 67.7202 49.7834V38.6428C67.7202 38.3976 67.5433 38.1805 67.2944 38.1301L67.1841 38.1184H55.9634Z" fill="#892015" stroke="#310904" stroke-width="2.66667"/>
          <path d="M55.145 39.4258C55.145 38.5445 55.8646 37.8301 56.7522 37.8301H66.395C67.2826 37.8301 68.0022 38.5445 68.0022 39.4258V49.0003C68.0022 49.8816 67.2826 50.596 66.395 50.596H56.7522C55.8646 50.596 55.145 49.8816 55.145 49.0003V39.4258Z" fill="#310904"/>
          <rect x="41.002" y="71.0215" width="41.1429" height="40.8511" rx="2.66667" fill="#310904"/>
          <g filter="url(#filter1_i_894_13691)">
            <rect width="58.9335" height="7.68698" rx="2.66667" transform="matrix(0.709619 0.704586 0.709619 -0.704586 38.4312 71.3313)" fill="#892015"/>
          </g>
          <rect x="-1.89232" width="61.6002" height="10.3536" rx="4" transform="matrix(0.709619 0.704586 0.709619 -0.704586 37.8817 72.6646)" stroke="#310904" stroke-width="2.66667"/>
          <g filter="url(#filter2_i_894_13691)">
            <rect width="58.9335" height="7.68698" rx="2.66667" transform="matrix(-0.709619 0.704586 -0.709619 -0.704586 85.7056 71.3313)" fill="#892015"/>
          </g>
          <rect x="1.89232" width="61.6002" height="10.3536" rx="4" transform="matrix(-0.709619 0.704586 -0.709619 -0.704586 88.9407 69.998)" stroke="#310904" stroke-width="2.66667"/>
          <g filter="url(#filter3_i_894_13691)">
            <rect x="43.5737" y="69.7451" width="44.6808" height="10.2857" rx="2.66667" transform="rotate(90 43.5737 69.7451)" fill="#892015"/>
          </g>
          <rect x="43.5737" y="69.7451" width="44.6808" height="10.2857" rx="2.66667" transform="rotate(90 43.5737 69.7451)" stroke="#310904" stroke-width="2.66667"/>
          <g filter="url(#filter4_i_894_13691)">
            <rect x="87.2876" y="69.7451" width="44.6808" height="10.2857" rx="2.66667" transform="rotate(90 87.2876 69.7451)" fill="#892015"/>
          </g>
            <rect x="87.2876" y="69.7451" width="44.6808" height="10.2857" rx="2.66667" transform="rotate(90 87.2876 69.7451)" stroke="#310904" stroke-width="2.66667"/>
          <g filter="url(#filter5_i_894_13691)">
            <rect x="30.7168" y="62.0852" width="61.7143" height="10.2128" rx="2.66667" fill="#892015"/>
          </g>
            <rect x="30.7168" y="62.0852" width="61.7143" height="10.2128" rx="2.66667" stroke="#310904" stroke-width="2.66667"/>
          <g filter="url(#filter6_i_894_13691)">
          <rect x="112.573" y="101.872" width="19.1489" height="6.42857" rx="1.33333" transform="rotate(90 112.573 101.872)" fill="#904016"/>
          </g>
          <rect x="113.906" y="100.539" width="21.8156" height="9.09523" rx="2.66667" transform="rotate(90 113.906 100.539)" stroke="#41190A" stroke-width="2.66667"/>
          <rect x="90.6681" y="82.6667" width="37.381" height="23.0922" rx="4" fill="#CB6C2F" stroke="#41190A" stroke-width="2.66667"/>
          <defs>
            <filter id="filter0_i_894_13691" x="13.9072" y="12.0569" width="95.333" height="102.483" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="14.6667"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.396078 0 0 0 0 0.0313726 0 0 0 0 0.00784314 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
            <filter id="filter1_i_894_13691" x="36.8633" y="64.3586" width="50.4106" height="50.053" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="5.33333"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.418269 0 0 0 0 0.103201 0 0 0 0 0.0703818 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
            <filter id="filter2_i_894_13691" x="36.8628" y="64.3586" width="50.4106" height="50.053" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="5.33333"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.418269 0 0 0 0 0.103201 0 0 0 0 0.0703818 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
            <filter id="filter3_i_894_13691" x="31.9546" y="68.4119" width="12.9526" height="47.3474" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="5.33333"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.418269 0 0 0 0 0.103201 0 0 0 0 0.0703818 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
            <filter id="filter4_i_894_13691" x="75.6685" y="68.4119" width="12.9526" height="47.3474" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="5.33333"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.418269 0 0 0 0 0.103201 0 0 0 0 0.0703818 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
            <filter id="filter5_i_894_13691" x="29.3833" y="60.752" width="64.3813" height="12.8794" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="2.66667"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.418269 0 0 0 0 0.103201 0 0 0 0 0.0703818 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
            <filter id="filter6_i_894_13691" x="103.478" y="99.2056" width="11.7617" height="24.4824" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
              <feFlood flood-opacity="0" result="BackgroundImageFix"/>
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset dy="10.6667"/>
              <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.379808 0 0 0 0 0.15101 0 0 0 0 0.052954 0 0 0 1 0"/>
              <feBlend mode="normal" in2="shape" result="effect1_innerShadow_894_13691"/>
            </filter>
          </defs>
        </svg>
      </div>
      <span class="label">Your Garden</span>
    </div>
`;

let scene;
let player;

let cssObj;
let div;
let object;

let xScale;
let yScale;
let yPos;
let farmRadius;

let farmRange = undefined;

let markerActive = true;

// Called only once when the behavior is instantiated
this.init = function(game) {
    scene = game.scene;
    player = game.player;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    xScale = this.attributes.xScale;
    yScale = this.attributes.yScale;
    yPos = this.attributes.yPos;
    farmRadius = this.attributes.farmRadius;

    setEventListeners();
    draw3DUI();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
    detachUI();
}

// Called every frame to update the behavior
this.update = function(deltaTime) {
    if (!farmRange)
      return;

    toggleFarmMarker(!farmRange.containsXZ(player.position));   
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("start.done", initializeFarmMarkerEvent);
    EventBus.instance.subscribe("field:reassign-after-reconnect", updateFarmMarkerPosition);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("start.done", initializeFarmMarkerEvent);
    EventBus.instance.unsubscribe("field:reassign-after-reconnect", updateFarmMarkerPosition);
}

function initializeFarmMarkerEvent(event, data) {
    updateFarmMarkerPosition();
}

function updateFarmMarkerPosition() {
    if (!cssObj) {
        console.warn('>>>[FarmMarker] Cannot update position - css errr');
        return;
    }

    const storedPosition = localStorage.getItem('farmPosition');
    if (!storedPosition) {
        console.warn('>>>[FarmMarker] No farm position found in localStorage');
        farmRange = undefined;
        return;
    }

    try {
        const obj = JSON.parse(storedPosition);
        cssObj.position.set(obj.x, obj.y + yPos, obj.z);
        const farmCenter = new THREE.Vector3(obj.x, obj.y, obj.z);
        farmRange = new DetectionCircle(farmCenter, farmRadius);
        console.log(`>>>[FarmMarker] Farm marker position updated to (${obj.x}, ${obj.y + yPos}, ${obj.z})`);
    } catch (error) {
        console.error('>[FarmMarker] Error parsing farm position:', error);
        farmRange = undefined;
    }
}
//#endregion

//#region UI
function draw3DUI() {
    div = document.createElement('div');
    div.id = "ui-farm-marker";
    div.classList.add("css-obj");
    div.innerHTML = farmMarkerHtml;

    cssObj = new CSS3DSprite(div);
    cssObj.scale.set(xScale, yScale, yScale);

    scene.add(cssObj);
    
    globalThis.registerWorldSpaceElement(cssObj);
    
    toggleFarmMarker(false);

    if (document.querySelector("#farm-marker-style"))
        return;

    const style = document.createElement("style");
    style.id = "farm-marker-style";
    style.textContent = farmMarkerStyle;
    document.head.appendChild(style);
}

function toggleFarmMarker(toggle) {
    if (markerActive === toggle)
      return;

      cssObj.visible = toggle;
      div.style.display = toggle ? "flex" : "none";
      markerActive = toggle;
}

function detachUI() {
    scene.remove(cssObj);
    cssObj.element.remove();
    
    cssObj.element = null;
    cssObj = null;

    const styleTag = document.querySelector('#farm-marker-style');
    if (styleTag)
        styleTag.remove();
}
//#endregion

//#region Detection Circle
class DetectionCircle {
  constructor(center, radius) {
    this.center = center.clone(); // THREE.Vector3
    this.radiusSq = radius * radius;
  }

  containsXZ(targetPos) {
    const dx = targetPos.x - this.center.x;
    const dz = targetPos.z - this.center.z;
    return (dx * dx + dz * dz) <= this.radiusSq;
  }
}
//#endregion
