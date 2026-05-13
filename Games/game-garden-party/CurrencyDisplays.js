const currencyDisplaysStyle = `
    #ui-currency-displays {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
    }

    @media (orientation: landscape) {
      #ui-currency-displays {
        height: 116px;
        width: 200px;
        left: 55px;
        bottom: 69px;
      }

    }

    @media (orientation: portrait) {
      #ui-currency-displays {
        height: fit-content;
        width: fit-content;
        transform-origin: right top !important;
        right: 13.4375px;
        top: 35px !important;
        bottom: auto !important;
        left: auto !important;
      }

    }

    #ui-currency-displays[data-orientation="portrait"] .currency-displays {
      flex-direction: column;
      row-gap: 16px;
      align-items: flex-end;
    }
    
    .currency-displays {
      display: flex;
      flex-direction: column-reverse;
      height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      pointer-events: all;
      row-gap: 20px;
      
      .currency-display {
         position: relative;
         display: flex;
         flex-direction: row;
         box-sizing: border-box;
         flex-grow: 0;
         align-items: center;
         column-gap: 4px;
         justify-content: flex-start;
         height: 48px;
         
         .balance-updater {
            display: flex;
            opacity: 0;
            font-size: 32px;
            position: absolute;
            top: 40px;
            left: 55px;
            font-weight: 700;
            font-family: var(--default-font-family);
          }
          
          .positive-balance {
            color: var(--green-500);
            text-shadow: var(--positive-balance-shadow);
          }
          
          .negative-balance {
            color: var(--red-500);
            text-shadow: var(--negative-balance-shadow);
          }
          
          .animate-balance-updater {
              animation: moveUp 1s ease-in-out forwards;
          }
      }
      
      .currency-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
      }
      
      .currency-count {
          font-weight: var(--weight-bold);
          flex-grow: 1;
          text-align: left;
          color: var(--brown-100);
          -webkit-text-stroke: var(--stroke-dark-800);
          paint-order: var(--paint-fill-outer-stroke);
          font-family: var(--default-font-family);
          font-size: 36px;
      }
      
      .get-more-icon {
          position: absolute;
          width: 32px;
          height: 32px;
          left: -10px;
          top: -5px;
          fill: #286535;
          stroke: var(--brown-100);
          stroke-width: 24;
          paint-order: stroke fill;
      }
    }

    #playcash-display {
      display: none;
    }
`;

const currencyDisplaysHtml = `
    <div id="currency-displays" class="currency-displays">
      <section id="playcoin-display" class="currency-display">
        <svg class="currency-icon" viewBox="0 0 128 128" fill="none">
          <path d="M116 64.5C116 93.4949 92.4949 117 63.5 117C34.5051 117 11 93.4949 11 64.5C11 35.5051 34.5051 12 63.5 12C92.4949 12 116 35.5051 116 64.5Z" fill="#F8C01C"/>
          <path d="M96 67.5C96 88.763 78.763 106 57.5 106C36.237 106 19 88.763 19 67.5C19 46.237 36.237 29 57.5 29C78.763 29 96 46.237 96 67.5Z" fill="#FDDA3E"/>
          <path d="M27.5 70.5C56.7 70.5 82.3333 50.1667 91.5 40C117.5 72.8 91 94.6667 74.5 101.5C37 107.5 26.3333 80.8333 27.5 70.5Z" fill="url(#paint0_linear_3_941)"/>
          <path d="M90.6999 110.403C73.5194 120.368 53.1887 119.881 36.9988 110.909C52.3795 117.72 70.6721 117.33 86.3442 108.239C112.449 93.097 121.393 59.5607 106.322 33.3337C101.169 24.368 93.8769 17.4185 85.4676 12.7576C95.7057 17.2922 104.654 25.0163 110.677 35.4974C125.749 61.7244 116.805 95.2607 90.6999 110.403Z" fill="#9F3307"/>
          <path d="M107.918 67.7126C108.96 67.747 109.622 68.5887 109.529 69.4186C106.962 92.4056 87.5367 110.225 63.8631 111.156C63.0574 111.188 62.2943 110.497 62.327 109.501C62.3572 108.585 63.1579 107.724 64.2899 107.665C85.6525 106.545 103.23 90.5037 105.86 69.6364C106.009 68.456 106.962 67.6811 107.918 67.7126Z" fill="#FFFB9B"/>
          <path d="M60.2664 15.1344C62.3228 14.9858 63.9997 16.6714 63.9998 18.7331C63.9998 20.7949 62.3228 22.45 60.2684 22.6256C39.8901 24.3678 23.6443 40.2435 21.7948 60.194C21.6004 62.2888 19.9133 63.9997 17.8094 63.9997C15.7056 63.9996 13.9848 62.2884 14.1493 60.1911C16.0381 36.1163 35.6797 16.9131 60.2664 15.1344Z" fill="#FFFB9B"/>
          <path d="M79.5996 48.6846C82.6449 48.6846 85.5199 49.1937 87.8198 50.6499C90.1106 52.082 91.8866 54.4035 91.8867 57.6172C91.8866 59.113 91.5223 60.6106 90.6621 61.9375C90.0371 62.9016 89.2514 63.759 88.2822 64.4209C87.0631 65.2535 85.4562 65.2488 84.2412 64.4102C83.6843 64.0259 83.0743 63.6902 82.4043 63.4072L82.3828 63.3984L82.3623 63.3896C82.0465 63.2518 81.5394 63.124 80.7559 63.124C79.2717 63.1241 78.6513 63.5652 78.3008 63.9893C77.8645 64.5172 77.3917 65.5569 77.3916 67.6602C77.3916 69.6964 77.8753 70.6945 78.3457 71.2246C78.8929 71.8094 79.6953 72.2441 81.1562 72.2441C82.0648 72.2441 82.5963 72.1121 82.8691 71.999L82.8896 71.9902L82.9102 71.9824C83.6254 71.6961 84.2924 71.3752 84.9131 71.0225C86.2262 70.2764 87.8671 70.4399 89.007 71.4305L89.0264 71.4473C89.909 72.2146 90.608 73.1566 91.1055 74.2402L91.2197 74.4775C91.765 75.6715 91.9765 76.9398 91.9766 78.1729C91.9766 81.2259 90.248 83.4062 88.2021 84.7676L88.1924 84.7744L88.1836 84.7793C85.9682 86.2342 83.0819 86.6846 80.0889 86.6846C77.7485 86.6846 75.495 86.3333 73.3506 85.6045C71.1405 84.8533 69.157 83.6844 67.4482 82.0859L67.4131 82.0527C65.6826 80.3922 64.3513 78.3565 63.3926 76.0215L63.3779 75.9844L63.3643 75.9482C63.0078 75.0301 62.7253 74.0702 62.5109 73.0734C62.4563 72.8198 62.1377 72.7259 61.9502 72.9053L61.9473 72.9082C60.5705 74.2218 58.9039 75.1559 57.0732 75.793L57.0264 75.8096C56.504 75.9837 55.9677 76.1297 55.4188 76.2498C53.2948 76.7143 51.5381 78.4257 51.5381 80.5999V81.445C51.5381 83.1614 50.3945 84.6677 48.7412 85.1289C48.1322 85.2987 47.3764 85.4179 46.622 85.5144C46.6212 85.5145 46.6204 85.5144 46.6196 85.5142C46.6189 85.5139 46.618 85.5138 46.6172 85.5139C45.765 85.6266 44.9099 85.6846 44.0537 85.6846C43.1436 85.6846 42.2367 85.6046 41.3633 85.4062C40.4039 85.2112 39.4472 84.8219 38.5879 84.1631C37.5669 83.3802 36.8913 82.3483 36.4912 81.2578C36.0887 80.1603 35.9766 78.9951 35.9766 77.9404V56.0107C35.9766 54.7004 36.3228 53.072 37.5889 51.7773L37.917 51.4639C38.6958 50.7673 39.5826 50.2943 40.4678 49.9766L40.9766 49.8027C42.1555 49.4209 43.4112 49.1593 44.7256 48.999L45.2891 48.9258C46.606 48.7651 47.9256 48.6846 49.2461 48.6846C53.9098 48.6846 58.0966 49.696 61.2422 52.2949C61.8397 52.7886 62.3795 53.3178 62.8623 53.8794C63.8305 55.0056 65.8318 55.1052 66.8369 54.0117L67.1553 53.6758L67.1719 53.6592C68.8212 51.9996 70.7401 50.7486 72.8936 49.9111C75.0213 49.0838 77.2665 48.6846 79.5996 48.6846Z" fill="#BE7706"/>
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
        <svg class="get-more-icon" width="32" height="32" viewBox="0 0 128 128">
            <path d="M64.33 14.6709C67.7236 14.7588 70.6525 16.1994 72.8564 18.4033C75.1314 20.6784 76.5927 23.7262 76.5927 27.2598V51.4082H104.741V52.0723C106.402 52.6454 107.889 53.5639 109.16 54.7275L109.596 55.1445L110.013 55.5801C112.047 57.8012 113.334 60.6859 113.334 64C113.334 67.5353 111.87 70.5826 109.596 72.8564C107.393 75.0592 104.465 76.5008 101.071 76.5889L100.741 76.5928H76.5927V100.741L76.5888 101.071C76.5008 104.465 75.0591 107.393 72.8564 109.596C70.5825 111.87 67.5352 113.334 63.9999 113.334C60.6859 113.334 57.8012 112.047 55.58 110.013L55.1445 109.596C52.8707 107.322 51.4082 104.275 51.4081 100.741V76.5928H27.2597C23.7261 76.5927 20.6783 75.1315 18.4033 72.8564C16.1283 70.5815 14.6669 67.5338 14.6669 64L14.6708 63.6709C14.7586 60.2772 16.1994 57.3485 18.4033 55.1445C19.7656 53.7822 21.405 52.7111 23.2597 52.0713V51.4082H51.4081V27.2598C51.4082 23.7262 52.8694 20.6784 55.1445 18.4033C57.4194 16.1285 60.4664 14.6671 63.9999 14.667L64.33 14.6709Z"/>
        </svg>
        <span id="display-price" class="currency-count">10</span>
        <span id="balance-updater-1" class="balance-updater">0</span>
        <span id="balance-updater-2" class="balance-updater">0</span>
        <span id="balance-updater-3" class="balance-updater">0</span>
        <span id="balance-updater-4" class="balance-updater">0</span>
        <span id="balance-updater-5" class="balance-updater">0</span>
        <span id="balance-updater-6" class="balance-updater">0</span>
        <span id="balance-updater-7" class="balance-updater">0</span>
        <span id="balance-updater-8" class="balance-updater">0</span>
        <span id="balance-updater-9" class="balance-updater">0</span>
        <span id="balance-updater-10" class="balance-updater">0</span>
      </section>
      
      <section id="playcash-display" class="currency-display">
        <svg class="currency-icon" viewBox="0 0 128 128" fill="none">
          <path d="M71.8818 99.664C89.9363 94.8263 114.527 86.3131 118.802 84.8218C119.223 84.6747 119.568 84.3804 119.785 83.9904L123.508 77.309L25.0921 102.259L8.46717 43.7477L4.50916 50.0109C4.27437 50.3825 4.17983 50.8171 4.24753 51.2514C4.76067 54.5427 7.14354 69.3747 10.051 80.2256C12.7937 90.4613 18.2321 105.105 19.962 109.684C20.2754 110.513 21.1286 110.986 21.9987 110.814C28.4822 109.533 54.615 104.291 71.8818 99.664Z" fill="#1B5A22"/>
          <path d="M6.81939 47.2499C6.49268 45.3077 7.76407 43.4783 9.69546 43.0926C18.4106 41.3524 41.7616 36.5814 57.627 32.3303C73.0153 28.207 94.7466 20.9863 103.721 17.9547C105.877 17.2262 108.172 18.6073 108.553 20.8513C109.656 27.3409 111.897 39.8052 114.232 48.5229C116.638 57.5017 121.119 69.8721 123.35 75.8657C124.073 77.8072 123.073 79.9585 121.11 80.6226C112.503 83.535 90.1798 90.9737 74.4685 95.1835C58.3276 99.5085 34.439 104.372 26.0963 106.034C24.3566 106.38 22.6304 105.429 22.0091 103.767C19.8808 98.0762 15.1386 85.0784 12.6378 75.7451C10.1988 66.6426 7.86326 53.4556 6.81939 47.2499Z" fill="#59AE3F"/>
          <path d="M16.3572 48.735C16.3572 48.735 42.6727 43.4828 59.2463 39.0419C75.8199 34.6011 101.236 25.9918 101.236 25.9918C101.236 25.9918 103.513 41.2804 106.06 50.7852C108.607 60.29 114.279 74.6689 114.279 74.6689C114.279 74.6689 88.8629 83.2782 72.2893 87.7191C55.7157 92.1599 29.4002 97.4121 29.4002 97.4121C29.4002 97.4121 23.7279 83.0332 21.1811 73.5284C18.6343 64.0236 16.3572 48.735 16.3572 48.735Z" fill="#7AD74E"/>
          <path d="M11.1047 43.0501C19.562 41.3641 42.2019 36.7451 57.5764 32.6256C72.4885 28.6299 93.5564 21.6223 102.263 18.6782C103.233 18.3504 104.231 18.4158 105.097 18.7766C105.338 18.8773 105.523 19.0546 105.612 19.2934C105.697 19.5217 105.676 19.7556 105.61 19.9489C105.482 20.3259 105.151 20.6659 104.731 20.8079C96.0271 23.7512 74.9331 30.7669 59.9887 34.7713C44.5812 38.8997 21.913 43.5251 13.4585 45.2105C11.8272 45.5358 10.756 47.0841 11.034 48.7329C12.0543 54.7822 14.3327 67.6142 16.7036 76.4627C19.1348 85.536 23.7445 98.1893 25.8168 103.738C25.9422 104.075 25.875 104.442 25.6806 104.696C25.5808 104.826 25.4347 104.942 25.2474 104.994C25.0529 105.047 24.8486 105.022 24.6657 104.927C23.8232 104.488 23.1396 103.745 22.7843 102.794C20.8423 97.5943 16.657 86.1162 14.1276 77.1865L13.6445 75.4373C11.2609 66.5417 8.97672 53.6692 7.95674 47.6221C7.59653 45.4854 8.98856 43.472 11.1047 43.0501Z" fill="#85E259"/>
          <path d="M22.3007 45.2616L24.6937 44.7616C31.1184 43.4081 43.0008 40.8311 51.3659 38.5897C60.636 36.1057 89.7588 27.5559 95.2884 25.7344L95.6097 25.6358C97.2223 25.1769 98.9085 25.2307 100.435 25.7585L100.44 25.7603C101.664 26.1849 103.107 27.1615 103.856 28.9238L103.927 29.0961L103.928 29.1006C104.596 30.8253 104.267 32.3933 103.872 33.353C103.134 35.1462 101.635 36.3347 100.083 36.8464C94.5755 38.6605 65.1706 47.3056 55.5539 49.8824C50.6705 51.1909 44.6848 52.597 39.232 53.8189C33.4892 55.1058 29.5911 60.6693 30.9902 66.3858C31.0964 66.8198 31.2039 67.2405 31.3118 67.6433C32.5775 72.3665 37.4897 87.9497 38.689 91.0353L38.6906 91.0377C39.5523 93.2593 38.8912 95.4861 37.6539 96.9112L37.6532 96.9123C36.9949 97.6699 36.0376 98.3699 34.7978 98.7118L34.7942 98.7128C33.4907 99.0711 32.1202 98.9606 30.9106 98.428L30.9077 98.4278C29.2557 97.6992 27.7571 96.3283 26.9965 94.3729C25.8786 91.4968 21.027 76.1136 19.5401 70.9042L19.5295 70.8647L19.2607 69.8937L19.2492 69.8507C17.8443 64.6075 16.6246 57.1827 16.1046 53.8314L16.0749 53.6204C15.5299 49.3588 18.6551 46.1818 21.9741 45.3367L22.3007 45.2616Z" fill="#85E259"/>
          <path d="M59.6044 43.7753C69.8504 41.0299 80.4883 47.5055 83.3645 58.2393C86.2406 68.9733 80.266 79.901 70.0199 82.6465C59.774 85.3916 49.1367 78.9151 46.2605 68.1813C43.3845 57.4476 49.3587 46.5209 59.6044 43.7753Z" fill="#2A7B31"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M15.6499 45.8436C23.2419 44.31 41.8906 40.457 55.8241 36.8645L58.5438 36.1501C70.4902 32.9491 86.6819 27.7039 96.1246 24.5715L99.7264 23.3711C101.886 22.6473 104.176 24.0431 104.554 26.2892L104.962 28.6732C106.003 34.6736 107.656 43.5009 109.388 49.9668L109.791 51.4273C111.899 58.8805 115.345 68.3591 117.238 73.4156C117.967 75.3628 116.953 77.5312 114.982 78.1934L111.456 79.3704C102.111 82.4757 85.4816 87.8776 73.2802 91.147L71.9126 91.5096C59.4366 94.785 42.5634 98.3498 33.4473 100.217L29.9462 100.93C28.209 101.28 26.4901 100.328 25.8658 98.6699C24.0508 93.8467 20.3875 83.8518 18.1755 76.0486L17.7535 74.5203C15.6727 66.7545 13.7066 55.5824 12.7775 49.9922C12.4561 48.057 13.7271 46.2323 15.6499 45.8436ZM30.1313 46.5659C31.2792 54.0998 26.4136 61.3337 18.8787 63.0303C19.6231 66.7149 20.4479 70.4386 21.2878 73.5732C22.2152 77.0341 23.5163 81.1067 24.8464 85.0154L24.8159 84.8978C32.3902 82.8864 40.1546 87.1985 42.5097 94.5838C51.8388 92.5929 63.4207 90.0007 72.3332 87.6127C80.8882 85.3203 91.6687 81.961 100.547 79.0942C98.5944 71.9477 102.316 64.456 109.173 61.6865C107.935 58.003 106.739 54.2134 105.855 50.9136C105.012 47.7671 104.192 44.0936 103.45 40.4579C96.6837 41.5036 90.0246 37.6737 87.5647 31.2199C78.7069 34.0751 68.0365 37.3937 59.4906 39.6835C50.6891 42.0419 39.3893 44.5827 30.1313 46.5659Z" fill="#2A7B31"/>
          <path d="M66.0895 62.9156C67.2274 62.6107 68.0253 62.121 68.4834 61.4466C68.9614 60.7378 69.0551 59.8415 68.7648 58.7578C68.4889 57.7283 67.9533 57.0298 67.1579 56.6622C66.3823 56.2602 65.385 56.2226 64.1659 56.5492C63.7324 56.6654 63.3703 56.7769 63.0795 56.8839C62.5824 57.0171 62.3447 57.5551 62.4779 58.0522L63.4623 61.7258C63.7237 62.7016 64.7267 63.2807 65.7026 63.0192L66.0895 62.9156ZM67.1101 75.177C67.3235 75.9738 66.9685 76.8012 66.2054 77.1144C66.1756 77.1267 66.1453 77.139 66.1147 77.1515C65.5133 77.3997 64.9011 77.6073 64.278 77.7743C63.6549 77.9412 63.085 78.0359 62.5683 78.0582C62.0859 78.1003 61.6496 78.043 61.2591 77.8863C60.8687 77.7296 60.5341 77.4563 60.2554 77.0664C59.9767 76.6764 59.743 76.1293 59.5543 75.4249L54.4256 56.2845C54.2731 55.7155 54.306 55.2421 54.5242 54.8643C54.7622 54.452 55.1267 54.0785 55.6177 53.7437C56.4517 53.1718 57.433 52.662 58.5617 52.2144C59.7102 51.7325 60.8804 51.3318 62.0725 51.0124C65.8112 50.0106 68.8835 50.0439 71.2895 51.1124C73.6955 52.1809 75.2651 54.0833 75.9983 56.8196C76.354 58.1471 76.4603 59.4108 76.3172 60.6106C76.1939 61.7761 75.8177 62.8642 75.1883 63.8749C74.5788 64.8512 73.6955 65.7267 72.5383 66.5014C71.401 67.2417 70.006 67.8332 68.3534 68.2761L67.235 68.5757C66.2592 68.8372 65.6801 69.8402 65.9415 70.816L67.1101 75.177Z" fill="#85E259"/>
          <path d="M113.522 48.357C111.498 40.8022 109.541 30.4171 108.345 23.6073L107.881 20.9261C107.495 18.6626 105.191 17.2672 103.029 17.9983C94.1267 21.0087 72.7213 28.1274 57.5525 32.1919L56.569 28.5214C71.6039 24.4928 92.9002 17.4125 101.811 14.3992C106.228 12.9056 110.855 15.7644 111.626 20.2874C112.73 26.7588 114.93 38.9299 117.193 47.3735C119.524 56.075 123.891 68.168 126.115 74.1529C127.222 77.1324 126.336 80.3928 124.066 82.3982L122.392 85.4266C121.734 86.6157 120.659 87.549 119.332 88.0127C115.221 89.4489 92.2021 97.4291 74.4243 102.306L72.7213 102.768C55.5388 107.372 29.6323 112.559 23.2067 113.826C20.4978 114.36 17.8375 112.855 16.8723 110.295C15.2081 105.881 10.0419 91.9548 7.19596 81.6666L6.92759 80.683C3.98268 69.6924 1.58153 54.7903 1.06756 51.5079C0.854098 50.1438 1.15368 48.7817 1.86433 47.6494L3.69829 44.7261C4.30793 42.0366 6.38386 39.8274 9.19192 39.1443L9.5029 39.0754L13.3762 38.2968C23.7741 36.1888 43.0003 32.1571 56.569 28.5214L57.5525 32.1919L56.0646 32.5858C40.4848 36.6735 18.6268 41.1321 10.2452 42.8028C8.60615 43.1298 7.44213 44.4991 7.32317 46.0993L5.08241 49.6695C4.84755 50.0437 4.75362 50.4827 4.82216 50.9206L5.10009 52.6604C5.93932 57.8297 8.07282 70.275 10.5981 79.6995L10.8603 80.6637C13.6516 90.7527 18.7566 104.521 20.4278 108.954C20.7435 109.791 21.599 110.27 22.4718 110.098C28.7123 108.867 53.1048 103.982 70.1155 99.5271L71.7378 99.0972C87.3312 94.919 107.857 87.958 115.597 85.2871L118.079 84.425C118.449 84.2957 118.761 84.0519 118.979 83.7296L119.066 83.587L121.115 79.8819C122.491 78.9958 123.133 77.2592 122.608 75.6335L122.553 75.4762C120.332 69.499 115.906 57.2523 113.522 48.357Z" fill="#2B241B"/>
        </svg>
        <svg class="get-more-icon" width="32" height="32" viewBox="0 0 128 128">
            <path d="M64.33 14.6709C67.7236 14.7588 70.6525 16.1994 72.8564 18.4033C75.1314 20.6784 76.5927 23.7262 76.5927 27.2598V51.4082H104.741V52.0723C106.402 52.6454 107.889 53.5639 109.16 54.7275L109.596 55.1445L110.013 55.5801C112.047 57.8012 113.334 60.6859 113.334 64C113.334 67.5353 111.87 70.5826 109.596 72.8564C107.393 75.0592 104.465 76.5008 101.071 76.5889L100.741 76.5928H76.5927V100.741L76.5888 101.071C76.5008 104.465 75.0591 107.393 72.8564 109.596C70.5825 111.87 67.5352 113.334 63.9999 113.334C60.6859 113.334 57.8012 112.047 55.58 110.013L55.1445 109.596C52.8707 107.322 51.4082 104.275 51.4081 100.741V76.5928H27.2597C23.7261 76.5927 20.6783 75.1315 18.4033 72.8564C16.1283 70.5815 14.6669 67.5338 14.6669 64L14.6708 63.6709C14.7586 60.2772 16.1994 57.3485 18.4033 55.1445C19.7656 53.7822 21.405 52.7111 23.2597 52.0713V51.4082H51.4081V27.2598C51.4082 23.7262 52.8694 20.6784 55.1445 18.4033C57.4194 16.1285 60.4664 14.6671 63.9999 14.667L64.33 14.6709Z"/>
        </svg>
        <span id="display-price" class="currency-count">10</span>
        <span id="balance-updater-1" class="balance-updater">0</span>
        <span id="balance-updater-2" class="balance-updater">0</span>
        <span id="balance-updater-3" class="balance-updater">0</span>
        <span id="balance-updater-4" class="balance-updater">0</span>
        <span id="balance-updater-5" class="balance-updater">0</span>
        <span id="balance-updater-6" class="balance-updater">0</span>
        <span id="balance-updater-7" class="balance-updater">0</span>
        <span id="balance-updater-8" class="balance-updater">0</span>
        <span id="balance-updater-9" class="balance-updater">0</span>
        <span id="balance-updater-10" class="balance-updater">0</span>
      </section>
    </div>
`;

let object;
let game;
let multiplayerState;
const currencyDisplaysUi = {
    main: undefined,
    playcoinDisplay: {
        main: undefined,
        text: undefined,
        balanceUpdaters: []
    },
    playcashDisplay: {
        main: undefined,
        text: undefined,
        balanceUpdaters: []
    }
}

let currPlaycoinBalance = undefined;
let currPlaycashBalance = undefined;
let playcoinBalanceUpdaterIdx = 0;
let playcashBalanceUpdaterIdx = 0;

let positiveAudio;
let negativeAudio;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    game = _game;
    multiplayerState = _game.multiplayerState;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    setEventListeners();
    loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
    detachUI();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("display-currencies", displayCurrenciesEvent);
    EventBus.instance.subscribe("update-currency", updateCurrencyEvent);
    EventBus.instance.subscribe('currency.toggleVisiblity', toggleVisiblity);
    EventBus.instance.subscribe("toggle-hud", onToggleHudEvent);
    EventBus.instance.subscribe("account:switch:cleanup:currency", onAccountSwitchCleanup);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("display-currencies", displayCurrenciesEvent);
    EventBus.instance.unsubscribe("update-currency", updateCurrencyEvent);
    EventBus.instance.unsubscribe('currency.toggleVisiblity', toggleVisiblity);
    EventBus.instance.unsubscribe("toggle-hud", onToggleHudEvent);
    EventBus.instance.unsubscribe("account:switch:cleanup:currency", onAccountSwitchCleanup);
}

function displayCurrenciesEvent(event, data) {
    // Only draw UI if it doesn't exist...
    if (!document.getElementById("ui-currency-displays")) {
        drawUI();
    }
    updateCurrencyDisplays(false);
}

function updateCurrencyEvent(event, data) {
    updateCurrencyDisplays(true);
    if (multiplayerState) {
      multiplayerState.setPlayerData('PlayCoins', String(globalThis.userModel.playcoins || 0));
    }
}

function onToggleHudEvent(event, data) {
  toggleVisiblity(event, data);
}

function onAccountSwitchCleanup() {
    currPlaycoinBalance = undefined;
    currPlaycashBalance = undefined;
    
    // Clear the displayed text
    if (currencyDisplaysUi.playcoinDisplay && currencyDisplaysUi.playcoinDisplay.text) {
        currencyDisplaysUi.playcoinDisplay.text.textContent = '';
        if (globalThis.stopCounterAnimation && typeof globalThis.stopCounterAnimation === 'function') {
            globalThis.stopCounterAnimation(currencyDisplaysUi.playcoinDisplay.text);
        }
    }
    if (currencyDisplaysUi.playcashDisplay && currencyDisplaysUi.playcashDisplay.text) {
        currencyDisplaysUi.playcashDisplay.text.textContent = '';
        if (globalThis.stopCounterAnimation && typeof globalThis.stopCounterAnimation === 'function') {
            globalThis.stopCounterAnimation(currencyDisplaysUi.playcashDisplay.text);
        }
    }
    
    // Clear all balance updaters
    if (currencyDisplaysUi.playcoinDisplay && currencyDisplaysUi.playcoinDisplay.balanceUpdaters) {
        currencyDisplaysUi.playcoinDisplay.balanceUpdaters.forEach(updater => {
            updater.textContent = '';
            updater.classList.remove('animate-balance-updater', 'positive-balance', 'negative-balance');
            updater.style.opacity = '0';
        });
    }
    if (currencyDisplaysUi.playcashDisplay && currencyDisplaysUi.playcashDisplay.balanceUpdaters) {
        currencyDisplaysUi.playcashDisplay.balanceUpdaters.forEach(updater => {
            updater.textContent = '';
            updater.classList.remove('animate-balance-updater', 'positive-balance', 'negative-balance');
            updater.style.opacity = '0';
        });
    }
}
//#endregion

//#region UI
function drawUI() {
    // Check if UI already exists to prevent dups
    let element = document.getElementById("ui-currency-displays");
    if (element) {
        // UI already exists, just update refs
        currencyDisplaysUi.main = element.querySelector(".currency-displays");
        if (currencyDisplaysUi.main) {
            currencyDisplaysUi.playcoinDisplay.main = currencyDisplaysUi.main.querySelector("#playcoin-display");
            currencyDisplaysUi.playcoinDisplay.text = currencyDisplaysUi.playcoinDisplay.main?.querySelector(".currency-count");
            currencyDisplaysUi.playcoinDisplay.balanceUpdaters = currencyDisplaysUi.playcoinDisplay.main ? [...(currencyDisplaysUi.playcoinDisplay.main.querySelectorAll(".balance-updater"))] : [];
            
            currencyDisplaysUi.playcashDisplay.main = currencyDisplaysUi.main.querySelector("#playcash-display");
            currencyDisplaysUi.playcashDisplay.text = currencyDisplaysUi.playcashDisplay.main?.querySelector(".currency-count");
            currencyDisplaysUi.playcashDisplay.balanceUpdaters = currencyDisplaysUi.playcashDisplay.main ? [...(currencyDisplaysUi.playcashDisplay.main.querySelectorAll(".balance-updater"))] : [];
        }
        return;
    }
    
    element = document.createElement("div");
    element.id = "ui-currency-displays";
    element.classList.add("hud");
    element.classList.add("crucial-info");
    element.innerHTML = currencyDisplaysHtml;

    // Store UI
    currencyDisplaysUi.main = element.querySelector(".currency-displays");
    currencyDisplaysUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = currencyDisplaysUi.main.id;
    });
    currencyDisplaysUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    //check if the systemModal/reconnectUI and ShopUI is active
    //to disable pointer/click events preventing other UI/modal
    //to display


    currencyDisplaysUi.playcoinDisplay.main = currencyDisplaysUi.main.querySelector("#playcoin-display");
    currencyDisplaysUi.playcoinDisplay.text = currencyDisplaysUi.playcoinDisplay.main.querySelector(".currency-count");
    currencyDisplaysUi.playcoinDisplay.balanceUpdaters = [...(currencyDisplaysUi.playcoinDisplay.main.querySelectorAll(".balance-updater"))];
    // Set Click Listener
    currencyDisplaysUi.playcoinDisplay.main.querySelector(".currency-icon").addEventListener("click", () => {
      // EventBus.instance.send("toggle-currency-shop", { toggle: true });
    })
    currencyDisplaysUi.playcoinDisplay.main.querySelector(".get-more-icon").addEventListener("click", () => {
      // EventBus.instance.send("toggle-currency-shop", { toggle: true });
    })

    currencyDisplaysUi.playcashDisplay.main = currencyDisplaysUi.main.querySelector("#playcash-display");
    currencyDisplaysUi.playcashDisplay.text = currencyDisplaysUi.playcashDisplay.main.querySelector(".currency-count");
    currencyDisplaysUi.playcashDisplay.balanceUpdaters = [...(currencyDisplaysUi.playcashDisplay.main.querySelectorAll(".balance-updater"))];
    // Set Click Listener
    currencyDisplaysUi.playcashDisplay.main.querySelector(".currency-icon").addEventListener("click", () => {
      // EventBus.instance.send("toggle-currency-shop", { toggle: true });
    })
    currencyDisplaysUi.playcashDisplay.main.querySelector(".get-more-icon").addEventListener("click", () => {
      // EventBus.instance.send("toggle-currency-shop", { toggle: true });
    })

    // Append to parent
    globalThis.registerHudElement(element.id, element, { left: 55, bottom: 69, anchor: "left bottom" });

    // Only add style if it doesn't already exist
    if (!document.getElementById("currency-displays-style")) {
        const style = document.createElement("style");
        style.id = "currency-displays-style";
        style.textContent = currencyDisplaysStyle;
        document.head.appendChild(style);
    }
}

function toggleVisiblity( event, data ) {

  if ( data.enable ) {
    currencyDisplaysUi.main.classList.remove("off");
    currencyDisplaysUi.main.classList.add("on");
  } else {
    currencyDisplaysUi.main.classList.remove("on");
    currencyDisplaysUi.main.classList.add("off");
  }
}

function updateCurrencyDisplays(allowZeroUpdate) {
  let playcoinDifferential = 0;
    if (currPlaycoinBalance || allowZeroUpdate)
       playcoinDifferential = userModel.playcoins - currPlaycoinBalance;
    else
       currPlaycoinBalance = userModel.playcoins;

	EventBus.instance.send("quest:onProgress", { targetName: 'playcoin', type: 'earn-playcoin', progress: playcoinDifferential });

    let playcashDifferential = 0;
    if (currPlaycashBalance || allowZeroUpdate)
      playcashDifferential = userModel.playcash - currPlaycashBalance;
    else
      currPlaycashBalance = userModel.playcash;

    globalThis.animateCounterElement(currencyDisplaysUi.playcoinDisplay.text, currPlaycoinBalance, userModel.playcoins, 500, false);
    globalThis.animateCounterElement(currencyDisplaysUi.playcashDisplay.text, currPlaycashBalance, userModel.playcash, 500, false);

    currPlaycoinBalance = userModel.playcoins;
    currPlaycashBalance = userModel.playcash;

    if (playcoinDifferential !== 0) {
      const playcoinBalanceUpdater = currencyDisplaysUi.playcoinDisplay.balanceUpdaters[playcoinBalanceUpdaterIdx];

      if (playcoinDifferential > 0) {
        positiveAudio?.stop();
        positiveAudio?.play();
        playcoinBalanceUpdater.classList.remove("negative-balance");
        playcoinBalanceUpdater.classList.add("positive-balance");
        playcoinBalanceUpdater.textContent = `+${globalThis.numberSymbolFormatter(Math.abs(playcoinDifferential), 0)}`;
      } else {
        negativeAudio?.stop();
        negativeAudio?.play();
        playcoinBalanceUpdater.classList.remove("positive-balance");
        playcoinBalanceUpdater.classList.add("negative-balance");
        playcoinBalanceUpdater.textContent = `-${globalThis.numberSymbolFormatter(Math.abs(playcoinDifferential), 0)}`;
      }
        const onAnimationEnd = (event) => {
          playcoinBalanceUpdater.classList.remove("animate-balance-updater");
        }

        playcoinBalanceUpdater.removeEventListener("animationend", onAnimationEnd);
        playcoinBalanceUpdater.classList.remove("animate-balance-updater");
        void playcoinBalanceUpdater.offsetWidth;
        playcoinBalanceUpdater.classList.add("animate-balance-updater");
        playcoinBalanceUpdater.addEventListener("animationend", onAnimationEnd, { once: true });

        playcoinBalanceUpdaterIdx++;
        if (playcoinBalanceUpdaterIdx >= currencyDisplaysUi.playcoinDisplay.balanceUpdaters.length)
          playcoinBalanceUpdaterIdx = 0;
    }

    if (playcashDifferential !== 0) {
      const playcashBalanceUpdater = currencyDisplaysUi.playcashDisplay.balanceUpdaters[playcashBalanceUpdaterIdx];

      if (playcashDifferential > 0) {
        playcashBalanceUpdater.classList.remove("negative-balance");
        playcashBalanceUpdater.classList.add("positive-balance");
        playcashBalanceUpdater.textContent = `+${globalThis.numberSymbolFormatter(Math.abs(playcashDifferential), 0)}`;
      } else {
        playcashBalanceUpdater.classList.remove("positive-balance");
        playcashBalanceUpdater.classList.add("negative-balance");
        playcashBalanceUpdater.textContent = `-${globalThis.numberSymbolFormatter(Math.abs(playcashDifferential), 0)}`;
      }

      const onAnimationEnd = (event) => {
        playcashBalanceUpdater.classList.remove("animate-balance-updater");
      }
      
      playcashBalanceUpdater.removeEventListener("animationend", onAnimationEnd);
      playcashBalanceUpdater.classList.remove("animate-balance-updater");
      void playcashBalanceUpdater.offsetWidth;
      playcashBalanceUpdater.classList.add("animate-balance-updater");
      playcashBalanceUpdater.addEventListener("animationend", onAnimationEnd, { once: true });

      playcashBalanceUpdaterIdx++;
      if (playcashBalanceUpdaterIdx >= currencyDisplaysUi.playcashDisplay.balanceUpdaters.length)
        playcashBalanceUpdaterIdx = 0;
    }
}

function detachUI() {
  const element = document.getElementById("ui-currency-displays");
  if (element) {
    element.remove();
  }
  
  // Remove the style tag
  const styleTag = document.querySelector('#currency-displays-style');
  if (styleTag) {
    styleTag.remove();
  }
  
  // Clear UI refs
  currencyDisplaysUi.main = undefined;
  currencyDisplaysUi.playcoinDisplay.main = undefined;
  currencyDisplaysUi.playcoinDisplay.text = undefined;
  currencyDisplaysUi.playcoinDisplay.balanceUpdaters = [];
  currencyDisplaysUi.playcashDisplay.main = undefined;
  currencyDisplaysUi.playcashDisplay.text = undefined;
  currencyDisplaysUi.playcashDisplay.balanceUpdaters = [];
}
//#endregion

async function loadAudio() {
  const [
        positive,
        negative
    ] = await Promise.all([
        globalThis.loadSound("SFX_POSITIVE_BALANCE", "receive_money", "sfx", false),
        globalThis.loadSound("SFX_NEGATIVE_BALANCE", "Soft Transaction", "sfx", false),
    ]);

  positiveAudio = positive;
  negativeAudio = negative;
}
