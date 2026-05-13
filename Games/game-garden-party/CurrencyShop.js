
const currencyShopStyle = `
    #ui-currency-shop {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      height: 843px;
    }
    
    .currency-shop {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      box-shadow: 0px 4px 0px 2px #1F171440;
      border-radius: 28px;
      
      .header {
        position: relative;
        display: flex;
        flex-direction: row;
        background: #358747;
        height: 96px;
        width: 100%;
        border-top-left-radius: 28px;
        border-top-right-radius: 28px;
        border: 2px solid #1A4424;
        border-width: 4px, 4px, 0px, 4px;
        border-bottom: none;
        align-items: center;
        padding: 20px;
        box-sizing: border-box;
        column-gap: 12px;
        
        .text {
          font-size: 40px;
          font-weight: 700;
          font-family: var(--default-font-family);
          color: var(--brown-100);
          line-height: 100%;
          -webkit-text-stroke: 5px #1A4424;
          paint-order: stroke fill;
        }
        
        .close-btn {
          position: absolute;
          display: flex;
          justify-content: center;
          align-items: center;
          right: 12px;
          height: 56px;
          width: 56px;
          background: var(--red-gradient);
          cursor: pointer;
          border: 2px solid var(--Red-600, #A2453A);
          border-radius: 16px;
          box-shadow: var(--button-shadows-red);
          color: var(--brown-100);
          z-index: 1;
          padding: 6px;
          box-sizing: border-box;
          box-shadow: var(--button-shadows-red);
          border-bottom: none;
          cursor: pointer;
        }
        
        .close-btn > .icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
        }
      }
      
      .body {
        display: flex;
        flex-direction: column;
        row-gap: 32px;
        background: var(--Shops-Brown-600, #683F26);
        width: 100%;
        height: 100%;
        border-bottom-left-radius: 28px;
        border-bottom-right-radius: 28px;
        border: 2px solid var(--Shops-Brown-700, #4E2F1C);
        border-top: none;
        padding: 32px;
        box-sizing: border-box;
        color: var(--brown-100);
        font-weight: 700;
        line-height: 100%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        
        
        .package-row {
          display: flex;
          justify-content: center;
          flex-direction: row;
          column-gap: 20px;
          width: 100%;
          height: 320px;
          
          .package-item {
            display: flex;
            flex-direction: column;
            width: 228.67px;
            height: 100%;
            row-gap: 8px;
            
            .package-box {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              width: 100%;
              height: 216px;
              box-sizing: border-box;
              border-radius: 20px;
              line-height: 100%;
              color: var(--brown-100);
              font-weight: 700;
              font-size: 28px;
              -webkit-text-stroke: 5px #332722;
              paint-order: var(--paint-fill-outer-stroke);
              position: relative;
              box-shadow: 0px 4px 0px 2px #1F171440;
              
              .package-header {
                position: relative;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 76px;
                width: 100%;
                padding: 4px 12px;
                box-sizing: border-box;
                background: #1F171480;
                border-top-left-radius: 18px;
                border-top-right-radius: 18px;
                font-family: var(--default-font-family);
                text-align: center;
                flex-shrink: 0;
              }
              
              .package-body {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                width: 100%;
                height: 100%;
                
                .icon {
                  display: none;
                  justify-content: center;
                  align-items: center;
                  width: 96px;
                  height: 96px;
                }
                
                .package-amount {
                  font-family: var(--default-font-family);
                  position: absolute;
                  bottom: 15px;
                  right: 8px;
                }
              }
            }
            
            .buy-button {
              display: flex;
              flex-direction: row;
              align-items: center;
              justify-content: center;
              width: 100%;
              height: 96px;
              font-weight: 700;
              font-size: 37px;
              border-radius: 24px;
              box-sizing: border-box;
              cursor: pointer;
              
              .playcash-icon {
                display: flex;
                width: 48px;
                height: 48px;
              }
              
              .text {
                font-family: var(--default-font-family);
              }
            }
            
            .buy-button.disabled {
              cursor: auto;
              opacity: 50%;
            }
          }
          
          .package-item.premium {
            .package-box {
              background: #A17BCD;
              border: 2px solid var(--Shops-Purple-600, #6E489A);
            }
            
            .buy-button {
              background: linear-gradient(0deg, #533674 0%, #6E489A 30%, #8A5AC1 75%);
              border: 4px solid var(--Shops-Purple-600, #6E489A);
              border-bottom: none;
              box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #533674 inset;
              -webkit-text-stroke: 5px #533674;
            }
          }
          
          .package-item.standard {
            .package-box {
              background: #A4CD59;
              border: 2px solid #719A26;
            }
            
            .buy-button {
              background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
              border: 4px solid #358747;
              border-bottom: none;
              box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
              -webkit-text-stroke: 5px #286535;
            }
          }
          
        }
      }
    }
`;

const currencyShopHtml = `
    <div id="currency-shop" class="currency-shop">
      <section class="header">
        <span class="text">Currency Shop</span>
        <div class="close-btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
      </section>
    </div>  
`;

const packageItemHtml = `
    <div class="package-box">
        <div class="package-header">2,500 Playcoin</div>
        <div class="package-body">
        <img class="icon">
        <span class="package-amount">x100,500</span>
        </div>
    </div>
    <div class="buy-button">
        <svg class="playcash-icon" viewBox="0 0 128 128" fill="none">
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
        <span class="text">10</span>
    </div>
`;

let player;
let inputManager;
let toggleInput = false;

const ITEMS_PER_ROW = 3;

const currencyShopUi = {
    main: undefined,
    premiumBuyButtons: [],
    standardBuyButtons: []
}

let premiumPackagesData;

// Called only once when the behavior is instantiated
this.init = function(_game) {
    player = _game.player;
    inputManager = _game.inputManager;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("login.success", onLoginSuccess);
    EventBus.instance.subscribe("toggle-currency-shop", onToggleCurrencyShop);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("login.success", onLoginSuccess);
    EventBus.instance.unsubscribe("toggle-currency-shop", onToggleCurrencyShop);
}

function onToggleCurrencyShop(event, data) {
    const { toggle } = data;
    toggleCurrencyShop(toggle);
}

function onLoginSuccess(event, data) {
    fetchPremiumPackages();
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div")
    element.id = "ui-currency-shop";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = currencyShopHtml;

    currencyShopUi.main = element.querySelector("#currency-shop");
    const body = currencyShopUi.main.querySelector(".body");

    const numRows = Math.ceil(premiumPackagesData.length / ITEMS_PER_ROW);
    let itemIdx = 0;
    for (let i = 0; i < numRows; i++) {
        const packageRow = document.createElement("section");
        packageRow.classList.add("package-row");
        body.appendChild(packageRow);

        for (let j = 0; j < ITEMS_PER_ROW; j++) {
            const packageData = premiumPackagesData[itemIdx++];

            // Set Package Type
            let packageClass;
            if (packageData.type === "VirtualCurrency")
                packageClass = "standard";
            else if (packageData.type === "RealMoney")
                packageClass = "premium";

            const packageItem = document.createElement("div");
            packageItem.classList.add("package-item");
            packageItem.classList.add(packageClass);
            packageItem.innerHTML = packageItemHtml;

            packageRow.appendChild(packageItem)

            // Set Package Name
            packageItem.querySelector(".package-header").textContent = packageData.name;

            // Set Package Icon
            // TODO

            // Set Package Amount
            packageItem.querySelector(".package-amount").textContent = globalThis.numberSymbolFormatter(packageData.amount, 2);
            
            // Set Buy Button Details
            const buyButton = packageItem.querySelector(".buy-button");
            buyButton.setAttribute("data-cost", packageData.cost.amount);
            let buttonText;
            if (packageClass !== "standard") {
                buyButton.querySelector(".playcash-icon").style.display = "none";
                buttonText = `$${globalThis.numberSymbolFormatter(packageData.cost.amount, 2)}`;
            } else {
                buttonText = globalThis.numberSymbolFormatter(packageData.cost.amount, 2);
            }
            buyButton.querySelector(".text").textContent = buttonText;
            
            if (packageClass === "standard") {
                toggleBuyButtonState(buyButton);
            }

            // On click
            buyButton.addEventListener("click", async () => {
                if (buyButton.classList.contains("disabled"))
                    return;
                
                buyButton.classList.add("disabled");
                if (packageClass === "standard") {
                  EventBus.instance.send("toggle-currency-confirmation", {
                    toggle: true,
                    currencyType: "playcash",
                    itemName: packageData.name,
                    itemPrice: packageData.cost.amount,
                    sufficientCurrency: true,
                    confirmData: {
                      action: () => {
                        processCurrencyShopTransaction(packageData);
                      },
                      text: "Confirm"
                    },
                    cancelData: {
                      action: () => {
                        toggleBuyButtonState(buyButton);
                      },
                      text: "Cancel"
                    }
                  });
                  return;
                }

                processCurrencyShopTransaction(packageData);
            });

            // Store in array
            if (packageClass === "standard")
                currencyShopUi.standardBuyButtons.push(buyButton);
            else
                currencyShopUi.premiumBuyButtons.push(buyButton);
        }
    }

    currencyShopUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = currencyShopUi.main.id;
    });
    currencyShopUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    currencyShopUi.main.querySelector(".close-btn").addEventListener("click", () => {
        toggleCurrencyShop(false);
    });

    // Append UI to Container
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleCurrencyShop(false);
    toggleInput = true;

    const style = document.createElement("style");
    style.id = "currency-shop-style";
    style.textContent = currencyShopStyle;
    document.head.appendChild(style);
}

function toggleBuyButtonState(button) {
    let userCurrency = globalThis.userModel.playcash;

    const cost = parseFloat(button.getAttribute("data-cost") ?? "0");
    if (userCurrency >= cost)
        button.classList.remove("disabled");
    else
        button.classList.add("disabled");
}

function toggleCurrencyShop(toggle) {
    currencyShopUi.main.style.display = toggle ? "flex" : "none";
    EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 1 });

    if (toggle) {
        if (toggleInput) {
          inputManager.pause();
          globalThis.blockHotbarKeys = true;
          globalThis.blockItem = true;
          EventBus.instance.send("touchControls:disable");
        }
    } else {
        if (toggleInput) {
          inputManager.resume();
          globalThis.blockHotbarKeys = false;
          globalThis.blockItem = false;
          EventBus.instance.send("touchControls:enable");
        }
    }
}

function detachUI() {
    const styleTag = document.querySelector("#currency-shop-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

//#region Websocket API
function onPremiumPackagesFetched(response) {
    if (!response.success)
        return;

    premiumPackagesData = response.data;
    drawUI();
}

function onPremiumPackageProcessed(response) {
    if (!response.success)
        return;

    globalThis.userModel.playcoins = response.data.newPlaycoins;
    globalThis.userModel.playcash = response.data.newPlaycash;

    EventBus.instance.send("update-currency");
    
    tryToggleButtons(true);
}

function tryToggleButtons(toggle) {
    for (let i = 0; i < currencyShopUi.premiumBuyButtons.length; i++) {
        const premiumBtn = currencyShopUi.premiumBuyButtons[i];

        if (toggle)
            premiumBtn.classList.remove("disabled");
        else
            premiumBtn.classList.add("disabled");
    }

    for (let i = 0; i < currencyShopUi.standardBuyButtons.length; i++) {
        const standardBtn = currencyShopUi.standardBuyButtons[i];
        toggleBuyButtonState(standardBtn);
    }
}

function fetchPremiumPackages() {
    player.userData.sendWsMessage("api:premiumPackages:get", {}, onPremiumPackagesFetched);
}

function processCurrencyShopTransaction(packageData) {
    player.userData.sendWsMessage("api:premiumPackages.process", { packageId: packageData.packageId }, onPremiumPackageProcessed);    
}
//#endregion
