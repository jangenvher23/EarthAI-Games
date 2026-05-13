// Attributes
let canvasWidth;
let canvasHeight;
let width;
let height;
let fontSize;
let padding;
let xOffset;
let yOffset;
let yRotation;
let balooFontSize;
let bevanFontSize;
let lineHeight;

let canvas;
let ctx;
let texture;
let textPlane;

let object;

let topTextData;
let bottomTextData;

let ms;
let player;
let playersInRoom;
let behaviorId;
let isMySignboard = false;
let hasBeenEnabled = false;

let playerDataKey;

// Called only once when the behavior is instantiated
this.init = function(game) {
    ms = game.multiplayerState;
    player = game.player;
    behaviorId = this.id;
}

// Called when the behavior is added to the target
this.onAdded = function() {
    object = this.target;
    playerDataKey = `${object.name}Text`;
    canvasWidth = this.attributes.canvasWidth;
    canvasHeight = this.attributes.canvasHeight;
    width = this.attributes.width;
    height = this.attributes.height;
    fontSize = this.attributes.fontSize;
    padding = this.attributes.padding;
    xOffset = this.attributes.xOffset;
    yOffset = this.attributes.yOffset;
    yRotation = this.attributes.yRotation;
    bevanFontSize = this.attributes.bevanFontSize;
    balooFontSize = this.attributes.balooFontSize;
    lineHeight = this.attributes.lineHeight;

    (async () => {
        await Promise.all([
            document.fonts.load(`normal ${bevanFontSize}px "Bevan"`),
            document.fonts.load(`bold ${balooFontSize}px "Baloo 2"`)
        ]);
        await document.fonts.ready;

        await Promise.all([
            waitForFontRender('Bevan', `${bevanFontSize}px`),
            waitForFontRender('Baloo 2', `${balooFontSize}px`)
        ]);

        drawCtx();
        if (ms) {
            setEventListeners();
            // Delay to ensure other players' data is synced
            globalThis.rafDelay(500).then(() => {
                playersInRoom = ms.getPlayers();
                tryUpdateAllSignboards();
            });
        } else {
            setEventListeners();
        }
    })();

}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
}


//#region Events
function setEventListeners() {
    object.userData.toggleText = toggleText;
    if (ms) {
        ms.addOnPlayerDataChangedListener(onPlayerDataChanged);
        ms.addOnPlayerAddedListener(onPlayerAdded);
        ms.addOnPlayerRemovedListener(onPlayerRemoved)
    }
}

function removeEventListeners() {
    if (ms) {
        ms.removeOnPlayerDataChangedListener(onPlayerDataChanged);
        ms.removeOnPlayerAddedListener(onPlayerAdded);
        ms.removeOnPlayerRemovedListener(onPlayerRemoved);
    }
}

function onPlayerDataChanged(_player, _key) {
    if ( player.uuid === _player.uuid ) return;
	if ( playerDataKey !== _key ) return;

    // Extract fieldId
    const billboardNameMatch = object.name.match(/^Billboard(\d+)\.\d+$/);
    if (billboardNameMatch) {
        const billboardFieldId = parseInt(billboardNameMatch[1]);
        
        // Get current player's fieldId
        let currentPlayerFieldId;
        if (ms) {
            const slot = ms.getSlot();
            currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : parseInt(localStorage.getItem('fieldId'));
        } else {
            currentPlayerFieldId = parseInt(localStorage.getItem('fieldId'));
        }
        
        // If signboard belongs to the current player, don't update bruh!!
        if (!isNaN(currentPlayerFieldId) && currentPlayerFieldId > 0 && billboardFieldId === currentPlayerFieldId) {
            return;
        }
    }

    const value = _player.data.get(_key);
    textPlane.visible = value ? true : false;
    if (!value)
        return;

    const { topText, bottomText } = JSON.parse(value);
    topTextData = topText;
    bottomTextData = bottomText;
    drawText();
}

function onPlayerAdded(_player) {
    if ( player.uuid === _player.uuid ) return;

    // When new player joins, check if player have existing signboard data...
    const value = _player.data.get(playerDataKey);
    if (value) {
        // Extract fieldId
        const billboardNameMatch = object.name.match(/^Billboard(\d+)\.\d+$/);
        if (billboardNameMatch) {
            const billboardFieldId = parseInt(billboardNameMatch[1]);
            
            // Get current player's fieldId
            let currentPlayerFieldId;
            if (ms) {
                const slot = ms.getSlot();
                currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : parseInt(localStorage.getItem('fieldId'));
            } else {
                currentPlayerFieldId = parseInt(localStorage.getItem('fieldId'));
            }
            
            // If signboard belongs to the current player, don't update!!!
            if (!isNaN(currentPlayerFieldId) && currentPlayerFieldId > 0 && billboardFieldId === currentPlayerFieldId) {
                // If own signboard, sync data to the new player
                if (isMySignboard) {
                    globalThis.rafDelay(500).then(() => {
                        ms.setPlayerData(playerDataKey, createMultiplayerTextValue());
                    });
                }
                return;
            }
        }
        
        const { topText, bottomText } = JSON.parse(value);
        topTextData = topText;
        bottomTextData = bottomText;
        textPlane.visible = true;
        hasBeenEnabled = true;
        drawText();
    }

    // If owny signboard, sync data to the new player
    if (isMySignboard) {
        globalThis.rafDelay(500).then(() => {
            ms.setPlayerData(playerDataKey, createMultiplayerTextValue());
        });
    }
}

function onPlayerRemoved(_player) {
    tryUpdateAllSignboards(true);
}

function tryUpdateAllSignboards(isRemoval = false) {
    if (!ms || !playersInRoom)
        return;

    if (playersInRoom.size === 0) {
        if (ms.isHost() && !isMySignboard) {
                textPlane.visible = false;
            return;
        }
    }
    
    // Extract fieldId
    const billboardNameMatch = object.name.match(/^Billboard(\d+)\.\d+$/);
    let billboardFieldId = null;
    let currentPlayerFieldId = null;
    
    if (billboardNameMatch) {
        billboardFieldId = parseInt(billboardNameMatch[1]);
        
        // Get current player's fieldId
        if (ms) {
            const slot = ms.getSlot();
            currentPlayerFieldId = (slot !== null && slot !== undefined) ? (slot + 1) : parseInt(localStorage.getItem('fieldId'));
        } else {
            currentPlayerFieldId = parseInt(localStorage.getItem('fieldId'));
        }
    }
    
    playersInRoom.forEach(p => {
        if ( p.uuid === player.uuid ) return;
        const value = p.data.get(playerDataKey);
        
        if (value) {
            // If signboard belongs to the current player, don't update!!!
            if (billboardFieldId !== null && !isNaN(currentPlayerFieldId) && currentPlayerFieldId > 0 && billboardFieldId === currentPlayerFieldId) {
                return;
            }
            
            textPlane.visible = true;
            hasBeenEnabled = true;
            const { topText, bottomText } = JSON.parse(value);
            topTextData = topText;
            bottomTextData = bottomText;
            drawText();
        } else {
            if (isRemoval && !isMySignboard)
                textPlane.visible = false;
        }
    });
}
//#endregion

async function waitForFontRender(fontFamily, fontSize = '16px', timeout = 3000) {
    return new Promise((resolve, reject) => {
        const span = document.createElement('span');
        span.textContent = 'mmmmmmmmmm'; // wide characters for better width detection
        span.style.fontSize = fontSize;
        span.style.position = 'absolute';
        span.style.visibility = 'hidden';
        span.style.fontFamily = 'sans-serif';
        document.body.appendChild(span);

        const initialWidth = span.offsetWidth;
        span.style.fontFamily = `"${fontFamily}", sans-serif`;

        const start = performance.now();

        function check() {
            const elapsed = performance.now() - start;
            if (span.offsetWidth !== initialWidth) {
                document.body.removeChild(span);
                resolve();
            } else if (elapsed > timeout) {
                document.body.removeChild(span);
                reject(new Error(`Font "${fontFamily}" failed to render within ${timeout}ms.`));
            } else {
                requestAnimationFrame(check);
            }
        }

        check();
    });
}



function toggleText(toggle, topText = undefined, bottomText = undefined) {
    topTextData = topText;
    bottomTextData = bottomText;
    textPlane.visible = toggle;
    if (toggle) {
        isMySignboard = true;
        drawText();
        if (ms)
            ms.setPlayerData(playerDataKey, createMultiplayerTextValue());
    }
}

function drawCtx() {
    canvas = document.createElement('canvas');
    canvas.width = canvasWidth; 
    canvas.height = canvasHeight;
    ctx = canvas.getContext('2d');
    texture = new THREE.Texture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    drawText();

    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.FrontSide,
        depthWrite: true
    });

    const geometry = new THREE.PlaneGeometry(width, height);
    textPlane = new THREE.Mesh(geometry, material);
    textPlane.renderOrder = 999;
    object.add(textPlane);
    textPlane.position.set(xOffset, yOffset, 0);
    textPlane.rotation.set(object.rotation.x, object.rotation.y + yRotation, object.rotation.z);

    toggleText(false);
}

function drawText() {
    if (!bottomTextData || !topTextData) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const maxWidth = canvas.width - 20;

    // Top Text Block
    const topFontStyle = getFont(topTextData.font);
    ctx.font = `${topFontStyle.style} ${topFontStyle.size}px "${topFontStyle.font}"`;
    applyTextStyle(ctx, "top", getFontColorStyle(topTextData.color), topTextData.font);

    let topY = padding;
    wrapText(ctx, topTextData.text, centerX, topY, maxWidth, lineHeight);

    // Bottom Text Block
    const bottomFontStyle = getFont(bottomTextData.font);
    ctx.font = `${bottomFontStyle.style} ${bottomFontStyle.size}px "${bottomFontStyle.font}"`;
    applyTextStyle(ctx, "bottom", getFontColorStyle(bottomTextData.color), bottomTextData.font);

    const bottomLines = getWrappedLines(ctx, bottomTextData.text, maxWidth);
    const totalHeight = bottomLines.length * lineHeight;
    let bottomY = canvas.height - padding - totalHeight + lineHeight;

    wrapText(ctx, bottomTextData.text, centerX, bottomY, maxWidth, lineHeight);

    texture.needsUpdate = true;
}

function getFont(font) {
    switch (font) { 
        case "baloo-2":
            return {
                font: "Baloo 2",
                size: balooFontSize,
                style: "bold"
            };
        case "bevan":
            return {
                font: "Bevan",
                size: bevanFontSize,
                style: "normal"
            };
    }
}

function getFontColorStyle(color) {
    switch (color) {
        case "white":
            return {
                color: "#F7F0E7",
                stroke: "#332722",
                width: 0.8
            }
        case "black":
            return {
                color: "#332722",
                stroke: "#F7F0E7",
                width: 0.8
            }
    } 
}

function applyTextStyle(ctx, baseline, style, font) {
    ctx.fillStyle = style.color;
    ctx.strokeStyle = font === "baloo-2" ? style.color : style.stroke;
    ctx.lineWidth = style.width;
    ctx.textAlign = 'center';
    ctx.textBaseline = baseline;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const testWidth = ctx.measureText(testLine).width;

    if (testWidth > maxWidth && i > 0) {
      ctx.fillText(line, x, y);
      ctx.strokeText(line, x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }

  ctx.fillText(line, x, y);
  ctx.strokeText(line, x, y);
}

function getWrappedLines(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';

    for (let word of words) {
        const testLine = line + word + ' ';
        if (ctx.measureText(testLine).width > maxWidth && line) {
            lines.push(line.trim());
            line = word + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line.trim());
    return lines;
}

function createMultiplayerTextValue() {
    const textData = {
        topText: topTextData,
        bottomText: bottomTextData,
    }

    return JSON.stringify(textData);
}