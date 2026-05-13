let object;

// Attributes
let headBoneName;
let bodyMeshName;
let headMeshName;
let earsMeshName;
let bootsMeshName;
let overallsMeshName;

// Stored Bone Locations
let headBone;
let hairMesh;

// Game Manager
let scene;
let player;


let appearanceData;
let hairStorage = [];
let hairIdx = 0;
let faceStorage = [];
let faceIdx = 0;
let skinColorStorage = [];
let skinColorIdx = 0;
let hairColorStorage = [];
let hairColorIdx = 0;
let beardStorage = [];
let beardIdx = 0;
let glassesStorage = [];
let glassesIdx = 0;
let fashionStorage = [];
let fashionIdx = 0;
let bootsStorage = [];
let bootsIdx = 0;
let clothingColorStorage = [];
let glassesColorIdx = 0;
let shirtColorIdx = 0;
let overallsColorIdx = 0;
let bootsColorIdx = 0;


// Parts Array
const hairParts = [];
const faceParts = [];
const beardParts = [];
const glassesParts = [];
const bootsParts = [];
const fashionParts = [];
let hairMaterial;
let hairFadeMaterial;
let glassesFrameMaterial;
let glassesLenseClearMaterial;
let glassesLenseTintedMaterial;
let bootsMaterial;
let glassesPart;
let bodyPart;
let headPart;
let earsPart;
let shirtPart;
let overallsPart;
let bootsPart;

let partsFetched = false;

// Called only once when the behavior is instantiated
this.init = function (game) {
  scene = game.scene;
  player = game.player;

}

// Called when the behavior is added to the target
this.onAdded = function () {

  const isPlayer = this.attributes.isPlayer;

  object = isPlayer ? player : this.target;

  object.userData.aiCreateCharacter = aiCreateCharacter;
  object.userData.setCustomizableAvatarData = setCustomizableAvatarData;
  object.userData.updateAppearance = updateAppearance;
  object.userData.getPartDataFromId = getPartDataFromId;
  object.userData.getColorDataFromType = getColorDataFromType;

  headBoneName = this.attributes.headBoneName;
  bodyMeshName = this.attributes.bodyMeshName;
  headMeshName = this.attributes.headMeshName;
  earsMeshName = this.attributes.earsMeshName;
  shirtMeshName = this.attributes.shirtMeshName;
  overallsMeshName = this.attributes.overallsMeshName;
  bootsMeshName = this.attributes.bootsMeshName;

  // initializeBones();

  // Change
  object.userData.changeHair = changeHair;
  object.userData.changeFace = changeFace;
  object.userData.changeBeard = changeBeard;
  object.userData.changeGlasses = changeGlasses;
  object.userData.changeFashion = changeFashion;
  object.userData.changeSkin = changeSkin;
  object.userData.changeBoots = changeBoots;
  object.userData.changeHairColor = changeHairColor;
  object.userData.changeClothingColor = changeClothingColor;

  // Randomize
  object.userData.randomizeHair = randomizeHair;
  object.userData.randomizeFace = randomizeFace;
  object.userData.randomizeBeard = randomizeBeard;
  object.userData.randomizeGlasses = randomizeGlasses;
  object.userData.randomizeFashion = randomizeFashion;
  object.userData.randomizeSkin = randomizeSkin;
  //object.userData.randomizeBoots = randomizeBoots;
  object.userData.randomizeHairColor = randomizeHairColor;
  object.userData.randomizeClothingColor = randomizeClothingColor;

}

function getAvatarParts() {

  hairParts.length = 0;
  faceParts.length = 0;
  beardParts.length = 0;
  glassesParts.length = 0;
  bootsParts.length = 0;
  fashionParts.length = 0;

  getHairParts();
  getBodyPart();
  getFacePart();
  getBeardParts();
  getGlassesParts();
  getFashionParts();
  getShirtPart();
  getOverallsPart();
  getBootsPart();

  object.visible = true;
}

function getHairParts() {
  const updatedStorage = [];
  for (let i = 0; i < hairStorage.length; i++) {
    const hair = hairStorage[i];
    const hairPart = object.getObjectByName(hair.meshName);

    if (hairPart) {
      if (hair.meshName !== 'Hair_v1') {
        updatedStorage.push(hair);
        hairParts.push(hairPart);
      } else {
        hairPart.visible = false;
      }

      if (!hairMaterial && hairPart.isMesh) {
        hairMaterial = hairPart.material;
      }

      if ( !hairFadeMaterial && ((hairPart.children.length > 0 && hairPart.children[0].isMesh) || (hairPart.isMesh && hairPart.material?.map)) ) {
        hairFadeMaterial = hairPart.material;
        hairFadeMaterial.transparent = true;
        hairFadeMaterial.needsUpdate = true;
      }

      if (hairMaterial) {
        if (hairPart.name.includes("Hat")) {
          const hatHair = hairPart.children.find(part => part.name.includes("Hair"));
          if (hatHair) {
            const oldMaterial = hatHair.material;
            hatHair.material = hairMaterial;
            oldMaterial.dispose();
          }
        } else {
          let oldMaterial;
          let oldFadeMaterial;
          if ( hairPart.children.length > 0 && hairPart.children[0].isMesh && hairPart.children[1].isMesh ) {
            oldMaterial = hairPart.children[1].material;
            hairPart.children[1].material = hairMaterial;

            oldFadeMaterial = hairPart.children[0].material;
            hairPart.children[0].material = hairFadeMaterial;
          } else if (hairPart.isMesh && hairPart.material?.map) {
            oldFadeMaterial = hairPart.material;
            hairPart.material = hairFadeMaterial;
          }else {
            oldMaterial = hairPart.material;
            hairPart.material = hairMaterial;
          }
          
          if (oldMaterial)
            oldMaterial.dispose();

          if (oldFadeMaterial)
            oldFadeMaterial.dispose();
        }
      }
    }
  }

  hairStorage = [...updatedStorage];
  setHairFromData(appearanceData.hair);

}

function getFacePart() {
  //const updatedStorage = [];
  for (let i = 0; i < faceStorage.length; i++) {
    const face = faceStorage[i];
    const facePart = object.getObjectByName(face.meshName);

    if (facePart) {
      //updatedStorage.push(face);
      faceParts.push(facePart);
      if (hairMaterial) {
        if (facePart.name === "Beard_v0") {
          const oldMaterial = facePart.material;
          facePart.material = hairMaterial;
          oldMaterial.dispose();
        }
      }
    }
  }
    
  //faceStorage = [...updatedStorage];
  
  setFaceFromData(appearanceData.face);
  setHairColorFromData(appearanceData.hairColor);
}

function getBeardParts() {
  const updatedStorage = [];
  for (let i = 0; i < beardStorage.length; i++) {
    const beard = beardStorage[i];
    const beardPart = object.getObjectByName(beard.meshName);

    if (beardPart) {
      updatedStorage.push(beard);
      beardParts.push(beardPart);

      if (hairMaterial) {
        const oldMaterial = beardPart.material;
        beardPart.material = hairMaterial;
        if (oldMaterial)
          oldMaterial.dispose();
      }
    } else {
      if (!beardParts.includes(undefined)) {
        updatedStorage.push(beard);
        beardParts.push(undefined);
      }
    }
  }

  beardStorage = [...updatedStorage];
  setBeardFromData(appearanceData.beard);
}

function getGlassesParts() {
  const updatedStorage = [];
  for (let i = 0; i < glassesStorage.length; i++) {
    const _glasses = glassesStorage[i];
    const _glassesPart = object.getObjectByName(_glasses.meshName);

    if (_glassesPart) {
      updatedStorage.push(_glasses);
      glassesParts.push(_glassesPart);

      const mesh = _glassesPart.isMesh ? _glassesPart : _glassesPart.children[1];

      if (mesh.isMesh && mesh.material) {
        mesh.material.transparent = true;
        mesh.material.needsUpdate = true;
      }

    } else {
      if (!glassesParts.includes(undefined)) {
        updatedStorage.push(_glasses);
        glassesParts.push(undefined);
      }
      
    }
  }

  glassesStorage = [...updatedStorage];
  setGlassesFromData(appearanceData.glasses);
  setClothingFromData("glasses", appearanceData.glassesColor);
}

function getBodyPart() {
  bodyPart = object.getObjectByName(bodyMeshName);
  headPart = object.getObjectByName(headMeshName);
  earsPart = object.getObjectByName(earsMeshName);

  const oldHeadMaterial = headPart.material;
  headPart.material = bodyPart.material.clone();
  oldHeadMaterial.dispose();
  faceStorage[0].texture = headPart.material.map;

  earsPart.material = bodyPart.material;

  setSkinFromData(appearanceData.skinColor);
}

function getFashionParts() {
  const updatedStorage = [];
  const _bodyPart = object.getObjectByName(bodyMeshName);
  
  for (let i = 0; i < fashionStorage.length; i++) {
    const fashion = fashionStorage[i];

    const fashionPart = object.getObjectByName(fashion.meshName);
    if ( !fashionPart ) continue;

    const body = fashionPart.children.find(c => c.name?.startsWith("Body_v0"));
    
    if ( body ) {
      body.material.dispose();
      body.material = _bodyPart.material;
    }

    updatedStorage.push(fashion);
    fashionParts.push(fashionPart);
  }

  fashionStorage = [...updatedStorage];
  setFashionFromData(appearanceData.fashion);
}

function getShirtPart() {
  shirtPart = object.getObjectByName(shirtMeshName);

  setClothingFromData("shirt", appearanceData.shirtColor);
}

function getOverallsPart() {
  overallsPart = object.getObjectByName(overallsMeshName);

  // Clone Material for now since it shares the same material as the shirt
  const clonedMaterial = overallsPart.material.clone();
  overallsPart.material = clonedMaterial;
  setClothingFromData("overalls", appearanceData.overallsColor);
}

function getBootsPart() {
  // for (let i = 0; i < bootsStorage.length; i++) {
  //   const _boots = bootsStorage[i];
  //   const _bootsPart = object.getObjectByName(_boots.meshName);

  //   if (_bootsPart) {
  //     bootsParts.push(_bootsPart);

  //     if (!bootsMaterial && _bootsPart.isMesh) {
  //       bootsMaterial = _bootsPart.material;
  //     }

  //     if (bootsMaterial) {
  //       const oldMaterial = _bootsPart.material;
  //       _bootsPart.material = bootsMaterial;
  //       if (oldMaterial)
  //         oldMaterial.dispose();
  //     }
  //   }
  // }

  bootsPart = object.getObjectByName(bootsStorage[0].meshName);
  //setBootsFromData(appearanceData.boots);
  setClothingFromData("boots", appearanceData.bootsColor);
}

function randomizeHair() {
  hairIdx = THREE.MathUtils.randInt(0, hairStorage.length - 1);

  const selectedHair = updateHair();

  return {
    name: selectedHair.name,
    icon: selectedHair.icon
  }
}

function changeHair(advance) {
  if (advance)
    hairIdx++;
  else
    hairIdx--;

  if (hairIdx < 0)
    hairIdx = hairStorage.length - 1;
  else if (hairIdx >= hairStorage.length)
    hairIdx = 0;

  const selectedHair = updateHair();

  return {
    name: selectedHair.name,
    icon: selectedHair.icon
  }
}

function updateHair() {
  hairIdx = THREE.MathUtils.clamp(hairIdx, 0, hairStorage.length - 1);
  const selectedHair = hairStorage[hairIdx];
  appearanceData.hair = selectedHair.id;

  for (let i = 0; i < hairParts.length; i++) {
    let isVisible = i === hairIdx;
    hairParts[i].visible = isVisible;
  }

  return selectedHair;
}

function randomizeFace() {
  faceIdx = THREE.MathUtils.randInt(0, faceStorage.length - 1);

  const selectedFace = updateFace();

  return {
    name: selectedFace.name,
    icon: selectedFace.icon
  }
}

function changeFace(advance) {
  if (advance)
    faceIdx++;
  else
    faceIdx--;

  if (faceIdx < 0)
    faceIdx = faceStorage.length - 1;
  else if (faceIdx >= faceStorage.length)
    faceIdx = 0;

  const selectedFace = updateFace();

  return {
    name: selectedFace.name,
    icon: selectedFace.icon
  }
}

function updateFace() {
  faceIdx = THREE.MathUtils.clamp(faceIdx, 0, faceStorage.length - 1);
  const selectedFace = faceStorage[faceIdx];
  appearanceData.face = selectedFace.id;

  for (let i = 0; i < faceStorage.length; i++) {
    if (!faceParts[i])
      continue;
    let isVisible = selectedFace.meshName !== "none";
    faceParts[i].visible = isVisible;
  }

  if (selectedFace.textureLink) {
    if (!selectedFace.texture) {
      const link = `${globalThis.endpointUrl}${selectedFace.textureLink}`;

      new THREE.TextureLoader().load(
        link,
        (loadedTexture) => {
          loadedTexture.colorSpace = THREE.SRGBColorSpace;
          selectedFace.texture = loadedTexture;

          headPart.material.map = loadedTexture;
          headPart.material.needsUpdate = true;
        },
        undefined,
        (err) => {
          console.error("Failed loading face texture:", link, err);
        }
      );
    } else {
      headPart.material.map = selectedFace.texture;
      headPart.material.needsUpdate = true;
    }
  } else {
    if (headPart) {
      headPart.material.map = undefined;
      headPart.material.needsUpdate = true;
    }
  }

  return selectedFace;
}

function randomizeBeard() {
  randomHasBeard = Math.random() > 0.8; // 80% chance of no beard, 20% with beard
  beardIdx = randomHasBeard ? THREE.MathUtils.randInt(1, beardStorage.length - 1) : 0;

  const selectedBeard = updateBeard();

  return {
    name: selectedBeard?.name,
    icon: selectedBeard?.icon
  }
}

function changeBeard(advance) {
  if (advance)
    beardIdx++;
  else
    beardIdx--;

  if (beardIdx < 0)
    beardIdx = beardStorage.length - 1;
  else if (beardIdx >= beardStorage.length)
    beardIdx = 0;

  const selectedBeard = updateBeard();

  return {
    name: selectedBeard?.name,
    icon: selectedBeard?.icon
  }
}

function updateBeard() {
  if (beardStorage.length < 1) return undefined;

  beardIdx = THREE.MathUtils.clamp(beardIdx, 0, beardStorage.length - 1);
  const selectedBeard = beardStorage[beardIdx];
  appearanceData.beard = selectedBeard.id;

  for (let i = 0; i < beardParts.length; i++) {
    if ( !beardParts[i] ) continue;

    let isVisible = i === beardIdx;
    beardParts[i].visible = isVisible;
  }

  return selectedBeard;
}

function randomizeGlasses() {
  glassesIdx = THREE.MathUtils.randInt(0, glassesStorage.length - 1);

  const selectedGlasses = updateGlasses();

  return {
    name: selectedGlasses?.name,
    icon: selectedGlasses?.icon
  }
}

function changeGlasses(advance) {
  if (advance)
    glassesIdx++;
  else
    glassesIdx--;

  if (glassesIdx < 0)
    glassesIdx = glassesStorage.length - 1;
  else if (glassesIdx >= glassesStorage.length)
    glassesIdx = 0;

  const selectedGlasses = updateGlasses();

  return {
    name: selectedGlasses?.name,
    icon: selectedGlasses?.icon
  }
}

function updateGlasses() {
  if (glassesStorage.length < 1) return undefined;

  glassesIdx = THREE.MathUtils.clamp(glassesIdx, 0, glassesStorage.length - 1);
  const selectedGlasses = glassesStorage[glassesIdx];
  appearanceData.glasses = selectedGlasses.id;

  for (let i = 0; i < glassesParts.length; i++) {
    if (!glassesParts[i]) continue;
    let isVisible = i === glassesIdx;
    glassesParts[i].visible = isVisible;
    if (isVisible) glassesPart = glassesParts[i];
  }

  return selectedGlasses;
}

function randomizeBoots() {
  bootsIdx = THREE.MathUtils.randInt(0, bootsStorage.length - 1);

  const selectedBoots = updateBoots();

  return {
    name: selectedBoots?.name,
    icon: selectedBoots?.icon
  }
}

function changeBoots(advance) {
  if (advance)
    bootsIdx++;
  else
    bootsIdx--;

  if (bootsIdx < 0)
    bootsIdx = bootsStorage.length - 1;
  else if (bootsIdx >= bootsStorage.length)
    bootsIdx = 0;

  const selectedBoots = updateBoots();

  return {
    name: selectedBoots?.name,
    icon: selectedBoots?.icon
  }
}

function updateBoots() {
  if (bootsStorage.length < 1) return undefined;

  bootsIdx = THREE.MathUtils.clamp(bootsIdx, 0, bootsStorage.length - 1);
  const selectedBoots = bootsStorage[bootsIdx];
  appearanceData.boots = selectedBoots.id;

  for (let i = 0; i < bootsParts.length; i++) {
    let isVisible = i === bootsIdx;
    bootsParts[i].visible = isVisible;
    if (isVisible) bootsPart = bootsParts[i];
  }

  return selectedBoots;
}

function randomizeFashion() {
  fashionIdx = THREE.MathUtils.randInt(0, fashionStorage.length - 1);

  const selectedFashion = updateFashion();

  return {
    name: selectedFashion?.name,
    icon: selectedFashion?.icon
  }
}

function changeFashion(advance) {
  if (advance)
    fashionIdx++;
  else
    fashionIdx--;

  if (fashionIdx < 0)
    fashionIdx = fashionStorage.length - 1;
  else if (fashionIdx >= fashionStorage.length)
    fashionIdx = 0;

  const selectedFashion = updateFashion();

  return {
    name: selectedFashion?.name,
    icon: selectedFashion?.icon
  }
}

function updateFashion() {
  if (fashionStorage.length < 1) return undefined;

  fashionIdx = THREE.MathUtils.clamp(fashionIdx, 0, fashionStorage.length - 1);
  const selectedFashion = fashionStorage[fashionIdx];
  appearanceData.fashion = selectedFashion.id;

  for (let i = 0; i < fashionParts.length; i++) {
    let isVisible = i === fashionIdx;
    fashionParts[i].visible = isVisible;
  }

  //bodyPart.visible = !fashionParts[fashionIdx][0].name.includes("Kim");

  return selectedFashion;
}

function randomizeSkin() {
  skinColorIdx = THREE.MathUtils.randInt(0, skinColorStorage.length - 1);

  const colors = updateSkin();

  return {
    name: getColorDataFromType("skin").name,
    color: colors
  }
}

function changeSkin(advance) {
  if (advance)
    skinColorIdx++;
  else
    skinColorIdx--;

  if (skinColorIdx < 0)
    skinColorIdx = skinColorStorage.length - 1;
  else if (skinColorIdx >= skinColorStorage.length)
    skinColorIdx = 0;

  const skins = updateSkin();

  return {
    name: getColorDataFromType("skin").name,
    color: skins
  }
}

function updateSkin() {
  const previousSkin = skinColorStorage[mod(skinColorIdx - 1, skinColorStorage.length)];
  const selectedSkin = skinColorStorage[skinColorIdx];
  const nextSkin = skinColorStorage[mod(skinColorIdx + 1, skinColorStorage.length)];

  appearanceData.skinColor = selectedSkin.id;

  bodyPart.material.color.set(selectedSkin.color);
  headPart.material.color.set(selectedSkin.color);

  return { previous: previousSkin, selected: selectedSkin, next: nextSkin };
}

function randomizeHairColor() {
  hairColorIdx = THREE.MathUtils.randInt(0, hairColorStorage.length - 1);

  const colors = updateHairColor();

  return {
    name: getColorDataFromType("hair").name,
    color: colors
  }
}

function changeHairColor(advance) {
  if (advance)
    hairColorIdx++;
  else
    hairColorIdx--;

  if (hairColorIdx < 0)
    hairColorIdx = hairColorStorage.length - 1;
  else if (hairColorIdx >= hairColorStorage.length)
    hairColorIdx = 0;

  const colors = updateHairColor();

  return {
    name: getColorDataFromType("hair").name,
    color: colors
  }
}

function updateHairColor() {
  const previousHairColor = hairColorStorage[mod(hairColorIdx - 1, hairColorStorage.length)];
  const selectedHairColor = hairColorStorage[hairColorIdx];
  const nextHairColor = hairColorStorage[mod(hairColorIdx + 1, hairColorStorage.length)];
  
  appearanceData.hairColor = selectedHairColor.id;

  hairMaterial.color.set(selectedHairColor.color);
  hairFadeMaterial.color.set(selectedHairColor.color);

  return { previous: previousHairColor, selected: selectedHairColor, next: nextHairColor };
}

function randomizeClothingColor(type) {
  let colorIdx;
  switch (type) {
    case "glasses":
      colorIdx = glassesColorIdx;
      break;
    case "boots":
      colorIdx = bootsColorIdx;
      break;
    case "shirt":
      colorIdx = shirtColorIdx;
      break;
    case "overalls":
      colorIdx = overallsColorIdx;
      break;
  }

  colorIdx = THREE.MathUtils.randInt(0, clothingColorStorage.length - 1);

  switch (type) {
    case "glasses":
      glassesColorIdx = colorIdx;
      break;
    case "boots":
      bootsColorIdx = colorIdx;
      break;
    case "shirt":
      shirtColorIdx = colorIdx;
      break;
    case "overalls":
      overallsColorIdx = colorIdx;
  }

  const colors = updateClothing(type);

  return {
    name: getColorDataFromType(type).name,
    color: colors
  }
}

function changeClothingColor(type, advance) {
  let colorIdx;
  switch (type) {
    case "glasses":
      colorIdx = glassesColorIdx;
      break;
    case "boots":
      colorIdx = bootsColorIdx;
      break;
    case "shirt":
      colorIdx = shirtColorIdx;
      break;
    case "overalls":
      colorIdx = overallsColorIdx;
      break;
  }

  if (advance)
    colorIdx++;
  else
    colorIdx--;

  if (colorIdx < 0)
    colorIdx = clothingColorStorage.length - 1;
  else if (colorIdx >= clothingColorStorage.length)
    colorIdx = 0;

  switch (type) {
    case "glasses":
      glassesColorIdx = colorIdx;
      break;
    case "boots":
      bootsColorIdx = colorIdx;
      break;
    case "shirt":
      shirtColorIdx = colorIdx;
      break;
    case "overalls":
      overallsColorIdx = colorIdx;
  }

  const colors = updateClothing(type);

  return {
    name: getColorDataFromType(type).name,
    color: colors
  }
}

function updateClothing(type) {
  let clothIdx;
  let clothingPart;

  switch (type) {
    case "glasses":
      clothIdx = glassesColorIdx;
      clothingPart = glassesPart?.children[1];
      break;
    case "boots":
      clothIdx = bootsColorIdx;
      clothingPart = bootsPart;
      break;
    case "shirt":
      clothIdx = shirtColorIdx;
      clothingPart = shirtPart;
      break;
    case "overalls":
      clothIdx = overallsColorIdx;
      clothingPart = overallsPart;
      break;
  }

  const previousClothingColor = clothingColorStorage[mod(clothIdx-1, clothingColorStorage.length)];
  const selectedClothingColor = clothingColorStorage[clothIdx];
  const nextClothingColor = clothingColorStorage[mod(clothIdx+1, clothingColorStorage.length)];

  if (!selectedClothingColor) return;
  if (!clothingPart) return;

  clothingPart.material.color.set(selectedClothingColor.color);

  switch (type) {
    case "glasses":
      appearanceData.glassesColor = selectedClothingColor.id;
      break;
    case "boots":
      appearanceData.bootsColor = selectedClothingColor.id;
      break;
    case "shirt":
      appearanceData.shirtColor = selectedClothingColor.id;
      break;
    case "overalls":
      appearanceData.overallsColor = selectedClothingColor.id;
      break
  }

  return { previous: previousClothingColor, selected: selectedClothingColor, next: nextClothingColor };
}

//#region Data Handling
function setCustomizableAvatarData(data) {
  appearanceData = data;
  if (!appearanceData)
    return;

  if (partsFetched)
    setAvatarFromData();
  else
    fetchAvatarCustomizationData();
}

function setAvatarFromData() {
  setHairFromData(appearanceData.hair);
  setFaceFromData(appearanceData.face);
  setBeardFromData(appearanceData.beard);
  setGlassesFromData(appearanceData.glasses);
  //setBootsFromData(appearanceData.boots);
  setFashionFromData(appearanceData.fashion);
  setSkinFromData(appearanceData.skinColor);
  setHairColorFromData(appearanceData.hairColor);
  setClothingFromData("glasses", appearanceData.glassesColor);
  setClothingFromData("boots", appearanceData.bootsColor);
  setClothingFromData("shirt", appearanceData.shirtColor);
  setClothingFromData("overalls", appearanceData.overallsColor);
}

function setHairFromData(hairId) {
  hairIdx = hairStorage.findIndex(hair => hair.id === hairId);

  if (hairIdx === -1)
    hairIdx = 0;

  updateHair();
}

function setFaceFromData(faceId) {
  faceIdx = faceStorage.findIndex(face => face.id === faceId);

  if (faceIdx === -1)
    faceIdx = 0;

  updateFace();
}

function setBeardFromData(beardId) {
  beardIdx = beardStorage.findIndex(beard => beard.id === beardId);

  if (beardIdx === -1)
    beardIdx = 0;

  updateBeard();
}

function setGlassesFromData(glassesId) {
  glassesIdx = glassesStorage.findIndex(glasses => glasses.id === glassesId);

  if (glassesIdx === -1)
    glassesIdx = 0;

  updateGlasses();
}

function setSkinFromData(skinId) {
  skinColorIdx = skinColorStorage.findIndex(skin => skin.id === skinId);

  if (skinColorIdx === -1)
    skinColorIdx = 0;

  updateSkin();
}

function setHairColorFromData(hairColorId) {
  hairColorIdx = hairColorStorage.findIndex(hairColor => hairColor.id === hairColorId);

  if (hairColorIdx === -1)
    hairColorIdx = 6;

  updateHairColor();
}

// function setBootsFromData(bootsId) {
//   bootsIdx = bootsStorage.findIndex(boots => boots.id === bootsId);

//   if (bootsIdx === -1)
//     bootsIdx = 0;

//   updateBoots();
// }

function setFashionFromData(fashionId) {
  fashionIdx = fashionStorage.findIndex(fashion => fashion.id === fashionId);

  if (fashionIdx === -1)
    fashionIdx = 0;

  updateFashion();
}

function setClothingFromData(type, clothingColorId) {
  switch (type) {
    case "glasses":
      glassesColorIdx = clothingColorStorage.findIndex(clothingColor => clothingColor.id === clothingColorId);
      if (glassesColorIdx === -1)
        glassesColorIdx = 0;
      break;
    case "boots":
      bootsColorIdx = clothingColorStorage.findIndex(clothingColor => clothingColor.id === clothingColorId);
      if (bootsColorIdx === -1)
        bootsColorIdx = 11;
      break;
    case "shirt":
      shirtColorIdx = clothingColorStorage.findIndex(clothingColor => clothingColor.id === clothingColorId);
      if (shirtColorIdx === -1)
        shirtColorIdx = 7;
      break;
    case "overalls":
      overallsColorIdx = clothingColorStorage.findIndex(clothingColor => clothingColor.id === clothingColorId);
      if (overallsColorIdx === -1)
        overallsColorIdx = 15;
      break;
  }

  updateClothing(type);
}

function getPartDataFromId(type, id) {
  let storage;
  switch (type) {
    case "hair":
      storage = hairStorage;
      break;
    case "face":
      storage = faceStorage;
      break;
    case "beard":
      storage = beardStorage;
      break;
    case "glasses":
      storage = glassesStorage;
      break;
    case "boots":
      storage = bootsStorage;
      break;
    case "fashion":
      storage = fashionStorage;
      break;
    default:
      storage = undefined;
      break
  }

  const part = storage.find(part => part.id === id);

  if (part)
    return {
      name: part.name,
      icon: part.icon
    }
  else
    return undefined;
}

function getColorDataFromType(type) {
  let colorIdx
  let storage;

  switch (type) {
    case "skin":
      colorIdx = skinColorIdx;
      storage = skinColorStorage;
      break;
    case "hair":
      colorIdx = hairColorIdx;
      storage = hairColorStorage;
      break;
    case "glasses":
      colorIdx = glassesColorIdx;
      storage = clothingColorStorage;
      break;
    case "shirt":
      colorIdx = shirtColorIdx;
      storage = clothingColorStorage;
      break;
    case "overalls":
      colorIdx = overallsColorIdx;
      storage = clothingColorStorage;
      break;
    case "boots":
      colorIdx = bootsColorIdx;
      storage = clothingColorStorage;
      break;
    default:
      colorIdx = -1
      break;
  }

  if (colorIdx === -1)
    return undefined;

  const previous = storage[mod(colorIdx-1, storage.length)];
  const selected = storage[colorIdx];
  const next = storage[mod(colorIdx+1, storage.length)];

  return {
    name: `${globalThis.capitalizeFirstLetter(type)} Color ${(colorIdx + 1)}`,
    color: { previous, selected, next }
  }
}
//#endregion

//#region Websocket Call
function onAppearanceUpdated(response) {
  if (!response.success)
    return;

  player.userData.updateAppearanceData(response.data);
}

function onAvatarCustomizationDataFetched(response) {
  if (!response.success)
    return;

  const { hair, face, beard, glasses, boots, fashion } = response.data.parts;
  const { skinColor, hairColor, glassesColor, clothingColor } = response.data.colors;

  if (hair)
    hairStorage = hair;
  if (face)
    faceStorage = face;
  if (beard)
    beardStorage = beard;
  if (glasses)
    glassesStorage = glasses;
  if (boots)
    bootsStorage = boots;
  if (fashion)
    fashionStorage = fashion;
  if (skinColor)
    skinColorStorage = skinColor;
  if (hairColor)
    hairColorStorage = hairColor;
  if (glassesColor)
    glassesColorStorage = glassesColor;
  if (clothingColor)
    clothingColorStorage = clothingColor;

  partsFetched = true;
  getAvatarParts();
}

function updateAppearance() {
  player.userData.sendWsMessage("api:character:updateAppearance", { appearanceData }, onAppearanceUpdated);
}

function fetchAvatarCustomizationData() {
  player.userData.sendWsMessage("api:character:getAvatarCustomizationData", {}, onAvatarCustomizationDataFetched);
}

function aiCreateCharacter(prompt, onFinish) {
  player.userData.sendWsMessage("api:aiCharacter:create", { prompt: prompt, timeout: 35000 }, (response) => {
    if (!response.success) {
      if (onFinish)
        onFinish(undefined);
      return;
    }

    // Assign Indeces based on respnose data
    const { clothing_colors, facial_detail, hair_color, hairstyle, skin_tone, beard, fashion, eyewear } = response.data;

    hairIdx = hairstyle - 1;
    hairColorIdx = hair_color - 1;
    skinColorIdx = skin_tone - 1;
    faceIdx = facial_detail - 1;
    beardIdx = isNaN(beard) ? 0 : beard - 1;
    fashionIdx = isNaN(fashion) ? 0 : fashion - 1;
    glassesIdx = isNaN(eyewear) ? 0 : eyewear - 1;
    shirtColorIdx = clothing_colors.primary - 1;
    overallsColorIdx = clothing_colors.secondary - 1;
    bootsColorIdx = clothing_colors.tertiary - 1;

    const hairColor = updateHairColor();
    const skinColor = updateSkin();
    const shirtColor = updateClothing("shirt");
    const overallsColor = updateClothing("overalls");
    const bootsColor = updateClothing("boots");

    const newCharacter = {
      hair: updateHair(),
      hairColor: {
        name: getColorDataFromType("hair").name,
        color: hairColor
      },
      face: updateFace(),
      beard: updateBeard(),
      glasses: updateGlasses(),
      fashion: updateFashion(),
      skinColor: {
        name: getColorDataFromType("skin").name,
        color: skinColor
      },
      shirtColor: {
        name: getColorDataFromType("shirt").name,
        color: shirtColor
      },
      overallsColor: {
        name: getColorDataFromType("overalls").name,
        color: overallsColor
      },
      bootsColor: {
        name: getColorDataFromType("boots").name,
        color: bootsColor
      }
    }

    if (onFinish)
      onFinish(newCharacter);
  });
}

function mod(number, size) {
  return ((number % size) + size) % size;
}
//#endregion
