const hudButtonsSvg = {
  voxelize: `
  <svg class="button-icon" viewBox="0 0 48 48">
    <rect width="48" height="48" fill="url(#pattern0_15523_9959)" />
    <defs>
      <pattern id="pattern0_15523_9959" patternContentUnits="objectBoundingBox" width="1" height="1">
        <use xlink:href="#image0_15523_9959" transform="scale(0.00390625)" />
      </pattern>
      <image id="image0_15523_9959" width="256" height="256" preserveAspectRatio="none" xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAAAFu2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4KPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iWE1QIENvcmUgNS41LjAiPgogPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4KICA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIgogICAgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIgogICAgeG1sbnM6cGhvdG9zaG9wPSJodHRwOi8vbnMuYWRvYmUuY29tL3Bob3Rvc2hvcC8xLjAvIgogICAgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIgogICAgeG1sbnM6ZXhpZj0iaHR0cDovL25zLmFkb2JlLmNvbS9leGlmLzEuMC8iCiAgICB4bWxuczp0aWZmPSJodHRwOi8vbnMuYWRvYmUuY29tL3RpZmYvMS4wLyIKICAgIHhtbG5zOnhtcE1NPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvbW0vIgogICAgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIKICAgeG1wOkNyZWF0ZURhdGU9IjIwMjUtMTItMThUMTA6MjY6MjQtMDg6MDAiCiAgIHhtcDpNb2RpZnlEYXRlPSIyMDI2LTAyLTEwVDEzOjU0OjI1LTA4OjAwIgogICB4bXA6TWV0YWRhdGFEYXRlPSIyMDI2LTAyLTEwVDEzOjU0OjI1LTA4OjAwIgogICBwaG90b3Nob3A6RGF0ZUNyZWF0ZWQ9IjIwMjUtMTItMThUMTA6MjY6MjQtMDg6MDAiCiAgIHBob3Rvc2hvcDpDb2xvck1vZGU9IjMiCiAgIHBob3Rvc2hvcDpJQ0NQcm9maWxlPSJzUkdCIElFQzYxOTY2LTIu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" />
    </defs>
  </svg>`,
  creepGen: `
  <svg class="button-icon" viewBox="0 0 48 48">
  <path d="M28.586 21.7575C28.7182 21.9242 28.8372 22.0733 28.9675 22.2366C29.2252 21.9386 29.3726 21.6061 29.5249 21.2831C30.3401 19.5543 30.4962 17.7433 30.0818 15.8769C29.7528 14.3952 29.0896 13.0887 28.0424 12.0325C27.0455 11.027 25.8612 10.3858 24.4597 10.2376C23.102 10.094 21.8721 10.4444 20.7307 11.219C19.7483 11.8858 19.0016 12.7667 18.445 13.8341C17.6859 15.2895 17.3859 16.8497 17.5112 18.4988C17.61 19.8003 18.0375 20.9869 18.6944 22.0883C18.7201 22.1314 18.7525 22.1701 18.8018 22.2386C18.9708 22.034 19.133 21.8415 19.2912 21.6452C20.1169 20.6205 21.1449 19.9397 22.3898 19.6131C23.6745 19.2759 24.93 19.373 26.1572 19.8746C27.1196 20.268 27.9217 20.8989 28.586 21.7575Z" fill="#FCFDFC" />
  <path d="M21.2635 32.8681C21.5298 33.1628 21.83 33.3569 22.185 33.4542C22.4559 33.5284 22.5889 33.4059 22.535 33.1139C22.4863 32.8498 22.4086 32.5917 22.3555 32.3284C22.298 32.0435 22.3504 31.7746 22.4992 31.498C23.4213 31.8569 24.3431 31.8685 25.271 31.4992C25.4632 31.8094 25.4758 32.1335 25.4076 32.4655C25.3638 32.6786 25.2946 32.8859 25.2431 33.0976C25.1703 33.3974 25.3053 33.5404 25.5896 33.4582C26.2726 33.2608 26.7146 32.782 26.9777 32.1114C27.1429 31.6904 27.1879 31.2441 27.1518 30.7932C27.1345 30.5774 27.1937 30.4332 27.3493 30.2797C28.3382 29.3046 28.9408 28.1214 29.0831 26.6895C29.2118 25.3941 28.9905 24.1714 28.3533 23.0606C27.5033 21.5789 26.2547 20.6759 24.6045 20.4312C23.5115 20.2691 22.4682 20.4502 21.4899 20.9916C20.5898 21.4896 19.8975 22.2112 19.3875 23.1374C18.9191 23.988 18.7011 24.9083 18.6678 25.8752C18.6345 26.8459 18.8247 27.7744 19.2506 28.6465C19.5526 29.2648 19.9375 29.8158 20.4259 30.2826C20.573 30.4232 20.6308 30.5676 20.6181 30.7718C20.5907 31.2114 20.6288 31.6448 20.7807 32.0616C20.8885 32.357 21.0479 32.6179 21.2635 32.8681ZM21.5944 28.2517C21.3893 28.2085 21.1887 28.1551 21.0259 28.0038C20.5945 27.6032 20.354 27.1115 20.374 26.4975C20.3852 26.1567 20.5328 25.8967 20.8273 25.7482C21.1026 25.6094 21.3698 25.7126 21.5793 25.8851C22.0869 26.303 22.3379 26.866 22.289 27.5498C22.255 28.0243 22.1034 28.1751 21.5944 28.2517ZM25.5875 26.7722C25.6941 26.4514 25.8634 26.1675 26.1105 25.9524C26.4903 25.6218 26.7978 25.6277 27.0854 25.8387C27.2974 25.9941 27.3813 26.2251 27.3982 26.4822C27.4281 26.9392 27.2752 27.3465 27.0232 27.7032C26.9033 27.8728 26.736 28.0345 26.5558 28.123C25.952 28.4198 25.4741 28.1806 25.4793 27.4328C25.4807 27.2277 25.5365 27.023 25.5875 26.7722Z" fill="#FCFCFC" />
  <path d="M10.1842 28.4523C9.70892 30.061 9.5987 31.6751 9.79363 33.3196C10.0631 35.5928 10.9043 37.6174 12.1842 39.4557C12.3421 39.6825 12.4932 39.9186 12.6774 40.1201C12.8601 40.3201 13.0642 40.511 13.2893 40.6526C13.5372 40.8086 13.7965 40.7481 13.9733 40.5645C14.1286 40.4031 14.1666 40.0907 14.0467 39.8353C13.9815 39.6963 13.895 39.5678 13.8138 39.4376C13.2002 38.4532 12.621 37.45 12.2204 36.3446C11.8953 35.4478 11.6479 34.5311 11.5264 33.5778C11.3591 32.2648 11.4136 30.9648 11.6895 29.6713C11.8578 28.8822 12.1225 28.1394 12.5535 27.4665C12.625 27.3549 12.7069 27.2482 12.7966 27.1522C13.0139 26.9196 13.2857 26.8181 13.5848 26.9023C14.2243 27.0823 14.8608 27.2757 15.4932 27.4817C16.2687 27.7343 17.0384 28.0066 17.8116 28.2669C17.9007 28.2969 17.9964 28.3052 18.0696 28.3196C17.9502 27.667 17.8348 27.0365 17.7161 26.3872C16.5645 25.9064 15.4018 25.4066 14.1746 25.0967C13.7247 24.9831 13.2759 24.9361 12.8209 25.045C12.2011 25.1934 11.7474 25.5979 11.3458 26.0901C10.7859 26.7762 10.4683 27.5906 10.1842 28.4523Z" fill="#FAFAF9" />
  <path d="M34.0788 39.2476C33.9461 39.4805 33.8088 39.6863 33.7073 39.9099C33.6012 40.1434 33.6323 40.3805 33.8066 40.5751C33.9739 40.7619 34.2159 40.8047 34.4642 40.6814C34.5965 40.6157 34.7308 40.5319 34.831 40.4227C35.0645 40.1682 35.2948 39.9068 35.4965 39.6246C36.6489 38.0122 37.4521 36.227 37.8473 34.2518C38.0851 33.0636 38.1418 31.8641 38.0276 30.6503C37.9183 29.4875 37.6361 28.381 37.1688 27.3261C36.8871 26.6903 36.5218 26.1123 36.0146 25.6403C35.3899 25.0588 34.6697 24.8665 33.8599 25.042C32.69 25.2954 31.5836 25.7547 30.4757 26.2077C30.329 26.2677 30.1839 26.3322 30.0597 26.3853C29.942 27.0369 29.8282 27.6668 29.7093 28.3245C29.7928 28.3055 29.8972 28.2915 29.9954 28.2577C30.8802 27.9531 31.7613 27.6363 32.649 27.3412C33.1391 27.1784 33.6378 27.0432 34.136 26.9089C34.5223 26.8048 34.8343 26.95 35.0904 27.26C35.3947 27.6283 35.581 28.0647 35.7443 28.5106C36.4372 30.4022 36.5162 32.3429 36.131 34.3132C35.8065 35.9737 35.1791 37.5032 34.2812 38.9119C34.215 39.0157 34.1535 39.1227 34.0788 39.2476Z" fill="#FAFAF9" />
  <path d="M29.8471 24.3839C29.9064 24.7237 29.9614 25.0376 30.0205 25.3747C30.3264 25.1481 30.6145 24.9319 30.9054 24.72C32.3315 23.6808 33.7166 22.5848 35.0681 21.4412C35.3525 21.2006 35.6666 20.9988 35.9643 20.7752C36.3118 20.5141 36.6795 20.5544 37.0398 20.7159C37.4634 20.9056 37.828 21.1958 38.161 21.5278C38.9061 22.2707 39.4407 23.1666 39.865 24.1383C40.5045 25.6031 40.8306 27.146 40.8949 28.7535C40.9061 29.0332 40.943 29.3131 40.9878 29.5894C41.0089 29.7192 41.0622 29.8496 41.1261 29.9643C41.3255 30.3222 41.7141 30.3614 41.9634 30.0356C42.0706 29.8955 42.1524 29.7151 42.1915 29.5398C42.319 28.9682 42.3265 28.3839 42.2997 27.8002C42.2245 26.1645 41.9002 24.5889 41.2427 23.0975C40.5866 21.6089 39.6934 20.3173 38.3822 19.383C37.7881 18.9597 37.145 18.682 36.4092 18.7088C35.9636 18.725 35.5566 18.8676 35.1697 19.0981C34.5009 19.4965 33.932 20.0331 33.3326 20.528C32.1792 21.4804 31.0259 22.4331 29.8724 23.3855C29.6391 23.5782 29.6411 23.5773 29.7238 23.8753C29.7681 24.0348 29.8035 24.197 29.8471 24.3839Z" fill="#FAFAF9" />
  <path d="M14.0398 20.1921C13.5755 19.8339 13.139 19.4718 12.678 19.1482C11.9185 18.6153 11.0955 18.5791 10.2569 18.9067C9.3383 19.2656 8.6289 19.9307 8.00136 20.6945C6.95299 21.9705 6.27852 23.4481 5.87675 25.073C5.6363 26.0455 5.49537 27.0318 5.48295 28.0336C5.47705 28.5099 5.52414 28.99 5.58644 29.4626C5.6136 29.6687 5.71034 29.8821 5.82682 30.054C6.01286 30.3284 6.35782 30.32 6.57202 30.0668C6.73621 29.8727 6.81365 29.6389 6.83386 29.3839C6.86835 28.9484 6.89587 28.5124 6.93274 28.0772C7.08511 26.2786 7.57518 24.5902 8.47228 23.0444C8.90773 22.2941 9.42201 21.6045 10.1218 21.0981C10.3405 20.9398 10.5777 20.8035 10.8201 20.6886C11.1679 20.5237 11.5186 20.5371 11.8364 20.7805C12.3249 21.1547 12.8085 21.5361 13.2931 21.9159C14.5012 22.8628 15.708 23.8114 16.9169 24.7572C17.1789 24.9621 17.4474 25.1579 17.7292 25.3702C17.8657 24.7496 17.9978 24.1488 18.124 23.5748C16.7644 22.4485 15.4105 21.327 14.0398 20.1921Z" fill="#FAFAF9" />
  <path d="M30.8137 21.2587C31.2318 20.8018 31.6645 20.3584 32.0647 19.8849C32.7167 19.1137 33.3094 18.2923 33.7955 17.3944C34.3965 16.2846 34.633 15.1002 34.4572 13.8231C34.1903 11.8834 33.4951 10.1282 32.4272 8.53142C32.2241 8.22776 31.9719 7.95652 31.7199 7.69414C31.6054 7.57496 31.4444 7.48688 31.2893 7.43242C31.0187 7.33741 30.818 7.46479 30.7499 7.75459C30.6992 7.97068 30.7046 8.19099 30.8055 8.39387C31.0341 8.85398 31.2728 9.30867 31.4989 9.77017C32.0543 10.9041 32.4713 12.0916 32.6615 13.3525C32.7401 13.8735 32.7567 14.4085 32.7586 14.9374C32.7611 15.614 32.4913 16.2095 32.1531 16.7677C31.946 17.1094 31.7251 17.4442 31.4851 17.761C31.2778 18.0344 31.1848 18.3336 31.1565 18.6747C31.0863 19.5204 30.8763 20.3347 30.6331 21.1686C30.7007 21.2194 30.7572 21.239 30.8137 21.2587Z" fill="#FAFAF9" />
  <path d="M17.2119 21.2337C17.1079 20.89 16.9823 20.5516 16.9049 20.2015C16.7864 19.6662 16.6867 19.1251 16.6075 18.5819C16.5628 18.2751 16.4739 18.0083 16.2953 17.7565C16.0118 17.3569 15.7483 16.9407 15.492 16.5211C15.0134 15.7377 14.929 14.8679 15.025 13.9687C15.1845 12.4744 15.6364 11.0754 16.2999 9.74735C16.5161 9.31476 16.739 8.88544 16.9396 8.44501C17.0102 8.2901 17.0534 8.10709 17.0568 7.9358C17.0654 7.49002 16.7296 7.28416 16.3482 7.47858C16.0726 7.61907 15.8718 7.84665 15.6782 8.08558C14.97 8.95948 14.4949 9.97206 14.0649 11.0158C13.6644 11.9881 13.4314 12.9998 13.3086 14.0479C13.1457 15.4397 13.518 16.6827 14.2316 17.8328C14.9594 19.0056 15.8113 20.0744 16.7565 21.0613C16.8529 21.1618 16.9662 21.2445 17.1017 21.3503C17.1584 21.3213 17.1852 21.2775 17.2119 21.2337Z" fill="#F9FAF8" />
  <path d="M19.1837 34.8537C18.8954 34.3262 18.6767 33.796 18.5516 33.2217C18.3792 32.4298 18.5872 31.7867 19.19 31.2803C19.3435 31.1513 19.4962 31.0211 19.6592 30.8831C19.3123 30.4234 18.9772 29.9792 18.6429 29.5361C17.3543 30.299 16.6008 31.5172 16.8059 33.0711C16.9651 34.2765 17.4867 35.2973 18.1965 36.2291C18.5626 36.7097 18.9636 37.1573 19.4368 37.5271C19.6377 37.684 19.846 37.8205 20.1111 37.8191C20.4423 37.8174 20.6763 37.5599 20.6343 37.2145C20.6185 37.0847 20.5775 36.9472 20.5114 36.8374C20.3636 36.5917 20.1915 36.3622 20.0315 36.1244C19.7516 35.7082 19.4734 35.2908 19.1837 34.8537Z" fill="#F9F9F9" />
  <path d="M28.2929 31.0005C28.5679 31.2654 28.8652 31.5063 29.0596 31.8531C29.2478 32.1886 29.3224 32.5394 29.2688 32.9281C29.1421 33.8464 28.7721 34.6543 28.2635 35.3992C28.0384 35.729 27.7918 36.0426 27.5653 36.3714C27.4265 36.573 27.2763 36.7757 27.1856 37.0018C26.9855 37.5007 27.2888 37.892 27.798 37.8059C27.9298 37.7836 28.066 37.7192 28.1756 37.6379C28.4018 37.47 28.6299 37.2968 28.8248 37.0919C29.4858 36.397 30.0813 35.648 30.4922 34.7544C30.8567 33.9617 31.0489 33.1342 30.9856 32.2496C30.9452 31.6844 30.7631 31.1755 30.4382 30.7237C30.0819 30.2283 29.6348 29.8424 29.129 29.5176C28.898 29.85 28.682 30.1692 28.4565 30.4809C28.3626 30.6106 28.2482 30.7241 28.166 30.8667C28.2236 30.9258 28.2582 30.9632 28.2929 31.0005Z" fill="#FAFAF9" />
</svg>`
}

const hudButtonUi = {
  main: undefined,
  voxelize: undefined,
  creepGenerator: undefined,
}

const hudScoreUi = {
  main: undefined,
  scoreValue: {
    main: undefined,
    shadow: undefined,
  },
  addScoreValue: {
    main: undefined,
    shadow: undefined,
  }
}

const eventInfo = {
  toggleVoxelizeSendEventName: "voxelize:toggle",
  toggleCreepGeneratorSendEventName: "creepGenerator:toggle",
  closeCreepGeneratorEventName: "creepGenerator:close",
  onTakeDamage: 'target:damaged',
  addScoreEventNames: [],
  startGame: "game_state:start_game",
  toggleHud: "hud:toggle",
}

this.registeredButtonEvents = [];

let score = 0;

const enabledHud = {
  voxelize: false,
  creepGen: false,
  score: false,
}

const mobileControlsUi = {
  joystick: undefined,
  jump: undefined,
  shoot: undefined,
  reload: undefined,
}

let game;
this.init = function (_game) {
  game = _game;

  const attr = this.attributes;
  eventInfo.toggleVoxelizeSendEventName = attr.eventInfo.toggleVoxelizeSendEventName;
  eventInfo.toggleCreepGeneratorSendEventName = attr.eventInfo.toggleCreepGeneratorSendEventName;
  eventInfo.closeCreepGeneratorEventName = attr.eventInfo.closeCreepGeneratorEventName;
  eventInfo.addScoreEventNames = [...attr.eventInfo.addScoreEventNames];

  enabledHud.voxelize = attr.enabledHud.voxelize;
  enabledHud.creepGen = attr.enabledHud.creepGen;
  enabledHud.score = attr.enabledHud.score;
  this.initUi();
}

this.onStart = function () {
  console.error("HUD SCREEN UI", this.id);
  this.drawUi();
  this.subscribeEventListeners();

  mobileControlsUi.joystick = document.querySelector("#mobile-controls-joystick");
  mobileControlsUi.jump = document.querySelector("#mobile-controls-button-0");
  mobileControlsUi.shoot = document.querySelector("#mobile-controls-button-1");
  mobileControlsUi.reload = document.querySelector("#mobile-controls-button-2");

  this.toggleMobileUi(false);
}

this.update = function (deltaTime) {
  UIKitPointerEvents.update(deltaTime);
}

this.onStop = function () {
  this.detachUI();
  this.removeEventListeners();
}

this.dispose = function () {
  this.detachUI();
  this.removeEventListeners();
}

let root;
this.initUi = function () {
  UIKitPointerEvents.initialize(game);
  game.renderer.localClippingEnabled = true;
  game.renderer.setTransparentSort(UIKit.reversePainterSortStable);

  root = new UIKit.Fullscreen(game.renderer, {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
    depthTest: false,
    '*': {
      depthTest: false,
    },
    renderOrder: 1,
    '*': { renderOrder: 1 },
  });
  game.uiCamera.add(root);
  UIKitPointerEvents.registerRoot(root);
}

const healthUi = {
  main: undefined,
  container: undefined,
  primaryBg: undefined,
  primary: undefined,
}

this.buildHealthUi = function () {
  if (healthUi.main) return;
  healthUi.main = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 16,
    height: '20%',
    width: '100%',
  });

  root.add(healthUi.main);

  healthUi.container = new UIKit.Container({
    positionType: 'absolute',
    positionTop: 20,
    positionLeft: 20,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    height: '20%',
    width: '20%',
    backgroundColor: '#e7c25a',
    borderRadius: 8,
  });

  healthUi.main.add(healthUi.container);

  healthUi.primaryBg = new UIKit.Container({
    height: '80%',
    width: '98%',
  });

  healthUi.primary = new UIKit.Container({
    flexDirection: 'column',
    paddingLeft: 8,
    gap: 16,
    height: '100%',
    width: '100%',
    backgroundColor: "#cc4444",
    borderRadius: 6,
  });

  healthUi.container.add(healthUi.primaryBg);
  healthUi.primaryBg.add(healthUi.primary);
}

this.drawUi = function () {
  //this.buildHudButtons();
  this.buildHudScore();
  this.buildHealthUi();
  this.toggleHud(false);
}

this.buildHudButtons = function () {
  const hudButtons = new UIKit.Container({
    positionType: 'absolute',
    width: 96,
    height: 200,
    positionTop: 20,
    positionRight: 20,
    flexDirection: 'column',
    gap: 15,
    pointerEvents: 'all',
  });

  root.add(hudButtons);

  const createButton = (svg, onClick = () => { }) => {
    const button = new UIKit.Container({
      width: 96,
      height: 96,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: '#BAB3B1',
      cursor: 'pointer',
      backgroundColor: '#373b41',
      pointerEvents: 'all',
      // background: `
      //   linear-gradient(162.39deg, rgba(136,155,180,1) -2.6%, rgba(55,59,65,1) -2.6%, rgba(59,71,88,1) 20.91%, rgba(31,41,56,1) 87.95%),
      //   linear-gradient(0deg, rgba(0,0,0,0.2), rgba(0,0,0,0.2))
      // `,
      onPointerEnter: () => {
        button.setProperties({ backgroundColor: '#494e52', transformScaleX: 1.05, transformScaleY: 1.05 });
      },
      onPointerLeave: () => {
        button.setProperties({ backgroundColor: '#373b41', transformScaleX: 1, transformScaleY: 1 });
      },
      onPointerDown: () => {
        button.setProperties({ opacity: 0.4 });
      },
      onPointerUp: () => {
        button.setProperties({ opacity: 1 });
      },
      onClick: onClick
    });

    // const icon = new UIKit.Svg({
    //   content: svg,
    //   width: '100%',
    //   height: '100%',
    //   renderOrder: 2,
    // });

    // button.add(icon);
    return button;
  };

  const voxelizeButton = createButton(hudButtonsSvg.voxelize, this.onVoxelizeClicked.bind(this));
  const creepButton = createButton(hudButtonsSvg.voxelize, this.onCreepGeneratorClicked.bind(this));

  hudButtons.add(voxelizeButton);
  hudButtons.add(creepButton);

  hudButtonUi.main = hudButtons;
  hudButtonUi.voxelize = voxelizeButton;
  hudButtonUi.creepGenerator = creepButton;
};

this.buildHudScore = function () {
  const isLandscape = window.innerWidth > window.innerHeight;
  const scale = isLandscape ? (window.innerWidth / 1920) : (window.innerHeight / 1080);

  const hudScore = new UIKit.Container({
    positionType: 'absolute',
    positionTop: "10%",
    positionLeft: 30,
    flexDirection: 'column',
    alignItems: 'flex-start',
  });

  root.add(hudScore);

  const scoreContainer = new UIKit.Container({
    flexDirection: 'column',
    alignItems: 'flex-start',
  });

  const scoreTitle = new UIKit.Text({
    text: 'SCORE',
    fontSize: 25 * scale,
    fontWeight: '700',
    color: '#ffc194',
    //background: 'linear-gradient(356.82deg, #ffc194, #dfa072, #dd5f2f)',
    //backgroundClip: 'text',
    // WebkitBackgroundClip: 'text',
    // WebkitTextFillColor: 'transparent',
    renderOrder: 3,
  });

  const scoreValue = new UIKit.Text({
    text: '0000',
    fontSize: 37 * scale,
    fontWeight: '700',
    marginLeft: 5,
    color: '#ffc194',
    // background: 'linear-gradient(356.82deg, #ffc194, #dfa072, #dd5f2f)',
    // backgroundClip: 'text',
    // WebkitBackgroundClip: 'text',
    // WebkitTextFillColor: 'transparent',
    renderOrder: 3,
  });

  scoreContainer.add(scoreTitle);
  scoreContainer.add(scoreValue);

  const shadowContainer = new UIKit.Container({
    positionType: 'absolute',
    positionTop: 0,
    positionLeft: 0,
    flexDirection: 'column',
    alignItems: 'flex-start',
  });

  const shadowTitle = new UIKit.Text({
    text: 'SCORE',
    fontSize: 25 * scale,
    fontWeight: '700',
    color: '#6c3114',
    // textShadow: `
    //   0px 0px 6px rgba(0,0,0,0.75),
    //   -1px -1px 0 #6c3114,
    //   1px -1px 0 #6c3114,
    //   -1px 1px 0 #6c3114,
    //   1px 1px 0 #6c3114
    // `,
    renderOrder: 2,
  });

  const shadowValue = new UIKit.Text({
    text: '0000',
    fontSize: 37 * scale,
    fontWeight: '700',
    marginLeft: 5,
    color: '#6c3114',
    // textShadow: `
    //   0px 0px 6px rgba(0,0,0,0.75),
    //   -1px -1px 0 #6c3114,
    //   1px -1px 0 #6c3114,
    //   -1px 1px 0 #6c3114,
    //   1px 1px 0 #6c3114
    // `,
    renderOrder: 2,
  });

  shadowContainer.add(shadowTitle);
  shadowContainer.add(shadowValue);

  const addScoreContainer = new UIKit.Container({
    positionType: 'relative',
    marginLeft: 15,
  });

  const addScoreText = new UIKit.Text({
    text: '+100',
    fontSize: 37 * scale,
    fontWeight: '700',
    display: 'none',
    background: 'linear-gradient(167.02deg, #ffe694, #dfb572, #dd5f2f)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    renderOrder: 3,
  });

  const addScoreShadow = new UIKit.Text({
    text: '+100',
    fontSize: 37 * scale,
    fontWeight: '700',
    display: 'none',
    positionType: 'absolute',
    positionLeft: 0,
    color: '#6c3114',
    textShadow: `
      0px 0px 6px rgba(0,0,0,0.75),
      -1px -1px 0 #6c3114,
      1px -1px 0 #6c3114,
      -1px 1px 0 #6c3114,
      1px 1px 0 #6c3114
    `,
    renderOrder: 2,
  });

  addScoreContainer.add(addScoreShadow);
  addScoreContainer.add(addScoreText);

  hudScore.add(shadowContainer);
  hudScore.add(scoreContainer);
  hudScore.add(addScoreContainer);

  hudScoreUi.main = hudScore;
  hudScoreUi.scoreValue.main = scoreValue;
  hudScoreUi.scoreValue.shadow = shadowValue;
  hudScoreUi.addScoreValue.main = addScoreText;
  hudScoreUi.addScoreValue.shadow = addScoreShadow;
};

this.assignButtonEvent = function (button, event, onEvent) {
  if (!button) {
    console.warn("[Button Events] Button not found:", button, "Event:", event);
    return;
  }

  button.addEventListener(event, onEvent);
  this.registeredButtonEvents.push({ button, event, onEvent });
}

this.subscribeEventListeners = function () {
  EventBus.instance.subscribe(eventInfo.startGame, this.onStartGame.bind(this));
  EventBus.instance.subscribe(eventInfo.closeCreepGeneratorEventName, this.onCloseCreepGenerator.bind(this));
  EventBus.instance.subscribe(eventInfo.onTakeDamage, this.onTakeDamage.bind(this));
  EventBus.instance.subscribe(eventInfo.toggleHud, this.onToggleHud.bind(this));
  for (const addScoreEventName of eventInfo.addScoreEventNames) {
    EventBus.instance.subscribe(addScoreEventName, this.onScore.bind(this));
  }
}

this.removeEventListeners = function () {
  EventBus.instance.unsubscribe(eventInfo.startGame, this.onStartGame.bind(this));
  EventBus.instance.unsubscribe(eventInfo.onTakeDamage, this.onTakeDamage.bind(this));
  EventBus.instance.unsubscribe(eventInfo.closeCreepGeneratorEventName, this.onCloseCreepGenerator.bind(this));
  EventBus.instance.unsubscribe(eventInfo.toggleHud, this.onToggleHud.bind(this));
  for (const addScoreEventName of eventInfo.addScoreEventNames) {
    EventBus.instance.unsubscribe(addScoreEventName, this.onScore.bind(this));
  }
}

this.onStartGame = function (event, data) {
  this.resetUi();
}

this.onToggleHud = function (event, data) {
  const { toggle } = data;
  this.toggleHud(toggle);
  this.toggleMobileUi(toggle);
}

this.toggleHud = function (toggle) {
  //this.changeUiVisibility(hudButtonUi.main, toggle);
  this.changeUiVisibility(hudScoreUi.main, toggle);
  this.changeUiVisibility(healthUi.main, toggle);
  this.changeUiVisibility(healthUi.container, toggle);
}

this.changeUiVisibility = function (ui, isVisible) {
  if (isVisible) {
    ui.setProperties({ opacity: 1 });
  } else {
    ui.setProperties({ opacity: 0 });
  }
}

this.resetUi = function () {
  score = 0;
  const _scoreToDisplay = score.toString().padStart(4, "0");
  hudScoreUi.scoreValue.main.setProperties({ text: _scoreToDisplay });
  hudScoreUi.scoreValue.shadow.setProperties({ text: _scoreToDisplay });
  // hudScoreUi.scoreValue.main.textContent = _scoreToDisplay;
  // hudScoreUi.scoreValue.shadow.textContent = _scoreToDisplay;

  healthUi.primary.setProperties({ width: `100%`, backgroundColor: "#cc4444" });
}

let takeDamageTimeout = undefined;
this.onTakeDamage = function (event, data) {
  healthUi.primary.setProperties({ width: `${data.health}%`, backgroundColor: "#ec735e" });

  if (takeDamageTimeout) return;
  takeDamageTimeout = setTimeout(() => {
    healthUi.primary.setProperties({ backgroundColor: "#cc4444" });
    clearTimeout(takeDamageTimeout);
    takeDamageTimeout = undefined;
  }, 200);
}

this.selectButton = function (button) {
  button.setProperties({ opacity: 0.5 });
}

this.deselectButton = function (button) {
  button.setProperties({ opacity: 1 });
}

this.isVoxelize = false;
this.onVoxelizeClicked = function () {
  this.isVoxelize = !this.isVoxelize;
  if (this.isVoxelize) this.selectButton(hudButtonUi.voxelize);
  else this.deselectButton(hudButtonUi.voxelize);

  EventBus.instance.send(eventInfo.toggleVoxelizeSendEventName, { toggle: this.isVoxelize });
}

this.isCreepGeneratorOpen = false;
this.onCreepGeneratorClicked = function () {
  this.isCreepGeneratorOpen = !this.isCreepGeneratorOpen;
  if (this.isCreepGeneratorOpen) this.selectButton(hudButtonUi.creepGenerator);
  else this.deselectButton(hudButtonUi.creepGenerator);

  EventBus.instance.send(eventInfo.toggleCreepGeneratorSendEventName, { toggle: this.isCreepGeneratorOpen });
}

this.onCreepGeneratorEnter = function (event) {
  globalThis.hoverUi = event.currentTarget.id;
}
this.onCreepGeneratorLeave = function (event) {
  if (!!event.currentTarget?.id && event.currentTarget?.id !== globalThis.hoverUi) return;
  globalThis.hoverUi = undefined;
}

this.onCloseCreepGenerator = function () {
  this.isCreepGeneratorOpen = false;
  this.deselectButton(hudButtonUi.creepGenerator);
}

this.onScore = function (event, data) {
  const _scoreToAdd = data.score ?? 100;
  score += _scoreToAdd;
  this.addScore(score, _scoreToAdd);
}

this.addScoreTimeout = undefined;
this.addScore = function (_score, _scoreToAdd) {
  if (this.addScoreTimeout) {
    // hudScoreUi.addScoreValue.main.classList.remove('animated');
    // hudScoreUi.addScoreValue.shadow.classList.remove('animated');
    this.resetTimeout(this.addScoreTimeout);
  }

  const _scoreToDisplay = _score.toString().padStart(4, "0");
  hudScoreUi.scoreValue.main.setProperties({ text: _scoreToDisplay });
  hudScoreUi.scoreValue.shadow.setProperties({ text: _scoreToDisplay });

  const _addScoreToDisplay = _scoreToAdd.toString();
  hudScoreUi.addScoreValue.main.setProperties({ text: _addScoreToDisplay });
  hudScoreUi.addScoreValue.shadow.setProperties({ text: _addScoreToDisplay });

  // hudScoreUi.addScoreValue.main.classList.add('animated');
  // hudScoreUi.addScoreValue.shadow.classList.add('animated');

  this.addScoreTimeout = setTimeout(() => {
    // hudScoreUi.addScoreValue.main.classList.remove('animated');
    // hudScoreUi.addScoreValue.shadow.classList.remove('animated');
    this.resetTimeout(this.addScoreTimeout);
  }, 1000);
}

this.toggleMobileUi = function (toggle) {
  for (const [key, value] of Object.entries(mobileControlsUi)) {
    if (!value) continue;
    value.style.display = toggle ? "flex" : "none";
  }
}

this.resetTimeout = function (timeout) {
  clearTimeout(timeout);
  timeout = undefined;
}

this.detachUI = function () {
  if (root) {
    UIKitPointerEvents.unregisterRoot(root);
    if (root.parent) {
      root.parent.remove(root);
    }
    root.dispose();
    healthUi.main = null;
  }

  UIKitPointerEvents.deinitialize();
}