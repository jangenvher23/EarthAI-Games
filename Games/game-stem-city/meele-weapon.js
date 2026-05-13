/* 
attributes = {
	// Stats
	attackRate: number, // time between attacks (default: 0.5)
	damage: number, // damage dealt (default: 50)
	range: number, // attack range in meters (default: 2.0)
	attackArc: number, // attack cone angle in degrees (default: 90)
	
	// Impact
	knockbackForce: number, // force applied to hit objects (default: 5)
	attackAnimation: string // optional attack animation name
}
*/

const script = this;

// Event constants
const EVENTS = {
	// Received events from holder
	EQUIP: 'weapon:equip',
	UNEQUIP: 'weapon:unequip',
	FIRE_BEGIN: 'weapon:fireBegin',
	FIRE_END: 'weapon:fireEnd',
	
	// Sent events to holder
	ATTACK: 'weapon:attack',
	HIT: 'weapon:hit',
	CONFIGURED: 'weapon:configured'
};

const defaults = {
	attackRate: 0.5,
	damage: 50,
	range: 2.0,
	attackArc: 90,
	knockbackForce: 5
};

let gameManager;
let currentHolder;

// State
let isAttacking = false;
let attackTimer = 0;
let hasAttackedThisPress = false;

// Reusable objects
const raycaster = new THREE.Raycaster();
const attackDirection = new THREE.Vector3();
const forwardDirection = new THREE.Vector3();

script.init = function(game) {
	gameManager = game;
}

script.dispose = function() {
	// Cleanup handled by weapon-holder
}

script.update = function(deltaTime) {
	if (attackTimer > 0) {
		attackTimer -= deltaTime;
	}

	if (isAttacking && attackTimer <= 0 && !hasAttackedThisPress) {
		attack();
		hasAttackedThisPress = true;
	}
}

script.onEvent = function(msg, data) {
	if (msg === EVENTS.EQUIP) {
		if (data && data.holder) {
			currentHolder = data.holder;
		}
		resetWeaponState();
		
		// Notify holder that this weapon doesn't support ADS
		sendEventToHolder(EVENTS.CONFIGURED, {
			supportsADS: false
		});
	} else if (msg === EVENTS.UNEQUIP) {
		currentHolder = null;
		isAttacking = false;
	} else if (msg === EVENTS.FIRE_BEGIN) {
		isAttacking = true;
		hasAttackedThisPress = false;
	} else if (msg === EVENTS.FIRE_END) {
		isAttacking = false;
		hasAttackedThisPress = false;
	}
}

function resetWeaponState() {
	isAttacking = false;
	attackTimer = 0;
	hasAttackedThisPress = false;
}

function attack() {
	attackTimer = script.attributes.attackRate || defaults.attackRate;

	// Send attack event (for animations, sounds, etc)
	sendEventToHolder(EVENTS.ATTACK, {
		animation: script.attributes.attackAnimation
	});

	performMeleeAttack();
}

function performMeleeAttack() {
    const scene = gameManager.scene;
    const range = script.attributes.range ?? defaults.range;
    const attackArc = script.attributes.attackArc ?? defaults.attackArc;
    
    // 1. Получаем позицию оружия
    const origin = script.target.getWorldPosition(new THREE.Vector3());
    
    // 2. Направление атаки на основе поворота владельца (персонажа)
    if (currentHolder) {
        currentHolder.getWorldDirection(forwardDirection);
    } else {
        script.target.getWorldDirection(forwardDirection);
    }
    
    // Сохраняем горизонтальное направление
    forwardDirection.y = 0;
    if (forwardDirection.lengthSq() < 0.001) {
        forwardDirection.set(0, 0, 1);
    }
    forwardDirection.normalize();

    // 3. Немного смещаем origin вперед, чтобы не попадать в "себя" изнутри
    origin.addScaledVector(forwardDirection, 0.2);

    const hits = [];
    const arcRad = THREE.MathUtils.degToRad(attackArc);
    const rayCount = 7; // Чуть больше лучей для точности
    
    for (let i = 0; i < rayCount; i++) {
        const angle = -arcRad / 2 + (arcRad / (rayCount - 1)) * i;
        
        attackDirection.copy(forwardDirection);
        attackDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
        
        raycaster.set(origin, attackDirection);
        raycaster.far = range;
        
        // Используем рекурсивную проверку, но фильтруем результат
        const intersects = raycaster.intersectObjects(scene.children, true);
        
        for (const intersect of intersects) {
            // Проверка: не является ли объект частью оружия или владельца
            if (isDescendantOf(intersect.object, script.target) || 
                (currentHolder && isDescendantOf(intersect.object, currentHolder))) {
                continue;
            }
            
            // Пропускаем невидимые объекты (триггеры и т.д.)
            if (!intersect.object.visible) continue;
            
            if (!hits.find(h => h.object === intersect.object)) {
                hits.push({
                    object: intersect.object,
                    point: intersect.point.clone(),
                    distance: intersect.distance,
                    normal: intersect.face ? intersect.face.normal.clone() : null
                });
            }
        }
    }

    if (hits.length > 0) {
        hits.sort((a, b) => a.distance - b.distance);
        const closestHit = hits[0];
        
        const hitData = {
            point: closestHit.point,
            distance: closestHit.distance,
            object: closestHit.object,
            normal: closestHit.normal,
            origin: origin.clone(),
            damage: script.attributes.damage ?? defaults.damage,
            knockbackForce: script.attributes.knockbackForce ?? defaults.knockbackForce
        };

        sendEventToHolder(EVENTS.HIT, hitData);
    }
}

function isDescendantOf(object, potentialParent) {
    let current = object;
    while (current) {
        if (current === potentialParent) return true;
        current = current.parent;
    }
    return false;
}

function sendEventToHolder(eventName, data) {
	if (!currentHolder) {
		return;
	}

	gameManager.behaviorManager.sendEventToObjectBehaviors(
		currentHolder,
		eventName,
		data || null
	);
}
