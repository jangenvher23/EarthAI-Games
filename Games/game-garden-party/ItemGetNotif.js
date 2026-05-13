const resolveAssetUrl = (path) => {
  if (!path || typeof path !== "string")
    return "";
  if (/^(https?:|data:|blob:)/i.test(path))
    return path;

  const base = globalThis?.endpointUrl ?? "";
  if (!base)
    return path;
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

const itemGetNotifStyle = `
    #ui-item-get-notification {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      height: 128px;
      width: fit-content;
      left: 0px;
      top: 315px;
    }
    
    .item-get-notification {
      display: flex;
      flex-direction: column;
      row-gap: 12px;
      width: 100%;
      pointer-events: none;
      
      .notif-strip {
        display: flex;
        flex-direction: row;
        justify-content: flex-start;
        column-gap: 12px;
        align-items: center;
        background: var(--neutral-200);
        border: var(--border-brown-400);
        height: 58px;
        width: fit-content;
        padding: 33px 33px 33px 24px;
        box-sizing: border-box;
        box-shadow: var(--drop-shadows);
        border-top-right-radius: var(--corner-large);
        border-bottom-right-radius: var(--corner-large);
        
        .icon-wrapper {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          width: 48px;
          height: 48px;
        }

        .icon-wrapper .container,
        .icon-wrapper .icon {
          position: absolute;
          display: none;
          justify-content: center;
          align-items: center;
        }

        .icon-wrapper .container {
          inset: 0;
        }

        .icon-wrapper .icon {
          width: 60%;
          height: 60%;
          top: 52%;
          left: 50%;
          transform: translate(-50%, -50%);
        }

        .icon-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .icon-wrapper .fallback {
          display: block;
          width: 100%;
          height: 100%;
        }
        
        .item-info {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          flex-direction: column;
          height: 58px;
          width: fit-content;
        }
        
        .notif-text {
          display: flex;
          box-sizing: border-box;
          font-family: var(--default-font-family);
          color: var(--yellow-800);
          font-size: 24px;
          font-weight: 400;
          line-height: 100%;
          align-items: center;
        }
        
        .item-source {
          font-weight: 700;
        } 
        
        .item-text {
          font-weight: 700;
        }
      }
      
      .notif-strip.allow-transition {
        transition: transform 0.3s ease;
      }
      
      .notif-strip.inactive {
        transform: translateX(-100%);
      }
      
      .notif-strip.active {
        transform: translateX(0);
      }
    }
`;

const itemGetNotifHtml = `
    <div id="item-get-notification" class="item-get-notification">
      <div id="strip-1" class="notif-strip allow-transition inactive">
        <div class="icon-wrapper">
          <div class="container"><img alt="" /></div>
          <div class="icon"><img alt="" /></div>
          <svg class="fallback" viewBox="0 0 128 128" fill="none">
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
        </div>
        <section class="item-info">
          <span class="notif-text item-source">Mole dug up</span>
          <span class="notif-text item-text">Sunflower</span>
        </section>
      </div>
      <div id="strip-2" class="notif-strip allow-transition inactive">
        <div class="icon-wrapper">
          <div class="container"><img alt="" /></div>
          <div class="icon"><img alt="" /></div>
          <svg class="fallback" viewBox="0 0 128 128" fill="none">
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
        </div>
        <section class="item-info">
          <span class="notif-text item-source">Mole dug up</span>
          <span class="notif-text item-text">381,503</span>
        </section>
      </div>
    </div>
`;

const itemGettNotifUi = {
    main: undefined,
    notifStrip1: {
        main: undefined,
    iconWrapper: undefined,
    container: undefined,
    containerImg: undefined,
    icon: undefined,
    iconImg: undefined,
    fallback: undefined,
        sourceText: undefined,
        itemText: undefined
    },
    notifStrip2: {
        main: undefined,
    iconWrapper: undefined,
    container: undefined,
    containerImg: undefined,
    icon: undefined,
    iconImg: undefined,
    fallback: undefined,
        sourceText: undefined,
        itemText: undefined
    }
}

const notifQueue = [];

let defaultTimeout;

const notifsData = [];

let notif1Timer = 0
let notif2Timer = 0;

const gameLoopKey = "item-get-notif-loop";

let notifAudio;

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
    assignGameLoopToHandler();
    defaultTimeout = this.attributes.defaultTimeout;
    // loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
    removeGameLoopFromHandler();
}

//#region Game Loop
function gameLoop() {
    if (notif1Timer > 0) {
      notif1Timer--;
      if (notif1Timer <= 0)
        hideNotif("strip-1");
    }

    if (notif2Timer > 0) {
      notif2Timer--;
      if (notif2Timer <= 0)
        hideNotif("strip-2");
    }
}

function assignGameLoopToHandler() {
    globalThis.gameLoops.set(gameLoopKey, gameLoop);
}

function removeGameLoopFromHandler() {
    globalThis.gameLoops.delete(gameLoopKey);
}
//#endregion

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("show-item-get-notif", showItemGetNotifEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("show-item-get-notif", showItemGetNotifEvent);
}

function showItemGetNotifEvent(event, data) {
  const { id, source, icon, container, item, count } = data;
    const existingId = notifQueue.findIndex((x) => { return x.id === id });
    const activeNotif = tryGetActiveNotif(id);
    if (existingId === -1 || activeNotif) {
        if (!activeNotif) // Non active notifs are sent to the bottom of the queue
      notifQueue.push({id, source, icon, container, item, count});
        else // Move active notif to front of queue
      notifQueue.unshift({id, source, icon, container, item, count});
    } else {
        const notifData = notifQueue[existingId];
    if (item)
            notifData.item = item;
    if (count !== undefined) {
      const parsedCount = Number(count);
      if (!Number.isNaN(parsedCount)) {
        const currentCount = Number(notifData.count ?? 0);
        notifData.count = Number.isNaN(currentCount) ? parsedCount : currentCount + parsedCount;
      }
    }
    if (icon)
      notifData.icon = icon;
    if (container)
      notifData.container = container;
    }

    tryShowNotif();
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-item-get-notification";
    element.classList.add("hud");
    element.innerHTML = itemGetNotifHtml;

    itemGettNotifUi.main = element.querySelector("#item-get-notification");

    // Item Get Strips
    itemGettNotifUi.notifStrip1.main = itemGettNotifUi.main.querySelector("#strip-1");
    itemGettNotifUi.notifStrip1.iconWrapper = itemGettNotifUi.notifStrip1.main.querySelector(".icon-wrapper");
    itemGettNotifUi.notifStrip1.container = itemGettNotifUi.notifStrip1.main.querySelector(".icon-wrapper .container");
    itemGettNotifUi.notifStrip1.containerImg = itemGettNotifUi.notifStrip1.main.querySelector(".icon-wrapper .container img");
    itemGettNotifUi.notifStrip1.icon = itemGettNotifUi.notifStrip1.main.querySelector(".icon-wrapper .icon");
    itemGettNotifUi.notifStrip1.iconImg = itemGettNotifUi.notifStrip1.main.querySelector(".icon-wrapper .icon img");
    itemGettNotifUi.notifStrip1.fallback = itemGettNotifUi.notifStrip1.main.querySelector(".icon-wrapper .fallback");
    if (itemGettNotifUi.notifStrip1.containerImg)
      itemGettNotifUi.notifStrip1.containerImg.crossOrigin = "anonymous";
    if (itemGettNotifUi.notifStrip1.iconImg)
      itemGettNotifUi.notifStrip1.iconImg.crossOrigin = "anonymous";
    itemGettNotifUi.notifStrip1.sourceText = itemGettNotifUi.notifStrip1.main.querySelector(".item-source");
    itemGettNotifUi.notifStrip1.itemText = itemGettNotifUi.notifStrip1.main.querySelector(".item-text");

    notifsData.push({
        stripId: "strip-1",
        strip: itemGettNotifUi.notifStrip1,
        active: false,
        id: undefined,
    count: 0,
    icon: undefined,
    container: undefined,
    item: undefined
    });

    itemGettNotifUi.notifStrip2.main = itemGettNotifUi.main.querySelector("#strip-2");
    itemGettNotifUi.notifStrip2.iconWrapper = itemGettNotifUi.notifStrip2.main.querySelector(".icon-wrapper");
    itemGettNotifUi.notifStrip2.container = itemGettNotifUi.notifStrip2.main.querySelector(".icon-wrapper .container");
    itemGettNotifUi.notifStrip2.containerImg = itemGettNotifUi.notifStrip2.main.querySelector(".icon-wrapper .container img");
    itemGettNotifUi.notifStrip2.icon = itemGettNotifUi.notifStrip2.main.querySelector(".icon-wrapper .icon");
    itemGettNotifUi.notifStrip2.iconImg = itemGettNotifUi.notifStrip2.main.querySelector(".icon-wrapper .icon img");
    itemGettNotifUi.notifStrip2.fallback = itemGettNotifUi.notifStrip2.main.querySelector(".icon-wrapper .fallback");
    if (itemGettNotifUi.notifStrip2.containerImg)
      itemGettNotifUi.notifStrip2.containerImg.crossOrigin = "anonymous";
    if (itemGettNotifUi.notifStrip2.iconImg)
      itemGettNotifUi.notifStrip2.iconImg.crossOrigin = "anonymous";
    itemGettNotifUi.notifStrip2.sourceText = itemGettNotifUi.notifStrip2.main.querySelector(".item-source");
    itemGettNotifUi.notifStrip2.itemText = itemGettNotifUi.notifStrip2.main.querySelector(".item-text");

    notifsData.push({
        stripId: "strip-2",
        strip: itemGettNotifUi.notifStrip2,
        active: false,
        id: undefined,
    count: 0,
    icon: undefined,
    container: undefined,
    item: undefined
    });

    element.addEventListener("pointerenter", () => {
      globalThis.hoverUi = element.id;
    });
    element.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    globalThis.registerHudElement(element.id, element, { left: 0, top: 315, anchor: "left top" });

    const style = document.createElement("style");
    style.id = "item-get-notif-style";
    style.textContent = itemGetNotifStyle;
    document.head.appendChild(style);
}

function tryShowNotif() {
    const notifData = notifQueue[0];
    if (!notifData)
      return;

    // Check if an active notif with the same id exists
    const activeNotif = tryGetActiveNotif(notifData.id);

    if (!activeNotif) {
        const stripId = tryGetInactiveStripId();

        if (!stripId)
            return;
    
        const notifStripData = getNotifDataFromId(stripId);
        showNewNotif(notifStripData, notifData);
    } else {
        updateExistingNotif(activeNotif, notifData);
    } 

    notifQueue.shift();
}

function showNewNotif(notifStripData, notifData) {
    const notifStrip = notifStripData.strip;
    const stripId = notifStripData.stripId;

    notifStrip.main.classList.add("allow-transition");
    notifStrip.main.classList.remove("inactive");
    notifStrip.main.classList.add("active");
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideOutEnd);
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideInEnd);

    notifStrip.main.addEventListener("transitionend", onNotifStripSlideInEnd);

    // Data Settings
  applyNotifIcon(notifStripData, notifData);

    // Set Source
    if (notifData.source) {
        notifStrip.sourceText.style.display = "flex";
        notifStrip.sourceText.textContent = notifData.source;
    } else {
        notifStrip.sourceText.style.display = "none";
    }

    // Set Item Text
    let itemText = notifData.item;
  let displayCount = 0;
  if (notifData.count !== undefined) {
    const parsedCount = Number(notifData.count);
    if (!Number.isNaN(parsedCount) && parsedCount > 0)
      displayCount = parsedCount;
  }
  notifStripData.count = displayCount;
  if (displayCount)
    itemText += ` x${displayCount}`;
    notifStrip.itemText.textContent = itemText;

    if (stripId === "strip-1")
      notif1Timer = defaultTimeout; 
    else
      notif2Timer = defaultTimeout;

    // notifAudio?.stop();
    // notifAudio?.play();

    // Strip Data Setting
    notifStripData.id = notifData.id;
    notifStripData.item = notifData.item;
    notifStripData.active = true;
}

function updateExistingNotif(notifStripData, notifData) {
    const notifStrip = notifStripData.strip;
    
     if (notifStripData.stripId === "strip-1")
      notif1Timer = defaultTimeout; 
    else
      notif2Timer = defaultTimeout;

  if (notifData.icon || notifData.container)
    applyNotifIcon(notifStripData, {
      ...notifData,
      item: notifData.item ?? notifStripData.item
    });

  if (notifData.item)
    notifStripData.item = notifData.item;

  const fallbackText = notifStrip.itemText.textContent ?? "";
  const fallbackItemName = fallbackText.replace(/\sx\d+$/i, "");
  const baseItemName = notifStripData.item ?? notifData.item ?? fallbackItemName;
  let updatedCount = notifStripData.count;
  if (notifData.count !== undefined) {
    const parsedCount = Number(notifData.count);
    if (!Number.isNaN(parsedCount) && parsedCount > 0)
      updatedCount = (updatedCount || 0) + parsedCount;
  }

  notifStripData.count = updatedCount;

  let itemText = baseItemName;
  if (updatedCount)
    itemText += ` x${updatedCount}`;
  notifStrip.itemText.textContent = itemText;
}

function applyNotifIcon(notifStripData, notifData) {
  const notifStrip = notifStripData.strip;
  if (!notifStrip)
    return;

  const containerSrc = resolveAssetUrl(notifData?.container);
  const iconSrc = resolveAssetUrl(notifData?.icon);

  const hasContainer = !!containerSrc;
  const hasIcon = !!iconSrc;

  if (notifStrip.container && notifStrip.containerImg) {
    if (hasContainer) {
      notifStrip.containerImg.src = containerSrc;
      notifStrip.containerImg.alt = `${notifData?.item ?? "Reward"} frame`;
      notifStrip.container.style.display = "flex";
    } else {
      notifStrip.containerImg.removeAttribute("src");
      notifStrip.containerImg.alt = "";
      notifStrip.container.style.display = "none";
    }
  }

  if (notifStrip.icon && notifStrip.iconImg) {
    if (hasIcon) {
      notifStrip.iconImg.src = iconSrc;
      notifStrip.iconImg.alt = notifData?.item ?? "Reward icon";
      notifStrip.icon.style.display = "flex";
    } else {
      notifStrip.iconImg.removeAttribute("src");
      notifStrip.iconImg.alt = "";
      notifStrip.icon.style.display = "none";
    }
  }

  if (notifStrip.fallback)
    notifStrip.fallback.style.display = (hasContainer || hasIcon) ? "none" : "block";

  notifStripData.container = hasContainer ? containerSrc : undefined;
  notifStripData.icon = hasIcon ? iconSrc : undefined;
}

function clearNotifIcon(notifStripData) {
  const notifStrip = notifStripData.strip;
  if (!notifStrip)
    return;

  if (notifStrip.container && notifStrip.containerImg) {
    notifStrip.containerImg.removeAttribute("src");
    notifStrip.containerImg.alt = "";
    notifStrip.container.style.display = "none";
  }

  if (notifStrip.icon && notifStrip.iconImg) {
    notifStrip.iconImg.removeAttribute("src");
    notifStrip.iconImg.alt = "";
    notifStrip.icon.style.display = "none";
  }

  if (notifStrip.fallback)
    notifStrip.fallback.style.display = "block";

  notifStripData.container = undefined;
  notifStripData.icon = undefined;
}

function hideNotif(stripId) {
    const notifStripData = getNotifDataFromId(stripId);
    const notifStrip = notifStripData.strip;

  notifStripData.active = false;
  notifStripData.id = undefined;
  notifStripData.count = 0;
  notifStripData.item = undefined;
  clearNotifIcon(notifStripData);

    notifStrip.main.classList.remove("active");
    notifStrip.main.classList.add("inactive");
    notifStrip.main.addEventListener("transitionend", onNotifStripSlideOutEnd);
}

function onNotifStripSlideInEnd(event) {
  const notifStripData = getNotifDataFromId(event.target.id);
  const notifStrip = notifStripData?.strip;

  if ( !notifStrip ) return;
  
  notifStrip.main.removeEventListener("transitionend", onNotifStripSlideInEnd);
  notifStrip.main.addEventListener("transitionend", onNotifStripSlideOutEnd);
}

function onNotifStripSlideOutEnd(event) {
    const notifStripData = getNotifDataFromId(event.target.id);
    const notifStrip = notifStripData.strip;

    notifStrip.main.classList.remove("allow-transition");
    notifStrip.main.removeEventListener("transitionend", onNotifStripSlideOutEnd);
    tryShowNotif();
}

function getNotifDataFromId(stripId) {
    const data = notifsData.find((x) => { return x.stripId === stripId; })
    return data;
}

function tryGetActiveNotif(id) {
    return notifsData.find((x) => { return x.id === id});
}

function tryGetInactiveStripId() {
    let stripId = undefined;
    if (notif1Timer <= 0)
      stripId = "strip-1";
    else if (notif2Timer <= 0)
      stripId = "strip-2";

    return stripId;
}

function detachUI() {
    const styleTag = document.querySelector('#item-get-notif-style');
    if (styleTag)
      styleTag.remove();
}
//#endregion

async function loadAudio() {
  notifAudio = await globalThis.loadSound("SFX_NOTIFICATION_ITEM_GET", "Chat Notification", "sfx", false);
}