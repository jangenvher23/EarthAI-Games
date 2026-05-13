
let object;

let inventory = undefined
let inventoryOpen = false;
const ITEM_PER_ROW = 6;

const inventoryStyle = `
    #ui-inventory {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      height: 442px;
      width: 802px;
      left: calc(50% - 21px);
      transform: translateX(-50%);
      bottom: 92px;
    }
    
    @media (orientation: landscape) {
      .inventory {
        width: 100%;
      }

      .items-display {
        height: 351px;
      }
    }

    @media (max-width: 767px) and (orientation: portrait) {
      #ui-inventory {
        bottom: 85.2667px !important;
      }

      .inventory {
        width: 80%;
      }

      .items-display {
        height: 442px;
      }
    }

    @media (min-width: 768px) and (max-width: 1024px) and (orientation: portrait) {
      #ui-inventory {
        bottom: 95.2667px !important;
      }

      .inventory {
        width: 80%;
      }

      .items-display {
        height: 442px;
      }
    }

    /* width */
    ::-webkit-scrollbar {
      width: 8px;
    }
  
    /* Track */
    ::-webkit-scrollbar-track {
      background: transparent;
    }
  
    /* Handle */
    ::-webkit-scrollbar-thumb {
      background: rgba(247, 240, 231, 0.2);
      border-radius: 15px;
    }
  
    /* Handle on hover */
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(247, 240, 231, 1);
      opacity: 20%;
    }

    
    .inventory {
      display: flex;
      flex-direction: row;
      height: 100%;
      column-gap: 8px;
      font-family: var(--default-font-family);
      font-size: var(--font-size-body-l);
      pointer-events: all;
    }
    
    .tabs {
      display: flex;
      flex-direction: column;
      width: 82px;
      height: 442px;
      font-weight: 400;
      flex-shrink: 0;
      row-gap: 8px;
      
      .tab {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 82px;
        height: 82px;
        background: #1F1714B2;
        border: 2px solid var(--dark-600, #291F1B);
        cursor: pointer;
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 20px;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-sizing: border-box;
        flex-shrink: 0;
      }
      
      .small-tab {
        width: 100px;
      }
      
      .tab-left-corner {
        border-top-left-radius: 28px;
      }
      
      .tab-right-corner {
        border-top-right-radius: 28px;
      }
      
      .active-tab {
        border: 2px solid var(--yellow-500, #FFC222);
        
        .tab-icon {
          fill: var(--yellow-500, #FFC222);
        }
      }
      
      .tab-icon {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 48px;
        height: 48px;
        fill: #F7F0E7;
      }
    }
    
    .items-display {
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      padding: 19px 32px;
      width: 100%;
      background: #1F171480;
      border: 2px solid var(--dark-600, #291F1B);
      box-shadow: 0px 4px 0px 2px #1F171440;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: 20px;
      row-gap: 20px;
      
      .items-header {
        display: flex;
        flex-direction: row;
      }
      
      .filtered-header {
        font-family: var(--default-font-family);
        font-weight: 700;
        font-size: 28px;
        color: var(--brown-100);
        letter-spacing: 1.5px;
      }
      
      .item-list {
        display: flex;
        flex-direction: column;
        flex-shrink: 1
        width: 100%;
        height: 350px;
        max-height: 350px;
        overflow-y: auto;
        row-gap: 12px;
        
        .item-row {
          display: flex;
          flex-direction: row;
          width: 100%;
          height: 96px;
          column-gap: 12px;
          justify-content: center;
          font-size: 13px;
        }
        
        .item-box {
          display: flex;
          flex-direction: column;
          position: relative;
          background: #291F1BE5;
          height: 96px;
          width: 96px;
          cursor: pointer;
          border: 2px solid var(--dark-600, #291F1B);
          border-radius: var(--corner-large);
          font-weight: 400;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          padding: 16px 0px;
          color: white;
          text-shadow: var(--text-outline);
          text-align: center;
          letter-spacing: 1px;
          line-height: 120%;
          box-shadow: 0px 2px 0px 2px #1F171440;
        }
        
        .selected-box {
          background: var(--yellow-900, #332707);
          border: 3px solid var(--yellow-400, #FFCE4E);
          box-sizing: border-box;
        }

        .locked-box {
            background: #444 !important;
            border: 2px solid #888 !important;
            cursor: not-allowed !important;
            position: relative;
          }

        .locked-box::after {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.3);
            border-radius: inherit;
          }

        .lock-indicator {
            position: absolute;
            top: 5px;
            right: 5px;
            color: #ffce4e;
            z-index: 10;
          }
        
        .item-data {
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          font-family: var(--default-font-family);
          font-weight: 700;
        }
        
        .secondary-info {
          font-family: var(--default-font-family);
        }
        
        .header-info {
          font-family: var(--default-font-family);
        }
        
        .empty-box {
          background: var(--dark-600, #291F1B);
          opacity: 50%;
          
          .header-info {
            display: none;
          }
          
          .item-data {
            display: none;
          }
          
          .secondary-info {
            display: none;
          }
        }
      }
    }
`;

const inventoryMainHtml = `
    <div id="inventory" class="inventory">
      
      <section class="tabs">
        <div id="all-tab" type="all" class="tab">
          <svg class="tab-icon" height="128" viewBox="0 0 128 128">
            <path d="M60 4.83344C62.4752 3.40453 65.5249 3.40443 68 4.83344L112.999 30.8149C115.474 32.244 116.999 34.8846 116.999 37.7426V89.7045C116.999 92.5625 115.474 95.2032 112.999 96.6323L68 122.614C65.5249 124.043 62.4752 124.043 60 122.614L15.001 96.6323C12.5258 95.2032 11.001 92.5626 11.001 89.7045V37.7426C11.001 34.8845 12.5258 32.2439 15.001 30.8149L60 4.83344ZM20.6338 32.4936C20.5578 32.4951 20.4819 32.4977 20.4062 32.5024C20.1789 32.5165 19.9534 32.5451 19.7314 32.5873C19.5834 32.6155 19.4363 32.6495 19.292 32.6899C19.2197 32.7101 19.1473 32.733 19.0762 32.7563C18.8634 32.8259 18.6552 32.9083 18.4551 33.0043C18.0544 33.1967 17.6826 33.4416 17.3545 33.7348C17.245 33.8327 17.1402 33.9358 17.041 34.0444C16.8925 34.2069 16.7562 34.382 16.6338 34.5678C16.1437 35.3118 15.9455 36.134 16.0098 36.9311C16.0258 37.1307 16.0591 37.329 16.1074 37.5239C16.1235 37.5887 16.1405 37.6541 16.1602 37.7182C16.1993 37.8462 16.2459 37.9728 16.2988 38.0971C16.3518 38.2215 16.412 38.3436 16.4785 38.4633C16.8777 39.1821 17.5178 39.8079 18.3672 40.2377L46.8271 54.6352C54.5208 58.5273 59.2617 65.721 59.2617 73.5053V111.903C59.2619 114.195 61.3824 116.052 63.998 116.052C64.0825 116.052 64.1666 116.05 64.25 116.046C64.3337 116.05 64.4191 116.052 64.5039 116.052C67.1192 116.052 69.24 114.194 69.2402 111.903V73.5053C69.2402 65.721 73.9792 58.5273 81.6729 54.6352L110.134 40.2377C112.399 39.0916 113.175 36.5526 111.867 34.5678C111.458 33.9476 110.894 33.4554 110.242 33.1059C110.134 33.0479 110.024 32.9938 109.911 32.9438C109.538 32.778 109.141 32.6553 108.733 32.5805C108.597 32.5555 108.46 32.5354 108.321 32.5209C108.095 32.4974 107.867 32.4884 107.638 32.4936C106.874 32.5109 106.104 32.6903 105.396 33.0483L64.3789 53.7993L64.3164 53.8217C64.2732 53.8318 64.2277 53.8318 64.1846 53.8217C64.1633 53.8167 64.1426 53.8091 64.123 53.7993L23.1055 33.0483C22.3975 32.6901 21.627 32.511 20.8633 32.4936H20.6338Z"/>
          </svg>
        </div>
        <div id="seeds-tab" type="seed" class="tab active-tab">
          <svg class="tab-icon" viewBox="0 0 128 128" fill="none">
            <path d="M38.4946 14.3553C38.7806 12.7116 40.4206 11.6662 42.037 12.0974L112.89 30.9961C114.507 31.4273 115.402 33.1489 114.824 34.7148L109.282 49.7299L35.7519 30.117L38.4946 14.3553Z"/>
            <path fill-rule="evenodd" clip-rule="evenodd" d="M107.379 55.6384C107.379 55.6384 105.824 82.1323 103.476 94.4097C102.212 101.019 99.9549 107.501 98.14 112.077C96.6351 115.872 92.4954 117.765 88.5428 116.711L20.069 98.4468C16.1166 97.3925 13.4833 93.6922 14.0858 89.6574C14.8125 84.7908 16.113 78.0539 18.3381 71.7007C22.4699 59.9033 34.4193 36.2062 34.4319 36.1811L107.379 55.6384ZM46.3088 57.4311C45.0576 56.4342 43.2332 56.959 42.8266 58.5041C40.3407 67.9507 40.5154 86.183 54.5466 91.0631C55.572 91.4197 56.6975 90.9688 57.1638 89.9905C60.3891 83.2232 61.6411 69.6473 46.3088 57.4311ZM86.5266 77.6733C86.8941 76.3803 85.9502 75.1518 84.6153 75.0127C67.1958 73.1995 62.3799 82.3583 62.0431 88.4399C61.9939 89.3289 62.5355 90.1312 63.3529 90.4811C76.5016 96.1094 84.4556 84.9593 86.5266 77.6733Z"/>
          </svg>
        </div>
        <div id="crops-tab" type="crop" class="tab">
          <svg class="tab-icon"viewBox="0 0 128 128" fill="none">
            <path d="M45.7255 18.5035C49.4409 20.5613 48.3661 33.2148 46.5389 43.7408C43.778 43.1837 40.8828 42.8387 38.0087 42.8399C36.8877 34.9663 33.1593 23.9698 20.6542 9.51804C17.1456 5.4632 39.4314 15.0178 45.7255 18.5035Z" />
            <path d="M93.6232 43.106C99.9172 46.5916 119.686 60.3274 114.272 59.4406C92.947 55.9467 80.7881 59.2458 73.229 62.6466C71.9256 60.4493 70.3491 58.3761 68.6508 56.4747C77.449 49.3336 89.6451 40.904 93.6232 43.106Z" />
            <path d="M75.8937 18.3277C78.4325 20.7139 76.1017 38.5289 74.1114 41.8366C73.0387 43.6187 68.1937 47.8912 63.6936 51.6332C61.814 50.0227 59.9555 48.6505 58.2915 47.5723C56.5235 46.7466 54.4227 45.9158 52.1131 45.1852C53.6244 38.8184 55.5599 31.5626 55.5599 31.5626C55.62 31.5124 72.4761 17.4131 75.8937 18.3277Z" />
            <path d="M54.5401 54.5149C61.1813 58.9868 71.9331 70.4484 63.1654 81.5779C53.3019 91.9371 31.3373 112.816 17.217 119.214C15.5464 119.97 13.7268 118.952 13.6012 117.186C12.5419 102.291 21.081 73.9023 25.6666 60.5909C31.4913 47.8148 46.8312 50.9554 54.1529 54.2979C54.2907 54.3608 54.4152 54.4308 54.5401 54.5149Z" />
          </svg>
        </div>
         <div id="tools-tab" type="tool" class="tab">
          <svg class="tab-icon"viewBox="0 0 128 128" fill="none">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M61.6824 67.6927C63.1475 68.5384 65.5883 70.2887 68.0834 72.2269C69.1906 73.087 70.248 73.9383 71.1713 74.7035L70.7334 76.2352C70.3113 77.7104 71.0708 79.2665 72.4938 79.8416L85.1251 84.9458C86.9146 85.669 87.5658 87.8688 86.4581 89.4489L71.013 111.48C70.5668 112.116 69.8911 112.555 69.128 112.703L34.7318 119.382C33.2637 119.667 31.81 118.828 31.3228 117.414L19.9104 84.2965C19.6573 83.5617 19.6995 82.7574 20.0277 82.053L31.3907 57.6658C32.2056 55.9167 34.4364 55.3805 35.9576 56.5679L46.6957 64.9517C47.9054 65.8961 49.6331 65.7756 50.7001 64.6726L51.8693 63.4624C52.9283 63.8474 54.1504 64.3152 55.4112 64.825C58.0139 65.8774 60.4173 66.9626 61.6824 67.6927ZM59.6238 82.5126C60.4009 81.5934 59.8334 80.1792 58.6361 80.0525L55.2754 79.6976C54.8532 79.653 54.4694 79.4314 54.2196 79.0883L52.2318 76.3561C51.5234 75.3832 50.0145 75.5988 49.6068 76.7312L41.3739 99.5979C40.8074 101.171 42.8517 102.351 43.9314 101.074L59.6238 82.5126Z" />
            <path fill-rule="evenodd" clip-rule="evenodd" d="M106.424 26.501C107.859 27.3294 108.351 29.1641 107.522 30.5989L100.566 42.6443C100.168 43.3332 99.5121 43.8358 98.7434 44.0417L83.2253 48.1984C82.6212 48.3602 82.0811 48.701 81.702 49.1984C78.0185 54.0307 73.6005 62.9082 72.2399 65.7124C71.9647 66.2797 71.8859 66.9185 71.9655 67.5439C71.9855 67.7008 72.0048 67.8729 72.024 68.0564C72.0025 68.0396 71.9806 68.0229 71.9591 68.0062C69.4334 66.0442 66.5717 63.959 64.522 62.7759C62.6971 61.7227 59.858 60.4665 57.2585 59.4115C57.383 59.3569 57.5016 59.3064 57.6126 59.2599C58.1943 59.0161 58.7082 58.6285 59.062 58.1065C60.811 55.5266 66.2926 47.2629 68.6371 41.6577C68.8783 41.0808 68.9042 40.4432 68.7423 39.8393L64.5836 24.3258C64.3777 23.5574 64.4859 22.7388 64.8837 22.0498L71.8403 10.0045C72.669 8.56965 74.5043 8.07804 75.9395 8.90644L106.424 26.501ZM82.3332 22.2697C80.898 21.4413 79.0628 21.9331 78.234 23.3677L76.1658 26.9488C75.7679 27.6378 75.66 28.4572 75.866 29.2257L77.8348 36.5711C78.2638 38.1714 79.9095 39.1213 81.5103 38.6925L88.858 36.7243C89.6268 36.5183 90.2826 36.0153 90.6806 35.3262L92.7488 31.7452C93.5772 30.3104 93.0855 28.4756 91.6504 27.6473L82.3332 22.2697Z" />
          </svg>
        </div>
        <div id="pets-tab" type="pet" class="tab">
          <svg class="tab-icon" viewBox="0 0 128 128" fill="none">
            <path d="M62.5152 62.8998C73.1587 65.5769 95.0926 87.7871 82.8066 110.534C80.415 113.681 77.1596 119.663 57.8498 105.392C57.133 104.855 53.1321 102.577 51.9754 102.267C50.8187 101.957 46.2145 101.927 45.3256 102.034C21.4721 104.731 21.6417 97.9219 21.1433 93.9992C21.8684 68.1536 51.9594 59.8934 62.5152 62.8998Z" />
            <path d="M51.8123 13.5208C58.2953 13.5209 68.165 19.3319 66.2755 33.9831C64.3425 48.9717 57.1055 52.2502 52.2721 52.4404L51.8123 52.4492C46.9912 52.4492 39.3444 49.4551 37.3491 33.9831C35.4596 19.3318 45.3292 13.5208 51.8123 13.5208Z" />
            <path d="M15.1262 36.0665C19.7524 34.1165 28.5399 35.2939 31.5934 46.3161C34.8178 57.9557 30.2617 62.3925 26.8217 63.8434C23.3815 65.2937 17.0255 65.458 10.9536 55.0188C5.20371 45.1332 10.5004 38.0174 15.1262 36.0665Z" />
            <path d="M96.4976 25.4244C90.7941 22.3364 79.6103 22.6374 74.0149 36.0583C68.2002 50.0056 72.8298 56.4653 76.9206 59.0486L77.3139 59.2871C81.4891 61.6993 89.6074 62.9323 99.0659 50.5317C108.023 38.7888 102.379 28.818 96.7644 25.5741L96.4976 25.4244Z" />
            <path d="M117.27 63.4551C114.238 59.4517 106.04 56.0745 97.888 64.0922C89.2801 72.5589 91.0088 78.681 93.263 81.6588C95.5176 84.6361 100.94 87.9586 111.414 81.9561C121.333 76.2719 120.302 67.4592 117.27 63.4551Z" />
          </svg>
        </div>
      </section>
      
      <section class="items-display">
        <section class="items-header">
          <span class="filtered-header">Seeds</span>
        </section>
        <section class="item-list">
        </section>
      </section>
    </div>
`;

const inventoryItemRowHtml = `
    <div class="item-box">
        <span class="header-info"></span>
        <span class="item-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
    </div>
    <div class="item-box">
        <span class="header-info"></span>
        <span class="item-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
    </div>
    <div class="item-box">
        <span class="header-info"></span>
        <span class="item-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
    </div>
    <div class="item-box">
        <span class="header-info"></span>
        <span class="item-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
    </div>
    <div class="item-box">
        <span class="header-info"></span>
        <span class="item-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
    </div>
    <div class="item-box">
        <span class="header-info"></span>
        <span class="item-data">Shovel</span>
        <span class="secondary-info">[Destroy Plants]</span>
    </div>
`;

const inventoryUi = {
    main: undefined,
    tabs: [],
    header: undefined,
    inventoryItemsParent: undefined,
    inventoryItems: [],
}

let activeFilterTab;
let inventoryInitialized = false;

let player;

const eventListeners = [];
const documentListeners = []

let equipAudio;
let unequipAudio;
let buttonClickAudio;
let openUiAudio;
let closeAudio;

// Called only once when the behavior is instantiated
this.init = function(game) {
    player = game.player;
}

// Called when the behavior is disposed
this.dispose = function() {
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = player;
    object.userData.updateWholeInventory = updateWholeInventory;
    object.userData.announceFullInventory = announceFullInventory;
    setEventListeners();
    loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeElementListeners(true);
    removeEventListener();
    detachUI();
}

//#region Event Listeners
function setEventListeners() {
    object.addEventListener("fetch-inventory", fetchInventoryEvent)
    object.addEventListener("get-inventory-item-data", getInventoryItemData)
    object.addEventListener("get-inventory-item-action", getInventoryItemAction);
    object.addEventListener("set-active-hotbar-item", setActiveHotbarItem);
    object.addEventListener("assign-item-to-hotbar", assignItemToHotbarSlot);
    object.addEventListener("remove-item-from-hotbar", removeItemFromHotbarSlot);
    EventBus.instance.subscribe("open-inventory", onOpenInventoryEvent);
    object.userData.getFilteredInventory = getFilteredInventory;
    object.userData.checkFullInventory = checkFullInventory;
    document.addEventListener("pointerup", onPointerUp);
}

function removeEventListener() {
    object.removeEventListener("fetch-inventory", fetchInventoryEvent)
    object.removeEventListener("get-inventory-item-data", getInventoryItemData);
    object.removeEventListener("get-inventory-item-action", getInventoryItemAction);
    object.removeEventListener("set-active-hotbar-item", setActiveHotbarItem);
    object.removeEventListener("assign-item-to-hotbar", assignItemToHotbarSlot);
    object.removeEventListener("remove-item-from-hotbar", removeItemFromHotbarSlot);
    EventBus.instance.unsubscribe("open-inventory", onOpenInventoryEvent);
    document.removeEventListener("pointerup", onPointerUp);
}
//#endregion

//#region UI
function setupBagInventory() {
    if (inventoryInitialized)
      return;

    activeFilterTab = inventory.activeTab;
    drawUI();
}

function checkInventoryCount() {
  if ( !inventory?.content ) return;
  object.userData.isInventoryFull = inventory.content.length >= inventory.limit;
}

function getInventoryCapacity() {
	return { count: inventory.content.length, limit: inventory.limit };
}

function sortInventory() {
  //sort items alphabetically - ignore mutationss
  try {
    inventory.content.sort((a, b) => {
      const nameA = (a.itemData?.name || "").toLowerCase();
      const nameB = (b.itemData?.name || "").toLowerCase();
      
      if (a.locked && b.locked) {
        return 0;
      }
      
      return nameA.localeCompare(nameB);
    });
  } catch (error) {
    console.error("Failed to sort inventory:", error);
  }
}


function checkFullInventory(itemId) {
  const existingItem = inventory.content.find((x) => { return x.itemData.itemId === itemId });
  const needsNewSlot =  !existingItem?.itemData?.isStackable || !existingItem;

  if (object.userData.isInventoryFull && needsNewSlot)
    return true;

  return false;
}

let hudContainer;
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-inventory";
    element.classList.add("hud");
    element.innerHTML = inventoryMainHtml;

    // Store UI
    inventoryUi.main = element.querySelector("#inventory");
    inventoryUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = inventoryUi.main.id;
    });
    inventoryUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    inventoryUi.header = inventoryUi.main.querySelector(".filtered-header");

    // Set Tab Events
    const tabsParent = inventoryUi.main.querySelector(".tabs");
    for (let i = 0; i < tabsParent.children.length; i++) {
        const tabChild = tabsParent.children[i];
        const tabType = tabChild.getAttribute("type");
        
        if (tabType === activeFilterTab) {
            tabChild.classList.add("active-tab");
            tabChild.querySelector(".tab-icon").classList.add("active-tab-icon");
        } else {
            tabChild.classList.remove("active-tab");
            tabChild.querySelector(".tab-icon").classList.remove("active-tab-icon");
        }

        inventoryUi.tabs.push(tabChild);

        tabChild.addEventListener("click", () => {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
            activeFilterTab = tabType;
            changeInventoryTab();
        });
        
    }
    inventoryUi.inventoryItemsParent = inventoryUi.main.querySelector(".item-list");

    filterInventoryBasedOnTab();
    
    // Set on Tap Event for Mobile
    if (globalThis.isMobile) {
      const onInventoryBoxTouchEnd = (event) => {
        if (object.userData.isDraggingItem)
          return;

        const draggedItemId = object.userData.draggedItemId;
        touchStartX = -1;
        touchStartY = -1;

        const touch = event.changedTouches[0];
        const target = document.elementFromPoint(touch.clientX, touch.clientY);

        const box = target?.closest('[inventoryBox]');
       
        if (box) {
          const isEquipped = box.classList.contains("selected-box");
          equipItemFromInventory(draggedItemId, !isEquipped);
        }
      }

      document.addEventListener("touchend", onInventoryBoxTouchEnd);
      documentListeners.push({
        element: document,
        event: "touchend",
        action: onInventoryBoxTouchEnd
      });
    }

    // Append UI to Container
    globalThis.registerHudElement('ui-inventory', element, { bottom: 92, isHorizontalCentered: true, anchor: "left bottom", minScale: 0.5 });

    const style = document.createElement("style");
    style.id = "inventory-style";
    style.textContent = inventoryStyle;
    document.head.appendChild(style);

    toggleInventoryUI(false, false);

    inventoryInitialized = true;
}

function changeInventoryTab() {
    for (let i = 0; i < inventoryUi.tabs.length; i++) {
        const tab = inventoryUi.tabs[i];

        if (tab.getAttribute("type") === activeFilterTab) {
            tab.classList.add("active-tab");
            tab.querySelector(".tab-icon").classList.add("active-tab-icon");
        } else {
            tab.classList.remove("active-tab");
            tab.querySelector(".tab-icon").classList.remove("active-tab-icon");
        }
    }

    filterInventoryBasedOnTab();
}

function removeElementListeners(includeDocument = false) {
  if (eventListeners.length <= 0)
    return;

  for (let i = 0; i < eventListeners.length; i++) {
    const data = eventListeners[i];
    const element = data.element;
    const event = data.event;

    element.removeEventListener(event, data.action);
  }
  
  eventListeners.length = 0;

  if (!includeDocument)
    return;

   for (let i = 0; i < documentListeners.length; i++) {
    const data = documentListeners[i];
    const element = data.element;
    const event = data.event;

    element.removeEventListener(event, data.action);
  }
  
  documentListeners.length = 0;
}

let touchStartX = -1;
let touchStartY = -1;
let touchStartTime = 0;

function filterInventoryBasedOnTab() {

	if ( !inventory?.content ) return;
	
    removeElementListeners();
    sortInventory();
    inventoryUi.inventoryItemsParent.replaceChildren();
    let filteredItems = activeFilterTab === "all" ? inventory.content : getFilteredInventory(activeFilterTab);

    if ( activeFilterTab === 'pet' ) 
      filteredItems = getFilteredInventory("egg").concat(filteredItems);
    else if ( activeFilterTab === 'seed' ) 
      filteredItems = getFilteredInventory("seed-pack").concat(filteredItems);

    let header = globalThis.capitalizeFirstLetter(activeFilterTab);
    if (activeFilterTab !== "all")
        header += "s";
    if (activeFilterTab === "tool")
        header = "Gear";

    inventoryUi.header.textContent = header;

    if (filteredItems.length <= 0)
        return;

    const numRows = Math.ceil(filteredItems.length / ITEM_PER_ROW);
    let itemIdx = 0;

    for (let i = 0; i < numRows; i++) {
        const itemRow = document.createElement("div");
        itemRow.classList.add("item-row");
        itemRow.innerHTML = inventoryItemRowHtml;

        for (let j = 0; j < ITEM_PER_ROW; j++) {
            const itemBox = itemRow.children[j];
            if (itemIdx >= filteredItems.length) {
                itemBox.classList.add("empty-box");
                continue;
            }

            const item = filteredItems[itemIdx];

            // Drag Related
            if (!item || !item.itemData) {
                console.warn("Invalid item data at index:", itemIdx, item);
                itemBox.classList.add("empty-box");
                itemIdx++;
                continue;
            }

            updateItemBoxForLockedState(itemBox, item);

            if (isItemLocked(item)) {
                itemBox.classList.add("locked-box");
                itemBox.style.opacity = "0.6";
                
                let lockIndicator = itemBox.querySelector(".lock-indicator");
                if (!lockIndicator) {
                    lockIndicator = document.createElement("div");
                    lockIndicator.className = "lock-indicator";
                    lockIndicator.innerHTML = `
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="position: absolute; top: 5px; right: 5px;">
                            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM15.1 8H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                        </svg>
                    `;
                    itemBox.appendChild(lockIndicator);
                }
            } else {
                itemBox.classList.remove("locked-box");
                itemBox.style.opacity = "1";
                
                // Remove lock indicator if exists
                const lockIndicator = itemBox.querySelector(".lock-indicator");
                if (lockIndicator) {
                    lockIndicator.remove();
                }
            }

            // Drag Related - ALWAYS make draggable regardless of lock status (BUT NOT CLICKABLE/SELECTABLE)
            itemBox.setAttribute("draggable", globalThis.isMobile);
            itemBox.setAttribute("inventoryBox", "");
            
            if (!globalThis.isMobile) {
              //Revised old native HTML5 drag event with custom drag event on desktop..
                let ghost = null;
                let dragging = false;
                let startX = 0, startY = 0;
                const DRAG_THRESHOLD = 4;

                const copyComputedStyles = (sourceEl, targetEl) => {
                    const computed = window.getComputedStyle(sourceEl);
                    for (const key of computed) {
                        try {
                            targetEl.style[key] = computed.getPropertyValue(key);
                        } catch (e) {}
                    }
                };

                const moveGhost = (e) => {
                    if (!ghost) return;
                    ghost.style.left = `${e.clientX + 12}px`;
                    ghost.style.top = `${e.clientY + 12}px`;
                };

                const onPointerDown = (e) => {
                    startX = e.clientX;
                    startY = e.clientY;
                    dragging = false;

                    const onPointerMove = (ev) => {
                        if (!dragging) {
                            const dx = Math.abs(ev.clientX - startX);
                            const dy = Math.abs(ev.clientY - startY);
                            if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
                                dragging = true;

                                ghost = itemBox.cloneNode(true);
                                ghost.classList.add("ghost");
                                copyComputedStyles(itemBox, ghost);
                                for (let ci = 0; ci < itemBox.children.length; ci++) {
                                    copyComputedStyles(itemBox.children[ci], ghost.children[ci]);
                                }

                                ghost.style.position = "fixed";
                                ghost.style.pointerEvents = "none";
                                ghost.style.opacity = "0.9";
                                ghost.style.zIndex = "1000";
                                ghost.style.margin = "0";
                                ghost.style.transform = "scale(0.95)";
                                document.body.appendChild(ghost);

                                document.body.style.cursor = "copy";
                            }
                        }
                        if (dragging) moveGhost(ev);
                    };

                    const onPointerUp = (ev) => {
                        if (dragging) {
                            const dropTarget = document.elementFromPoint(ev.clientX, ev.clientY);
                            const slot = dropTarget ? dropTarget.closest("[hotbarIdx]") : null;

                            if (slot) {
                                const hotbarIdx = Number(slot.getAttribute("hotbarIdx"));
                                object.dispatchEvent({
                                    type: "assign-item-to-hotbar",
                                    inventoryItemId: item.inventoryItemId,
                                    hotbarIdx
                                });
                            } else {
                                // Only allow equipping if item is NOT locked
                                if (!isItemLocked(item)) {
                                    const isEquipped = itemBox.classList.contains("selected-box");
                                    equipItemFromInventory(item.inventoryItemId, !isEquipped);
                                }
                            }

                            if (ghost) ghost.remove();
                            ghost = null;
                            document.body.style.cursor = "";
                        } else {
                            if (!isItemLocked(item)) {
                                const isEquipped = itemBox.classList.contains("selected-box");
                                equipItemFromInventory(item.inventoryItemId, !isEquipped);
                            }
                        }

                        document.removeEventListener("pointermove", onPointerMove);
                        document.removeEventListener("pointerup", onPointerUp);
                    };

                    document.addEventListener("pointermove", onPointerMove);
                    document.addEventListener("pointerup", onPointerUp);
                };

                itemBox.addEventListener("pointerdown", onPointerDown);
                eventListeners.push({ element: itemBox, event: "pointerdown", action: onPointerDown });

            } else {
                const EDGE_THRESHOLD = 5;
                const SAFE_DRAG_THRESHOLD = 5;
                const TAP_MAX_DISTANCE = 8;

                const existingStyle = document.getElementById("inventory-spacing-style");
                if (!existingStyle) {
                    const style = document.createElement("style");
                    style.id = "inventory-spacing-style";
                    style.innerHTML = `
                        #ui-inventory .item-row {
                            display: flex;
                            column-gap: 15px;
                            margin-bottom: 5px;
                        }
                    `;
                    document.head.appendChild(style);
                }

                let touchStartX = -1;
                let touchStartY = -1;
                let isClickCandidate = false;
                let isInsideSafeZone = false;
                let draggedItemId = null;
                let dragStarted = false;
                let ghost = null;

                const copyComputedStyles = (sourceEl, targetEl) => {
                    const computed = window.getComputedStyle(sourceEl);
                    for (const key of computed) targetEl.style[key] = computed.getPropertyValue(key);
                };

                const moveGhost = (touch) => {
                    if (ghost && dragStarted) {
                        ghost.style.display = "flex";
                        ghost.style.left = `${touch.pageX}px`;
                        ghost.style.top = `${touch.pageY}px`;
                    }
                };

                const onTouchStart = (event) => {
                    const touch = event.touches[0];
                    touchStartX = touch.clientX;
                    touchStartY = touch.clientY;

                    const rect = itemBox.getBoundingClientRect();
                    const x = touch.clientX - rect.left;
                    const y = touch.clientY - rect.top;

                    isInsideSafeZone =
                        x > EDGE_THRESHOLD &&
                        x < rect.width - EDGE_THRESHOLD &&
                        y > EDGE_THRESHOLD &&
                        y < rect.height - EDGE_THRESHOLD;

                    if (!isInsideSafeZone) {
                        draggedItemId = null;
                        isClickCandidate = false;
                        dragStarted = false;
                        return;
                    }

                    draggedItemId = item.inventoryItemId;
                    isClickCandidate = true;
                    dragStarted = false;

                    ghost = itemBox.cloneNode(true);
                    ghost.classList.add("ghost");
                    copyComputedStyles(itemBox, ghost);
                    ghost.style.position = "absolute";
                    ghost.style.pointerEvents = "none";
                    ghost.style.opacity = "0.7";
                    ghost.style.display = "none";

                    const sourceChildren = itemBox.children;
                    const ghostChildren = ghost.children;
                    for (let i = 0; i < sourceChildren.length; i++)
                        copyComputedStyles(sourceChildren[i], ghostChildren[i])
                      
                    // hudContainer.appendChild(ghost);
                    globalThis.appendToWrapperOnly(ghost);
                    object.userData.ghost = ghost;
                    object.userData.draggedItemId = draggedItemId;

                    moveGhost(touch);
                };

                const onTouchMove = (event) => {
                    if (touchStartX === -1 || touchStartY === -1 || !isInsideSafeZone || !draggedItemId) return;

                    const touch = event.touches[0];
                    const dx = touch.clientX - touchStartX;
                    const dy = touch.clientY - touchStartY;

                    if (!dragStarted) {
                      // Only start drag if horizontal movement dominates
                        if (Math.abs(dx) > SAFE_DRAG_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
                            dragStarted = true;
                            object.userData.isDraggingItem = true;
                            isClickCandidate = false;
                            event.preventDefault();
                        }
                    }

                    if (dragStarted) {
                        object.userData.isDraggingItem = true;
                        event.preventDefault();
                        moveGhost(touch);
                    }
                };

                const onTouchEnd = (event) => {
                    const touch = event.changedTouches[0];
                    const totalDx = Math.abs(touch.clientX - touchStartX);
                    const totalDy = Math.abs(touch.clientY - touchStartY);

                    const isTap = totalDx < TAP_MAX_DISTANCE && totalDy < TAP_MAX_DISTANCE;

                    // Only allow tap equipping if item is NOT locked AND it's a tap (not drag)
                    if (isClickCandidate && isTap && draggedItemId && !isItemLocked(item)) {
                        const isEquipped = itemBox.classList.contains("selected-box");
                        equipItemFromInventory(draggedItemId, !isEquipped);
                    }

                    touchStartX = -1;
                    touchStartY = -1;
                    draggedItemId = null;
                    dragStarted = false;
                    isClickCandidate = false;
                    isInsideSafeZone = false;

                    if (ghost && ghost.parentNode) ghost.remove();
                };

                itemBox.addEventListener("touchstart", onTouchStart);
                itemBox.addEventListener("touchmove", onTouchMove, { passive: false });
                itemBox.addEventListener("touchend", onTouchEnd);

                eventListeners.push({ element: itemBox, event: "touchstart", action: onTouchStart });
                eventListeners.push({ element: itemBox, event: "touchmove", action: onTouchMove });
                eventListeners.push({ element: itemBox, event: "touchend", action: onTouchEnd });
            }

            // General Data Related
            itemBox.querySelector(".item-data").textContent = item.itemData.name;

            // Selected Related
            if (inventory.activeInventoryItem === item.inventoryItemId) {
              itemBox.classList.add("selected-box");
            }

            // Crop Related
            if (item.itemData.type === "crop") {
              if (!item.itemData.customData) {
                itemBox.querySelector(".header-info").style.display = "none";
              } else {
                const { growthMutation, environmentMutations = [], environmentMutationDetails } = item.itemData.customData;

                if (growthMutation === "None" && environmentMutations.length <= 0) {
                  itemBox.querySelector(".header-info").style.display = "none";
                } else {
                  const detailsMap = {};
                  if (environmentMutationDetails) {
                    for (let i = 0; i < environmentMutationDetails.length; i++) {
                      const detail = environmentMutationDetails[i];
                      if (detail && detail.type) {
                        detailsMap[detail.type.toLowerCase()] = detail;
                      }
                    }
                  }

                  const seenEventIds = new Set();
                  const uniqueMutations = [];
                  const MAX_MUTATION_DISPLAY = 2;
                  const MUTATION_CHAR_LIMIT = 6;

                  const addMutation = (displayName, uniqueKey) => {
                    if (!displayName)
                      return;
                    const key = uniqueKey || displayName.toLowerCase();
                    if (seenEventIds.has(key))
                      return;
                    seenEventIds.add(key);
                    uniqueMutations.push(displayName);
                  };

                  if (growthMutation && growthMutation !== "None")
                    addMutation(growthMutation, growthMutation);

                  if (environmentMutations) {
                    for (let i = 0; i < environmentMutations.length; i++) {
                      const mutation = environmentMutations[i];
                      if (!mutation)
                        continue;

                      const mutationKey = mutation.toLowerCase();
                      let displayName;
                      let uniqueKey;

                      if (mutationKey.startsWith("custom") && detailsMap[mutationKey]) {
                        displayName = detailsMap[mutationKey].displayName;
                        uniqueKey = detailsMap[mutationKey].eventId || displayName;
                      } else {
                        displayName = mutation;
                        uniqueKey = mutationKey;
                      }

                      addMutation(displayName, uniqueKey);
                    }
                  }

                  if (uniqueMutations.length <= 0) {
                    itemBox.querySelector(".header-info").style.display = "none";
                  } else {
                    const truncatedMutations = [];
                    for (let i = 0; i < uniqueMutations.length && i < MAX_MUTATION_DISPLAY; i++) {
                      const displayName = uniqueMutations[i];
                      truncatedMutations.push(
                        displayName.length > MUTATION_CHAR_LIMIT
                          ? `${displayName.slice(0, MUTATION_CHAR_LIMIT)}...`
                          : displayName
                      );
                    }

                    const remainingCount = Math.max(uniqueMutations.length - truncatedMutations.length, 0);
                    let headerInfo = `[${truncatedMutations.join(", ")}`;
                    if (remainingCount > 0) {
                      if (truncatedMutations.length)
                        headerInfo += ", ";
                      headerInfo += `+${remainingCount}`;
                    }
                    headerInfo += "]";

                    const headerInfoElement = itemBox.querySelector(".header-info");
                    headerInfoElement.style.display = "flex";
                    headerInfoElement.textContent = headerInfo;
                  }
                }
              }
            } else {
              itemBox.querySelector(".header-info").style.display = "none";
            }

          // Secondary Info
          let showSecondaryInfo = false;
          let infoText = "";

          if (item.itemData.isConsumable) {
            showSecondaryInfo = true;
            infoText = `[x${item.itemData.uses}]`;
          } else if (item.itemData.name === "Shovel") {
            showSecondaryInfo = true;
            infoText = "[Destroy Plants]";
          } else if (item.itemData.type === "crop" && item.itemData.customData) {
            if (item.itemData.customData.mass) {
              showSecondaryInfo = true;
              infoText = `[${item.itemData.customData.mass} kg]`;
            }
          }
    
          itemBox.querySelector(".secondary-info").style.display = showSecondaryInfo ? "flex" : "none";
          itemBox.querySelector(".secondary-info").textContent = infoText;

          itemIdx++;
        }
        inventoryUi.inventoryItemsParent.appendChild(itemRow);
    }
}

function toggleInventoryUI(toggle, playAudio = true) {
    inventoryUi.main.style.display = toggle ? "flex" : "none";
    inventoryOpen = toggle;
    //close shopUI to avoid overlapping.
    EventBus.instance.send("display-shop", { toggle: false });
    if (toggle) {
      openUiAudio?.stop();
      openUiAudio?.play();
    } else {
      if (playAudio) {
        closeAudio?.stop();
        closeAudio?.play();
      }
    }
    EventBus.instance.send("secondary-btns.update-icons", { button: "bag", active: toggle });
}

function detachUI() {
    const styleTag = document.querySelector("#inventory-style");
    if (styleTag)
        styleTag.remove();
}

//#endregion

//#region Events
function onPointerUp(event) {
  if (event.button === 0 && inventoryUi.main) {
    if (globalThis.hoverUi !== inventoryUi.main.id && inventoryOpen && globalThis.hoveredElement !== "bag")
      toggleInventoryUI(false);
  }
}

function onOpenInventoryEvent(event, data) {
    toggleInventoryUI(!inventoryOpen);
}
//#endregion

//#region Inventory Management
function fetchInventoryEvent(event) {
    fetchClientInventory();
}

function getInventoryItemData(event) {
    const inventoryItem = inventory?.content.find((x) => { return x.inventoryItemId === event.id });

    if (!inventoryItem) {
        object.userData.retrievedItemData = undefined;
		console.warn('[INVENTORY] Inventory has no content');
        return;
    }

    object.userData.retrievedItemData = {
        inventoryItemId: inventoryItem.inventoryItemId,
        itemData: inventoryItem.itemData,
        locked: inventoryItem.locked
    };
}
function getInventoryItemAction(event) {
    if (!inventory || !inventory.content) {
      object.userData.retrievedItemAction = undefined;
      return;
    }
    
    const inventoryItem = inventory.content.find((x) => { return x.inventoryItemId === event.id });

    object.userData.retrievedItemAction = {
        action: inventoryItem ? inventoryItem.itemData.action : undefined,
        customData: inventoryItem ? inventoryItem.itemData.customData : undefined,
        uses: inventoryItem ? inventoryItem.itemData.uses : undefined,
    }
}

let prevActiveItemId = null;
function setActiveHotbarItem(event) {
    
    object.userData.activeSlot = event.hotbarIdx;

    toggleHotbarSlotPatch(event.hotbarIdx);
}

function assignItemToHotbarSlot(event) {
    assignItemToHotbarSlotPatch(event.inventoryItemId, event.hotbarIdx);
}

function removeItemFromHotbarSlot(event) {
    removeItemFromHotbarSlotPatch(event.hotbarIdx);
}

function updateWholeInventory(newInventory) {
    setInventory(newInventory);
}

function announceFullInventory() {
  EventBus.instance.send("show-announcement-notif", { id: "full-inventory", notif: "Max backpack space. Go sell!", type: "error", isStackable: true })
}

function setInventory(newInventory) {
    if (!newInventory && !newInventory.content)
      return;

    const prevActiveItem = inventory?.activeInventoryItem;
    inventory = newInventory;

    object.userData.activeInventoryItem = inventory.activeInventoryItem;
    object.userData.activeSlot = inventory?.hotbar?.activeSlot ?? -1;
    object.userData.activeItemId = inventory.activeInventoryItemId;

    if (prevActiveItem !== inventory.activeInventoryItem) {
      if (inventory.activeInventoryItem) {
        unequipAudio?.stop();
        equipAudio?.stop();
        equipAudio?.play();
      } else {
        equipAudio?.stop();
        unequipAudio?.stop();
        unequipAudio?.play();
      }
    }

    // Check if there are crops to sell
    checkForSellableCrops();

    // Try Setup Bag
    setupBagInventory();
    
    checkInventoryCount();

    // Update Bag UI
    filterInventoryBasedOnTab();

    const activeItem = getActiveInventoryItem();
    if ( globalThis.ftueProgress[0] === 1 ) {
      EventBus.instance.send( 'ftue.activeItem', { activeItem: activeItem } );
    }

    // Update Hotbar UI
    object.dispatchEvent( { type: 'fill-hotbar', hotbar: inventory.hotbar } );

    // Update Held Item
    object.dispatchEvent( { type: 'item.change-active-item', activeItem: activeItem } );

    EventBus.instance.send("inventory.updated", { inventory: newInventory });

}

function getFilteredInventory(type) {
  return [...inventory.content.filter(item => item.itemData.type === type)];
}

function getActiveInventoryItem() {
    const item = inventory.content.find(item => item.inventoryItemId === inventory.activeInventoryItem);
    return item;
}

function checkForSellableCrops() {
  let sellableCropsValue = 0;
  let numberOfSellableCrop = 0;
  
  if ( !inventory?.content ) return;

  for (let i = 0; i < inventory.content.length; i++) {
    const item = inventory.content[i].itemData;
    const isLocked = inventory.content[i].locked === true;
    
    if (isLocked) {
        continue;
    }
    
    if (item?.type === 'crop' && item.customData.value >= 0) {
      sellableCropsValue += item.customData.value;
      numberOfSellableCrop++;
    }
  }

  object.userData.sellableCropsValue = sellableCropsValue;
  object.userData.numberOfSellableCrop = numberOfSellableCrop;
}
//#endregion

function onInventoryDataReceived(response) {
    if (!response.success)
      return;

    setInventory(response.data);
}

const needsSelectableUITools = ['tool001', 'tool002'];
function onHotbarSlotToggled(response) {

	if ( !response.success ) return;
	
    prevActiveItemId = object.userData.activeItemId;
    setInventory(response.data);

    if ( !!object.userData.activeItemId && needsSelectableUITools.includes(object.userData.activeItemId.toLowerCase()) ) 
      EventBus.instance.send('item.enable-selectable', { isEquipped: true } );
    else if ( !!prevActiveItemId && needsSelectableUITools.includes(prevActiveItemId.toLowerCase()) )
      EventBus.instance.send('item.enable-selectable', { isEquipped: false } );
}

//#region Websocket Messages
function fetchClientInventory() {    
    object.userData.sendWsMessage("api:inventory:get", {}, onInventoryDataReceived);
}

function assignItemToHotbarSlotPatch(inventoryItemId, index) {
    object.userData.sendWsMessage("api:inventory:hotbar:add", {
      inventoryItemId,
      hotbarIndex: index
    }, onInventoryDataReceived);
}

function removeItemFromHotbarSlotPatch(index) {
    object.userData.sendWsMessage("api:inventory:hotbar:remove", {
      hotbarIndex: index
    }, onInventoryDataReceived);
}

function toggleHotbarSlotPatch(index) {

	if ( isNaN(index) ) return;

    object.userData.sendWsMessage("api:inventory:hotbar:toggle", {
      hotbarIndex: index
    }, onHotbarSlotToggled);
}

function equipItemFromInventory(inventoryItemId, equip = true) {
  const item = inventory.content.find(item => item.inventoryItemId === inventoryItemId);
  
  if (!item) {
    console.warn("Item not found:", inventoryItemId);
    return;
  }
  
  if (isItemLocked(item)) {
    EventBus.instance.send("show-announcement-notif", { 
      id: "item-locked", 
      notif: "This item is locked and cannot be used.", 
      type: "error", 
      isStackable: true 
    });
    return;
  }

  object.userData.sendWsMessage("api:inventory:equipFromInventory", { inventoryItemId, equip }, onInventoryDataReceived);
}
//#endregion


// FORCE REFRESH INVENTORY AND UI
function forceRefreshInventoryAndHotbar(isSending = false) {
  try{
        if (!(object && object.userData && typeof object.userData.sendWsMessage === "function")) return;

    const RETOGGLE_DELAY_MS = 200;
    console.log(">>> INVENTORY: Force refreshing inventory and hotbar (isSending:", isSending, ")");

    // FETCH LATEST INVENTORY
    object.userData.sendWsMessage("api:inventory:get", {}, (response) => {
        if (!response || !response.success || !response.data) {
            console.warn(">>> INVENTORY: Refresh failed", response);
            return;
        }

        setInventory(response.data);
        try { filterInventoryBasedOnTab(); } catch (e) {}

        const hotbar = response.data.hotbar || {};
        const pickHotbarIndexForToggle = (hotbar) => {
            if (!hotbar) return 0;
            if (typeof hotbar.activeSlot === "number" && hotbar.activeSlot >= 0) return hotbar.activeSlot;

            const arr = hotbar.slots || hotbar.items || (Array.isArray(hotbar) ? hotbar : null);
            if (Array.isArray(arr)) {
                for (let i = 0; i < arr.length; i++) {
                    const s = arr[i];
                    if (s && (s.inventoryItemId || s.itemId || typeof s === "string" || typeof s === "number")) {
                        return i;
                    }
                }
                return 0;
            }
            return 0;
        };

        // FOR SENDING GIFT SHOULD TOGGLE NOTHING!
        if (isSending) {
            if (hotbar.activeSlot >= 0) {
                const idx = hotbar.activeSlot;

                object.userData.sendWsMessage("api:inventory:hotbar:toggle", { hotbarIndex: idx }, (toggleResp) => {
                    //console.log(">>> INVENTORY: Sent gift → toggled active slot (client will clear item)", toggleResp);

                    object.userData.sendWsMessage("api:inventory:get", {}, (finalResp) => {
                        if (finalResp && finalResp.success && finalResp.data) {
                            setInventory(finalResp.data);
                            try { filterInventoryBasedOnTab(); } catch (e) {}

                            // Clear active item on client so player sees empty hand
                            if (typeof object.dispatchEvent === "function") {
                                object.dispatchEvent({ type: "fill-hotbar", hotbar: finalResp.data.hotbar });
                                object.dispatchEvent({ type: "item.change-active-item", activeItem: null });
                            }
                        }
                    });
                });
            } else {
                // No active hotbar slot, just refresh inventory without toggling any hotbar slot
                //console.log(">>> INVENTORY: Sent gift → no active hotbar slot, forcing inventory refresh with toggle");
                
                const idx = pickHotbarIndexForToggle(hotbar);
                
                object.userData.sendWsMessage("api:inventory:hotbar:toggle", { hotbarIndex: idx }, () => {
                    setTimeout(() => {
                        object.userData.sendWsMessage("api:inventory:hotbar:toggle", { hotbarIndex: idx }, () => {
                            object.userData.sendWsMessage("api:inventory:get", {}, (finalResp) => {
                                if (finalResp && finalResp.success && finalResp.data) {
                                    setInventory(finalResp.data);
                                    try { filterInventoryBasedOnTab(); } catch (e) {}
                                    
                                    if (typeof object.dispatchEvent === "function") {
                                        object.dispatchEvent({ type: "fill-hotbar", hotbar: finalResp.data.hotbar });
                                        object.dispatchEvent({ type: "item.change-active-item", activeItem: null });
                                    }
                                }
                            });
                        });
                    }, RETOGGLE_DELAY_MS);
                });
            }
            return;
        }


        // RECEIVING OR REFRESHING NORMALLYYYY (TOGGLE TO CURRENT SLOT)
        const idx = pickHotbarIndexForToggle(hotbar);

        object.userData.sendWsMessage("api:inventory:hotbar:toggle", { hotbarIndex: idx }, () => {
            setTimeout(() => {
                object.userData.sendWsMessage("api:inventory:hotbar:toggle", { hotbarIndex: idx }, () => {
                    object.userData.sendWsMessage("api:inventory:get", {}, (finalResp) => {
                        if (finalResp && finalResp.success && finalResp.data) {
                            setInventory(finalResp.data);
                            try { filterInventoryBasedOnTab(); } catch (e) {}
                            if (typeof object.dispatchEvent === "function") {
                                object.dispatchEvent({ type: "fill-hotbar", hotbar: finalResp.data.hotbar });
                                const activeItem = getActiveInventoryItem();
                                object.dispatchEvent({ type: "item.change-active-item", activeItem });
                            }
                        }
                    });
                });
            }, RETOGGLE_DELAY_MS);
        });
    });
  }
  catch(e){
    console.log(">>> ERROR REFRESHING SLOT AND INVENTORY: ", e);
  }

}

function isItemLocked(item) {
    return item && item.locked === true;
}

function updateItemBoxForLockedState(itemBox, item) {
    if (isItemLocked(item)) {
        itemBox.classList.add("locked-box");
        itemBox.style.opacity = "0.6";
        itemBox.style.cursor = "not-allowed";
        
        // Add lock icon & indicator
        let lockIndicator = itemBox.querySelector(".lock-indicator");
        if (!lockIndicator) {
            lockIndicator = document.createElement("div");
            lockIndicator.className = "lock-indicator";
            lockIndicator.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="position: absolute; top: 5px; right: 5px;">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM15.1 8H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
            `;
            itemBox.appendChild(lockIndicator);
        }
    } else {
        itemBox.classList.remove("locked-box");
        itemBox.style.opacity = "1";
        itemBox.style.cursor = "pointer";
        
        // Remove lock indicator if exists
        const lockIndicator = itemBox.querySelector(".lock-indicator");
        if (lockIndicator) {
            lockIndicator.remove();
        }
    }
}

async function loadAudio() {
  const [
        equip,
        unequip,
        buttonClick,
        openUi,
        close
    ] = await Promise.all([
        globalThis.loadSound("SFX_EQUIP", "equip_Item", "sfx", false),
        globalThis.loadSound("SFX_UNEQUIP", "unequip", "sfx", false),
        globalThis.loadSound("SFX_BUTTON_CLICK_INVENTORY", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_INVENTORY", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_INVENTORY", "UI_1_2", "sfx", false),
    ]);

  equipAudio = equip;
  unequipAudio = unequip;
  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}

globalThis.getActiveInventoryItem = getActiveInventoryItem;
globalThis.forceRefreshInventoryAndHotbar = forceRefreshInventoryAndHotbar;
globalThis.fetchClientInventory = fetchClientInventory;
globalThis.getInventoryCapacity = getInventoryCapacity;
