/*
Damage Receiver Behavior
Listens for 'object:hit' events and forwards damage to the health behavior on the same object.

attributes = {
    damageMultiplier: number // multiplier for incoming damage (default: 1)
}
*/

const script = this;

const EVENTS = {
    HIT: 'object:hit',
    DAMAGE: 'health:damage'
};

const defaults = {
    damageMultiplier: 1.0
};

let gameManager;

script.init = function(game) {
    gameManager = game;
}

script.onEvent = function(msg, data) {
    if (msg === EVENTS.HIT) {
        handleHit(data);
    }
}

function handleHit(hitData) {
    console.warn(`[DamageReceiver] Received hit event on ${script.target?.name || 'unknown object'}:`, hitData);
    if (!hitData || typeof hitData.damage !== 'number') {
        return;
    }

    const multiplier = script.attributes.damageMultiplier ?? defaults.damageMultiplier;
    const finalDamage = hitData.damage * multiplier;

    if (finalDamage <= 0) {
        return;
    }

    // Forward damage to health behavior on the same object
    gameManager.behaviorManager.sendEventToObjectBehaviors(
        script.target,
        EVENTS.DAMAGE,
        {
            damage: finalDamage,
            attacker: hitData.attacker,
            point: hitData.point,
            normal: hitData.normal,
            knockbackForce: hitData.knockbackForce
        }
    );
}
