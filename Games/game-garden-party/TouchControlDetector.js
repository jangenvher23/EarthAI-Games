let isMobile = false;
// Called only once when the behavior is instantiated
this.init = function(game) {
    isMobile = isMobileDevice() || isTouchDevice();
    globalThis.isMobile = isMobile;
}

function isMobileDevice() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i
    .test(navigator.userAgent);
}

function isSmallScreen() {
  return window.innerWidth <= 768;
}

function isTouchDevice() {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function repositionMobileButtons(){
//added but NOT USED yet for mobile button reposition to fixed overlapping (temp)
if (globalThis.isMobile) {
        const adjustButtons = () => {
            const jumpBtn = document.getElementById('mobile-controls-button-0');
            const pickupBtn = document.getElementById('mobile-controls-button-1');
            const harvestBtn = document.getElementById('mobile-controls-button-2');
            const interactBtn = document.getElementById('mobile-controls-button-3');

            if (!jumpBtn || !pickupBtn || !harvestBtn || !interactBtn) {
                requestAnimationFrame(adjustButtons);
                return;
            }

            const referenceHeight = 667; // SE baseline
            const currentHeight = Math.max(window.innerWidth, window.innerHeight);
            const heightDiff = currentHeight - referenceHeight;

            const offsetAdjustmentFactor = 0.035;
            const jumpOffset = 70 + heightDiff * offsetAdjustmentFactor;
            const otherOffset = 50 + heightDiff * offsetAdjustmentFactor;

            const baseBtnSize = 67;
            [jumpBtn, pickupBtn, harvestBtn, interactBtn].forEach(btn => {
                btn.style.width = baseBtnSize + 'px';
                btn.style.height = baseBtnSize + 'px';
            });

            if (!jumpBtn.dataset.shifted) {
                const currentJumpRight = parseFloat(getComputedStyle(jumpBtn).right) || 0;
                jumpBtn.style.right = (currentJumpRight - jumpOffset) + 'px';
                jumpBtn.dataset.shifted = 'true';

                [pickupBtn, harvestBtn, interactBtn].forEach(btn => {
                    const currentRight = parseFloat(getComputedStyle(btn).right) || 0;
                    btn.style.right = (currentRight - otherOffset) + 'px';
                    const currentBottom = parseFloat(getComputedStyle(btn).bottom) || 0;
                    btn.style.bottom = (currentBottom + 20) + 'px';

                    btn.dataset.shifted = 'true';
                });
            }
        };

        adjustButtons();
    }
}