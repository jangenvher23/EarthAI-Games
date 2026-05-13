const desktopIcon = `
  <svg id="desktop-icon" class="icon active" viewBox="0 0 128 128" fill="none">
	<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" fill="none">
	<path d="M50.5778 37.1665C50.578 34.5902 53.6573 33.3343 55.2584 35.147L99.2311 81.106C101.005 82.8622 99.696 85.9985 97.2985 85.9985H80.8971L89.5289 107.364C90.1299 108.845 89.443 110.505 88.069 111.133L80.4674 114.5C79.0505 115.128 77.4613 114.41 76.86 112.974L68.6578 92.686L55.2584 106.69C53.4729 108.556 50.5779 107.117 50.5778 104.67V37.1665ZM52.986 13.2729C66.8141 13.273 78.024 24.4829 78.024 38.311C78.024 42.0819 77.188 45.6575 75.6949 48.8647L71.0406 44.0005C71.606 42.2048 71.9117 40.2934 71.9117 38.311C71.9117 27.8589 63.4381 19.3863 52.986 19.3862C42.5338 19.3863 34.0612 27.8589 34.0612 38.311C34.0614 45.9955 38.6412 52.6104 45.2203 55.5747V62.1187C35.1941 58.8505 27.9481 49.428 27.9479 38.311C27.9479 24.4829 39.1578 13.273 52.986 13.2729Z" fill="#F7F0E7"/>
  </svg>
`

const mobileIcon = `
  <svg id="mobile-icon" class="icon mobile-icon inactive" viewBox="0 0 128 128" fill="none">
	<path d="M46.6763 29.9173C50.4106 28.9167 54.249 31.1332 55.2495 34.8675L60.4527 54.2825C61.3442 52.702 62.8466 51.4673 64.7378 50.9603C68.1965 50.0335 71.7426 51.8672 73.0425 55.1097C73.9291 53.4963 75.4463 52.2323 77.3648 51.7181C80.9134 50.7673 84.5532 52.7221 85.7652 56.1234C86.805 55.5677 87.9563 55.1767 89.189 54.9925C94.5001 54.1992 99.5691 57.5079 100.809 62.7327C101.8 66.91 102.852 71.7354 103.382 75.4075C103.879 78.8483 104.225 83.1379 104.459 86.9339C104.673 90.4177 103.099 93.5906 100.511 95.5999L101.966 101.031C103.11 105.298 100.577 109.685 96.3091 110.828L75.0591 116.523C70.7916 117.666 66.4038 115.133 65.2603 110.866L63.9556 105.993C57.5306 102.51 52.7975 92.6928 48.354 87.1028C44.9176 82.7798 45.6359 76.4899 49.9585 73.053C50.2385 72.8304 50.5276 72.6247 50.8228 72.4368L41.7271 38.4905C40.7267 34.7566 42.9426 30.9182 46.6763 29.9173Z" fill="#F7F0E7"></path>
	<path d="M40.5347 10.8577C53.8712 7.28438 67.5802 15.1991 71.1538 28.5355C72.5164 33.621 72.2059 38.7633 70.563 43.3753L70.2701 44.1985L69.4146 44.0189C68.2118 43.7655 66.9661 43.6668 65.7056 43.7444L64.8892 43.7952L64.6783 43.0052L64.6001 42.7161L64.5142 42.3939L64.6382 42.0843C66.1206 38.3996 66.4652 34.222 65.3579 30.0892C62.6421 19.9536 52.224 13.9382 42.0884 16.6536C31.9528 19.3697 25.937 29.7884 28.6529 39.9241C29.9855 44.8971 33.1718 48.8764 37.271 51.3216L37.6704 51.553L38.0357 51.7601L38.1451 52.1653L39.9986 59.0853L38.1744 58.3948C30.9096 55.6449 25.0221 49.5568 22.857 41.4769C19.2835 28.1404 27.1985 14.4315 40.5347 10.8577Z" fill="#F7F0E7"></path>
  </svg>
`
const petStatusHtml = `
  <div id="interact-button">
    <div id="button-prompt" class="button" style="display: flex;">
    </div>
    <section id="pulse-group">
      <div id="pulse-01" class="pulse"></div>
      <div id="pulse-02" class="pulse"></div>
      <div id="pulse-03" class="pulse"></div>
    </section>
  </div>
  <div id="pet-status" class="pet-main-box">
    <div class="pet-food-box">
      <span id="pet-name-text" class="default-text"> Dog </span>
      <div id="pet-food-bar" class="bar">
        <div id="food-value" class="bar-value"></div>
        <div id="food-icon" class="bar-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" fill="none">
            <path d="M7.64555 18.3854L7.2895 20.0845C7.11831 20.9012 6.2292 21.3398 5.48079 20.9768C4.98849 20.738 4.72494 20.2311 4.761 19.7262C4.25825 19.7624 3.7537 19.498 3.51589 19.0038C3.15435 18.2523 3.59115 17.3595 4.40451 17.1876L6.07035 16.8355L10.2402 12.6484L11.7996 14.2143L7.64555 18.3854Z" fill="#EFE1D0" />
            <path d="M9.18663 19.223L8.93341 20.4311V20.4314C8.53735 22.3206 6.48077 23.3348 4.74979 22.4953H4.7495C4.11909 22.1895 3.65276 21.694 3.37488 21.1168C2.83296 20.8537 2.36335 20.4225 2.05624 19.8431L2.00258 19.7371C1.16631 17.9988 2.17664 15.9336 4.05799 15.5359L5.23522 15.287L10.2399 10.2617L14.1755 14.2136L9.18663 19.223Z" fill="#32200F" />
            <path d="M10.2402 12.6484L6.07035 16.8355L4.40451 17.1876C3.59115 17.3595 3.15435 18.2523 3.51589 19.0038C3.7537 19.498 4.25825 19.7624 4.761 19.7262C4.72494 20.2311 4.98849 20.738 5.48079 20.9768C6.2292 21.3398 7.11831 20.9012 7.2895 20.0845L7.64555 18.3854L11.7996 14.2143L10.2402 12.6484Z" fill="#DEC4A1" />
            <path d="M19.224 5.23174C21.3176 7.43237 20.8247 10.8066 18.8168 13.4321C17.6454 14.9637 14.6553 15.748 12.1933 16.0008C11.9328 16.0276 11.6818 16.1164 11.4703 16.2714C10.9078 16.6836 10.3628 17.1195 9.98258 17.4317C9.68526 17.6758 9.25059 17.658 8.97902 17.3853L7.1016 15.5001C6.83004 15.2274 6.81232 14.791 7.05541 14.4924C7.36631 14.1106 7.80044 13.5634 8.2109 12.9986C8.36529 12.7862 8.45375 12.5342 8.48039 12.2726C8.73218 9.80046 9.51321 6.79801 11.0386 5.62179C13.3706 3.8235 16.9051 2.98338 19.2245 5.23123L19.224 5.23174Z" fill="#C97F3B" />
            <path d="M20.1494 14.4584C19.2629 15.6176 17.8452 16.3332 16.5403 16.7884C15.199 17.2562 13.7192 17.5356 12.4061 17.6731C11.8969 18.0485 11.4008 18.4451 11.0462 18.7363C10.0939 19.5181 8.68461 19.4743 7.7909 18.5769L5.91345 16.6917C5.0198 15.7943 4.97594 14.3793 5.75449 13.4231C6.04456 13.0669 6.43961 12.5685 6.81352 12.0571C6.95048 10.7387 7.22889 9.25306 7.69474 7.90633C8.14799 6.59604 8.86073 5.17248 10.0151 4.2823C12.9838 1.99314 17.4744 1.08686 20.3913 4.0158C23.3083 6.94474 22.6948 11.1302 20.1494 14.4584Z" fill="#32200F" />
            <path d="M19.2245 5.23123C16.9051 2.98338 13.3706 3.8235 11.0386 5.62179C9.51321 6.79801 8.73218 9.80046 8.48039 12.2726C8.45375 12.5342 8.36529 12.7862 8.2109 12.9986C7.80044 13.5634 7.36631 14.1106 7.05541 14.4924C6.81232 14.791 6.83004 15.2274 7.1016 15.5001L8.97902 17.3853C9.24211 17.6494 9.6583 17.6744 9.95437 17.4538L9.98258 17.4317C10.3628 17.1195 10.9078 16.6836 11.4703 16.2714C11.6818 16.1164 11.9328 16.0276 12.1933 16.0008C14.6553 15.748 17.6454 14.9637 18.8168 13.4321C20.8247 10.8066 21.3176 7.43237 19.224 5.23174L19.2245 5.23123Z" fill="#FB9F4A" />
          </svg>
        </div>
      </div>
    </div>
    <div class="pet-age-box">
      <span id="pet-age-text" class="default-text"> Age: 18 </span>
      <div id="pet-age-bar" class="bar">
        <div id="age-value" class="bar-value"></div>
        <div id="age-icon" class="bar-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" fill="none">
            <path d="M12.3901 19.3042C12.1504 19.1587 11.8496 19.159 11.6103 19.3051L7.13016 22.0389C6.87113 22.1953 6.62506 22.2648 6.39193 22.2474C6.1588 22.23 5.9559 22.1431 5.78321 21.9867C5.59326 21.8651 5.45942 21.7044 5.38171 21.5045C5.30401 21.3047 5.28242 21.057 5.31696 20.7616L6.53459 15.6202C6.59827 15.3513 6.50893 15.0692 6.30207 14.8859L2.31222 11.3518C2.13953 11.2128 2.01433 11.0303 1.93662 10.8044C1.85892 10.5785 1.8546 10.3439 1.92367 10.1006C1.99275 9.87472 2.11363 9.68791 2.28631 9.5402C2.459 9.3925 2.69213 9.30995 2.98569 9.29257L8.25413 8.83678C8.53418 8.81255 8.77717 8.63376 8.88362 8.3736L10.8861 3.47985C10.9897 3.25394 11.1451 3.07583 11.3523 2.9455C11.5596 2.81517 11.7754 2.75 11.9999 2.75C12.2244 2.75 12.4403 2.81517 12.6475 2.9455C12.8547 3.07583 13.0101 3.25394 13.1137 3.47985L15.1412 8.37631C15.2483 8.63498 15.4905 8.81246 15.7695 8.8366L21.04 9.29257C21.3163 9.30995 21.5408 9.3925 21.7135 9.5402C21.8862 9.68791 22.0071 9.87472 22.0762 10.1006C22.1452 10.3439 22.1409 10.5785 22.0632 10.8044C21.9855 11.0303 21.8603 11.2128 21.6876 11.3518L17.6978 14.8859C17.4909 15.0692 17.4016 15.3513 17.4652 15.6202L18.6829 20.7616C18.7174 21.057 18.6958 21.3047 18.6181 21.5045C18.5404 21.7044 18.4066 21.8651 18.2166 21.9867C18.0439 22.1431 17.841 22.23 17.6079 22.2474C17.3748 22.2648 17.1373 22.1953 16.8956 22.0389L12.3901 19.3042Z" fill="#FBD24A" />
            <path d="M11.9999 1.25C12.4991 1.25 12.9608 1.38981 13.3659 1.62701L13.4461 1.67572L13.5307 1.7312C13.9196 1.99587 14.2246 2.34754 14.4338 2.76428L14.4771 2.85455L14.4997 2.90601L16.3525 7.38129L21.1693 7.79822C21.6871 7.83663 22.229 8.00722 22.6885 8.40027C23.0618 8.71959 23.3268 9.12088 23.4812 9.57123L23.5107 9.66205L23.5191 9.69098C23.6666 10.2107 23.6649 10.7592 23.4815 11.2922C23.3255 11.7458 23.0592 12.1569 22.6744 12.4813L19.0281 15.7113L20.1424 20.416L20.1602 20.5013C20.1652 20.5299 20.1693 20.5586 20.1726 20.5874C20.2252 21.0369 20.2102 21.5491 20.0161 22.0482C19.8324 22.5205 19.5212 22.9025 19.1266 23.1815C18.7239 23.5117 18.2417 23.7043 17.7194 23.7432C17.1071 23.7889 16.5622 23.6004 16.1172 23.321L12.0019 20.8232L7.91154 23.3193C7.90953 23.3206 7.9075 23.3218 7.90549 23.323C7.45819 23.5931 6.90408 23.7897 6.28043 23.7432C5.75808 23.7043 5.27573 23.5118 4.87308 23.1815C4.47848 22.9025 4.1674 22.5205 3.98374 22.0482C3.78965 21.5491 3.77464 21.0369 3.82719 20.5874L3.83964 20.5013C3.84468 20.4727 3.8507 20.4443 3.8574 20.416L4.97159 15.7113L1.32541 12.4813C0.940587 12.1569 0.674299 11.7458 0.518286 11.2922C0.334951 10.7592 0.333206 10.2107 0.480749 9.69098L0.489172 9.66205C0.638151 9.17482 0.913092 8.74089 1.31132 8.40027C1.78518 7.99496 2.34507 7.83448 2.85819 7.79803L7.66874 7.38165L9.49778 2.91187L9.52268 2.85455C9.74594 2.36778 10.0956 1.96385 10.5537 1.67572L10.6339 1.62701C11.039 1.38981 11.5007 1.25 11.9999 1.25ZM11.9999 2.75C11.7754 2.75 11.5596 2.81517 11.3523 2.9455C11.1451 3.07583 10.9897 3.25394 10.8861 3.47985L8.88362 8.3736L8.86204 8.42133C8.74661 8.65545 8.51669 8.81406 8.25413 8.83678L2.98569 9.29257C2.69213 9.30995 2.459 9.3925 2.28631 9.5402C2.11363 9.68791 1.99275 9.87472 1.92367 10.1006C1.8546 10.3439 1.85892 10.5785 1.93662 10.8044C2.01433 11.0303 2.13953 11.2128 2.31222 11.3518L6.30207 14.8859C6.50893 15.0692 6.59827 15.3513 6.53459 15.6202L5.31696 20.7616L5.30668 20.8701C5.28873 21.1182 5.31371 21.3296 5.38171 21.5045C5.45942 21.7044 5.59326 21.8651 5.78321 21.9867C5.9559 22.1431 6.1588 22.23 6.39193 22.2474C6.61046 22.2637 6.84041 22.2037 7.0817 22.0673L7.13016 22.0389L11.6103 19.3051C11.8496 19.159 12.1504 19.1587 12.3901 19.3042L16.8956 22.0389C17.1222 22.1855 17.3451 22.2557 17.5641 22.2496L17.6079 22.2474C17.841 22.23 18.0439 22.1431 18.2166 21.9867C18.3947 21.8727 18.5235 21.7243 18.6029 21.5416L18.6181 21.5045C18.6861 21.3296 18.7111 21.1182 18.6932 20.8701L18.6829 20.7616L17.4652 15.6202C17.4016 15.3513 17.4909 15.0692 17.6978 14.8859L21.6876 11.3518C21.8387 11.2301 21.9535 11.0752 22.0319 10.887L22.0632 10.8044C22.1361 10.5926 22.1444 10.3732 22.0883 10.1462L22.0762 10.1006C22.0071 9.87472 21.8862 9.68791 21.7135 9.5402C21.5408 9.3925 21.3163 9.30995 21.04 9.29257L15.7695 8.8366C15.4905 8.81246 15.2483 8.63498 15.1412 8.37631L13.1137 3.47985C13.0101 3.25394 12.8547 3.07583 12.6475 2.9455C12.4403 2.81517 12.2244 2.75 11.9999 2.75Z" fill="#322A0F" />
          </svg>
        </div>
      </div>
    </div>
  </div>
`

const petStatusStyle = `
#ui-pet-status {
  display: flex;
  position: absolute;
  justify-content: center;
  min-width: 300px;
  min-height: 102px;
  align-items: center;
  cursor: pointer;

  #interact-button {
    display: flex;
    position: absolute;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    top: 60%;
    left: 90%;
    z-index: 1000;

    #button-prompt {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 76px;
      height: 76px;
      background: rgba(92, 82, 78, 0.8);
      border-radius: 100%;
      flex-shrink: 0;

      #desktop-icon,
      #mobile-icon {
        width: 40px;
        height: 40px;
		stroke: #161519;
		stroke-width: 4px;
      }
    }

    #pulse-group {
      display: flex;
      position: absolute;
      align-items: center;
      justify-content: center;
      height: 100%;
      width: 100%;
    }

    .pulse {
      position: absolute;
      border: solid #f8f6fe;
      pointer-events: none;
      border-radius: 100%;
    }

    #pulse-01 {
      border-width: 4px;
      height: 82px;
      width: 82px;
    }

	#pulse-01.animate {
		animation: pulse-basic-1 2s forwards infinite linear;
	}

    #pulse-02 {
      border-width: 2px;
      height: 75px;
      width: 75px;
    }

	#pulse-02.animate {
		animation: pulse-basic-2 2s forwards infinite linear;
	}

    #pulse-03 {
      border-width: 1px;
      height: 65px;
      width: 65px;
    }

	#pulse-03.animate {
		animation: pulse-basic-3 2s forwards infinite linear;
	}

  }

  .pet-main-box {
    width: 100%;
    background: var(--Shops-Brown-500, #824f2f);
    border: 2px solid var(--Shops-Brown-700, #4e2f1c);
    box-shadow: 0px 4px 0px 2px #1f171440;
    border-radius: 20px;
    padding: 9px 20px;
  }

  .default-text {
    font-family: var(--default-font-family);
    color: var(--neutral-100, #f7f0e7);
    -webkit-text-stroke: var(--stroke-dark-800);
    paint-order: var(--paint-fill-outer-stroke);
    font-weight: 700;
    grid-area: text;
  }

  .pet-food-box,
  .pet-age-box {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    box-sizing: border-box;
    padding: 4px 0px;
  }

  #pet-age-text,
  #pet-name-text {
    font-size: 24px;
  }

  #interact-text {
    font-size: 36px;
  }

  .bar {
    display: flex;
    position: relative;
    justify-content: flex-start;
    border-radius: 8px;
    align-content: center;
    padding: 3 4px;
    height: 28px;
    width: 160px;
    grid-area: bar;

    .bar-value {
      border-radius: 6px;
      height: 24px;
      width: 50%;
    }

    .bar-icon {
      position: absolute;
      top: 60%;
      left: 90%;
      transform: translate(-50%, -50%);
    }
  }

  #pet-food-bar {
    background: var(--red-600, #a2453a);
    border: 2px solid var(--red-900, #28110f);
    #food-value {
      background: var(--yellow-500, #ffc222);
    }
  }

  #pet-age-bar {
    background: var(--blue-900, #092733);
    border: 2px solid var(--dark-700, #1f1714);
    #age-value {
      background: var(--blue-400, #56cdfe);
    }
  }
}

@keyframes pulse-basic-1 {
  0% {
    transform: scale(0.5);
    opacity: 0.3;
  }
  20% {
    transform: scale(1);
    opacity: 0.8;
  }
  30% {
    transform: scale(1.02);
    opacity: 0.3;
  }
  70%,
  100% {
    transform: scale(1.02);
    opacity: 0;
  }
}

@keyframes pulse-basic-2 {
  0% {
    border-width: 2px;
    transform: scale(0.35);
    opacity: 0.2;
  }
  30% {
    transform: scale(1);
    opacity: 0.5;
  }
  45%,
  100% {
    border-width: 4px;
    transform: scale(1.1);
    opacity: 0;
  }
}

@keyframes pulse-basic-3 {
  0% {
    border-width: 1px;
    transform: scale(0.3);
    opacity: 0.1;
  }
  30% {
    transform: scale(1);
    opacity: 0.4;
  }
  45%,
  100% {
    border-width: 4px;
    transform: scale(1.55);
    opacity: 0;
  }
}
`

const petStatusUi = {
	main: undefined,
	buttonPrompt: undefined,
	name: undefined,
	foodBar: undefined,
	age: undefined,
	ageBar: undefined,
	pulse1: undefined,
	pulse2: undefined,
	pulse3: undefined,
}

let scene;
let inputManager;

let cssObj;
let element;
let target;
let object;

let xScale;
let yScale;
let zScale;

let petStatusUIOpen = false;

const offsets = {
  x: 0,
  y: 0,
  z: 0
};

this.init = function (_game) {
	scene = _game.scene;
  inputManager = _game.inputManager;
}

this.onStart = function () {
	object = this.target;

	xScale = this.attributes.xScale;
    yScale = this.attributes.yScale;
    zScale = this.attributes.zScale;

	draw3DUI();
	setEventListeners();
}

this.onRemoved = function () {
	detachUI();
	removeEventListeners();
}

this.update = function (deltaTime) {
  if ( !petStatusUIOpen ) return;

  if (inputManager.getAction('use')) {
		openPetMenu();
	}

 	setPromptPosition();
}

function setEventListeners() {
	EventBus.instance.subscribe( "toggle-pet-status", togglePetStatusEvent );
	EventBus.instance.subscribe( 'pet:dataChange', onPetDataChange );
}

function removeEventListeners() {
	EventBus.instance.unsubscribe( "toggle-pet-status", togglePetStatusEvent );
	EventBus.instance.unsubscribe( 'pet:dataChange', onPetDataChange );
}

function draw3DUI() {
	element = document.createElement('div');
	element.id = "ui-pet-status";
	element.classList.add("css-obj");
	element.innerHTML = petStatusHtml;

	petStatusUi.main = element;
	
	petStatusUi.main.addEventListener("pointereneter", () => {
		globalThis.hoverUi = petStatusUi.main.id;
	});
	petStatusUi.main.addEventListener("pointerleave", () => {
		globalThis.hoverUi = undefined;
	});
	petStatusUi.main.addEventListener("click", onStatusClick);

	petStatusUi.buttonPrompt = petStatusUi.main.querySelector("#button-prompt");
	petStatusUi.buttonPrompt.innerHTML = globalThis.isMobile ? mobileIcon : desktopIcon; 
	petStatusUi.pulse1 = petStatusUi.main.querySelector("#pulse-01");
	petStatusUi.pulse2 = petStatusUi.main.querySelector("#pulse-02");
	petStatusUi.pulse3 = petStatusUi.main.querySelector("#pulse-03");

	petStatusUi.name = petStatusUi.main.querySelector("#pet-name-text");
	petStatusUi.foodBar = petStatusUi.main.querySelector("#food-value");
	petStatusUi.age = petStatusUi.main.querySelector("#pet-age-text");
	petStatusUi.ageBar = petStatusUi.main.querySelector("#age-value");

	cssObj = new CSS3DSprite(element);

    globalThis.registerWorldSpaceElement(cssObj);
    
    object.add(cssObj);
    cssObj.position.set(0, 0, 0);
    cssObj.scale.set(xScale, yScale, 1);

	const style = document.createElement("style");
	style.id = "pet-status-style";
	style.textContent = petStatusStyle;
	document.head.appendChild(style);

	togglePetStatusUi(false);
}

function togglePetStatusEvent(event, data) {
	const { toggle, pet, offsetPos } = data;

	const isNewPet = !target || (pet && (target?.uuid !== pet?.uuid));
	target = pet;

	if ( toggle ) {
		if ( offsetPos ) {
		const { x, y, z } = offsetPos; 
		setOffsetPos(x, y, z);
		} else {
		setOffsetPos(0, 0, 0);
		}
	}

	togglePetStatusUi(toggle, pet, isNewPet);
}

function setOffsetPos(x, y, z) {
    offsets.x = x;
    offsets.y = y;
    offsets.z = z;
}

let boxYOffset = 0;
const worldPos = new THREE.Vector3();
const center = new THREE.Vector3();
const size = new THREE.Vector3();
function setPromptPosition(updateY) {
    if (!target)
        return;

	worldPos.set(0,0,0);
    target.getWorldPosition(worldPos);
    const { x, y, z } = worldPos

	if ( updateY ) {
		center.set(0,0,0);
		size.set(0,0,0);

		const mesh = target.isMesh? target : target.children.find( m => m.isMesh );
		mesh.geometry.computeBoundingBox();

		const box = new THREE.Box3().setFromObject(mesh);
		boxYOffset = box.max.y;
	}

    object.position.set(x + offsets.x, y + offsets.y + boxYOffset , z + offsets.z);
}

function togglePetStatusUi(toggle, pet, isNewPet) {

	if ( petStatusUi.main ) {

		if ( !toggle ) {
			petStatusUi.pulse1.classList.remove("animate");
			petStatusUi.pulse2.classList.remove("animate");
			petStatusUi.pulse3.classList.remove("animate");
			petStatusUIOpen = false;
			cssObj.visible = false;
			element.style.display = "none";
			target = undefined;
      		setOffsetPos(0, 0, 0);
			//EventBus.instance.unsubscribe( 'pet:dataChange', onPetDataChange );
			return;
		}

		petStatusUi.pulse1.classList.add("animate");
		petStatusUi.pulse2.classList.add("animate");
		petStatusUi.pulse3.classList.add("animate");

		setPromptPosition(isNewPet);
		cssObj.visible = true;
		element.style.display = "flex";
		petStatusUIOpen = toggle;
		updatePetStatusUi(pet);
		
		//EventBus.instance.unsubscribe( 'pet:dataChange', onPetDataChange );

	} else {
		petStatusUIOpen = false;
	}

}

function onStatusClick(event) {
	openPetMenu();
}

function openPetMenu() {
	const offset = { x: 0, y: 0, z: 0 };
	EventBus.instance.send( "toggle-pet-menu", {
		toggle: true,
		pet: target,
		offsetPos: offset
	} );

	togglePetStatusEvent(null, { toggle: false, pet: target, offsetPos: offset });
}

function updatePetStatusUi(pet) {

	if ( !pet ) return;

	const name = pet.name;
	const food = pet.userData.food;
	const totalFood = pet.userData.totalFood;
	const age = pet.userData.age;
	const exp = pet.userData.normalizedExp;
	const targetExp = pet.userData.toNextAge;

	petStatusUi.name.textContent = name;
	petStatusUi.foodBar.style.width = `${(food/totalFood) * 100}%`;

	petStatusUi.age.textContent = `Age: ${age}`;
	petStatusUi.ageBar.style.width = `${(exp/targetExp) * 100}%`;
}

function onPetDataChange(event, data) {
	updatePetStatusUi(data);
}

function detachUI() {
    scene.remove(cssObj);
    cssObj.element.remove();
    
    cssObj.element = null;
    cssObj = null;

    if (!document.querySelector("#pet-status-style"))
        return;

    const styleTag = document.querySelector('#pet-status-style');
    if (styleTag)
        styleTag.remove();
}