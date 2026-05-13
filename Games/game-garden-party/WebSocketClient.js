let ws;
let messageId = 0;

let keepAliveTimeout;
let keepAliveInterval;
let pingTimeout;
let gameId; // For unified game services platform

let player;
let inputManager;
let multiplayerState;
let reconnecting = false;

let responseHandlers = new Map();
let onOpen = null;

let isUniqueSession = true;
let onCliendDisconnectListenerToken;
let mpReconnectRetryTimeout = null;
let mpReconnectRetryCount = 0;
let weatherSnapshotInFlightByRoom = new Map();
let weatherSnapshotLastRequestAtByRoom = new Map();
const WEATHER_SNAPSHOT_REQUEST_COOLDOWN_MS = 5000;
const MAX_MP_RECONNECT_RETRIES = 10; // Max retries
const INITIAL_RETRY_DELAY = 2000;
const MAX_RETRY_DELAY = 30000;
//added validation failed to warn code -- temp fix engine private room auto removal issue.
const warnCode = ["WEATHER_NO_MUTATION", "FARM_PLANT_STATUS_IS_LOWER", "SNAPSHOT_NOT_FOUND", "FARM_PLANT_EXCEED_DENSITY_LIMIT", "FARM_CROP_EXISTS", "DUPLICATE_SESSION", "VALIDATION_FAILED"];
// Called only once when the behavior is instantiated
this.init = function (_game) {
    player = _game.player;
    inputManager = _game.inputManager;
		multiplayerState = _game.multiplayerState;
    keepAliveTimeout = this.attributes.keepAliveTimeout * 1000; // Convert to ms
    gameId = this.attributes.gameId || "garden-party"; // For unified game services platform (defaults to garden-party)
    //console.error("[WebSocketClient] Initialized with gameId:", gameId, "from attributes:", this.attributes.gameId);
    
    // Expose WS send early so other behaviors can send actions before onAdded
    if (player && player.userData) {
        player.userData.sendWsMessage = sendWsMessage;
    }


    // Attach browser online/offline detection
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    connectToWebsocket();

	if (multiplayerState)
		onCliendDisconnectListenerToken = multiplayerState.addOnClientDisconnectedListener(onClientDisconnect);
};

// Called when the behavior is added to the target
this.onAdded = function () {
    player.userData.sendWsMessage = sendWsMessage;
};

// Called when the behavior is removed from the target
this.onRemoved = function () {
    disconnect();
    window.removeEventListener("offline", handleOffline);
    window.removeEventListener("online", handleOnline);

	if (multiplayerState)
		multiplayerState.removeOnClientDisconnectedListener(onCliendDisconnectListenerToken);
	
	// Clear any pending MP reconnect retries
	if (mpReconnectRetryTimeout) {
		clearTimeout(mpReconnectRetryTimeout);
		mpReconnectRetryTimeout = null;
	}
	mpReconnectRetryCount = 0;
};

function connectToWebsocket() {
    if (ws && ws.readyState !== WebSocket.CLOSED) {
        ws.close();
    }

    console.log("Connecting to WebSocket...");
    ws = new WebSocket(globalThis.websocketEntryPoint);
    setupEventHandlers();
    startKeepAlive();
}

function showDuplicateSessionModal() {
    EventBus.instance.send("toggle-system-modal", {
        toggle: true,
        toggleBlurred: true,
        header: "Session has already closed",
        mainInfo: "It looks like you're account was recently logged in to a different device. To keep your progress safe, We only allow one active session at a time.",
        subInfo: null,
        confirmData: {
			action: () => { location.reload() },
			text: "Reload Game"
		},
        cancelData: null
    });
}

function sendWsMessage(action, data, onResponse = null, id = null) {
    sendMessage(action, data, onResponse, id);
}

function requestWeatherSnapshot(roomId, reason) {
    if (!roomId) return;

    const now = Date.now();
    const lastAt = weatherSnapshotLastRequestAtByRoom.get(roomId) || 0;

    if (weatherSnapshotInFlightByRoom.get(roomId)) return;
    if (now - lastAt < WEATHER_SNAPSHOT_REQUEST_COOLDOWN_MS) return;

    weatherSnapshotInFlightByRoom.set(roomId, true);
    weatherSnapshotLastRequestAtByRoom.set(roomId, now);
    console.log("[WS] Requesting weather snapshot", { roomId, reason: reason || "unknown" });

    sendMessage("api:weatherSchedule:get", { roomId }, function () {
        weatherSnapshotInFlightByRoom.delete(roomId);
    });
}

function setupEventHandlers() {
    ws.onopen = (event) => {
        const openWs = event.target;
        // Flush messages --->queued while socket was CONNECTING (before OPEN)
        if (openWs._pendingOutbound && openWs._pendingOutbound.length) {
            const queued = openWs._pendingOutbound;
            openWs._pendingOutbound = [];
            for (let i = 0; i < queued.length; i++) {
                openWs.send(queued[i].payload);
            }
        }

        console.log("Connected to WebSocket server");
        
        // Store if rreconnecting before clearing the flag
        const wasReconnecting = reconnecting;
        reconnecting = false;
        
        // Hide loader for mobile ONLY
        if (globalThis.isMobile && wasReconnecting && globalThis.hideAccountSwitchLoader) {
            console.log(">>>[WS] Mobile: Successfully reconnected, hiding loader");
            globalThis.hideAccountSwitchLoader();
        }
        
        // Only close modal if it was a WebSocket disconnect modal
        // If suppressSystemModal ===true >>> MP disconnect modal
        const wasMultiplayerDisconnectModal = globalThis.suppressSystemModal === true;
        
        if (!wasMultiplayerDisconnectModal) {
            globalThis.suppressSystemModal = false;
            EventBus.instance.send("toggle-system-modal", {
                toggle: false,
                toggleBlurred: true,
            });
        }

        if (globalThis.userModel) {
            inputManager.resume();
            globalThis.canInteract = true;
            globalThis.blockHotbarKeys = false;
            globalThis.blockItem = false;
            EventBus.instance.send("touchControls:enable");
        }

        // Request weather snapshot on reconnection for state recovery (throttled)
        if (globalThis.roomId) {
            requestWeatherSnapshot(globalThis.roomId, "reconnect-recovery");
        }

        if (onOpen) {
            onOpen();
            onOpen = null;
        }
    };



    ws.onmessage = async (event) => {
        resetPingTimeout();

        const response = JSON.parse(event.data);

        if (response.success) {
            if (response.code !== "SOUNDS_FOUND")
                console.log("Success Response", response);
        } else {
            if (!warnCode.includes(response.code))
				console.error("Error Response", response);
        }

        const responseHandler = responseHandlers.get(response.id);

			if (response && response.action === 'api:weatherEvent:triggered' && response.success) {
				console.log('[WS] Weather event triggered (server will broadcast weather:updated)', response.data);
				return;
			}

        if (response && response.action === 'room:assigned' && response.success) {
            try {
                const data = response.data || {};
                if (data.roomId) {
                    globalThis.roomId = data.roomId;
                    globalThis.isRoomHost = !!data.isHost;
                    console.log("[WS] Room assigned", data);
                    // Inform UI and other behaviors
                    try { EventBus.instance.send("room:assigned", data); } catch {}
                    
                    // Weather snapshot is now included with room assignment
                    if (data.weatherSnapshot) {
                        console.log("[WS] Applying weather snapshot from room assignment");
                        try { EventBus.instance.send("weather:snapshot", data.weatherSnapshot); } catch {}
                    } else {
                        // Fallback: request snapshot if not included (backward compatibility)
                        requestWeatherSnapshot(data.roomId, "room-assigned-fallback");
                    }
                }
            } catch (e) {
                console.error('Failed to handle room assignment', e);
            }
            // No matching responseHandler for handshake so return
            return;
        }

        if (response && response.success && (response.action === 'weather:snapshot' || response.action === 'weather:updated' || response.action === 'weather:eventState')) {
            try {
                const data = response.data || {};
                if (response.action === 'weather:snapshot') {
                    console.log('[WS] weather:snapshot', data);
                    EventBus.instance.send("weather-server-snapshot", data);
                    return;
                }
                if (response.action === 'weather:updated') {
                    console.log('[WS] weather:updated', data);
                    EventBus.instance.send("weather-server-updated", data);
                    return;
                }
                if (response.action === 'weather:eventState') {
                    console.log('[WS] weather:eventState', data);
                    EventBus.instance.send("weather-server-event-state", data);
                    return;
                }
            } catch (e) {
                console.error('Failed to handle weather schedule broadcast', e);
            }
        }

		if ( response && response.success && response.action === 'duplicateSession:disconnect' ) {
			isUniqueSession = false;
		}

        if (responseHandler) {
            setTimeout(() => {
                responseHandler(response);
                responseHandlers.delete(response.id);
            }, 0);
        } else {
            const benignNoHandler =
                response?.success &&
                response.action === "api:weatherSchedule:get";
            if (!benignNoHandler) {
                console.warn(`No handler for message`, response);
            }
        }
    };

    ws.onclose = (event) => {
        const closedWs = event.target;
        // Drop unsent CONNECTING-phase messages and release response handlers
        if (closedWs._pendingOutbound && closedWs._pendingOutbound.length) {
            for (let i = 0; i < closedWs._pendingOutbound.length; i++) {
                responseHandlers.delete(closedWs._pendingOutbound[i].id);
            }
            closedWs._pendingOutbound = [];
        }

        console.log("Disconnected from WebSocket server");
        
        // Mobile: If already reconnecting, retry connection (loader stays visible)
        if (globalThis.isMobile && reconnecting) {
            console.log("[WS] Mobile: Connection failed, retrying in 5 seconds...");
            setTimeout(() => {
                // Only retry if still reconnecting and not connected
                if (reconnecting && (!ws || ws.readyState !== WebSocket.OPEN)) {
                    console.log("[WS] Mobile: Retrying connection...");
                    connectToWebsocket();
                }
            }, 5000);
            return;
        }
        
        handleDisconnection();
    };

    ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        handleDisconnection();
    };
    // Start ping timeout check
    resetPingTimeout();
}

function removeEventHandlers() {
    if (!ws) return;

    ws.onopen = null;
    ws.onmessage = null;
    ws.onclose = null;
    ws.onerror = null;
}

function handleDisconnection() {
    if (reconnecting) return; // Prevent multiple triggers
    reconnecting = true;

    stopKeepAlive();
    clearPingTimeout();
    removeEventHandlers();

    inputManager.pause();
    globalThis.canInteract = false;
    globalThis.blockHotbarKeys = true;
    globalThis.blockItem = true;
    EventBus.instance.send("touchControls:disable");

	// Suppress modal if it's a controlled disconnect --->MP connection trigger!
	if (globalThis.suppressSystemModal) {
		console.log('[SystemModal] Suppressing general disconnect modal due to controlled disconnect');
		return;
	}

	// Mobile: Show loader and auto-reconnect in background
	if (globalThis.isMobile) {
		if (isUniqueSession) {
			// Show loader for mobile
			if (globalThis.showAccountSwitchLoader) {
				globalThis.showAccountSwitchLoader();
			}
			// Auto-reconnect in background
			console.log("[WS] Mobile: Auto-reconnecting in background...");
			connectToWebsocket();
		} else {
			// Duplicate session - still show modal as it requires user action
			console.warn('[Reconnect] Duplicate session detected');
			multiplayerState?.disconnect();
			showDuplicateSessionModal();
		}
		return;
	}

	// Non-mobile: Show modal--existing flow
	if ( isUniqueSession ) {
		// Show modal immediately (ReconnectUI Modal)
		EventBus.instance.send("toggle-system-modal", {
			toggle: true,
			toggleBlurred: true,
            toggleInput: false,
			header: "Disconnected",
			mainInfo: "Please check your internet connection and try again.",
			subInfo: null,
			confirmData: {
				action: connectToWebsocket,
				text: "Reconnect",
			},
			cancelData: {
				text: "Quit",
			},
		});
	} else {
		console.warn('[Reconnect] Duplicate session detected');
		multiplayerState?.disconnect();
		showDuplicateSessionModal();
	}
}

function sendMessage(action, data, onResponse = null, id = null) {
    const messageIdStr = (++messageId).toString();

    const userId = !id ? globalThis.userModel?._id : id;
    let inviteCode = data?.inviteCode;
    if (!inviteCode && multiplayerState && typeof multiplayerState.getInviteCode === 'function') {
        inviteCode = multiplayerState.getInviteCode();
    }
    
    // Use gameId from attributes (set in this.init)
    // Defaults to "garden-party" for backward compatibility
    
    // Ensure gameId is always set (defaults to "garden-party" if not provided)
    const messageGameId = gameId || "garden-party";
    
    const message = {
        id: messageIdStr,
        userId: userId,
		environment: globalThis.backendBranchName,
        gameId: messageGameId,  // ← ADDED: gameId from attributes for unified platform
        action: action,
        data: {
            ...data,
            inviteCode: inviteCode
        },
    };

    if (onResponse) responseHandlers.set(messageIdStr, onResponse);
    
    // Reconnect if socket is closed (ios/android backgrounded state workaround)
    if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
        console.log(">>>[WS] Socket closed when sending message, reconnecting...");
        const previousOnOpen = onOpen;
        onOpen = () => {
            if (previousOnOpen) previousOnOpen();
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify(message));
            }
        };
        connectToWebsocket();
    } else if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
    } else {
        // CONNECTING: queue on socket instance; flush in onopen (avoids drops during initial connect)
        if (!ws._pendingOutbound) ws._pendingOutbound = [];
        ws._pendingOutbound.push({ id: messageIdStr, payload: JSON.stringify(message) });
    }

    return messageIdStr;
}

function disconnect() {
    if (ws) ws.close();
    removeEventHandlers();
    stopKeepAlive();
    clearPingTimeout();
}

function startKeepAlive() {
    keepAliveInterval = setInterval(() => {
        if (ws && ws.readyState === WebSocket.OPEN) {
            sendMessage("api:keep-alive:ping", { timestamp: Date.now() });
            resetPingTimeout();
        }
    }, keepAliveTimeout);
}


function stopKeepAlive() {
    if (keepAliveInterval) {
        clearInterval(keepAliveInterval);
        keepAliveInterval = null;
    }
}


function resetPingTimeout() {
    clearPingTimeout();
    pingTimeout = setTimeout(() => {
        console.warn("WebSocket unresponsive, showing modal...");
        handleDisconnection();
    }, keepAliveTimeout + 5000);
}

function clearPingTimeout() {
    if (pingTimeout) {
        clearTimeout(pingTimeout);
        pingTimeout = null;
    }
}

function handleOffline() {
    console.warn("Player is offline");
    handleDisconnection();
}

function handleOnline() {
    console.log("Player is back online");
    // If retrying MP reconnect, try immediately
    if (mpReconnectRetryTimeout) {
        console.log(">>>>[WS] Connection restored, attempting MP reconnect...");
        clearTimeout(mpReconnectRetryTimeout);
        mpReconnectRetryTimeout = null;
        mpReconnectRetryCount = 0;
        // Trigger MP reconnect if in retry mode
        if (globalThis.suppressSystemModal === true && globalThis.isMobile) {
            onClientDisconnect();
        }
    }
}

// Test WebSocket connectivity by attempting a connection

async function testWebSocketConnectivity() {
    return new Promise((resolve) => {
        if (!globalThis.websocketEntryPoint) {
            console.warn(">>>[WS] No websocket entry point available for connectivity test");
            resolve(false);
            return;
        }

        let testWs = null;
        let resolved = false;
        const timeout = setTimeout(() => {
            if (!resolved) {
                resolved = true;
                if (testWs) {
                    testWs.close();
                    testWs = null;
                }
                console.log(">>>[WS] Connectivity test timed out");
                resolve(false);
            }
        }, 3000);

        try {
            testWs = new WebSocket(globalThis.websocketEntryPoint);
            
            testWs.onopen = () => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    testWs.close();
                    testWs = null;
                    console.log("[WS] Connectivity test passed");
                    resolve(true);
                }
            };

            testWs.onerror = (error) => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    if (testWs) {
                        testWs.close();
                        testWs = null;
                    }
                    console.log("[WS] Connectivity test failed:", error);
                    resolve(false);
                }
            };

            testWs.onclose = () => {
                // If haven't resolved yet, connection closed before opening
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    testWs = null;
                    console.log("[WS] Connectivity test: connection closed before opening");
                    resolve(false);
                }
            };
        } catch (error) {
            if (!resolved) {
                resolved = true;
                clearTimeout(timeout);
                console.log("[WS] Connectivity test error:", error);
                resolve(false);
            }
        }
    });
}

//Attempt MP reconnection with connectivity check and retry logic
async function attemptMPReconnectWithRetry() {
    // Clear any existing retry timeout
    if (mpReconnectRetryTimeout) {
        clearTimeout(mpReconnectRetryTimeout);
        mpReconnectRetryTimeout = null;
    }

    // Test connectivity first
    const isConnected = await testWebSocketConnectivity();
    
    if (!isConnected) {
        // No connectivity - schedule retry
        if (mpReconnectRetryCount >= MAX_MP_RECONNECT_RETRIES) {
            console.error("[WS] Max MP reconnect retries reached, giving up");
            globalThis.suppressSystemModal = false;
            if (globalThis.hideAccountSwitchLoader) {
                globalThis.hideAccountSwitchLoader();
            }
            return;
        }

        // Calculate delay
        const delay = Math.min(
            INITIAL_RETRY_DELAY * Math.pow(2, mpReconnectRetryCount),
            MAX_RETRY_DELAY
        );
        mpReconnectRetryCount++;

        console.log(`>>>[WS] No connectivity detected, retrying MP reconnect in ${delay}ms (attempt ${mpReconnectRetryCount}/${MAX_MP_RECONNECT_RETRIES})`);
        
        mpReconnectRetryTimeout = setTimeout(() => {
            mpReconnectRetryTimeout = null;
            attemptMPReconnectWithRetry();
        }, delay);
        return;
    }

    // Connectivity confirmed - reset retry count and attempt reconnection
    console.log(">>>[WS] Connectivity confirmed, attempting MP reconnection...");
    mpReconnectRetryCount = 0;

    try {
        // Get stored invite code (null for public, invite code for private)
        const inviteCode = globalThis.getCurrentInstanceInviteCode ? globalThis.getCurrentInstanceInviteCode() : null;
        console.log(">>>[WS] MP Reconnecting to instance:", inviteCode || "public");
        await globalThis.switchToInstance(inviteCode);
        // Loader will be hidden by switchToInstance on completion
        console.log(">>>[WS] MP reconnection successful");
    } catch (error) {
        console.error(">>>[WS] Error reconnecting to instance:", error);
        
        // Retry on error (might be transient server issue)
        if (mpReconnectRetryCount < MAX_MP_RECONNECT_RETRIES) {
            const delay = Math.min(
                INITIAL_RETRY_DELAY * Math.pow(2, mpReconnectRetryCount),
                MAX_RETRY_DELAY
            );
            mpReconnectRetryCount++;
            console.log(`>>>[WS] MP reconnect failed, retrying in ${delay}ms (attempt ${mpReconnectRetryCount}/${MAX_MP_RECONNECT_RETRIES})`);
            
            mpReconnectRetryTimeout = setTimeout(() => {
                mpReconnectRetryTimeout = null;
                attemptMPReconnectWithRetry();
            }, delay);
        } else {
            console.error("[WS] Max MP reconnect retries reached after errors");
            globalThis.suppressSystemModal = false;
            if (globalThis.hideAccountSwitchLoader) {
                globalThis.hideAccountSwitchLoader();
            }
        }
    }
}

function onClientDisconnect() {
	if ( !isUniqueSession ) return;

    if(globalThis.suppressSystemModal) return;

	globalThis.suppressSystemModal = true;

	// Mobile: Auto-reconnect in background with connectivity check and retry
	if (globalThis.isMobile) {
		// Show loader for mobile
		if (globalThis.showAccountSwitchLoader) {
			globalThis.showAccountSwitchLoader();
		}
		// Reset retry count for new disconnect event
		mpReconnectRetryCount = 0;
		// Auto-reconnect in background with connectivity check and retry logic
		console.log(">>>[WS] Mobile: Auto-reconnecting multiplayer in background with connectivity check...");
		attemptMPReconnectWithRetry();
		return;
	}

	// Non-mobile: Show modal (existing behavior)
	const data = {
		toggle: true,
        toggleBlurred: true,
        toggleInput: false,
        header: "Multiplayer Disconnected",
        mainInfo: "Please check your internet connection and try again.",
        subInfo: null,
        confirmData: {
            action: async () => { 
				try {
					// Get stored invite code (null for public, invite code for private)
					const inviteCode = globalThis.getCurrentInstanceInviteCode ? globalThis.getCurrentInstanceInviteCode() : null;
					console.log(">>>[WS] MP Reconnecting to instance:", inviteCode || "public");
					await globalThis.switchToInstance(inviteCode);
					EventBus.instance.send("toggle-system-modal", {
						toggle: false,
						toggleBlurred: true
					});
				} catch (error) {
					console.error(">>>[WS] Error reconnecting to instance:", error);
					globalThis.suppressSystemModal = false;
				}
			},
            text: "Reconnect",
        },
        cancelData: {
            action: () => {
                globalThis.suppressSystemModal = false;
            },
            text: "Quit",
        },
	}

	 EventBus.instance.send("toggle-system-modal", data);
}
// Revised to enhanced WebSocket and added auto-reconnect for
// Stable client-server communication.
// Also added online/offline handling and ensured the
// ReconnectUI modal reliably appears on connection loss.