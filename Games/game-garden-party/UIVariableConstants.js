const uiParentId = "hud-view-container";

let hudWrapper;
const hudElements = [];
const worldSpaceElements = []
let scaleX = 1;
let scaleY = 1;

const VIRTUAL_WIDTH = 1920;
const VIRTUAL_HEIGHT = 1080;
const SHRINK_FACTOR = 0.7;
let scaleFactor = 1;

const hudLayout = new Map();

const styleVariables = new Map();

const hudStyle = `
    .hud {
        transform: scale(var(--inverse-scale-x), var(--inverse-scale-y));
        transform-origin: top left;
        z-index: 2;
    }

    .hud > .off {
        display: none;
    }
    
    .hud > .on {
        display: flex;
    }
    
    .crucial-info {
        z-index: 4;
    }

    .splash-screen {
        z-index: 5;
    }

    .popout {
        z-index: 5;
    }

    .overlay-1 {
        z-index: 6;
    }

    .modal {
        z-index: 7;
    }

    .overlay-2 {
        z-index: 8;
    }

    .confirmation-modal {
        z-index: 9;
    }

    .system {
        z-index: 10;
    }

    .landscape-cue-screen {
        z-index: 11;
    }

    .css-obj {
        letter-spacing: 1.5px;
    }

    .zoom-once {
        animation: zoomInOut 0.5s ease-in-out 1;
    }
`

const keyframeStyle = `
    @keyframes moveUp {
        0% { 
            transform: translate(0, 0);
            opacity: 1;
        }
        50% {
            opacity: 1;
        }
        100% { 
            transform: translateY(-40px); 
            opacity: 0;
        }
    }

    @-webkit-keyframes moveUp {
        0% { 
            transform: translate(0, 0);
            opacity: 1;
        }
        50% {
            opacity: 1;
        }
        100% { 
            transform: translateY(-40px); 
            opacity: 0;
        }
    }

    @keyframes zoomInOut {
        0% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.35); /* Zoom in */
        }
        100% {
            transform: scale(1);   /* Zoom back out */
        }
    }
        
    @-webkit-keyframes fadeInOut {
      0%   { opacity: 0; }
      25%  { opacity: 1; }
      75%  { opacity: 1; }
      100% { opacity: 0; }
    }

    @-webkit-keyframes phoneRotation {
      0%   { transform: rotate(0deg); }
      35%  { transform: rotate(-90deg); }
      100% { transform: rotate(-90deg); }
    }

    @-webkit-keyframes spin {
      from {
        -webkit-transform: rotate(0deg);
                transform: rotate(0deg);
      }
      to {
        -webkit-transform: rotate(360deg);
                transform: rotate(360deg);
      }
    }

    @keyframes scrollGradient {
      0% {
        background-position: 0% 100%;
      }
      100% {
        background-position: 0% 0%;
      }
    }
    
    @-webkit-keyframes scrollGradient {
      0% {
        background-position: 0% 100%;
      }
      100% {
        background-position: 0% 0%;
      }
    }

    @keyframes starPulse {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.15);
      }
    }
`
let camera;
let renderer;
let scene;
let cssRenderer;

// Called only once when the behavior is instantiated
this.init = function(game) {
    camera = game.camera;
    renderer = game.renderer;
    scene = game.scene;
    cssRenderer = game.app.rendererCSS;

    initializeScalingWrapper();
    defineUIConstants();
    attachCustomFonts();
    attachHudStyle();
    attachKeyframeStyle();
}

this.onRemoved = function() {
    detachCustomFonts();
    detachHudStyle();
    detachKeyframeStyle();
    window.removeEventListener('resize', updateHud);
    window.removeEventListener('orientationchange', updateHud);
    window.removeEventListener('resize', repositionWorldSpaceElements);
    window.removeEventListener('orientationchange', repositionWorldSpaceElements);
}

function defineUIConstants() {
    const root = document.documentElement;

    // Default
    styleVariables.set("--default-black-border","solid black 1px");
    styleVariables.set("--thick-black-border", "solid black 8px");
    styleVariables.set("--gray", "#AEAEB2");
    styleVariables.set("--dark-gray", "#AAAAAA");
    styleVariables.set("--indigo", "#5856D6");
    styleVariables.set("--white", "#FFFFFF");
    styleVariables.set("--default-font-size", "24px");
    styleVariables.set("--small-font-size", "20px");
    
    // Bg
    styleVariables.set("--black-bg", "#000C");

    // Font Family
    styleVariables.set("--default-font-family", "Balsamiq Sans", "important");
    styleVariables.set("--ai-font-family", "Lexend", "important");
    
    // Font Weight
    styleVariables.set("--weight-regular", "400");
    styleVariables.set("--weight-bold", "700");

    // Font Size
    styleVariables.set("--font-size-body-l", "24px");
    styleVariables.set("--font-size-body-xl", "28px");
    styleVariables.set("--font-size-main-l", "36px");

    // Colors
    styleVariables.set("--yellow-100", "#FFF3D3");
    styleVariables.set("--yellow-200", "#FFE7A7");
    styleVariables.set("--yellow-400", "#FFCE4E");
    styleVariables.set("--yellow-600", "#CC9B1B");
    styleVariables.set("--yellow-700", "#997414");
    styleVariables.set("--yellow-800", "#664E0E");
    styleVariables.set("--brown-100", "#F7F0E7");
    styleVariables.set("--brown-400", "#DEC4A1");
    styleVariables.set("--brown-500", "#D6B589");
    styleVariables.set("--brown-600", "#AB916E");
    styleVariables.set("--green-400", "#A4CD59");
    styleVariables.set("--green-500", "#8DC130");
    styleVariables.set("--green-700", "#55741D");
    styleVariables.set("--green-800", "#384D13");
    styleVariables.set("--dark-200", "#ADA9A7");
    styleVariables.set("--dark-400", "#5C524E");
    styleVariables.set("--dark-500", "#332722");
    styleVariables.set("--dark-800", "#14100E")
    styleVariables.set("--blue-100", "#D5F3FF");
    styleVariables.set("--blue-400", "#56CDFE");
    styleVariables.set("--blue-700", "#1A7498");
    styleVariables.set("--blue-800", "#124D66");
    styleVariables.set("--red-400", "#D5786D");
    styleVariables.set("--red-500", "#CA5649");
    styleVariables.set("--red-800", "#51221D");
    styleVariables.set("--neutral-200", "#EFE1D0");
    styleVariables.set("--purple", "#AF52DE");

    // Specific Colors
    styleVariables.set("--signage-brown-600", "#7B3E18");
    styleVariables.set("--seed-shop-green", "#6BC33B");
    styleVariables.set("--tool-shop-blue", "#4EAAB5");
    styleVariables.set("--sell-shop-red", "#E06457");

    // Outlines
    styleVariables.set("--text-outline", `-1px -1px 0 black, 1px -1px 0 black, -1px  1px 0 black, 1px  1px 0 black`);
    styleVariables.set("--text-outline-green-700", `-1px -1px 0 #55741D, 1px -1px 0 #55741D, -1px  1px 0 #55741D, 1px  1px 0 #55741D`);
    styleVariables.set("--text-outline-green-800", `-1px -1px 0 #1A4424, 1px -1px 0 #1A4424, -1px  1px 0 #1A4424, 1px  1px 0 #1A4424`);
    styleVariables.set("--text-outline-red-700", `-1px -1px 0 #79342C, 1px -1px 0 #79342C, -1px  1px 0 #79342C, 1px  1px 0 #79342C;`);
    styleVariables.set("--text-outline-blue-700", `-1px -1px 0 #1A7498, 1px -1px 0 #1A7498, -1px  1px 0 #1A7498, 1px  1px 0 #1A7498`);
    styleVariables.set("--text-outline-yellow-600", `-1px -1px 0 #CC9B1B, 1px -1px 0 #CC9B1B, -1px  1px 0 #CC9B1B, 1px  1px 0 #CC9B1B`);

    // Strokes
    styleVariables.set("--stroke-dark-800", "5px var(--dark-800)");

    // Stroke Helper
    styleVariables.set("--paint-fill-outer-stroke", "stroke fill");

    // Gradient Colors
    styleVariables.set("--green-gradient", "linear-gradient(to top, #55741D, #719A26, #8DC130)");
    styleVariables.set("--red-gradient", "linear-gradient(to top, #79342C, #A2453A, #CA5649)");
    styleVariables.set("--yellow-gradient", "linear-gradient(to top, #FFC222, #FFDA7A, #FFE7A7)");
    styleVariables.set("--blue-gradient", "linear-gradient(to top, #1A7498, #239ACB, #2CC1FE)");

    // Borders
    styleVariables.set("--border-brown-100", "solid #F7F0E7 2px");
    styleVariables.set("--border-brown-400", "solid #DEC4A1 2px")
    styleVariables.set("--border-brown-500", "solid #D6B589 2px");
    styleVariables.set("--border-yellow-600", "solid #CC9B1B 4px");
    styleVariables.set("--border-yellow-700", "solid #997414 4px");
    styleVariables.set("--border-green-600", "solid #719A26 4px");
    styleVariables.set("--border-red-600", "solid #A2453A 4px");
    styleVariables.set("--border-blue-600", "solid #239ACB 4px");
    styleVariables.set("--border-marker", "solid var(--yellow-400) 13.33px");

    // Corners
    styleVariables.set("--corner-large", "16px");
    styleVariables.set("--corner-medium", "12px");
    styleVariables.set("--corner-xl", "24px");
    styleVariables.set("--corner-xxl", "32px");

    // Button Shadowes
    styleVariables.set("--button-shadows-green", "inset 0 -8px 0px #55741D, 0 4px 0 #1F171440");
    styleVariables.set("--button-shadows-red", "inset 0 -8px 0px #79342C, 0 4px 0 #1F171440");
    styleVariables.set("--button-shadows-yellow", "inset 0 -8px 0px #997414, 0 4px 0 #1F171440");
    styleVariables.set("--button-shadows-blue", "inset 0 -8px 0px #1A7498, 0 4px 0 #1F171440");

    // Tab Shadows
    styleVariables.set("--tab-shadows", "inset -1.96px 0 4px #1F171440");

    // Drop Shadows
    styleVariables.set("--drop-shadows", "inset 0px 4 2px #1F171440");
    styleVariables.set("--text-drop-shadows", "0px 4px 0px #1F1714");
    styleVariables.set("--drop-shadows-thick", "0px 4px 0px 2px #1F171440");

    // Specific Shadows
    styleVariables.set("--positive-balance-shadow", `-1px -1px 0 #1C270A, 1px -1px 0 #1C270A, -1px  1px 0 #1C270A, 1px  1px 0 #1C270A, 0px 4px 0px #1F1714`);
    styleVariables.set("--negative-balance-shadow", `-1px -1px 0 #28110F, 1px -1px 0 #28110F, -1px  1px 0 #28110F, 1px  1px 0 #28110F, 0px 4px 0px #1F1714`);

    for (const [key, value] of styleVariables.entries()) {
        root.style.setProperty(key, value);
    }

}

function initializeScalingWrapper() {
    const hudViewContainer = document.querySelector(`#${uiParentId}`);

    hudWrapper = document.createElement("div");
    hudWrapper.id = "hud-wrapper";
    hudWrapper.style.position = "fixed";
    hudWrapper.style.top = "0";
    hudWrapper.style.left = "0";
    hudWrapper.style.width = `100%`;
    hudWrapper.style.height = `100%`;
    hudWrapper.style.transformOrigin = "top left";
    hudWrapper.style.letterSpacing = "1.5px";


    hudViewContainer.appendChild(hudWrapper);

    globalThis.registerHudElement = registerHudElement;
    globalThis.appendToWrapperOnly = appendToWrapperOnly;
    globalThis.registerWorldSpaceElement = registerWorldSpaceElement;
    globalThis.addToHudElementsOnly = addToHudElements;

    window.addEventListener('resize', updateHud);
    window.addEventListener('orientationchange', updateHud);
    window.addEventListener('resize', repositionWorldSpaceElements);
    window.addEventListener('orientationchange', repositionWorldSpaceElements);
    updateHud();
}

function registerHudElement(id, hud, layout) {
    addToHudElements(id, hud, layout);
    hudWrapper.appendChild(hud);
}

function registerWorldSpaceElement(element) {
    worldSpaceElements.push(element);
    repositionWorldSpaceElements();
}

function repositionWorldSpaceElements() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    scene.updateMatrixWorld(true);

    cssRenderer.setSize(window.innerWidth, window.innerHeight);

    for (const element of worldSpaceElements) {
        element.updateMatrix();
        element.updateMatrixWorld(true);
    }

    cssRenderer.render(scene, camera);
}

function addToHudElements(id, hud, layout) {
    hudElements.push({ id, hud, layout });
    applyScaleFactor(hud, layout);
}

function appendToWrapperOnly(hud) {
    hudWrapper.appendChild(hud);
}

function updateScaleFactor() {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const orientation = getOrientation();

    let scaleX, scaleY;
    if ( orientation === 'landscape') {
      scaleX = screenWidth / VIRTUAL_WIDTH;
      scaleY = screenHeight / VIRTUAL_HEIGHT;
    } else {
      scaleX = screenWidth / VIRTUAL_HEIGHT;
      scaleY = screenHeight / VIRTUAL_WIDTH;
    }

    scaleFactor = Math.min(scaleX, scaleY);
    for (let i = 0 ; i < hudElements.length; i++) {
        const { hud, layout } = hudElements[i];
        applyScaleFactor(hud, layout);
    }
}

function applyScaleFactor(hud, layout) {
    // Apply Position Offsets
    if (!layout.isVerticalCentered) {
        if (layout.top !== undefined)
            hud.style.top = `${layout.top * scaleFactor}px`;
        else if (layout.bottom !== undefined)
            hud.style.bottom = `${layout.bottom * scaleFactor}px`;
    }

    if (!layout.isHorizontalCentered) {
        if (layout.left !== undefined)
            hud.style.left = `${layout.left * scaleFactor}px`;
        else if (layout.right !== undefined)
            hud.style.right = `${layout.right * scaleFactor}px`;
    }


    // const element = (layout.isHorizontalCentered || layout.isVerticalCentered) && !layout.noChild ? hud.children[0] : hud;

    const element = hud;

    if (!element)
        return;

    let minScale = layout.minScale ?? -Infinity;
    let maxScale = layout.maxScale ?? Infinity;
    let elementScale = THREE.MathUtils.clamp(scaleFactor, minScale, maxScale);
    
    // Apply Scale Factor
    let transform = `scale(${elementScale})`;
    if (layout.isVerticalCentered && layout.isHorizontalCentered)
        transform += ` translate(-50%, -50%)`;
    else if (layout.isHorizontalCentered)
        transform += ` translateX(-50%)`;
    else if (layout.isVerticalCentered)
        transform += ` translateY(-50%)`;
    
    element.style.transform = transform;

    // Set Anchor (Transform Origin)
    element.style.transformOrigin = layout.anchor;
}

function isPortrait() {
    return window.innerHeight > window.innerWidth;
}

function getAspectRatioClass(width, height) {
    const ratio = width / height;

    if (ratio >= 2.0)
        return 'ultrawide'; // 21:9
    if (ratio >= 1.6)
        return 'landscape'; // 16:9. 16:10
    if (ratio >= 1.3)
        return 'tablet'; // 4:3

    return 'portrait'; // phones;
}

function applyAspectRatioClass(ratioClass) {
    hudWrapper.setAttribute('data-aspect', ratioClass);
}

function getOrientation() {
    const screenWidth = document.documentElement.clientWidth;
    const screenHeight = document.documentElement.clientHeight;
    return screenWidth > screenHeight ? 'landscape' : 'portrait';
}

function updateHudLayout() {
    const orientation = getOrientation();
    hudWrapper.setAttribute('data-orienatation', orientation);
}

function updateHud() {
    updateScaleFactor();
    updateHudLayout();
}

function attachCustomFonts() {
    const link = document.createElement("link");
    link.id = "font-link";
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Balsamiq+Sans&family=Bevan&family=Baloo+2&family=Lexend&family=Oxanium&display=swap';
    document.head.appendChild(link);
}

function detachCustomFonts() {
    const linkTag = document.querySelector('#font-link');
    if (linkTag)
        linkTag.remove();
}

function attachHudStyle() {
    const style = document.createElement("style");
    style.id = "hud-style";
    style.textContent = hudStyle;
    document.head.appendChild(style);
}

function detachHudStyle() {
    const styleTag = document.querySelector('#hud-style');
    if (styleTag)
      styleTag.remove();
}

function attachKeyframeStyle() {
    const style = document.createElement("style");
    style.id = "keyframe-style";
    style.textContent = keyframeStyle;
    document.head.appendChild(style);
}

function detachKeyframeStyle() {
    const styleTag = document.querySelector('#keyframe-style');
    if (styleTag)
      styleTag.remove();
}