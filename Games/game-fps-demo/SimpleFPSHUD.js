const fpsHTML = `
  <section class="ammo-count">
    <div class="ammo-container">
      <span class="ammo-mag"> 12 </span>
      <span class="count-divider"> / </span>
      <span class="ammo-reserve"> ∞ </span>
    </div>
  </section>
  <section class="crosshair">
    <svg width="50" height="50" viewBox="0 0 100 100">
      <line x1="50" y1="45" x2="50" y2="20" stroke="black" stroke-width="3" />
      <line x1="50" y1="55" x2="50" y2="80" stroke="black" stroke-width="3" />
      <line x1="45" y1="50" x2="20" y2="50" stroke="black" stroke-width="3" />
      <line x1="55" y1="50" x2="80" y2="50" stroke="black" stroke-width="3" />
    </svg>
  </section>
  <section class="weapon-type">
    <div class="projectile-gun gun-type equipped">
      <span class="type-index"> 1 </span>
      <span class="type-name"> Projectile </span>
    </div>
    <div class="hitscan-gun gun-type">
      <span class="type-index"> 2 </span>
      <span class="type-name"> Hitscan </span>
    </div>
  </section>
`

const fpsStyle =
  `
.fps-hud {
  height: 100%;
  width: 100%;

  .crosshair {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%,-50%);
  }

  .ammo-count {
    position: absolute;
    left: 0px;
    margin: 0px 0px 20px 0px;
    background: linear-gradient(90deg, #212121, #323232, #11111100);
    
    .ammo-container {
      display: flex;
      width: 100%;
      column-gap: 10px;
      justify-content: flex-start;
      align-items: center;
      color: #ffffffff;
    }
  }
  
  @media (max-width: 1024px) {
    .ammo-count {
      bottom: 200px;

      .ammo-container {
        padding: 5px 50px 5px 20px;

        .ammo-reserve, .count-divider {
          font-size: 15px;
        }

        .ammo-mag {
          font-size: 18px;
        }
      }
    }

    .weapon-type {
      top: 50px;

      .gun-type {
        .type-index {
          font-size: 10px !important;
        }
        .type-name {
          font-size: 15px !important;
        }
      }
      
      .equipped {
        padding: 5px 30px 5px 20px !important;
        .type-index {
          font-size: 15px !important;
        }
        .type-name {
          font-size: 20px !important;
        }
      }

    }
  }

  @media (max-width: 1024px) and (orientation: portrait) {
    .weapon-type {
      bottom: 350px;
    }
  }

  @media (min-width: 1025px) {
    .ammo-count {
      bottom: 50px;

      .ammo-container {
        padding: 10px 50px 10px 50px;

        .ammo-reserve, .count-divider {
          font-size: 25px;
        }

        .ammo-mag {
          font-size: 35px;
        }
      }
    }

    .weapon-type {
      bottom: 50px;

      .gun-type {
        .type-index {
          font-size: 10px !important;
        }
        .type-name {
          font-size: 20px !important;
        }
      }

      .equipped {
        padding: 10px 30px 10px 20px !important;
        .type-index {
          font-size: 20px !important;
        }
        .type-name {
          font-size: 30px !important;
        }
      }

    }
  }

  .weapon-type {
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    flex-direction: column;
    row-gap: 10px;
    position: absolute;
    right: 0px;
    margin: 0px 0px 20px 0px;
    pointer-events: all;
    cursor: pointer;

    .gun-type {
      display: flex;
      column-gap: 10px;
      justify-content: center;
      align-items: center;
      color: #ffffffaa;
      padding: 0px 30px 0px 0px;
    }
    .equipped {
      width: 100%;
      color: #ffffffff;
      background: linear-gradient(90deg, #11111100, #323232, #212121, #111);
    }
  }
}

`

const EVENT = {
  TOGGLE_FPS_HUD: "hud:toggle",
};

let object;

const fpsHud = {
  main: undefined,
  ammo: {
    currentMagAmmo: undefined,
    currentReserveAmmo: undefined,
  },
  weapon: {
    main: undefined,
    projectileGun: undefined,
    hitscanGun: undefined,
  },
}

const eventInfo = {
  onFireEventName: "onFire", // Receiver
  onReloadEventName: "onReload", // Receiver
  onSwitchWeaponEventName: "onSwitchWeapon", // Receiver
}

const INFINITE = `∞`;
this.init = function (_game) {

}

this.onStart = function () {
  console.error(`${this.target.name}.Simple FPS HUD.${this.id}`);
  object = this.target;
  drawUI();

  setupEventListeners();
}

function onToggleHud(event, data) {
  const { toggle } = data;
  toggleHud(toggle);
}

function toggleHud(toggle) {
  if (toggle) {
    if (!fpsHud.main) drawUI();
    fpsHud.main.style.display = "flex";
    fpsHud.ammo.currentMagAmmo.style.display = "flex";
    fpsHud.ammo.currentReserveAmmo.style.display = "flex";
  } else {
    if (!fpsHud.main) return;
    fpsHud.main.style.display = "none";
    fpsHud.ammo.currentMagAmmo.style.display = "none";
    fpsHud.ammo.currentReserveAmmo.style.display = "none";
  }
}

this.update = function () {

}

this.onStop = function () {
  removeEventListeners();
}

this.dispose = function () {
  removeEventListeners();
}

function drawUI() {
  const element = document.createElement('div');
  element.id = "ui-fps-hud";
  element.classList.add("fps-hud");
  element.innerHTML = fpsHTML;

  fpsHud.main = element;
  fpsHud.ammo.currentMagAmmo = element.querySelector(".ammo-mag");
  fpsHud.ammo.currentReserveAmmo = element.querySelector(".ammo-reserve");

  fpsHud.weapon.main = element.querySelector(".weapon-type");

  fpsHud.weapon.projectileGun = element.querySelector(".projectile-gun");
  fpsHud.weapon.hitscanGun = element.querySelector(".hitscan-gun");

  fpsHud.weapon.projectileGun.addEventListener("click", onProjectileGunClick);
  fpsHud.weapon.hitscanGun.addEventListener("click", onHitscanGunClick);

  globalThis.appendToWrapperOnly(element);

  fpsHud.ammo.currentMagAmmo.textContent = 12;

  toggleHud(false);

  if (document.getElementById("fps-hud-style")) return;
  const style = document.createElement("style");
  style.id = "fps-hud-style";
  style.textContent = fpsStyle;
  document.head.appendChild(style);
}

function onProjectileGunClick(event) {
  EventBus.instance.send("onProjectileGunPress");
}

function onHitscanGunClick(event) {
  EventBus.instance.send("onHitscanGunPress");
}

function onFire(data) {
  const { currentMagAmmo } = data;
  fpsHud.ammo.currentMagAmmo.textContent = currentMagAmmo;
}

function onReload(data) {
  const { currentMagAmmo, currentReserveAmmo, isInfiniteReserve } = data;
  fpsHud.ammo.currentMagAmmo.textContent = currentMagAmmo;
  fpsHud.ammo.currentReserveAmmo.textContent = isInfiniteReserve ? INFINITE : currentReserveAmmo;
}

function onSwitchWeapon(data) {
  const { index, currentMagAmmo, currentReserveAmmo, isInfiniteReserve } = data;

  for (const child of fpsHud.weapon.main.children) {
    child.classList.remove('equipped');
  }

  if (index > fpsHud.weapon.main.children.length) return;
  fpsHud.weapon.main.children[index].classList.add('equipped');
  fpsHud.ammo.currentMagAmmo.textContent = currentMagAmmo;
  fpsHud.ammo.currentReserveAmmo.textContent = isInfiniteReserve ? INFINITE : currentReserveAmmo;
}

function setupEventListeners() {
  object.addEventListener(eventInfo.onFireEventName, onFire);
  object.addEventListener(eventInfo.onReloadEventName, onReload);
  object.addEventListener(eventInfo.onSwitchWeaponEventName, onSwitchWeapon);

  EventBus.instance.subscribe(EVENT.TOGGLE_FPS_HUD, onToggleHud);
}

function removeEventListeners() {
  object.removeEventListener(eventInfo.onFireEventName, onFire);
  object.removeEventListener(eventInfo.onReloadEventName, onReload);
  object.removeEventListener(eventInfo.onSwitchWeaponEventName, onSwitchWeapon);

  fpsHud.weapon.projectileGun?.removeEventListener("click", onProjectileGunClick);
  fpsHud.weapon.hitscanGun?.removeEventListener("click", onHitscanGunClick);

  EventBus.instance.unsubscribe(EVENT.TOGGLE_FPS_HUD, onToggleHud);
}