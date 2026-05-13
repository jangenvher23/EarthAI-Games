const blurredOverlayStyle = `
    .blurred-overlay {
      display: none;
      justify-content: center;
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      pointer-events: all;
    }
`;

let overlay1;
let overlay2;

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("toggle-blurred-overlay", toggleBlurredOverlayEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-blurred-overlay", toggleBlurredOverlayEvent);
}

function toggleBlurredOverlayEvent(event, data) {
    const { toggle, number } = data;

    let overlay;
    switch (number)
    {
        case 1:
            overlay = overlay1;
            break;
        case 2:
            overlay = overlay2;
            break;
    }

    overlay.style.display = toggle ? "flex" : "none";
}
//#endregion

//#region UI
function drawUI() {
    overlay1 = createOverlay(1, "overlay-1");
    overlay2 = createOverlay(2, "overlay-2");

    const style = document.createElement("style");
    style.id = "blurred-overlay-style";
    style.textContent = blurredOverlayStyle;
    document.head.appendChild(style);
}

function createOverlay(number, className) {
    const overlay = document.createElement("div");
    overlay.id = `ui-blurred-overlay-${number}`;
    overlay.classList.add("blurred-overlay");
    overlay.classList.add(className);

    overlay.addEventListener("pointerenter", () => {
      globalThis.hoverUi = overlay.id;
    });

    overlay.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    globalThis.appendToWrapperOnly(overlay);

    return overlay;
}

function detachUI() {
    const styleTag = document.querySelector("#blurred-overlay-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion
