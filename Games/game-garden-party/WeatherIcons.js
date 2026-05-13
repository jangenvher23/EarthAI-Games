const resolveAssetUrl = (path) => {
  if (!path || typeof path !== "string") return "";
  const base = globalThis?.endpointUrl ?? "";
  if (!base) return path;
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

const resolveTextureAssetUrl = (path) => {
  if (!path || typeof path !== "string") return "";
  const lower = path.toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("data:")) {
    return path;
  }
  return resolveAssetUrl(path);
};

const weatherIconsStyle = `
    #ui-weather-icons {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      right: 48px;
      bottom: 48px;
    }
    
    @media (orientation: landscape) {
      #ui-weather-icons {
        height: 64px;
        width: 136px;

        .weather-icons {
          flex-direction: row;
        }
      }
    }

    @media (max-width: 767px) and (orientation: portrait) {
      #ui-weather-icons {
        height: fit-content;
        width: fit-content;
        right: 0px !important;
        bottom: 22px !important;
        padding: 2px;

        .weather-icons {
          flex-direction: column;
        }
      }
    }

    @media (min-width: 768px) and (max-width: 1024px) and (orientation: portrait) {
      #ui-weather-icons {
        height: 136px;
        width: 64px;
        right: 22px !important;
        bottom: 22px !important;
        padding: 2px;

        .weather-icons {
          flex-direction: column;
        }
      }
    }

    .weather-icons {
      display: flex;
      justify-content: flex-end;
      width: 100%;
      height: 100%;
      column-gap: 8px;
      align-items: center;
      pointer-events: none;
      
      .container {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 64px;
        height: 64px;
        border-radius: 10px;
      }

      .container.active {
        display: flex;
      }

      .container.inactive {
        display: none;
      }
      
      #time-of-day {
        background: #D39903;
        border: 2px solid #997414;
      }

      #time-of-day.day {
        background: #D39903;
        border: 2px solid #997414;
      }

      #time-of-day.night {
        background: #1A2246;
        border: 2px solid var(--blue-900, #092733);
      }
      
      #weather {
        background: var(--blue-700);
        border: 2px solid var(--blue-800)
      }

      #weather.rain {
        background: var(--blue-700);
        border: 2px solid var(--blue-800);
      }
      
      #weather.frost {
        background: #3C8AEA;
        border: 2px solid var(--blue-700);
      }

      #weather.custom {
        background: #2A2849;
        border: 2px solid #524A97;
      }
      
      .icon {
        width: 42.67px;
        height: 42.67px;
      }
      
      .icon.active {
        display: flex;
      }
      
      .icon.inactive {
        display: none;
      }

      .custom-preview {
        position: absolute;
        inset: 0;
        border-radius: 8px;
        overflow: hidden;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(8, 10, 20, 0.45);
      }

      .custom-preview.active {
        display: flex;
      }

      .custom-preview img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        image-rendering: auto;
        mix-blend-mode: screen;
      }
    }
`;

const weatherIconsHtml = `
    <div id="weather-icons" class="weather-icons">
      <section id="time-of-day" class="container active day">
        <svg id="day" class="icon active" viewBox="0 0 128 128">
          <path d="M64 26.6666C62.4889 26.6666 61.2223 26.1555 60.2 25.1333C59.1778 24.111 58.6667 22.8444 58.6667 21.3333V10.6666C58.6667 9.15547 59.1778 7.88881 60.2 6.86659C61.2223 5.84436 62.4889 5.33325 64 5.33325C65.5112 5.33325 66.7778 5.84436 67.8 6.86659C68.8223 7.88881 69.3334 9.15547 69.3334 10.6666V21.3333C69.3334 22.8444 68.8223 24.111 67.8 25.1333C66.7778 26.1555 65.5112 26.6666 64 26.6666ZM90.4 37.5999C89.4223 36.6221 88.9334 35.3999 88.9334 33.9333C88.9334 32.4666 89.4223 31.1999 90.4 30.1333L97.8667 22.5333C98.9334 21.4666 100.2 20.9333 101.667 20.9333C103.133 20.9333 104.4 21.4666 105.467 22.5333C106.444 23.511 106.933 24.7555 106.933 26.2666C106.933 27.7777 106.444 29.0221 105.467 29.9999L97.8667 37.5999C96.8889 38.5777 95.6445 39.0666 94.1334 39.0666C92.6223 39.0666 91.3778 38.5777 90.4 37.5999ZM106.667 69.3333C105.156 69.3333 103.889 68.8221 102.867 67.7999C101.844 66.7777 101.333 65.511 101.333 63.9999C101.333 62.4888 101.844 61.2221 102.867 60.1999C103.889 59.1777 105.156 58.6666 106.667 58.6666H117.333C118.844 58.6666 120.111 59.1777 121.133 60.1999C122.156 61.2221 122.667 62.4888 122.667 63.9999C122.667 65.511 122.156 66.7777 121.133 67.7999C120.111 68.8221 118.844 69.3333 117.333 69.3333H106.667ZM64 122.667C62.4889 122.667 61.2223 122.155 60.2 121.133C59.1778 120.111 58.6667 118.844 58.6667 117.333V106.667C58.6667 105.155 59.1778 103.889 60.2 102.867C61.2223 101.844 62.4889 101.333 64 101.333C65.5112 101.333 66.7778 101.844 67.8 102.867C68.8223 103.889 69.3334 105.155 69.3334 106.667V117.333C69.3334 118.844 68.8223 120.111 67.8 121.133C66.7778 122.155 65.5112 122.667 64 122.667ZM30.1334 37.5999L22.5334 30.1333C21.4667 29.0666 20.9334 27.7777 20.9334 26.2666C20.9334 24.7555 21.4667 23.511 22.5334 22.5333C23.5112 21.5555 24.7556 21.0666 26.2667 21.0666C27.7778 21.0666 29.0223 21.5555 30 22.5333L37.6 30.1333C38.5778 31.111 39.0667 32.3555 39.0667 33.8666C39.0667 35.3777 38.5778 36.6221 37.6 37.5999C36.5334 38.5777 35.2889 39.0666 33.8667 39.0666C32.4445 39.0666 31.2 38.5777 30.1334 37.5999ZM97.8667 105.467L90.4 97.8666C89.4223 96.7999 88.9334 95.5333 88.9334 94.0666C88.9334 92.5999 89.4223 91.3777 90.4 90.3999C91.3778 89.4221 92.6 88.9333 94.0667 88.9333C95.5334 88.9333 96.8 89.4221 97.8667 90.3999L105.467 97.8666C106.533 98.8444 107.044 100.089 107 101.6C106.956 103.111 106.444 104.4 105.467 105.467C104.4 106.533 103.111 107.067 101.6 107.067C100.089 107.067 98.8445 106.533 97.8667 105.467ZM10.6667 69.3333C9.1556 69.3333 7.88893 68.8221 6.86671 67.7999C5.84449 66.7777 5.33337 65.511 5.33337 63.9999C5.33337 62.4888 5.84449 61.2221 6.86671 60.1999C7.88893 59.1777 9.1556 58.6666 10.6667 58.6666H21.3334C22.8445 58.6666 24.1112 59.1777 25.1334 60.1999C26.1556 61.2221 26.6667 62.4888 26.6667 63.9999C26.6667 65.511 26.1556 66.7777 25.1334 67.7999C24.1112 68.8221 22.8445 69.3333 21.3334 69.3333H10.6667ZM22.5334 105.467C21.5556 104.489 21.0667 103.244 21.0667 101.733C21.0667 100.222 21.5556 98.9777 22.5334 97.9999L30.1334 90.3999C31.1112 89.4221 32.3334 88.9333 33.8 88.9333C35.2667 88.9333 36.5334 89.4221 37.6 90.3999C38.6667 91.4666 39.2 92.7333 39.2 94.1999C39.2 95.6666 38.6667 96.9333 37.6 97.9999L30.1334 105.467C29.0667 106.533 27.7778 107.067 26.2667 107.067C24.7556 107.067 23.5112 106.533 22.5334 105.467ZM64 95.9999C55.1112 95.9999 47.5556 92.8888 41.3334 86.6666C35.1112 80.4444 32 72.8888 32 63.9999C32 55.111 35.1112 47.5555 41.3334 41.3333C47.5556 35.111 55.1112 31.9999 64 31.9999C72.8889 31.9999 80.4445 35.111 86.6667 41.3333C92.8889 47.5555 96 55.111 96 63.9999C96 72.8888 92.8889 80.4444 86.6667 86.6666C80.4445 92.8888 72.8889 95.9999 64 95.9999Z" fill="#F7F0E7"/>
        </svg>
        <svg id="night" class="icon inactive" viewBox="0 0 128 128">
          <path d="M64.5333 117.333C57.0666 117.333 50.0666 115.911 43.5333 113.067C37 110.222 31.3111 106.378 26.4666 101.533C21.6222 96.6888 17.7777 90.9999 14.9333 84.4666C12.0888 77.9333 10.6666 70.9332 10.6666 63.4666C10.6666 52.0888 13.8666 41.7777 20.2666 32.5332C26.6666 23.2888 35.2444 16.7999 46 13.0666C47.9555 12.3555 49.7777 12.5999 51.4666 13.7999C53.1555 14.9999 53.9555 16.6221 53.8666 18.6666C53.6 26.2221 54.8 33.4221 57.4666 40.2666C60.1333 47.111 64.1333 53.1999 69.4666 58.5332C74.8 63.8666 80.8889 67.8666 87.7333 70.5332C94.5777 73.1999 101.778 74.3999 109.333 74.1332C111.644 74.0444 113.356 74.8221 114.467 76.4666C115.578 78.111 115.778 79.9555 115.067 81.9999C111.156 92.6666 104.6 101.222 95.4 107.667C86.2 114.111 75.9111 117.333 64.5333 117.333Z" fill="#F7F0E7"/>
        </svg>
      </section>
      <section id="weather" class="container inactive rain">
        <div class="custom-preview" id="custom-weather-preview">
          <img id="custom-weather-preview-image" alt="Custom precipitation preview" crossorigin="anonymous" />
        </div>
        <svg id="rain" class="icon active" viewBox="0 0 128 128" fill="none">
          <path d="M74.4 116.8C73.0666 117.511 71.7111 117.622 70.3333 117.133C68.9555 116.645 67.9111 115.733 67.2 114.4L59.2 98.4001C58.4888 97.0667 58.3777 95.7112 58.8666 94.3334C59.3555 92.9556 60.2666 91.9112 61.6 91.2001C62.9333 90.489 64.2888 90.3779 65.6666 90.8668C67.0444 91.3556 68.0888 92.2668 68.8 93.6001L76.8 109.6C77.5111 110.933 77.6222 112.289 77.1333 113.667C76.6444 115.045 75.7333 116.089 74.4 116.8ZM106.4 116.8C105.067 117.511 103.711 117.622 102.333 117.133C100.956 116.645 99.9111 115.733 99.2 114.4L91.2 98.4001C90.4888 97.0667 90.3777 95.7112 90.8666 94.3334C91.3555 92.9556 92.2666 91.9112 93.6 91.2001C94.9333 90.489 96.2888 90.3779 97.6666 90.8668C99.0444 91.3556 100.089 92.2668 100.8 93.6001L108.8 109.6C109.511 110.933 109.622 112.289 109.133 113.667C108.644 115.045 107.733 116.089 106.4 116.8ZM42.4 116.8C41.0666 117.511 39.7111 117.622 38.3333 117.133C36.9555 116.645 35.9111 115.733 35.2 114.4L27.2 98.4001C26.4888 97.0667 26.3777 95.7112 26.8666 94.3334C27.3555 92.9556 28.2666 91.9112 29.6 91.2001C30.9333 90.489 32.2888 90.3779 33.6666 90.8668C35.0444 91.3556 36.0888 92.2668 36.8 93.6001L44.8 109.6C45.5111 110.933 45.6222 112.289 45.1333 113.667C44.6444 115.045 43.7333 116.089 42.4 116.8ZM40 85.3334C31.9111 85.3334 25 82.4668 19.2666 76.7334C13.5333 71.0001 10.6666 64.089 10.6666 56.0001C10.6666 48.6223 13.1111 42.1779 18 36.6667C22.8888 31.1556 28.9333 27.9112 36.1333 26.9334C38.9777 21.8667 42.8666 17.889 47.8 15.0001C52.7333 12.1112 58.1333 10.6667 64 10.6667C72 10.6667 78.9555 13.2223 84.8666 18.3334C90.7777 23.4445 94.3555 29.8223 95.6 37.4667C101.733 38.0001 106.889 40.5334 111.067 45.0667C115.244 49.6001 117.333 55.0223 117.333 61.3334C117.333 68.0001 115 73.6668 110.333 78.3334C105.667 83.0001 100 85.3334 93.3333 85.3334H40Z" fill="#F7F0E7"/>
        </svg>
        <svg id="frost" class="icon inactive" viewBox="0 0 128 128" fill="none">
          <path d="M58.6667 95.2001L44.9334 108.667C43.9556 109.645 42.7334 110.133 41.2667 110.133C39.8 110.133 38.5778 109.6 37.6 108.533C36.5334 107.556 36 106.333 36 104.867C36 103.4 36.5334 102.133 37.6 101.067L58.6667 80.0001V69.3334H48L26.8 90.5334C25.8222 91.5112 24.6 92.0001 23.1334 92.0001C21.6667 92.0001 20.4 91.4667 19.3334 90.4001C18.3556 89.4223 17.8667 88.2001 17.8667 86.7334C17.8667 85.2667 18.3556 84.0445 19.3334 83.0667L32.8 69.3334H15.8667C14.3556 69.3334 13.1111 68.8223 12.1334 67.8001C11.1556 66.7779 10.6667 65.5112 10.6667 64.0001C10.6667 62.489 11.1778 61.2223 12.2 60.2001C13.2222 59.1779 14.4889 58.6667 16 58.6667H32.8L19.3334 45.0667C18.3556 44.089 17.8667 42.8667 17.8667 41.4001C17.8667 39.9334 18.4 38.6667 19.4667 37.6001C20.4445 36.6223 21.6667 36.1334 23.1334 36.1334C24.6 36.1334 25.8667 36.6223 26.9334 37.6001L48 58.6667H58.6667V48.0001L37.4667 26.9334C36.4889 25.9556 36 24.7334 36 23.2667C36 21.8001 36.5334 20.5334 37.6 19.4667C38.5778 18.489 39.8 18.0001 41.2667 18.0001C42.7334 18.0001 43.9556 18.489 44.9334 19.4667L58.6667 32.8001V16.0001C58.6667 14.489 59.1778 13.2223 60.2 12.2001C61.2222 11.1779 62.4889 10.6667 64 10.6667C65.5111 10.6667 66.7778 11.1779 67.8 12.2001C68.8222 13.2223 69.3334 14.489 69.3334 16.0001V32.8001L82.9333 19.4667C83.9111 18.489 85.1333 18.0001 86.6 18.0001C88.0667 18.0001 89.3334 18.489 90.4 19.4667C91.3778 20.5334 91.8667 21.8001 91.8667 23.2667C91.8667 24.7334 91.3778 25.9556 90.4 26.9334L69.3334 48.0001V58.6667H80L101.067 37.6001C102.044 36.6223 103.267 36.1334 104.733 36.1334C106.2 36.1334 107.467 36.6667 108.533 37.7334C109.511 38.7112 110 39.9334 110 41.4001C110 42.8667 109.511 44.089 108.533 45.0667L95.2 58.6667H112C113.511 58.6667 114.778 59.1779 115.8 60.2001C116.822 61.2223 117.333 62.489 117.333 64.0001C117.333 65.5112 116.822 66.7779 115.8 67.8001C114.778 68.8223 113.511 69.3334 112 69.3334H95.2L108.533 83.0667C109.511 84.0445 110 85.2667 110 86.7334C110 88.2001 109.511 89.4223 108.533 90.4001C107.467 91.4667 106.2 92.0001 104.733 92.0001C103.267 92.0001 102.044 91.4667 101.067 90.4001L80 69.3334H69.3334V80.0001L90.4 101.2C91.3778 102.178 91.8667 103.4 91.8667 104.867C91.8667 106.333 91.3334 107.6 90.2667 108.667C89.2889 109.645 88.0667 110.133 86.6 110.133C85.1333 110.133 83.9111 109.645 82.9333 108.667L69.3334 95.2001V112.133C69.3334 113.645 68.8222 114.889 67.8 115.867C66.7778 116.845 65.5111 117.333 64 117.333C62.4889 117.333 61.2222 116.822 60.2 115.8C59.1778 114.778 58.6667 113.511 58.6667 112V95.2001Z" fill="#F7F0E7"/>
        </svg>
        <svg id="custom" class="icon inactive" viewBox="0 0 128 128" fill="none">
          <path d="M64 95.9999C55.1112 95.9999 47.5556 92.8888 41.3334 86.6666C35.1112 80.4444 32 72.8888 32 63.9999C32 55.111 35.1112 47.5555 41.3334 41.3333C47.5556 35.111 55.1112 31.9999 64 31.9999C72.8889 31.9999 80.4445 35.111 86.6667 41.3333C92.8889 47.5555 96 55.111 96 63.9999C96 72.8888 92.8889 80.4444 86.6667 86.6666C80.4445 92.8888 72.8889 95.9999 64 95.9999Z" fill="#F7F0E7"/>
        </svg>
      </section>
    </div>
`;



const weatherIconsUi = {
    main: undefined,
    timeOfDay: undefined,
    weather: undefined,
    customPreview: undefined,
    customPreviewImage: undefined
}

let activeWeather;
let activeTimeOfDay;
let activeCustomTexture;

const timeOfDays = new Map();
const weathers = new Map();

// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    removeEventListeners();
    detachUI();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("set-weather-icons", setWeatherIconsEvent);
    EventBus.instance.subscribe("toggle-hud", onToggleHudEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("set-weather-icons", setWeatherIconsEvent);
    EventBus.instance.unsubscribe("toggle-hud", onToggleHudEvent);
}

function onToggleHudEvent(event, data) {
    const { enable } = data;

    if (enable) {
    weatherIconsUi.main.classList.remove("off");
    weatherIconsUi.main.classList.add("on");
    } else {
    weatherIconsUi.main.classList.remove("on");
    weatherIconsUi.main.classList.add("off");
    }
}

function setWeatherIconsEvent(event, data) {
  const { timeOfDay, weather, precipitationTexture } = data;
  if (timeOfDay)
    setTimeOfDayIcon(timeOfDay);

  if (weather)
    setWeatherIcon(weather, precipitationTexture);
}

function setTimeOfDayIcon(timeOfDay){
    if (timeOfDay === activeTimeOfDay)
      return;

    const lastIndex = weatherIconsUi.timeOfDay.classList.length - 1;
    const lastClass = weatherIconsUi.timeOfDay.classList.item(lastIndex);
    weatherIconsUi.timeOfDay.classList.replace(lastClass, timeOfDay.toLowerCase());

    for (const [key, value] of timeOfDays) {
      if (key === timeOfDay.toLowerCase())
        value.classList.replace("inactive", "active");
      else
        value.classList.replace("active", "inactive");
    }

    activeTimeOfDay = timeOfDay;
}

function setWeatherIcon(weather, precipitationTexture) {
    if (weather === activeWeather && precipitationTexture === activeCustomTexture)
        return;
  
    if (weather === "None") {
        weatherIconsUi.weather.classList.replace("active", "inactive");
        clearCustomWeatherPreview();
        activeWeather = weather;
        activeCustomTexture = undefined;
        return;
    }

    weatherIconsUi.weather.classList.replace("inactive", "active");

    const lastIndex = weatherIconsUi.weather.classList.length - 1;
    const lastClass = weatherIconsUi.weather.classList.item(lastIndex);
    weatherIconsUi.weather.classList.replace(lastClass, weather.toLowerCase());

    if (weather.toLowerCase() === 'custom') {
        for (const [, value] of weathers) {
            value.classList.replace("active", "inactive");
        }
        showCustomWeatherPreview(precipitationTexture);
        activeCustomTexture = precipitationTexture;
    } else {
        clearCustomWeatherPreview();
        for (const [key, value] of weathers) {
            if (key === weather.toLowerCase())
                value.classList.replace("inactive", "active");
            else
                value.classList.replace("active", "inactive");
        }
        activeCustomTexture = undefined;
    }

    activeWeather = weather;
}

function showCustomWeatherPreview(textureUrl) {
    if (!weatherIconsUi.customPreview || !weatherIconsUi.customPreviewImage) return;

    if (!textureUrl) {
        // Fallback to custom SVG icon when no texture
        weatherIconsUi.customPreview.classList.remove('active');
        weathers.get('custom')?.classList.replace('inactive', 'active');
        return;
    }

    const resolvedUrl = resolveTextureAssetUrl(textureUrl);
    weatherIconsUi.customPreviewImage.crossOrigin = 'anonymous';
    weatherIconsUi.customPreviewImage.src = resolvedUrl;
    weatherIconsUi.customPreview.classList.add('active');

    // Fallback to custom SVG icon on image load error
    weatherIconsUi.customPreviewImage.onerror = () => {
        weatherIconsUi.customPreview.classList.remove('active');
        weathers.get('custom')?.classList.replace('inactive', 'active');
    };
}

function clearCustomWeatherPreview() {
    if (!weatherIconsUi.customPreview || !weatherIconsUi.customPreviewImage) return;
    weatherIconsUi.customPreview.classList.remove('active');
    weatherIconsUi.customPreviewImage.removeAttribute('src');
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div");
    element.id = "ui-weather-icons";
    element.classList.add("hud");
    element.innerHTML = weatherIconsHtml;

    weatherIconsUi.main = element.querySelector("#weather-icons");
    weatherIconsUi.timeOfDay = weatherIconsUi.main.querySelector("#time-of-day");
    weatherIconsUi.weather = weatherIconsUi.main.querySelector("#weather");
    weatherIconsUi.customPreview = weatherIconsUi.main.querySelector('#custom-weather-preview');
    weatherIconsUi.customPreviewImage = weatherIconsUi.main.querySelector('#custom-weather-preview-image');

    for (let i = 0; i < weatherIconsUi.timeOfDay.children.length; i++) {
        const timeOfDayIcon = weatherIconsUi.timeOfDay.children[i];
        timeOfDays.set(timeOfDayIcon.id, timeOfDayIcon);
    }

    for (let i = 0; i < weatherIconsUi.weather.children.length; i++) {
        const weatherIcon = weatherIconsUi.weather.children[i];
        if (weatherIcon.id === 'custom-weather-preview') continue; // Skip preview div from regular weather icon management
        weathers.set(weatherIcon.id, weatherIcon);
    }

    element.addEventListener("pointerenter", () => {
      globalThis.hoverUi = element.id;
    });
    element.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    // UI Parent
    globalThis.registerHudElement(element.id, element, { right: 48, bottom: 48, anchor: "right bottom" });

    const style = document.createElement("style");
    style.id = "weather-icons-style";
    style.textContent = weatherIconsStyle;
    document.head.appendChild(style);
}

function detachUI() {
    const styleTag = document.querySelector('#weather-icons-style');
    if (styleTag)
      styleTag.remove();
}
//#endregion
