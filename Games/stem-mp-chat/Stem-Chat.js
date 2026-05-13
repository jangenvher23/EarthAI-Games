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
if (typeof globalThis.canInteract === 'undefined') {
  globalThis.canInteract = true;
}
if (typeof globalThis.blockHotbarKeys === 'undefined') {
  globalThis.blockHotbarKeys = false;
}
if (typeof globalThis.hoverUi === 'undefined') {
  globalThis.hoverUi = undefined;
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
      systemMessageColor: '#CA5649',
      ownNameColor: '#2CC1FE',
      otherPlayerNameColor: '#FFFFFF',
      messageTextColor: '#FFFFFF',
      headerTextColor: '#F7F0E7',
      timestampColor: '#ADA9A7',
      inputTextColor: '#F7F0E7',
      inputPlaceholderColor: 'rgba(255, 255, 255, 0.5)',
      chatBubbleTextColor: '#F7F0E7',
      chatBubbleBg: '#1F1714',
      chatBubbleBorder: 'rgba(247, 240, 231, 0.3)',
      
      // BG
      emojiPickerBg: 'rgba(31, 23, 20, 0.95)',
      emojiPickerBorder: 'rgba(247, 240, 231, 0.12)',
      profanityErrorBg: '#4E50587A',
      chatInputContainerBg: 'rgba(0, 0, 0, 0.1)',
      chatInputContainerBorder: 'rgba(20, 20, 20, 0.3)',
      chatInputContainerDisabledBg: 'rgba(0, 0, 0, 0.3)',
      profanityErrorBorder: 'rgba(10, 8, 7, 0.3)',
      
      // Text shadows
      headerTextShadow: '0 0 2px #0A0807',
      timestampTextShadow: '0 0 2px #0A0807',
      profanityErrorTextShadow: '0 0 2px #0A0807',
      
      // Icons
      emojiIconFill: '#F7F0E7',
      sendIconFill: '#F7F0E7',
      closeButtonFill: '#F7F0E7',
      closeButtonShadowFill: '#79342C',
      
      // Panel SVG - Dark mode
      panelSvg: `<svg width="356.5" height="350" viewBox="0 0 356.5 350" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#filter0_d_chat)">
        <path d="M0 8.00001C0 3.58173 3.58172 0 8 0H348.5C352.918 0 356.5 3.58172 356.5 8V342C356.5 346.418 352.918 350 348.5 350H7.99999C3.58171 350 0 346.418 0 342V8.00001Z" fill="#1F1714" fill-opacity="0.8" shape-rendering="crispEdges"/>
      </g>
      <defs>
        <filter id="filter0_d_chat" x="-2" y="0" width="360.5" height="356" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feFlood flood-opacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_chat"/>
          <feOffset dy="4"/>
          <feComposite in2="hardAlpha" operator="out"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_chat"/>
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_chat" result="shape"/>
        </filter>
      </defs>
    </svg>`,
      
      // Toggle Button SVG - Dark mode
      toggleButtonSvg: `<svg width="57" height="56" viewBox="0 0 57 56" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0.5" width="56" height="56" rx="8" fill="#1F1714" fill-opacity="0.8"/>
        <path d="M35.7783 14.2637C37.1241 14.2637 38.2279 14.2618 39.0977 14.3787C39.9944 14.4993 40.7816 14.7614 41.4112 15.391C42.0407 16.0206 42.3029 16.8078 42.4235 17.7045C42.5404 18.5743 42.5385 19.6781 42.5385 21.0239V29.7578C42.5385 31.1036 42.5404 32.2077 42.4235 33.0775C42.3029 33.9741 42.0407 34.7612 41.4112 35.3907C40.7816 36.0203 39.9944 36.2827 39.0977 36.4033C38.2279 36.5202 37.1241 36.518 35.7783 36.518H31.4112C31.1363 36.518 30.8685 36.6053 30.6461 36.767L24.2295 41.4335C23.1933 42.1871 21.7399 41.4469 21.7399 40.1658V36.518H21.2217C19.8759 36.518 18.772 36.5202 17.9023 36.4033C17.0056 36.2827 16.2183 36.0202 15.5887 35.3907C14.9592 34.7612 14.6971 33.9741 14.5765 33.0775C14.4595 32.2077 14.4614 31.1036 14.4614 29.7578V21.0239C14.4614 19.6781 14.4596 18.5743 14.5765 17.7045C14.697 16.8078 14.9592 16.0206 15.5887 15.391C16.2183 14.7614 17.0055 14.4993 17.9023 14.3787C18.7721 14.2618 19.8758 14.2637 21.2217 14.2637H35.7783ZM21.2217 16.1387C19.8228 16.1387 18.8677 16.1407 18.1519 16.2369C17.4631 16.3296 17.1376 16.4936 16.9144 16.7167C16.6913 16.9398 16.5273 17.2654 16.4347 17.9542C16.3385 18.67 16.3364 19.625 16.3364 21.0239V29.7578C16.3364 31.1566 16.3385 32.1117 16.4347 32.8275C16.5273 33.5162 16.6913 33.8419 16.9144 34.065C17.1375 34.2881 17.4632 34.4521 18.1519 34.5447C18.8677 34.641 19.8228 34.643 21.2217 34.643H21.9495C22.8692 34.6431 23.6148 35.3888 23.6149 36.3084V39.5621L29.5435 35.2503C30.0862 34.8558 30.74 34.643 31.4112 34.643H35.7783C37.1772 34.643 38.1322 34.641 38.848 34.5447C39.5367 34.4521 39.8624 34.2881 40.0855 34.065C40.3086 33.8419 40.4726 33.5162 40.5652 32.8275C40.6615 32.1117 40.6635 31.1566 40.6635 29.7578V21.0239C40.6635 19.6251 40.6615 18.67 40.5652 17.9542C40.4726 17.2654 40.3086 16.9398 40.0855 16.7167C39.8624 16.4935 39.5367 16.3296 38.848 16.2369C38.1322 16.1407 37.1772 16.1387 35.7783 16.1387H21.2217Z" fill="#F7F0E7"/>
      </svg>`,
      
      // Emoji Icon SVG - Dark mode
      emojiIconSvg: `<svg class="chat-emoji-icon" width="28" height="28" viewBox="0 0 55 55" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M27.5625 0.374969C42.4742 0.374969 54.5625 12.4633 54.5625 27.375C54.5625 42.2867 42.4742 54.375 27.5625 54.375C12.6508 54.375 0.5625 42.2867 0.5625 27.375C0.562516 12.4633 12.6508 0.374969 27.5625 0.374969ZM37.7764 35.9687C36.9948 35.5043 36.0912 35.5809 35.417 35.9316L35.2764 36.0107C35.2181 36.0461 35.1547 36.0831 35.0859 36.122C32.8515 37.3117 30.2344 37.6005 27.2812 37.6191C24.3273 37.6004 21.7093 37.3123 19.4746 36.122L19.2871 36.0117L19.1455 35.9326C18.4713 35.5816 17.5678 35.5043 16.7861 35.9687L16.6201 36.0771C15.6819 36.7459 15.2337 38.2266 16.1992 39.33C19.4882 42.5706 23.7083 43.5051 27.2812 43.5C30.8541 43.5051 35.0741 42.5708 37.9492 39.7675C39.2684 38.2956 38.9311 36.9296 38.1123 36.2119ZM16.9102 15.6797C14.5441 15.6797 13.1602 17.9401 13.1602 19.9922V25.6172C13.1602 27.6692 14.544 29.9297 16.9102 29.9297C19.2763 29.9297 20.6602 27.6692 20.6602 25.6172V19.9922C20.6601 17.9401 19.2763 15.6797 16.9102 15.6797ZM37.7227 15.6797C35.3566 15.6797 33.9727 17.9401 33.9727 19.9922V25.6172C33.9727 27.6692 35.3565 29.9297 37.7227 29.9297C40.0888 29.9297 41.4727 27.6692 41.4727 25.6172V19.9922C41.4726 17.9401 40.0888 15.6797 37.7227 15.6797Z" fill="#F7F0E7"/>
        </svg>`,
      
      // Send Icon SVG - Dark mode
      sendIconSvg: `<svg class="chat-send-icon" width="32" height="33" viewBox="0 0 32 33" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M5.62572 6.01701C5.78611 5.87767 5.9842 5.78901 6.19497 5.76223C6.40573 5.73545 6.6197 5.77176 6.80984 5.86657L26.1512 15.5378C26.33 15.6269 26.4804 15.7642 26.5856 15.934C26.6907 16.1039 26.7464 16.2998 26.7464 16.4996C26.7464 16.6994 26.6907 16.8952 26.5856 17.0651C26.4804 17.235 26.33 17.3722 26.1512 17.4613L6.80984 27.1326C6.61972 27.2277 6.40565 27.2643 6.19472 27.2377C5.9838 27.2112 5.78549 27.1226 5.6249 26.9833C5.46431 26.844 5.34866 26.6602 5.29257 26.4551C5.23648 26.25 5.24248 26.0329 5.30981 25.8313L8.06273 17.5742H13.8512C14.1361 17.5742 14.4095 17.4609 14.611 17.2594C14.8125 17.0579 14.9257 16.7846 14.9257 16.4996C14.9257 16.2146 14.8125 15.9412 14.611 15.7397C14.4095 15.5382 14.1361 15.425 13.8512 15.425H8.06273L5.30873 7.16789C5.24175 6.96631 5.23601 6.7494 5.29224 6.54456C5.34847 6.33972 5.46521 6.15614 5.62572 6.01701Z" fill="#F7F0E7"/>
        </svg>`
  },
  light: {
      // Colors
      systemMessageColor: '#CA5649',
      ownNameColor: '#239ACB',
      otherPlayerNameColor: '#787386',
      messageTextColor: '#161519',
      headerTextColor: '#161519',
      timestampColor: '#787386',
      inputTextColor: '#161519',
      inputPlaceholderColor: 'rgba(22, 21, 25, 0.5)',
      chatBubbleTextColor: '#161519',
      chatBubbleBg: '#F8F6FE',
      chatBubbleBorder: 'rgba(120, 115, 134, 0.3)',
      
      // BG
      emojiPickerBg: '#F8F6FE',
      emojiPickerBorder: 'rgba(120, 115, 134, 0.2)',
      profanityErrorBg: '#F4DDDB',
      chatInputContainerBg: '#F8F6FE',
      chatInputContainerBorder: 'rgba(120, 115, 134, 0.2)',
      chatInputContainerDisabledBg: 'rgba(248, 246, 254, 0.6)',
      profanityErrorBorder: 'rgba(202, 86, 73, 0.3)',
      
      // Text shadows
      headerTextShadow: '0 0 2px rgba(255, 255, 255, 0.8)',
      timestampTextShadow: '0 0 2px rgba(255, 255, 255, 0.8)',
      profanityErrorTextShadow: '0 0 2px rgba(202, 86, 73, 0.5)',
      
      // Icons
      emojiIconFill: '#161519',
      sendIconFill: '#161519',
      closeButtonFill: '#161519',
      closeButtonShadowFill: '#787386',
      
      // Panel SVG - Light mode
      panelSvg: `<svg width="356.5" height="350" viewBox="0 0 356.5 350" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#filter0_d_chat_light)">
        <path d="M0 8.00001C0 3.58173 3.58172 0 8 0H348.5C352.918 0 356.5 3.58172 356.5 8V342C356.5 346.418 352.918 350 348.5 350H7.99999C3.58171 350 0 346.418 0 342V8.00001Z" fill="#F8F6FE" fill-opacity="0.8" shape-rendering="crispEdges"/>
      </g>
      <defs>
        <filter id="filter0_d_chat_light" x="-2" y="0" width="360.5" height="356" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feFlood flood-opacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_chat_light"/>
          <feOffset dy="4"/>
          <feComposite in2="hardAlpha" operator="out"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_chat_light"/>
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_chat_light" result="shape"/>
        </filter>
      </defs>
    </svg>`,
      
      // Toggle Button SVG - Light mode
      toggleButtonSvg: `<svg width="57" height="56" viewBox="0 0 57 56" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0.5" width="56" height="56" rx="8" fill="#F8F6FE" fill-opacity="0.8"/>
        <path d="M35.7783 14.2637C37.1241 14.2637 38.2279 14.2618 39.0977 14.3787C39.9944 14.4993 40.7816 14.7614 41.4112 15.391C42.0407 16.0206 42.3029 16.8078 42.4235 17.7045C42.5404 18.5743 42.5385 19.6781 42.5385 21.0239V29.7578C42.5385 31.1036 42.5404 32.2077 42.4235 33.0775C42.3029 33.9741 42.0407 34.7612 41.4112 35.3907C40.7816 36.0203 39.9944 36.2827 39.0977 36.4033C38.2279 36.5202 37.1241 36.518 35.7783 36.518H31.4112C31.1363 36.518 30.8685 36.6053 30.6461 36.767L24.2295 41.4335C23.1933 42.1871 21.7399 41.4469 21.7399 40.1658V36.518H21.2217C19.8759 36.518 18.772 36.5202 17.9023 36.4033C17.0056 36.2827 16.2183 36.0202 15.5887 35.3907C14.9592 34.7612 14.6971 33.9741 14.5765 33.0775C14.4595 32.2077 14.4614 31.1036 14.4614 29.7578V21.0239C14.4614 19.6781 14.4596 18.5743 14.5765 17.7045C14.697 16.8078 14.9592 16.0206 15.5887 15.391C16.2183 14.7614 17.0055 14.4993 17.9023 14.3787C18.7721 14.2618 19.8758 14.2637 21.2217 14.2637H35.7783ZM21.2217 16.1387C19.8228 16.1387 18.8677 16.1407 18.1519 16.2369C17.4631 16.3296 17.1376 16.4936 16.9144 16.7167C16.6913 16.9398 16.5273 17.2654 16.4347 17.9542C16.3385 18.67 16.3364 19.625 16.3364 21.0239V29.7578C16.3364 31.1566 16.3385 32.1117 16.4347 32.8275C16.5273 33.5162 16.6913 33.8419 16.9144 34.065C17.1375 34.2881 17.4632 34.4521 18.1519 34.5447C18.8677 34.641 19.8228 34.643 21.2217 34.643H21.9495C22.8692 34.6431 23.6148 35.3888 23.6149 36.3084V39.5621L29.5435 35.2503C30.0862 34.8558 30.74 34.643 31.4112 34.643H35.7783C37.1772 34.643 38.1322 34.641 38.848 34.5447C39.5367 34.4521 39.8624 34.2881 40.0855 34.065C40.3086 33.8419 40.4726 33.5162 40.5652 32.8275C40.6615 32.1117 40.6635 31.1566 40.6635 29.7578V21.0239C40.6635 19.6251 40.6615 18.67 40.5652 17.9542C40.4726 17.2654 40.3086 16.9398 40.0855 16.7167C39.8624 16.4935 39.5367 16.3296 38.848 16.2369C38.1322 16.1407 37.1772 16.1387 35.7783 16.1387H21.2217Z" fill="#161519"/>
      </svg>`,
      
      // Emoji Icon SVG - Light mode
      emojiIconSvg: `<svg class="chat-emoji-icon" width="28" height="28" viewBox="0 0 55 55" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M27.5625 0.374969C42.4742 0.374969 54.5625 12.4633 54.5625 27.375C54.5625 42.2867 42.4742 54.375 27.5625 54.375C12.6508 54.375 0.5625 42.2867 0.5625 27.375C0.562516 12.4633 12.6508 0.374969 27.5625 0.374969ZM37.7764 35.9687C36.9948 35.5043 36.0912 35.5809 35.417 35.9316L35.2764 36.0107C35.2181 36.0461 35.1547 36.0831 35.0859 36.122C32.8515 37.3117 30.2344 37.6005 27.2812 37.6191C24.3273 37.6004 21.7093 37.3123 19.4746 36.122L19.2871 36.0117L19.1455 35.9326C18.4713 35.5816 17.5678 35.5043 16.7861 35.9687L16.6201 36.0771C15.6819 36.7459 15.2337 38.2266 16.1992 39.33C19.4882 42.5706 23.7083 43.5051 27.2812 43.5C30.8541 43.5051 35.0741 42.5708 37.9492 39.7675C39.2684 38.2956 38.9311 36.9296 38.1123 36.2119ZM16.9102 15.6797C14.5441 15.6797 13.1602 17.9401 13.1602 19.9922V25.6172C13.1602 27.6692 14.544 29.9297 16.9102 29.9297C19.2763 29.9297 20.6602 27.6692 20.6602 25.6172V19.9922C20.6601 17.9401 19.2763 15.6797 16.9102 15.6797ZM37.7227 15.6797C35.3566 15.6797 33.9727 17.9401 33.9727 19.9922V25.6172C33.9727 27.6692 35.3565 29.9297 37.7227 29.9297C40.0888 29.9297 41.4727 27.6692 41.4727 25.6172V19.9922C41.4726 17.9401 40.0888 15.6797 37.7227 15.6797Z" fill="#161519"/>
        </svg>`,
      
      // Send Icon SVG - Light mode
      sendIconSvg: `<svg class="chat-send-icon" width="32" height="33" viewBox="0 0 32 33" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M5.62572 6.01701C5.78611 5.87767 5.9842 5.78901 6.19497 5.76223C6.40573 5.73545 6.6197 5.77176 6.80984 5.86657L26.1512 15.5378C26.33 15.6269 26.4804 15.7642 26.5856 15.934C26.6907 16.1039 26.7464 16.2998 26.7464 16.4996C26.7464 16.6994 26.6907 16.8952 26.5856 17.0651C26.4804 17.235 26.33 17.3722 26.1512 17.4613L6.80984 27.1326C6.61972 27.2277 6.40565 27.2643 6.19472 27.2377C5.9838 27.2112 5.78549 27.1226 5.6249 26.9833C5.46431 26.844 5.34866 26.6602 5.29257 26.4551C5.23648 26.25 5.24248 26.0329 5.30981 25.8313L8.06273 17.5742H13.8512C14.1361 17.5742 14.4095 17.4609 14.611 17.2594C14.8125 17.0579 14.9257 16.7846 14.9257 16.4996C14.9257 16.2146 14.8125 15.9412 14.611 15.7397C14.4095 15.5382 14.1361 15.425 13.8512 15.425H8.06273L5.30873 7.16789C5.24175 6.96631 5.23601 6.7494 5.29224 6.54456C5.34847 6.33972 5.46521 6.15614 5.62572 6.01701Z" fill="#161519"/>
        </svg>`
  }
};

let isDarkMode = true; // Default to dark mode
let design = DESIGN_CONFIG.dark;
let chatTitle = "Chat";
let welcomeMessage = "Hey! We have some upcoming updates for you this week!";

// END DESIGN CONFIG ============================================

function generateChatStyle() {
  return `
:root {
  --safe-area-inset-left: env(safe-area-inset-left, 0px);
  --safe-area-inset-right: env(safe-area-inset-right, 0px);
  --safe-area-inset-top: env(safe-area-inset-top, 0px);
  --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
}

#ui-instance-chat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: absolute;
  right: 48px;
  top: 310px;
  width: 356.5px;
  height: 350px;
  pointer-events: auto;
}

@media (orientation: portrait) {
  #ui-instance-chat-container {
    top: auto !important;
    left: auto !important;
    position: absolute;
    z-index: 4;
  }

  #ui-instance-chat .chat-panel {
    scale: 2.2;
    top: 370px !important;
    left: -20px !important;
    right: auto !important;
  }

  #chat-toggle-button {
    left: 370px !important;
  }
}

.chat-panel {
  position: relative;
  width: 100%;
  height: 100%;
  display: none;
}

.chat-header {
  position: absolute;
  top: 16px;
  left: 16px;
  right: 40px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  font-family: var(--default-font-family);
  font-size: 18px;
  font-weight: bold;
  color: ${design.headerTextColor};
  text-shadow: ${design.headerTextShadow};
}

.chat-close-button {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 24px;
  height: 24px;
  cursor: pointer;
  background: transparent;
  border: none;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
}

.chat-messages {
  position: absolute;
  top: 46px;
  left: 0;
  width: 100%;
  height: 240px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 6px 16px;
  gap: 6px;
}

.chat-message {
  font-family: var(--default-font-family);
  font-size: 16px;
  color: ${design.messageTextColor};
  line-height: 1.3;
  word-wrap: break-word;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
}

.chat-timestamp {
  font-family: var(--default-font-family);
  font-size: 12px;
  color: ${design.timestampColor};
  opacity: 0.7;
  margin-left: 8px;
  display: inline-block;
  vertical-align: baseline;
  text-shadow: ${design.timestampTextShadow};
}

.chat-message strong {
  color: ${design.ownNameColor};
  font-weight: bold;
  margin-right: 6px;
}

.chat-message.system-message strong {
  color: ${design.systemMessageColor} !important;
}

.chat-message span {
  font-weight: normal;
  color: ${design.messageTextColor};
}

.chat-input-container {
  position: absolute;
  bottom: 8px;
  left: 0;
  right: 0;
  display: flex;
  gap: 6px;
  align-items: center;
  height: 45px;
  box-sizing: border-box;
  background: ${design.chatInputContainerBg};
  border-top: 1px solid ${design.chatInputContainerBorder};
  border-radius: 0;
  padding: 6px 10px;
}

.chat-input {
  flex: 1;
  background: transparent;
  border: none;
  font-family: var(--default-font-family);
  font-size: 16px;
  color: ${design.inputTextColor};
  outline: none;
  height: 100%;
  box-sizing: border-box;
  transition: all 0.3s ease;
  margin-left: 6px;
}

.chat-input-container.disabled {
  opacity: 0.6;
  pointer-events: none;
  background: ${design.chatInputContainerDisabledBg};
}

.chat-input-container.disabled .chat-input {
  color: ${design.inputPlaceholderColor};
}

.chat-input-container.disabled .chat-emoji-icon,
.chat-input-container.disabled .chat-send-icon {
  opacity: 0.5;
}

.chat-input.error {
  color: ${design.systemMessageColor};
  text-shadow: 0 0 10px rgba(202, 86, 73, 0.7);
  background: rgba(78, 80, 88, 0.3);
  border: 1px solid rgba(202, 86, 73, 0.5);
}

.chat-input::placeholder {
  color: ${design.inputPlaceholderColor};
}

.chat-emoji-button {
  background: transparent;
  border: none;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
  margin-left: 8px;
}

.chat-emoji-button:hover {
  background: rgba(247, 240, 231, 0.06);
}

.chat-emoji-icon { width: 20px; height: 20px; fill: ${design.emojiIconFill}; }

.emoji-picker {
  position: absolute;
  bottom: 52px;
  right: 0px;
  background: ${design.emojiPickerBg};
  border: 1px solid ${design.emojiPickerBorder};
  border-radius: 8px;
  display: none;
  flex-direction: column;
  width: 356.5px;
  max-height: 130px;
  z-index: 100100;
  font-size: 20px;
  box-sizing: border-box;
  overflow: hidden;
  pointer-events: auto;
  opacity: 1;
}

/*
.emoji-picker-header {
  flex-shrink: 0;
  width: 100%;
  font-family: var(--default-font-family);
  font-size: 16px;
  font-weight: bold;
  color: #F7F0E7;
  text-shadow: 0 0 2px #0A0807;
  text-align: left;
  padding: 8px 12px;
  position: sticky;
  top: 0;
  z-index: 2;
}
*/

.emoji-picker-content {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
  padding: 8px;
  overflow-y: auto;
  flex-grow: 1;
  box-sizing: border-box;
  scroll-behavior: smooth;
}

.emoji-picker-content span {
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  user-select: none;
  flex: 0 0 calc(12.5% - 6px);
  text-align: center;
  transition: all 0.15s ease;
}

.emoji-picker-content span:hover {
  background: rgba(247,240,231,0.05);
  transform: translateY(-2px);
}

.chat-send-button {
  background: transparent;
  border: none;
  border-radius: 4px;
  padding: 0;
  font-family: var(--default-font-family);
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
  height: 32px;
  width: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
}

.chat-send-button:hover {
  background: rgba(247, 240, 231, 0.1);
}

.chat-send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chat-send-icon {
  width: 32px;
  height: 33px;
  fill: ${design.sendIconFill};
}

.chat-toggle-button {
  position: absolute;
  top: 8px;
  right: 0px;
  width: 50px;
  height: 50px;
  cursor: pointer;
  pointer-events: auto;
  display: flex;
  justify-content: center;
  align-items: center;
}

.chat-notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: white;
  color: black;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: none;
  justify-content: center;
  align-items: center;
  font-family: var(--default-font-family);
  font-size: 16px;
  font-weight: bold;
  pointer-events: none;
  box-shadow: 0 0 4px rgba(0,0,0,0.4), 0 0 8px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.6);
}

.chat-notification-badge.flash {
  animation: gentle-flash 1.2s ease-in-out infinite, glow-pulse 2s ease-in-out infinite;
}

@keyframes gentle-flash {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(1.13);
  }
}

@keyframes glow-pulse {
  0%, 100% {
    box-shadow: 0 0 4px rgba(0,0,0,0.4), 0 0 8px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.6);
  }
  50% {
    box-shadow: 0 0 4px rgba(0,0,0,0.4), 0 0 12px rgba(255,255,255,1), 0 0 20px rgba(255,255,255,0.8);
  }
}

.chat-toggle-button.shake {
  animation: horizontal-shake 0.5s ease-in-out;
}

@keyframes horizontal-shake {
  0%, 100% {
    transform: translateX(0);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(-2.5px);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(2.5px);
  }
}

.chat-messages {
  overflow-y: auto;
  scroll-behavior: smooth;
}

.chat-messages::after {
  content: '';
  display: block;
  height: 8px;
  flex-shrink: 0;
}

.chat-bubble {
  position: absolute;
  font-family: var(--default-font-family);
  font-size: 14px;
  color: ${design.chatBubbleTextColor};
  background: ${design.chatBubbleBg};
  border: 1px solid ${design.chatBubbleBorder};
  border-radius: 12px;
  padding: 8px 12px;
  max-width: 200px;
  word-wrap: break-word;
  z-index: 10000;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.3s ease, transform 0.3s ease;
  text-align: center;
  line-height: 1.3;
  white-space: pre-wrap;
}

.chat-bubble.show {
  opacity: 0.8;
  transform: translateY(0);
}

.profanity-error {
  position: absolute;
  bottom: 60px;
  left: 10px;
  right: 10px;
  background: ${design.profanityErrorBg};
  color: ${design.systemMessageColor};
  padding: 8px 12px;
  border-radius: 4px;
  font-family: var(--default-font-family);
  font-size: 14px;
  text-align: center;
  z-index: 10000;
  border: 1px solid ${design.profanityErrorBorder};
  text-shadow: ${design.profanityErrorTextShadow};
  backdrop-filter: blur(4px);
  animation: chatProfanityFade 3s ease-in-out;
}

@keyframes chatProfanityFade {
  0% { opacity: 0; transform: translateY(10px); }
  20% { opacity: 1; transform: translateY(0); }
  80% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-10px); }
}
`;
}

function generateChatHtml() {
  const toggleButtonSvg = design.toggleButtonSvg;
  const panelSvg = design.panelSvg;
  const emojiIconSvg = design.emojiIconSvg;
  const sendIconSvg = design.sendIconSvg;

  return `
<div id="ui-instance-chat" class="hud">
  <!-- Message Icon Toggle Button - Placed below server player list UI -->
  <div id="chat-toggle-button" class="chat-toggle-button">
     ${toggleButtonSvg}
    <div id="chat-notification-badge" class="chat-notification-badge"></div>
  </div>

  <div class="chat-panel">
    <!-- PANEL -->
    ${panelSvg}

    <!-- Header -->
    <div class="chat-header">
      <span id="chat-title">${escapeHtml(chatTitle)}</span>
    </div>

    <!-- Close Button -->
    <button class="chat-close-button" id="chat-close-button">
      <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M23.4666 6.56665C24.003 6.56667 24.4894 6.74704 24.8711 7.12866C25.2528 7.51032 25.4331 7.99696 25.4331 8.53345C25.4331 9.06992 25.2527 9.55658 24.8711 9.93823L18.8093 16L24.8711 22.0618C25.2528 22.4434 25.4331 22.9303 25.4331 23.4668C25.4331 24.0033 25.2528 24.4897 24.8711 24.8713C24.4894 25.253 24.003 25.4333 23.4666 25.4333C22.93 25.4333 22.4432 25.253 22.0615 24.8713L15.9998 18.8096L9.93799 24.8713C9.55633 25.253 9.06968 25.4333 8.5332 25.4333C7.9967 25.4333 7.51009 25.253 7.12842 24.8713C6.74679 24.4897 6.56642 24.0033 6.56641 23.4668C6.56641 22.9303 6.74674 22.4435 7.12842 22.0618L13.1902 16L7.12842 9.93823C6.74679 9.55658 6.56644 9.06991 6.56641 8.53345C6.56643 7.99696 6.74675 7.51033 7.12842 7.12866C7.51009 6.747 7.99671 6.56666 8.5332 6.56665C9.06966 6.56668 9.55634 6.74703 9.93799 7.12866L15.9998 13.1904L22.0615 7.12866C22.4432 6.74698 22.93 6.56665 23.4666 6.56665Z" fill="${design.closeButtonFill}"/>
        <path d="M23.5613 4.56763C24.5095 4.58843 25.4531 4.92237 26.2102 5.64111L26.2852 5.71411L26.2854 5.71436C27.0798 6.50878 27.4329 7.52229 27.4329 8.53345C27.4328 9.54476 27.0796 10.5581 27.4329 8.53345C27.4328 9.54476 27.0796 10.5581 26.2854 11.3523L21.6375 15.9998L26.2854 20.6475C27.0798 21.4419 27.4329 22.4556 27.4329 23.4668C27.4328 24.4782 27.0796 25.4914 26.2854 26.2856C25.4912 27.0799 24.478 27.4331 23.4666 27.4331C22.4554 27.4331 21.4416 27.0801 20.6472 26.2856L15.9995 21.6377L11.3521 26.2856C10.5578 27.0798 9.54452 27.4331 8.5332 27.4331C7.52204 27.4331 6.50853 27.08 5.71411 26.2856L5.71387 26.2854C4.91988 25.4913 4.56644 24.4782 4.56641 23.4668C4.56641 22.4556 4.91968 21.4419 5.71411 20.6475L10.3616 15.9998L5.71411 11.3523C4.91996 10.5581 4.56646 9.5448 4.56641 8.53345C4.56641 7.52225 4.91968 6.50879 5.71411 5.71436C6.50855 4.91992 7.52201 4.56665 8.5332 4.56665C9.51295 4.5667 10.4944 4.8984 11.2769 5.64111L11.3521 5.71436L15.9995 10.3618L20.6472 5.71436C21.4417 4.91992 22.4554 4.56665 23.4666 4.56665L23.5613 4.56763ZM23.4666 6.56665C22.93 6.56665 22.4432 6.74676 22.0615 7.12842L15.9998 13.1904L9.93774 7.12842C9.55611 6.74684 9.06963 6.56668 8.5332 6.56665C7.99668 6.56665 7.50986 6.74673 7.12817 7.12842C6.74649 7.5101 6.56641 7.99692 6.56641 8.53345C6.56644 9.06987 6.7466 9.55635 7.12817 9.93799L13.1902 16L7.12817 22.0618C6.74652 22.4434 6.56641 22.9303 6.56641 23.4668C6.56644 24.0032 6.7466 24.4897 7.12817 24.8713C7.50986 25.253 7.99667 25.4331 8.5332 25.4331C9.06966 25.4331 9.5561 25.253 9.93774 24.8713L15.9998 18.8096L22.0615 24.8713C22.4432 25.253 22.93 25.4331 23.4666 25.4331C24.003 25.4331 24.4894 25.253 24.8711 24.8713C25.2527 24.4897 25.4328 24.0033 25.4329 23.4668C25.4329 22.9303 25.2528 22.4435 24.8711 22.0618L18.8093 16L24.8711 9.93799C25.2527 9.55634 25.4328 9.06991 25.4329 8.53345C25.4329 7.99692 25.2528 7.5101 24.8711 7.12842C24.4895 6.74684 24.003 6.56668 23.4666 6.56665Z" fill="${design.closeButtonShadowFill}"/>
      </svg>
    </button>

    <!-- Messages Container -->
    <div id="chat-messages" class="chat-messages"></div>

    <div class="chat-input-container">
      <input type="text" id="chat-input" class="chat-input" placeholder="Enter a message..." maxlength="140" />

      <!-- Emoji Button -->
      <button id="chat-emoji-button" class="chat-emoji-button">
        ${emojiIconSvg}
      </button>

      <!-- Emoji Picker -->
      <div id="emoji-picker" class="emoji-picker" role="menu" aria-hidden="true">
       <!-- <div class="emoji-picker-header">Emoticons</div> -->
        <div class="emoji-picker-content">
          <!-- Emojis from API or fallback -->
          <div class="emoji-loading">Loading emojis...</div>
        </div>
      </div>

      <button id="chat-send-button" class="chat-send-button">
        ${sendIconSvg}
      </button>
    </div>
  </div>
</div>
`;
}

let chatHtml = '';

const chatUi = {
main: undefined,
messagesContainer: undefined,
input: undefined,
sendButton: undefined,
title: undefined,
toggleButton: undefined,
notificationBadge: undefined,
closeButton: undefined
};

let player;
let multiplayerState;
let playerLoggedIn = false;
let chatMessages = [];
let unreadMessageCount = 0;
let lastMessageTime = 0;
let isChatOpen = false;
let startExpanded = false;
let game;
let scene;
let camera;
let inputManager;
let chatListenerToken = null;
let pendingMessages = new Map(); // Track messages that might be filtered
const MESSAGE_CONFIRMATION_DELAY = 500; // reduced to 500ms to confirm message is clean

const MESSAGE_COOLDOWN = 10000;
const CHAT_MESSAGE_TYPE = {
PLAYER_MESSAGE: 'player_message',
SYSTEM_MESSAGE: 'system_message'
};

// Normalize enum position (default, top-left, top-right, bottom-left, bottom-right, custom) to placement keys.
function normalizePlacement(value) {
  if (!value) return 'default';
  const map = { 'default': 'default', 'top-left': 'topleft', 'top-right': 'topright', 'bottom-left': 'bottomleft', 'bottom-right': 'bottomright', 'custom': 'custom' };
  return map[value] || value;
}

const PLACEMENT_CONFIG = {
// Default placement (same with garden party)
default: {
  container: { top: 310, right: 48 },
  toggle: { top: 8, right: 0, positionRelative: 'panel' },
  panel: { top: 0, left: 0 },
  anchor: 'right top',
  emojiPicker: { bottom: 52, right: 0 },
  chatClosedToggle: { top: 8, right: 0 }
},
// Top-left placement
topleft: {
  container: { top: 20, left: 48 },
  toggle: { top: 8, left: 0, positionRelative: 'panel' },
  panel: { top: 0, left: 0 },
  anchor: 'left top',
  emojiPicker: { bottom: 52, left: 0 },
  chatClosedToggle: { top: 8, right: -60 }
},
// Top-right placement
topright: {
  container: { top: 20, right: 48 },
  toggle: { top: 8, right: 0, positionRelative: 'panel' },
  panel: { top: 0, left: 0 },
  anchor: 'right top',
  emojiPicker: { bottom: 52, right: 0 },
  chatClosedToggle: { top: 8, right: 0 }
},
// Bottom-left placement
bottomleft: {
  container: { top: 680, left: 48 },
  toggle: { bottom: 8, left: 0, positionRelative: 'panel' },
  panel: { top: 0, left: 0 },
  anchor: 'left bottom',
  emojiPicker: { top: 52, left: 0 },
  chatClosedToggle: { bottom: 8, right: -60, positionRelative: 'container' }
},
// Bottom-right placement
bottomright: {
  container: { top: 680, right: 48 },
  toggle: { bottom: 8, right: 0, positionRelative: 'panel' },
  panel: { top: 0, left: 0 },
  anchor: 'right bottom',
  emojiPicker: { top: 52, right: 0 },
  chatClosedToggle: { bottom: 8, right: 0, positionRelative: 'container' }
}
};

let currentPlacement = 'default';
/** Pixel offset from left edge when chatPlacement is custom. */
let positionX = 0;
/** Pixel offset from top edge when chatPlacement is custom. Both 0 => use default layout. */
let positionY = 0;

const PLACEMENT_KEYS = ['default', 'topleft', 'topright', 'bottomleft', 'bottomright', 'custom'];

function getChatPlacementConfig(placement) {
  const p = placement || 'default';
  if (p !== 'custom') return PLACEMENT_CONFIG[p] || PLACEMENT_CONFIG.default;
  if (positionX === 0 && positionY === 0) return PLACEMENT_CONFIG.default;
  return Object.assign({}, PLACEMENT_CONFIG.topleft, {
    container: { top: positionY, left: positionX },
    anchor: 'left top',
  });
}

// Emoji Manager
class EmojiManager {
constructor() {
  this.emojiCache = null;
  this.isLoading = false;
  this.fallbackEmojis = this.getFallbackEmojis();
}

async loadEmojis() {
  // Cached already? return bruh
  if (this.emojiCache) return this.emojiCache;
  if (this.isLoading) return this.fallbackEmojis;

  this.isLoading = true;

  try {
    // ADD api here for emojis (fallback for now)
    return this.fallbackEmojis;
  } catch (error) {
    console.warn('>>> Emoji API failed, using fallback:', error);
    return this.fallbackEmojis;
  } finally {
    this.isLoading = false;
  }
}

getFallbackEmojis() {
  return [
          // Smileys & Emotion
          '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇',
          '🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚',
          '😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🤩',
          '🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣',
          '😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬',
          '🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗',
          '🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯',
          '😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐',
          '🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈',

          // Hands
          '👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞',
          '🤟','🤘','👈','👉','👆','🖕','👇','☝️','👍','👎',
          '✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏',

          // People & Body
          '👶','🧒','👦','👧','🧑','👨','👩','🧓','👴','👵',
          '🙍','🙎','🙅','🙆','💁','🙋','🧏','🙇','🤦','🤷',

          // Animals & Nature
          '🐵','🐒','🦍','🐶','🐕','🐩','🐺','🦊','🐱','🐈',
          '🦁','🐯','🐅','🐆','🐴','🐎','🦄','🦓','🐮','🐂',
          '🐃','🐄','🐷','🐖','🐗','🐽','🐏','🐑','🐐','🐪',
          '🐫','🦙','🦒','🐘','🦏','🦛','🐭','🐁','🐀','🐹',
          '🐰','🐇','🐿️','🦔','🦇','🐻','🐨','🐼','🦥','🦦',

          // Food & Drink
          '🍏','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐',
          '🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑',
          '🥦','🥬','🥒','🌶️','🫑','🌽','🥕','🫒','🧄','🧅',
          '🥔','🍠','🥐','🥯','🍞','🥖','🥨','🧀','🥚','🍳',

          // Activities
          '⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱',
          '🪀','🏓','🏸','🏒','🏑','🥍','🏏','🎿','⛷️','🏂',

          // Travel & Places
          '🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐',
          '🛻','🚚','🚛','🚜','🏍️','🛵','🚲','🛴','🛹','🛼',

          // Objects
          '💎','🔪','🏺','📿','💈','🚪','🪑','🚽','🚿','🛁',
          '🛎️','🧸','🪆','🛍️','🛒','🎈','🎏','🎀','🎁','🎫',

          // Symbols
          '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔',
          '❣️','💕','💞','💓','💗','💖','💘','💝','💟','☮️',
          '✝️','☪️','🕉️','☸️','✡️','🔯','🕎','☯️','☦️','🛐'
        ];
}

getCachedEmojis() {
  return this.emojiCache || this.fallbackEmojis;
}
}

// Init emoji manager
const emojiManager = new EmojiManager();

class ChatBubbleManager {
constructor() {
  this.activeBubbles = new Map();
  this.updateLoopRunning = false;
}

showChatBubble(playerName, message, playerObject) {
  // Remove existing bubble first
  this.removeChatBubble(playerName);

  // Create bubble elem..
  const bubbleElement = document.createElement("div");
  bubbleElement.className = "chat-bubble";
  bubbleElement.textContent = this.truncateMessage(message);
  document.body.appendChild(bubbleElement);

  // Store reference (key--->name)
  this.activeBubbles.set(playerName, {
    element: bubbleElement,
    playerObject: playerObject,
    playerName: playerName
  });

  setTimeout(() => {
    bubbleElement.classList.add("show");
  }, 100);

  // Autoremove after 10 seconds (will Adjust later after QA/Feedback-ext.)
  setTimeout(() => {
    this.removeChatBubble(playerName);
  }, 10000);

  if (!this.updateLoopRunning) {
    this.startUpdateLoop();
  }
}

removeChatBubble(playerName) {
  const bubbleData = this.activeBubbles.get(playerName);
  if (bubbleData) {
    bubbleData.element.classList.remove('show');
    setTimeout(() => {
      if (bubbleData.element.parentNode) {
        bubbleData.element.remove();
      }
    }, 300);
    this.activeBubbles.delete(playerName);
  }

  if (this.activeBubbles.size === 0) {
    this.updateLoopRunning = false;
  }
}

updateBubblePositions() {
  if (this.activeBubbles.size === 0 || !camera) return;

  for (const [playerName, bubbleData] of this.activeBubbles) {
    try {
      const playerObject = bubbleData.playerObject;
      if (!playerObject) {
        continue;
      }

      // Pos above player's head
      const worldPosition = new THREE.Vector3();
      playerObject.getWorldPosition(worldPosition);
      worldPosition.y += 2.5;

      // Check if player is in front of camera (not behind)
      const cameraDirection = new THREE.Vector3();
      camera.getWorldDirection(cameraDirection);
      const playerDirection = worldPosition.clone().sub(camera.position).normalize();
      const isPlayerInFront = cameraDirection.dot(playerDirection);

      // Player is behind camera - hide bubble
      if (isPlayerInFront < 0) {
        bubbleData.element.style.display = 'none';
        continue;
      }

      // Adjust size (distance based)
      const screenPosition = worldPosition.clone().project(camera);
      const distance = camera.position.distanceTo(worldPosition);
      const scale = Math.max(0.3, Math.min(1.0, 1 - (distance - 2) / 48));
      const x = (screenPosition.x * 0.5 + 0.5) * window.innerWidth;
      const y = (1 - (screenPosition.y * 0.5 + 0.5)) * window.innerHeight;

      // Show bubble and position it
      bubbleData.element.style.display = 'block';
      bubbleData.element.style.left = `${x}px`;
      bubbleData.element.style.top = `${y}px`;
      bubbleData.element.style.transform = `translate(-50%, -100%) translateY(-10px) scale(${scale})`;
      bubbleData.element.style.transformOrigin = 'center bottom';

    } catch (error) {
      console.error(">>> CHAT BUBBLE: Position update error for", playerName, ":", error);
    }
  }
}

startUpdateLoop() {
  this.updateLoopRunning = true;

  const update = () => {
    if (this.updateLoopRunning) {
      this.updateBubblePositions();
      requestAnimationFrame(update);
    }
  };

  update();
}

truncateMessage(message) {
  return message.length > 100 ? message.substring(0, 97) + '...' : message;
}

cleanup() {
  for (const [playerName, bubbleData] of this.activeBubbles) {
    if (bubbleData.element.parentNode) {
      bubbleData.element.remove();
    }
  }
  this.activeBubbles.clear();
  this.updateLoopRunning = false;
}
}

let chatBubbleManager = new ChatBubbleManager();

// Apply placement to UI elements
function applyPlacement(placement) {
if (!chatUi.main || !chatUi.toggleButton || !chatUi.emojiPicker) return;

const config = getChatPlacementConfig(placement);
if (!config) return;

currentPlacement = placement;

// Apply container positioning
const container = chatUi.main;
container.style.position = 'absolute';
container.style.top = config.container.top !== undefined ? `${config.container.top}px` : 'auto';
container.style.bottom = config.container.bottom !== undefined ? `${config.container.bottom}px` : 'auto';
container.style.left = config.container.left !== undefined ? `${config.container.left}px` : 'auto';
container.style.right = config.container.right !== undefined ? `${config.container.right}px` : 'auto';

// Apply toggle button positioning
const toggleButton = chatUi.toggleButton;
toggleButton.style.position = 'absolute';

// Reset all positions first
toggleButton.style.top = 'auto';
toggleButton.style.bottom = 'auto';
toggleButton.style.left = 'auto';
toggleButton.style.right = 'auto';

// Set new positions based on config
if (config.toggle.top !== undefined) {
  toggleButton.style.top = `${config.toggle.top}px`;
}
if (config.toggle.bottom !== undefined) {
  toggleButton.style.bottom = `${config.toggle.bottom}px`;
}
if (config.toggle.left !== undefined) {
  toggleButton.style.left = `${config.toggle.left}px`;
}
if (config.toggle.right !== undefined) {
  toggleButton.style.right = `${config.toggle.right}px`;
}

// Apply emoji picker positioning
const emojiPicker = chatUi.emojiPicker;
emojiPicker.style.position = 'absolute';

// Reset all positions first
emojiPicker.style.top = 'auto';
emojiPicker.style.bottom = 'auto';
emojiPicker.style.left = 'auto';
emojiPicker.style.right = 'auto';

// Set new positions based on config
if (config.emojiPicker.top !== undefined) {
  emojiPicker.style.top = `${config.emojiPicker.top}px`;
}
if (config.emojiPicker.bottom !== undefined) {
  emojiPicker.style.bottom = `${config.emojiPicker.bottom}px`;
}
if (config.emojiPicker.left !== undefined) {
  emojiPicker.style.left = `${config.emojiPicker.left}px`;
}
if (config.emojiPicker.right !== undefined) {
  emojiPicker.style.right = `${config.emojiPicker.right}px`;
}

// Update notification badge position based on placement
const notificationBadge = chatUi.notificationBadge;
if (notificationBadge) {
  // Reset positions
  notificationBadge.style.top = 'auto';
  notificationBadge.style.bottom = 'auto';
  notificationBadge.style.left = 'auto';
  notificationBadge.style.right = 'auto';
  
  // Position based on vertical alignment (resolved layout: treat custom as non-bottom unless key says bottom)
  const layoutKey = placement === 'custom' && (positionX !== 0 || positionY !== 0) ? 'topleft' : placement;
  if (layoutKey.includes('bottom')) {
    // For bottom placements, put badge at top
    notificationBadge.style.top = '-2px';
    notificationBadge.style.right = '-2px';
    notificationBadge.style.bottom = 'auto';
  } else {
    // For top placements, keep at default position
    notificationBadge.style.top = '-2px';
    notificationBadge.style.right = '-2px';
  }
}
}

// Init emoji picker with API data
async function initializeEmojiPicker() {
const emojiPickerContent = chatUi.emojiPicker.querySelector('.emoji-picker-content');

if (!emojiPickerContent) {
  console.warn('Emoji picker content not found');
  return;
}

emojiPickerContent.innerHTML = `<div style="color: ${design.timestampColor}; text-align: center; padding: 20px;">Loading emojis...</div>`;

try {
  const emojis = await emojiManager.loadEmojis();
  emojiPickerContent.innerHTML = '';

  emojis.forEach(emoji => {
    const span = document.createElement('span');
    span.textContent = emoji;
    span.title = emoji;
    emojiPickerContent.appendChild(span);
  });

} catch (error) {
  console.error('>>> Failed to initialize emoji picker:', error);
}
}

// Called only once when the behavior is instantiated
this.init = function(_game) {
  player = _game.player;
  multiplayerState = _game.multiplayerState;
  game = _game;
  scene = _game.scene;
  camera = _game.camera;
  inputManager = _game.inputManager;
  
  startExpanded = this.attributes.startExpanded;
  isDarkMode = this.attributes.isDarkMode;
  chatTitle = this.attributes.chatTitle || "Chat";
  welcomeMessage = this.attributes.welcomeMessage || "Hey! We have some upcoming updates for you this week!";
  if (isDarkMode) {
      design = DESIGN_CONFIG.dark;
  } else {
      design = DESIGN_CONFIG.light;
  }
  
  // Position enum: default | top-left | top-right | bottom-left | bottom-right | custom (+ positionX, positionY; both 0 => default layout)
  currentPlacement = normalizePlacement(this.attributes.chatPlacement);
  positionX = this.attributes && this.attributes.positionX != null ? Number(this.attributes.positionX) : 0;
  positionY = this.attributes && this.attributes.positionY != null ? Number(this.attributes.positionY) : 0;
  if (Number.isNaN(positionX)) positionX = 0;
  if (Number.isNaN(positionY)) positionY = 0;
  if (PLACEMENT_KEYS.indexOf(currentPlacement) < 0) {
      currentPlacement = 'default';
  }
}

this.onAdded = function() {
  drawChatUI();
  setEventListeners();
};

//#region Events
function setEventListeners() {
  EventBus.instance.subscribe('login.success', onLogin);
  EventBus.instance.subscribe('player.joined', onPlayerJoined);
  EventBus.instance.subscribe('player.left', onPlayerLeft);
  EventBus.instance.subscribe('toggle-hud', onToggleHudEvent);

  if (multiplayerState) {
      chatListenerToken = multiplayerState.addOnChatMessageReceivedListener(onChatMessageReceived);
  }
}

function removeEventListeners() {
  EventBus.instance.unsubscribe('login.success', onLogin);
  EventBus.instance.unsubscribe('player.joined', onPlayerJoined);
  EventBus.instance.unsubscribe('player.left', onPlayerLeft);
  EventBus.instance.unsubscribe('toggle-hud', onToggleHudEvent);

  if (multiplayerState && chatListenerToken) {
      multiplayerState.removeOnChatMessageReceivedListener(chatListenerToken);
      chatListenerToken = null;
  }
}

function onLogin(event, data) {
  playerLoggedIn = true;
}

function onToggleHudEvent(event, data) {
  const { enable } = data;

  if (globalThis.isMobile && chatUi.main) {
      if (isChatOpen) {
          chatUi.main.style.display = "flex";
          return;
      }
      chatUi.main.style.display = enable ? "flex" : "none";
  }
}

function onChatMessageReceived(messageId, senderId, message, filtered, timestamp) {
  // Find the player object for the sender
  const playerObject = findPlayerObjectById(senderId);
  const playerName = getPlayerNameById(senderId) || 'Guest';

  // Check if this is the local player's message
  const isOwnMessage = multiplayerState.player && multiplayerState.player.sessionId === senderId;

  if (filtered) {
      // Message is filtered - remove from pending and don't show bubble
      pendingMessages.delete(messageId);
      if (playerObject) {
          chatBubbleManager.removeChatBubble(playerName);
      }
  } else {
      // Raw message - add to pending and wait for confirmation
      pendingMessages.set(messageId, {
          messageId,
          senderId,
          message,
          timestamp,
          playerName,
          playerObject,
          isOwnMessage
      });

      // Set timeout to confirm message is clean
      setTimeout(() => {
          if (pendingMessages.has(messageId)) {
              const pendingMsg = pendingMessages.get(messageId);
              if (pendingMsg.playerObject) {
                  chatBubbleManager.showChatBubble(pendingMsg.playerName, pendingMsg.message, pendingMsg.playerObject);
              }
              pendingMessages.delete(messageId);
          }
      }, MESSAGE_CONFIRMATION_DELAY);
  }

  // Add message to chat UI
  addChatMessage({
      messageId: messageId,
      playerName: playerName,
      message: message,
      filtered: filtered,
      timestamp: timestamp,
      senderId: senderId,
      isOwnMessage: isOwnMessage
  });
}

function findPlayerObjectById(senderId) {
  if (!multiplayerState?.players || !scene) {
      return null;
  }

  // Check if this is the local player first
  if (multiplayerState.player && multiplayerState.player.sessionId === senderId) {
      return findLocalPlayerObject();
  }

  let targetPlayer = null;
  multiplayerState.players.forEach((player, uuid) => {
      if (player.sessionId === senderId) {
          const playerObj = scene.getObjectByProperty('uuid', uuid);
          if (playerObj) {
              targetPlayer = playerObj;
          }
      }
  });

  if (!targetPlayer) {
      //console.log(">>> CHAT BUBBLE: Could not find player object for senderId:", senderId);
  }

  return targetPlayer;
}

function getPlayerNameById(senderId) {
  if (!multiplayerState?.players) {
      return null;
  }

  // Check if this is the local player first
  if (multiplayerState.player && multiplayerState.player.sessionId === senderId) {
      return globalThis.userModel?.name || 'You';
  }

  let playerName = null;
  multiplayerState.players.forEach((player, uuid) => {
      if (player.sessionId === senderId) {
          playerName = player.data?.get('PlayerName') || 'Guest';
      }
  });

  return playerName;
}

function findPlayerObject(multiplayerPlayer) {
  if (!multiplayerState?.players) {
      return null;
  }

  let targetPlayer = null;
  multiplayerState.players.forEach((player, uuid) => {
      if (player === multiplayerPlayer) {
          const playerObj = scene.getObjectByProperty('uuid', uuid);
          if (playerObj) {
              targetPlayer = playerObj;
          }
      }
  });

  if (!targetPlayer) {
      console.log(">>> CHAT BUBBLE: Could not find player object");
  }

  return targetPlayer;
}

function findLocalPlayerObject() {
  if (!multiplayerState || !scene) {
      return null;
  }
  if (player) {
      return player;
  }
  return null;
}

//#region UI
function drawChatUI() {
if (!multiplayerState && !playerLoggedIn) return;

// Generate chat HTML with current design
chatHtml = generateChatHtml();

const element = document.createElement("div");
element.id = "ui-instance-chat-container";
element.innerHTML = chatHtml;

chatUi.main = element.querySelector("#ui-instance-chat");
chatUi.messagesContainer = element.querySelector("#chat-messages");
chatUi.input = element.querySelector("#chat-input");
chatUi.sendButton = element.querySelector("#chat-send-button");
chatUi.title = element.querySelector("#chat-title");
chatUi.toggleButton = element.querySelector("#chat-toggle-button");
chatUi.notificationBadge = element.querySelector("#chat-notification-badge");
chatUi.closeButton = element.querySelector("#chat-close-button");
chatUi.emojiButton = element.querySelector('#chat-emoji-button');
chatUi.emojiPicker = element.querySelector('#emoji-picker');

// Apply placement configuration (skip for mobile/portrait mode---fornow)
if (!globalThis.isMobile && window.innerWidth > window.innerHeight) {
    applyPlacement(currentPlacement);
}

  // MOBILE POSITIONING
  if (globalThis.isMobile) {
      const newWidth = Math.round(96 * 1.3);
      const newHeight = Math.round(96 * 1.15);
      
      let safeAreaLeft = 0;
      let safeAreaRight = 0;
      
      try {
          // Try to get safe area from CSS
          const leftValue = getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-left');
          const rightValue = getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-right');
          
          safeAreaLeft = leftValue ? parseInt(leftValue) || 0 : 0;
          safeAreaRight = rightValue ? parseInt(rightValue) || 0 : 0;
      } catch (error) {
          // Fallback to 0 if not detected
          console.warn('Safe area detection failed, using fallback values:', error);
          safeAreaLeft = 0;
          safeAreaRight = 0;
      }
      
      const originalContainerLeft = 338;
      const originalToggleLeft = 373;
      
      // Adjust container position to move left by safe area amount (except toggle button)
      const containerLeft = originalContainerLeft + safeAreaLeft;
      const toggleLeft = originalToggleLeft;
      
      chatUi.main.style.cssText = `
          position: absolute !important;
          left: ${containerLeft}px !important;
          top: 48px !important;
          width: ${newWidth}px !important;
          height: ${newHeight}px !important;
          pointer-events: auto !important;
      `;

      chatUi.toggleButton.style.cssText = `
          width: 96px !important;
          height: 96px !important;
          position: fixed !important;
          top: 48px !important;
          left: ${toggleLeft}px;
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          z-index: 10000 !important;
      `;

      chatUi.toggleButton.innerHTML = `
          <svg width="97" height="96" viewBox="0 0 97 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0.169922" width="96" height="96" rx="8" fill="#1F1714" fill-opacity="0.8"/>
            <path d="M59.8149 26.0215C61.9683 26.0215 63.7344 26.0185 65.126 26.2056C66.5608 26.3985 67.8203 26.8179 68.8276 27.8252C69.8349 28.8325 70.2544 30.0921 70.4473 31.5269C70.6343 32.9185 70.6314 34.6846 70.6314 36.8379V50.812C70.6314 52.9654 70.6344 54.7319 70.4473 56.1235C70.2543 57.5582 69.8349 58.8175 68.8276 59.8247C67.8203 60.832 66.5608 61.2519 65.126 61.4448C63.7344 61.6319 61.9683 61.6284 59.8149 61.6284H52.8276C52.3879 61.6285 51.9593 61.7681 51.6035 62.0269L41.3369 69.4932C39.679 70.6989 37.3536 69.5146 37.3535 67.4648V61.6284H36.5244C34.3711 61.6284 32.605 61.6319 31.2134 61.4448C29.7786 61.2519 28.519 60.832 27.5117 59.8247C26.5045 58.8175 26.085 57.5582 25.8921 56.1235C25.705 54.7319 25.708 52.9654 25.708 50.812V36.8379C25.708 34.6846 25.705 32.9185 25.8921 31.5269C26.085 30.0921 26.5044 28.8325 27.5117 27.8252C28.519 26.8179 29.7786 26.3985 31.2134 26.2056C32.605 26.0185 34.3711 26.0215 36.5244 26.0215H59.8149ZM36.5244 29.0215C34.2862 29.0215 32.7581 29.0247 31.6128 29.1787C30.5107 29.3269 29.9898 29.5893 29.6328 29.9463C29.2758 30.3033 29.0134 30.8242 28.8652 31.9263C28.7113 33.0716 28.708 34.5997 28.708 36.8379V50.812C28.708 53.0502 28.7113 54.5784 28.8652 55.7236C29.0134 56.8256 29.2758 57.3466 29.6328 57.7036C29.9898 58.0606 30.5108 58.323 31.6128 58.4712C32.7581 58.6252 34.2862 58.6284 36.5244 58.6284H37.689C39.1605 58.6285 40.3535 59.8217 40.3535 61.293V66.499L49.8394 59.6001C50.7076 58.9688 51.7537 58.6285 52.8276 58.6284H59.8149C62.0532 58.6284 63.5813 58.6252 64.7266 58.4712C65.8285 58.323 66.3495 58.0606 66.7065 57.7036C67.0635 57.3466 67.3259 56.8256 67.4741 55.7236C67.6281 54.5784 67.6314 53.0502 67.6314 50.812V36.8379C67.6314 34.5997 67.6281 33.0716 67.4741 31.9263C67.326 30.8243 67.0635 30.3033 66.7065 29.9463C66.3495 29.5893 65.8285 29.3269 64.7266 29.1787C63.5813 29.0247 62.0532 29.0215 59.8149 29.0215H36.5244Z" fill="#F7F0E7"/>
          </svg>
          <div id="chat-notification-badge" class="chat-notification-badge"></div>
      `;

      chatUi.notificationBadge = chatUi.toggleButton.querySelector("#chat-notification-badge");
      chatUi.notificationBadge.style.cssText = `
          position: absolute !important;
          top: 8px !important;
          right: 8px !important;
          width: 32px !important;
          height: 32px !important;
          font-size: 18px !important;
      `;

      const toggleSvg = chatUi.toggleButton.querySelector('svg');
      if (toggleSvg) {
          toggleSvg.style.cssText = `
              width: 96px !important;
              height: 96px !important;
          `;
          toggleSvg.setAttribute('width', '96');
          toggleSvg.setAttribute('height', '96');

          // Update the rect for proper background
          const rect = toggleSvg.querySelector('rect');
          if (rect) {
              rect.setAttribute('width', '96');
              rect.setAttribute('height', '96');
          }
      }

      const newPanelWidth = Math.round(356.5 * 1.3);
      const newPanelHeight = Math.round(350 * 1.2);
      const originalPanelRightOffset = -48;
      // Adjust panel position to move left by safe area amount
      const panelRightOffset = originalPanelRightOffset - safeAreaLeft;
      
      const panel = element.querySelector(".chat-panel");
      panel.style.cssText = `
          position: absolute !important;
          top: 104px !important;
          right: ${panelRightOffset}px !important;
          width: ${newPanelWidth}px !important;
          height: ${newPanelHeight}px !important;
      `;

      chatUi.emojiPicker.style.width = `${newPanelWidth}px`;

      const panelSvg = panel.querySelector('svg');
      if (panelSvg) {
          panelSvg.setAttribute('width', newPanelWidth);
          panelSvg.setAttribute('height', newPanelHeight);
          panelSvg.setAttribute('viewBox', `0 0 ${newPanelWidth} ${newPanelHeight}`);

          const path = panelSvg.querySelector('path');
          if (path) {
              const newPathWidth = newPanelWidth - 8;
              const newPathHeight = newPanelHeight - 8;
              path.setAttribute('d', `M0 8.00001C0 3.58173 3.58172 0 8 0H${newPathWidth}C${newPathWidth + 4.418} 0 ${newPanelWidth} 3.58172 ${newPanelWidth} 8V${newPathHeight}C${newPanelWidth} ${newPathHeight + 4.418} ${newPathWidth + 4.418} ${newPanelHeight} ${newPathWidth} ${newPanelHeight}H7.99999C3.58171 ${newPanelHeight} 0 ${newPathHeight + 4.418} 0 ${newPathHeight}V8.00001Z`);
          }

          const filter = panelSvg.querySelector('filter');
          if (filter) {
              filter.setAttribute('width', newPanelWidth + 4);
              filter.setAttribute('height', newPanelHeight + 6);
          }
      }
  }

  element.addEventListener("pointerenter", () => {
    globalThis.hoverUi = chatUi.main.id;
  });
  element.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
  });

  // Determine position for registerHudElement based on placement
  let position;
  if (globalThis.isMobile) {
      position = { top: 48, left: 260, anchor: "left top" };
  } else {
      const config = getChatPlacementConfig(currentPlacement);
      position = {
          top: config.container.top,
          bottom: config.container.bottom,
          left: config.container.left,
          right: config.container.right,
          anchor: config.anchor || 'right top'
      };
  }

  globalThis.registerHudElement(element.id, element, position);

  const style = document.createElement("style");
  style.id = "instance-chat-style";
  style.textContent = generateChatStyle();
  document.head.appendChild(style);

  const panel = element.querySelector(".chat-panel");
  
  if (startExpanded) {
      panel.style.display = "block";
      isChatOpen = true;
      
      // Hide toggle button on desktop
      if (!globalThis.isMobile) {
          chatUi.toggleButton.style.display = "none";
      } else {
          // On mobile, keep toggle button visible but change icon SVG
          // chatUi.toggleButton.innerHTML = `
          //     <svg width="96" height="96" viewBox="0 0 97 96" fill="none" xmlns="http://www.w3.org/2000/svg">
          //         <rect x="0.169922" width="96" height="96" rx="8" fill="#1F1714" fill-opacity="0.8"/>
          //         <path fill-rule="evenodd" clip-rule="evenodd" d="M37.5509 27.5234C37.5968 27.5234 37.6428 27.5234 37.6889 27.5234H58.7891C60.6474 27.5233 62.2485 27.5233 63.5308 27.6952C64.9048 27.8795 66.2221 28.2951 67.2903 29.3608C68.3588 30.4265 68.7753 31.7405 68.9602 33.1112C69.1325 34.3902 69.1325 35.9874 69.1323 37.8411V50.6626C69.1325 52.5163 69.1325 54.1134 68.9602 55.3925C68.7753 56.7632 68.3588 58.0772 67.2903 59.1428C66.2221 60.2086 64.9048 60.6241 63.5308 60.8085C62.2485 60.9804 60.6474 60.9804 58.7891 60.9802H52.3625C52.1244 60.9802 51.8923 61.0555 51.6997 61.1952L42.4592 67.8989C40.4739 69.3392 37.6889 67.9246 37.6889 65.4758V60.9802C36.0665 60.9802 34.4213 61.0247 32.8093 60.8085C31.4352 60.6241 30.1181 60.2086 29.0497 59.1428C27.9813 58.0772 27.5647 56.7632 27.38 55.3925C27.2076 54.1134 27.2077 52.5163 27.2078 50.6626V37.9787C27.2078 37.9327 27.2078 37.8868 27.2078 37.841C27.2077 35.9874 27.2076 34.3902 27.38 33.1112C27.5647 31.7405 27.9813 30.4265 29.0497 29.3608C30.1181 28.2951 31.4352 27.8795 32.8093 27.6952C34.0915 27.5233 35.6926 27.5233 37.5509 27.5234Z" fill="#F7F0E7"/>
          //     </svg>
          //     <div id="chat-notification-badge" class="chat-notification-badge"></div>
          // `;
          // chatUi.notificationBadge = chatUi.toggleButton.querySelector("#chat-notification-badge");
      }
  } else {
    panel.style.display = "none";
    isChatOpen = false;
    // When chat is closed, position toggle button based on chatClosedToggle config
    const closedLayout = getChatPlacementConfig(currentPlacement);
    if (!globalThis.isMobile && closedLayout.chatClosedToggle) {
        const closedToggleConfig = closedLayout.chatClosedToggle;
        chatUi.toggleButton.style.position = 'absolute';
        chatUi.toggleButton.style.top = closedToggleConfig.top !== undefined ? `${closedToggleConfig.top}px` : 'auto';
        chatUi.toggleButton.style.bottom = closedToggleConfig.bottom !== undefined ? `${closedToggleConfig.bottom}px` : 'auto';
        chatUi.toggleButton.style.left = closedToggleConfig.left !== undefined ? `${closedToggleConfig.left}px` : 'auto';
        chatUi.toggleButton.style.right = closedToggleConfig.right !== undefined ? `${closedToggleConfig.right}px` : 'auto';
    }
}

chatUi.toggleButton.addEventListener("click", () => {
    if (panel.style.display === "none" || panel.style.display === "") {
        // OPEN CHAT PANEL
        panel.style.display = "block";
        isChatOpen = true;
        
        // Stop any shake animation when chat is opened
        if (chatUi.toggleButton) {
            chatUi.toggleButton.classList.remove('shake');
        }
        if (globalThis.isMobile) {
            EventBus.instance.send("daily-rewards.trigger-visible", { visible: false });
        }


          // On mobile, keep toggle button visible but change icon SVG
          if (globalThis.isMobile) {
              chatUi.toggleButton.innerHTML = `
                  <svg width="96" height="96" viewBox="0 0 97 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="0.169922" width="96" height="96" rx="8" fill="#1F1714" fill-opacity="0.8"/>
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M37.5509 27.5234C37.5968 27.5234 37.6428 27.5234 37.6889 27.5234H58.7891C60.6474 27.5233 62.2485 27.5233 63.5308 27.6952C64.9048 27.8795 66.2221 28.2951 67.2903 29.3608C68.3588 30.4265 68.7753 31.7405 68.9602 33.1112C69.1325 34.3902 69.1325 35.9874 69.1323 37.8411V50.6626C69.1325 52.5163 69.1325 54.1134 68.9602 55.3925C68.7753 56.7632 68.3588 58.0772 67.2903 59.1428C66.2221 60.2086 64.9048 60.6241 63.5308 60.8085C62.2485 60.9804 60.6474 60.9804 58.7891 60.9802H52.3625C52.1244 60.9802 51.8923 61.0555 51.6997 61.1952L42.4592 67.8989C40.4739 69.3392 37.6889 67.9246 37.6889 65.4758V60.9802C36.0665 60.9802 34.4213 61.0247 32.8093 60.8085C31.4352 60.6241 30.1181 60.2086 29.0497 59.1428C27.9813 58.0772 27.5647 56.7632 27.38 55.3925C27.2076 54.1134 27.2077 52.5163 27.2078 50.6626V37.9787C27.2078 37.9327 27.2078 37.8868 27.2078 37.841C27.2077 35.9874 27.2076 34.3902 27.38 33.1112C27.5647 31.7405 27.9813 30.4265 29.0497 29.3608C30.1181 28.2951 31.4352 27.8795 32.8093 27.6952C34.0915 27.5233 35.6926 27.5233 37.5509 27.5234Z" fill="#F7F0E7"/>
                  </svg>
                  <div id="chat-notification-badge" class="chat-notification-badge"></div>
              `;
              chatUi.notificationBadge = chatUi.toggleButton.querySelector("#chat-notification-badge");
          } else {
              // On desktop, hide toggle button
              chatUi.toggleButton.style.display = "none";
          }

          clearNotificationCounter();
          setTimeout(() => chatUi.input.focus(), 100);

          if (globalThis.isMobile) {
              // Use the same calculated dimensions as in the initial setup
              const originalPanelWidth = 356.5;
              const originalPanelHeight = 350;
              const newPanelWidth = Math.round(originalPanelWidth * 1.3); // 463px
              const newPanelHeight = Math.round(originalPanelHeight * 1.2); // 420px

              const newWidth = Math.round(96 * 1.3);
              
              // Detect safe area
              let safeAreaLeft = 0;
              
              try {
                  const leftValue = getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-left');
                  safeAreaLeft = leftValue ? parseInt(leftValue) || 0 : 0;
              } catch (error) {
                  safeAreaLeft = 0;
              }
              
              // Original positions
              const originalContainerLeft = 338;
              const originalToggleLeft = 263;
              const originalPanelRightOffset = -48;
              
              // Adjust positions to move left by safe area amount (except toggle button)
              const containerLeft = originalContainerLeft + safeAreaLeft;
              const toggleLeft = originalToggleLeft;
              const panelRightOffset = originalPanelRightOffset - safeAreaLeft + 10;
              
              panel.style.top = "104px";
              panel.style.right = `${panelRightOffset}px`;
              panel.style.width = `${newPanelWidth}px`;
              panel.style.height = `${newPanelHeight}px`;

              chatUi.emojiPicker.style.width = `${newPanelWidth}px`;

              const panelSvg = panel.querySelector('svg');
              if (panelSvg) {
                  panelSvg.setAttribute('width', newPanelWidth);
                  panelSvg.setAttribute('height', newPanelHeight);
                  panelSvg.setAttribute('viewBox', `0 0 ${newPanelWidth} ${newPanelHeight}`);

                  const path = panelSvg.querySelector('path');
                  if (path) {
                      const newPathWidth = newPanelWidth - 8;
                      const newPathHeight = newPanelHeight - 8;
                      path.setAttribute('d', `M0 8.00001C0 3.58173 3.58172 0 8 0H${newPathWidth}C${newPathWidth + 4.418} 0 ${newPanelWidth} 3.58172 ${newPanelWidth} 8V${newPathHeight}C${newPanelWidth} ${newPathHeight + 4.418} ${newPathWidth + 4.418} ${newPanelHeight} ${newPathWidth} ${newPanelHeight}H7.99999C3.58171 ${newPanelHeight} 0 ${newPathHeight + 4.418} 0 ${newPathHeight}V8.00001Z`);
                  }

                  const filter = panelSvg.querySelector('filter');
                  if (filter) {
                      filter.setAttribute('width', newPanelWidth + 4);
                      filter.setAttribute('height', newPanelHeight + 6);
                  }
              }
          }
      } else {
          panel.style.display = "none";
          isChatOpen = false;
          if (globalThis.isMobile) {
              EventBus.instance.send("daily-rewards.trigger-visible", { visible: true });
              chatUi.toggleButton.innerHTML = `
                <svg width="97" height="96" viewBox="0 0 97 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="0.169922" width="96" height="96" rx="8" fill="#1F1714" fill-opacity="0.8"/>
                  <path d="M59.8149 26.0215C61.9683 26.0215 63.7344 26.0185 65.126 26.2056C66.5608 26.3985 67.8203 26.8179 68.8276 27.8252C69.8349 28.8325 70.2544 30.0921 70.4473 31.5269C70.6343 32.9185 70.6314 34.6846 70.6314 36.8379V50.812C70.6314 52.9654 70.6344 54.7319 70.4473 56.1235C70.2543 57.5582 69.8349 58.8175 68.8276 59.8247C67.8203 60.832 66.5608 61.2519 65.126 61.4448C63.7344 61.6319 61.9683 61.6284 59.8149 61.6284H52.8276C52.3879 61.6285 51.9593 61.7681 51.6035 62.0269L41.3369 69.4932C39.679 70.6989 37.3536 69.5146 37.3535 67.4648V61.6284H36.5244C34.3711 61.6284 32.605 61.6319 31.2134 61.4448C29.7786 61.2519 28.519 60.832 27.5117 59.8247C26.5045 58.8175 26.085 57.5582 25.8921 56.1235C25.705 54.7319 25.708 52.9654 25.708 50.812V36.8379C25.708 34.6846 25.705 32.9185 25.8921 31.5269C26.085 30.0921 26.5044 28.8325 27.5117 27.8252C28.519 26.8179 29.7786 26.3985 31.2134 26.2056C32.605 26.0185 34.3711 26.0215 36.5244 26.0215H59.8149ZM36.5244 29.0215C34.2862 29.0215 32.7581 29.0247 31.6128 29.1787C30.5107 29.3269 29.9898 29.5893 29.6328 29.9463C29.2758 30.3033 29.0134 30.8242 28.8652 31.9263C28.7113 33.0716 28.708 34.5997 28.708 36.8379V50.812C28.708 53.0502 28.7113 54.5784 28.8652 55.7236C29.0134 56.8256 29.2758 57.3466 29.6328 57.7036C29.9898 58.0606 30.5108 58.323 31.6128 58.4712C32.7581 58.6252 34.2862 58.6284 36.5244 58.6284H37.689C39.1605 58.6285 40.3535 59.8217 40.3535 61.293V66.499L49.8394 59.6001C50.7076 58.9688 51.7537 58.6285 52.8276 58.6284H59.8149C62.0532 58.6284 63.5813 58.6252 64.7266 58.4712C65.8285 58.323 66.3495 58.0606 66.7065 57.7036C67.0635 57.3466 67.3259 56.8256 67.4741 55.7236C67.6281 54.5784 67.6314 53.0502 67.6314 50.812V36.8379C67.6314 34.5997 67.6281 33.0716 67.4741 31.9263C67.326 30.8243 67.0635 30.3033 66.7065 29.9463C66.3495 29.5893 65.8285 29.3269 64.7266 29.1787C63.5813 29.0247 62.0532 29.0215 59.8149 29.0215H36.5244Z" fill="#F7F0E7"/>
                </svg>
                <div id="chat-notification-badge" class="chat-notification-badge"></div>
              `;
              chatUi.notificationBadge = chatUi.toggleButton.querySelector("#chat-notification-badge");
              updateNotificationBadge();
          } else {
              chatUi.toggleButton.style.display = "flex";
          }
      }
  });

  // Close button functionality
  chatUi.closeButton.addEventListener("click", () => {
      const panel = document.querySelector(".chat-panel");
      panel.style.display = "none";
      isChatOpen = false;

      if (globalThis.isMobile) {
          EventBus.instance.send("daily-rewards.trigger-visible", { visible: true });
          // Reset to original toggle button on mobile
          chatUi.toggleButton.innerHTML = `
              <svg width="97" height="96" viewBox="0 0 97 96" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="0.169922" width="96" height="96" rx="8" fill="#1F1714" fill-opacity="0.8"/>
                  <path d="M59.8149 26.0215C61.9683 26.0215 63.7344 26.0185 65.126 26.2056C66.5608 26.3985 67.8203 26.8179 68.8276 27.8252C69.8349 28.8325 70.2544 30.0921 70.4473 31.5269C70.6343 32.9185 70.6314 34.6846 70.6314 36.8379V50.812C70.6314 52.9654 70.6344 54.7319 70.4473 56.1235C70.2543 57.5582 69.8349 58.8175 68.8276 59.8247C67.8203 60.832 66.5608 61.2519 65.126 61.4448C63.7344 61.6319 61.9683 61.6284 59.8149 61.6284H52.8276C52.3879 61.6285 51.9593 61.7681 51.6035 62.0269L41.3369 69.4932C39.679 70.6989 37.3536 69.5146 37.3535 67.4648V61.6284H36.5244C34.3711 61.6284 32.605 61.6319 31.2134 61.4448C29.7786 61.2519 28.519 60.832 27.5117 59.8247C26.5045 58.8175 26.085 57.5582 25.8921 56.1235C25.705 54.7319 25.708 52.9654 25.708 50.812V36.8379C25.708 34.6846 25.705 32.9185 25.8921 31.5269C26.085 30.0921 26.5044 28.8325 27.5117 27.8252C28.519 26.8179 29.7786 26.3985 31.2134 26.2056C32.605 26.0185 34.3711 26.0215 36.5244 26.0215H59.8149ZM36.5244 29.0215C34.2862 29.0215 32.7581 29.0247 31.6128 29.1787C30.5107 29.3269 29.9898 29.5893 29.6328 29.9463C29.2758 30.3033 29.0134 30.8242 28.8652 31.9263C28.7113 33.0716 28.708 34.5997 28.708 36.8379V50.812C28.708 53.0502 28.7113 54.5784 28.8652 55.7236C29.0134 56.8256 29.2758 57.3466 29.6328 57.7036C29.9898 58.0606 30.5108 58.323 31.6128 58.4712C32.7581 58.6252 34.2862 58.6284 36.5244 58.6284H37.689C39.1605 58.6285 40.3535 59.8217 40.3535 61.293V66.499L49.8394 59.6001C50.7076 58.9688 51.7537 58.6285 52.8276 58.6284H59.8149C62.0532 58.6284 63.5813 58.6252 64.7266 58.4712C65.8285 58.323 66.3495 58.0606 66.7065 57.7036C67.0635 57.3466 67.3259 56.8256 67.4741 55.7236C67.6281 54.5784 67.6314 53.0502 67.6314 50.812V36.8379C67.6314 34.5997 67.6281 33.0716 67.4741 31.9263C67.326 30.8243 67.0635 30.3033 66.7065 29.9463C66.3495 29.5893 65.8285 29.3269 64.7266 29.1787C63.5813 29.0247 62.0532 29.0215 59.8149 29.0215H36.5244Z" fill="#F7F0E7"/>
              </svg>
              <div id="chat-notification-badge" class="chat-notification-badge"></div>
          `;
          chatUi.notificationBadge = chatUi.toggleButton.querySelector("#chat-notification-badge");
          if (chatUi.notificationBadge) {
              chatUi.notificationBadge.style.cssText = `
                  position: absolute !important;
                  top: 8px !important;
                  right: 8px !important;
                  width: 32px !important;
                  height: 32px !important;
                  font-size: 18px !important;
              `;
          }
          updateNotificationBadge();
      } else {
          chatUi.toggleButton.style.display = "flex";
      }
  });

  // EMOJI HEREEEEEE
  chatUi.emojiButton.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const picker = chatUi.emojiPicker;
    picker.style.display = picker.style.display === 'flex' ? 'none' : 'flex';
    picker.setAttribute('aria-hidden', picker.style.display === 'none' ? 'true' : 'false');
  });

  // Emoji selection handler
  chatUi.emojiPicker.addEventListener('click', (ev) => {
    ev.stopPropagation();

    if (ev.target === chatUi.emojiPicker) return;

    const emoji = (ev.target.textContent || '').trim();
    if (!emoji) return;

    const cur = chatUi.input.value;
    const cursorPosition = chatUi.input.selectionStart;

    const newValue = cur.substring(0, cursorPosition) + emoji + cur.substring(cursorPosition);
    chatUi.input.value = newValue;

    const newCursorPosition = cursorPosition + emoji.length;
    chatUi.input.setSelectionRange(newCursorPosition, newCursorPosition);

    chatUi.emojiPicker.style.display = 'none';
    chatUi.emojiPicker.setAttribute('aria-hidden', 'true');
    chatUi.input.focus();
  });

  // Hide emoji picker when clicking outside
  document.addEventListener('click', (ev) => {
    if (!chatUi.emojiPicker) return;
    if (ev.target === chatUi.emojiButton) return;
    if (!chatUi.emojiPicker.contains(ev.target)) {
      chatUi.emojiPicker.style.display = 'none';
      chatUi.emojiPicker.setAttribute('aria-hidden', 'true');
    }
  });

  // Send message
  chatUi.sendButton.addEventListener("click", sendMessage);
  chatUi.input.addEventListener("keypress", (e) => {
      if (e.key === 'Enter') sendMessage();
  });

  // Handle inputListener
  const chatInput = document.getElementById('chat-input');
  if (chatInput) {
    chatInput.addEventListener('focus', () => {
      globalThis.canInteract = false;
      globalThis.blockHotbarKeys = true;
    });
    chatInput.addEventListener('blur', () => {
      globalThis.canInteract = true;
      globalThis.blockHotbarKeys = false;
    });
    chatInput.addEventListener('input', () => {
      if (document.activeElement === chatInput) {
        globalThis.canInteract = false;
        globalThis.blockHotbarKeys = true;
      }
    });
  }

  // Initialize emoji picker with API data
  setTimeout(() => {
      initializeEmojiPicker();
  }, 500);

  addSystemMessage(welcomeMessage, true);
}

function sendMessage() {
  const message = chatUi.input.value.trim();
  if (!message || !multiplayerState) return;

  // Check cooldown first..
  const currentTime = Date.now();
  const timeSinceLastMessage = currentTime - lastMessageTime;

  if (timeSinceLastMessage < MESSAGE_COOLDOWN) {
      // const secondsRemaining = Math.ceil((MESSAGE_COOLDOWN - timeSinceLastMessage) / 1000);
      // chatUi.input.classList.add('error');
      // showProfanityError(secondsRemaining);

      // setTimeout(() => {
      //     chatUi.input.classList.remove('error');
      // }, 1000);

      return;
  }

  // Disable the input container
  disableChatInput();
  startCooldownTimer();

  // Update last message time
  lastMessageTime = currentTime;

  // Use engine-mp api now..
  multiplayerState.sendChatMessage(message);

  chatUi.input.value = '';
}

function disableChatInput() {
  const container = document.querySelector('.chat-input-container');
  const input = chatUi.input;

  container.classList.add('disabled');
  input.disabled = true;
  chatUi.emojiButton.disabled = true;
  chatUi.sendButton.disabled = true;
  input.placeholder = "Chat cooldown... 10s remaining";
}

function startCooldownTimer() {
  let secondsRemaining = 10;
  const input = chatUi.input;

  const countdownInterval = setInterval(() => {
      secondsRemaining--;

      if (secondsRemaining > 0) {
          input.placeholder = `Chat cooldown... ${secondsRemaining}s remaining`;
      } else {
          // Cooldown finished
          clearInterval(countdownInterval);
          enableChatInput();
      }
  }, 1000);
}

function enableChatInput() {
  const container = document.querySelector('.chat-input-container');
  const input = chatUi.input;
  container.classList.remove('disabled');

  input.disabled = false;
  chatUi.emojiButton.disabled = false;
  chatUi.sendButton.disabled = false;

  // Restore placeholderr
  input.placeholder = "Enter a message...";

  input.focus();
}

function showProfanityError() {
  const existingError = document.querySelector('.profanity-error');
  if (existingError) {
      existingError.remove();
  }

  // Create new
  const errorElement = document.createElement('div');
  errorElement.className = 'profanity-error';
  errorElement.textContent = `Message Failed Automod`;
  
  if (globalThis.isMobile) {
      const chatPanel = document.querySelector('.chat-panel');
      if (chatPanel) {
          chatPanel.appendChild(errorElement);
      } else {
          chatUi.main.appendChild(errorElement);
      }
  } else {
      chatUi.main.appendChild(errorElement);
  }

  // Auto-remove after anim
  setTimeout(() => {
      if (errorElement.parentNode) {
          errorElement.remove();
      }
  }, 3000);
}

function addChatMessage(messageData) {
  // Check if this is an update to an existing message (filtered version)
  if (messageData.messageId) {
      const existingMessage = chatMessages.find(msg => msg.messageId === messageData.messageId);
      if (existingMessage) {
          // Update existing message
          updateExistingMessage(existingMessage, messageData);
          return;
      }
  }

  const messageElement = document.createElement("div");
  messageElement.classList.add("chat-message");

  // Add messageId as data attribute for updates
  if (messageData.messageId) {
      messageElement.setAttribute('data-message-id', messageData.messageId);
  }

  const displayName = messageData.isOwnMessage ? "You" : messageData.playerName;
  const now = new Date(messageData.timestamp || Date.now());
  const timestamp = now.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit" });

  // Handle message content based on filtered status
  let messageContent = messageData.message;
  let messageStyle = '';

  if (messageData.filtered) {
      // This message was filtered - show filtered content
      messageContent = `[Message filtered]`;
      messageStyle = `color: ${design.systemMessageColor}; font-style: italic;`;
  }

  const nameColor = messageData.isOwnMessage ? design.ownNameColor : design.otherPlayerNameColor;
  messageElement.innerHTML = `
      <strong style="color:${nameColor};">${displayName}: </strong>
      <span style="${messageStyle}">${escapeHtml(messageContent)}</span>
      <span class="chat-timestamp">${timestamp}</span>
  `;

  chatUi.messagesContainer.appendChild(messageElement);
  scrollToBottom();

  // Store message
  chatMessages.push(messageData);
  if (chatMessages.length > 140) chatMessages.shift();

  // Notification
  if (!isChatOpen && !messageData.isOwnMessage) {
      incrementNotificationCounter();
  }

  // Show profanity error if this is the sender's filtered message
  if (messageData.filtered && messageData.isOwnMessage) {
      showProfanityError();
  }
}

function updateExistingMessage(existingMessage, newMessageData) {
  const messageElement = chatUi.messagesContainer.querySelector(`[data-message-id="${existingMessage.messageId}"]`);
  if (!messageElement) return;

  Object.assign(existingMessage, newMessageData);

  const displayName = existingMessage.isOwnMessage ? "You" : existingMessage.playerName;
  const now = new Date(existingMessage.timestamp);
  const timestamp = now.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit" });

  // Handle filtered messages
  let messageContent = existingMessage.message;
  let messageStyle = '';
  if (existingMessage.filtered) {
      messageContent = `[Message filtered]`;
      messageStyle = `color: ${design.systemMessageColor}; font-style: italic;`;
  }

  const nameColor = existingMessage.isOwnMessage ? design.ownNameColor : design.otherPlayerNameColor;
  messageElement.innerHTML = `
      <strong style="color:${nameColor};">${displayName}: </strong>
      <span style="${messageStyle}">${escapeHtml(messageContent)}</span>
      <span class="chat-timestamp">${timestamp}</span>
  `;

  // Show profanity error if message was filtered (only for the sender)
  if (existingMessage.filtered && existingMessage.isOwnMessage) {
      showProfanityError();
  }
}

function incrementNotificationCounter() {
  unreadMessageCount++;
  updateNotificationBadge();
  triggerShakeAnimation();
}

function clearNotificationCounter() {
  unreadMessageCount = 0;
  updateNotificationBadge();
}

function updateNotificationBadge() {
  if (!chatUi.notificationBadge) return;

  if (unreadMessageCount > 0) {
      chatUi.notificationBadge.textContent = unreadMessageCount > 99 ? '99+' : unreadMessageCount.toString();
      chatUi.notificationBadge.style.display = 'flex';
      chatUi.notificationBadge.classList.add('flash');
  } else {
      chatUi.notificationBadge.style.display = 'none';
      chatUi.notificationBadge.classList.remove('flash');
  }
}

function triggerShakeAnimation() {
  if (!chatUi.toggleButton) return;
  
  // Remove existing shke first
  chatUi.toggleButton.classList.remove('shake');
  chatUi.toggleButton.offsetHeight;
  chatUi.toggleButton.classList.add('shake');
  setTimeout(() => {
      if (chatUi.toggleButton) {
          chatUi.toggleButton.classList.remove('shake');
      }
  }, 500);
}
function addSystemMessage(message, showDotErth = true) {
  const messageElement = document.createElement("div");
  messageElement.classList.add("chat-message", "system-message");

  if (showDotErth) {
      // Show with DotErth prefix (for the first message only)
      messageElement.innerHTML = `
          <strong>DotErth: </strong>
          <span style="color: ${design.systemMessageColor};">${escapeHtml(message)}</span>
      `;
  } else {
      messageElement.innerHTML = `
          <span style="color: ${design.systemMessageColor};">${escapeHtml(message)}</span>
      `;
  }

  chatUi.messagesContainer.appendChild(messageElement);
  scrollToBottom();

  if (!isChatOpen) {
      incrementNotificationCounter();
  }
}

function scrollToBottom() {
  chatUi.messagesContainer.scrollTo({
      top: chatUi.messagesContainer.scrollHeight,
      behavior: 'smooth'
  });
}

function escapeHtml(unsafe) {
  return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
}

function onPlayerJoined(event, data) {
  if (data && data.playerName) {
      addSystemMessage(`${data.playerName} joined the server.`, false);
  }
}

function onPlayerLeft(event, data) {
  if (data && data.playerName) {
      addSystemMessage(`${data.playerName} left the server.`, false);
  }
}

function detachUI() {
  const styleTag = document.querySelector("#instance-chat-style");
  if (styleTag) styleTag.remove();
  chatBubbleManager.cleanup();
}

this.onRemoved = function() {
  detachUI();
  removeEventListeners();
  chatBubbleManager.cleanup();
};