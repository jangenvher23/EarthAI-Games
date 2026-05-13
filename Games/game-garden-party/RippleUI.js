const rippleStyle = `
    #ui-ripple {
        position: absolute;
        width: fit-content;
        height: fit-content;
        z-index: 1000;
        transform-origin: left top;
    }    
    .ripple-container {
        position: relative;
        width: 136px;
        height: 136px;
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .ring {
        position: absolute;
        border: 6px solid yellow;
        border-radius: 50%;
        animation: ripple 1.5s forwards infinite;
        width: 0;
        height: 0;
    }
    .ring:nth-child(2) {
        animation-delay: 0.3s;
    }
    .ripple-container.inactive {
        display: none;
    }
    .ripple-container.active {
        display: flex;
    }
    @keyframes ripple {
        0% {
            width: 0;
            height: 0;
            opacity: 1;
        }
        100% {
            width: 136px;
            height: 136px;
            opacity: 0;
        }
    }`

const rippleHTML = `    
    <div id="ripple" class="ripple-container inactive">
            <div id="ripple-1" class="ring"></div>
            <div id="ripple-2" class="ring"></div>
    </div>`

const ripple = {
    main: undefined,
    container: undefined,
    ripple1: undefined,
    ripple2: undefined
}

this.onAdded = function() {
  drawUI();
  setEventListeners();
}

this.onRemoved = function() {
  detachUI();
  removeEventListeners();
}

function setEventListeners() {
    EventBus.instance.subscribe("toggle-ripple", toggleRipple);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-ripple", toggleRipple);
}

function drawUI()
{
    const element = document.createElement('div');
    element.id = "ui-ripple";
    //element.classList.add("hud");
    element.innerHTML = rippleHTML;

    ripple.main = element;
    ripple.container = element.querySelector("#ripple");
    ripple.ripple1 = element.querySelector("#ripple-1");
    ripple.ripple2 = element.querySelector("#ripple-2");

    //globalThis.registerHudElement(element.id, element, { left: 0, top: 0, anchor: "center center" });
    globalThis.appendToWrapperOnly(element);

    const style = document.createElement("style");
    style.id = "ripple-style";
    style.textContent = rippleStyle;
    document.head.appendChild(style);
}

function toggleRipple(event, data) {
    if ( data.toggle !== undefined || data.toggle !== null )
        toggle(data.toggle);

    if ( data.parent )
        setParent(data.parent);
    //setPosition(data.top, data.left, data.bottom, data.right);
}

function setParent(parent) {
    parent.appendChild(ripple.main);
}

function setPosition(top, left, down, right) {
    ripple.main.style.top = (down ?? 0)+ 'px';
    ripple.main.style.left = (right ?? 0) + 'px';
    ripple.main.style.bottom = (top ?? 0) + 'px';
    ripple.main.style.right = (left ?? 0) + 'px';
}

function toggle(toggle) {
    if ( toggle ) {
        ripple.container.classList.remove("inactive");
        ripple.container.classList.add("active");
    } else {
        ripple.container.classList.remove("active");
        ripple.container.classList.add("inactive");
    }
}

function detachUI() {
    const styleTag = document.querySelector('#ui-ripple');
    if (styleTag)
      styleTag.remove();
}