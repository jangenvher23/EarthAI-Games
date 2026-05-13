const joystickStyle = `
    #ui-joystick {
      display: flex;
      justify-content: center;
      position: absolute;
      width: 375px;
      height: 375px;
      bottom: 220px;
    }

    .joystick {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      align-items: center;
      justify-content: center;
      pointer-events: all;
      box-sizing: border-box;
      flex-shrink: 0;
      border-radius: 100%;
      border: var(--thick-black-border);
      opacity: 50%;
      touch-action: none;
    }
    
    .circle {
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: all;
      box-sizing: border-box;
      border-radius: 100%;
    }
    
    .inner-circle {
      height: 92%;
      width: 92%;
      background: black;
    }
    
    .controller {
      display: flex;
      position: absolute;
      height: 160px;
      width: 160px;
      background: var(--brown-100);
    }
`;

const joystickHtml = `
    <div id="joystick" class="joystick">
        <div class="circle inner-circle"></div>
        <div class="circle controller"></div>
    </div>
`;

const joystickUi = {
    main: undefined,
    controller: undefined
}

let physics;
let camera;
let player;

let speed = 3;
let moveVector = new THREE.Vector3();

const direction = new THREE.Vector3();
const right = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0); // world up

const WALK_SPEED = 5;
const RUN_SPEED = 10;


this.init = function(_game) {
    physics = _game.physics;
    camera = _game.camera;
    player = _game.player;
}

this.onAdded = function() {
    playerUuid = player.uuid;
    drawUI();
}

this.onRemoved = function() {
    detachUI();
}

this.update = function(deltaTime) {


    if (!globalThis.isMobile)
        return;


    if (!active) {
        moveVector.lerp(new THREE.Vector3(0, 0, 0), 0.2);
    }

    const scaledMoveVector = moveVector.clone().multiplyScalar(deltaTime);
    physics.movePlayerObject(playerUuid, scaledMoveVector, false);
}

let active = false;

function drawUI() {
    if (!globalThis.isMobile) return;

    const element = document.createElement('div');
    element.id = 'ui-joystick';
    element.classList.add("hud");
    element.innerHTML = joystickHtml;

    joystickUi.main = element.querySelector("#joystick");
    joystickUi.controller = joystickUi.main.querySelector(".controller");

    joystickUi.main.addEventListener("pointerenter", () => {
        globalThis.hoverUi = joystickUi.main.id;
    });
    joystickUi.main.addEventListener("pointerleave", () => {
        globalThis.hoverUi = undefined;
    });

    globalThis.registerHudElement('ui-joystick', element, {
        width: 375,
        height: 375,
        bottom: 220,
        isHorizontalCentered: true,
        portraitBottomOffset: -112,
        shrinkOverride: 0.5
    });

    const style = document.createElement('style');
    style.id = 'joystick-style';
    style.textContent = joystickStyle;
    document.head.appendChild(style);

    let baseCenter = { x: 0, y: 0 };
    let maxDistance = 0;

    joystickUi.controller.addEventListener("pointerdown", (event) => {
        active = true;
        joystickUi.controller.setPointerCapture(event.pointerId);

        const baseRect = joystickUi.main.getBoundingClientRect();
        baseCenter = {
            x: baseRect.left + baseRect.width / 2,
            y: baseRect.top + baseRect.height / 2
        };

        // Let joystick center reach edge of outer circle
        maxDistance = baseRect.width / 2;
    });

    joystickUi.controller.addEventListener("pointermove", (e) => {
        if (!active) return;

        const dx = e.clientX - baseCenter.x;
        const dy = e.clientY - baseCenter.y;
        const distance = Math.hypot(dx, dy);

        if (distance === 0) return;

        // Normalize direction
        const directionX = dx / distance;
        const directionY = -dy / distance; // screen Y is inverted

        // Visual: clamp controller inside outer circle
        const clampedDistance = Math.min(distance, maxDistance);
        const clampedX = directionX * clampedDistance;
        const clampedY = -directionY * clampedDistance;
        joystickUi.controller.style.transform = `translate(${clampedX}px, ${clampedY}px)`;

        // Use logical input strength (0 to 1)
        const inputStrength = Math.min(distance / maxDistance, 1.0);
        const currentSpeed = inputStrength > 0.8 ? RUN_SPEED : WALK_SPEED;

        // Use camera-based world direction
        camera.getWorldDirection(direction);
        direction.y = 0;
        direction.normalize();
        right.crossVectors(direction, up).normalize();

        const targetMove = new THREE.Vector3();
        targetMove.addScaledVector(direction, directionY * currentSpeed);
        targetMove.addScaledVector(right, directionX * currentSpeed);

        moveVector.lerp(targetMove, 0.2);
    });




    joystickUi.controller.addEventListener("pointerup", (e) => {
        active = false;
        joystickUi.controller.releasePointerCapture(e.pointerId);
        joystickUi.controller.style.transform = 'translate(0, 0)';
    });
}

function detachUI() {
    const styleTag = document.querySelector('#joystick-style');
    if (styleTag) styleTag.remove();
}
