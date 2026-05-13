let game;
let physics;
let scene;
let controller;

let object;
let followTarget;
let minimumFollowDistance = 0;
let movementSpeed = 0;
let action = () => {};

let animationIdle;
let animationJump;
let animationSit;
let animationWalk;
let animationRun;
let animationSleep;

const idleDuration = {
	min: 0,
	max: 0,
}

let farmPosition;
let isNotMoving = false;
let notMovingDuration = 0;
const detectionSphere = new THREE.Sphere();;
this.init = function (_game) {
    game = _game;
    physics = _game.physics;
    scene = _game.scene;
    controller = _game.animationController;
}

this.onAdded = function () {
    object = this.target;
    followTarget = scene.getObjectByProperty('uuid', this.attributes.followTarget);
    minimumFollowDistance = this.attributes.minimumFollowDistance;
    movementSpeed = this.attributes.movementSpeed;

    animationIdle = this.attributes.animationIdle;
    animationSit = this.attributes.animationSit;
    animationJump = this.attributes.animationJump;
    animationWalk = this.attributes.animationWalk;
    animationRun = this.attributes.animationRun;
    animationSleep = this.attributes.animationSleep;
	idleDuration.min = this.attributes.idleDurationMin;
	idleDuration.max = this.attributes.idleDurationMax;

    //physics.setAngularFactor(object.uuid, new THREE.Vector3(0, 1, 0));
    object.addEventListener('pet.on-placed', onPlaced);
    object.addEventListener('pet.playAction', onPlayAction);
}

function onPlaced() {

    object.userData.templateType = 'uuid';
    object.userData.template = object.uuid;
    object.userData.synchronizeChildren = true;

    // Use plot target center position if available (for coop mode), otherwise use pet's position
    // This keeps pets roaming around their assigned plot center, not wandering outside garden
    if (object.userData.plotTargetCenter) {
        farmPosition = object.userData.plotTargetCenter.clone();
    } else if (object.position && object.position.lengthSq() > 0) {
        farmPosition = object.position.clone();
    } else {
        // Fallback to stored farm position if pet position is invalid
        const storedPosition = localStorage.getItem('farmPosition');
        if ( storedPosition ) {
            const obj = JSON.parse(storedPosition);
            farmPosition = new THREE.Vector3(obj.x, obj.y, obj.z);
        }
    }

    //object.position.set(farmPosition.x, -0.1, farmPosition.z);

    detectionRadius = 18;
    detectionSphere.radius = detectionRadius;
    detectionSphere.center.copy( farmPosition );

    //if ( !!followTarget ) switchAction('follow');
    switchAction('roam');
}

this.onRemoved = function () {
    switchAction(null);
    object.removeEventListener('pet.on-placed', onPlaced);
}

this.update = function (deltaTime) {

    action(deltaTime);

    if ( isNotMoving ) {
        notMovingDuration += deltaTime;

        if ( notMovingDuration > 0.5 ) {
            isNotMoving = false;
            notMovingDuration = 0;
            switchAction('idle');
        }
    }
}

this.switchAction = switchAction;

function switchAction(toAction, duration = 0){

    isFacingCorrectly = false;
    switch( toAction ) {
        case 'roam':
            action = roam;
            break;
        case 'follow':
            action = follow;
            break;
        case 'idle':
            action = idle;
            break;
        case 'sleep':
            action = () => {}; 
            sleep(duration) //play immediately
            break;
		case 'lookAtPlayer':
			action = lookAtPlayer;
			break;
        default:
            action = () => {};
            break;
    }

}

let isFacingCorrectly = false;
const direction = new THREE.Vector3();
const localTargetPos = new THREE.Vector3();
const moveQuat = new THREE.Quaternion();
const oldPosition = new THREE.Vector3();
const deltaPosition = new THREE.Vector3();
let elapsed = 0;
function move(deltaTime, targetPosition) {

    deltaPosition.subVectors(object.position,oldPosition);

    oldPosition.copy(object.position);
    localTargetPos.copy( targetPosition );

    playAnimation( animationWalk, 1, false );

    direction.subVectors( localTargetPos, object.position );
    const moveDir = direction.normalize();

    // object.position.addScaledVector( moveDir, movementSpeed * deltaTime );
    // object.position.y = farmPosition.y;

    const velocity = moveDir.clone().multiplyScalar(movementSpeed);
    physics.setLinearVelocity(object.uuid, velocity);

	const cloneMoveDir = moveDir.clone().setY(0);
	const angle = Math.atan2(cloneMoveDir.x, cloneMoveDir.z);
    moveQuat.setFromAxisAngle(Y_AXIS, angle);
    physics.setRotation(object.uuid, moveQuat);

	elapsed += deltaTime;
	if ( elapsed > 2 ) {
		if ( deltaPosition.length() < 0.005 ) {
			if ( !isNotMoving ) notMovingDuration = 0.1;
			isNotMoving = true;
		} else if ( deltaPosition.length() < 0.05 ) {
			isNotMoving = true;
		} else {
			isNotMoving = false;
			notMovingDuration = 0;
		}
		elapsed = 0;
	}
    //if ( isFacingCorrectly ) return;

    //isFacingCorrectly = faceTargetDirection( moveDir, moveQuat );

}

const quaternionZero = new THREE.Quaternion();
const forward = new THREE.Vector3(0, 0, 1);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
function faceTargetDirection(lookDirection, lookQuaternion){

	const angle = Math.atan2(lookDirection.x, lookDirection.z);
	lookQuaternion.setFromAxisAngle(Y_AXIS, angle);
	physics.setRotation(object.uuid, lookQuaternion);

}

const farmTargetPosition = new THREE.Vector3();
function roam(deltaTime) {
    const distance = object.position.distanceToSquared( farmTargetPosition );
    // if ( detectionSphere.containsPoint( followTarget.position ) ) {
    //     farmTargetPosition.set(0,0,0);
    //     switchAction( 'follow' );
    //     return;
    // } else 
    if ( farmTargetPosition.lengthSq() === 0 || distance < minimumFollowDistance ) {
        switchAction( 'idle' );
        isIdleBehaviourCalled = false;
    }

    move( deltaTime, farmTargetPosition );
}

function follow(deltaTime) {

    const distance = object.position.distanceToSquared( followTarget.position );
    isFacingCorrectly = false;
    if ( !detectionSphere.containsPoint( followTarget.position ) ) {
        farmTargetPosition.set(0,0,0);
        moveQuat.set(0,0,0,1);
        switchAction( 'roam' );
        return;
    } else if ( distance < minimumFollowDistance ) {
        switchAction( 'idle' );
        isIdleBehaviourCalled = false;
        return;
    }

    move( deltaTime, followTarget.position );

}

let isIdleBehaviourCalled = false;
function idle(deltaTime) {

    // const distance = object.position.distanceToSquared( followTarget.position );
    // if ( distance > minimumFollowDistance ) {
    //     switchAction( 'follow' );
    //     return;
    // }

    direction.set(0,0,0);
    physics.setLinearVelocity(object.uuid, direction);
    physics.setRotation(object.uuid, moveQuat);

    if ( !isIdleBehaviourCalled ) {
        physics.setLinearVelocity(object.uuid, new THREE.Vector3());
        const randomAnimation = Math.random();
        let animationDuration = 2000;

        if ( randomAnimation < 0.75 ) {
            playAnimation( animationIdle, 0.75, false );
            animationDuration = THREE.MathUtils.clamp( THREE.MathUtils.randFloat(idleDuration.min, idleDuration.max) * 1_000, 1_000, 10_000 ); // Clamp to 1,000 - 100,000 ( 1 sec to 10 secs ) 
        // } else if ( randomAnimation < 0.66 ) {
        //     playAnimation( animationSit, 1, true );
        //     animationDuration = 2000;
        } else {
            playAnimation( animationJump, 1, false );
            animationDuration = 1000;
        }
        
        rafDelayFunc(animationDuration).then(() => {
            if ( action === idle ) {
                physics.setRotation(object.uuid, moveQuat);
                // Reduce roam radius from 15 to 10 to keep pets within plot boundaries
                const x = THREE.MathUtils.randFloat(-10, 10) + farmPosition.x;
                const y = farmPosition.y;
                const z = THREE.MathUtils.randFloat(-10, 10) + farmPosition.z;
                farmTargetPosition.set(x, y, z);
                isFacingCorrectly = false;
                moveQuat.set(0,0,0,1);
                isIdleBehaviourCalled = false;
                switchAction( 'roam' );
            }
        });

        isIdleBehaviourCalled = true;
    }
}

function sleep ( duration ) {

    direction.set(0,0,0);
    physics.setLinearVelocity(object.uuid, direction);
    //physics.setRotation(object.uuid, moveQuat);

    playAnimation( animationSleep, 1, true );
    rafDelayFunc(duration * 1000).then(() => {
        console.log(`[PET] ${object.name}.${object.userData._id} is going back to idle...`);
        switchAction('idle');
        isIdleBehaviourCalled = false;
    })

}

const toPlayer = new THREE.Vector3();
const lookQuat = new THREE.Quaternion();
function lookAtPlayer(deltaTime) {

	direction.set(0,0,0);
    physics.setLinearVelocity(object.uuid, direction);

/*** CHANGE ACTION BASED ON DISTANCE (removed) ***
	const playerDistance = object.position.distanceToSquared(game.player.position);

	if (playerDistance <= 3.5 * 3.5) {
		
	playAnimation(animationIdle, 1, false);

		// Rotate toward player on Y only
		toPlayer.subVectors(game.player.position, object.position);
		faceTargetDirection(toPlayer.normalize(), lookQuat);
		return;

	} else {
		switchAction('roam');
	}
***/

	playAnimation(animationIdle, 1, false);

	// Rotate toward player on Y only
	toPlayer.subVectors(game.player.position, object.position);
	faceTargetDirection(toPlayer.normalize(), lookQuat);
	return;

}

function onPlayAction(data) {
    switchAction(data.action, data.duration);
}

function playAnimation(animation, speed, playOnce) {

    if ( animation === object?.userData?.animation?.action?._clip.name ) return;

    controller.playAnimation( object, animation, speed, playOnce );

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