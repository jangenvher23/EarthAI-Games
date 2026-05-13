let player;
let game;
let multiplayerState;
globalThis.showFtueShovelRipple = false;
globalThis.showFtueSeedRipple = false;
globalThis.showFtueSellRipple = false;
globalThis.showFtueBuyRipple = false;

// Called only once when the behavior is instantiated
this.init = function (_game) {
	player = _game.player;
	game = _game;
	multiplayerState = _game.multiplayerState;
}

// Called when the behavior is added to the target
this.onAdded = function () {
	EventBus.instance.subscribe('login.success', onLogin);
  EventBus.instance.subscribe('plants.loaded', onGameLoaded);

  if (!globalThis.enabledDebugMode) return;
	document.addEventListener('keydown', onKeyDown);
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
	EventBus.instance.unsubscribe('login.success', onLogin);
  EventBus.instance.unsubscribe('plants.loaded', onGameLoaded);
	document.removeEventListener('keydown', onKeyDown);
	removeFtueListeners();
	//heldKeys.clear()
}

// Called every frame to update the behavior
this.update = function (deltaTime) {

	// FTUE PROGRESS 1
	if (ftueProgress[0] === 0 && isListeningToMovement && (player.userData.motionState.linearVelocity.x > 0 || player.userData.motionState.linearVelocity.z > 0)) {

		movementTotalTime += deltaTime;

		if (movementTotalTime >= 0.15) {
			goToProgress(1);
			updateFtueProgress([1, 0]);
			isListeningToMovement = false;
			//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
			// document.removeEventListener('keydown', onMove);
			// document.removeEventListener('keyup', onStop);

			// heldKeys.clear();
		}

	}

}

let ftueProgress = [0, 0];
const plantTarget = 3;
const harvestTarget = 3;
const sellTarget = 3;
//const heldKeys = new Set();
let movementTotalTime = 0;
let isListeningToMovement = false;
let targetTotal = 0;

let planted = 0;
let harvested = 0;
let sold = 0;
let bought = 0;

globalThis.ftueProgress = [5, 0];
async function onLogin() {

	// Check if we will display FTUE
	const result = await getFtueProgress();
	ftueProgress = result?.data?.progress ?? [0, 0];
	globalThis.ftueProgress = ftueProgress;
	planted = result.data?.planted ?? 0;
	harvested = result.data?.harvested ?? 0;
	sold = result.data?.sold ?? 0;
	bought = result.data?.bought ?? 0;
	
	// Player ftue status check for gifting in MP
	if(multiplayerState){
		const ftueCompleted = (ftueProgress[0] > 4) ? "true" : "false";
		multiplayerState.setPlayerData('PlayerFtueStatus', ftueCompleted);
	}

	if (ftueProgress[0] >= 5) {
		goToProgress(5, 0);
		EventBus.instance.send('ftue.isLoaded');
		return;
	} 

  // --- VIP BUILD ---
  vipFTUE();
  ftueProgress[0] = 5;
  return;
  // -----------------
	assignFtueTaskListeners();

	if (ftueProgress[0] <= 0) {
		EventBus.instance.send('hotbar.toggleVisiblity', { enable: false });
	}

	if (ftueProgress[0] > 0) {
		listenToNPCTalk();
	}

	if (ftueProgress[0] >= 1) {
		showQuestStepByFtueProgress(ftueProgress[0]);
	}

	if (ftueProgress[0] === 2) {
		ftueProgress[1] = 1;
	}

	if (ftueProgress[0] < 3 || ftueProgress[0] === 3 && ftueProgress[1] <= 1) {
		EventBus.instance.send('currency.toggleVisiblity', { enable: false });
	}

}

function onGameLoaded(event, data) {
  requestAnimationFrame(() => {
    goToProgress(ftueProgress[0], ftueProgress[1] ?? 0);
	  EventBus.instance.send('ftue.isLoaded');
  })
}

function assignFtueTaskListeners() {

	if (planted < plantTarget)
		listenToPlant(); // To avoid locking the player if they immediately plant after finishing the previous prompt

	if (harvested < harvestTarget)
		listenToHarvest(); // To avoid locking the player if they immediately harvest after seeing the prompt

	if (sold < sellTarget)
		listenToSell();

	if (bought < 1)
		listenToBuyCrop();

}

function goToProgress(progress, sub = 0) {
	let announcementId = '';
	switch (progress) {

		case 0: // WASD controls

			if (sub === 0) {

				listenToAvatarCustomizationDone();
        
				//trigger camera front view on FTUE
				setTimeout(() => {
          requestAnimationFrame(() => { // added raf since it enables UI
            EventBus.instance.send("toggle-avatar-customization", { toggle: true });
          });
				}, 350);

			} else if (sub === 1) {

				const fieldId = localStorage.getItem('fieldId');
    			const billboard = game.scene.getObjectByName(`Billboard${fieldId}.0`);
				EventBus.instance.send("toggle-billboard-generation", { toggle: true, billboard: billboard });
				listenToBillboardGenerationDone();

			} else if (sub === 2) {
				announcementId = "ftue-welcome";
				EventBus.instance.send("show-announcement-notif", {
					id: announcementId,
					notif: `Welcome to your garden!`,
					type: 'default',
					isStackable: false
				});
				rafDelayFunc(5000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});
				rafDelayFunc(6000).then(() => {
					announcementId = "ftue-wasd";
					const icon = `<svg class="notif-icon" width="128" height="128" viewBox="0 0 128 128" fill="none">
								<rect width="128" height="128" rx="64" fill="#F7F0E7"/>
							</svg>`

					const notifText = !globalThis.isMobile ? `Use <b>[W,A,S,D]</b> or <b>arrow keys</b> to move` : `Use the ${icon}&nbsp;<b>joystick</b> to move.`;

					EventBus.instance.send("show-announcement-notif", {
						id: announcementId,
						notif: notifText,
						type: 'ftue',
						isStackable: false
					});

					listenToMovement();
					listenToNPCTalk();
				});
			}
			break;

		case 1: // Plant 3 seeds

			if (isPlantTaskComplete()) {
				EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				EventBus.instance.send("hide-quest-step", { stripId: 'strip-1' });

				rafDelayFunc(1000).then(() => {
					showQuestCompleteByFtueProgress(progress);

					rafDelayFunc(1000).then(() => {
						updateFtueProgress([2, 0]);
						goToProgress(2);
					});
				});

				return;
			}

			if (sub === 0) {

				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});

				rafDelayFunc(2000).then(() => {
					showQuestStepByFtueProgress(progress, 0, 500);
				});

				rafDelayFunc(3000).then(() => {

					//Show carrot seed notification only if seeds have NOT been given before
					if (ftueProgress[0] === 0) {
						EventBus.instance.send("show-item-get-notif", {
							id: 'SEED001',
							source: undefined,
							icon: undefined,
							item: "Carrot Seed",
							count: 5
						});
					}
				});

				rafDelayFunc(4000).then(() => {

					EventBus.instance.send('hotbar.toggleVisiblity', { enable: true });

					rafDelayFunc(1000).then(() => {
						globalThis.showFtueSeedRipple = true;

						//Give seeds only if FTUE step 0 just completed
						if (ftueProgress[0] === 0) {
							//console.log("✅ Giving free seeds for the first time");
							addCarrotsToInventory().then(() => {
								listenToInventorySelect();
								rafDelayFunc(1000).then(() => {
									announcementId = "ftue-select-seed";
									const notifText = !globalThis.isMobile
										? `Click the seeds at the bottom to select it`
										: `Tap the seeds at the bottom to select it`;
									EventBus.instance.send("show-announcement-notif", {
										id: announcementId,
										notif: notifText,
										type: 'ftue',
										isStackable: false
									});
								});
							});

						} else {
							//console.log("Skipping free seeds — player already received them before");
							// No free seeds, just proceed with selecting seeds
							listenToInventorySelect();
							rafDelayFunc(1000).then(() => {
								announcementId = "ftue-select-seed";
								const notifText = !globalThis.isMobile
									? `Click the seeds at the bottom to select it`
									: `Tap the seeds at the bottom to select it`;
								EventBus.instance.send("show-announcement-notif", {
									id: announcementId,
									notif: notifText,
									type: 'ftue',
									isStackable: false
								});
							});
						}
					});
				});

			} else {
				// when seed is selected -->
				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});

				rafDelayFunc(2000).then(() => {
					if (globalThis.ftueProgress[0] === 1) {
						announcementId = "ftue-plant-seed";
						const notifText = !globalThis.isMobile
							? `Click anywhere on the plots to plant a seed`
							: `Tap anywhere on the plots to plant a seed`;
						EventBus.instance.send("show-announcement-notif", {
							id: announcementId,
							notif: notifText,
							type: 'ftue',
							isStackable: false
						});
					}
				});
			}
			break;

		case 2: // Harvest 3 crops

			if (isHarvestTaskComplete()) {

				EventBus.instance.send("hide-quest-step", { stripId: 'strip-1' });
				EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });

				rafDelayFunc(1000).then(() => {
					showQuestCompleteByFtueProgress(progress);

					rafDelayFunc(1000).then(() => {
						updateFtueProgress([3, 0]);
						goToProgress(3);
					});

				});


				return;
			}

			if (sub === 0) {
				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});
				listenOnCropFullGrown();

			} else {

				rafDelayFunc(1000).then(() => {
					showQuestStepByFtueProgress(progress, 0, 500);
				});

				rafDelayFunc(2000).then(() => {
					if (globalThis.ftueProgress[0] === 2) {
						announcementId = "ftue-harvest";

						const icon = `<svg class="notif-icon" width="128" height="128" viewBox="0 0 128 128" fill="none">
        <path d="M46.6763 29.9173C50.4106 28.9167 54.249 31.1332 55.2495 34.8675L60.4527 54.2825C61.3442 52.702 62.8466 51.4673 64.7378 50.9603C68.1965 50.0335 71.7426 51.8672 73.0425 55.1097C73.9291 53.4963 75.4463 52.2323 77.3648 51.7181C80.9134 50.7673 84.5532 52.7221 85.7652 56.1234C86.805 55.5677 87.9563 55.1767 89.189 54.9925C94.5001 54.1992 99.5691 57.5079 100.809 62.7327C101.8 66.91 102.852 71.7354 103.382 75.4075C103.879 78.8483 104.225 83.1379 104.459 86.9339C104.673 90.4177 103.099 93.5906 100.511 95.5999L101.966 101.031C103.11 105.298 100.577 109.685 96.3091 110.828L75.0591 116.523C70.7916 117.666 66.4038 115.133 65.2603 110.866L63.9556 105.993C57.5306 102.51 52.7975 92.6928 48.354 87.1028C44.9176 82.7798 45.6359 76.4899 49.9585 73.053C50.2385 72.8304 50.5276 72.6247 50.8228 72.4368L41.7271 38.4905C40.7267 34.7566 42.9426 30.9182 46.6763 29.9173Z" fill="#F7F0E7"/>
        <path d="M40.5347 10.8577C53.8712 7.28438 67.5802 15.1991 71.1538 28.5355C72.5164 33.621 72.2059 38.7633 70.563 43.3753L70.2701 44.1985L69.4146 44.0189C68.2118 43.7655 66.9661 43.6668 65.7056 43.7444L64.8892 43.7952L64.6783 43.0052L64.6001 42.7161L64.5142 42.3939L64.6382 42.0843C66.1206 38.3996 66.4652 34.222 65.3579 30.0892C62.6421 19.9536 52.224 13.9382 42.0884 16.6536C31.9528 19.3697 25.937 29.7884 28.6529 39.9241C29.9855 44.8971 33.1718 48.8764 37.271 51.3216L37.6704 51.553L38.0357 51.7601L38.1451 52.1653L39.9986 59.0853L38.1744 58.3948C30.9096 55.6449 25.0221 49.5568 22.857 41.4769C19.2835 28.1404 27.1985 14.4315 40.5347 10.8577Z" fill="#F7F0E7"/>
        </svg>`
						const notifText = !globalThis.isMobile ? `Press <b>[E]</b> on the crop to harvest it` : `Tap the ${icon}&nbsp;<b>action button</b> near a crop to harvest it`;

						EventBus.instance.send("show-announcement-notif", {
							id: announcementId,
							notif: notifText,
							type: 'ftue',
							isStackable: false
						});
					}
				});
			}
			break;

		case 3: // Sell 3 crops 

			if (isSellTaskComplete()) {
				EventBus.instance.send("hide-quest-step", { stripId: 'strip-1' });
				rafDelayFunc(1000).then(() => {
					showQuestCompleteByFtueProgress(progress);

					rafDelayFunc(1000).then(() => {
						updateFtueProgress([4, 0]);
						goToProgress(4);
					});
				});

				return;
			}

			if (sub === 0) {
				listenToTeleportSell();
				listenToOnNearbySell();

				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});
				rafDelayFunc(2000).then(() => {
					showQuestStepByFtueProgress(progress, 0, 500);
					globalThis.showFtueSellRipple = true;
				});
				rafDelayFunc(3000).then(() => {
					if (globalThis.ftueProgress[1] === 0) {
						announcementId = "ftue-teleport-sell";

						const notifText = !globalThis.isMobile ? `Click the <b>[Sell]</b> button to go to the Sell Stall` : `Tap the <b>[Sell]</b> button to go to the Sell Stall`;
						EventBus.instance.send("show-announcement-notif", {
							id: announcementId,
							notif: notifText,
							type: 'ftue',
							isStackable: false
						});
					}
				});

			} else if (sub === 1) {
				// after teleporting -->
				listenToTalkSell();
				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});
				rafDelayFunc(2000).then(() => {
					if (globalThis.ftueProgress[1] === 1) {
						announcementId = "ftue-talk-sell";
						EventBus.instance.send("show-announcement-notif", {
							id: announcementId,
							notif: `Talk to the Sell Stall to earn money for your crop`,
							type: 'ftue',
							isStackable: false
						});
					}
				});
			} else {

				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});
			}
			break;
      
		case 4: // Buy a seed

			if (isBuyTaskComplete()) {
				onBuyTaskComplete();
				return;
			}

			if (sub === 0) {

				listenToNearbyBuy();

				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});
				rafDelayFunc(2000).then(() => {
					showQuestStepByFtueProgress(progress, 0, 500);
					globalThis.showFtueBuyRipple = true;
				});

				rafDelayFunc(3000).then(() => {
					if (globalThis.ftueProgress[1] === 0) { // If sub is STILL equals to zero (0)
						announcementId = "ftue-teleport-buy";
						const notifText = !globalThis.isMobile ? `Click the <b>[Seeds]</b> button to go to the Seed Shop` : `Tap the <b>[Seeds]</b> button to go to the Seed Shop`;
						EventBus.instance.send("show-announcement-notif", {
							id: announcementId,
							notif: notifText,
							type: 'ftue',
							isStackable: false
						});

						listenToTeleportBuy();
					} else {
						EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
					}
				});
			} else {
				rafDelayFunc(1000).then(() => {
					EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
				});

			}
			break;

		case 5:
		default:
			removeFtueListeners();
			globalThis.ftueProgress = [5, 0];
			globalThis.showFtueShovelRipple = false;
			globalThis.showFtueSeedRipple = false;
			break;

	}

}

//#region FTUE 0: WASD functions
function listenToAvatarCustomizationDone() {
	EventBus.instance.unsubscribe('ftue.avatarCustomizationDone', oAvatarCustomizationDone);
	EventBus.instance.subscribe('ftue.avatarCustomizationDone', oAvatarCustomizationDone);
}

function oAvatarCustomizationDone() {
	updateFtueProgress([0, 1]);
	goToProgress(0, 1);
	EventBus.instance.unsubscribe('ftue.avatarCustomizationDone', oAvatarCustomizationDone);
}

function listenToBillboardGenerationDone() {
	EventBus.instance.unsubscribe('ftue.billboardGenerationDone', onBillboardGenerationDone);
	EventBus.instance.subscribe('ftue.billboardGenerationDone', onBillboardGenerationDone);
}

function onBillboardGenerationDone() {
	EventBus.instance.unsubscribe('ftue.billboardGenerationDone', onBillboardGenerationDone);
	updateFtueProgress([0, 2]);
	goToProgress(0, 2);
}

function listenToMovement() {
	isListeningToMovement = true;
}

// GO-TO FTUE 1 is in update()

//#endregion

//#region FTUE 1: Plant Seeds functions

function listenToInventorySelect() {
	EventBus.instance.unsubscribe('ftue.activeItem', onInventorySelect);
	EventBus.instance.subscribe('ftue.activeItem', onInventorySelect);
}

function onInventorySelect(event, data) {

	const itemId = data?.activeItem?.itemData?.itemId;

	if (itemId && /^seed/.test(itemId.toLowerCase())) {
		EventBus.instance.unsubscribe('ftue.activeItem', onInventorySelect);
		globalThis.showFtueSeedRipple = false;
		rafDelayFunc(1000).then(() => {
			EventBus.instance.send("toggle-ripple", { toggle: false });
		})
		//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
		updateFtueProgress([1, 1], false);
		goToProgress(1, 1);

	}

}

function listenToPlant() {
	EventBus.instance.unsubscribe('ftue.plantSeed', onPlant);

	targetTotal = 0;
	EventBus.instance.subscribe('ftue.plantSeed', onPlant);
}


function onPlant(event, data) {

	planted++;
	
	updateFtueChecklist(planted, harvested, sold, bought);
	showQuestStepByFtueProgress(1, planted);
	if (globalThis.ftueProgress[0] === 1 && globalThis.ftueProgress[1] === 1 && isPlantTaskComplete()) {
		updateFtueProgress([2, 0]);
		showQuestCompleteByFtueProgress(1); 
		goToProgress(2);
	}

}

function isPlantTaskComplete() {
	if (planted >= plantTarget) {
		EventBus.instance.unsubscribe('ftue.plantSeed', onPlant);
		return true;
	}
	return false;
}
//#endregion

//#region FTUE 2: Harvest Plant

function listenOnCropFullGrown() {
	EventBus.instance.unsubscribe('ftue.onFullGrown', onCropFullGrown);
	EventBus.instance.subscribe('ftue.onFullGrown', onCropFullGrown);
}

function onCropFullGrown(event, data) {
	EventBus.instance.unsubscribe('ftue.onFullGrown', onCropFullGrown);

	rafDelayFunc(500).then(() => {
		updateFtueProgress([2, 1], false);
		goToProgress(2, 1);

	});
}

function listenToHarvest() {
	EventBus.instance.unsubscribe('ftue.harvest', onHarvest);

	targetTotal = 0;
	EventBus.instance.subscribe('ftue.harvest', onHarvest);
}

function onHarvest(event, data) {

	harvested++;

	showQuestStepByFtueProgress(2, harvested);
	updateFtueChecklist(planted, harvested, sold, bought);
	if (globalThis.ftueProgress[0] === 2 && globalThis.ftueProgress[1] === 1 && isHarvestTaskComplete()) {
		updateFtueProgress([3, 0]);
		showQuestCompleteByFtueProgress(2); 
		goToProgress(3);
	}
}

function isHarvestTaskComplete() {
	if (harvested >= harvestTarget) {
		EventBus.instance.unsubscribe('ftue.harvest', onHarvest);
		//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
		return true;
	}
	return false;
}
//#endregion

//#region FTUE 3: Sell Crop

function listenToTeleportSell() {

	EventBus.instance.unsubscribe("ftue.teleportSell", onTeleportSell);
	EventBus.instance.subscribe("ftue.teleportSell", onTeleportSell);
}

function onTeleportSell() {
	EventBus.instance.unsubscribe("ftue.teleportSell", onTeleportSell);
	EventBus.instance.unsubscribe("ftue.nearbySell", onNearbySell);
	//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
	EventBus.instance.send('currency.toggleVisiblity', { enable: true });
	EventBus.instance.send("toggle-ripple", { toggle: false });
	updateFtueProgress([3, 2]);
	goToProgress(3, 2);

}

function listenToOnNearbySell() {
	EventBus.instance.unsubscribe("ftue.nearbySell", onNearbySell);
	EventBus.instance.subscribe("ftue.nearbySell", onNearbySell);
}

function onNearbySell() {
	EventBus.instance.unsubscribe("ftue.nearbySell", onNearbySell);
	EventBus.instance.unsubscribe("ftue.teleportSell", onTeleportSell);
	//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
	updateFtueProgress([3, 1]);
	goToProgress(3, 1);

}

function listenToTalkSell() {
	EventBus.instance.unsubscribe("ftue.talkSell", onTalk);
	EventBus.instance.subscribe("ftue.talkSell", onTalk);
}

function onTalk() {

	EventBus.instance.unsubscribe("ftue.talkSell", onTalk);
	//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
	EventBus.instance.send('currency.toggleVisiblity', { enable: true });
	EventBus.instance.send("toggle-ripple", { toggle: false });
	updateFtueProgress([3, 2]);
	goToProgress(3, 2);

}

function listenToSell() {

	EventBus.instance.unsubscribe("ftue.sellCrops", onSell);

	targetTotal = 0;
	EventBus.instance.subscribe("ftue.sellCrops", onSell);
}

function onSell(event, data) {

	sold += data.quantity;
	
	updateFtueChecklist(planted, harvested, sold, bought);
	showQuestStepByFtueProgress(3, sold);
	if (globalThis.ftueProgress[0] === 3 && globalThis.ftueProgress[1] === 2 && isSellTaskComplete()) {
		updateFtueProgress([4, 0]);
		showQuestCompleteByFtueProgress(3); 
		goToProgress(4);
		
	}
}

function isSellTaskComplete() {
	if (sold >= sellTarget) {
		EventBus.instance.unsubscribe("ftue.sellCrops", onSell);
		return true;
	}
	return false;
}

//#endregion

//#region FTUE 4: Buy Crop
function listenToNearbyBuy() {
	EventBus.instance.unsubscribe("ftue.nearbyBuy", onNearbyBuy);
	EventBus.instance.subscribe("ftue.nearbyBuy", onNearbyBuy);
}

function listenToTeleportBuy() {

	EventBus.instance.unsubscribe("ftue.teleportBuy", onTeleportBuy);
	EventBus.instance.subscribe("ftue.teleportBuy", onTeleportBuy);

}

function onNearbyBuy() {
	EventBus.instance.unsubscribe("ftue.teleportBuy", onTeleportBuy);
	EventBus.instance.unsubscribe("ftue.nearbyBuy", onNearbyBuy);
	EventBus.instance.send("toggle-ripple", { toggle: false });
	//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
	updateFtueProgress([4, 1]);
	goToProgress(4, 1);


}

function onTeleportBuy() {
	EventBus.instance.unsubscribe("ftue.teleportBuy", onTeleportBuy);
	EventBus.instance.unsubscribe("ftue.nearbyBuy", onTeleportBuy);
	EventBus.instance.send("toggle-ripple", { toggle: false });
	//EventBus.instance.send( "hide-announcement-notif", { stripId: 'strip-1'} );
	updateFtueProgress([4, 1]);
	goToProgress(4, 1);

}

function listenToBuyCrop() {
	EventBus.instance.unsubscribe("ftue.buySeed", onBuy);
	EventBus.instance.subscribe("ftue.buySeed", onBuy);
}

function onBuy() {

	bought++;
	updateFtueChecklist(planted, harvested, sold, bought);
	
	if (globalThis.ftueProgress[0] === 4 && globalThis.ftueProgress[1] === 1 && isBuyTaskComplete()) {
		showQuestCompleteByFtueProgress(3); 
		onBuyTaskComplete();
	}
}

function isBuyTaskComplete() {
	if (bought > 0) {
		return true;
	}

	return false;

}

function onBuyTaskComplete() {
	EventBus.instance.unsubscribe("ftue.buySeed", onBuy);

	showQuestCompleteByFtueProgress(4);

	rafDelayFunc(2000).then(() => {
		EventBus.instance.send("show-item-get-notif", { id: 'TOOL001', source: undefined, icon: undefined, item: "Reward: Shovel", count: 1 });

		rafDelayFunc(1000).then(() => {
			globalThis.showFtueShovelRipple = true;
			addShovelToInventory().then((result) => {
				goToProgress(5);
				updateFtueProgress([5, 0]);
			});
		});

		rafDelayFunc(5000).then(() => {
			globalThis.showFtueShovelRipple = false;
			EventBus.instance.send("toggle-ripple", { toggle: false });
		});
	});

	// FTUE DONE (Player can accept gifts)
	if(multiplayerState){
		multiplayerState.setPlayerData('PlayerFtueStatus', 'true');
	}

}

function vipFTUE() {
	EventBus.instance.unsubscribe("ftue.buySeed", onBuy);
  EventBus.instance.send("randomize-avatar-customization");
  
  addShovelToInventory().then((result) => {
    goToProgress(5);
    updateFtueProgress([5, 0]);
  });

	// FTUE DONE (Player can accept gifts)
	if(multiplayerState){
		multiplayerState.setPlayerData('PlayerFtueStatus', 'true');
	}

}
//#endregion

//#region GENERAL LISTENER

function listenToNPCTalk() {
	EventBus.instance.unsubscribe("ftue.generalTalk", onNPCTalk);
	EventBus.instance.subscribe("ftue.generalTalk", onNPCTalk);
}
function onNPCTalk() {
	EventBus.instance.send('currency.toggleVisiblity', { enable: true });
	EventBus.instance.unsubscribe("ftue.generalTalk", onNPCTalk);
}

//#endregion

function showQuestStepByFtueProgress(mainProgress, count = 0, delay = 0) {

	EventBus.instance.send("hide-quest-step", { stripId: 'strip-1' });

	let announcementId = '';
	let type = 'ftue';
	let name = '';
	let text = '';
	switch (mainProgress) {
		case 0:
			break;
		case 1:
			announcementId = 'ftue-plant-seed';
			type = 'ftue';
			name = "Tutorial: Plant Seed";
			text = `[${THREE.MathUtils.clamp(count, 0, 3)}/3]`;
			break;
		case 2:
			announcementId = 'ftue-harvest-crop';
			type = 'ftue';
			name = "Tutorial: Harvest Crop";
			text = `[${THREE.MathUtils.clamp(count, 0, 3)}/3]`;
			break;
		case 3:
			announcementId = 'ftue-sell-crop';
			type = 'ftue';
			name = "Tutorial: Sell Crop";
			text = `[${THREE.MathUtils.clamp(count, 0, 3)}/3]`;
			break;
		case 4:
			announcementId = 'ftue-buy-seed';
			type = 'ftue';
			name = "Tutorial: Buy Seed";
			text = `[${THREE.MathUtils.clamp(count, 0, 1)}/1]`;
			break;
		default:
			break;
	}

	if (announcementId.length > 0) {
		rafDelayFunc(delay).then(() => {
			EventBus.instance.send("show-quest-step", {
				id: announcementId,
				type: type,
				name: name,
				text: text
			});
		});
	}
}

function showQuestCompleteByFtueProgress(mainProgress) {
	let announcementId = 'ftue-complete';
	let type = 'complete';
	let name = '';
	let text = `Complete!`;
	let icon = "complete";

	switch (mainProgress) {
		case 0:
			break;
		case 1:
			name = "Tutorial: Plant Seed"; 
			break;
		case 2:
			name = "Tutorial: Harvest Crop";
			break;
		case 3:
			name = "Tutorial: Sell Crop";
			break;
		case 4:
			name = "Tutorial: Buy Seed";
			break;
		default:
			break;
	}

	rafDelayFunc(1000).then(() => {
		EventBus.instance.send("show-quest-step", {
			id: announcementId,
			type: type,
			name: name,
			text: text,
			icon: icon
		});
	});
}

async function getFtueProgress() {
	return new Promise((resolve, reject) => {
		player.userData.sendWsMessage("api:ftue:getProgress", {}, (response) => {
			if (!response.success)
				console.error(response);

			resolve(response);
		})
	})
}

function updateFtueProgress(progress, updateDB = true) {
	globalThis.ftueProgress = progress;

	if (updateDB) {
		player.userData.sendWsMessage("api:ftue:updateProgress", { progress: progress }, (response) => {
			if (!response.success)
				console.error(response);
		});
	}
}

function updateFtueChecklist(_planted, _harvested, _sold, _bought) {
	player.userData.sendWsMessage("api:ftue:updateChecklist", { planted: _planted, harvested: _harvested, sold: _sold, bought: _bought }, (response) => {
		if (!response.success)
			console.error(response);
	});
}

async function addCarrotsToInventory() {
	return new Promise((resolve, reject) => {
		player.userData.sendWsMessage("api:ftue:addSeed", {}, (response) => {
			if (!response.success) {
				console.error(response);
				resolve(response);
			}

			processAddedItem(response);
			resolve(response);
		})
	});
}

async function addShovelToInventory() {
	return new Promise((resolve, reject) => {
		player.userData.sendWsMessage("api:ftue:rewardShovel", {}, (response) => {
			if (!response.success) {
				console.error(response);
				resolve(response);
			}

			processAddedItem(response);
			resolve(response);
		})
	});
}

function processAddedItem(result) {

	if (result.data) {

		globalThis.updateUserWholeInventory(result.data);

	}

}

function removeFtueListeners() {
	EventBus.instance.unsubscribe('ftue.avatarCustomizationDone', oAvatarCustomizationDone);
	EventBus.instance.unsubscribe('ftue.billboardGenerationDone', onBillboardGenerationDone);
	EventBus.instance.unsubscribe('ftue.activeItem', onInventorySelect);
	EventBus.instance.unsubscribe('ftue.plantSeed', onPlant);
	EventBus.instance.unsubscribe('ftue.harvest', onHarvest);
	EventBus.instance.unsubscribe("ftue.talkSell", onTalk);
	EventBus.instance.unsubscribe("ftue.sellCrops", onSell);
	EventBus.instance.unsubscribe("ftue.teleportSell", onTeleportSell);
	EventBus.instance.unsubscribe("ftue.nearbySell", onNearbySell);
	EventBus.instance.unsubscribe("ftue.teleportBuy", onTeleportBuy);
	EventBus.instance.unsubscribe("ftue.nearbyBuy", onNearbyBuy);
	EventBus.instance.unsubscribe("ftue.buySeed", onBuy);
	EventBus.instance.unsubscribe("ftue.generalTalk", onNPCTalk);
	
}

const rafDelayFunc = (ms) => {
	return new Promise(resolve => {
		let start;
		function step(timestamp) {
			if (!start) start = timestamp;
			(timestamp - start >= ms) ? resolve() : requestAnimationFrame(step);
		}
		requestAnimationFrame(step);
	});
}

// *** FOR DEBUG *** //

function onKeyDown(event) {

	if (globalThis.enabledDebugMode && event.shiftKey && event.code === 'Backslash') {
		EventBus.instance.send("hide-announcement-notif", { stripId: 'strip-1' });
		EventBus.instance.send('hotbar.toggleVisiblity', { enable: false });
		EventBus.instance.send('currency.toggleVisiblity', { enable: false });
		removeFtueListeners();

		planted = 0;
		harvested = 0;
		sold = 0;
		bought = 0;

		assignFtueTaskListeners();

		ftueProgress = [0, 0];
		updateFtueProgress([0, 0]);
		updateFtueChecklist(0, 0, 0, 0);
		goToProgress(0);
	}
}