let player;
let game;
let multiplayerState;

this.init = function (_game) {
    game = _game;
    player = _game.player;
    multiplayerState = _game.multiplayerState;
};

//loader ---temporaryyyy
function showAccountSwitchLoader() {
    const loader = document.createElement("div");
    loader.id = "account-switch-loader";
    loader.innerHTML = `
        <div class="loader-container">
            <div class="loader-spinner"></div>
            <div class="loader-text">Joining Garden...</div>
        </div>
    `;
    
    const style = document.createElement("style");
    style.id = "account-switch-loader-style";
    style.textContent = `
        #account-switch-loader {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            pointer-events: none;
            backdrop-filter: blur(5px);
            -webkit-backdrop-filter: blur(5px);
        }
        
        .loader-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 20px;
        }
        
        .loader-spinner {
            width: 60px;
            height: 60px;
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-top: 4px solid #42A959;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        .loader-text {
            color: white;
            font-family: var(--default-font-family);
            font-size: 24px;
            font-weight: 700;
            text-align: center;
            -webkit-text-stroke: 2px #342013;
            paint-order: stroke fill;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(loader);
}

// hide
function hideAccountSwitchLoader() {
    const loader = document.getElementById("account-switch-loader");
    const style = document.getElementById("account-switch-loader-style");
    
    if (loader) loader.remove();
    if (style) style.remove();
}

//cleanup
async function cleanupGameState() {
    try {
        console.log('>>>[AccountSwitchManager] Starting cleanup...');
        
        EventBus.instance.send("account:switch:cleanup:plants");
        EventBus.instance.send("account:switch:cleanup:pets");
        EventBus.instance.send("account:switch:cleanup:eggs");
        EventBus.instance.send("account:switch:cleanup:inventory");
        EventBus.instance.send("account:switch:cleanup:currency");
        EventBus.instance.send("account:switch:cleanup:field");
        EventBus.instance.send("account:switch:cleanup:billboard");
        EventBus.instance.send("account:switch:cleanup:signboard");
        EventBus.instance.send("account:switch:cleanup:fence");
        EventBus.instance.send("account:switch:cleanup:shop");
        EventBus.instance.send("account:switch:cleanup:quest");
        EventBus.instance.send("account:switch:cleanup:elder");
        EventBus.instance.send("account:switch:cleanup:dailyrewards");
        EventBus.instance.send("account:switch:cleanup:npc");
        EventBus.instance.send("account:switch:cleanup:objects");
        EventBus.instance.send("account:switch:cleanup:effects");
        EventBus.instance.send('gardenElder:remove');
        //EventBus.instance.send("account:switch:cleanup:players");
        
        //smll delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        console.log('>>>[AccountSwitchManager] Game state cleanup completed');
    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error during cleanup:', error);
    }
}

///////------------------------------------///////
/**
 * Get or create subaccount for private instance
 * @param {string} mainAccountUserId - Main account user ID
 * @param {string} inviteCode - Private instance invite code
 * @returns {Promise<Object>} Subaccount user data
 */
function getOrCreateSubaccount(mainAccountUserId, inviteCode) {
    return new Promise((resolve, reject) => {
        if (!player || !player.userData || !player.userData.sendWsMessage) {
            reject(new Error('Player or userData not available'));
            return;
        }

        const currentUserId = globalThis.userModel?._id || mainAccountUserId;
        
        player.userData.sendWsMessage(
            "api:subaccount:getOrCreate",
            {
                mainUserId: mainAccountUserId,
                inviteCode: inviteCode
            },
            (response) => {
                if (response.success && response.data) {
                    resolve(response.data);
                } else {
                    reject(new Error(response.message || 'Failed to get or create subaccount'));
                }
            },
            currentUserId
        );
    });
}

function getMainAccountData(mainAccountUserId) {
    return new Promise((resolve, reject) => {
        if (!player || !player.userData || !player.userData.sendWsMessage) {
            reject(new Error('Player or userData not available'));
            return;
        }

        player.userData.sendWsMessage(
            "api:user:getById",
            { userId: mainAccountUserId },
            (response) => {
                if (response.success && response.data) {
                    resolve(response.data);
                } else {
                    reject(new Error(response.message || 'Failed to get main account data'));
                }
            },
            mainAccountUserId
        );
    });
}

// Refresh avatar every garden siwtch to get latest synced data
function refreshAvatarAppearanceFromBackend() {
    if (!player || !player.userData || !player.userData.sendWsMessage) {
        console.warn('>>>[AccountSwitchManager] Cannot refresh appearance - player/userData not available');
        return;
    }

    const currentUserId = globalThis.userModel?._id;
    if (!currentUserId) {
        console.warn('>>>[AccountSwitchManager] Cannot refresh appearance - no user ID');
        return;
    }
    
    player.userData.sendWsMessage(
        "api:user:getById",
        { userId: currentUserId },
        (response) => {
            if (response.success && response.data && response.data.appearance) {
                if (globalThis.userModel) {
                    globalThis.userModel.appearance = response.data.appearance;
                }
                if (player && player.userData && player.userData.setCustomizableAvatarData) {
                    player.userData.setCustomizableAvatarData(response.data.appearance);
                    console.log('>>>[AccountSwitchManager] Avatar appearance refreshed from backend');
                }
            } else {
                console.warn('>>>[AccountSwitchManager] Failed to refresh appearance:', response.message);
            }
        },
        currentUserId
    );
}

//disconnect
async function disconnectFromInstance() {
    try {
        
        if (multiplayerState && multiplayerState.client) {
            await new Promise((resolve) => {
                const disconnectToken = multiplayerState.addOnClientDisconnectedListener(async (consented) => {
                    if (consented) {
                        await multiplayerState.removeOnClientDisconnectedListener(disconnectToken);
                        resolve();
                    }
                });
                
                try {
                    multiplayerState.disconnect();
                } catch (disconnectError) {
                    console.error('[AccountSwitchManager] Error during disconnect call:', disconnectError);
                    // Continue anyway - resolve the promise
                    resolve();
                }
                
                // Timeout after 5 seconds
                setTimeout(() => {
                    resolve();
                }, 5000);
            });
        } else {
            console.log('>>[AccountSwitchManager] No multiplayerState or client available, skipping disconnect');
        }
        
        console.log('>>>[AccountSwitchManager] Disconnected from instance');
    } catch (error) {
        console.error('[AccountSwitchManager] Error disconnecting:', error);
    }
}


async function reconnectToInstance(inviteCode, removeLocalObjects = false) {
    try {
        console.log('>>>[AccountSwitchManager] Reconnecting to instance:', inviteCode || 'public', 'removeLocalObjects:', removeLocalObjects);
        
        if (multiplayerState) {
            if (inviteCode) {
                await multiplayerState.reconnect(inviteCode, true);
            } else {
                await multiplayerState.reconnect(undefined, true);
            }
            await new Promise(resolve => setTimeout(resolve, 500));
            // FieldSystem to reassignemnt
            console.log('>>>[AccountSwitchManager] Triggering FieldSystem to reassign field after reconnect...');
            EventBus.instance.send('field:reassign-after-reconnect');
            
            // Update instance info after successful reconnect
            await updateCurrentInstanceInfo();
        }
        
        console.log('>>>[AccountSwitchManager] Reconnected to instance');
    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error reconnecting:', error);
        throw error;
    }
}


function loadUserData(userData) {
    try {
        // Clean up login UI if it exists!!!!
        const loginUI = document.querySelector("#ui-login");
        if (loginUI) {
            loginUI.remove();
        }
        const loginStyle = document.querySelector("#login-style");
        if (loginStyle) {
            loginStyle.remove();
        }
        
        // Update global userModel --> imporrrrrtant for WebSocket messages
        globalThis.userModel = userData;
        
        // Dispatch set-user-data event (triggers UserData.js setUserDataEvent)
        // This will trigger fetch-inventory and display-currencies
        if (player) {
            player.dispatchEvent({ type: "set-user-data", userData: userData });
        }
        
        // Send login.finished event if this is after login!
        if (!globalThis.isLoggedIn) {
            globalThis.isLoggedIn = true;
            EventBus.instance.send("login.finished");
        }
        
        console.log('>>>[AccountSwitchManager] User data loaded');
    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error loading user data:', error);
        throw error;
    }
}

// Teleport back to infornt of gardenn
function teleportToGarden() {
    try {
        if (!game || !player || !player.userData || !player.userData.startPosition) {
            console.warn('>>>[AccountSwitchManager] Cannot teleport to garden - game/player not ready');
            return;
        }

        const playerUuid = player.uuid;
        const point = { 
            x: player.userData.startPosition.x * 0.45, 
            y: player.userData.startPosition.y, 
            z: player.userData.startPosition.z 
        };

        let fieldId = Number(localStorage.getItem('fieldId'));
        if (!fieldId) {
            console.warn('>>>[AccountSwitchManager] fieldId not found, skipping teleport');
            return;
        }

        let angleInRadians;
        if (fieldId % 2 === 0) {
            angleInRadians = -Math.PI / 2;
        } else {
            angleInRadians = Math.PI / 2;
        }

        const pos = new THREE.Vector3(point.x, point.y, point.z);
        game.physics.setPlayerPosition(playerUuid, pos);
        
        const characterBehaviors = game.behaviorManager.getTargetBehaviorsById(player, "character");
        if (characterBehaviors && characterBehaviors.length > 0) {
            const characterBehavior = characterBehaviors[0];
            characterBehavior.setAngle(angleInRadians);
        }

        // Stop emote if active
        if (player.userData.isEmoting) {
            player.userData.stopEmote();
        }

        // Set animation to Idle if needed
        const currentAnimation = typeof player.userData.animation === "string"
            ? player.userData.animation
            : player.userData.animation?.action._clip.name;

        if (currentAnimation !== "Idle") {
            game.physics.setCurrentAnimation(playerUuid, "Idle");
            game.behaviorManager.sendEventToObjectBehaviors(player, "character.stopClimbing");
        }

        // Dispatch camera rotation event
        player.dispatchEvent({ type: 'camera.rotate-to-farm' });

        console.log('>>>[AccountSwitchManager] Teleported player to garden position');
    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error teleporting to garden:', error);
    }
}


async function switchToInstance(inviteCode) {
    // Prevent concurrent switches
    if (globalThis.isSwitchingAccount) {
        console.log('>>>[AccountSwitchManager] Account switch already in progress, ignoring request');
        return;
    }

    // Store previous account context for rollback
    const previousContext = { ...globalThis.currentAccountContext };
    const previousUserModel = globalThis.userModel;

    globalThis.isSwitchingAccount = true;

    try {

        // Check if instance is private
        let isPrivate = false;
        if (inviteCode) {
            try {
                const roomInfo = await multiplayerState.getRoomInfo(inviteCode);
                isPrivate = roomInfo?.isPrivate || false;
            } catch (error) {
                console.error('>>>[AccountSwitchManager] Error checking room info:', error);
                isPrivate = true;
            }
        }

        // Show loader
        showAccountSwitchLoader();

        // Suppress system modal during account switch (controlled disconnect)
        globalThis.suppressSystemModal = true;

        // Get old fieldId before switching (for clearing old slot interactablesssss)
        let oldFieldId;
        try {
            if (multiplayerState) {
                const slot = multiplayerState.getSlot();
                oldFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : localStorage.getItem('fieldId');
            } else {
                oldFieldId = localStorage.getItem('fieldId');
            }
        } catch (error) {
            console.log('[AccountSwitchManager] Error getting old fieldId:', error);
            oldFieldId = localStorage.getItem('fieldId');
        }

        // Clear old slot interactables before switching
        if (oldFieldId) {
            console.log('>>>[AccountSwitchManager] Clearing old slot interactables:', oldFieldId);
            EventBus.instance.send("account:switch:clear:interactables", { oldFieldId: oldFieldId });
        }

        // Check if already in-game
        let wasConnected = false;
        try {
            if (multiplayerState) {
                const currentInviteCode = await multiplayerState.getInviteCode();
                wasConnected = currentInviteCode !== null && currentInviteCode !== undefined;
                if (wasConnected) {
                    // Manually cleanup objs
                    console.log('>>>[AccountSwitchManager] Manually cleaning up objects before switch...');
                    await cleanupGameState();
                    await new Promise(resolve => setTimeout(resolve, 200));
                    await disconnectFromInstance();
                }
            }
        } catch (error) {
            console.log('[AccountSwitchManager] Error checking invite code, skipping disconnect:', error);
        }

        // Cleanup
        if (!wasConnected) {
            await cleanupGameState();
        }

        let newUserData;
        let newAccountContext;

        if (isPrivate) {
            // Switching to private instance
            console.log('>>>[AccountSwitchManager] Switching to private instance:', inviteCode);

            // Get main account userId (always available, never changes)!
            let mainAccountUserId = globalThis.mainAccountUserId;
            
            if (!mainAccountUserId) {
                // Try to get it from current userModel
                if (globalThis.userModel && globalThis.userModel._id) {
                    // If current userModel is not a subaccount, use it as main account
                    if (!globalThis.userModel.isSubaccount) {
                        mainAccountUserId = globalThis.userModel._id;
                        globalThis.mainAccountUserId = mainAccountUserId;
                        console.log('>>>[AccountSwitchManager] Set mainAccountUserId from userModel (private switch):', mainAccountUserId);
                    } else {
                        // If it's a subaccount, get parentAccountId
                        if (globalThis.userModel.parentAccountId) {
                            mainAccountUserId = globalThis.userModel.parentAccountId;
                            globalThis.mainAccountUserId = mainAccountUserId;
                            console.log('>>>[AccountSwitchManager] Set mainAccountUserId from userModel.parentAccountId (private switch):', mainAccountUserId);
                        } else {
                            throw new Error('Main account user ID not available - subaccount without parentAccountId');
                        }
                    }
                } else {
                    // Try to get from current account context
                    const currentContext = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
                    if (currentContext && currentContext.userId) {
                        if (!currentContext.isSubaccount) {
                            // Current context is main account, use its userId!!!
                            mainAccountUserId = currentContext.userId;
                            globalThis.mainAccountUserId = mainAccountUserId;
                            console.log('>>>[AccountSwitchManager] Set mainAccountUserId from account context (private switch):', mainAccountUserId);
                        } else {
                            // If context is subaccount, try to get parentAccountId from stored login data
                            // dude handles the case where user joins private instance directly after login
                            if (globalThis.loginUserData && globalThis.loginUserData._id) {
                                mainAccountUserId = globalThis.loginUserData._id;
                                globalThis.mainAccountUserId = mainAccountUserId;
                                console.log('>>>[AccountSwitchManager] Set mainAccountUserId from loginUserData (private switch after login):', mainAccountUserId);
                            } else {
                                throw new Error('Main account user ID not available - subaccount context without parentAccountId or login data');
                            }
                        }
                    } else {
                        // get from login data (handles direct private instance join after login)
                        if (globalThis.loginUserData && globalThis.loginUserData._id) {
                            mainAccountUserId = globalThis.loginUserData._id;
                            globalThis.mainAccountUserId = mainAccountUserId;
                            console.log('>>>[AccountSwitchManager] Set mainAccountUserId from loginUserData (no context, private switch after login):', mainAccountUserId);
                        } else {
                            throw new Error('Main account user ID not available - no userModel, account context, or login data. Please join public instance first or ensure login completed.');
                        }
                    }
                }
            }

            // Get or create subaccount (use the resolved mainAccountUserId)
            try {
                newUserData = await getOrCreateSubaccount(mainAccountUserId, inviteCode);
            } catch (error) {
                console.error('>>>[AccountSwitchManager] Failed to get/create subaccount:', error);
                // Rollback
                globalThis.currentAccountContext = previousContext;
                globalThis.userModel = previousUserModel;
                hideAccountSwitchLoader();
                throw error;
            }

            // Update account context
            newAccountContext = {
                userId: newUserData._id,
                isSubaccount: true,
                inviteCode: inviteCode
            };
            globalThis.currentAccountContext = newAccountContext;
            globalThis.userModel = newUserData;

            // Reconnect to private instance
            try {
                await reconnectToInstance(inviteCode, false);
            } catch (error) {
                console.error('[AccountSwitchManager] Failed to reconnect to private instance:', error);
                // Rollback
                globalThis.currentAccountContext = previousContext;
                globalThis.userModel = previousUserModel;
                hideAccountSwitchLoader();
                
                // Reopen instances modal if switch was initiated from modal
                if (globalThis.switchFromInstancesModal) {
                    globalThis.switchFromInstancesModal = false;
                    if (globalThis.showInstancesModal) {
                        globalThis.showInstancesModal();
                    }
                }
                
                throw error;
            }

        } else {
            // Switching to public instance
            console.log('>>>[AccountSwitchManager] Switching to public instance');

            // Check login user data (from fresh login, use it directly)
            if (globalThis.loginUserData) {
                newUserData = globalThis.loginUserData;
                //globalThis.loginUserData = null;
                
                // Update account context
                newAccountContext = {
                    userId: newUserData._id,
                    isSubaccount: false,
                    inviteCode: undefined
                };
                globalThis.currentAccountContext = newAccountContext;
                globalThis.userModel = newUserData;

                // Disconnect first if already connected
                await disconnectFromInstance();

                // Reconnect to public instance
                try {
                    await reconnectToInstance(null, false);
                } catch (error) {
                    console.error('>>>[AccountSwitchManager] Failed to reconnect to public instance:', error);
                    // Rollback
                    globalThis.currentAccountContext = previousContext;
                    globalThis.userModel = previousUserModel;
                    globalThis.suppressSystemModal = false;
                    hideAccountSwitchLoader();
                    
                    // Reopen instances modal if switch was initiated from modal
                    if (globalThis.switchFromInstancesModal) {
                        globalThis.switchFromInstancesModal = false;
                        if (globalThis.showInstancesModal) {
                            globalThis.showInstancesModal();
                        }
                    }
                    
                    throw error;
                }

                // Load user data
                try {

                    // if (player) {
                    //     player.visible = true;
                    //     if (player.userData && player.userData.startPosition && game && game.physics) {
                    //         const pos = new THREE.Vector3(0,0,0);
                    //         game.physics.setPlayerPosition(player.uuid, pos);
                    //     }
                    // }
                    loadUserData(newUserData);
                    
                    // Refresh avatar appearance from BE
                    refreshAvatarAppearanceFromBackend();
                    
                    // Dispatch load events
                    EventBus.instance.send("account:switch:load:elder", { isPrivate: false, inviteCode: undefined });
                    EventBus.instance.send("account:switch:load:dailyrewards", { isPrivate: false, inviteCode: undefined });
                    EventBus.instance.send("account:switch:load:npc", { isPrivate: false, inviteCode: undefined });
                    // EventBus.instance.send("login.finished");
                    // EventBus.instance.send("login.success");

                    
                    // Reload new slot interactables after field reassignment
                    await new Promise(resolve => setTimeout(resolve, 500));
                    let newFieldId;
                    try {
                        if (multiplayerState) {
                            const slot = multiplayerState.getSlot();
                            newFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : localStorage.getItem('fieldId');
                        } else {
                            newFieldId = localStorage.getItem('fieldId');
                        }
                        if (newFieldId) {
                            console.log('>>>[AccountSwitchManager] Reloading new slot interactables:', newFieldId);
                            EventBus.instance.send("account:switch:reload:interactables", { newFieldId: newFieldId });
                        }
                    } catch (error) {
                        console.log('[AccountSwitchManager] Error reloading new slot interactables:', error);
                    }
                    
                    // Teleport player to garden position after switch!
                    if (wasConnected) {
                        EventBus.instance.send("account:switch:reload-objects");
                        await new Promise(resolve => setTimeout(resolve, 1500));
                        teleportToGarden();
                    }
                } catch (error) {
                    console.error('>>>[AccountSwitchManager] Error loading user data:', error);
                }

                console.log('>>>[AccountSwitchManager] Successfully switched to public instance using login data');
                
                // Reset flags before returning
                globalThis.isSwitchingAccount = false;
                globalThis.suppressSystemModal = false;
                hideAccountSwitchLoader();
                return; 
            }

            // Get main account userId (for in-game switching)
            let mainAccountUserId = globalThis.mainAccountUserId;
            
            if (!mainAccountUserId) {
                // Try to get it from current userModel
                if (globalThis.userModel && globalThis.userModel._id) {
                    // If current userModel is not a subaccount, use it as main account
                    if (!globalThis.userModel.isSubaccount) {
                        mainAccountUserId = globalThis.userModel._id;
                        globalThis.mainAccountUserId = mainAccountUserId;
                        console.log('>>>[AccountSwitchManager] Set mainAccountUserId from current userModel:', mainAccountUserId);
                    } else {
                        // If it's a subaccount, get parentAccountId
                        if (globalThis.userModel.parentAccountId) {
                            mainAccountUserId = globalThis.userModel.parentAccountId;
                            globalThis.mainAccountUserId = mainAccountUserId;
                            console.log('>>>[AccountSwitchManager] Set mainAccountUserId from subaccount parentAccountId:', mainAccountUserId);
                        } else {
                            throw new Error('Main account user ID not available and current account is a subaccount without parentAccountId');
                        }
                    }
                } else {
                    // Try to get from current account context
                    const currentContext = globalThis.getCurrentAccountContext ? globalThis.getCurrentAccountContext() : null;
                    if (currentContext && currentContext.userId) {
                        if (!currentContext.isSubaccount) {
                            // Current context is main account, use its userId
                            mainAccountUserId = currentContext.userId;
                            globalThis.mainAccountUserId = mainAccountUserId;
                            console.log('>>>[AccountSwitchManager] Set mainAccountUserId from current account context (main account):', mainAccountUserId);
                        } else {
                            // Current context is subaccount, need parentAccountId
                            // try to get from userModel if available
                            if (globalThis.userModel && globalThis.userModel.parentAccountId) {
                                mainAccountUserId = globalThis.userModel.parentAccountId;
                                globalThis.mainAccountUserId = mainAccountUserId;
                                console.log('>>>[AccountSwitchManager] Set mainAccountUserId from userModel.parentAccountId:', mainAccountUserId);
                            } else {
                                throw new Error('Main account user ID not available - subaccount context without parentAccountId');
                            }
                        }
                    } else {
                        throw new Error('Main account user ID not available - no account context');
                    }
                }
            }
            
            // Use the mainAccountUserId (either from global or just set)
            const finalMainAccountUserId = mainAccountUserId;

            // Get main account data
            try {
                newUserData = await getMainAccountData(finalMainAccountUserId);
            } catch (error) {
                console.error('[AccountSwitchManager] Failed to get main account data:', error);
                // Rollback
                globalThis.currentAccountContext = previousContext;
                globalThis.userModel = previousUserModel;
                hideAccountSwitchLoader();
                throw error;
            }

            // Update account context
            newAccountContext = {
                userId: newUserData._id,
                isSubaccount: false,
                inviteCode: undefined
            };
            globalThis.currentAccountContext = newAccountContext;
            globalThis.userModel = newUserData;

            // Reconnect to public instance
            try {
                await reconnectToInstance(null);
            } catch (error) {
                console.error('>>>[AccountSwitchManager] Failed to reconnect to public instance:', error);
                // Rollback
                globalThis.currentAccountContext = previousContext;
                globalThis.userModel = previousUserModel;
                hideAccountSwitchLoader();
                
                // Reopen instances modal if switch was initiated from modal
                if (globalThis.switchFromInstancesModal) {
                    globalThis.switchFromInstancesModal = false;
                    if (globalThis.showInstancesModal) {
                        globalThis.showInstancesModal();
                    }
                }
                
                throw error;
            }
        }

        // Load user data
        try {
            loadUserData(newUserData);
            
            // Refresh avatar appearance from BE
            refreshAvatarAppearanceFromBackend();
            
            // Dispatch load events for features that need to check instance type
            // Pass instance type info to avoid timing issues with getCurrentInviteCode()
            EventBus.instance.send("account:switch:load:elder", { isPrivate: isPrivate, inviteCode: inviteCode });
            EventBus.instance.send("account:switch:load:dailyrewards", { isPrivate: isPrivate, inviteCode: inviteCode });
            EventBus.instance.send("account:switch:load:npc", { isPrivate: isPrivate, inviteCode: inviteCode });
            // EventBus.instance.send("login.finished");
            // EventBus.instance.send("login.success");
            // IMPORTANT-- reload objects after switching garden
            // Always reload objects after switching instances

            
            // Reload new slot interactables after field reassignment
            await new Promise(resolve => setTimeout(resolve, 500));
            let newFieldId;
            try {
                if (multiplayerState) {
                    const slot = multiplayerState.getSlot();
                    newFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : localStorage.getItem('fieldId');
                } else {
                    newFieldId = localStorage.getItem('fieldId');
                }
                if (newFieldId) {
                    console.log('>>>[AccountSwitchManager] Reloading new slot interactables:', newFieldId);
                    EventBus.instance.send("account:switch:reload:interactables", { newFieldId: newFieldId });
                }
            } catch (error) {
                console.log('[AccountSwitchManager] Error reloading new slot interactables:', error);
            }
            
            // Teleport player to garden position after switch completes (only if in-game, not on start)
            if (wasConnected) {
                // Add delay to ensure everything is loaded and ready
                EventBus.instance.send("account:switch:reload-objects");
                await new Promise(resolve => setTimeout(resolve, 1500));
                teleportToGarden();
            }
        } catch (error) {
            console.error('[AccountSwitchManager] Error loading user data:', error);
            // Don't rollback - user can retry loading
            // Show error but keep new account context
        }

        console.log('>>>[AccountSwitchManager] Successfully switched to instance:', inviteCode || 'public');

        // Update stored instance info after successful switch
        await updateCurrentInstanceInfo();

    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error during account switch:', error);
        // Error handling is done in individual try-catch blocks above
        // Note: reconnect errors are handled in their specific catch blocks above
    } finally {
        // Always reset flags and hide loader
        globalThis.isSwitchingAccount = false;
        globalThis.suppressSystemModal = false; // Re-enable system modal
        hideAccountSwitchLoader();
        
        // Clear the flag if switch completed successfully (not cleared by reconnect error handlers) --->
        // T-->his ensures the flag is reset even if there are other errors
        if (globalThis.switchFromInstancesModal) {
            globalThis.switchFromInstancesModal = false;
        }
    }
}

// global coop check
async function getCooperativeAccountId() {
    if (!game || !game.multiplayerState) return null;
    try {
        const inviteCode = await game.multiplayerState.getInviteCode();
        if (!inviteCode) return null;
        
        const response = await new Promise((resolve) => {
            if (!player || !player.userData || !player.userData.sendWsMessage) {
                resolve({ success: false });
                return;
            }
            player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
                inviteCode: inviteCode
            }, (response) => {
                resolve(response);
            });
        });
        return response?.data?.isEnabled ? response?.data?.cooperativeAccountId : null;
    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error getting cooperative account:', error);
        return null;
    }
}

// Store current instance info for reconnection
let currentInstanceInviteCode = null;

// Update and store current instance info (public/private detection)
async function updateCurrentInstanceInfo() {
    try {
        if (!game || !game.multiplayerState) {
            currentInstanceInviteCode = null;
            return;
        }

        const inviteCode = await game.multiplayerState.getInviteCode();
        
        if (!inviteCode) {
            // No invite code = public instance
            currentInstanceInviteCode = null;
            console.log('>>>[AccountSwitchManager] Current instance: PUBLIC (no invite code)');
            return;
        }

        // Check if private instance
        try {
            const roomInfo = await game.multiplayerState.getRoomInfo(inviteCode);
            const isPrivate = roomInfo?.isPrivate || false;
            
            if (isPrivate) {
                // Private instance - store invite code
                currentInstanceInviteCode = inviteCode;
                console.log('>>>[AccountSwitchManager] Current instance: PRIVATE (invite code:', inviteCode, ')');
            } else {
                // Public instance with invite code (temp by design but handle it for now)
                currentInstanceInviteCode = undefined;
                console.log('>>>[AccountSwitchManager] Current instance: PUBLIC (invite code exists but room is public)');
            }
        } catch (error) {
            console.warn('>>>[AccountSwitchManager] Error checking room info, assuming private:', error);
            currentInstanceInviteCode = undefined;
        }
    } catch (error) {
        console.error('>>>[AccountSwitchManager] Error updating instance info:', error);
        currentInstanceInviteCode = undefined;
    }
}

// Get stored invite code for reconnection (null for public, invite code for private)
function getCurrentInstanceInviteCode() {
    return currentInstanceInviteCode;
}

// Export to global scope
globalThis.showAccountSwitchLoader = showAccountSwitchLoader;
globalThis.hideAccountSwitchLoader = hideAccountSwitchLoader;
globalThis.switchToInstance = switchToInstance;
globalThis.getCooperativeAccountId = getCooperativeAccountId;
globalThis.updateCurrentInstanceInfo = updateCurrentInstanceInfo;
globalThis.getCurrentInstanceInviteCode = getCurrentInstanceInviteCode;

