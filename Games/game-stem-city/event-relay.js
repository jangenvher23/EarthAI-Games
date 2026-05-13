/*
attributes = {
    inEvents: { eventName: string, isGlobal: boolean }[],  // Array of input events (default: [{ eventName: "relay:in", isGlobal: false }])
    outEvents: { eventName: string, isGlobal: boolean }[]  // Array of output events (default: [{ eventName: "relay:out", isGlobal: false }])
}
*/

const script = this;

let gameManager = null;
let eventTokens = [];

script.init = function(game) {
    gameManager = game;
    updateSubscription();
};

script.dispose = function() {
    removeSubscription();
    gameManager = null;
};

script.onAttributesUpdated = function() {
    updateSubscription();
};

script.onEvent = function(msg, data) {
    const inEvents = script.attributes?.inEvents;
	if (!inEvents || inEvents.length === 0) {
		return;
	}

    const match = inEvents.find(e => !e.isGlobal && e.eventName === msg);
    if (match) {
        triggerOutput(data);
    }
};

function updateSubscription() {
    removeSubscription();

    const inEvents = script.attributes?.inEvents;
	if (!inEvents || inEvents.length === 0) {
		return;
	}

    for (const evt of inEvents) {
        if (evt.isGlobal) {
            eventTokens.push(EventBus.instance.subscribe(evt.eventName, (msg, data) => {
                triggerOutput(data);
            }));
        }
    }
}

function removeSubscription() {
    for (const token of eventTokens) {
        EventBus.instance.unsubscribe(token);
    }
    eventTokens = [];
}

function triggerOutput(data) {
	const outEvents = script.attributes?.outEvents;

    if (!outEvents || outEvents.length === 0) {
		return;
	}

    for (const evt of outEvents) {
        if (evt.isGlobal) {
            EventBus.instance.send(evt.eventName);
        } else {
            gameManager.behaviorManager.sendEventToObjectBehaviors(script.target, evt.eventName);
        }
    }
}