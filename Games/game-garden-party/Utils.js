
// Called only once when the behavior is instantiated
this.init = function(game) {
    globalThis.numberSymbolFormatter = numberSymbolFormatterFunc;
    globalThis.capitalizeFirstLetter = capitalizeFirstLetterFunc;
    globalThis.animateCounterElement = animateCounterElementFunc;
    globalThis.getRemainingTimeInMinutes = getRemainingTimeInMinutesFunc;
	globalThis.getRemainingTimeInHours = getRemainingTimeInHoursFunc;
    globalThis.isLandscape = isLandscapeFunc;
    globalThis.rafDelay = rafDelayFunc;
	  globalThis.shuffleArray = shuffleArrayFunc;
    globalThis.getHexFromColor = getHexFromColorFunc;
}

/**
 * Formats numbers to truncate numbers when too high then adds a symbol. e.g. 1,200,000 to 1.20M
 * @param {number} num - The number to format with symbols
 * @param {number} digits - The number of digits the formatted number will have
 * @returns {string} - The formatted number with symbol
 */
function numberSymbolFormatterFunc(num, digits = 2) {
    if (digits === 0)
      return num.toLocaleString();
    
    const lookup = [
      { value: 1, symbol: "" },
      { value: 1e6, symbol: "M" },
      { value: 1e9, symbol: "B" },
    ];
    const regexp = /\.0+$|(?<=\.[0-9]*[1-9])0+$/;
    const item = lookup.findLast(item => num >= item.value);
        
    if (!item)
      return num;

    let formatted = num;

    if (item.value != 1) {
      const factor = Math.pow(10, digits);
      formatted = Math.floor((num / item.value) * factor) / factor;
      formatted = formatted.toString().replace(regexp, "") + item.symbol
    } else if (num >= 1e3) {
        formatted = num.toLocaleString();
    }
    
    return formatted;
}

function capitalizeFirstLetterFunc(val) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

function getRemainingTimeInMinutesFunc(elapsed, expireInSeconds) {
    const timeBeforeExpire = Math.max(expireInSeconds - elapsed, 0);

    const min = Math.floor(timeBeforeExpire / 60);
    const secs = Math.round(timeBeforeExpire % 60);

    return `${String(min).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function getRemainingTimeInHoursFunc(elapsed, expireInSeconds) {
    const timeBeforeExpire = Math.max(expireInSeconds - elapsed, 0);
    
    const hours = Math.floor(timeBeforeExpire / 3600);
    const min = Math.floor((timeBeforeExpire % 3600) / 60);
    const secs = Math.round(timeBeforeExpire % 60);
    
    return `${String(hours).padStart(2, '0')}h ${String(min).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function isLandscapeFunc() {
  return window.innerWidth > window.innerHeight;
}

/**
 * Animates an html counter element to change from one value to another
 * @param {HTMLElement} counterElement - The html counter element to display the value
 * @param {number} start - The starting value
 * @param {number} end - The ending value
 * @param {number} duration - Duration in ms of how long the animation should last
 */
function animateCounterElementFunc(counterElement, start, end, duration, format = true) {
    let range = end - start;
    if (range === 0) {
      counterElement.textContent = format ? numberSymbolFormatterFunc(start, 2) : start.toLocaleString();
      return;
    }

    let startTime = performance.now();

    function updateNumber(currentTime) {
        let elapsed = currentTime - startTime;
        let progress = Math.min(elapsed / duration, 1);
        let currentNumber = Math.floor(start + range * progress);

        counterElement.textContent = format ? numberSymbolFormatterFunc(currentNumber, 2) : currentNumber.toLocaleString();

        if (progress < 1) requestAnimationFrame(updateNumber);
    }

    requestAnimationFrame(updateNumber);
}

function rafDelayFunc(ms) {
	return new Promise(resolve => {
	  let start;
	  function step(timestamp) {
		 if (!start) start = timestamp;
		 (timestamp - start >= ms) ? resolve() : requestAnimationFrame(step);
	  }
	  requestAnimationFrame(step);
	});
}

function shuffleArrayFunc(array) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1)); // random index
		[array[i], array[j]] = [array[j], array[i]];   // swap
	}
	return array;
}

function getHexFromColorFunc(color) {
    let hexColor;
    switch (color) {
        case "no-color":
            hexColor = "#000000";
            break;
        case "dark-gray":
            hexColor = "#505050";
            break;
        case "white":
            hexColor = "#FFFFFF";
            break;
        case "red":
            hexColor = "#F7311D";
            break;
        case "orange":
            hexColor = "#F38621";
            break;
        case "yellow":
            hexColor = "#FFC222";
            break;
        case "lime-green":
            hexColor = "#82C50A";
            break;
        case "dark-green":
            hexColor = "#26741D";
            break;
        case "cyan":
            hexColor = "#0EA3E0";
            break;
        case "blue":
            hexColor = "#1848A5";
            break;
        case "purple":
            hexColor = "#8947D4";
            break;
        case "brown":
            hexColor = "#392013";
            break;
        case "tan":
            hexColor = "#C88B6F";
            break;
    }

    return hexColor;
}