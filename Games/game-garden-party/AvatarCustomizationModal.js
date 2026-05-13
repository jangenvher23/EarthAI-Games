const avatarCustomizationStyle = `

#ui-avatar-customization {
  display: flex;
  position: absolute;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

@media (orientation: portrait) {
  .customization-area {
    left: auto !important;
    right: var(--panel-right) !important;
    transform-origin: right top !important;
  }
}

.avatar-customization {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  letter-spacing: 1.5px;
  pointer-events: all;
  color: var(--brown-100);
  -webkit-text-stroke: 5px #342013;
  paint-order: stroke fill;
  font-weight: 700;
  line-height: 100%;

  .header {
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    position: absolute;
    top: 64px;
    left: 50%;
    transform: translateX(-50%);
    width: 472px;
    height: 112px;
    font-size: 40px;
    box-shadow: 0px 4px 0px 0px #1f171440;
    background: #824f2f;
    border: 2px solid var(--Shops-Brown-700, #4e2f1c);
    font-family: var(--default-font-family);
    border-radius: 20px;
    transform-origin: right top;
  }

  .customization-area {
    position: absolute;
    display: flex;
    flex-direction: column;
    row-gap: 12px;
    top: 50%;
    transform: translateY(-50%);
    left: 98px;
    width: 420px;
    height: 964px;

    .tabs-area {
      display: flex;
      flex-direction: row;
      width: 100%;
      height: 120px;
      column-gap: 12px;

      .tab {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 96px;
        height: 96px;
        background: #291f1b;
        border: 4px solid var(--Neutral-100, #f7f0e7);
        box-shadow: 0px 4px 0px 2px #1f171440;
        backdrop-filter: blur(12px);
        border-radius: 20px;
        fill: #f7f0e7;
        cursor: pointer;
        box-sizing: border-box;
      }

      .tab-icon {
        width: 76px;
        height: 76px;
      }

      .tab.ai {
        background: linear-gradient(180deg, #a354e6 0%, #4e6af5 100%);
        border: 1.6px solid var(--Primary-Purple-700, #3e1799);
      }

      .tab.active {
        border: 4px solid var(--Yellow-500, #ffc222);
        fill: #ffc222;
      }

      .randomize-button {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 96px;
        height: 96px;
        border-radius: 24px;
        background: linear-gradient(0deg, #1a7498 0%, #239acb 30%, #2cc1fe 75%);
        border: 4px solid var(--Blue-600, #239acb);
        border-bottom: none;
        box-shadow: 0px 6px 0px 0px #1f171440, 0px -8px 0px 0px #1a7498 inset;
        cursor: pointer;

        .randomize-icon {
          width: 84px;
          height: 84px;
        }
      }

      .randomize-button.disabled {
        opacity: 50%;
        cursor: auto;
      }
    }

    .customization-panel {
      display: flex;
      flex-direction: column;
      background: #1f1714b2;
      border: 2px solid var(--Dark-600, #291f1b);
      box-shadow: 0px 4px 0px 2px #1f171440;
      backdrop-filter: blur(12px);
      width: 100%;
      height: 832px;
      border-radius: 20px;
      align-items: center;
      padding: 32px;
      box-sizing: border-box;

      .customization-content {
        display: flex;
        flex-direction: column;
        row-gap: 8px;
        width: auto;
        height: 100%;
        overflow-x: hidden;
        overflow-y: scroll;

        .ai-prompting {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 536px;
          -webkit-text-stroke: 0px transparent;
          paint-order: normal;
          row-gap: 52px;

          .prompt-area {
            display: flex;
            flex-direction: column;
            row-gap: 4px;
          }

          .label {
            display: flex;
            font-size: 24px;
            font-family: var(--ai-font-family);
            font-weight: 400;
            color: #161519;
            height: 30px;
            align-items: center;
          }

          .prompt-field-wrapper {
            position: relative;
            display: flex;
            width: 100%;
            height: 338px;
          }

          .prompt-field {
            color: #161519;
            background: #f7f0e71a;
            width: 100%;
            height: 100%;
            resize: none;
            border-radius: 8px;
            font-size: 24px;
            line-height: 100%;
            font-family: var(--ai-font-family);
            box-sizing: border-box;
            padding: 12px 12px 12px 12px;
            border: none;
            border: 2px solid var(--Neutral-200, #c9c7cf);
          }

          .prompt-field::placeholder {
            color: #161519;
            opacity: 0.5;
          }

          .suggestions {
            display: flex;
            flex-direction: column;
            row-gap: 8px;
            width: 331px;
            height: 112px;

            .suggestion {
              display: flex;
              flex-direction: row;
              box-sizing: border-box;
              padding: 11px 7px;
              border: 1px solid #4e6af5;
              border-radius: 20px;
              justify-content: flex-start;
              align-items: center;
              width: fit-content;
              column-gap: 2px;
              cursor: pointer;
              line-height: 100%;

              .icon {
                width: 36px;
                height: 36px;
                fill: #4e6af5;
              }

              .text {
                font-family: var(--ai-font-family);
                color: #4e6af5;
                font-weight: 700;
                font-size: 24px;
              }
            }
          }
        }

        .create-ai-btn {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 136px;
          background: linear-gradient(180deg, #a354e6 0%, #4e6af5 100%);
          border-radius: 20px;
          box-shadow: 0px 4px 0px 2px #1f171440;
          cursor: pointer;

          .main-text {
            display: flex;
            flex-direction: row;
            justify-content: center;
            align-items: center;
            height: 45px;

            .text {
              display: flex;
              align-items: center;
              font-family: var(--ai-font-family);
              font-weight: 900;
              font-size: 28px;
              width: 100%;
              height: 100%;
              -webkit-text-stroke: 5px #161519;
            }

            .icon {
              width: 36px;
              height: 36px;
              fill: #f8f6fe;
              stroke: #161519;
              stroke-width: 16px;
            }
          }

          .price-text {
            display: flex;
            align-items: center;
            font-family: var(--ai-font-family);
            font-weight: 900;
            font-size: 48px;
            height: 60px;
            -webkit-text-stroke: 5px #161519;
          }
        }
      }

      #ai-customization {
        justify-content: space-between;
      }

      .customization-content.disabled {
        opacity: 0.5;
        cursor: auto;
      }

      .customization-content.active {
        display: flex;
      }

      .customization-content.inactive {
        display: none;
      }

      .customization-option {
        display: flex;
        flex-direction: column;
        width: 416px;
        height: fit-content;
        align-items: center;

        .option-selector {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-direction: row;
          column-gap: 12px;
          width: 100%;
          height: fit-content;

          .option-box {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 128px;
            height: 88px;
            border: 2px solid var(--Shops-Brown-700, #4e2f1c);
            border-radius: 20px;
          }

          .icon-box {
            background: var(--Shops-Brown-100, #e6dcd5);

            .option-icon {
              width: 72px;
              height: 72px;
            }
          }

          .color-box {
            width: 56px !important;
            height: 56px !important;
          }

          .color-middle {
            border: 8px solid var(--Yellow-500, #ffc222);
          }

          .arrow {
            width: 88px;
            height: 88px;
            transform-origin: center center;
            cursor: pointer;
          }

          .left {
            transform: scaleX(-1);
          }
        }

        .option-name {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 29px;
          font-size: 24px;
          font-family: var(--default-font-family);
          text-align: center;
        }
      }

      .customization-option.disabled {
        .arrow {
          cursor: auto;
          opacity: 50%;
        }
      }

      .customization-option.off {
        display: none;
      }
    }

    .customization-panel.ai {
      background: var(--Neutral-Light, #f8f6fe);
      border: 1px solid var(--Primary-Purple-100, #cfd3ff);
    }
  }

  .play-button {
    position: absolute;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 24px;
    font-family: var(--default-font-family);
    width: 600px;
    height: 96px;
    font-size: 36px;
    box-sizing: border-box;
    background: linear-gradient(0deg, #1a7498 0%, #239acb 30%, #2cc1fe 75%);
    border: 4px solid #239acb;
    border-bottom: none;
    box-shadow: 0px 6px 0px 0px #1f171440, 0px -8px 0px 0px #1a7498 inset;
    -webkit-text-stroke: 5px #1a7498;
    transform-origin: right bottom;
    left: 50%;
    transform: translateX(-50%);
    bottom: 64px;
    cursor: pointer;
  }
  
  #head-customization #hair-color,
  #head-customization #skin-color,
  #body-customization #shirt-color .option-selector,
  #body-customization #overalls-color .option-selector,
  #body-customization #boots-color .option-selector {
    transform: scale(0.8);
  }
  
  hr.divider {
  width: 80%;
  height: 1px;
  align-self: auto;
  border-top: 1px solid #5C524E;
  }
}
`;

const avatarCustomizationHtml = `
  <div id="avatar-customization" class="avatar-customization">
    <span class="header">Choose Your Look</span>
    <section class="customization-area">
      <section class="tabs-area">
        <div id="ai-tab" class="tab ai inactive" style="order: 3;">
          <svg class="tab-icon" viewBox="0 0 128 128" fill="none">
            <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"></path>
            <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"></path>
          </svg>
        </div>
        <div id="head-tab" class="tab active" style="order: 1;">
          <svg class="tab-icon" viewBox="0 0 144 144">
            <g filter="url(#filter0_d_1332_23807)">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M72.5627 7.875C102.8 7.87514 126.133 35.4078 122.189 66.4326L118.646 94.2979C117.179 105.835 108.867 117.942 100.826 125.62C92.7862 133.298 78.5417 136.125 72.5627 136.125C66.584 136.125 52.3384 133.298 44.2981 125.62C36.2579 117.942 27.9456 105.835 26.4788 94.2979L22.9358 66.4326C18.9912 35.4078 42.3251 7.875 72.5627 7.875ZM88.4797 99.4375C87.5793 98.7276 86.3831 98.8277 85.5569 99.3711C85.4758 99.4244 85.3913 99.4786 85.3039 99.5332C81.5405 101.759 77.2083 102.254 72.5627 102.286C67.9165 102.254 63.5834 101.76 59.8196 99.5332C59.7328 99.4789 59.6492 99.4251 59.5686 99.3721C58.7425 98.8282 57.5465 98.7274 56.6457 99.4375C55.785 100.116 55.4371 101.433 56.2131 102.444C56.4089 102.699 56.6093 102.936 56.801 103.152L56.8205 103.174L56.842 103.195C60.9556 107.662 67.1414 109.247 72.5598 109.238C72.5639 109.238 72.5684 109.236 72.5725 109.236C77.9891 109.243 84.1716 107.661 88.2834 103.195L88.3049 103.174L88.3245 103.152C88.5162 102.936 88.7166 102.699 88.9123 102.444C89.6883 101.433 89.3405 100.116 88.4797 99.4375ZM50.9377 66.6133C48.7631 66.6133 47.0002 68.3762 47.0002 70.5508V78.4258C47.0002 80.6004 48.7631 82.3633 50.9377 82.3633C53.1122 82.3632 54.8752 80.6003 54.8752 78.4258V70.5508C54.8752 68.3762 53.1122 66.6134 50.9377 66.6133ZM94.1877 66.6133C92.0131 66.6133 90.2502 68.3762 90.2502 70.5508V78.4258C90.2502 80.6004 92.0131 82.3633 94.1877 82.3633C96.3623 82.3632 98.1252 80.6003 98.1252 78.4258V70.5508C98.1252 68.3762 96.3623 66.6134 94.1877 66.6133ZM58.7385 49.2148C55.1712 48.9884 49.5408 48.7855 46.3752 49.4668C42.3373 50.3359 38.5644 53.449 37.3811 54.499C37.1325 54.7197 37.0002 55.0358 37.0002 55.3682C37.0003 56.1841 37.7839 56.7811 38.5774 56.5908C40.5717 56.1126 44.141 55.3858 47.4163 55.3857C50.2037 55.3857 54.5633 55.9117 57.7903 56.3633C59.9987 56.6723 62.0002 54.9702 62.0002 52.7402C62.0001 50.8831 60.592 49.3325 58.7385 49.2148ZM98.6252 49.4668C95.4596 48.7854 89.8284 48.9884 86.261 49.2148C84.4075 49.3325 83.0004 50.8831 83.0002 52.7402C83.0002 54.9701 85.0009 56.6722 87.2092 56.3633C90.4362 55.9117 94.7957 55.3858 97.5832 55.3857C100.859 55.3857 104.429 56.1126 106.423 56.5908C107.216 56.781 108 56.184 108 55.3682C108 55.0357 107.867 54.7197 107.618 54.499C106.435 53.449 102.663 50.3359 98.6252 49.4668Z"></path>
              <path d="M9.125 70.1743C10.4667 68.6992 12.9692 68.0658 15.9004 68.2886L19.6328 97.3843C19.8556 99.1212 20.2164 100.869 20.6953 102.616C10.1766 97.3142 5.6875 87.9276 5.6875 83.853C5.68754 79.0215 6.33082 73.2469 9.125 70.1743Z"></path>
              <path d="M129.229 68.2544C131.887 68.1627 134.13 68.8067 135.375 70.1753C138.169 73.248 138.812 79.0224 138.812 83.854C138.812 87.8336 134.53 96.8798 124.53 102.239C124.959 100.618 125.285 98.9963 125.492 97.3843L129.229 68.2544Z"></path>
            </g>
            <defs>
              <filter id="filter0_d_1332_23807" x="0" y="0" width="144" height="146" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix>
                <feOffset dy="2"></feOffset>
                <feComposite in2="hardAlpha" operator="out"></feComposite>
                <feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"></feColorMatrix>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1332_23807"></feBlend>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1332_23807" result="shape"></feBlend>
              </filter>
            </defs>
          </svg>
        </div>
        <div id="body-tab" class="tab inactive" style="order: 2;">
          <svg class="tab-icon" viewBox="0 0 144 144">
            <g clip-path="url(#clip0_1332_23825)">
              <path d="M90.1025 80.0049C90.6067 80.0562 91 80.4823 91 81V90C91 99.9411 82.9411 108 73 108C63.0589 108 55 99.9411 55 90V81C55 80.4477 55.4477 80 56 80H90L90.1025 80.0049Z"></path>
              <path fill-rule="evenodd" clip-rule="evenodd" d="M86.3281 45C85.7849 48.5441 86.1132 52.2702 87.7842 55.5596C89.6032 59.1403 92.9152 61.9035 97.2451 62.667C100.664 63.2697 103.695 62.5997 106.218 61.127C105.738 70.9176 107.063 84.0476 113.777 103.567C113.922 103.991 114 108.101 114 108.546V115.433C114 117.71 112.071 119.556 109.692 119.556C109.692 119.556 86.7198 122 72 122C57.2802 122 34.3076 119.556 34.3076 119.556C31.9286 119.556 30.0001 117.71 30 115.433V108.546C30 108.101 30.078 103.991 30.2227 103.567C37.3359 82.8887 38.3996 69.3812 37.6777 59.418C40.5675 62.0195 44.4335 63.4692 48.9834 62.667C53.3133 61.9035 56.6253 59.1403 58.4443 55.5596C60.1153 52.2702 60.4436 48.5441 59.9004 45H86.3281ZM56 74C52.134 74 49 77.134 49 81V90C49 103.255 59.7452 114 73 114C86.2548 114 97 103.255 97 90V81C97 77.134 93.866 74 90 74H56Z"></path>
              <path d="M51.9443 45.9062C52.7929 50.7185 50.858 54.2125 47.5947 54.7881L47.2881 54.832C44.1237 55.2002 40.949 52.6521 40.127 47.9902C40.1211 47.9634 39.8859 46.8876 39.5137 45.166C39.8985 45.0579 40.3073 45 40.7334 45H51.7471C51.8701 45.5652 51.9404 45.8885 51.9443 45.9062Z"></path>
              <path d="M103.267 45C104.547 45 105.67 45.526 106.458 46.3496C106.237 47.3677 106.106 47.9702 106.102 47.9902C105.28 52.6521 102.105 55.2002 98.9404 54.832L98.6338 54.7881C95.3706 54.2125 93.4356 50.7185 94.2842 45.9062C94.2881 45.8885 94.3585 45.5652 94.4814 45H103.267Z"></path>
              <path d="M35 130.469C35 128.085 37.0625 126.225 39.4348 126.46C46.8852 127.2 62.1617 128.571 73 128.571C83.8383 128.571 99.1148 127.2 106.565 126.46C108.938 126.225 111 128.085 111 130.469V137.848C111 139.886 109.477 141.596 107.449 141.8C100.387 142.512 84.2869 144 73 144C61.713 144 45.613 142.512 38.5507 141.8C36.5227 141.596 35 139.886 35 137.848V130.469Z"></path>
              <path d="M33.3049 8.30248C33.0672 6.95481 33.7069 5.78053 34.6443 5.79944C35.9263 5.8253 37.6431 5.80387 38.9172 5.5792C40.1914 5.35452 41.812 4.7875 43.0079 4.32471C43.8822 3.98636 44.8849 4.87103 45.1226 6.2187C45.1226 6.2187 45.3428 12.81 46.6791 20.3888C48.0155 27.9676 51.9443 45.9062 51.9443 45.9062C52.7929 50.7185 50.858 54.2125 47.5947 54.7881C44.3314 55.3635 40.9755 52.8026 40.127 47.9902C40.127 47.9902 36.1977 30.0514 34.8614 22.4726C33.525 14.8938 33.3049 8.30248 33.3049 8.30248Z"></path>
              <path d="M112.924 8.30248C113.161 6.95481 112.522 5.78053 111.584 5.79944C110.302 5.8253 108.585 5.80387 107.311 5.5792C106.037 5.35452 104.417 4.7875 103.221 4.32471C102.346 3.98636 101.344 4.87103 101.106 6.2187C101.106 6.2187 100.886 12.81 99.5494 20.3888C98.2131 27.9676 94.2842 45.9062 94.2842 45.9062C93.4356 50.7185 95.3706 54.2125 98.6338 54.7881C101.897 55.3635 105.253 52.8026 106.102 47.9902C106.102 47.9902 110.031 30.0514 111.367 22.4726C112.703 14.8938 112.924 8.30248 112.924 8.30248Z"></path>
            </g>
            <defs>
              <clipPath id="clip0_1332_23825">
                <rect width="144" height="144" fill="white"></rect>
              </clipPath>
            </defs>
          </svg>
        </div>

        <div class="randomize-button" style="order: 4;">
          <svg class="randomize-icon" viewBox="0 0 128 128" fill="none">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M59.8253 13.1203C62.4086 11.6266 65.5914 11.6266 68.1747 13.1203L106.825 35.4691C109.408 36.9627 111 39.7231 111 42.7104V87.4089C111 90.3964 109.409 93.1575 106.825 94.6513L68.6201 116.742V78.6395C68.6202 70.7973 72.7975 63.5507 79.5787 59.6297L104.665 45.1245C106.661 43.9698 107.345 41.4119 106.192 39.4123C105.832 38.7876 105.334 38.2913 104.76 37.9393C104.665 37.8808 104.567 37.8264 104.468 37.776C104.139 37.6091 103.79 37.4859 103.43 37.4106C103.31 37.3854 103.189 37.3649 103.066 37.3503C102.867 37.3266 102.666 37.3175 102.464 37.3228C101.791 37.3403 101.113 37.5215 100.489 37.8822L64.3353 58.7875L64.2803 58.81C64.2422 58.8201 64.2022 58.8202 64.1641 58.81C64.1455 58.805 64.1272 58.7974 64.1101 58.7875L27.9565 37.8822C27.3325 37.5214 26.6534 37.3402 25.9803 37.3228H25.7785C25.7115 37.3243 25.6444 37.3272 25.5777 37.332C25.3772 37.3462 25.1782 37.3751 24.9825 37.4177C24.8519 37.4461 24.7225 37.48 24.5952 37.5208C24.5314 37.5412 24.4683 37.5637 24.4056 37.5872C24.218 37.6573 24.0348 37.7404 23.8583 37.8372C23.505 38.031 23.1772 38.2778 22.888 38.5732C22.7915 38.6718 22.6993 38.7762 22.6118 38.8856C22.4809 39.0492 22.3609 39.2252 22.253 39.4123C21.8209 40.1619 21.646 40.9906 21.7027 41.7937C21.7168 41.9948 21.7457 42.1946 21.7883 42.3909C21.8024 42.4561 21.8179 42.5214 21.8351 42.5859C21.8697 42.7148 21.9108 42.8424 21.9575 42.9676C22.0042 43.0929 22.0568 43.2166 22.1154 43.3372C22.4673 44.0613 23.0322 44.6915 23.7808 45.1245L48.8657 59.6297C55.6469 63.5507 59.8252 70.7973 59.8253 78.6395V117L21.1747 94.6513C18.5914 93.1575 17 90.3964 17 87.4089V42.7104C17.0002 39.7231 18.5915 36.9627 21.1747 35.4691L59.8253 13.1203ZM57.5402 98.5057C56.675 93.9694 54.2441 90.6226 50.8471 91.2725C47.4504 91.9227 45.3986 96.1266 46.2637 100.663C47.1288 105.199 49.5588 108.546 52.9558 107.896C56.3526 107.246 58.4053 103.042 57.5402 98.5057ZM103.244 76.6388C99.8469 75.9891 97.4168 79.3358 96.5516 83.8719C95.6865 88.4081 97.7391 92.6121 101.136 93.262C104.533 93.9119 106.963 90.5651 107.828 86.0288C108.693 81.4926 106.641 77.2886 103.244 76.6388ZM43.9725 78.6456C43.1073 74.1093 40.6763 70.7625 37.2793 71.4124C33.8826 72.0626 31.8309 76.2665 32.6959 80.8025C33.5611 85.3387 35.991 88.6855 39.388 88.0357C42.7849 87.3856 44.8376 83.1817 43.9725 78.6456ZM80.283 65.1408C76.8861 64.4911 74.456 67.8378 73.5908 72.374C72.7257 76.9101 74.7783 81.1142 78.1752 81.764C81.5722 82.4139 84.0022 79.0671 84.8674 74.5309C85.7325 69.9947 83.6799 65.7907 80.283 65.1408ZM30.5963 58.7855C29.7311 54.2492 27.3012 50.9024 23.9042 51.5523C20.5072 52.2022 18.4547 56.4062 19.3197 60.9424C20.1849 65.4785 22.615 68.8252 26.0119 68.1755C29.4089 67.5257 31.4615 63.3217 30.5963 58.7855ZM64 31.6116C59.3888 31.6116 55.6506 33.4835 55.6506 35.7926C55.6508 38.1017 59.3889 39.9737 64 39.9737C68.6111 39.9737 72.3492 38.1017 72.3494 35.7926C72.3494 33.4835 68.6112 31.6116 64 31.6116Z" fill="#F7F0E7"></path>
          </svg>
        </div>
      </section>
      <section id="customization-section" class="customization-panel ai">
        <div id="head-customization" class="customization-content active">
          <section id="hair-containter">
            <section id="hair-part" class="customization-option">
              <span class="option-name">Hair 1</span>
              <div class="option-selector">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div class="option-box icon-box">
                  <img class="option-icon"></img>
                </div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>
            </section>
            <section id="hair-color" class="customization-option">
              <div class="option-selector">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div id="hair-color-left" class="option-box color-box color-left"></div>
                <div id="hair-color-middle" class="option-box color-box color-middle"></div>
                <div id="hair-color-right" class="option-box color-box color-right"></div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>

            </section>
          </section>
          <hr class="divider" style="display: none !important">
          <section id="glasses-part" class="customization-option" style="display: none !important">
            <span class="option-name">Glasses 1</span>
            <div class="option-selector">
              <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
              </svg>
              <div class="option-box icon-box">
                <img class="option-icon"></img>
              </div>
              <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
              </svg>
            </div>

          </section>
          <hr class="divider">
          <section id="face-container">
            <section id="face-part" class="customization-option">
              <span class="option-name">Face</span>
              <div class="option-selector" style="display: none !important">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div class="option-box icon-box">
                  <img class="option-icon"></img>
                </div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>

            </section>
            <section id="skin-color" class="customization-option">
              <div class="option-selector">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div id="skin-color-left" class="option-box color-box color-left"></div>
                <div id="skin-color-middle" class="option-box color-box color-middle"></div>
                <div id="skin-color-right" class="option-box color-box color-right"></div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>

            </section>
          </section>
          <hr class="divider">
          <section id="beard-part" class="customization-option">
            <span class="option-name">Beard 1</span>
            <div class="option-selector">
              <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
              </svg>
              <div class="option-box icon-box">
                <img class="option-icon"></img>
              </div>
              <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
              </svg>
            </div>

          </section>
        </div>
        <div id="body-customization" class="customization-content inactive">
          <section id="fashion-part" class="customization-option">
            <span class="option-name">Fashion 1</span><div class="option-selector">
              <svg class="arrow left" viewBox="0 0 128 128" fill="none" style="display: none !important">
                <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
              </svg>
              <div class="option-box icon-box">
                <img class="option-icon"></img>
              </div>
              <svg class="arrow right" viewBox="0 0 128 128" fill="none" style="display: none !important">
                <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
              </svg>
            </div>
          </section>
          <section id="outfit-color-container">
            <section id="shirt-color" class="customization-option">
              <span class="option-name">Shirt Color 1</span><div class="option-selector">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div id="shirt-color-left" class="option-box color-box color-left"></div>
                <div id="shirt-color-middle" class="option-box color-box color-middle"></div>
                <div id="shirt-color-right" class="option-box color-box color-right"></div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>
              
            </section>
            <hr class="divider">
            <section id="overalls-color" class="customization-option">
              <span class="option-name">Overalls Color 1</span><div class="option-selector">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div id="overalls-color-left" class="option-box color-box color-left"></div>
                <div id="overalls-color-middle" class="option-box color-box color-middle"></div>
                <div id="overalls-color-right" class="option-box color-box color-right"></div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>
              
            </section>
            <hr class="divider">
            <section id="boots-color" class="customization-option">
              <span class="option-name">Boots Color 1</span><div class="option-selector">
                <svg class="arrow left" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
                <div id="boots-color-left" class="option-box color-box color-left"></div>
                <div id="boots-color-middle" class="option-box color-box color-middle"></div>
                <div id="boots-color-right" class="option-box color-box color-right"></div>
                <svg class="arrow right" viewBox="0 0 128 128" fill="none">
                  <path d="M93.75 80.0943C99.4167 76.819 99.4167 59.6307 93.75 56.3554L42.75 30.8776C37.0833 27.6023 30 31.6964 30 38.2471L30 102.203C30 108.753 37.0833 112.847 42.75 109.572L93.75 80.0943Z" fill="#664E0E"></path>
                  <path d="M92 70.6529C97.3333 67.5737 97.3333 59.8757 92 56.7965L44 29.0837C38.6667 26.0045 32 29.8535 32 36.0119L32 91.4375C32 97.5959 38.6667 101.445 44 98.3658L92 70.6529Z" fill="#FFC222"></path>
                  <path d="M34 36.0118C34.0002 31.3932 39.0001 28.5064 43 30.8156L91.0001 58.5285C95.0001 60.8379 95.0001 66.6116 91.0001 68.921L43 96.6339C39.0001 98.9433 34 96.0564 34 91.4376V36.0118ZM30.0001 91.4376C30.0001 99.1356 38.3334 103.947 45 100.098L93.0001 72.3849C99.6666 68.5359 99.6667 58.9136 93.0001 55.0646L45 27.3517C38.3335 23.5028 30.0002 28.314 30.0001 36.0118V91.4376Z" fill="#997414"></path>
                </svg>
              </div>
            </section>
            <hr class="divider">
          </section>
        </div>
        <div id="ai-customization" class="customization-content inactive">
          <section class="ai-prompting">
            <div class="prompt-area">
              <label class="label">AI Prompt</label>
              <div class="prompt-field-wrapper">
                <textarea class="prompt-field" placeholder="Enter text here..." required=""></textarea>

              </div>
            </div>
            <section class="suggestions">
              <div class="suggestion" data-value="tanned cool dude">
                <svg class="icon" viewBox="0 0 128 128">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"></path>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"></path>
                </svg>
                <span class="text">tanned cool dude</span>
              </div>
              <div class="suggestion" data-value="chill girl with pigtails">
                <svg class="icon" viewBox="0 0 128 128">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"></path>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"></path>
                </svg>
                <span class="text">chill girl with pigtails</span>
              </div>
            </section>
          </section>
          <div class="create-ai-btn">
            <div class="main-text">
              <span class="text">CREATE WITH AI</span>
              <svg class="icon" viewBox="0 0 128 128">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"></path>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"></path>
              </svg>
            </div>
            <span class="price-text">FREE</span>
          </div>
        </div>
      </section>
    </section>
    <span class="play-button">PLAY</span>
  </div>
`

let game;
let inputManager
let player;

let loginFinished = false;
let toggleInput = false;
let isAvaCustOpen = false;

let buttonClickAudio;
let openUiAudio;
let closeAudio;

const right = new THREE.Vector3(1, 0, 0);
this.init = function (_game) {
  game = _game;
	inputManager = game.inputManager;
	player = game.player;
}

// Called when the behavior is added to the target
this.onAdded = function () {
	drawUI();
	setEventListeners();
	loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
	detachUI();
	removeEventListeners();
}

//#region Events
function setEventListeners() {
  EventBus.instance.subscribe("randomize-avatar-customization", randomizeAvatarCustomization);
	EventBus.instance.subscribe("toggle-avatar-customization", onToggleAvatarCustomizationEvent);
  window.addEventListener("orientationchange", onOrientationChange);
}

function removeEventListeners() {
  EventBus.instance.subscribe("randomize-avatar-customization", randomizeAvatarCustomization);
	EventBus.instance.unsubscribe("toggle-avatar-customization", onToggleAvatarCustomizationEvent);
  window.removeEventListener("orientationchange", onOrientationChange);
}

function onToggleAvatarCustomizationEvent(event, data) {
	const { toggle } = data;

	if (toggle && player?.userData.animation?.clip?.name?.toLowerCase().includes("climb")) {
		return;
	}

	toggleAvatarCustomization(toggle)
}
//#endregion

const partsUi = {
  leftArrow: undefined,
  rightArrow: undefined,
  optionIcon: undefined,
  optionName: undefined
}

const colorDirection = {
  left: undefined,
  middle: undefined,
  right: undefined,
}
const colorsUi = {
  leftArrow: undefined,
  rightArrow: undefined,
  optionIcon: {...colorDirection},
  optionName: undefined
}

const avatarCustomizationUi = {
	main: undefined,
	aiTab: undefined,
	headTab: undefined,
	bodyTab: undefined,
  customizationArea: undefined,
	customizationPanel: undefined,
	headCustomization: {
		main: undefined,
		hairPart: {...partsUi},
		hairColor: structuredClone(colorsUi),
		facePart: {...partsUi},
		skinColor: structuredClone(colorsUi),
		beardPart: {...partsUi},
		glassesPart: {...partsUi},
		//glassesColor: structuredClone(colorsUi)
	},
	bodyCustomization: {
		main: undefined,
    outfitColorContainer: undefined,
		shirtColor: structuredClone(colorsUi),
		overallsColor: structuredClone(colorsUi),
		bootsColor: structuredClone(colorsUi),
    fashionPart: {...partsUi}
	},
	aiCustomization: {
		main: undefined,
		promptField: undefined,

	}
};

//#region UI
function drawUI() {
	console.log(`QQQ Drawing Avatar Customization`);
	const element = document.createElement("div");
	element.id = "ui-avatar-customization";
	element.classList.add("modal");
	element.innerHTML = avatarCustomizationHtml;

	globalThis.appendToWrapperOnly(element);

	avatarCustomizationUi.main = element.querySelector("#avatar-customization");

	// Customization Panel
	avatarCustomizationUi.customizationPanel = avatarCustomizationUi.main.querySelector(".customization-panel");
	avatarCustomizationUi.customizationPanel.addEventListener("pointerenter", () => {
		globalThis.hoverUi = avatarCustomizationUi.customizationPanel.id;
	});
	avatarCustomizationUi.customizationPanel.addEventListener("pointerleave", () => {
		globalThis.hoverUi = undefined;
	});

	// Head Customization
	avatarCustomizationUi.headCustomization.main = avatarCustomizationUi.main.querySelector("#head-customization");
	// Hair
	const hairUiPart = avatarCustomizationUi.headCustomization.main.querySelector("#hair-part");
  assignPartsUi(avatarCustomizationUi.headCustomization.hairPart, hairUiPart);

  // Hair Color
	const hairColorUiPart = avatarCustomizationUi.headCustomization.main.querySelector("#hair-color");
  assignColorPartsUi(avatarCustomizationUi.headCustomization.hairColor, hairColorUiPart, false);

  // Glasses Part
	const glassesUiPart = avatarCustomizationUi.headCustomization.main.querySelector("#glasses-part");
  assignPartsUi(avatarCustomizationUi.headCustomization.glassesPart, glassesUiPart);

	// Face
	const faceUiPart = avatarCustomizationUi.headCustomization.main.querySelector("#face-part");
  assignPartsUi(avatarCustomizationUi.headCustomization.facePart, faceUiPart);

	// Skin Color
	const skinColorUiPart = avatarCustomizationUi.headCustomization.main.querySelector("#skin-color");
  assignColorPartsUi(avatarCustomizationUi.headCustomization.skinColor, skinColorUiPart, false);

	// Beard Part
	const beardUiPart = avatarCustomizationUi.headCustomization.main.querySelector("#beard-part");
  assignPartsUi(avatarCustomizationUi.headCustomization.beardPart, beardUiPart);

	// Hair Part
	avatarCustomizationUi.headCustomization.hairPart.leftArrow.addEventListener("click", () => { onPartUiClick('hair', false) });
	avatarCustomizationUi.headCustomization.hairPart.rightArrow.addEventListener("click", () => { onPartUiClick('hair', true) });

  // Hair Color Part
	avatarCustomizationUi.headCustomization.hairColor.leftArrow.addEventListener("click", () => { onColorUiClick('hair', false) });
	avatarCustomizationUi.headCustomization.hairColor.rightArrow.addEventListener("click", () => { onColorUiClick('hair', true) });

	// Face Part
	avatarCustomizationUi.headCustomization.facePart.leftArrow.addEventListener("click", () => { onPartUiClick('face', false) });
	avatarCustomizationUi.headCustomization.facePart.rightArrow.addEventListener("click", () => { onPartUiClick('face', true) });

	// Skin Color Part
	avatarCustomizationUi.headCustomization.skinColor.leftArrow.addEventListener("click", () => { onColorUiClick('skin', false) });
	avatarCustomizationUi.headCustomization.skinColor.rightArrow.addEventListener("click", () => { onColorUiClick('skin', true) });

	// Beard Part
	avatarCustomizationUi.headCustomization.beardPart.leftArrow.addEventListener("click", () => { onPartUiClick('beard', false) });
	avatarCustomizationUi.headCustomization.beardPart.rightArrow.addEventListener("click", () => { onPartUiClick('beard', true) });

	// Glasses Part
	avatarCustomizationUi.headCustomization.glassesPart.leftArrow.addEventListener("click", () => { onPartUiClick('glasses', false) });
	avatarCustomizationUi.headCustomization.glassesPart.rightArrow.addEventListener("click", () => { onPartUiClick('glasses', true) });

	// Body Customization
	avatarCustomizationUi.bodyCustomization.main = avatarCustomizationUi.main.querySelector("#body-customization");
  avatarCustomizationUi.bodyCustomization.outfitColorContainer = avatarCustomizationUi.bodyCustomization.main.querySelector("#outfit-color-container");

	// Shirt Color
	const shirtUiPart = avatarCustomizationUi.bodyCustomization.main.querySelector("#shirt-color");
  assignColorPartsUi(avatarCustomizationUi.bodyCustomization.shirtColor, shirtUiPart, true);

	// Overalls Color
	const overallsUiPart = avatarCustomizationUi.bodyCustomization.main.querySelector("#overalls-color");
  assignColorPartsUi(avatarCustomizationUi.bodyCustomization.overallsColor, overallsUiPart, true);

	// Fashion Part
	const fashionUiPart = avatarCustomizationUi.bodyCustomization.main.querySelector("#fashion-part");
  assignPartsUi(avatarCustomizationUi.bodyCustomization.fashionPart, fashionUiPart);

	// Boots Color
	const bootsUiColor = avatarCustomizationUi.bodyCustomization.main.querySelector("#boots-color");
  assignColorPartsUi(avatarCustomizationUi.bodyCustomization.bootsColor, bootsUiColor, true);

	// Shirt Color
	avatarCustomizationUi.bodyCustomization.shirtColor.leftArrow.addEventListener("click", () => { onColorUiClick('shirt', false) }); 
	avatarCustomizationUi.bodyCustomization.shirtColor.rightArrow.addEventListener("click", () => { onColorUiClick('shirt', true) });

	// Overalls Color
	avatarCustomizationUi.bodyCustomization.overallsColor.leftArrow.addEventListener("click", () => { onColorUiClick('overalls', false) });
	avatarCustomizationUi.bodyCustomization.overallsColor.rightArrow.addEventListener("click", () => { onColorUiClick('overalls', true) });

	// Boots Color
	avatarCustomizationUi.bodyCustomization.bootsColor.leftArrow.addEventListener("click", () => { onColorUiClick('boots', false) });
	avatarCustomizationUi.bodyCustomization.bootsColor.rightArrow.addEventListener("click", () => { onColorUiClick('boots', true) });

	// Fashion Part
	avatarCustomizationUi.bodyCustomization.fashionPart.leftArrow.addEventListener("click", () => { onPartUiClick('fashion', false) });
	avatarCustomizationUi.bodyCustomization.fashionPart.rightArrow.addEventListener("click", () => { onPartUiClick('fashion', true) });
  
	// AI Customization
	avatarCustomizationUi.aiCustomization.main = avatarCustomizationUi.main.querySelector("#ai-customization");
	avatarCustomizationUi.aiCustomization.promptField = avatarCustomizationUi.aiCustomization.main.querySelector(".prompt-field");
	avatarCustomizationUi.aiCustomization.main.querySelectorAll('.suggestion').forEach(element => {
		element.addEventListener('click', () => {
			if (avatarCustomizationUi.aiCustomization.main.classList.contains("disabled"))
				return;

			buttonClickAudio?.stop();
			buttonClickAudio?.play();
			avatarCustomizationUi.aiCustomization.promptField.value = element.getAttribute("data-value");
		});
	});

	avatarCustomizationUi.aiCustomization.main.querySelector(".create-ai-btn").addEventListener("click", () => {
		if (avatarCustomizationUi.aiCustomization.main.classList.contains("disabled"))
			return;

    onClickAudio();
		const prompt = avatarCustomizationUi.aiCustomization.promptField.value;
		if (!prompt)
			return;

		EventBus.instance.send("toggle-ai-loading", { toggle: true });

		const onFinish = (characterData) => {
			EventBus.instance.send("toggle-ai-loading", { toggle: false });

			if (!characterData) {
				EventBus.instance.send("toggle-system-modal", {
					toggle: true,
					toggleBlurred: true,
					header: "Failed to Generate Character",
					mainInfo: "Character generation failed.",
					subInfo: "Please try again",
					confirmData: {
						text: "Return",
						action: () => {
							EventBus.instance.send("toggle-system-modal", {
								toggle: false,
								toggleBlurred: true,
                toggleInput: false,
							})
						},
					},
					showLoading: false
				});

				return;
			}

			const { hair, hairColor, face, beard, glasses, fashion, skinColor, shirtColor, overallsColor, bootsColor } = characterData;

			updateOption(avatarCustomizationUi.headCustomization.hairPart.optionName, hair.name);
      updateIcon(avatarCustomizationUi.headCustomization.hairPart.optionIcon, hair.icon, "hair");

      updateOption(avatarCustomizationUi.headCustomization.beardPart.optionName, beard.name);
      updateIcon(avatarCustomizationUi.headCustomization.beardPart.optionIcon, beard.icon, "beard");

      const toggleHairColor = !((hair.name === 'No Hair' || hair.name === 'Hair 1') &&  (beard.name === 'No Beard' || beard.name === 'Beard 1'));
      toggleColorSwap(avatarCustomizationUi.headCustomization.hairColor, toggleHairColor);
      updateColorIcon(avatarCustomizationUi.headCustomization.hairColor.optionIcon, hairColor.color);

			updateOption(avatarCustomizationUi.headCustomization.facePart.optionName, face.name);
      updateColorIcon(avatarCustomizationUi.headCustomization.skinColor.optionIcon, skinColor.color);

			updateOption(avatarCustomizationUi.headCustomization.glassesPart.optionName, glasses.name);
      updateIcon(avatarCustomizationUi.headCustomization.glassesPart.optionIcon, glasses.icon, "glasses");

      updateOption(avatarCustomizationUi.bodyCustomization.fashionPart.optionName, fashion.name);
      updateIcon(avatarCustomizationUi.bodyCustomization.fashionPart.optionIcon, fashion.icon, "outfits");

			updateOption(avatarCustomizationUi.bodyCustomization.shirtColor.optionName, shirtColor.name);
			updateColorIcon(avatarCustomizationUi.bodyCustomization.shirtColor.optionIcon, shirtColor.color);

			updateOption(avatarCustomizationUi.bodyCustomization.overallsColor.optionName, overallsColor.name);
			updateColorIcon(avatarCustomizationUi.bodyCustomization.overallsColor.optionIcon, overallsColor.color);

			updateOption(avatarCustomizationUi.bodyCustomization.bootsColor.optionName, bootsColor.name);
			updateColorIcon(avatarCustomizationUi.bodyCustomization.bootsColor.optionIcon, bootsColor.color);
		};

		player.userData.aiCreateCharacter(prompt, onFinish)
	})

	// Add the children to hud elements
	const header = avatarCustomizationUi.main.querySelector(".header");
	avatarCustomizationUi.customizationArea = avatarCustomizationUi.main.querySelector(".customization-area");
	const playButton = avatarCustomizationUi.main.querySelector(".play-button")

	globalThis.addToHudElementsOnly("customization-header", header, { top: 64, isHorizontalCentered: true, anchor: "left top" });
	globalThis.addToHudElementsOnly("customization-area", avatarCustomizationUi.customizationArea, { left: 98, isVerticalCentered: true, anchor: "left top" });
	globalThis.addToHudElementsOnly("customization-play-button", playButton, { bottom: 64, isHorizontalCentered: true, anchor: "left bottom" });

  const panelLeft = avatarCustomizationUi.customizationArea.style.left;
  avatarCustomizationUi.customizationArea.style.setProperty('--panel-right', panelLeft);

	// Tab Buttons
	avatarCustomizationUi.aiTab = avatarCustomizationUi.main.querySelector("#ai-tab");
	avatarCustomizationUi.aiTab.addEventListener("click", () => {
    onClickAudio();
		switchActiveTab("ai");
	});

	// Head Tab
	avatarCustomizationUi.headTab = avatarCustomizationUi.main.querySelector("#head-tab");
	avatarCustomizationUi.headTab.addEventListener("click", () => {
		onClickAudio();
		switchActiveTab("head");
	});

	// Body Tab
	avatarCustomizationUi.bodyTab = avatarCustomizationUi.main.querySelector("#body-tab");
	avatarCustomizationUi.bodyTab.addEventListener("click", () => {
		onClickAudio();
		switchActiveTab("body");
	});

	// Randomize Button
	avatarCustomizationUi.main.querySelector(".randomize-button").addEventListener("click", () => {
		randomizeAvatar();
	});

	// Play Button
	playButton.addEventListener("click", () => {
		onClickAudio();
		player.userData.updateAppearance();
		toggleAvatarCustomization(false);

		if (globalThis.ftueProgress[0] <= 0 && globalThis.ftueProgress[1] <= 0) {
			EventBus.instance.send("ftue.avatarCustomizationDone");
		}
	});

	const style = document.createElement("style");
	style.id = "avatar-customization-style";
	style.textContent = avatarCustomizationStyle;
	document.head.appendChild(style);

  switchActiveTab("head");
	toggleAvatarCustomization(false, false, false);
	toggleInput = true;
}

function assignPartsUi(part, parent) {
  part.leftArrow = parent.querySelector(".arrow.left");
	part.rightArrow = parent.querySelector(".arrow.right");
	part.optionIcon = parent.querySelector(".option-icon");
	part.optionName = parent.querySelector(".option-name");
}

function assignColorPartsUi(part, parent, assignName = false) {
  part.leftArrow = parent.querySelector(".arrow.left");
	part.rightArrow = parent.querySelector(".arrow.right");
  part.optionIcon.left = parent.querySelector(".color-left");
	part.optionIcon.middle = parent.querySelector(".color-middle");
  part.optionIcon.right = parent.querySelector(".color-right");

  if ( assignName ) {
    part.optionName = parent.querySelector(".option-name");
    if ( !part.optionName ) console.error("[Assign Color Part] No UI name assigned to: ", part);
  }
}

function onClickAudio() {
  buttonClickAudio?.stop();
	buttonClickAudio?.play();
}

function onPartUiClick(type, increment) {
  onClickAudio();
  let toggleHairColor;
  switch(type) { 
    case 'hair':
      const hairData = player.userData.changeHair(increment);
      updateOption(avatarCustomizationUi.headCustomization.hairPart.optionName, hairData.name);
      updateIcon(avatarCustomizationUi.headCustomization.hairPart.optionIcon, hairData.icon, "hair");
      const beardName = avatarCustomizationUi.headCustomization.beardPart.optionName.textContent;
      toggleHairColor = !((hairData.name === 'No Hair' || hairData.name === 'Hair 1') &&  (beardName === 'No Beard' || beardName === 'Beard 1'));
      toggleColorSwap(avatarCustomizationUi.headCustomization.hairColor, toggleHairColor)
      return;
    case 'face':
      const faceData = player.userData.changeFace(increment);
      updateOption(avatarCustomizationUi.headCustomization.facePart.optionName, faceData.name);
      updateIcon(avatarCustomizationUi.headCustomization.facePart.optionIcon, faceData.icon, "faceDetail");
      return;
    case 'beard':
      const beardData = player.userData.changeBeard(increment);
      updateOption(avatarCustomizationUi.headCustomization.beardPart.optionName, beardData.name);
      updateIcon(avatarCustomizationUi.headCustomization.beardPart.optionIcon, beardData.icon, "beard");
      const hairName = avatarCustomizationUi.headCustomization.hairPart.optionName.textContent;
      toggleHairColor = !((hairName === 'No Hair' || hairName === 'Hair 1') &&  (beardData.name === 'No Beard' || beardData.name === 'Beard 1'));
      toggleColorSwap(avatarCustomizationUi.headCustomization.hairColor, toggleHairColor);
      return;
    case 'glasses':
      const glassesData = player.userData.changeGlasses(increment);
		  updateOption(avatarCustomizationUi.headCustomization.glassesPart.optionName, glassesData.name);
      updateIcon(avatarCustomizationUi.headCustomization.glassesPart.optionIcon, glassesData.icon, "glasses");
      return;
    case 'fashion':
        const fashionData = player.userData.changeFashion(increment);
        updateOption(avatarCustomizationUi.bodyCustomization.fashionPart.optionName, fashionData.name);
        updateIcon(avatarCustomizationUi.bodyCustomization.fashionPart.optionIcon, fashionData.icon, "outfits");
        const isOveralls = fashionData.name === "Fashion 1" || fashionData.name === "Overalls";
        toggleOutfitColorContainer(isOveralls);
      return;
    default:
      throw new Error("[onPartUiClick] No type found: ", type);
  }
}

function onColorUiClick(type, increment) {
  onClickAudio();

  switch(type) { 
    case 'hair':
      const hairColorData = player.userData.changeHairColor(increment);
      updateColorIcon(avatarCustomizationUi.headCustomization.hairColor.optionIcon, hairColorData.color);
      return;
    case 'skin':
      const skinColorData = player.userData.changeSkin(increment);
      updateColorIcon(avatarCustomizationUi.headCustomization.skinColor.optionIcon, skinColorData.color);
      return;
    case 'shirt':
      const shirtColorData = player.userData.changeClothingColor(type, increment);
      updateOption(avatarCustomizationUi.bodyCustomization.shirtColor.optionName, shirtColorData.name);
      updateColorIcon(avatarCustomizationUi.bodyCustomization.shirtColor.optionIcon, shirtColorData.color);
      return;
    case 'overalls':
      const overallsColorData = player.userData.changeClothingColor(type, increment);
      updateOption(avatarCustomizationUi.bodyCustomization.overallsColor.optionName, overallsColorData.name);
      updateColorIcon(avatarCustomizationUi.bodyCustomization.overallsColor.optionIcon, overallsColorData.color);
      return;
    case 'boots':
      const bootsColorData = player.userData.changeClothingColor(type, increment);
      updateOption(avatarCustomizationUi.bodyCustomization.bootsColor.optionName, bootsColorData.name);
      updateColorIcon(avatarCustomizationUi.bodyCustomization.bootsColor.optionIcon, bootsColorData.color);
      return;
    default:
      throw new Error("[onColorUiClick] No type found: ", type);
  }
}

function updateAllOptions() {
	const appearanceData = globalThis.userModel.appearance;
	if (!appearanceData)
		return;

	// Update Hair
	const hairData = player.userData.getPartDataFromId("hair", appearanceData.hair);
	const faceData = player.userData.getPartDataFromId("face", appearanceData.face);
	const beardData = player.userData.getPartDataFromId("beard", appearanceData.beard);
	const glassesData = player.userData.getPartDataFromId("glasses", appearanceData.glasses);
  const fashionData = player.userData.getPartDataFromId("fashion", appearanceData.fashion);
	const skinColorData = player.userData.getColorDataFromType("skin", appearanceData.skinColor);
	const hairColorData = player.userData.getColorDataFromType("hair", appearanceData.hairColor);
	const shirtColorData = player.userData.getColorDataFromType("shirt", appearanceData.shirtColor);
	const overallsColorData = player.userData.getColorDataFromType("overalls", appearanceData.overallsColor);
	const bootsColorData = player.userData.getColorDataFromType("boots", appearanceData.bootsColor);

	if (hairData) {
		updateOption(avatarCustomizationUi.headCustomization.hairPart.optionName, hairData.name);
    updateIcon(avatarCustomizationUi.headCustomization.hairPart.optionIcon, hairData.icon, "hair");
  }

  if (beardData) {
		updateOption(avatarCustomizationUi.headCustomization.beardPart.optionName, beardData.name);
    updateIcon(avatarCustomizationUi.headCustomization.beardPart.optionIcon, beardData.icon, "beard");
  }

  if ( !!hairData && !!beardData ) {
    toggleHairColor = !((hairData.name === 'No Hair' || hairData.name === 'Hair 1') &&  (beardData.name === 'No Beard' || beardData.name === 'Beard 1'));
    toggleColorSwap(avatarCustomizationUi.headCustomization.hairColor, toggleHairColor);
  }

  if (hairColorData) {
		updateColorIcon(avatarCustomizationUi.headCustomization.hairColor.optionIcon, hairColorData.color);
	}

  if (glassesData) {
		updateOption(avatarCustomizationUi.headCustomization.glassesPart.optionName, glassesData.name);
    updateIcon(avatarCustomizationUi.headCustomization.glassesPart.optionIcon, glassesData.icon, "glasses");
  }

	if (faceData) {
		updateOption(avatarCustomizationUi.headCustomization.facePart.optionName, faceData.name);
    updateIcon(avatarCustomizationUi.headCustomization.facePart.optionIcon, faceData.icon, "faceDetail");
  }

  if (skinColorData) {
		updateColorIcon(avatarCustomizationUi.headCustomization.skinColor.optionIcon, skinColorData.color);
	}

  if (fashionData) {
    updateOption(avatarCustomizationUi.bodyCustomization.fashionPart.optionName, fashionData.name);
    updateIcon(avatarCustomizationUi.bodyCustomization.fashionPart.optionIcon, fashionData.icon, "outfits");
    const isOveralls = fashionData.name === "Fashion 1" || fashionData.name === "Overalls";
    toggleOutfitColorContainer(isOveralls);
  }

	if (shirtColorData) {
		updateOption(avatarCustomizationUi.bodyCustomization.shirtColor.optionName, shirtColorData.name);
		updateColorIcon(avatarCustomizationUi.bodyCustomization.shirtColor.optionIcon, shirtColorData.color);
	}
	if (overallsColorData) {
		updateOption(avatarCustomizationUi.bodyCustomization.overallsColor.optionName, overallsColorData.name);
		updateColorIcon(avatarCustomizationUi.bodyCustomization.overallsColor.optionIcon, overallsColorData.color);
	}
	if (bootsColorData) {
		updateOption(avatarCustomizationUi.bodyCustomization.bootsColor.optionName, bootsColorData.name);
		updateColorIcon(avatarCustomizationUi.bodyCustomization.bootsColor.optionIcon, bootsColorData.color);
	}
}

function updateOption(optionName, value) {
	optionName.textContent = value;
}

function updateIcon(optionIcon, value, part) {
    // const path = `images/avatarCustomization/${part}`;
    // const iconSrc = value !== 'none.png' ? resolveAssetUrl(`${path}/${value}`) : game.gardenParty.images.get(value);
    const iconSrc = game.gardenParty.images.get(value);
    optionIcon.crossOrigin = "anonymous";
    optionIcon.src = iconSrc;
    optionIcon.alt = `${part} icon`;
    optionIcon.onerror = () =>
      console.error(`[DailyRewards] Failed to load icon: ${iconSrc}`);
}


function updateColorIcon(optionColorIcon, colors) {
  optionColorIcon.left.style.background = colors.previous.color;
  optionColorIcon.middle.style.background = colors.selected.color;
  optionColorIcon.right.style.background = colors.next.color;
}

function toggleColorSwap(colorPart, toggle) {
  const opacity = toggle ? 1 : 0.3;
  const pointerEvent = toggle ? "auto" : "none"
  colorPart.optionIcon.left.style.opacity = opacity;
  colorPart.optionIcon.middle.style.opacity = opacity;
  colorPart.optionIcon.right.style.opacity = opacity;
  colorPart.leftArrow.style.opacity = opacity;
  colorPart.rightArrow.style.opacity = opacity;
  colorPart.leftArrow.style.pointerEvents = pointerEvent;
  colorPart.rightArrow.style.pointerEvents = pointerEvent;
}

function switchActiveTab(activeTab) {
	if (activeTab === "head") {
		avatarCustomizationUi.headCustomization.main.classList.replace("inactive", "active");
		avatarCustomizationUi.bodyCustomization.main.classList.replace("active", "inactive");
		avatarCustomizationUi.aiCustomization.main.classList.replace("active", "inactive");

		avatarCustomizationUi.headTab.classList.replace("inactive", "active");
		avatarCustomizationUi.bodyTab.classList.replace("active", "inactive")
		avatarCustomizationUi.aiTab.classList.replace("active", "inactive");

		avatarCustomizationUi.customizationPanel.classList.remove("ai");
	} else if (activeTab === "body") {
		avatarCustomizationUi.headCustomization.main.classList.replace("active", "inactive");
		avatarCustomizationUi.bodyCustomization.main.classList.replace("inactive", "active");
		avatarCustomizationUi.aiCustomization.main.classList.replace("active", "inactive");

		avatarCustomizationUi.headTab.classList.replace("active", "inactive");
		avatarCustomizationUi.bodyTab.classList.replace("inactive", "active")
		avatarCustomizationUi.aiTab.classList.replace("active", "inactive");

		avatarCustomizationUi.customizationPanel.classList.remove("ai");
	} else if (activeTab === "ai") {
		avatarCustomizationUi.headCustomization.main.classList.replace("active", "inactive");
		avatarCustomizationUi.bodyCustomization.main.classList.replace("active", "inactive");
		avatarCustomizationUi.aiCustomization.main.classList.replace("inactive", "active");

		avatarCustomizationUi.headTab.classList.replace("active", "inactive");
		avatarCustomizationUi.bodyTab.classList.replace("active", "inactive")
		avatarCustomizationUi.aiTab.classList.replace("inactive", "active");

		avatarCustomizationUi.customizationPanel.classList.add("ai");
	}
}

function toggleAvatarCustomization(toggle, toggleHud = true, playAudio = true) {
	avatarCustomizationUi.main.style.display = toggle ? "flex" : "none";

	if (toggle) {
		avatarCustomizationUi.aiCustomization.promptField.value = "";
		if (player.userData.isEmoting)
			player.userData.stopEmote();

		updateAllOptions();

		if (toggleInput) {
			inputManager.pause();
			globalThis.isAvaCustOpen = true;
			globalThis.canInteract = false;
			globalThis.blockHotbarKeys = true;
			globalThis.blockItem = true;
			EventBus.instance.send("touchControls:disable");
		}

		player.userData.toggledEquippedItem(false);

		if (playAudio) {
			openUiAudio?.stop();
			openUiAudio?.play();
		}

    right.set(1, 0, 0);
    right.applyQuaternion(player.quaternion);
    const offsetX = right.x * 0.4;
    const offsetZ = right.z * 0.4;
		const offset = globalThis.isLandscape() ? { x: 0, y: -0.8, z: 0 } : { x: offsetX, y: -0.8, z: offsetZ};  
      
    EventBus.instance.send("camera.modify-offsets", offset);

		if (globalThis.ftueProgress[0] <= 0 && globalThis.ftueProgress[1] <= 0) randomizeAvatar();

	} else {
		if (toggleInput) {
			inputManager.resume();
			globalThis.isAvaCustOpen = false;
			globalThis.canInteract = true;
			globalThis.blockHotbarKeys = false;
			globalThis.blockItem = false;
			EventBus.instance.send("touchControls:enable");
		}
		player.userData.toggledEquippedItem(true);
		if (playAudio) {
			closeAudio?.stop();
			closeAudio?.play();
		}
		EventBus.instance.send("camera.modify-offsets", { reset: true });
	}

	if (toggleHud)
		EventBus.instance.send("toggle-hud", { enable: !toggle })
}

function onOrientationChange(event) {
  if ( globalThis.isAvaCustOpen ) {
    // Assigning as reverse, since it seems the orientation change happens after
    right.set(1, 0, 0);
    right.applyQuaternion(player.quaternion);
    const offsetX = right.x * 0.4;
    const offsetZ = right.z * 0.4;
    const offset = !globalThis.isLandscape() ? { x: 0, y: -0.8, z: 0 } : { x: offsetX, y: -0.8, z: offsetZ};
    EventBus.instance.send("camera.modify-offsets", offset);
  }
}

function detachUI() {
	const styleTag = document.querySelector("#avatar-customization-style");
	if (styleTag)
		styleTag.remove();
}

function randomizeAvatar() {
	buttonClickAudio?.stop();
	buttonClickAudio?.play();

	const hairData = player.userData.randomizeHair();
	const faceData = player.userData.randomizeFace();
	const beardData = player.userData.randomizeBeard();
	const glassesData = player.userData.randomizeGlasses();
  const fashionData = player.userData.randomizeFashion();
	const hairColorData = player.userData.randomizeHairColor();
	const skinColorData = player.userData.randomizeSkin();
	const shirtColorData = player.userData.randomizeClothingColor("shirt");
	const overallsColorData = player.userData.randomizeClothingColor("overalls");
	const bootsColorData = player.userData.randomizeClothingColor("boots");

	updateOption(avatarCustomizationUi.headCustomization.hairPart.optionName, hairData.name);
  updateIcon(avatarCustomizationUi.headCustomization.hairPart.optionIcon, hairData.icon, "hair");

	updateOption(avatarCustomizationUi.headCustomization.beardPart.optionName, beardData.name);
  updateIcon(avatarCustomizationUi.headCustomization.beardPart.optionIcon, beardData.icon, "beard");

  const toggleHairColor = !((hairData.name === 'No Hair' || hairData.name === 'Hair 1') && (beardData.name === 'No Beard' || beardData.name === 'Beard 1'));
  toggleColorSwap(avatarCustomizationUi.headCustomization.hairColor, toggleHairColor);
  
  updateColorIcon(avatarCustomizationUi.headCustomization.hairColor.optionIcon, hairColorData.color);

  updateOption(avatarCustomizationUi.headCustomization.glassesPart.optionName, glassesData.name); 
  updateIcon(avatarCustomizationUi.headCustomization.glassesPart.optionIcon, glassesData.icon, "glasses");

	updateOption(avatarCustomizationUi.headCustomization.facePart.optionName, faceData.name);
  updateIcon(avatarCustomizationUi.headCustomization.facePart.optionIcon, faceData.icon, "faceDetail");
  
  updateColorIcon(avatarCustomizationUi.headCustomization.skinColor.optionIcon, skinColorData.color);

	updateOption(avatarCustomizationUi.bodyCustomization.shirtColor.optionName, shirtColorData.name);
	updateColorIcon(avatarCustomizationUi.bodyCustomization.shirtColor.optionIcon, shirtColorData.color);

	updateOption(avatarCustomizationUi.bodyCustomization.overallsColor.optionName, overallsColorData.name);
	updateColorIcon(avatarCustomizationUi.bodyCustomization.overallsColor.optionIcon, overallsColorData.color);

	updateOption(avatarCustomizationUi.bodyCustomization.bootsColor.optionName, bootsColorData.name);
	updateColorIcon(avatarCustomizationUi.bodyCustomization.bootsColor.optionIcon, bootsColorData.color);

  updateOption(avatarCustomizationUi.bodyCustomization.fashionPart.optionName, fashionData.name);
  updateIcon(avatarCustomizationUi.bodyCustomization.fashionPart.optionIcon, fashionData.icon, "outfits");
  const isOveralls = fashionData.name === "Fashion 1" || fashionData.name === "Overalls";
  toggleOutfitColorContainer(isOveralls);
}

function toggleOutfitColorContainer(toggle) {
  avatarCustomizationUi.bodyCustomization.outfitColorContainer.style.display = toggle ? "block" : "none";
}

function randomizeAvatarCustomization(event, data) {
  randomizeAvatar();
}
//#endregion

async function loadAudio() {
	const [
		buttonClick,
		openUi,
		close
	] = await Promise.all([
		globalThis.loadSound("SFX_BUTTON_CLICK_SYSTEM_MODAL", "UI_2_3", "sfx", false),
		globalThis.loadSound("SFX_OPEN_UI_SYSTEM_MODAL", "UI_2_4", "sfx", false),
		globalThis.loadSound("SFX_CLOSE_UI_SYSTEM_MODAL", "UI_1_2", "sfx", false),
	]);

	buttonClickAudio = buttonClick;
	openUiAudio = openUi;
	closeAudio = close;
}

const resolveAssetUrl = (path) => {
  if (!path || typeof path !== "string") return "";
  const base = globalThis?.endpointUrl ?? "";
  if (!base) return path;
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

