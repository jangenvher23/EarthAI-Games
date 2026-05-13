// NOTE: Moved CONTANTS declaration up here
// Because when playing via Playable Links, it throws a cannot access 'CONTANTS' before initialization error
const CONSTANTS = {
  NOTIFICATION_DELAY_MS: 300,
  IDLE_DURATION_THRESHOLD_MS: 500,
  REWARD_ITEM_WIDTH: 206,
  REWARD_ITEM_HEIGHT: 180,
  SUNDAY_ITEM_WIDTH: 427,
  GRID_COLUMNS: 4,
  GRID_ROWS: 2,
  GRID_GAP: 8,
  TRIGGER_SCALE_HOVER: 1.05,
  TRIGGER_SCALE_PULSE: 1.05,
  CLAIM_BTN_SCALE_HOVER: 1.05,
  MIN_DEBUG_DAY: 0,
  MAX_DEBUG_DAY: 6,
  STATUS_RETRY_DELAY_MS: 500,
  STATUS_POLL_INTERVAL_MS: 30000,
};

const indicatorClaimedOverlay = `
<svg width="206" height="180" viewBox="0 0 206 180" fill="none" xmlns="http://www.w3.org/2000/svg">
<g opacity="0.5">
<path d="M20 1H186C196.493 1 205 9.50659 205 20V160C205 170.493 196.493 179 186 179H20C9.50659 179 1 170.493 1 160V20C1 9.50659 9.50659 1 20 1Z" fill="#42A959"/>
<path d="M20 1H186C196.493 1 205 9.50659 205 20V160C205 170.493 196.493 179 186 179H20C9.50659 179 1 170.493 1 160V20C1 9.50659 9.50659 1 20 1Z" stroke="#286535" stroke-width="2"/>
</g>
<path fill-rule="evenodd" clip-rule="evenodd" d="M138.866 57.333C141.042 57.3331 142.952 58.1819 144.485 59.7148C146.036 61.2654 146.866 63.2037 146.866 65.3994C146.866 67.5942 146.036 69.5317 144.487 71.082L95.5547 120.149L95.5517 120.152C94.0188 121.685 92.109 122.534 89.9336 122.534C87.7579 122.534 85.8465 121.685 84.3134 120.152L61.3798 97.2188C59.8102 95.6489 59.0001 93.6772 59.0673 91.4531C59.133 89.2867 59.9826 87.3797 61.5146 85.8477C63.0652 84.2972 65.0034 83.466 67.1992 83.4658C69.3953 83.4659 71.3349 84.2969 72.8857 85.8477L72.8916 85.8545L89.9384 103.021L133.247 59.7148C134.78 58.1819 136.691 57.3332 138.866 57.333Z" fill="#F7F0E7"/>
<path d="M146.866 65.3997C146.866 63.2039 146.036 61.2658 144.486 59.7151C142.953 58.1821 141.042 57.3333 138.866 57.3333C136.691 57.3335 134.781 58.1823 133.248 59.7151L89.9392 103.021L72.8923 85.8538L72.8855 85.848C71.4316 84.3941 69.6365 83.5728 67.6081 83.4759L67.1999 83.4661C65.0041 83.4663 63.065 84.2974 61.5144 85.848C59.9825 87.38 59.1337 89.2871 59.0681 91.4534C59.0009 93.6774 59.811 95.6492 61.3806 97.2191L84.3142 120.153C85.8473 121.686 87.7587 122.534 89.9343 122.534C92.1096 122.533 94.0196 121.685 95.5525 120.153L95.5554 120.15L144.487 71.0823C146.036 69.532 146.866 67.5947 146.866 65.3997ZM154.861 65.8099C154.757 70.0284 153.052 73.8239 150.151 76.7298L150.152 76.7308L101.219 125.799L101.21 125.809C98.3722 128.646 94.6175 130.42 90.3493 130.529L89.9343 130.534C85.4951 130.534 81.587 128.739 78.657 125.809L55.7234 102.875C52.6442 99.7957 50.936 95.7094 51.072 91.2112L51.0886 90.8118C51.3104 86.7058 53.022 83.0269 55.8581 80.1907L56.1423 79.9134C59.1065 77.0842 62.9491 75.4664 67.199 75.4661C71.5854 75.4662 75.541 77.1891 78.5427 80.1907L78.5691 80.2171L89.9587 91.6868L127.591 54.0589C130.52 51.1297 134.426 49.3336 138.866 49.3333C143.305 49.3333 147.213 51.1278 150.143 54.0579C153.146 57.0608 154.866 61.0154 154.866 65.3997L154.861 65.8099Z" fill="#286535"/>
</svg>
`;

const indicatorDisabledOverlay = `
<svg width="210" height="186" viewBox="0 0 210 186" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_2200_13111)">
<path d="M2 20C2 8.9543 10.9543 0 22 0H188C199.046 0 208 8.95431 208 20V160C208 171.046 199.046 180 188 180H22C10.9543 180 2 171.046 2 160V20Z" fill="#1F1714" fill-opacity="0.75" shape-rendering="crispEdges"/>
</g>
<defs>
<filter id="filter0_d_2200_13111" x="0" y="0" width="210" height="186" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_2200_13111"/>
<feOffset dy="4"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_2200_13111"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_2200_13111" result="shape"/>
</filter>
</defs>
</svg>
`;

const dailyRewardsTriggerHtml = `
  <div id="daily-rewards-trigger" class="daily-rewards-trigger-btn">
    <img class="trigger-icon" src="" alt="Daily Rewards" crossorigin="anonymous" />
  </div>
`;

const dailyRewardsMainHtml = `
  <div id="daily-rewards" class="daily-rewards-window">
    <section class="header">
      <section class="header-content">
        <span class="header-text">Next Log-In Reward in</span>
        <div class="timer-section">
          <svg class="timer-icon" viewBox="0 0 128 128">
            <path d="M52.2737 21.5066C50.8809 21.5066 49.7477 21.0416 48.8742 20.1115C48.0007 19.1823 47.5639 18.0369 47.5639 16.6754C47.5639 15.3147 48.0007 14.1953 48.8742 13.3172C49.7477 12.4391 50.8809 12 52.2737 12H75.6118C77.0054 12 78.1385 12.4387 79.0113 13.316C79.8848 14.1934 80.3216 15.3269 80.3216 16.7167C80.3216 18.0774 79.8848 19.2159 79.0113 20.1322C78.1385 21.0485 77.0054 21.5066 75.6118 21.5066H52.2737ZM63.9382 75.1101C65.2683 75.1101 66.3843 74.66 67.2861 73.7597C68.1879 72.8595 68.6388 71.7443 68.6388 70.4141V53.2335C68.6388 51.9033 68.189 50.7881 67.2895 49.8878C66.3908 48.9876 65.2767 48.5374 63.9473 48.5374C62.6179 48.5374 61.5019 48.9876 60.5994 49.8878C59.6976 50.7881 59.2467 51.9033 59.2467 53.2335V70.4141C59.2467 71.7443 59.6965 72.8595 60.596 73.7597C61.4947 74.66 62.6088 75.1101 63.9382 75.1101ZM63.9164 116C57.7894 116 52.0557 114.842 46.7152 112.525C41.3747 110.208 36.7065 107.058 32.7107 103.076C28.7156 99.0928 25.5727 94.4341 23.2819 89.0997C20.9912 83.7661 19.8458 78.0392 19.8458 71.9191C19.8458 65.7998 20.9946 60.0695 23.2923 54.7282C25.5899 49.3862 28.7362 44.7104 32.7313 40.7008C36.7271 36.692 41.3953 33.5216 46.7358 31.1896C52.0763 28.8576 57.8119 27.6916 63.9427 27.6916C69.2115 27.6916 74.1748 28.5316 78.8326 30.2115C83.4905 31.8913 87.6138 34.2966 91.2027 37.4273L94.7533 33.8767C95.746 32.884 96.8913 32.3877 98.1894 32.3877C99.4875 32.3877 100.633 32.9031 101.626 33.9339C102.618 34.9648 103.115 36.1292 103.115 37.4273C103.115 38.7254 102.618 39.8708 101.626 40.8634L98.1894 44.2996C101.015 47.5066 103.382 51.3627 105.291 55.8678C107.2 60.373 108.154 65.7181 108.154 71.9031C108.154 78.0392 106.994 83.7814 104.672 89.1295C102.351 94.4777 99.187 99.1382 95.1805 103.111C91.174 107.083 86.4933 110.224 81.1382 112.534C75.7832 114.845 70.0426 116 63.9164 116Z" fill="#F7F0E7" />
          </svg>
          <span class="time">19h 3m 27s</span>
        </div>
      </section>
      <div class="close-btn btn">
        <svg viewBox="0 0 128 128" fill="none">
          <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8" />
        </svg>
      </div>
    </section>

    <section class="body">
      <div class="rewards-grid">
        <!-- Reward items will be inserted here -->
      </div>
      <div class="claim-section">
        <div id="claim-button" class="btn claim-btn">
          <span id="claim-text">CLAIM</span>
        </div>
      </div>
    </section>
  </div>
`;

const debugMenuHtml = `
  <div id="daily-rewards-debug" class="debug-menu">
    <h3>Daily Rewards Debug Menu</h3>
    <div class="debug-section">
      <label>Set Week Tier:</label>
      <button id="debug-set-tier-1">Tier 1</button>
      <button id="debug-set-tier-2">Tier 2</button>
      <button id="debug-set-tier-3">Tier 3</button>
    </div>
    <div class="debug-section">
      <label>Adjust Current Day:</label>
      <button id="debug-add-7">+7 Days</button>
      <button id="debug-add-14">+14 Days</button>
      <button id="debug-sub-7">-7 Days</button>
      <button id="debug-sub-14">-14 Days</button>
    </div>
    <div class="debug-section">
      <label>Claim/Miss to Day:</label>
      <input type="number" id="debug-day-input" min="0" max="6" value="0" placeholder="Day (0-6)" />
      <button id="debug-claim-to-day">Claim to Day</button>
      <button id="debug-miss-to-day">Miss to Day</button>
    </div>
    <div class="debug-section">
      <label>Quick Actions:</label>
      <button id="debug-reset-streak">Reset All</button>
    </div>
  </div>
`;

const dailyRewardsTriggerStyle = `
#ui-daily-rewards-trigger {
  position: absolute;
  justify-content: center;
  align-items: center;
  width: 256px;
  height: 256px;
}

  @media (orientation: landscape) {
    #ui-daily-rewards-trigger {
      display: flex;
    }
  }

  @media (orientation: portrait) {
    #ui-daily-rewards-trigger {
      display: none !important;
    }
  }

#ui-daily-rewards-trigger.off {
  display: none;
}

#ui-daily-rewards-trigger.on {
  display: flex;
}

.daily-rewards-trigger-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 192px;
  height: 192px;
  cursor: pointer;
  pointer-events: all;
  transition: transform 0.2s;
  overflow: visible;
  position: relative;
}

.daily-rewards-trigger-btn:hover {
  transform: scale(${CONSTANTS.TRIGGER_SCALE_HOVER});
}

.daily-rewards-trigger-btn .trigger-icon {
  width: 150%;
  height: 150%;
  object-fit: contain;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.daily-rewards-trigger-btn.has-reward {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(${CONSTANTS.TRIGGER_SCALE_PULSE});
  }
}
`;

const dailyRewardsStyle = `
#ui-daily-rewards {
  display: flex;
  position: absolute;
  justify-content: center;
  align-items: center;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 1000px;
  z-index: 5;
}

.daily-rewards-window {
  display: flex;
  flex-direction: column;
  width: 100%;
  font-family: var(--default-font-family);
  box-sizing: border-box;
  font-size: var(--default-font-size);
  pointer-events: all;
  
  border-radius: 28px;
}

.daily-rewards-window[data-mode="default"] {
  box-shadow: 0px 4px 0px 2px #1f171440;
}

.daily-rewards-window .header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 96px;
  width: 100%;
  align-items: center;
  padding: 20px 24px;
  box-sizing: border-box;
}

.daily-rewards-window .header[data-mode="default"] {
  background: #358747;
  border-top-left-radius: 28px;
  border-top-right-radius: 28px;
  border: 2px solid var(--Shops-Green-800, #1a4424);
  border-bottom: none;
}

.daily-rewards-window .header-content {
  display: flex;
  flex: 1;
  height: 48px;
  font-weight: 700;
  font-size: 40px;
  color: var(--brown-100);
  column-gap: 7px;
  align-items: center;
  line-height: 100%;
  paint-order: stroke fill;
}

.daily-rewards-window .header-content[data-mode="journal"] {
  justify-content: center;
}

.daily-rewards-window .header-text {
  font-family: var(--default-font-family);
  letter-spacing: 2px;
  text-align: center;
  -webkit-text-stroke: 5px #1A4424;
}

.daily-rewards-window .timer-section {
  display: flex;
  align-items: center;
  column-gap: 7px;
}

.daily-rewards-window .timer-icon {
  width: 40px;
  height: 40px;
  stroke: #1A4424;
  stroke-width: 14;
}

.daily-rewards-window .timer-section .time {
  font-weight: bold;
  font-family: var(--default-font-family);
  -webkit-text-stroke: 5px #1A4424;
}

.daily-rewards-window .body {
  width: 100%;
  padding: 24px 32px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  row-gap: 16px;
  align-items: center;
}

.daily-rewards-window .body[data-mode="default"] {
  background: #824F2F;
  border-bottom-left-radius: 28px;
  border-bottom-right-radius: 28px;
  border: 2px solid var(--Shops-Brown-700, #4e2f1c);
  border-top: none;
}

.daily-rewards-window .btn {
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 24px;
}

.daily-rewards-window .btn:hover {
  cursor: pointer;
}

.daily-rewards-window .close-btn {
  justify-content: center;
  align-items: center;
  height: 56px;
  width: 56px;
  background: var(--red-gradient);
  cursor: pointer;
  border: 2px solid var(--Red-600, #a2453a);
  border-radius: 16px;
  box-shadow: var(--button-shadows-red);
  color: var(--brown-100);
  z-index: 1;
  padding: 6px;
  box-sizing: border-box;
}

.daily-rewards-window .close-btn[data-mode="default"] {
  display: flex;
}

.daily-rewards-window .close-btn[data-mode="journal"] {
  display: none;
}

.daily-rewards-window .close-btn svg {
  width: 40px;
  height: 40px;
  display: block;
}

.daily-rewards-window .rewards-grid {
  display: grid;
  grid-template-columns: repeat(${CONSTANTS.GRID_COLUMNS}, ${CONSTANTS.REWARD_ITEM_WIDTH}px);
  grid-template-rows: repeat(${CONSTANTS.GRID_ROWS}, ${CONSTANTS.REWARD_ITEM_HEIGHT}px);
  gap: ${CONSTANTS.GRID_GAP}px;
  justify-content: center;
  align-content: start;
}

.daily-rewards-window .reward-item {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  height: ${CONSTANTS.REWARD_ITEM_HEIGHT}px;
  width: ${CONSTANTS.REWARD_ITEM_WIDTH}px;
  background: #9B7259;
  border: 2px solid #4E2F1C;
  border-radius: 20px;
  box-sizing: border-box;
  position: relative;
  line-height: 100%;
  color: var(--brown-100);
  font-weight: 700;
  font-size: 28px;
  -webkit-text-stroke: 5px #332722;
  paint-order: var(--paint-fill-outer-stroke);
  flex-shrink: 0;
}

.daily-rewards-window .reward-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(31, 23, 20, 0.25);
  border-radius: 18px;
  pointer-events: none;
  z-index: 1;
}

.daily-rewards-window .reward-item.current-day {
  border-color: #FCDB6E;
}

.daily-rewards-window .reward-item.rare-egg {
  background: #71BBC4;
  border-color: #3E8891;
}

.daily-rewards-window .reward-item.legendary-egg {
  background: #FCDB6E;
  border-color: #C9A83B;
}

.daily-rewards-window .reward-item.sunday {
  grid-column: 3 / 5;
  width: ${CONSTANTS.SUNDAY_ITEM_WIDTH}px;
  background: radial-gradient(circle at center, #FB9F4A 0%, #8DC130 25%, #2CC1FE 50%, #8A5AC1 75%, #CA5649 100%);
  border-color: #000000;
}

.daily-rewards-window .reward-day {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 59px;
  width: 100%;
  padding: 4px 12px;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.5);
  border-top-left-radius: 18px;
  border-top-right-radius: 18px;
  font-family: var(--default-font-family);
  text-align: center;
  z-index: 2;
}

.daily-rewards-window .reward-day.current-day {
  color: #FCDB6E;
  -webkit-text-stroke: 5px #000000;
}

.daily-rewards-window .reward-body {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
  height: 121px;
  position: relative;
  background: transparent;
  border: none;
  border-bottom-left-radius: 18px;
  border-bottom-right-radius: 18px;
  box-sizing: border-box;
  z-index: 2;
}

.daily-rewards-window .icon-wrapper {
  position: relative;
  width: 100%;
  height: 90px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: transparent;
  box-sizing: border-box;
}

.daily-rewards-window .icon-wrapper .container,
.daily-rewards-window .icon-wrapper .icon {
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
}

.daily-rewards-window .icon-wrapper .container {
  width: 80%;
  height: 80%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.daily-rewards-window .icon-wrapper .icon {
  width: 40%;
  height: 40%;
  top: 57.5%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.daily-rewards-window .icon-wrapper .icon.playcoin,
.daily-rewards-window .icon-wrapper .icon.egg,
.daily-rewards-window .icon-wrapper .icon.tool {
  width: 100%;
  height: 100%;
  top: 50%;
}

.daily-rewards-window .icon-wrapper .container img,
.daily-rewards-window .icon-wrapper .icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.daily-rewards-window .reward-amount {
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  font-family: var(--default-font-family);
  color: var(--brown-100);
  font-weight: 700;
  font-size: 20px;
  line-height: 100%;
  text-align: center;
  -webkit-text-stroke: 3px #332722;
  paint-order: var(--paint-fill-outer-stroke);
  padding: 4px 8px;
  position: absolute;
  bottom: 4px;
  z-index: 2;
}

.daily-rewards-window .reward-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  overflow: hidden;
  z-index: 10;
  pointer-events: none;
}

.daily-rewards-window .reward-overlay svg {
  width: 100%;
  height: 100%;
}

.daily-rewards-window .claim-section {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.daily-rewards-window .claim-btn {
  flex: 0 0 auto;
  padding: 24px 48px;
  font-size: 40px;
  min-height: 80px;
  width: 80%;
  max-width: 500px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 24px;
  font-family: var(--default-font-family);
  box-sizing: border-box;
  background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
  border: 4px solid var(--Shops-Green-600, #358747);
  border-bottom: none;
  box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
  cursor: pointer;
  font-weight: 700;
  transition: transform 0.2s;
  color: var(--brown-100);
  -webkit-text-stroke: 5px #286535;
  paint-order: stroke fill;
  letter-spacing: 2px;
  line-height: 100%;
}

.daily-rewards-window .claim-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(0.5);
}

.daily-rewards-window .claim-btn:not(.disabled):hover {
  transform: scale(${CONSTANTS.CLAIM_BTN_SCALE_HOVER});
}

/* Debug Menu Styles */
.debug-menu {
  position: absolute;
  bottom: 10%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.9);
  padding: 20px;
  border-radius: 12px;
  border: 2px solid #fff;
  color: #fff;
  font-family: var(--default-font-family);
  z-index: 10;
  display: none;
  pointer-events: all;
  min-width: 400px;
}

.debug-menu h3 {
  margin: 0 0 15px 0;
  font-size: 20px;
  text-align: center;
  border-bottom: 2px solid #fff;
  padding-bottom: 10px;
}

.debug-section {
  margin-bottom: 15px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.debug-section label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

.debug-section button {
  margin: 5px;
  padding: 8px 16px;
  background: #358747;
  color: #fff;
  border: 2px solid #1a4424;
  border-radius: 8px;
  cursor: pointer;
  font-family: var(--default-font-family);
  font-size: 14px;
  font-weight: bold;
}

.debug-section button:hover {
  background: #4a9f5e;
}

#debug-status {
  padding: 10px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  font-size: 12px;
  font-family: monospace;
  white-space: pre-wrap;
  max-height: 200px;
  overflow-y: auto;
}
`;

// ======================= CORE =======================

const resolveAssetUrl = (path) => {
  if (!path || typeof path !== "string") return "";
  const base = globalThis?.endpointUrl ?? "";
  if (!base) return path;
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

let player;
let inputManager;
let rewardsStatus = null;
let gameLoopId = null;
let container;
let dailyRewardsWindow;
let header;
let headerContent;
let body;
let closeBtn;
let claimBtn;
let timerText;
let rewardsGrid;
let showDailyRewardsHandler;
let hideDailyRewardsHandler;
let triggerElement;
let triggerBtn;
let debugMenu;
let debugToggle = false;
let statusFetchTimeoutId = null;

let currentMode = 'none';
const triggerHiddenReasons = new Set();

let debugButtons = {
  setTier1: null,
  setTier2: null,
  setTier3: null,
  add7: null,
  add14: null,
  sub7: null,
  sub14: null,
  claimToDay: null,
  missToDay: null,
  resetStreak: null,
  dayInput: null,
};

let openAudio;
let closeAudio;

this.init = function (_game) {
  player = _game.player;
  inputManager = _game.inputManager;
};

this.onAdded = function () {
  loadAudio();
  //createTriggerButton();
  createUI();
  createDebugMenu();
  setupEventListeners();
};

function onLoginSuccess(event, data) {
  startGameLoop();
  fetchRewardsStatus();
}

this.onRemoved = function () {
  stopGameLoop();
  clearStatusFetchTimer();
  removeEventListeners();
  detachUI();
};

async function loadAudio() {
  const [open, close] = await Promise.all([
    globalThis.loadSound("SFX_OPEN_UI_DAILYREWARDS", "UI_2_4", "sfx", false),
    globalThis.loadSound("SFX_CLOSE_UI_DAILYREWARDS", "UI_1_2", "sfx", false),
  ]);
  openAudio = open;
  closeAudio = close;
}

function getRewardVisuals(reward) {
  if (!reward) return { icon: null, container: null, name: null };

  const baseName = typeof reward.name === "string" && reward.name.trim().length
    ? reward.name
    : null;

  const backendVisuals = reward.visuals || {};
  const backendIcon = typeof backendVisuals.icon === "string" && backendVisuals.icon.trim().length
    ? backendVisuals.icon
    : null;
  const backendContainer = typeof backendVisuals.container === "string" && backendVisuals.container.trim().length
    ? backendVisuals.container
    : null;
  const backendName = typeof backendVisuals.name === "string" && backendVisuals.name.trim().length
    ? backendVisuals.name
    : null;

  if (backendIcon || backendContainer || backendName) {
    return {
      icon: backendIcon,
      container: backendContainer,
      name: backendName ?? baseName,
    };
  }

  const type = reward.type;
  const amount = reward.amount || 0;
  const rarity = reward.rarity || "common";

  if (type === "dual" && reward.rewards?.length) {
    return getRewardVisuals(reward.rewards[0]);
  }

  if (type === "playcoin") {
    const icon = amount <= 1000 ? "images/items/playcoin_tiny.png"
      : amount <= 5000 ? "images/items/playcoin_small.png"
        : amount <= 10000 ? "images/items/playcoin_medium.png"
          : "images/items/playcoin_large.png";
    return { icon, container: null, name: baseName }; 
  }

  if (type === "seed") {
    return {
      icon: "images/items/seedpack_random.png",
      container: `images/rarity/${rarity}.png`,
      name: baseName,
    };
  }

  if (type === "seedpack") {
    return {
      icon: "images/items/seedpack.png",
      container: "images/rarity/prismatic.png",
      name: baseName,
    };
  }

  if (type === "tool") {
    const icon = reward.itemId === "TOOL004"
      ? "images/items/harvest_tool.png"
      : "images/items/watering_can.png";
    return { icon, container: null, name: baseName };
  }

  if (type === "egg") {
    return {
      icon: `images/eggs/${rarity}.png`,
      container: null,
      name: baseName,
    };
  }

  return { icon: null, container: null, name: baseName };
}

function pluralize(word, count) {
  return count > 1 ? `${word}s` : word;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatRewardText(reward) {
  if (!reward) return "Reward";

  const amount = reward.amount || 1;
  const type = reward.type;
  const rarity = reward.rarity || "";

  if (type === "dual" && reward.rewards?.length) {
    return formatRewardText(reward.rewards[0]);
  }

  if (type === "playcoin") {
    return amount >= 1000 ? `${(amount / 1000).toFixed(0)}k Playcoin` : `${amount} Playcoin`;
  }

  if (type === "seed") {
    const rarityText = capitalize(rarity);
    const seedName = reward.name || "";
    const seedText = pluralize("Seed", amount);
    return seedName
      ? (amount > 1 ? `${amount} ${seedName}` : seedName)
      : `${amount} ${rarityText} ${seedText}`;
  }

  if (type === "seedpack") {
    return `${amount} ${pluralize("Seed Pack", amount)}`;
  }

  if (type === "tool") {
    const toolName = reward.name || "Tool";
    return amount > 1 ? `${amount} ${pluralize(toolName, amount)}` : toolName;
  }

  if (type === "egg") {
    return `${capitalize(rarity)} Egg`;
  }

  return reward.name || "Reward";
}

function createTriggerButton() {
  triggerElement = document.createElement("div");
  triggerElement.id = "ui-daily-rewards-trigger";
  triggerElement.classList.add("hud");
  triggerElement.innerHTML = dailyRewardsTriggerHtml;
  triggerElement.style.display = "flex";

  triggerBtn = triggerElement.querySelector(".daily-rewards-trigger-btn");

  const triggerIcon = triggerElement.querySelector(".trigger-icon");
  if (triggerIcon) {
    const iconUrl = resolveAssetUrl("images/icons/ico_HUD_claimedrewards.png");
    triggerIcon.src = iconUrl;
  }

  globalThis.registerHudElement(triggerElement.id, triggerElement, {
    left: 0,
    bottom: 180,
    anchor: "left bottom",
    minScale: 0.5,
  });

  const triggerStyle = document.createElement("style");
  triggerStyle.id = "daily-rewards-trigger-style";
  triggerStyle.textContent = dailyRewardsTriggerStyle;
  document.head.appendChild(triggerStyle);
}

function createUI() {
  container = document.createElement("div");
  container.id = "ui-daily-rewards";
  container.style.display = "none";
  container.innerHTML = dailyRewardsMainHtml;

  const style = document.createElement("style");
  style.id = "daily-rewards-modal-style";
  style.textContent = dailyRewardsStyle;
  document.head.appendChild(style);

  document.body.appendChild(container);

  globalThis.registerHudElement("ui-daily-rewards", container, {
    isHorizontalCentered: true,
    isVerticalCentered: true,
    anchor: "left top",
  });

  dailyRewardsWindow = container.querySelector("#daily-rewards");
  header = container.querySelector(".header");
  headerContent = container.querySelector(".header-content");
  body = container.querySelector(".body");
  closeBtn = container.querySelector(".close-btn");
  claimBtn = container.querySelector("#claim-button");
  timerText = container.querySelector(".timer-section .time");
  if (timerText) {
    timerText.textContent = "--";
  }
  rewardsGrid = container.querySelector(".rewards-grid");
}

function createDebugMenu() {
  if (!globalThis.enabledDebugMode) return;
  
  const wrapper = document.createElement("div");
  wrapper.innerHTML = debugMenuHtml;
  debugMenu = wrapper.firstElementChild;
  document.body.appendChild(debugMenu);

  debugButtons.setTier1 = debugMenu.querySelector("#debug-set-tier-1");
  debugButtons.setTier2 = debugMenu.querySelector("#debug-set-tier-2");
  debugButtons.setTier3 = debugMenu.querySelector("#debug-set-tier-3");
  debugButtons.add7 = debugMenu.querySelector("#debug-add-7");
  debugButtons.add14 = debugMenu.querySelector("#debug-add-14");
  debugButtons.sub7 = debugMenu.querySelector("#debug-sub-7");
  debugButtons.sub14 = debugMenu.querySelector("#debug-sub-14");
  debugButtons.claimToDay = debugMenu.querySelector("#debug-claim-to-day");
  debugButtons.missToDay = debugMenu.querySelector("#debug-miss-to-day");
  debugButtons.resetStreak = debugMenu.querySelector("#debug-reset-streak");
  debugButtons.dayInput = debugMenu.querySelector("#debug-day-input");
}

function setupEventListeners() {
  // triggerBtn.addEventListener("click", () => showDailyRewards());

  // triggerBtn.addEventListener("pointerenter", () => {
  //   globalThis.hoverUi = "daily-rewards-trigger";
  // });
  // triggerBtn.addEventListener("pointerleave", () => {
  //   globalThis.hoverUi = undefined;
  // });

  closeBtn.addEventListener("click", () => hideDailyRewards());
  claimBtn.addEventListener("click", () => claimReward());

  showDailyRewardsHandler = (event, data) => showDailyRewards(event, data);
  EventBus.instance.subscribe("display-daily-rewards", showDailyRewardsHandler);

  hideDailyRewardsHandler = (event, data) => hideDailyRewards();
  EventBus.instance.subscribe("login.success", onLoginSuccess);
  EventBus.instance.subscribe("hide-daily-rewards", hideDailyRewardsHandler);
  EventBus.instance.subscribe("toggle-hud", onToggleHudEvent);
  EventBus.instance.subscribe("daily-rewards.trigger-visible", onTriggerVisibleEvent);
  EventBus.instance.subscribe("account:switch:cleanup:dailyrewards", onAccountSwitchCleanup);
  EventBus.instance.subscribe("account:switch:load:dailyrewards", onAccountSwitchLoad);

  // Check initial state
  checkPrivateInstanceAndDisable();

  if (debugMenu) {
    document.addEventListener("keydown", onKeyDown);

    debugButtons.setTier1?.addEventListener("click", () => debugSetTier(1));
    debugButtons.setTier2?.addEventListener("click", () => debugSetTier(2));
    debugButtons.setTier3?.addEventListener("click", () => debugSetTier(3));
    debugButtons.add7?.addEventListener("click", () => debugAdjustDay(7));
    debugButtons.add14?.addEventListener("click", () => debugAdjustDay(14));
    debugButtons.sub7?.addEventListener("click", () => debugAdjustDay(-7));
    debugButtons.sub14?.addEventListener("click", () => debugAdjustDay(-14));
    debugButtons.claimToDay?.addEventListener("click", debugClaimToDay);
    debugButtons.missToDay?.addEventListener("click", debugMissToDay);
    debugButtons.resetStreak?.addEventListener("click", debugResetStreak);
  }
}

function removeEventListeners() {
  if (showDailyRewardsHandler) {
    EventBus.instance.unsubscribe(
      "display-daily-rewards",
      showDailyRewardsHandler
    );
    EventBus.instance.unsubscribe("daily-rewards.trigger-visible", onTriggerVisibleEvent);
  }
  if (hideDailyRewardsHandler) EventBus.instance.unsubscribe("hide-daily-rewards", hideDailyRewardsHandler);
  EventBus.instance.unsubscribe("account:switch:cleanup:dailyrewards", onAccountSwitchCleanup);
  EventBus.instance.unsubscribe("account:switch:load:dailyrewards", onAccountSwitchLoad);
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
}

async function checkPrivateInstanceAndDisable() {
  if (globalThis.isPrivateInstance) {
    const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
    const isPrivate = await globalThis.isPrivateInstance(inviteCode);
    if (isPrivate) {
      console.log('>>>[DailyRewards] Private instance detected - hiding trigger');
      const trigger = document.getElementById("ui-daily-rewards-trigger");
      if (trigger) {
        trigger.style.display = "none";
        trigger.classList.add("off");
        trigger.classList.remove("on");
      }
    }
  }
}

async function onAccountSwitchCleanup() {
  console.log('>>>[DailyRewards] Account switch cleanup - hiding trigger');
  const trigger = document.getElementById("ui-daily-rewards-trigger");
  if (trigger) {
    trigger.style.display = "none";
    trigger.classList.add("off");
    trigger.classList.remove("on");
  }
  hideDailyRewards();
}

async function onAccountSwitchLoad(event, data) {
  let isPrivate = false;
  if (data && typeof data.isPrivate === 'boolean') {
    isPrivate = data.isPrivate;
    console.log('>>>[DailyRewards] Account switch load - instance type from event:', isPrivate ? 'private' : 'public');
  } else {
    // Fallback
    console.log('[DailyRewards] Account switch load - checking instance type (fallback)');
    if (globalThis.isPrivateInstance) {
      const inviteCode = globalThis.getCurrentInviteCode ? globalThis.getCurrentInviteCode() : null;
      isPrivate = await globalThis.isPrivateInstance(inviteCode);
    }
  }

  const trigger = document.getElementById("ui-daily-rewards-trigger");
  if (!trigger) return;

  if (isPrivate) {
    console.log('[DailyRewards] Private instance - hiding trigger');
    trigger.style.display = "none";
    trigger.classList.add("off");
    trigger.classList.remove("on");
  } else {
    console.log('[DailyRewards] Public instance - showing trigger');
    if (window.matchMedia("(orientation: landscape)").matches) {
      trigger.style.display = "flex";
    }
    trigger.classList.remove("off");
    trigger.classList.add("on");
  }
}

function onKeyDown(event) {
  if (globalThis.enabledDebugMode && event.key === "`") {
    debugToggle = !debugToggle;
    toggleDebugMenu(debugToggle);
  }
}

function onToggleHudEvent(_event, data) {
  const { enable } = data;
  if (!triggerElement) return;
  triggerElement.classList.toggle("off", !enable);
  triggerElement.classList.toggle("on", !!enable);
  triggerElement.style.display = enable ? "flex" : "none";
  if (enable) {
    fetchRewardsStatus();
  }
}

function onTriggerVisibleEvent(_event, data) {
  if (!triggerElement) return;

  const { visible, reason } = data || {};
  const hideReason = reason ?? "__default__";

  if (visible === false) {
    triggerHiddenReasons.add(hideReason);
  } else if (visible === true) {
    triggerHiddenReasons.delete(hideReason);
  }

  const shouldBeVisible = triggerHiddenReasons.size === 0;
  triggerElement.style.display = shouldBeVisible ? "flex" : "none";
  triggerElement.classList.toggle("off", !shouldBeVisible);
  triggerElement.classList.toggle("on", shouldBeVisible);
}


function toggleDebugMenu(show) {
  if (debugMenu) {
    debugMenu.style.display = show ? "block" : "none";
    if (show) {
      updateDebugStatus();
    }
  }
}

function showDailyRewards(event = undefined, data = undefined) {

  let parent = data?.parent;
  setMode(data?.mode ?? "default");
  if (!parent) parent = container;
  if (dailyRewardsWindow.parentNode !== parent) parent.appendChild(dailyRewardsWindow);

  container.style.display = "flex";
  if (triggerElement) {
    triggerElement.style.display = "none";
  }

  if (currentMode === 'default') EventBus.instance.send("teleport-buttons:visible", { visible: false });
  if (inputManager) {
    inputManager.pause();
  }
  globalThis.canInteract = false;
  globalThis.blockHotbarKeys = true;
  globalThis.blockItem = true;
  EventBus.instance.send("touchControls:disable");

  if (openAudio) {
    openAudio.play();
  }
  if (timerText) {
    timerText.textContent = "--";
  }
  fetchRewardsStatus();
}

function setMode(mode) {
  if (currentMode === mode) return;

  currentMode = mode;
  dailyRewardsWindow.dataset.mode = mode;
  header.dataset.mode = mode;
  headerContent.dataset.mode = mode;
  body.dataset.mode = mode;
  closeBtn.dataset.mode = mode;
}

function hideDailyRewards() {
  cleanupDualRewardIntervals();
  container.style.display = "none";
  if (triggerElement) {
    triggerElement.style.display = "flex";
  }

  EventBus.instance.send("teleport-buttons:visible", { visible: true });
  if (inputManager) {
    inputManager.resume();
  }
  globalThis.canInteract = true;
  globalThis.blockHotbarKeys = false;
  globalThis.blockItem = false;
  EventBus.instance.send("touchControls:enable");

  if (closeAudio) {
    closeAudio.play();
  }
}

function fetchRewardsStatus() {
  clearStatusFetchTimer();

  if (!player?.userData) {
    scheduleRewardsStatusFetch();
    return;
  }

  player.userData.sendWsMessage("api:dailyRewards:getStatus", {}, (response) =>
    onRewardsStatusReceived(response)
  );
}

function scheduleRewardsStatusFetch(delay = CONSTANTS.STATUS_RETRY_DELAY_MS) {
  clearStatusFetchTimer();
  statusFetchTimeoutId = setTimeout(() => {
    statusFetchTimeoutId = null;
    fetchRewardsStatus();
  }, delay);
}

function clearStatusFetchTimer() {
  if (statusFetchTimeoutId !== null) {
    clearTimeout(statusFetchTimeoutId);
    statusFetchTimeoutId = null;
  }
}

function onRewardsStatusReceived(response) {
  if (response.success) {
    clearStatusFetchTimer();
    rewardsStatus = response.data;
    updateUI();
    updateTriggerButton();
    scheduleRewardsStatusFetch(CONSTANTS.STATUS_POLL_INTERVAL_MS);
  } else {
    console.error("Failed to fetch daily rewards status:", response.message);
    scheduleRewardsStatusFetch();
  }
}

function updateTriggerButton() {
  /*const triggerIcon = triggerElement?.querySelector(".trigger-icon");

  if (hasClaimableReward(rewardsStatus)) {
    triggerBtn.classList.add("has-reward");
    if (triggerIcon) {
      const iconUrl = resolveAssetUrl("images/icons/ico_HUD_claimablerewards.png");
      triggerIcon.src = iconUrl;
    }
  } else {
    triggerBtn.classList.remove("has-reward");
    if (triggerIcon) {
      const iconUrl = resolveAssetUrl("images/icons/ico_HUD_claimedrewards.png");
      triggerIcon.src = iconUrl;
    }
  }*/

  if (hasClaimableReward(rewardsStatus)) {
    EventBus.instance.send('toggle-exclamation-icon', { tab: 'dailyRewards', enable: true });
  } else {
    EventBus.instance.send('toggle-exclamation-icon', { tab: 'dailyRewards', enable: false });
  }
}

function hasClaimableReward(status) {
  if (!status) {
    return false;
  }

  if (!status.canClaim) {
    return false;
  }

  const currentDay = status.currentDayOfWeek;
  const claimedToday = Array.isArray(status.claimedDays)
    ? status.claimedDays.includes(currentDay)
    : false;
  const missedToday = Array.isArray(status.missedDays)
    ? status.missedDays.includes(currentDay)
    : false;

  return !claimedToday && !missedToday;
}

function updateUI() {
  if (!rewardsStatus) return;

  updateRewardsGrid();
  updateClaimButton();
  updateTimer();
}

function createOverlay(type) {
  const overlay = document.createElement("div");
  overlay.className = `reward-overlay ${type}`;
  if (type === "claimed") {
    overlay.innerHTML = indicatorClaimedOverlay;
    const svg = overlay.querySelector("svg");
    if (svg) {
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "100%");
    }
  } else {
    overlay.style.background = "rgba(31, 23, 20, 0.75)";
  }
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.borderRadius = "inherit";
  return overlay;
}

function getDayStatus(index) {
  const isClaimed = rewardsStatus.claimedDays.includes(index);
  const isMissed = rewardsStatus.missedDays.includes(index);
  const isCurrentDay = rewardsStatus.currentDayOfWeek === index && !isClaimed && !isMissed;

  return { isClaimed, isMissed, isCurrentDay };
}

function updateRewardsGrid() {
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  cleanupDualRewardIntervals();
  rewardsGrid.innerHTML = "";

  const fragment = document.createDocumentFragment();

  DAYS.forEach((day, index) => {
    const reward = rewardsStatus.rewards?.[index];
    const { isClaimed, isMissed, isCurrentDay } = getDayStatus(index);

    const rewardItem = createRewardItem(day, index, reward, isCurrentDay, isClaimed, isMissed);
    fragment.appendChild(rewardItem);
  });

  rewardsGrid.appendChild(fragment);
}

function createRewardItem(day, dayIndex, reward, isCurrentDay, isClaimed, isMissed) {
  const rewardItem = document.createElement("div");
  rewardItem.className = "reward-item";

  if (dayIndex === 6) rewardItem.classList.add("sunday");
  if (isCurrentDay) rewardItem.classList.add("current-day");

  if (reward?.type === "egg") {
    if (reward.rarity === "rare") rewardItem.classList.add("rare-egg");
    else if (reward.rarity === "legendary") rewardItem.classList.add("legendary-egg");
  }

  const rewardDay = document.createElement("div");
  rewardDay.className = `reward-day${isCurrentDay ? " current-day" : ""}`;
  rewardDay.textContent = day;

  const rewardBody = document.createElement("div");
  rewardBody.className = "reward-body";

  if (reward?.type === "dual" && reward.rewards?.length >= 2) {
    createDualRewardBody(rewardBody, reward.rewards);
  } else {
    createSingleRewardBody(rewardBody, reward);
  }

  rewardItem.appendChild(rewardDay);
  rewardItem.appendChild(rewardBody);

  if (isClaimed) {
    rewardItem.appendChild(createOverlay("claimed"));
  } else if (isMissed) {
    rewardItem.appendChild(createOverlay("disabled"));
  }

  return rewardItem;
}

function createSingleRewardBody(rewardBody, reward) {
  const iconWrapper = document.createElement("div");
  iconWrapper.className = "icon-wrapper";

  const containerEl = document.createElement("div");
  containerEl.className = "container";

  const iconEl = document.createElement("div");
  iconEl.className = "icon";

  const visuals = getRewardVisuals(reward);

  if (visuals.container) {
    const containerSrc = resolveAssetUrl(visuals.container);
    const containerImg = document.createElement("img");
    containerImg.crossOrigin = "anonymous";
    containerImg.src = containerSrc;
    containerImg.alt = visuals.name ? `${visuals.name} frame` : "Reward frame";
    containerImg.onerror = () =>
      console.error(
        `[DailyRewards] Failed to load container: ${containerSrc}`
      );
    containerEl.appendChild(containerImg);
    containerEl.style.display = "flex";
  } else {
    containerEl.style.display = "none";
  }

  if (visuals.icon) {
    const iconSrc = resolveAssetUrl(visuals.icon);
    const iconImg = document.createElement("img");
    iconImg.crossOrigin = "anonymous";
    iconImg.src = iconSrc;
    iconImg.alt = visuals.name || reward?.name || "Reward icon";
    iconImg.onerror = () =>
      console.error(`[DailyRewards] Failed to load icon: ${iconSrc}`);
    iconEl.appendChild(iconImg);
    iconEl.style.display = "flex";

    if (reward?.type === "playcoin") {
      iconEl.classList.add("playcoin");
    } else if (reward?.type === "egg") {
      iconEl.classList.add("egg");
    } else if (reward?.type === "tool") {
      iconEl.classList.add("tool");
    }
  } else {
    iconEl.style.display = "none";
  }

  iconWrapper.appendChild(containerEl);
  iconWrapper.appendChild(iconEl);

  const rewardAmount = document.createElement("div");
  rewardAmount.className = "reward-amount";
  rewardAmount.textContent = formatRewardText(reward);

  rewardBody.appendChild(iconWrapper);
  rewardBody.appendChild(rewardAmount);
}

const dualRewardIntervals = new Map();
const DUAL_REWARD_SWAP_INTERVAL_MS = 5000;

function createDualRewardBody(rewardBody, rewards) {
  const [reward1, reward2] = rewards;

  const reward1Display = createDualRewardDisplay(reward1, "1");
  const reward2Display = createDualRewardDisplay(reward2, "0");

  Object.assign(rewardBody.style, { position: "relative" });
  rewardBody.append(reward1Display, reward2Display);

  let showingFirst = true;
  const intervalId = setInterval(() => {
    reward1Display.style.opacity = showingFirst ? "0" : "1";
    reward2Display.style.opacity = showingFirst ? "1" : "0";
    showingFirst = !showingFirst;
  }, DUAL_REWARD_SWAP_INTERVAL_MS);

  dualRewardIntervals.set(rewardBody, intervalId);
}

function createDualRewardDisplay(reward, initialOpacity) {
  const display = document.createElement("div");
  display.className = "dual-reward-display";
  Object.assign(display.style, {
    transition: "opacity 1s ease-in-out",
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: initialOpacity
  });
  createSingleRewardBody(display, reward);
  return display;
}

function cleanupDualRewardIntervals() {
  dualRewardIntervals.forEach(intervalId => clearInterval(intervalId));
  dualRewardIntervals.clear();
}

function updateClaimButton() {
  if (rewardsStatus.canClaim) {
    claimBtn.classList.remove("disabled");
  } else {
    claimBtn.classList.add("disabled");
  }
}

function updateTimer() {
  if (!rewardsStatus?.nextRewardTime || rewardsStatus.canClaim) {
    timerText.textContent = "0h 0m 0s";
    return;
  }

  const diff = new Date(rewardsStatus.nextRewardTime) - new Date();

  if (diff <= 0) {
    timerText.textContent = "0h 0m 0s";
    return;
  }

  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  timerText.textContent = `${hours}h ${minutes}m ${seconds}s`;
}

function claimReward() {
  if (!rewardsStatus || !rewardsStatus.canClaim) {
    return;
  }

  player.userData.sendWsMessage("api:dailyRewards:claim", {}, (response) =>
    onRewardClaimed(response)
  );
}

function onRewardClaimed(response) {
  if (!response.success) {
    if (response.code === "INVENTORY_FULL") {
      player.userData.announceFullInventory?.();
    }
    console.error("Failed to claim reward:", response.message);
    return;
  }

  const { reward, userData, inventory } = response.data;

  if (userData && globalThis.userModel) {
    Object.assign(globalThis.userModel, {
      playcoins: userData.playcoins,
      playcash: userData.playcash
    });
  }

  if (inventory) {
    globalThis.updateUserWholeInventory(inventory);
  } else {
    player.userData.sendWsMessage("api:inventory:get", {}, (inventoryResponse) => {
      if (inventoryResponse.success && inventoryResponse.data) {
        globalThis.updateUserWholeInventory(inventoryResponse.data);
      }
    });
  }

  hideDailyRewards();
  scheduleRewardNotifications(reward);

  fetchRewardsStatus();
  EventBus.instance.send("update-currency");
}

function scheduleRewardNotifications(reward) {
  if (!reward) return;

  const rewardsToNotify = reward.type === "dual" && reward.rewards?.length
    ? reward.rewards
    : [reward];

  setTimeout(() => {
    rewardsToNotify.forEach((singleReward, index) => {
      setTimeout(() => showRewardNotification(singleReward), index * 200);
    });
  }, CONSTANTS.NOTIFICATION_DELAY_MS);
}

const EGG_ID_MAP = {
  common: "egg0001",
  uncommon: "egg0002",
  rare: "egg0003",
  legendary: "egg0004"
};

function showRewardNotification(reward) {
  const visuals = getRewardVisuals(reward);
  const rewardText = formatRewardText(reward);
  const actualAmount = reward.amount || 1;

  const itemId = reward.type === "egg"
    ? EGG_ID_MAP[reward.rarity] || EGG_ID_MAP.common
    : reward.itemId?.toLowerCase();

  EventBus.instance.send("show-item-get-notif", {
    id: itemId,
    source: undefined,
    icon: visuals.icon ? resolveAssetUrl(visuals.icon) : undefined,
    container: visuals.container ? resolveAssetUrl(visuals.container) : undefined,
    item: rewardText,
    count: actualAmount,
  });
}

function startGameLoop() {
  gameLoopId = "daily-rewards-timer";
  globalThis.gameLoops.set(gameLoopId, () => {
    if (container.style.display === "flex") {
      updateTimer();
    }
  });
}

function stopGameLoop() {
  if (gameLoopId) {
    globalThis.gameLoops.delete(gameLoopId);
  }
}

function detachUI() {
  cleanupDualRewardIntervals();

  const triggerStyleTag = document.querySelector("#daily-rewards-trigger-style");
  if (triggerStyleTag) {
    triggerStyleTag.remove();
  }

  const modalStyleTag = document.querySelector("#daily-rewards-modal-style");
  if (modalStyleTag) {
    modalStyleTag.remove();
  }

  if (triggerElement && triggerElement.parentNode) {
    triggerElement.parentNode.removeChild(triggerElement);
  }

  if (container && container.parentNode) {
    container.parentNode.removeChild(container);
  }

  if (debugMenu && debugMenu.parentNode) {
    debugMenu.parentNode.removeChild(debugMenu);
  }
}

function updateDebugStatus() {
  const statusEl = document.querySelector("#debug-status");
  if (statusEl && rewardsStatus) {
    statusEl.textContent = JSON.stringify(rewardsStatus, null, 2);
  }
}

function sendDebugAction(endpoint, params = {}) {
  player.userData.sendWsMessage(endpoint, params, () => {
    fetchRewardsStatus();
    updateDebugStatus();
  });
}

function debugSetTier(tier) {
  sendDebugAction("api:dailyRewards:debug:setTier", { tier });
}

function debugAdjustDay(days) {
  sendDebugAction("api:dailyRewards:debug:adjustDay", { days });
}

function debugClaimToDay() {
  const day = parseInt(debugButtons.dayInput?.value || "0");

  if (day < CONSTANTS.MIN_DEBUG_DAY || day > CONSTANTS.MAX_DEBUG_DAY) {
    return;
  }

  sendDebugAction("api:dailyRewards:debug:claimToDay", { day });
}

function debugMissToDay() {
  const day = parseInt(debugButtons.dayInput?.value || "0");

  if (day < CONSTANTS.MIN_DEBUG_DAY || day > CONSTANTS.MAX_DEBUG_DAY) {
    return;
  }

  sendDebugAction("api:dailyRewards:debug:missToDay", { day });
}

function debugResetStreak() {
  sendDebugAction("api:dailyRewards:debug:resetStreak");
}
