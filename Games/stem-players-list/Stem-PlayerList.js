// STANDALONE INITIALIZATION === TEMPORARY (CAN BE REMOVE DEPENDING ON GAME REQUIREMENTS)===

// Init global variables with fallbacks
if (typeof globalThis.isMobile === 'undefined') {
  // Mobile detection
  function isMobileDevice() {
      return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }
  function isTouchDevice() {
      return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }
  globalThis.isMobile = isMobileDevice() || isTouchDevice();
}

// Initialize other global variables with safe defaults
if (typeof globalThis.userModel === 'undefined') {
  globalThis.userModel = null;
}
if (typeof globalThis.hoverUi === 'undefined') {
  globalThis.hoverUi = undefined;
}
if (typeof globalThis.gardenElderData === 'undefined') {
  globalThis.gardenElderData = null;
}

// Setup CSS font variable and load font
if (!document.documentElement.style.getPropertyValue('--default-font-family')) {
  document.documentElement.style.setProperty('--default-font-family', 'Lexend', 'important');
  
  // Load font if not already loaded
  if (!document.querySelector('#font-link')) {
      const link = document.createElement('link');
      link.id = 'font-link';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap';
      document.head.appendChild(link);
  }
}

// Setup registerHudElement fallback
if (typeof globalThis.registerHudElement === 'undefined') {
  const VIRTUAL_WIDTH = 1920;
  const VIRTUAL_HEIGHT = 1080;
  let scaleFactor = 1;
  const hudElements = [];
  
  function getOrientation() {
      const screenWidth = document.documentElement.clientWidth;
      const screenHeight = document.documentElement.clientHeight;
      return screenWidth > screenHeight ? 'landscape' : 'portrait';
  }
  
  function updateScaleFactor() {
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      const orientation = getOrientation();
      
      let scaleX, scaleY;
      if (orientation === 'landscape') {
          scaleX = screenWidth / VIRTUAL_WIDTH;
          scaleY = screenHeight / VIRTUAL_HEIGHT;
      } else {
          scaleX = screenWidth / VIRTUAL_HEIGHT;
          scaleY = screenHeight / VIRTUAL_WIDTH;
      }
      
      scaleFactor = Math.min(scaleX, scaleY);
      
      for (let i = 0; i < hudElements.length; i++) {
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
      
      const element = hud;
      if (!element) return;
      
      let minScale = layout.minScale ?? -Infinity;
      let maxScale = layout.maxScale ?? Infinity;
      let elementScale = THREE ? THREE.MathUtils.clamp(scaleFactor, minScale, maxScale) : Math.max(minScale, Math.min(maxScale, scaleFactor));
      
      // Apply Scale Factor
      let transform = `scale(${elementScale})`;
      if (layout.isVerticalCentered && layout.isHorizontalCentered)
          transform += ` translate(-50%, -50%)`;
      else if (layout.isHorizontalCentered)
          transform += ` translateX(-50%)`;
      else if (layout.isVerticalCentered)
          transform += ` translateY(-50%)`;
      
      element.style.transform = transform;
      element.style.transformOrigin = layout.anchor || 'top left';
  }
  
  function registerHudElement(id, hud, layout) {
      hudElements.push({ id, hud, layout });
      
      // Find or create hud-wrapper
      let hudWrapper = document.querySelector('#hud-wrapper');
      if (!hudWrapper) {
          const hudViewContainer = document.querySelector('#hud-view-container');
          if (hudViewContainer) {
              hudWrapper = document.createElement('div');
              hudWrapper.id = 'hud-wrapper';
              hudWrapper.style.position = 'fixed';
              hudWrapper.style.top = '0';
              hudWrapper.style.left = '0';
              hudWrapper.style.width = '100%';
              hudWrapper.style.height = '100%';
              hudWrapper.style.transformOrigin = 'top left';
              hudViewContainer.appendChild(hudWrapper);
          } else {
              // Fallback: append to body
              hudWrapper = document.body;
          }
      }
      
      if (hudWrapper) {
          hudWrapper.appendChild(hud);
      }
      
      applyScaleFactor(hud, layout);
      updateScaleFactor();
  }
  
  globalThis.registerHudElement = registerHudElement;
  
  // Update on resize
  window.addEventListener('resize', updateScaleFactor);
  window.addEventListener('orientationchange', updateScaleFactor);
}

// ============================================================================

const DESIGN_CONFIG = {
  dark: {
      // Colors
      headerTextColor: '#F7F0E7',
      rowTextColor: '#F7F0E7',
      rowBorderColor: 'rgba(200,200,200,0.3)',
      panelBg: '#1F1714',
      panelBgOpacity: '0.8',
      
      // Panel SVG - Dark mode
      panelSvg: `<svg width="264" height="256" viewBox="0 0 264 256" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g filter="url(#filter0_d_3350_4303)">
          <path d="M0 8.00001C0 3.58173 3.58172 0 8 0H256C260.418 0 264 3.58172 264 8V248.003C264 252.421 260.418 256.003 256 256.003H7.99999C3.58171 256.003 0 252.421 0 248.003V8.00001Z" fill="#1F1714" fill-opacity="0.8" shape-rendering="crispEdges"/>
        </g>
        <defs>
          <filter id="filter0_d_3350_4303" x="-2" y="0" width="268" height="262.003" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
            <feFlood flood-opacity="0" result="BackgroundImageFix"/>
            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
            <feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_3350_4303"/>
            <feOffset dy="4"/>
            <feComposite in2="hardAlpha" operator="out"/>
            <feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_3350_4303"/>
            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_3350_4303" result="shape"/>
          </filter>
        </defs>
      </svg>`,
      
      // Toggle Button SVG - Dark mode
      toggleButtonSvg: `<svg width="40" height="24" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg"> 
      <path d="M2.66699 22.25C2.81878 22.25 2.92053 22.2271 2.9873 22.2012C3.05191 22.1761 3.11592 22.1467 3.17969 22.1133L3.37012 22L16.5967 12.8164H16.5977C16.767 12.697 16.8831 12.5563 16.9619 12.3857C17.0632 12.1665 17.1006 11.978 17.1006 11.8125C17.1006 11.647 17.0632 11.4585 16.9619 11.2393C16.8833 11.0691 16.7673 10.9298 16.5986 10.8105L3.37012 1.625C3.23889 1.53683 3.11071 1.46992 2.98633 1.41992C2.93537 1.39955 2.84033 1.375 2.67969 1.375C2.3431 1.37501 2.07476 1.47992 1.82715 1.70898C1.62635 1.89484 1.5 2.14661 1.5 2.56934L1.5 21.0557C1.5 21.4232 1.59703 21.6611 1.75781 21.8398L1.83008 21.9131C2.08952 22.1506 2.35532 22.25 2.66699 22.25ZM24.0762 22.25C24.1697 22.25 24.2714 22.2335 24.3857 22.1924C24.5267 22.1416 24.6535 22.0773 24.7686 22L37.9561 12.8125L37.9727 12.8008L37.9893 12.79C38.1883 12.6631 38.2993 12.5285 38.3643 12.3906C38.4594 12.1888 38.5 11.9989 38.5 11.8125C38.5 11.6727 38.4774 11.531 38.4258 11.3838L38.3643 11.2344C38.2993 11.0965 38.1883 10.9619 37.9893 10.835L37.9727 10.8242L37.9561 10.8125L24.7686 1.625C24.6535 1.54774 24.5267 1.48337 24.3857 1.43262C24.2714 1.39147 24.1697 1.37502 24.0762 1.375C23.7602 1.375 23.4915 1.4758 23.2305 1.71387C23.0254 1.901 22.8994 2.15119 22.8994 2.56934V21.0557C22.8994 21.4738 23.0254 21.724 23.2305 21.9111C23.4915 22.1492 23.7601 22.25 24.0762 22.25Z" fill="#F7F0E7" stroke="#5C524E" stroke-width="2"/> 
      </svg>`
  },
  light: {
      // Colors
      headerTextColor: '#161519',
      rowTextColor: '#161519',
      rowBorderColor: 'rgba(120, 115, 134, 0.3)',
      panelBg: '#F8F6FE',
      panelBgOpacity: '0.8',
      
      // Panel SVG - Light mode
      panelSvg: `<svg width="264" height="256" viewBox="0 0 264 256" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g filter="url(#filter0_d_3350_4303_light)">
          <path d="M0 8.00001C0 3.58173 3.58172 0 8 0H256C260.418 0 264 3.58172 264 8V248.003C264 252.421 260.418 256.003 256 256.003H7.99999C3.58171 256.003 0 252.421 0 248.003V8.00001Z" fill="#F8F6FE" fill-opacity="0.8" shape-rendering="crispEdges"/>
        </g>
        <defs>
          <filter id="filter0_d_3350_4303_light" x="-2" y="0" width="268" height="262.003" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
            <feFlood flood-opacity="0" result="BackgroundImageFix"/>
            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
            <feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_3350_4303_light"/>
            <feOffset dy="4"/>
            <feComposite in2="hardAlpha" operator="out"/>
            <feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_3350_4303_light"/>
            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_3350_4303_light" result="shape"/>
          </filter>
        </defs>
      </svg>`,
      
      // Toggle Button SVG - Light mode
      toggleButtonSvg: `<svg width="40" height="24" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg"> 
      <path d="M2.66699 22.25C2.81878 22.25 2.92053 22.2271 2.9873 22.2012C3.05191 22.1761 3.11592 22.1467 3.17969 22.1133L3.37012 22L16.5967 12.8164H16.5977C16.767 12.697 16.8831 12.5563 16.9619 12.3857C17.0632 12.1665 17.1006 11.978 17.1006 11.8125C17.1006 11.647 17.0632 11.4585 16.9619 11.2393C16.8833 11.0691 16.7673 10.9298 16.5986 10.8105L3.37012 1.625C3.23889 1.53683 3.11071 1.46992 2.98633 1.41992C2.93537 1.39955 2.84033 1.375 2.67969 1.375C2.3431 1.37501 2.07476 1.47992 1.82715 1.70898C1.62635 1.89484 1.5 2.14661 1.5 2.56934L1.5 21.0557C1.5 21.4232 1.59703 21.6611 1.75781 21.8398L1.83008 21.9131C2.08952 22.1506 2.35532 22.25 2.66699 22.25ZM24.0762 22.25C24.1697 22.25 24.2714 22.2335 24.3857 22.1924C24.5267 22.1416 24.6535 22.0773 24.7686 22L37.9561 12.8125L37.9727 12.8008L37.9893 12.79C38.1883 12.6631 38.2993 12.5285 38.3643 12.3906C38.4594 12.1888 38.5 11.9989 38.5 11.8125C38.5 11.6727 38.4774 11.531 38.4258 11.3838L38.3643 11.2344C38.2993 11.0965 38.1883 10.9619 37.9893 10.835L37.9727 10.8242L37.9561 10.8125L24.7686 1.625C24.6535 1.54774 24.5267 1.48337 24.3857 1.43262C24.2714 1.39147 24.1697 1.37502 24.0762 1.375C23.7602 1.375 23.4915 1.4758 23.2305 1.71387C23.0254 1.901 22.8994 2.15119 22.8994 2.56934V21.0557C22.8994 21.4738 23.0254 21.724 23.2305 21.9111C23.4915 22.1492 23.7601 22.25 24.0762 22.25Z" fill="#161519" stroke="#787386" stroke-width="2"/> 
      </svg>`
  }
};

let isDarkMode = true; // Default to dark mode
let design = DESIGN_CONFIG.dark;

// Normalize enum position (default, top-left, top-right, bottom-left, bottom-right, custom) to placement keys.
function normalizePlacement(value) {
  if (!value) return 'default';
  const map = { 'default': 'default', 'top-left': 'topleft', 'top-right': 'topright', 'bottom-left': 'bottomleft', 'bottom-right': 'bottomright', 'custom': 'custom' };
  return map[value] || value;
}

const PLACEMENT_CONFIG = {
  // Default placement (same with garden party)
  default: {
    container: { top: 48, right: 48 },
    anchor: 'right top',
  },
  // Top-left placement
  topleft: {
    container: { top: 48, left: 48 },
    anchor: 'left top',
  },
  // Top-right placement
  topright: {
    container: { top: 48, right: 48 },
    anchor: 'right top',
  },
  // Bottom-left placement
  bottomleft: {
    container: { bottom: 48, left: 48 },
    anchor: 'left bottom',
  },
  // Bottom-right placement
  bottomright: {
    container: { bottom: 48, right: 48 },
    anchor: 'right bottom',
  }
};

let currentPlacement = 'default';
let numberOfPlayers = 6;
/** Pixel offset from left when playerListPlacement is custom. */
let positionX = 0;
/** Pixel offset from top when playerListPlacement is custom. Both 0 with custom => default layout. */
let positionY = 0;

const PLACEMENT_KEYS = ['default', 'topleft', 'topright', 'bottomleft', 'bottomright', 'custom'];

function getPlayerListPlacementConfig(placement) {
  const p = placement || 'default';
  if (p !== 'custom') return PLACEMENT_CONFIG[p] || PLACEMENT_CONFIG.default;
  if (positionX === 0 && positionY === 0) return PLACEMENT_CONFIG.default;
  return {
    container: { top: positionY, left: positionX },
    anchor: 'left top',
  };
}

function generateServerListStyle() {
  return `
  @media (orientation: landscape) {
    #ui-server-list {
      display: flex !important;
      right: 48px;
      top: 48px;
    }
  }

  @media (max-width: 767px) and (orientation: portrait) {
    #ui-server-list-container {
      top: 60px !important;
      left: 16px !important;
      position: absolute;
      z-index: 4;
      transform: scale(1) !important;
      transform-origin: left top !important;
    }

    #ui-server-list {
      display: none;

      .close-button {
        display: none;
      }
    }
  }

  @media (min-width: 768px) and (max-width: 1024px) and (orientation: portrait) {
    #ui-server-list-container {
      top: 120px !important;
      left: 32px !important;
      position: absolute;
      z-index: 4;
      transform: scale(1.5) !important;
      transform-origin: left top !important;
    }

    #ui-server-list {
      display: none;

      .close-button {
        display: none;
      }
    }
  }

  #ui-server-list {
    flex-direction: column;
    align-items: flex-start;
    position: absolute;
    width: 264px;
    height: 256px;
    pointer-events: auto;

  .server-list-panel {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .server-list-header {
    position: absolute;
    top: 16px;
    left: 16px;
    right: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: var(--default-font-family);
    font-size: 18px;
    font-weight: bold;
    color: ${design.headerTextColor};
  }

  .coin-icon {
    width: 24px;
    height: 24px;
    margin-right: 15px;
  }

  .server-list-players {
    position: absolute;
    top: 56px;
    left: 0;
    width: 100%;
    height: 184px;
    overflow-y: hidden;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
  }

  .server-list-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 72px;
    align-items: center;
    padding: 6px 16px;
    font-family: var(--default-font-family);
    font-size: 14px;
    color: ${design.rowTextColor};
    column-gap: 8px;
    border-bottom: 1px solid ${design.rowBorderColor};
  }

  .name-col {
    display: flex;
    align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0; 
  }

  .coins-col {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    font-family: var(--default-font-family);
    font-size: 14px;
  }

  .toggle-button {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 40px;
    height: 24px;
    cursor: pointer;
    pointer-events: auto;
  }

  #close-button {
    left: -44px;
    display: block;
  }

  #open-button {
    right: -44px;
    display: none;
  }

}`;
}

function generateServerListHtml() {
  const panelSvg = design.panelSvg;
  const toggleButtonSvg = design.toggleButtonSvg;

  return `
  <div id="ui-server-list" class="hud">
    <div class="server-list-panel">
      <!-- PANEL BG.. -->
      ${panelSvg}

      <!-- Header.. -->
      <div class="server-list-header">
        <span id="server-list-title">Players </span>
         <svg class="coin-icon" viewBox="0 0 128 128" fill="none">
          <path d="M116 64.5C116 93.4949 92.4949 117 63.5 117C34.5051 117 11 93.4949 11 64.5C11 35.5051 34.5051 12 63.5 12C92.4949 12 116 35.5051 116 64.5Z" fill="#F8C01C"/>
          <path d="M96 67.5C96 88.763 78.763 106 57.5 106C36.237 106 19 88.763 19 67.5C19 46.237 36.237 29 57.5 29C78.763 29 96 46.237 96 67.5Z" fill="#FDDA3E"/>
          <path d="M27.5 70.5C56.7 70.5 82.3333 50.1667 91.5 40C117.5 72.8 91 94.6667 74.5 101.5C37 107.5 26.3333 80.8333 27.5 70.5Z" fill="url(#paint0_linear_3_941)"/>
          <path d="M90.6999 110.403C73.5194 120.368 53.1887 119.881 36.9988 110.909C52.3795 117.72 70.6721 117.33 86.3442 108.239C112.449 93.097 121.393 59.5607 106.322 33.3337C101.169 24.368 93.8769 17.4185 85.4676 12.7576C95.7057 17.2922 104.654 25.0163 110.677 35.4974C125.749 61.7244 116.805 95.2607 90.6999 110.403Z" fill="#9F3307"/>
          <path d="M107.918 67.7126C108.96 67.747 109.622 68.5887 109.529 69.4186C106.962 92.4056 87.5367 110.225 63.8631 111.156C63.0574 111.188 62.2943 110.497 62.327 109.501C62.3572 108.585 63.1579 107.724 64.2899 107.665C85.6525 106.545 103.23 90.5037 105.86 69.6364C106.009 68.456 106.962 67.6811 107.918 67.7126Z" fill="#FFFB9B"/>
          <path d="M60.2664 15.1344C62.3228 14.9858 63.9997 16.6714 63.9998 18.7331C63.9998 20.7949 62.3228 22.45 60.2684 22.6256C39.8901 24.3678 23.6443 40.2435 21.7948 60.194C21.6004 62.2888 19.9133 63.9997 17.8094 63.9997C15.7056 63.9996 13.9848 62.2884 14.1493 60.1911C16.0381 36.1163 35.6797 16.9131 60.2664 15.1344Z" fill="#FFFB9B"/>
          <path d="M79.5996 48.6846C82.6449 48.6846 85.5199 49.1937 87.8198 50.6499C90.1106 52.082 91.8866 54.4035 91.8867 57.6172C91.8866 59.113 91.5223 60.6106 90.6621 61.9375C90.0371 62.9016 89.2514 63.759 88.2822 64.4209C87.0631 65.2535 85.4562 65.2488 84.2412 64.4102C83.6843 64.0259 83.0743 63.6902 82.4043 63.4072L82.3828 63.3984L82.3623 63.3896C82.0465 63.2518 81.5394 63.124 80.7559 63.124C79.2717 63.1241 78.6513 63.5652 78.3008 63.9893C77.8645 64.5172 77.3917 65.5569 77.3916 67.6602C77.3916 69.6964 77.8753 70.6945 78.3457 71.2246C78.8929 71.8094 79.6953 72.2441 81.1562 72.2441C82.0648 72.2441 82.5963 72.1121 82.8691 71.999L82.8896 71.9902L82.9102 71.9824C83.6254 71.6961 84.2924 71.3752 84.9131 71.0225C86.2262 70.2764 87.8671 70.4399 89.007 71.4305L89.0264 71.4473C89.909 72.2146 90.608 73.1566 91.1055 74.2402L91.2197 74.4775C91.765 75.6715 91.9765 76.9398 91.9766 78.1729C91.9766 81.2259 90.248 83.4062 88.2021 84.7676L88.1924 84.7744L88.1836 84.7793C85.9682 86.2342 83.0819 86.6846 80.0889 86.6846C77.7485 86.6846 75.495 86.3333 73.3506 85.6045C71.1405 84.8533 69.157 83.6844 67.4482 82.0859L67.4131 82.0527C65.6826 80.3922 64.3513 78.3565 63.3926 76.0215L63.3779 75.9844L63.3643 75.9482C63.0078 75.0301 62.7253 74.0702 62.5109 73.0734C62.4563 72.8198 62.1372 72.7253 61.9502 72.9053L61.9473 72.9082C60.5705 74.2218 58.9039 75.1559 57.0732 75.793L57.0264 75.8096C56.504 75.9837 55.9677 76.1297 55.4188 76.2498C53.2948 76.7143 51.5381 78.4257 51.5381 80.5999V81.445C51.5381 83.1614 50.3945 84.6677 48.7412 85.1289C48.1322 85.2987 47.3764 85.4179 46.622 85.5144C46.6212 85.5145 46.6204 85.5144 46.6196 85.5142C46.6189 85.5139 46.618 85.5138 46.6172 85.5139C45.765 85.6266 44.9099 85.6846 44.0537 85.6846C43.1436 85.6846 42.2367 85.6046 41.3633 85.4062C40.4039 85.2112 39.4472 84.8219 38.5879 84.1631C37.5669 83.3802 36.8913 82.3483 36.4912 81.2578C36.0887 80.1603 35.9766 78.9951 35.9766 77.9404V56.0107C35.9766 54.7004 36.3228 53.072 37.5889 51.7773L37.917 51.4639C38.6958 50.7673 39.5826 50.2943 40.4678 49.9766L40.9766 49.8027C42.1555 49.4209 43.4112 49.1593 44.7256 48.999L45.2891 48.9258C46.606 48.7651 47.9256 48.6846 49.2461 48.6846C53.9098 48.6846 58.0966 49.696 61.2422 52.2949C61.8397 52.7886 62.3795 53.3178 62.8623 53.8794C63.8305 55.0056 65.8318 55.1052 66.8369 54.0117L67.1553 53.6758L67.1719 53.6592C68.8212 51.9996 70.7401 50.7486 72.8936 49.9111C75.0213 49.0838 77.2665 48.6846 79.5996 48.6846Z" fill="#BE7706"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M63.5 24C85.8675 24 104 42.1325 104 64.5C104 86.8675 85.8675 105 63.5 105C41.1325 105 23 86.8675 23 64.5C23 42.1325 41.1325 24 63.5 24ZM63.5 28C43.3416 28 27 44.3416 27 64.5C27 84.6584 43.3416 101 63.5 101C83.6584 101 100 84.6584 100 64.5C100 44.3416 83.6584 28 63.5 28Z" fill="#BE7706"/>
          <path d="M79.208 55.3682C81.9196 55.3682 84.0126 55.8101 85.4863 56.6943L85.7588 56.8633C87.08 57.7216 87.7411 58.8 87.7412 60.0986L87.7314 60.3818C87.6895 61.0296 87.5012 61.599 87.166 62.0889L87.0195 62.293C86.7474 62.6559 86.4477 62.9638 86.1203 63.2164C85.9545 63.3444 85.7265 63.3429 85.5498 63.2305C84.8664 62.8082 84.1379 62.4423 83.3643 62.1328C82.6165 61.8234 81.7556 61.6491 80.7822 61.6104L80.3574 61.6025C78.0881 61.6026 76.349 62.2945 75.1406 63.6797C73.9323 65.0649 73.3282 67.025 73.3281 69.5596C73.3281 72.1237 73.9911 74.0991 75.3174 75.4844L75.5771 75.7354C76.8134 76.8718 78.3992 77.4779 80.335 77.5537L80.7559 77.5625C81.9639 77.5625 82.9806 77.4002 83.8057 77.0762C84.0456 76.9852 84.282 76.8907 84.515 76.7927C85.5793 76.345 86.9128 76.4207 87.3867 77.4736C87.6814 78.0336 87.8291 78.6967 87.8291 79.4629C87.8291 80.6712 87.1515 81.7029 85.7959 82.5576L85.5391 82.708C84.2127 83.4334 82.2642 83.7959 79.6943 83.7959L78.96 83.7822C77.2577 83.721 75.6457 83.4461 74.124 82.9561C72.3851 82.3961 70.8672 81.5411 69.5703 80.3916C68.2735 79.2127 67.2419 77.7391 66.4756 75.9707C65.7387 74.1728 65.3701 72.0354 65.3701 69.5596C65.3702 67.2608 65.7243 65.2418 66.4316 63.5029C67.1685 61.7347 68.1558 60.2464 69.3936 59.0381C70.5817 57.9052 71.9511 57.0308 73.502 56.416L73.8145 56.2969C75.4944 55.678 77.2923 55.3682 79.208 55.3682Z" fill="#461A03"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M50.0713 55.4668C53.7719 55.5687 56.6304 56.4353 58.6475 58.0654L59.0391 58.3984C60.93 60.1012 61.8749 62.3481 61.875 65.1387C61.875 66.5827 61.6394 67.8944 61.168 69.0732C60.7259 70.2227 60.0475 71.2253 59.1338 72.0801L58.791 72.3809C57.9626 73.0643 56.9425 73.6127 55.7305 74.0254L55.2109 74.1807C54.1527 74.4708 52.97 74.6363 51.6631 74.6777L50.999 74.6885C49.2656 74.6885 47.8604 76.0937 47.8604 77.8271V81.2526C47.8604 82.1799 47.2336 82.9738 46.3135 83.0889C45.6356 83.1773 44.9572 83.2207 44.2793 83.2207C43.6015 83.2207 42.9973 83.1618 42.4668 83.0439C41.9658 82.9555 41.5382 82.7789 41.1846 82.5137C40.8309 82.2484 40.5655 81.8797 40.3887 81.4082C40.234 80.9956 40.1473 80.4702 40.1279 79.832L40.124 79.5518V58.7285C40.124 58.1096 40.2861 57.6377 40.6104 57.3135C40.964 56.96 41.4352 56.6799 42.0244 56.4736C43.0265 56.12 44.1614 55.869 45.4287 55.7217C46.7255 55.5448 48.0225 55.457 49.3193 55.457L50.0713 55.4668ZM49.9385 61.6465C49.4671 61.6465 49.0693 61.661 48.7451 61.6904C48.2041 61.6904 47.8164 62.1725 47.8164 62.7135V66.2891C47.8164 67.5829 48.8653 68.6318 50.1592 68.6318C51.3971 68.6318 52.3408 68.352 52.9893 67.792C53.6248 67.2393 53.9622 66.4272 54.002 65.3564L54.0059 65.1387C54.0058 64.0188 53.6516 63.1646 52.9443 62.5752C52.3512 62.0337 51.5103 61.7289 50.4209 61.6611L49.9385 61.6465Z" fill="#461A03"/>
          <path d="M79.208 52.3682C81.9196 52.3682 84.0126 52.8101 85.4863 53.6943L85.7588 53.8633C87.08 54.7216 87.7411 55.8 87.7412 57.0986L87.7314 57.3818C87.6895 58.0296 87.5012 58.599 87.166 59.0889L87.0195 59.293C86.7474 59.6559 86.4474 59.9641 86.1201 60.2168C85.9543 60.3446 85.7264 60.3429 85.5498 60.2305C84.8664 59.8082 84.1379 59.4423 83.3643 59.1328C82.6165 58.8234 81.7556 58.6491 80.7822 58.6104L80.3574 58.6025C78.0881 58.6026 76.349 59.2945 75.1406 60.6797C73.9323 62.0649 73.3282 64.025 73.3281 66.5596C73.3281 69.1237 73.9911 71.0991 75.3174 72.4844L75.5771 72.7354C76.8134 73.8718 78.3992 74.4779 80.335 74.5537L80.7559 74.5625C81.9639 74.5625 82.9806 74.4002 83.8057 74.0762C84.0454 73.9852 84.2818 73.8909 84.5146 73.793C85.5789 73.3453 86.9128 73.4207 87.3867 74.4736C87.6814 75.0336 87.8291 75.6967 87.8291 76.4629C87.8291 77.6712 87.1515 78.7029 85.7959 79.5576L85.5391 79.708C84.2127 80.4334 82.2642 80.7959 79.6943 80.7959L78.96 80.7822C77.2577 80.721 75.6457 80.4461 74.124 79.9561C72.3851 79.3961 70.8672 78.5411 69.5703 77.3916C68.2735 76.2127 67.2419 74.7391 66.4756 72.9707C65.7387 71.1728 65.3701 69.0354 65.3701 66.5596C65.3702 64.2608 65.7243 62.2418 66.4316 60.5029C67.1685 58.7347 68.1558 57.2464 69.3936 56.0381C70.5817 54.9052 71.9511 54.0308 73.502 53.416L73.8145 53.2969C75.4944 52.678 77.2923 52.3682 79.208 52.3682Z" fill="#FDF065"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M50.0713 52.4668C53.7719 52.5687 56.6304 53.4353 58.6475 55.0654L59.0391 55.3984C60.93 57.1012 61.8749 59.3481 61.875 62.1387C61.875 63.5827 61.6394 64.8944 61.168 66.0732C60.7259 67.2227 60.0475 68.2253 59.1338 69.0801L58.791 69.3809C57.9626 70.0643 56.9425 70.6127 55.7305 71.0254L55.2109 71.1807C54.1527 71.4708 52.97 71.6363 51.6631 71.6777L50.999 71.6885H49.8604C48.7558 71.6885 47.8604 72.5839 47.8604 73.6885V78.2959C47.8602 79.1976 47.251 79.9708 46.3564 80.084C46.3423 80.0858 46.3278 80.0871 46.3135 80.0889C45.6356 80.1773 44.9572 80.2207 44.2793 80.2207C43.6015 80.2207 42.9973 80.1618 42.4668 80.0439C41.9658 79.9555 41.5382 79.7789 41.1846 79.5137C40.8309 79.2484 40.5655 78.8797 40.3887 78.4082C40.234 77.9956 40.1473 77.4702 40.1279 76.832L40.124 76.5518V55.7285C40.124 55.1096 40.2861 54.6377 40.6104 54.3135C40.964 53.96 41.4352 53.6799 42.0244 53.4736C43.0265 53.12 44.1614 52.869 45.4287 52.7217C46.7255 52.5448 48.0225 52.457 49.3193 52.457L50.0713 52.4668ZM49.9385 58.6465C49.4671 58.6465 49.0693 58.661 48.7451 58.6904C48.2041 58.6904 47.8164 59.1729 47.8164 59.7139V63.6318C47.8164 64.7364 48.7118 65.6318 49.8164 65.6318H50.1592C51.3971 65.6318 52.3408 65.352 52.9893 64.792C53.6248 64.2393 53.9622 63.4272 54.002 62.3564L54.0059 62.1387C54.0058 61.0188 53.6516 60.1646 52.9443 59.5752C52.3512 59.0337 51.5103 58.7289 50.4209 58.6611L49.9385 58.6465Z" fill="#FDF065"/>
          <path d="M116 64.5C116 35.5051 92.4949 12 63.5 12C34.5051 12 11 35.5051 11 64.5C11 93.4949 34.5051 117 63.5 117V121C32.2959 121 7 95.7041 7 64.5C7 33.2959 32.2959 8 63.5 8C94.7041 8 120 33.2959 120 64.5C120 95.7041 94.7041 121 63.5 121V117C92.4949 117 116 93.4949 116 64.5Z" fill="#2B241B"/>
          <path d="M63.5 24C78.2207 24 91.1058 31.8546 98.1963 43.6006C90.8278 33.5371 78.9283 27 65.5 27C43.1325 27 25 45.1325 25 67.5C25 75.1463 27.12 82.2971 30.8027 88.3984C25.8981 81.6994 23 73.4387 23 64.5C23 42.1325 41.1325 24 63.5 24Z" fill="#9F3307"/>
          <defs>
            <linearGradient id="paint0_linear_3_941" x1="59.8626" y1="51.4831" x2="85.9593" y2="117.459" gradientUnits="userSpaceOnUse">
              <stop stop-color="#FCC723"/>
              <stop offset="1" stop-color="#EA9A0A"/>
            </linearGradient>
          </defs>
        </svg>
      </div>

      <!-- Players List.. -->
      <div id="server-list-players" class="server-list-players"></div>
    </div>

    <div id="close-button" class="toggle-button">
      <!-- Close Buttonn.. -->
      ${toggleButtonSvg}
    </div>

    <div id="open-button" class="toggle-button">
      <!-- Open Button.. -->
      ${toggleButtonSvg}
    </div>

  </div>
`;
}

// Apply placement to UI elements
function applyPlacement(placement) {
  if (!serverListUi.main) return;

  const config = getPlayerListPlacementConfig(placement);
  if (!config) return;

  currentPlacement = placement;

  // Apply container positioning
  const container = serverListUi.main;
  container.style.position = 'absolute';
  container.style.top = config.container.top !== undefined ? `${config.container.top}px` : 'auto';
  container.style.bottom = config.container.bottom !== undefined ? `${config.container.bottom}px` : 'auto';
  container.style.left = config.container.left !== undefined ? `${config.container.left}px` : 'auto';
  container.style.right = config.container.right !== undefined ? `${config.container.right}px` : 'auto';
}

const serverListUi = {
  main: undefined,
  playersContainer: undefined,
  title: undefined,
};

let player;
let multiplayerState;
let playerLoggedIn = false;
let previousPlayers = new Set();

function syncPlayerLoginState() {
  if (playerLoggedIn) return;
  playerLoggedIn = !!globalThis.userModel || !!globalThis.sessionUser || !!globalThis.loginUserData;
}

function getActiveMultiplayerState() {
  if (game && game.multiplayerState) multiplayerState = game.multiplayerState;
  return multiplayerState;
}

// Called only once when the behavior is instantiated
this.init = function(game) {
    player = game.player;
    multiplayerState = game.multiplayerState;
    
    // Get dark mode and placement attributes
    isDarkMode = this.attributes.isDarkMode !== false; // Default to dark mode
    if (isDarkMode) {
        design = DESIGN_CONFIG.dark;
    } else {
        design = DESIGN_CONFIG.light;
    }
    
    // Position enum: default | top-left | top-right | bottom-left | bottom-right | custom (+ positionX, positionY; both 0 => default layout)
    currentPlacement = normalizePlacement(this.attributes.playerListPlacement);
    positionX = this.attributes && this.attributes.positionX != null ? Number(this.attributes.positionX) : 0;
    positionY = this.attributes && this.attributes.positionY != null ? Number(this.attributes.positionY) : 0;
    if (Number.isNaN(positionX)) positionX = 0;
    if (Number.isNaN(positionY)) positionY = 0;
    if (PLACEMENT_KEYS.indexOf(currentPlacement) < 0) {
        currentPlacement = 'default';
    }

    // Get max player count from attribute (default 6)
    numberOfPlayers = this.attributes.numberOfPlayers;
    syncPlayerLoginState();
}

this.onAdded = function() {
    syncPlayerLoginState();
    drawUI();
    setEventListeners();
};

//#region Events
function setEventListeners() {
	EventBus.instance.subscribe('login.success', onLogin);
  EventBus.instance.subscribe('toggle-serverList', onServerListToggle);
}

function removeEventListeners() {
	EventBus.instance.unsubscribe('login.success', onLogin);
  EventBus.instance.unsubscribe('toggle-serverList', onServerListToggle);
}
function onLogin(event, data) {
	playerLoggedIn = true;
}

//#region UI
function drawUI() {

  if(!multiplayerState && !playerLoggedIn) return;

  const element = document.createElement("div");
  element.id = "ui-server-list-container";
  element.innerHTML = generateServerListHtml();

  serverListUi.main = element.querySelector("#ui-server-list");
  serverListUi.playersContainer = element.querySelector("#server-list-players");
  serverListUi.title = element.querySelector("#server-list-title");

  element.addEventListener("pointerenter", () => {
    globalThis.hoverUi = serverListUi.main.id;
  });
  element.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });

  // Apply placement configuration
  if (!globalThis.isMobile && window.innerWidth > window.innerHeight) {
    applyPlacement(currentPlacement);
  }

  // Determine position for registerHudElement based on placement
  const config = getPlayerListPlacementConfig(currentPlacement);
  const position = {
    top: config.container.top,
    bottom: config.container.bottom,
    left: config.container.left,
    right: config.container.right,
    anchor: config.anchor || 'right top'
  };

  globalThis.registerHudElement(element.id, element, position);

  const style = document.createElement("style");
  style.id = "server-list-style";
  style.textContent = generateServerListStyle();
  document.head.appendChild(style);

  const closeBtn = element.querySelector("#close-button");
  const openBtn = element.querySelector("#open-button");
  const panel = element.querySelector(".server-list-panel");

  closeBtn.addEventListener("click", () => {
    panel.style.display = "none";
    closeBtn.style.display = "none";
    openBtn.style.display = "block";
  });

  openBtn.addEventListener("click", () => {
    panel.style.display = "block";
    closeBtn.style.display = "block";
    openBtn.style.display = "none";
  });

  refreshPlayers();
    setInterval(() => {
        refreshPlayers();
        updatePlayerCount();
    }, 3000);
}

function refreshPlayers() {
  const mpState = getActiveMultiplayerState();
  if (!mpState?.players) return;

  const players = [];
  const currentPlayers = new Set();
  
  // Only show players if succ logged in
  if (!playerLoggedIn) {
    renderPlayers([]);
    return;
  }
  
  // Display own name at the top first..
  const myName = globalThis.userModel?.name || "me";
  players.push({
    name: myName,
    coins: formatCoin(getLocalPlayerCoins())
  });
  currentPlayers.add(myName);

  mpState.players.forEach((p) => {
    const playerName = p?.data?.get("PlayerName") || p?.name || "Guest";
    const playerCoins = getRemotePlayerCoins(p);
    
    // Only add players with real names (not "Guest Player")
    if (playerName !== "Guest") {
      players.push({
        name: playerName,
        coins: formatCoin(playerCoins)
      });
      currentPlayers.add(playerName);
    }
  });

  // Optional: Garden Elder feature (safe check)
  if (globalThis.gardenElderData?.isEnabled) {
	  const data = globalThis.gardenElderData;
	  players.push({
        name: data.name,
        coins: formatCoin(data.playcoins)
      });
	  currentPlayers.add(data.name);	
  }

  // Detect new players who joined
  if (previousPlayers.size > 0) {
    currentPlayers.forEach(playerName => {
      if (!previousPlayers.has(playerName) && playerName !== myName) {
        // New player joined
        EventBus.instance.send('player.joined', { playerName: playerName });
      }
    });
    
    // Check for players who left
    previousPlayers.forEach(playerName => {
      if (!currentPlayers.has(playerName) && playerName !== myName) {
        // Player left
        EventBus.instance.send('player.left', { playerName: playerName });
      }
    });
  }
  
  previousPlayers = currentPlayers;
  renderPlayers(players);
}

function formatCoin(amount) {
  if (!amount) return (0).toString();

  if (amount >= 1_000_000_000) {
    return (amount / 1_000_000_000).toFixed(2) + 'B';
  } else if (amount >= 1_000_000) {
    return (amount / 1_000_000).toFixed(2) + 'M';
  } else if (amount >= 1_000) {
    return (amount / 1_000).toFixed(2) + 'K';
  } else {
    return amount.toString();
  }
}

function parseCoinNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function readPlayerDataValue(mpPlayer, keys) {
  if (!mpPlayer || !mpPlayer.data || typeof mpPlayer.data.get !== "function") return undefined;
  for (let i = 0; i < keys.length; i++) {
    const v = mpPlayer.data.get(keys[i]);
    if (v != null && v !== "") return v;
  }
  if (typeof mpPlayer.data.forEach === "function") {
    const wanted = keys.map((k) => String(k).toLowerCase());
    let found;
    mpPlayer.data.forEach((value, key) => {
      if (found != null) return;
      if (wanted.indexOf(String(key).toLowerCase()) >= 0) found = value;
    });
    return found;
  }
  return undefined;
}

function getLocalPlayerCoins() {
  const user = globalThis.userModel || globalThis.sessionUser || globalThis.loginUserData || {};
  return parseCoinNumber(user.playcoins ?? user.PlayCoins ?? user.coins ?? user.currency ?? 0);
}

function getRemotePlayerCoins(mpPlayer) {
  const raw = readPlayerDataValue(mpPlayer, ["PlayCoins", "playcoins", "Coins", "coins", "Currency", "currency"]);
  if (raw != null && raw !== "") return parseCoinNumber(raw);
  return parseCoinNumber(mpPlayer?.playcoins ?? mpPlayer?.coins ?? 0);
}

function renderPlayers(players) {
  if (!serverListUi.playersContainer) return;
  serverListUi.playersContainer.innerHTML = "";

  players.forEach(p => {
    const row = document.createElement("div");
    row.classList.add("server-list-row");

    const nameCol = document.createElement("div");
    nameCol.classList.add("name-col");
    nameCol.textContent = p.name;

    const coinsCol = document.createElement("div");
    coinsCol.classList.add("coins-col");
    coinsCol.textContent = p.coins;

    row.appendChild(nameCol);
    row.appendChild(coinsCol);

    serverListUi.playersContainer.appendChild(row);
  });

  serverListUi.title.textContent = `Players (${players.length}/${numberOfPlayers})`;
}

function updatePlayerCount() {
  if (!serverListUi.title) return;
  
  if (!playerLoggedIn) {
    serverListUi.title.textContent = `Players (0/${numberOfPlayers})`;
    return;
  }
  
  // Do not count guest players
  let loggedInPlayerCount = 1;
  const mpState = getActiveMultiplayerState();
  if (mpState?.players) {
    mpState.players.forEach((p) => {
      const playerName = p?.data?.get("PlayerName") || p?.name || "Guest";
      if (playerName !== "Guest") {
        loggedInPlayerCount++;
      }
    });
  }
  
  // Optional: Garden Elder feature (safe check)
  if (globalThis.gardenElderData?.isEnabled) {
	  loggedInPlayerCount++;
  }

  serverListUi.title.textContent = `Players (${loggedInPlayerCount}/${numberOfPlayers})`;
}

function onServerListToggle(event, data) {
  const toggle = !(getComputedStyle(serverListUi.main).display === 'flex');
  serverListUi.main.style.display = toggle ? 'flex' : 'none';
  if (EventBus.instance.send) {
    EventBus.instance.send("secondary-btns.update-icons", { button: "serverList", active: toggle });
  }
}

function detachUI() {
  const styleTag = document.querySelector("#server-list-style");
  if (styleTag) styleTag.remove();
}

this.onRemoved = function() {
  detachUI();
  removeEventListeners();
};
