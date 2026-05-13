let game;
let multiplayerState;

if (!globalThis.currentAccountContext) {
    globalThis.currentAccountContext = {
        userId: null,
        isSubaccount: false,
        inviteCode: null
    };
}

if (!globalThis.mainAccountUserId) {
    globalThis.mainAccountUserId = null;
}

if (!globalThis.isSwitchingAccount) {
    globalThis.isSwitchingAccount = false;
}

// Called only once when the behavior is instantiated
this.init = function (_game) {
    game = _game;
    multiplayerState = _game.multiplayerState;
};

// Called when the behavior is added to the target
this.onAdded = function () {
};

globalThis.getCurrentAccountContext = getCurrentAccountContext;
globalThis.isSubaccount = isSubaccount;
globalThis.getCurrentInviteCode = getCurrentInviteCode;
globalThis.isPrivateInstance = isPrivateInstance;
globalThis.switchToAccount = switchToAccount;
globalThis.initializeAccountContext = initializeAccountContext;

// Called when the behavior is removed from the target
this.onRemoved = function () {
};


function getCurrentAccountContext() {
    return globalThis.currentAccountContext || {
        userId: null,
        isSubaccount: false,
        inviteCode: null
    };
}

function isSubaccount() {
    const context = getCurrentAccountContext();
    return context.isSubaccount || false;
}


function getCurrentInviteCode() {
    const context = getCurrentAccountContext();
    return context.inviteCode || null;
}

async function isPrivateInstance(inviteCode = null) {
    try {
        const mpState = multiplayerState || (game && game.multiplayerState);
        if (!mpState) {
            return false;
        }

        const codeToCheck = inviteCode || getCurrentInviteCode();
        if (!codeToCheck) {
            // No invite code means public instance!!!
            return false;
        }

        const roomInfo = await mpState.getRoomInfo(codeToCheck);
        return roomInfo?.isPrivate || false;
    } catch (error) {
        console.error('>>>[AccountContext] Error checking if instance is private:', error);
        return false;
    }
}


function switchToAccount(userId, isSubaccount, inviteCode = null) {
    globalThis.currentAccountContext = {
        userId: userId,
        isSubaccount: isSubaccount || false,
        inviteCode: inviteCode || null
    };

    console.log('>>>[AccountContext] Switched to account:', {
        userId,
        isSubaccount,
        inviteCode
    });
}

function initializeAccountContext(userModel, mainAccountUserId) {
    if (!userModel || !userModel._id) {
        console.error('>>>[AccountContext] Invalid userModel provided');
        return;
    }

    globalThis.mainAccountUserId = mainAccountUserId || userModel._id;
    
    const isSub = userModel.isSubaccount || false;
    const inviteCode = userModel.inviteCode || null;

    switchToAccount(userModel._id, isSub, inviteCode);

    console.log('>>>[AccountContext] Initialized account context:', {
        userId: userModel._id,
        isSubaccount: isSub,
        inviteCode: inviteCode,
        mainAccountUserId: globalThis.mainAccountUserId
    });
}
