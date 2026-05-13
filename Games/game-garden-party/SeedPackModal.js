const resolveAssetUrl = (path) => {
	if (!path || typeof path !== "string")
		return "";
	
	const base = globalThis?.endpointUrl ?? "";
	if (!base)
		return path;
	const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	return `${normalizedBase}${normalizedPath}`;
};

const seedPackStyle = `
    #ui-seed-pack {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 900px;
      height: 395px;
    }
    
    .seed-pack {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100%;
      width: 100%;
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      paint-order: var(--paint-fill-outer-stroke);
      
      .roulette-arrow {
        width: 96px;
        height: 96px;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        top: 0;
		z-index: 2000;
      }
      
      .roulette-panel {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 256px;
        box-sizing: border-box;
        background: var(--Shops-Brown-500, #824F2F);
        border: 4px solid var(--Shops-Brown-700, #4E2F1C);
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 20px;
        padding: 10px 20px;

		    .roulette-panel-innerbox {
        	display: flex;
            width: 100%;
            overflow: hidden;
            border-radius: 14px;

				.roulette-list {
				display: flex;
				width: 100%;
				height: 100%;
				flex-direction: row;
				align-items: center;
				scrollbar-width: none; /* Firefox */
				-ms-overflow-style: none; /* IE 10+ */
				column-gap: 8px;
				}
				
				.roulette-box {
				display: flex;
				flex-direction: column;
				justify-content: flex-start;
				align-items: center;
				height: 216px;
				width: 216px;
				box-sizing: border-box;
				border-radius: 20px;
				line-height: 100%;
				color: var(--brown-100);
				font-weight: 700;
				font-size: 28px;
				-webkit-text-stroke: 5px #332722;
				paint-order: var(--paint-fill-outer-stroke);
				position: relative;
				border: 2px solid #332722;
				flex-shrink: 0;
				
				.header {
					position: relative;
					display: flex;
					justify-content: center;
					align-items: center;
					height: 57px;
					width: 100%;
					padding: 4px 12px;
					box-sizing: border-box;
					background: #1F171480;
					border-top-left-radius: 18px;
					border-top-right-radius: 18px;
					font-family: var(--default-font-family);
					text-align: center;
				}
				
				.body {
					display: flex;
					flex-direction: column;
					justify-content: flex-start;
					align-items: center;
					width: 100%;
					height: 160px;

					.icon-wrapper {
						position: relative;
						width: 100%;
						height: 120px;
						display: flex;
						justify-content: center;
						align-items: center;

						.container,
						.icon {
							position: absolute;
							display: flex;
							justify-content: center;
							align-items: center;
						}

						.container {
							width: 80%;
							height: 80%;
							top: 50%;
							left: 50%;
							transform: translate(-50%, -50%);
						}

						.icon {
							display: none;
							width: 40%;
							height: 40%;
							top: 57.5%;
							left: 50%;
							transform: translate(-50%, -50%);
						}

						.container img,
						.icon img {
							width: 100%;
							height: 100%;
							object-fit: contain;
						}
					}

					.rarity {
						display: flex;
						justify-content: center;
						align-items: center;
						background: var(--brown-100);
						border-radius: 99px;
						box-sizing: border-box;
						width: fit-content;
						height: 40px;
						font-family: var(--default-font-family);
						color: #332722;
						font-weight: 400;
						font-size: 20px;
						line-height: 100%;
						position: absolute;
						bottom: 8px;
						-webkit-text-stroke: 0px transparent;
						padding: 10px;
					}
				}
			}
		}
        .roulette-box.uncommon {
          background: #A4CD59;
          border: 2px solid var(--Green-600, #719A26);
          
          .body {
            .rarity {
              background: #BBDA83;
              color: #1C270A;
            }
          }
        }
        
        .roulette-box.rare {
          background: #71BBC4;
          border: 2px solid #3E8891;
          
          .body {
            .rarity {
              background: #95CCD3;
              color: #102224;
            }
          }
        }
        
        .roulette-box.legendary {
          background: #FCDB6E;
          border: 2px solid #C9A83B;
          
          .body {
            .rarity {
              background: #FBD24A;
              color: #332707;
            }
          }
        }
        
        .roulette-box.mythical {
          background: #D5786D;
          border: 2px solid #A2453A;
          
          .body {
            .rarity {
              background: #CA5649;
              color: #28110F;
            }
          }
        }
        
        .roulette-box.divine {
          background: #FCB26E;
          border: 2px solid #C97F3B;
          
          .body {
            .rarity {
              background: #FB9F4A;
              color: #32200F;
            }
          }
        }
        
        .roulette-box.prismatic {
          background: #A17BCD;
          border: 2px solid #6E489A;
          
          .body {
            .rarity {
              background: #8A5AC1;
              color: #1C1227;
            }
          }
        }
        
        .roulette-box.selected {
          outline: 6px solid var(--Neutral-100, #F7F0E7);
          outline-offset: -6px;
        }
      }
      
      .received-item {
        position: absolute;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 531px;
        height: 59px;
        left: 50%;
        transform: translateX(-50%);
        bottom: 0;
        box-sizing: border-box;
        background: var(--Blue-600, #239ACB);
        border: 2px solid var(--Blue-800, #124D66);
        border-radius: 8px;
        font-family: var(--default-font-family);
        font-weight: 700;
        font-size: 36px;
        color: #F7F0E7;
        -webkit-text-stroke: 5px #1A7498;
      }
      
      .skip-btn {
        position: absolute;
        display: flex;
        justify-content: center;
        align-items: center;
        bottom: 0;
        right: 0;
        width: 153px;
        height: 56px;
        font-family: var(--default-font-family);
        font-weight: 700;
        font-size: 24px;
        line-height: 100%;
        background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
        border: 2px solid var(--Red-600, #A2453A);
        border-radius: 16px;
        box-shadow: 0px 4px 0px 0px #1F171440, 0px -8px 0px 0px #79342C inset;
        -webkit-text-stroke: 5px #79342C;
        color: #F7F0E7;
        box-sizing: border-box;
        cursor: pointer;
        user-select: none;
      }
    }

	.seed-pack.allow-transition {
        transition: transform 0.5s ease;
    }

	.seed-pack.inactive {
		transform: translateY(500%);
	}
	.seed-pack.hidden {
		visibility: hidden;
	}
	.seed-pack.active {
		transform: translateY(0);
		visibility: visible;
	}
`;

const seedPackHtml = `
    <div id="seed-pack" class="seed-pack allow-transition inactive hidden">
      <svg class="roulette-arrow" viewBox="0 0 128 128" fill="none">
        <path d="M99.0871 67.5766L70.1662 106.405C69.2839 108.125 67.9087 108.986 66.0408 108.986C64.1729 108.986 62.7416 108.125 61.747 106.405L32.8261 67.5766C31.7784 65.8559 31.7279 64.0978 32.6746 62.3023C33.6213 60.5068 35.1311 59.609 37.2041 59.609L55.0758 59.609L55.0758 24.1477C55.0758 22.7412 55.5865 21.5292 56.6081 20.5118C57.6296 19.4943 59.8265 18.9856 66.0329 18.9856C74.5801 18.9856 74.3697 19.4943 75.3568 20.5118C76.3439 21.5292 76.8374 22.7412 76.8374 24.1477L76.8374 59.609L94.7091 59.609C96.8569 59.609 98.4042 60.5068 99.3509 62.3023C100.298 64.0978 100.21 65.8559 99.0871 67.5766Z" fill="url(#paint0_linear_1223_23110)"/>
        <path d="M37.2037 59.6086C35.131 59.6088 33.621 60.5067 32.6744 62.302C31.7278 64.0974 31.7782 65.8558 32.8258 67.5764L61.7467 106.405C62.7412 108.125 64.1728 108.986 66.0406 108.986C67.9085 108.986 69.2842 108.125 70.1666 106.405L99.0875 67.5764C100.14 65.9635 100.282 64.3176 99.5162 62.6389L99.3511 62.302C98.4637 60.6189 97.0481 59.7247 95.1051 59.6194L94.7095 59.6086L76.8375 59.6086L76.8375 24.1477L76.8316 23.886C76.7776 22.6765 76.3457 21.6159 75.5357 20.7043L75.357 20.512C74.3699 19.4945 74.58 18.9856 66.0328 18.9856C59.8264 18.9856 57.6295 19.4945 56.608 20.512C55.5866 21.5294 55.0758 22.7413 55.0758 24.1477L47.0758 24.1477C47.0758 20.5549 48.4763 17.3204 50.9625 14.844C53.1558 12.6595 55.8479 11.8628 57.9967 11.4866C60.1571 11.1083 62.8245 10.9856 66.0328 10.9856C70.1266 10.9856 73.1201 11.0791 75.273 11.5598C76.6218 11.861 78.1014 12.3992 79.5064 13.4602C80.4067 14.1401 81.6082 15.4673 81.0982 14.9416C83.5207 17.4386 84.8375 20.6431 84.8375 24.1477L84.8375 51.6086L94.7095 51.6086C96.9101 51.6087 99.2788 52.0763 101.496 53.3625C103.738 54.6634 105.35 56.5282 106.427 58.5715C107.466 60.5418 108.111 62.8469 107.985 65.3674C107.86 67.8597 107.007 70.0614 105.819 71.8977L77.0533 110.485C76.0842 112.227 74.6824 113.892 72.7164 115.122C70.5732 116.463 68.243 116.986 66.0406 116.986C61.1996 116.986 57.2952 114.512 54.9644 110.65L26.0933 71.8977L26.0426 71.8176L25.9928 71.7375C23.4674 67.5901 23.3509 62.834 25.5982 58.5715C26.65 56.5767 28.2203 54.7195 30.4283 53.4065C32.627 52.0991 34.9897 51.6087 37.2037 51.6086L47.0758 51.6086L47.0758 24.1477L55.0758 24.1477L55.0758 59.6086L37.2037 59.6086Z" fill="#124D66"/>
        <defs>
          <linearGradient id="paint0_linear_1223_23110" x1="66.0006" y1="108.986" x2="66.0006" y2="18.9856" gradientUnits="userSpaceOnUse">
            <stop stop-color="#1A7498"/>
            <stop offset="0.3" stop-color="#239ACB"/>
            <stop offset="0.75" stop-color="#2CC1FE"/>
          </linearGradient>
        </defs>
      </svg>
      <section class="roulette-panel">
	  	<div class="roulette-panel-innerbox">
			<div class="roulette-list">
			</div>
		</div>
      </section>
      <span class="received-item"></span>
      <span class="skip-btn">SKIP</span>
    </div> 
`;

const rouletteBox = `
	<div class="header">Sunflower</div>
	<div class="body">
		<div class="icon-wrapper">
			<div class="container"></div>
			<div class="icon"></div>
		</div>
		<span class="rarity">DIVINE</span>
	</div>
`

const seedPackUi = {
	main: undefined,
	receivedItem: undefined,
	rouletteList: undefined
}

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const deriveRewardVisuals = (reward, rewardSeed) => {
	const backendVisuals = reward?.visuals || {};
	const iconCandidate = [backendVisuals.icon, reward?.icon, rewardSeed?.icon].find(isNonEmptyString);
	const containerCandidate = [backendVisuals.container, reward?.container, rewardSeed?.container].find(isNonEmptyString);
	const nameCandidate = [backendVisuals.name, reward?.name, rewardSeed?.name].find(isNonEmptyString);

	return {
		icon: iconCandidate || null,
		container: containerCandidate || null,
		name: nameCandidate || "Seed",
	};
};

const buildRewardId = (reward, visuals) => {
	const rawId = isNonEmptyString(reward?.itemId) ? reward.itemId : visuals?.name;
	return isNonEmptyString(rawId) ? rawId.toLowerCase() : "seed";
};

let closeDelayDuration;
let inputManager;

let buttonClickAudio;
let openUiAudio;
let closeAudio;

let hasBufferedRollAnimation = false;
let rollAnimation;
let targetDistance = 0;
let targetIndex = 0;
let loops = 0;
let currentOddsData;

// Called only once when the behavior is instantiated
this.init = function (_game) {

	inputManager = _game?.inputManager;

	const delay = this.attributes.closeDelayDuration ?? 4; 
	closeDelayDuration = delay * 1000;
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
	EventBus.instance.subscribe("toggle-seed-pack", onToggleSeedPackModal);
}

function removeEventListeners() {
	EventBus.instance.unsubscribe("toggle-seed-pack", onToggleSeedPackModal);
	seedPackUi?.main?.removeEventListener("transitionend", onNotifStripSlideInEnd);
	seedPackUi?.main?.removeEventListener("transitionend", onNotifStripSlideOutEnd);
}

function onToggleSeedPackModal(event, _data) {
	if ( rollAnimation ) return; // means current rollSeed is still enabled / playing. Avoids duplicate call
	const { toggle, data } = _data;
	currentOddsData = data;
	const shuffledSeeds = setSeedPackData(data.seeds);
	toggleSeedPackModal(toggle);
	rollSeed(data.reward, shuffledSeeds, data.inventory);
}
//#endregion

//#region UI
function drawUI() {
	const element = document.createElement("div");
	element.id = "ui-seed-pack";
	element.classList.add("hud");
	element.classList.add("modal");
	element.innerHTML = seedPackHtml;

	seedPackUi.main = element.querySelector("#seed-pack");
	seedPackUi.receivedItem = element.querySelector(".received-item");
	seedPackUi.rouletteList = element.querySelector(".roulette-list");

	seedPackUi.main.addEventListener("pointerenter", () => {
		globalThis.hoverUi = seedPackUi.main.id;
	});
	seedPackUi.main.addEventListener("pointerleave", () => {
		globalThis.hoverUi = undefined;
	});

	seedPackUi.main.querySelector(".skip-btn").addEventListener("click", () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();

		if ( hasBufferedRollAnimation ) {
			hasBufferedRollAnimation = false;
			rollAnimation?.cancel();
			requestAnimationFrame(() => {
				//seedPackUi.rouletteList.style.transform = `translateX(-${targetDistance}px)`;
				onRollFinish(currentOddsData.reward, currentOddsData.inventory, currentOddsData.seeds.length, targetIndex, loops);
				delayClose();
			});
		} else {
			toggleSeedPackModal(false);
		}
	});

	// Append UI to Container
	globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

	toggleSeedPackModal(false, false);

	const style = document.createElement("style");
	style.id = "seed-pack";
	style.textContent = seedPackStyle;
	document.head.appendChild(style);
}

function toggleSeedPackModal(toggle, playAudio = true) {
	// seedPackUi.main.style.display = toggle ? "flex" : "none";
	// EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 2 });
	if (toggle) {
		EventBus.instance.send("teleport-buttons:visible", { visible: false });
		EventBus.instance.send("daily-rewards.trigger-visible", { visible: false, reason: "seed-pack" });
		inputManager?.pause?.();
		globalThis.canInteract = false;
		globalThis.blockHotbarKeys = true;
		globalThis.blockItem = true;
		EventBus.instance.send("touchControls:disable");

		seedPackUi.main.classList.add("allow-transition");
		seedPackUi.main.classList.remove("inactive");
		seedPackUi.main.classList.remove("hidden");
		seedPackUi.main.classList.add("active");

		seedPackUi.main.removeEventListener("transitionend", onNotifStripSlideOutEnd);
		seedPackUi.main.removeEventListener("transitionend", onNotifStripSlideInEnd);

		seedPackUi.main.addEventListener("transitionend", onNotifStripSlideInEnd);
		//seedPackUi.main.style.display = "flex";
		if (!playAudio) return;
		openUiAudio?.stop();
		openUiAudio?.play();
	} else {
		EventBus.instance.send("teleport-buttons:visible", { visible: true });
		EventBus.instance.send("daily-rewards.trigger-visible", { visible: true, reason: "seed-pack" });
		inputManager?.resume?.();
		globalThis.canInteract = true;
		globalThis.blockHotbarKeys = false;
		globalThis.blockItem = false;
		EventBus.instance.send("touchControls:enable");

		seedPackUi.main.classList.remove("active");
		seedPackUi.main.classList.add("inactive");
		//seedPackUi.main.style.display = "none";
		if (!playAudio) return;
		closeAudio?.stop();
		closeAudio?.play();
	}

}

function setSeedPackData(seeds) {
	seedPackUi.receivedItem.style.display = 'none';
	seedPackUi.rouletteList.replaceChildren();
	const shuffledSeeds = shuffle([...seeds]);
	for (let i = 0; i < 20; i++) {
		for (let j = 0; j < shuffledSeeds.length; j++) {
			const seed = shuffledSeeds[j];
			const seedItem = document.createElement("div");
			seedItem.classList.add("roulette-box");
			seedItem.classList.add(seed.rarity);
			seedItem.innerHTML = rouletteBox;
			const headerEl = seedItem.querySelector(".header");
			const displayName = isNonEmptyString(seed?.name) ? seed.name : "Seed";
			if (headerEl) headerEl.textContent = displayName;

			const containerEl = seedItem.querySelector(".icon-wrapper .container");
			const iconEl = seedItem.querySelector(".icon-wrapper .icon");

			containerEl.innerHTML = "";
			const containerSrc = resolveAssetUrl(seed.container);
			if (containerSrc) {
				const containerImg = document.createElement("img");
				containerImg.crossOrigin = "anonymous";
				containerImg.src = containerSrc;
				containerImg.alt = `${displayName} frame`;
				containerEl.appendChild(containerImg);
				containerEl.style.display = "flex";
			} else {
				containerEl.style.display = "none";
			}

			iconEl.innerHTML = "";
			const iconSrc = resolveAssetUrl(seed.icon);
			if (iconSrc) {
				const iconImg = document.createElement("img");
				iconImg.crossOrigin = "anonymous";
				iconImg.src = iconSrc;
				iconImg.alt = displayName;
				iconEl.appendChild(iconImg);
				iconEl.style.display = "flex";
			} else {
				iconEl.style.display = "none";
			}

			seedItem.querySelector(".rarity").innerHTML = seed.rarity.toUpperCase();

			seedPackUi.rouletteList.appendChild(seedItem);
		}
	}

	return shuffledSeeds;
}

function shuffle(array) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1)); // random index
		[array[i], array[j]] = [array[j], array[i]];   // swap
	}
	return array;
}

function onNotifStripSlideInEnd(event) {

	seedPackUi.main.removeEventListener("transitionend", onNotifStripSlideInEnd);
  	seedPackUi.main.addEventListener("transitionend", onNotifStripSlideOutEnd);

	rollAnimation.play();

}

function onNotifStripSlideOutEnd(event) {
	seedPackUi.rouletteList.replaceChildren();
	seedPackUi.main.classList.add("hidden");
	seedPackUi.main.classList.remove("allow-transition");
	seedPackUi.main.removeEventListener("transitionend", onNotifStripSlideInEnd);
	seedPackUi.main.removeEventListener("transitionend", onNotifStripSlideOutEnd);
}

function rollSeed(reward, seeds, inventory) {
	targetIndex = seeds.findIndex(s => s.name === reward.name);

	const rouletteBox = seedPackUi.rouletteList.querySelector(".roulette-box");

	const first = document.querySelector(".roulette-box:nth-child(1)");
	const second = document.querySelector(".roulette-box:nth-child(2)");
	const gap = second.offsetLeft - (first.offsetLeft + first.offsetWidth);

	const itemWidth = rouletteBox.offsetWidth + gap;
	const totalItems = seeds.length;

	const panelWidth = seedPackUi.rouletteList.parentElement.offsetWidth;
	const arrowCenter = panelWidth / 2;

	const boxCenter = rouletteBox.offsetWidth / 2;
	const targetCenter = (targetIndex * itemWidth) + boxCenter;

	const baseOffset = targetCenter - arrowCenter;
	const jitter = THREE.MathUtils.randFloat(-boxCenter + 1, boxCenter - 1);
	const finalOffset = baseOffset + jitter;

	loops = 10;
	targetDistance = (loops * totalItems * itemWidth) + finalOffset;

	hasBufferedRollAnimation = true;

	rollAnimation?.cancel();
	rollAnimation = seedPackUi.rouletteList.animate(
		[
			{ transform: "translateX(0)" },
			{ transform: `translateX(-${targetDistance}px)` },
		],
		{
			duration: 3000,
			easing: "cubic-bezier(0.25, 1, 0.75,  1)",
			fill: "forwards",
		}
	);
	rollAnimation.pause();

	rollAnimation.onfinish = () => {
		onRollFinish(reward, inventory, totalItems, targetIndex, loops);
	}

}

function onRollFinish(reward, inventory, totalItems, winnerIndex, loops = 1) { 
	seedPackUi.receivedItem.style.display = 'flex';

	// winnerIndex is out of totalItems -- totalItems is seeds.length
	// actualWinnerIndex is out of all added elements, including duplicates
	const actualWinnerIndex = (loops * totalItems) + winnerIndex; 
	const rewardBox = seedPackUi.rouletteList.children[actualWinnerIndex];
	rewardBox.classList.add("selected");

	// update inventory
	globalThis.updateUserWholeInventory(inventory);

	const seedsList = Array.isArray(currentOddsData?.seeds) ? currentOddsData.seeds : [];
	const rewardItemId = typeof reward?.itemId === "string" ? reward.itemId.toLowerCase() : undefined;
	const rewardName = typeof reward?.name === "string" ? reward.name.toLowerCase() : undefined;
	const rewardSeed = seedsList.find(seed => typeof seed?.itemId === "string" && seed.itemId.toLowerCase() === rewardItemId)
		|| seedsList.find(seed => typeof seed?.name === "string" && seed.name.toLowerCase() === rewardName);
	const visuals = deriveRewardVisuals(reward, rewardSeed);
	const iconSource = visuals.icon ? resolveAssetUrl(visuals.icon) : undefined;
	const containerSource = visuals.container ? resolveAssetUrl(visuals.container) : undefined;
	seedPackUi.receivedItem.textContent = `x1 ${visuals.name}`;

	EventBus.instance.send("show-item-get-notif", {
		id: buildRewardId(reward, visuals),
		source: undefined,
		icon: iconSource,
		container: containerSource,
		item: visuals.name,
		count: 1
	});

	hasBufferedRollAnimation = false;

	translateToTargetDistance();
	delayClose();
}

function delayClose() {
	globalThis.rafDelay(closeDelayDuration).then(() => {
		toggleSeedPackModal(false);
		rollAnimation = null;
	});
}

function translateToTargetDistance() {
	seedPackUi.rouletteList.animate(
		[
			{ transform: `translateX(-${targetDistance}px)` },
			{ transform: `translateX(-${targetDistance}px)` }
		],
		{
			duration: 0.1,
			easing: "linear",
			fill: "forwards",
		}
	);
}

function detachUI() {
	seedPackUi.main = null;
	seedPackUi.receivedItem = null;
	seedPackUi.rouletteList = null;

	const styleTag = document.querySelector("#seed-pack");
	if (styleTag)
		styleTag.remove();
}
//#endregion

async function loadAudio() {
	const [
		buttonClick,
		openUi,
		close
	] = await Promise.all([
		globalThis.loadSound("SFX_BUTTON_CLICK_SEED_PACK_MODAL", "UI_2_3", "sfx", false),
		globalThis.loadSound("SFX_OPEN_UI_SEED_PACK_MODAL", "UI_2_4", "sfx", false),
		globalThis.loadSound("SFX_CLOSE_UI_SEED_PACK_MODAL", "UI_1_2", "sfx", false),
	]);

	buttonClickAudio = buttonClick;
	openUiAudio = openUi;
	closeAudio = close;
}
