const petViewHtml = `
<div id="pet-view-info" class="pet-view-info-window">
  <section class="header">
    <section class="pet-view-header-info">
      <span id="pet-header-name" class="text">Golden Lab</span>
      <span id="pet-rarity" class="time">[Common]</span>
    </section>
    <div class="close-btn btn">
      <svg viewBox="0 0 128 128" fill="none">
        <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
      </svg>
    </div>
  </section>

  <section class="body">
    <div class="pet-view-body-list">
      <section class="body-list">

        <section id="pet-general-view" class="body-item">
          <section class="item-info">
            <div id="image-view">
              <span id="pet-name">Dog</span>
              <img id="pet-icon" />
              <div></div>
            </div>
          </section>
        </section>

        <section id="pet-summary-view" class="body-item">
          <section class="item-info">
            <div id="description-view" class="details">
              <span id="pet-description">
                Every 60s, 5% chance to dig up a random seed.
              </span>
            </div>
          </section>
        </section>

        <section id="pet-stats-view" class="body-item">
          <section class="item-info">
            <div id="stats-view" class="details">
              <span id="pet-weight" class="text" style="display: none; width: 100%;">Weight: 4.17kg</span>
              <section id="stats-bar">
                <div id="food-stat">
                  <span class="food-text text">Hunger</span>
                  <div id="food-bar" class="progress-bar">
                    <div id="pet-food-value" class="progress-value"></div>
                    <span id="pet-food-text" class="progress-text text">1000/1000 HGR</span>
                    <div id="food-icon" class="bar-icon">
					  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" fill="none"> <path d="M7.64555 18.3854L7.2895 20.0845C7.11831 20.9012 6.2292 21.3398 5.48079 20.9768C4.98849 20.738 4.72494 20.2311 4.761 19.7262C4.25825 19.7624 3.7537 19.498 3.51589 19.0038C3.15435 18.2523 3.59115 17.3595 4.40451 17.1876L6.07035 16.8355L10.2402 12.6484L11.7996 14.2143L7.64555 18.3854Z" fill="#EFE1D0" /> <path d="M9.18663 19.223L8.93341 20.4311V20.4314C8.53735 22.3206 6.48077 23.3348 4.74979 22.4953H4.7495C4.11909 22.1895 3.65276 21.694 3.37488 21.1168C2.83296 20.8537 2.36335 20.4225 2.05624 19.8431L2.00258 19.7371C1.16631 17.9988 2.17664 15.9336 4.05799 15.5359L5.23522 15.287L10.2399 10.2617L14.1755 14.2136L9.18663 19.223Z" fill="#32200F" /> <path d="M10.2402 12.6484L6.07035 16.8355L4.40451 17.1876C3.59115 17.3595 3.15435 18.2523 3.51589 19.0038C3.7537 19.498 4.25825 19.7624 4.761 19.7262C4.72494 20.2311 4.98849 20.738 5.48079 20.9768C6.2292 21.3398 7.11831 20.9012 7.2895 20.0845L7.64555 18.3854L11.7996 14.2143L10.2402 12.6484Z" fill="#DEC4A1" /> <path d="M19.224 5.23174C21.3176 7.43237 20.8247 10.8066 18.8168 13.4321C17.6454 14.9637 14.6553 15.748 12.1933 16.0008C11.9328 16.0276 11.6818 16.1164 11.4703 16.2714C10.9078 16.6836 10.3628 17.1195 9.98258 17.4317C9.68526 17.6758 9.25059 17.658 8.97902 17.3853L7.1016 15.5001C6.83004 15.2274 6.81232 14.791 7.05541 14.4924C7.36631 14.1106 7.80044 13.5634 8.2109 12.9986C8.36529 12.7862 8.45375 12.5342 8.48039 12.2726C8.73218 9.80046 9.51321 6.79801 11.0386 5.62179C13.3706 3.8235 16.9051 2.98338 19.2245 5.23123L19.224 5.23174Z" fill="#C97F3B" /> <path d="M20.1494 14.4584C19.2629 15.6176 17.8452 16.3332 16.5403 16.7884C15.199 17.2562 13.7192 17.5356 12.4061 17.6731C11.8969 18.0485 11.4008 18.4451 11.0462 18.7363C10.0939 19.5181 8.68461 19.4743 7.7909 18.5769L5.91345 16.6917C5.0198 15.7943 4.97594 14.3793 5.75449 13.4231C6.04456 13.0669 6.43961 12.5685 6.81352 12.0571C6.95048 10.7387 7.22889 9.25306 7.69474 7.90633C8.14799 6.59604 8.86073 5.17248 10.0151 4.2823C12.9838 1.99314 17.4744 1.08686 20.3913 4.0158C23.3083 6.94474 22.6948 11.1302 20.1494 14.4584Z" fill="#32200F" /> <path d="M19.2245 5.23123C16.9051 2.98338 13.3706 3.8235 11.0386 5.62179C9.51321 6.79801 8.73218 9.80046 8.48039 12.2726C8.45375 12.5342 8.36529 12.7862 8.2109 12.9986C7.80044 13.5634 7.36631 14.1106 7.05541 14.4924C6.81232 14.791 6.83004 15.2274 7.1016 15.5001L8.97902 17.3853C9.24211 17.6494 9.6583 17.6744 9.95437 17.4538L9.98258 17.4317C10.3628 17.1195 10.9078 16.6836 11.4703 16.2714C11.6818 16.1164 11.9328 16.0276 12.1933 16.0008C14.6553 15.748 17.6454 14.9637 18.8168 13.4321C20.8247 10.8066 21.3176 7.43237 19.224 5.23174L19.2245 5.23123Z" fill="#FB9F4A" /> </svg>
                    </div>
                  </div>
                </div>
                <div id="age-stat">
                  <span id="pet-age-text" class="age-text text">Age: 1</span>
                  <div id="exp-bar" class="progress-bar">
                    <div id="pet-exp-value" class="progress-value"></div>
                    <span id="pet-exp-text" class="progress-text text">0/20 EXP</span>
                    <div id="age-icon" class="bar-icon">
					  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" fill="none"> <path d="M12.3901 19.3042C12.1504 19.1587 11.8496 19.159 11.6103 19.3051L7.13016 22.0389C6.87113 22.1953 6.62506 22.2648 6.39193 22.2474C6.1588 22.23 5.9559 22.1431 5.78321 21.9867C5.59326 21.8651 5.45942 21.7044 5.38171 21.5045C5.30401 21.3047 5.28242 21.057 5.31696 20.7616L6.53459 15.6202C6.59827 15.3513 6.50893 15.0692 6.30207 14.8859L2.31222 11.3518C2.13953 11.2128 2.01433 11.0303 1.93662 10.8044C1.85892 10.5785 1.8546 10.3439 1.92367 10.1006C1.99275 9.87472 2.11363 9.68791 2.28631 9.5402C2.459 9.3925 2.69213 9.30995 2.98569 9.29257L8.25413 8.83678C8.53418 8.81255 8.77717 8.63376 8.88362 8.3736L10.8861 3.47985C10.9897 3.25394 11.1451 3.07583 11.3523 2.9455C11.5596 2.81517 11.7754 2.75 11.9999 2.75C12.2244 2.75 12.4403 2.81517 12.6475 2.9455C12.8547 3.07583 13.0101 3.25394 13.1137 3.47985L15.1412 8.37631C15.2483 8.63498 15.4905 8.81246 15.7695 8.8366L21.04 9.29257C21.3163 9.30995 21.5408 9.3925 21.7135 9.5402C21.8862 9.68791 22.0071 9.87472 22.0762 10.1006C22.1452 10.3439 22.1409 10.5785 22.0632 10.8044C21.9855 11.0303 21.8603 11.2128 21.6876 11.3518L17.6978 14.8859C17.4909 15.0692 17.4016 15.3513 17.4652 15.6202L18.6829 20.7616C18.7174 21.057 18.6958 21.3047 18.6181 21.5045C18.5404 21.7044 18.4066 21.8651 18.2166 21.9867C18.0439 22.1431 17.841 22.23 17.6079 22.2474C17.3748 22.2648 17.1373 22.1953 16.8956 22.0389L12.3901 19.3042Z" fill="#FBD24A" /> <path d="M11.9999 1.25C12.4991 1.25 12.9608 1.38981 13.3659 1.62701L13.4461 1.67572L13.5307 1.7312C13.9196 1.99587 14.2246 2.34754 14.4338 2.76428L14.4771 2.85455L14.4997 2.90601L16.3525 7.38129L21.1693 7.79822C21.6871 7.83663 22.229 8.00722 22.6885 8.40027C23.0618 8.71959 23.3268 9.12088 23.4812 9.57123L23.5107 9.66205L23.5191 9.69098C23.6666 10.2107 23.6649 10.7592 23.4815 11.2922C23.3255 11.7458 23.0592 12.1569 22.6744 12.4813L19.0281 15.7113L20.1424 20.416L20.1602 20.5013C20.1652 20.5299 20.1693 20.5586 20.1726 20.5874C20.2252 21.0369 20.2102 21.5491 20.0161 22.0482C19.8324 22.5205 19.5212 22.9025 19.1266 23.1815C18.7239 23.5117 18.2417 23.7043 17.7194 23.7432C17.1071 23.7889 16.5622 23.6004 16.1172 23.321L12.0019 20.8232L7.91154 23.3193C7.90953 23.3206 7.9075 23.3218 7.90549 23.323C7.45819 23.5931 6.90408 23.7897 6.28043 23.7432C5.75808 23.7043 5.27573 23.5118 4.87308 23.1815C4.47848 22.9025 4.1674 22.5205 3.98374 22.0482C3.78965 21.5491 3.77464 21.0369 3.82719 20.5874L3.83964 20.5013C3.84468 20.4727 3.8507 20.4443 3.8574 20.416L4.97159 15.7113L1.32541 12.4813C0.940587 12.1569 0.674299 11.7458 0.518286 11.2922C0.334951 10.7592 0.333206 10.2107 0.480749 9.69098L0.489172 9.66205C0.638151 9.17482 0.913092 8.74089 1.31132 8.40027C1.78518 7.99496 2.34507 7.83448 2.85819 7.79803L7.66874 7.38165L9.49778 2.91187L9.52268 2.85455C9.74594 2.36778 10.0956 1.96385 10.5537 1.67572L10.6339 1.62701C11.039 1.38981 11.5007 1.25 11.9999 1.25ZM11.9999 2.75C11.7754 2.75 11.5596 2.81517 11.3523 2.9455C11.1451 3.07583 10.9897 3.25394 10.8861 3.47985L8.88362 8.3736L8.86204 8.42133C8.74661 8.65545 8.51669 8.81406 8.25413 8.83678L2.98569 9.29257C2.69213 9.30995 2.459 9.3925 2.28631 9.5402C2.11363 9.68791 1.99275 9.87472 1.92367 10.1006C1.8546 10.3439 1.85892 10.5785 1.93662 10.8044C2.01433 11.0303 2.13953 11.2128 2.31222 11.3518L6.30207 14.8859C6.50893 15.0692 6.59827 15.3513 6.53459 15.6202L5.31696 20.7616L5.30668 20.8701C5.28873 21.1182 5.31371 21.3296 5.38171 21.5045C5.45942 21.7044 5.59326 21.8651 5.78321 21.9867C5.9559 22.1431 6.1588 22.23 6.39193 22.2474C6.61046 22.2637 6.84041 22.2037 7.0817 22.0673L7.13016 22.0389L11.6103 19.3051C11.8496 19.159 12.1504 19.1587 12.3901 19.3042L16.8956 22.0389C17.1222 22.1855 17.3451 22.2557 17.5641 22.2496L17.6079 22.2474C17.841 22.23 18.0439 22.1431 18.2166 21.9867C18.3947 21.8727 18.5235 21.7243 18.6029 21.5416L18.6181 21.5045C18.6861 21.3296 18.7111 21.1182 18.6932 20.8701L18.6829 20.7616L17.4652 15.6202C17.4016 15.3513 17.4909 15.0692 17.6978 14.8859L21.6876 11.3518C21.8387 11.2301 21.9535 11.0752 22.0319 10.887L22.0632 10.8044C22.1361 10.5926 22.1444 10.3732 22.0883 10.1462L22.0762 10.1006C22.0071 9.87472 21.8862 9.68791 21.7135 9.5402C21.5408 9.3925 21.3163 9.30995 21.04 9.29257L15.7695 8.8366C15.4905 8.81246 15.2483 8.63498 15.1412 8.37631L13.1137 3.47985C13.0101 3.25394 12.8547 3.07583 12.6475 2.9455C12.4403 2.81517 12.2244 2.75 11.9999 2.75Z" fill="#322A0F" /> </svg>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </section>
        </section>
      </section>
    </div>
  </section>
</div>

`

const petViewStyle = `
#ui-pet-view {
  display: flex;
  position: absolute;
  justify-content: center;
  align-items: center;
  right: 48px;
  bottom: 258px;
  width: 444px;
  height: 510px;
}

.pet-view-info-window {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  font-family: var(--default-font-family);
  box-sizing: border-box;
  font-size: var(--default-font-size);
  pointer-events: all;
  box-shadow: 0px 4px 0px 2px #1f171440;
  border-radius: 28px;

  .header {
    display: flex;
    flex-direction: row;
    background: var(--Shops-Green-600, #358747);
    height: 56px;
    width: 100%;
    border-top-left-radius: 28px;
    border-top-right-radius: 28px;
    border: 2px solid var(--Shops-Green-800, #1a4424);
    border-bottom: none;
    align-items: center;
    padding: 20px;
    box-sizing: border-box;
    column-gap: 12px;
  }

  .body {
    background: var(--Shops-Brown-600, #683f26);
    width: 100%;
    height: 624px;
    border-bottom-left-radius: 28px;
    border-bottom-right-radius: 28px;
    border: 2px solid var(--Shops-Brown-700, #4e2f1c);
    border-top: none;
    padding: 12px 24px;
    box-sizing: border-box;
  }

.pet-view-header-info {
  display: flex;
  flex: 1;
  height: 48px;
  font-weight: 700;
  font-size: 24px;
  color: var(--neutral-100, #F7F0E7);
  column-gap: 7px;
  align-items: center;
  line-height: 100%;
  paint-order: stroke fill;

  .text {
    font-family: var(--default-font-family);
    letter-spacing: 2px;
    text-align: center;
    -webkit-text-stroke: 5px #1a4424;
  }

  .timer-icon {
    width: 40px;
    height: 40px;
    stroke: #1a4424;
    stroke-width: 14;
  }

  .time {
    font-weight: bold;
    font-family: var(--default-font-family);
    -webkit-text-stroke: 5px #1a4424;
  }
}

.btn {
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 24px;
}

.disabled-btn {
  opacity: 50%;
}

.btn:hover {
  cursor: pointer;
}

.disabled-btn:hover {
  cursor: auto;
}

.hidden-btn {
	display: none;
}

.close-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 40px;
  width: 40px;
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

.close-btn svg {
  width: 40px;
  height: 40px;
  display: block;
}

.pet-view-body-list {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  flex: 1;
  row-gap: 12px;

  .body-list {
    display: flex;
    flex-direction: column;
    row-gap: 8px;
    overflow-y: auto;
    height: 100%;
  }
}

  #pet-general-view {
    height: 152px;
  }
  
  #pet-summary-view {
    height: 120px;
  }
  
  #pet-stats-view {
    height: 131px;

	#stats-bar {
		width: 100%;
		#food-stat, #age-stat {
			display: flex;
			flex-direction: row;
			padding: 2px 0px;
		}
	}

	.progress-bar {
		display: flex;
		position: relative;
		justify-content: flex-start;
		border-radius: 8px;
		align-content: center;
		height: 28px;
		width: 100%;
		white-space: nowrap;

		.progress-value {
			border-radius: 8px;
			background: #8dc130;
			height: 24px;
			width: 50%;
		}

		.progress-text {
			position: absolute;
			top: 50%;
			left: 28%;
			transform: translate(-50%, -50%);
		}
	}

	#food-bar {
		background: var(--red-600, #A2453A);
		border: 2px solid var(--red-900, #28110F);
		#pet-food-value {
			background: var(--yellow-500, #FFC222);
		}
	}

	#exp-bar {
		background: var(--blue-900, #092733);
		border: 2px solid var(--dark-700, #1F1714);
		#pet-exp-value {
			background: var(--blue-400, #56CDFE);
		}
	}
  }
  
.body-item {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  background: var(--Shops-Brown-800, #342013);
  border-width: solid 2px var(--Shops-Brown-800, #342013);
  justify-content: center;
  width: 100%;
  box-sizing: border-box;
  border-radius: 20px;

  .item-info {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 112px;
    column-gap: 24px;
    cursor: pointer;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 12px;
    
    #image-view {
      display: flex;
      flex-direction: row;
      background: var(--Shops-Brown-500, #824F2F);
      justify-content: center;
      border-radius: 14px;
      width: 372px;
      height: 128px;
      
      #pet-name {
        display: flex;
        position: absolute;
        align-items: self-start;
        color: var(--neutral-100, #F7F0E7);
        text-shadow: var(--text-outline);
        font-weight: 700;
        font-size: 24px;
        width: 22%;
        font-family: var(--default-font-family);
        left: 12%;
        top: 17%;
      }
    }
    
    #stats-view {
      .text {
        display: flex;
        align-items: center;
        justify-content: left;
        color: var(--neutral-100, #F7F0E7);
        text-shadow: var(--text-outline);
        font-weight: 700;
        font-size: 20px;
        width: 50%;
        font-family: var(--default-font-family);
      }
    }
    
    .details {
      display: flex;
      flex-direction: column;
      row-gap: 12px;
      height: 100%;
      width: 97%;
      align-items: flex-start;
      flex-grow: 0;
      box-sizing: border-box;
      justify-content: center;
      
      #pet-description {
        display: flex;
        align-items: center;
        justify-content: left;
        color: var(--neutral-100, #F7F0E7);
        text-shadow: var(--text-outline);
        font-weight: 700;
        font-size: 20px;
        width: 100%;
        font-family: var(--default-font-family);
      }
      
        .bar-icon {
          position: absolute;
          top: 60%;
          left: 90%;
          transform: translate(-50%, -50%);
        }
    }
  }
}
`
let game;

const petViewUi = {
	main: undefined,
	headerName: undefined,
	rarity: undefined,
	name: undefined,
	icon: undefined,
	description: undefined,
	weight: undefined,
	foodText: undefined,
	foodBar: undefined,
	ageText: undefined,
	expText: undefined,
	expBar: undefined,
	exit: undefined,
}

let petViewOpen = false;
let target;

// AUDIO
let buyItemAudio;
let softTransactionAudio;
let buttonClickAudio;
let openUiAudio;
let closeAudio;

this.init = function (_game) {
	game = _game;
}

this.onStart = function () {
	setEventListenersOnStart();
}

this.onRemoved = function () {
	removeEventListeners();
	detachUI();
}

function setEventListenersOnStart(){
	EventBus.instance.subscribe("toggle-pet-view", togglePetViewModalEvent);
}

function setEventListenersOnFirstCall() {
	EventBus.instance.subscribe("pet:dataChange", onPetDataChanged);
}

function removeEventListeners() {
	EventBus.instance.unsubscribe("toggle-pet-view", togglePetViewModalEvent);
	EventBus.instance.unsubscribe("pet:dataChange", onPetDataChanged);
}

function onFirstCall() {
	setEventListenersOnFirstCall();

	drawUI();
	loadAudio();
}

function drawUI() {
	const element = document.createElement('div');
	element.id = "ui-pet-view";
	element.classList.add("hud");
	element.classList.add("modal");
	element.innerHTML = petViewHtml;

	petViewUi.main = element.querySelector("#pet-view-info");
	petViewUi.main.addEventListener("pointerenter", () => {
        globalThis.hoverUi = petViewUi.main.id;
    });
    petViewUi.main.addEventListener("pointerleave", () => {
        globalThis.hoverUi = undefined;
    });

	petViewUi.headerName = petViewUi.main.querySelector("#pet-header-name");
	petViewUi.rarity = petViewUi.main.querySelector("#pet-rarity");

	petViewUi.name = petViewUi.main.querySelector("#pet-name");
	petViewUi.icon = petViewUi.main.querySelector("#pet-icon");

	petViewUi.description = petViewUi.main.querySelector("#pet-description");

	petViewUi.weight = petViewUi.main.querySelector("#pet-weight");

	petViewUi.foodText = petViewUi.main.querySelector("#pet-food-text");
	petViewUi.foodBar = petViewUi.main.querySelector("#pet-food-value");

	petViewUi.ageText = petViewUi.main.querySelector("#pet-age-text");
	petViewUi.expText = petViewUi.main.querySelector("#pet-exp-text");
	petViewUi.expBar = petViewUi.main.querySelector("#pet-exp-value");

	petViewUi.exit = petViewUi.main.querySelector(".close-btn");
	petViewUi.exit.addEventListener("pointerdown", onExitButtonClick);

	globalThis.registerHudElement('ui-pet-view', element, { right: 48, bottom: 258, anchor: "right bottom" } );

	const style = document.createElement("style");
	style.id = "pet-view-style";
	style.textContent = petViewStyle;
	document.head.appendChild(style);

}

function togglePetViewModalEvent(event, data) {
	const { toggle, petObj } = data;
	togglePetViewUI(toggle, petObj);
}

function togglePetViewUI(toggle, pet) {

	if ( !petViewUi.main ) {
		onFirstCall();
	}

	if (!pet || !toggle) {

		if ( target ) {
			const movementBehaviours = game.behaviorManager.getTargetBehaviorsById(target, "nico.petmovement");
			if ( movementBehaviours.length > 0 ) {
				const movementBehaviour = movementBehaviours[0]; 
				movementBehaviour?.switchAction('roam');
			}
		}

		resetOnClose();
		return;
	}
	
	// play sound for click feedback
	openUiAudio?.stop();
	openUiAudio?.play();

	// prevents opening the same UI
	if ( petViewOpen && target.userData._id === pet.userData._id ) return;

	target = pet;

	petViewUi.main.style.display = "flex";
	
	petViewOpen = true;

	updatePetStatusUi(pet);

	// EventBus.instance.unsubscribe( 'pet:dataChange', onPetDataChanged );
	// EventBus.instance.subscribe( 'pet:dataChange', onPetDataChanged );
}

function resetOnClose() {
	//EventBus.instance.unsubscribe( 'pet:dataChange', onPetDataChanged );
	petViewUi.main.style.display = "none";
	target = undefined;

	if ( petViewOpen ) {
		closeAudio?.stop();
		closeAudio?.play();
	}
	petViewOpen = false;
}

function updatePetStatusUi(pet) {

	if ( !pet || !target ) return;
	if ( target.userData._id !== pet.userData._id ) return;

	const name = pet.name;
	const icon = pet.userData.icon;
	const rarity = pet.userData.rarity;
	const description = pet.userData.buff;
	//const weight = 5;
	const food = pet.userData.food;
	const totalFood = pet.userData.totalFood;
	const age = pet.userData.age;
	const exp = pet.userData.normalizedExp;
	const targetExp = pet.userData.toNextAge;

	petViewUi.headerName.textContent = name;
	petViewUi.rarity.textContent = `[${rarity}]`;
	petViewUi.name.textContent = name;

	petViewUi.icon.src = icon;
	petViewUi.description.textContent = description;

	//petViewUi.weight.textContent = `Weight: ${weight}kg`;
	petViewUi.foodText.textContent = `${Math.round(food)}/${totalFood} HGR`;
	petViewUi.foodBar.style.width = `${(food/totalFood) * 100}%`;

	petViewUi.ageText.textContent = `Age: ${age}`;
	petViewUi.expText.textContent = `${Math.round(exp)}/${targetExp} EXP`;
	petViewUi.expBar.style.width = `${(exp/targetExp) * 100}%`;
}

function calcWeight(x) { // temp
  const a = 3.254670969658792e-7;
  const b = 919.6788071052;
  return a * Math.exp(b * x);
}

function onPetDataChanged(event, data) {
	updatePetStatusUi(data);
}

function detachUI() {
    if (!document.querySelector("#pet-status-style"))
        return;

    const styleTag = document.querySelector('#pet-status-style');
    if (styleTag)
        styleTag.remove();
}

function onExitButtonClick(event) {
	togglePetViewUI(false, null);
	globalThis.rafDelay(500).then(() => {
		petViewOpen = false;
	});
}

async function loadAudio() {
  const [
        buyItem,
        softTransaction,
        buttonClick,
        openUi,
        close
    ] = await Promise.all([
        globalThis.loadSound("SFX_BUY_ITEM", "Money Prize", "sfx", false),
        globalThis.loadSound("SFX_SOFT_TRANSACTION", "Soft Transaction", "sfx", false),
        globalThis.loadSound("SFX_BUTTON_CLICK_SHOP", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_SHOP", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_SHOP", "UI_1_2", "sfx", false),
    ]);

  buyItemAudio = buyItem;
  softTransactionAudio = softTransaction;
  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}