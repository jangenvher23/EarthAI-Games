/**
 * STEM City — Shop / Garage / Inventory (HTML overlay on document.body; no UIKit).
 * Tab opens / Esc closes; footer shows Esc / Tab to close. EventBus stemcity:inventoryModal. Optional skipInventoryUIKit.
 * Vehicle thumbs: script.attributes — tag keys (vehicle-delivery) or camelCase (vehicleDelivery); string URL/path or AssetRef → erth.asset.image.getUrl / assetLoader.
 */

const script = this;

// -----------------------------------------------------------------------------
// Events and static catalog data
// -----------------------------------------------------------------------------

const STEMCITY_SPAWN = "stemcity:spawnVehicle";
const STEMCITY_INVENTORY_MODAL = "stemcity:inventoryModal";
const STEMCITY_SPAWN_GATE = "stemcity:spawnGate";

const MAIN_TABS = { SHOP: "shop", GARAGE: "garage", INVENTORY: "inventory" };
const SHOP_CATS = {
	WEAPONS: "weapons",
	AMMO: "ammo",
	ARMOR: "armor",
	CARS: "cars",
	AIRCRAFT: "aircraft",
};

const VEHICLES = [
	{
		id: "suv",
		label: "SUV",
		desc:
			"Midsize sport utility with a high seating position and four doors. The extra ride height helps over curbs and rough pavement; length and weight mean wider turns in alleys and small lots. Rear seat and cargo area fit luggage or equipment without folding the second row. Fuel use runs higher than a sedan of similar year. Common as a family car and former fleet vehicle on the used market.",
	},
	{
		id: "sportsSedan",
		label: "Sedan Sports",
		desc:
			"Four-door sedan with firmer suspension, lower profile tires, and quicker steering than a standard trim. Acceleration and passing feel stronger on highways; the tradeoff is a stiffer ride on broken asphalt and more risk of bottoming on steep ramps. Rear legroom and trunk space are usually smaller than an SUV or full-size taxi. Maintenance costs often track with performance brakes and tires.",
	},
	{
		id: "taxi",
		label: "Taxi",
		desc:
			"Commercial sedan set up for metered service: durable interior materials, wide-opening rear doors, and a trunk sized for suitcases. Suspension and bushings are built for curb impacts and long idle time in traffic. Visibility is good for reading addresses; turning circle is typical for a front-drive car of its class. Paint and trim vary by operator.",
	},
	{
		id: "police",
		label: "Police",
		desc:
			"Marked patrol unit with roof-mounted lighting, reinforced seats, and upgraded brakes where specified. The chassis is heavier than the civilian version; expect slower acceleration but stable high-speed handling when equipped for pursuit duty. Sirens and spotlights draw attention whether switched on or not. Some units retain cage or partition hardware from prior fleet use.",
	},
	{
		id: "firetruck",
		label: "Firetruck",
		desc:
			"Long-wheelbase emergency apparatus on a commercial truck frame. It needs a wide arc to turn and will not fit narrow one-way lanes meant for passenger cars. Pump, tank, and compartment layout add mass; stopping distance is longer than a sedan. Used for structure calls, hydrant work, and blocking traffic at incidents. Not intended for routine commuting.",
	},
	{
		id: "van",
		label: "Van",
		desc:
			"Full-size van with a tall roof and sliding side door. Cargo models offer a flat floor behind the front seats; passenger versions add rows of seating. Side mirrors are large to offset blind spots along the body. Crosswind and bridge gusts move the body more than a low car. Payload capacity is high but parking in compact stalls is awkward.",
	},
	{
		id: "delivery",
		label: "Delivery",
		desc:
			"Small commercial van or step-van class vehicle used for parcel routes. Low step-in height and a short nose help in stop-and-go delivery and tight loading zones. Interior is often shelved or left open for boxes; rear doors swing wide for hand trucks. Ride is tuned for durability over comfort. Daily mileage and idle hours run high compared to private use.",
	},
];

function vehicleEntryById(id) {
	for (let i = 0; i < VEHICLES.length; i++) {
		if (VEHICLES[i].id === id) return VEHICLES[i];
	}
	return null;
}

function resolveStemcityAssetUrl(path) {
	if (!path || typeof path !== "string") return "";
	const p = path.trim();
	if (/^(https?:|data:|blob:)/i.test(p)) return p;
	const base = typeof globalThis !== "undefined" && globalThis.endpointUrl ? String(globalThis.endpointUrl) : "";
	if (!base) return p.startsWith("/") ? p : "/" + p;
	const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
	const normalizedPath = p.startsWith("/") ? p : "/" + p;
	return normalizedBase + normalizedPath;
}

const VEHICLE_THUMB_ATTR_KEYS = {
	suv: ["vehicle-suv", "vehicleSuv"],
	taxi: ["vehicle-taxi", "vehicleTaxi"],
	police: ["vehicle-police", "vehiclePolice"],
	van: ["vehicle-van", "vehicleVan"],
	sportsSedan: ["vehicle-sedan-sports", "vehicleSedanSports"],
	delivery: ["vehicle-delivery", "vehicleDelivery"],
	firetruck: ["vehicle-firetruck", "vehicleFiretruck"],
};

const MAX_VEHICLE_GRID_COLS = 3;

function isAssetRef(value) {
	return (
		value &&
		typeof value === "object" &&
		typeof value.assetId === "string" &&
		typeof value.revisionId === "string"
	);
}

function pickVehicleThumbRaw(vehicleId) {
	const keys = VEHICLE_THUMB_ATTR_KEYS[vehicleId];
	if (!keys || !script.attributes) return null;
	for (let i = 0; i < keys.length; i++) {
		const v = script.attributes[keys[i]];
		if (v == null) continue;
		if (typeof v === "string") {
			if (!String(v).trim()) continue;
			return v;
		}
		if (isAssetRef(v)) return v;
	}
	return null;
}

function urlFromThumbString(s) {
	const t = String(s).trim();
	if (!t) return "";
	if (/^(https?:|data:|blob:)/i.test(t)) return t;
	return resolveStemcityAssetUrl(t);
}

function loadImageUrlFromThumbRef(raw) {
	if (raw == null) return Promise.resolve(null);
	if (typeof raw === "string") {
		const u = urlFromThumbString(raw);
		return Promise.resolve(u || null);
	}
	if (!isAssetRef(raw)) return Promise.resolve(null);
	if (script.erth && script.erth.asset && script.erth.asset.image && script.erth.asset.image.getUrl) {
		return script.erth.asset.image.getUrl(raw);
	}
	const al = gameManager && gameManager.app && gameManager.app.assetLoader;
	if (al && typeof al.getImageDataUrl === "function") {
		return al.getImageDataUrl(raw).then(function (r) {
			return r && r.url ? r.url : null;
		});
	}
	return Promise.reject(new Error("No erth.asset.image.getUrl or assetLoader.getImageDataUrl"));
}

function vehicleThumbImgElement(url, imgMinHeightPx) {
	const img = document.createElement("img");
	img.draggable = false;
	img.alt = "";
	img.decoding = "async";
	img.src = url;
	if (imgMinHeightPx != null) img.style.minHeight = sc(imgMinHeightPx) + "px";
	styleVehicleThumbnailImg(img);
	return img;
}

function mountVehicleThumb(thumbEl, vehicleId, opts) {
	const placeholderLabel = (opts && opts.placeholder) || "Preview";
	const imgMinHeightPx = opts && opts.imgMinHeightPx;
	const raw = pickVehicleThumbRaw(vehicleId);
	if (raw == null) {
		thumbEl.textContent = placeholderLabel;
		return;
	}
	if (typeof raw === "string") {
		const url = urlFromThumbString(raw);
		if (!url) {
			thumbEl.textContent = placeholderLabel;
			return;
		}
		thumbEl.appendChild(vehicleThumbImgElement(url, imgMinHeightPx));
		return;
	}
	if (isAssetRef(raw)) {
		thumbEl.textContent = "…";
		loadImageUrlFromThumbRef(raw)
			.then(function (url) {
				if (!url || !thumbEl.parentNode) return;
				thumbEl.textContent = "";
				thumbEl.appendChild(vehicleThumbImgElement(url, imgMinHeightPx));
			})
			.catch(function (e) {
				console.error("[StemCity inventory] vehicle thumb image failed", vehicleId, e);
				thumbEl.textContent = placeholderLabel;
			});
		return;
	}
	thumbEl.textContent = placeholderLabel;
}

const COL = {
	bg: "#121214",
	panel: "#1a1a1e",
	panelGlass: "rgba(26,26,30,0.88)",
	panel2: "#222228",
	sidebarHi: "#2e2e36",
	border: "#3f3f46",
	text: "#f4f4f5",
	muted: "#a1a1aa",
	green: "#4ade80",
	blue: "#3b82f6",
	tabInactive: "#71717a",
	thumbBg: "#0a0a0c",
	overlayBg: "rgba(0,0,0,0.58)",
	moneyPillBg: "#18181c",
};

// -----------------------------------------------------------------------------
// SVG icon assets (kept together for easier maintenance)
// -----------------------------------------------------------------------------
const SVG_CLOSE =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

const SVG_AIRCRAFT =
	'<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50" xml:space="preserve"><path d="m44.064 21.886 0.519 3.672c0.044 0.317 0.256 0.402 0.481 0.212l0.001 0.006 1.62 -1.181c0.669 -0.669 0.669 -1.763 0 -2.432l-0.485 -0.486c-0.464 -0.463 -1.131 -0.601 -1.72 -0.421q-0.005 0.001 -0.011 0.003c-0.017 0.005 -0.035 0.008 -0.052 0.014l0.001 0.005c-0.24 0.092 -0.391 0.334 -0.353 0.608m3.231 7.165c-0.457 -0.457 -1.114 -0.598 -1.696 -0.429 -0.317 0.047 -0.536 0.332 -0.49 0.656l0.523 3.701c0.044 0.312 0.25 0.399 0.47 0.221l0.001 0.008 1.678 -1.24c0.669 -0.668 0.669 -1.763 0 -2.432zM24.403 5.378l3.672 0.519c0.274 0.039 0.515 -0.113 0.608 -0.353l0.005 0.001c0.006 -0.017 0.009 -0.035 0.014 -0.052l0.003 -0.012c0.179 -0.589 0.042 -1.256 -0.422 -1.72l-0.486 -0.486c-0.669 -0.669 -1.763 -0.669 -2.432 0L24.185 4.896l0.006 0.001c-0.19 0.225 -0.105 0.436 0.212 0.481m-7.421 -1.049 3.701 0.523c0.323 0.046 0.608 -0.173 0.655 -0.49 0.169 -0.583 0.029 -1.239 -0.429 -1.696l-0.486 -0.486c-0.669 -0.669 -1.763 -0.669 -2.432 0l-1.239 1.678 0.007 0.001c-0.177 0.221 -0.089 0.425 0.222 0.47"/><path d="m48.501 3.054 -1.453 -1.454c-1.999 -1.999 -5.27 -1.999 -7.269 0L33.505 7.873 11.95 4.785c-0.909 -0.13 -2.182 0.295 -2.83 0.943L7.233 7.615c-0.649 0.649 -0.509 1.516 0.31 1.929l16.16 8.131 -12.261 12.261 -6.285 -0.452c-0.915 -0.065 -2.195 0.412 -2.843 1.06L0.429 32.43c-0.649 0.648 -0.551 1.588 0.219 2.088l7.515 4.881c0.77 0.5 1.809 1.538 2.308 2.306l4.91 7.547c0.5 0.768 1.44 0.867 2.089 0.218l1.886 -1.886c0.648 -0.648 1.127 -1.928 1.063 -2.843l-0.414 -5.921 12.346 -12.346 7.968 15.841c0.412 0.82 1.28 0.96 1.929 0.311l1.886 -1.887c0.648 -0.649 1.075 -1.923 0.946 -2.83l-2.992 -21.171 6.415 -6.415c1.999 -1.999 1.999 -5.27 0 -7.269m-1.54 5.491c-0.523 0.523 -0.424 -1.355 -2.45 -3.381 -1.935 -1.935 -3.718 -1.742 -3.195 -2.265 1.349 -1.349 2.835 -1.381 4.069 -0.147l1.782 1.782c1.234 1.234 1.179 2.626 -0.205 4.011"/></svg>';

const SVG_VEHICLE =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path style="stroke:#000;stroke-width:0;stroke-linecap:round;stroke-linejoin:round" d="M49.998 19.109c-.04-.754-.563-1.253-1.168-1.114l-4.421 1.011c-.457.105-.83.544-.968 1.077-1.942-2.797-5.363-7.327-7.796-8.345-.337-.138-2.433-.829-10.646-.829s-10.309.691-10.653.832c-2.428 1.016-5.847 5.544-7.789 8.341-.138-.534-.51-.972-.968-1.077l-4.421-1.011c-.603-.138-1.126.361-1.166 1.115s.418 1.477 1.022 1.615l3.921.897a5.58 5.58 0 0 0-2.252 4.485l.559 9.651a3.334 3.334 0 0 0 3.334 3.334h2.005a3.334 3.334 0 0 0 3.334-3.334l-.065-.706h26.277l-.065.706a3.334 3.334 0 0 0 3.334 3.334h2.005a3.334 3.334 0 0 0 3.334-3.334l.559-9.651a5.58 5.58 0 0 0-2.252-4.485l3.921-.897c.605-.138 1.063-.861 1.023-1.615m-34.729-5.087c.193-.063 2.212-.653 9.731-.653 7.504 0 9.53.588 9.73.653 1.455.632 3.952 3.648 6.004 6.493H9.266c2.054-2.849 4.554-5.868 6.003-6.493m14.427 19.396h-9.392a.783.783 0 1 1 0-1.565h9.392a.783.783 0 1 1 0 1.565m7.648-4.174s-1.565-.902-3.466-1.122H15.16c-1.901.22-3.466 1.122-3.466 1.122-4.361 1.118-5.546-2.46-5.546-2.46h36.743s-1.185 3.578-5.546 2.46"/></svg>';

const SVG_GUN =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path style="fill:#010002" d="M49.04 13.715v-3.569h-.206V8.879H46.57v1.267c-3.034.004-22.433.025-31.739.032l-1.229-2.544-2.397-.639v3.185h-.242c-1.317 0-3.981 1.391-5.346 3.91-.881 1.627-1.481 4.26.666 7.565l.59.905.148-1.07c.035-.252.13-.545.209-.661.08.062.265.25.544.793.007.016.704 1.578-2.376 5.38C2.058 31.125.09 41.621 0 42.137v.868h13.378v-1.176c2.385-2.678 3.843-7.926 4.674-12.156q.408.073.804.072h3.982c2.618 0 6.128-2.719 6.128-5.5a4.86 4.86 0 0 0-.642-2.408h20.713v-3.57h.962v-4.553h-.96zm-26.2 15.224h-3.982c-.241 0-.492-.034-.742-.082l.679-4.084c.64 1.277 1.555 2.158 2.743 2.621a1.4 1.4 0 0 0 .51.094c.575 0 1.102-.359 1.31-.897a1.416 1.416 0 0 0-.801-1.825c-1.198-.462-1.944-1.83-2.235-2.962h7.007c.536.711.83 1.549.83 2.441 0 2.267-3.121 4.695-5.32 4.695"/></svg>';

const SVG_AMMO =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M6.496 4.928 5.138 1.866 3.781 4.928c-.086.194-1.905 4.365-2.292 10.47h7.299C8.401 9.292 6.582 5.122 6.496 4.928M.871 18.369v2.97h8.534v-2.97Zm8.994 5.94H0v23.825h10.277V24.309ZM19.74 4.928l-1.358-3.062-1.358 3.062c-.086.194-1.905 4.365-2.292 10.47h7.299c-.387-6.106-2.206-10.276-2.292-10.47m-5.624 13.441v2.97h8.534v-2.97Zm.679 5.94h-1.547v23.825h10.271V24.309ZM32.981 4.928l-1.358-3.062-1.358 3.062c-.086.194-1.905 4.365-2.292 10.47h7.299c-.387-6.106-2.206-10.276-2.292-10.47m-5.623 13.441v2.97h8.533v-2.97Zm1.292 5.94h-2.161v23.825h10.271V24.309ZM46.222 4.928l-1.358-3.062-1.357 3.062c-.086.194-1.905 4.365-2.292 10.47h7.299c-.386-6.106-2.205-10.276-2.292-10.47m-5.624 13.441v2.97h8.534v-2.97Zm1.906 5.94h-2.775v23.825H50V24.309Z"/></svg>';

const SVG_ARMOR =
	'<svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg"><path d="m20.313 5.532-1.563 6.25-9.626 1.375L25 17.125l15.876-3.969-9.626-1.374-1.563-6.25-2.663 1.775-1.172 4.688h-1.705l-1.172-4.688zm-13.537 8.85-5.213 5.212 4.688 6.25 2.517-2.517 2.6-7.799zm36.449 0-4.591 1.148 2.6 7.799 2.516 2.515 4.688-6.25zm-30.148 1.575-1.965 5.895 1.349 5.395 11.66 6.478V18.718zm23.847 0-11.045 2.761v15.008l11.661-6.478 1.349-5.395zM14.063 30.148v5.499l10.059 2.991v-2.902zm21.875 0-10.059 5.588v2.902l10.059-2.991zm-21.875 7.377v5.507l10.059 1.437v-3.953zm21.875 0-10.059 2.991v3.953l10.059-1.437z"/></svg>';

const SVG_REMOVE =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve"><path style="fill:#d8d7da" d="M13.734 0h12.757v3.934H13.734z"/><path style="fill:#c6c5ca" d="M18.619 36.084c0-2.253.539-4.383 1.494-6.268V12.215h-5.176v33.644h5.176v-3.508a13.8 13.8 0 0 1-1.494-6.268M5.62 12.215h5.176v33.644H5.62z"/><path style="fill:#d8d7da" d="M10.796 12.215h4.14v33.644h-4.14z"/><path style="fill:#acabb1" d="M29.429 22.517a14 14 0 0 1 3.106-.35q1.056.001 2.07.154V12.215h-5.176zm-9.317-10.302v17.601a14 14 0 0 1 5.176-5.608V12.215zm0 33.644h2.528a14 14 0 0 1-2.528-3.508z"/><path style="fill:#c6c5ca" d="M25.288 12.215v11.992a13.8 13.8 0 0 1 4.141-1.69V12.215z"/><path style="fill:#787680" d="M20.112 3.934h16.563v8.281H20.112z"/><path style="fill:#898890" d="M3.549 3.934h16.563v8.281H3.549z"/><path style="fill:#ffda44" d="m32.535 39.012-3.046 3.046-2.928-2.928 3.046-3.046-3.046-3.046 2.928-2.928 3.046 3.046V22.168a14 14 0 0 0-3.106.35 13.8 13.8 0 0 0-4.141 1.69 14 14 0 0 0-5.176 5.608c-.955 1.885-1.494 4.014-1.494 6.268s.539 4.383 1.494 6.268a14 14 0 0 0 2.528 3.507A13.87 13.87 0 0 0 32.534 50z"/><path style="fill:#ffcd00" d="M34.605 22.322a14 14 0 0 0-2.07-.154v10.988l3.046-3.046 2.928 2.928-3.046 3.046 3.046 3.046-2.928 2.928-3.046-3.046V50c7.673 0 13.916-6.243 13.916-13.916 0-6.97-5.151-12.759-11.846-13.762"/><path style="fill:#2488ff" d="m26.56 33.038 3.047 3.046-3.047 3.046 2.929 2.928 3.046-3.046 3.046 3.046 2.928-2.928-3.046-3.046 3.046-3.046-2.928-2.928-3.046 3.046-3.046-3.046Z"/></svg>';


const THUMB_ZOOM = 0.7;

function styleVehicleThumbnailImg(img) {
	img.style.width = "100%";
	img.style.height = "100%";
	img.style.objectFit = "cover";
	img.style.objectPosition = "center";
	img.style.display = "block";
	img.style.transform = "scale(" + THUMB_ZOOM + ")";
	img.style.transformOrigin = "center center";
}

// -----------------------------------------------------------------------------
// Runtime state
// -----------------------------------------------------------------------------
let gameManager = null;
let uiScale = 0.72;
let toggleKeyCode = "Tab";

let domRoot = null;
let elLevel = null;
let elMoney = null;
let elContent = null;
let elTabShop = null;
let elTabGarage = null;
let elTabInv = null;

let mainTab = MAIN_TABS.SHOP;
let shopCategory = SHOP_CATS.CARS;
let viewMode = "list";
let detailContext = "shop";
let selectedVehicleId = null;
let isOpen = false;

let keyListenerBound = false;
let eventTokens = [];
let loginWaitTokens = [];
let mounted = false;
let domMode = false;

let lastLevel = null;
let lastMoney = null;
let spawnGateNextAllowedByVehicleId = {};
let spawnButtonEls = [];
let ownedVehicleIdSet = new Set();
let ownedInventoryItemIdsByVehicleId = {};
let inventorySyncInFlight = false;

const INVENTORY_ITEM_PREFIX = "vehicle:";

// -----------------------------------------------------------------------------
// Common helpers and transport
// -----------------------------------------------------------------------------
function sc(n) {
	return Math.max(1, Math.round(Number(n) * uiScale));
}

function getSendWs() {
	if (gameManager?.player?.userData?.sendWsMessage) return gameManager.player.userData.sendWsMessage;
	if (typeof globalThis !== "undefined" && globalThis.sendWsMessage) return globalThis.sendWsMessage;
	return null;
}

function sendWs(action, payload, cb) {
	const send = getSendWs();
	if (!send) {
		if (cb) cb({ success: false });
		return;
	}
	send(action, payload || {}, cb || function () {});
}

function inventoryItemIdFromVehicleId(vehicleId) {
	return INVENTORY_ITEM_PREFIX + String(vehicleId || "").trim();
}

function vehicleIdFromInventoryItemId(itemId) {
	if (typeof itemId !== "string") return null;
	if (!itemId.startsWith(INVENTORY_ITEM_PREFIX)) return null;
	const id = itemId.slice(INVENTORY_ITEM_PREFIX.length).trim();
	return id || null;
}

function parseOwnedVehiclesFromInventoryData(data) {
	const out = new Set();
	const inventoryIdsByVehicleId = {};
	if (!data || typeof data !== "object")
		return { ownedVehicleIds: out, inventoryItemIdsByVehicleId: inventoryIdsByVehicleId };
	const buckets = [];
	if (Array.isArray(data.items)) buckets.push(data.items);
	if (Array.isArray(data.inventory)) buckets.push(data.inventory);
	if (data.inventory && Array.isArray(data.inventory.content)) buckets.push(data.inventory.content);
	if (Array.isArray(data.content)) buckets.push(data.content);
	if (data.backpack && Array.isArray(data.backpack.items)) buckets.push(data.backpack.items);
	for (let i = 0; i < buckets.length; i++) {
		const arr = buckets[i];
		for (let j = 0; j < arr.length; j++) {
			const row = arr[j];
			if (!row || typeof row !== "object") continue;
			const itemId = row.itemId || row.id || row.itemDefId;
			const qtyRaw = row.quantity != null ? row.quantity : row.qty != null ? row.qty : 1;
			const qty = Number(qtyRaw);
			if (qty <= 0) continue;
			const vehicleId = vehicleIdFromInventoryItemId(String(itemId || ""));
			if (vehicleId && vehicleEntryById(vehicleId)) {
				out.add(vehicleId);
				const invId = row.inventoryItemId != null ? String(row.inventoryItemId) : null;
				if (invId) {
					if (!inventoryIdsByVehicleId[vehicleId]) inventoryIdsByVehicleId[vehicleId] = [];
					inventoryIdsByVehicleId[vehicleId].push(invId);
				}
			}
		}
	}
	return { ownedVehicleIds: out, inventoryItemIdsByVehicleId: inventoryIdsByVehicleId };
}

function ownsVehicle(vehicleId) {
	return ownedVehicleIdSet.has(String(vehicleId || ""));
}

function replaceOwnedVehicles(nextSet) {
	ownedVehicleIdSet = nextSet instanceof Set ? nextSet : new Set();
	if (typeof globalThis !== "undefined") globalThis.__stemcityOwnedVehicleIds = ownedVehicleIdSet;
}

/**
 * Centralized ws wrapper for inventory calls.
 * Keeps API calls consistent and easy to instrument/debug.
 */
function inventoryApi(action, payload, cb) {
	const reqPayload = payload || {};
	sendWs(action, reqPayload, function (resp) {
		if (cb) cb(resp);
	});
}

/**
 * Syncs owned garage vehicles from InventoryModule response.
 * Keeps both quick ownership set and inventoryItemId lookup map for removals.
 */
function syncInventoryOwnedVehicles(done) {
	if (inventorySyncInFlight) return;
	inventorySyncInFlight = true;
	inventoryApi("api:inventoryModule:get", {}, function (resp) {
		inventorySyncInFlight = false;
		let next = new Set();
		let mapByVehicle = {};
		if (resp && resp.success && resp.data) {
			const parsed = parseOwnedVehiclesFromInventoryData(resp.data);
			next = parsed.ownedVehicleIds;
			mapByVehicle = parsed.inventoryItemIdsByVehicleId;
		}
		replaceOwnedVehicles(next);
		ownedInventoryItemIdsByVehicleId = mapByVehicle;
		if (domMode) renderBody();
		if (done) done(resp);
	});
}

function buyVehicleForFree(vehicleId) {
	if (!vehicleId || ownsVehicle(vehicleId)) return;
	inventoryApi(
		"api:inventoryModule:addItems",
		{
			items: [
				{
					itemId: inventoryItemIdFromVehicleId(vehicleId),
					itemType: "vehicle",
					quantity: 1,
					metadata: { source: "stemcity-free-shop", vehicleId: vehicleId },
				},
			],
		},
		function (resp) {
			if (resp && resp.success) {
				showInventoryStatusToast("Vehicle added to garage.", "success");
				syncInventoryOwnedVehicles();
				return;
			}
			const msg = (resp && (resp.message || resp.code)) || "Failed to add vehicle.";
			showInventoryStatusToast(msg, "error");
		},
	);
}

/**
 * Removes one owned vehicle by using inventoryItemId (backend-required key).
 */
function removeVehicleFromGarage(vehicleId) {
	if (!vehicleId || !ownsVehicle(vehicleId)) return;
	const inventoryItemIds = ownedInventoryItemIdsByVehicleId[vehicleId] || [];
	if (!inventoryItemIds.length) {
		showInventoryStatusToast("Could not find vehicle item in inventory content.", "error");
		return;
	}
	inventoryApi("api:inventoryModule:removeItems", { inventoryItemIds: [inventoryItemIds[0]] }, function (resp) {
		if (resp && resp.success) {
			showInventoryStatusToast("Vehicle removed from garage.", "success");
			syncInventoryOwnedVehicles();
			return;
		}
		const msg = (resp && (resp.message || resp.code)) || "Failed to remove vehicle.";
		showInventoryStatusToast(msg, "error");
	});
}

function showInventoryStatusToast(message, type) {
	if (typeof document === "undefined" || !document.body) return;
	const ok = type === "success";
	const host = domRoot && isOpen ? domRoot : document.body;
	const toast = makeEl("div", null, {
		position: host === domRoot ? "absolute" : "fixed",
		left: "50%",
		top: "50%",
		transform: "translate(-50%, -50%)",
		zIndex: "7000",
		padding: sc(10) + "px " + sc(12) + "px",
		borderRadius: sc(8) + "px",
		background: ok ? "#14532d" : "#7f1d1d",
		border: ok ? "1px solid #166534" : "1px solid #991b1b",
		color: "#fafafa",
		fontSize: sc(12) + "px",
		fontWeight: "700",
		boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
		maxWidth: sc(320) + "px",
		textAlign: "center",
	});
	toast.textContent = String(message || "");
	host.appendChild(toast);
	setTimeout(function () {
		if (!toast.parentNode) return;
		toast.parentNode.removeChild(toast);
	}, 2200);
}

function getSessionUser() {
	return typeof globalThis !== "undefined" && globalThis.sessionUser ? globalThis.sessionUser : null;
}

function hasEstablishedSession() {
	const u = getSessionUser();
	return !!(u && u._id);
}

function clearLoginWaiters() {
	if (typeof EventBus === "undefined" || !EventBus.instance) {
		loginWaitTokens = [];
		return;
	}
	loginWaitTokens.forEach(function (t) {
		try {
			EventBus.instance.unsubscribe(t);
		} catch (_e) {}
	});
	loginWaitTokens = [];
}

function formatMoney(n) {
	if (n == null || Number.isNaN(Number(n))) return "—";
	return "$" + Number(n).toLocaleString("en-US");
}

function pickCurrency(data) {
	if (!data) return null;
	if (data.playcoins != null) return data.playcoins;
	if (data.playcoin != null) return data.playcoin;
	if (data.currency != null) return data.currency;
	return null;
}

function emitInventoryModal(open) {
	const v = !!open;
	if (typeof globalThis !== "undefined") globalThis.__stemcityInventoryIsOpen = v;
	if (typeof EventBus === "undefined" || !EventBus.instance || !EventBus.instance.send) return;
	try {
		EventBus.instance.send(STEMCITY_INVENTORY_MODAL, { open: v });
	} catch (_e) {}
}

function refreshPlayerEconomy() {
	const user = getSessionUser();
	const send = getSendWs();
	if (!send) {
		updatePlayerInfoDisplay(null, null);
		return;
	}
	if (user && user.email) {
		send(
			"api:user:getByEmail",
			{
				email: user.email,
				username: user.name || user.username || "",
				isGuest: !!user.isGuest,
			},
			function (resp) {
				const coins = resp && resp.success && resp.data ? pickCurrency(resp.data) : null;
				fetchLevel(coins);
			},
		);
	} else {
		fetchLevel(null);
	}
}

function fetchLevel(currencyFallback) {
	const gameId = script.attributes && script.attributes.stemcityGameId;
	const payload = gameId ? { gameId: String(gameId) } : {};
	sendWs("api:gameProgress:get", payload, function (resp) {
		let level = null;
		if (resp && resp.success && resp.data) {
			const d = resp.data;
			if (d.level != null) level = d.level;
			else if (d.metadata && d.metadata.level != null) level = d.metadata.level;
		}
		updatePlayerInfoDisplay(level, currencyFallback);
	});
}

function updatePlayerInfoDisplay(level, money) {
	lastLevel = level;
	lastMoney = money;
	if (elLevel) elLevel.textContent = level != null ? "Lvl " + String(level) : "Lvl —";
	if (elMoney) elMoney.textContent = formatMoney(money);
}

function isSpawnCoolingDown(vehicleId) {
	if (!vehicleId) return false;
	const until = spawnGateNextAllowedByVehicleId[vehicleId] || 0;
	return Date.now() < until;
}

function refreshSpawnCooldownUI() {
	const now = Date.now();
	for (let i = 0; i < spawnButtonEls.length; i++) {
		const r = spawnButtonEls[i];
		const vid = r.vehicleId;
		const until = vid ? spawnGateNextAllowedByVehicleId[vid] || 0 : 0;
		const rem = Math.max(0, until - now);
		const showCd = rem > 0;
		const sec = Math.max(1, Math.ceil(rem / 1000));
		const idleLabel = r.spawnLabelIdle != null ? r.spawnLabelIdle : "Spawn";
		if (r.labelEl) r.labelEl.textContent = showCd ? String(sec) + "s" : idleLabel;
		if (r.btnEl) {
			r.btnEl.style.opacity = showCd ? "0.48" : "1";
			r.btnEl.style.cursor = showCd ? "default" : "pointer";
		}
	}
}

function spawnVehicle(vehicleId) {
	if (typeof EventBus !== "undefined" && EventBus.instance) {
		EventBus.instance.send(STEMCITY_SPAWN, { vehicleId: vehicleId });
	}
}

function setMainTab(t) {
	mainTab = t;
	viewMode = "list";
	selectedVehicleId = null;
	syncTabStyles();
	renderBody();
}

function setShopCategory(c) {
	shopCategory = c;
	viewMode = "list";
	renderBody();
}

function openVehicleDetail(vehicleId, ctx) {
	selectedVehicleId = vehicleId;
	detailContext = ctx;
	viewMode = "detail";
	renderBody();
}

function closeDetail() {
	viewMode = "list";
	selectedVehicleId = null;
	renderBody();
}

function syncTabStyles() {
	const active = function (el, on) {
		if (!el) return;
		el.style.fontWeight = on ? "bold" : "500";
		el.style.color = on ? COL.text : COL.tabInactive;
	};
	if (elTabShop) active(elTabShop, mainTab === MAIN_TABS.SHOP);
	if (elTabGarage) active(elTabGarage, mainTab === MAIN_TABS.GARAGE);
	if (elTabInv) active(elTabInv, mainTab === MAIN_TABS.INVENTORY);
}

function makeEl(tag, className, style, text) {
	const e = document.createElement(tag);
	if (className) e.className = className;
	if (style) Object.assign(e.style, style);
	if (text != null) e.textContent = text;
	return e;
}

function makeCategoryIcon(svgSrc, active) {
	const wrap = makeEl("span", null, {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		width: sc(22) + "px",
		height: sc(22) + "px",
		flexShrink: "0",
		color: active ? "#111111" : "#c7c7cc",
	});
	wrap.innerHTML = svgSrc || SVG_VEHICLE;
	const svg = wrap.querySelector("svg");
	if (svg) {
		svg.style.width = "100%";
		svg.style.height = "100%";
		svg.style.display = "block";
		svg.setAttribute("aria-hidden", "true");

		const nodes = svg.querySelectorAll("path,circle,ellipse,rect,polygon,polyline,line,g");
		for (let i = 0; i < nodes.length; i++) {
			const n = nodes[i];
			const fillAttr = (n.getAttribute("fill") || "").trim().toLowerCase();
			const strokeAttr = (n.getAttribute("stroke") || "").trim().toLowerCase();
			let styleText = n.getAttribute("style") || "";
			const styleLower = styleText.toLowerCase();

			const fillIsNone = fillAttr === "none" || styleLower.includes("fill:none");
			const strokeIsNone = strokeAttr === "none" || styleLower.includes("stroke:none");

			// Strip baked fills/strokes from inline style so currentColor can win.
			styleText = styleText
				.replace(/(^|;)\s*fill\s*:[^;]*/gi, "")
				.replace(/(^|;)\s*stroke\s*:[^;]*/gi, "")
				.replace(/^;+|;+$/g, "");
			if (styleText) n.setAttribute("style", styleText);
			else n.removeAttribute("style");

			if (fillIsNone) {
				n.style.setProperty("fill", "none", "important");
				n.setAttribute("fill", "none");
			} else {
				n.style.setProperty("fill", "currentColor", "important");
				n.setAttribute("fill", "currentColor");
			}

			if (strokeIsNone) {
				n.style.setProperty("stroke", "none", "important");
				n.setAttribute("stroke", "none");
			} else {
				n.style.setProperty("stroke", "currentColor", "important");
				n.setAttribute("stroke", "currentColor");
			}
		}
	}
	return wrap;
}

function getLoadoutSlotCount() {
	const raw = typeof globalThis !== "undefined" ? Number(globalThis.__stemcityHotbarSlotCount) : NaN;
	if (Number.isFinite(raw)) return Math.max(1, Math.min(10, Math.floor(raw)));
	return 5;
}

// -----------------------------------------------------------------------------
// Renderers (list/detail routing and tab content)
// -----------------------------------------------------------------------------
function renderBody() {
	if (!elContent) return;
	spawnButtonEls = [];
	elContent.innerHTML = "";

	if (viewMode === "detail" && selectedVehicleId) {
		renderDetail(elContent);
		refreshSpawnCooldownUI();
		return;
	}

	if (mainTab === MAIN_TABS.SHOP) {
		renderShop(elContent);
	} else if (mainTab === MAIN_TABS.GARAGE) {
		renderGarage(elContent);
	} else {
		renderInventoryPlaceholder(elContent);
	}
	refreshSpawnCooldownUI();
}

function renderShop(parent) {
	const row = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		width: "100%",
		height: "100%",
		minHeight: "0",
		flex: "1",
		gap: "0",
	});

	const side = makeEl("div", null, {
		width: sc(214) + "px",
		flexShrink: "0",
		display: "flex",
		flexDirection: "column",
		gap: sc(14) + "px",
		paddingRight: sc(14) + "px",
	});

	const mkCat = function (label, cat) {
		const active = shopCategory === cat;
		const b = makeEl("button", null, {
			display: "flex",
			flexDirection: "row",
			alignItems: "center",
			gap: sc(14) + "px",
			padding: sc(16) + "px",
			paddingLeft: sc(18) + "px",
			borderRadius: sc(12) + "px",
			border: "none",
			cursor: "pointer",
			background: active ? COL.sidebarHi : COL.bg,
			color: active ? COL.text : COL.muted,
			fontSize: sc(18) + "px",
			fontWeight: active ? "bold" : "600",
			textAlign: "left",
		});
		b.type = "button";
		const iconByCat = {
			[SHOP_CATS.WEAPONS]: SVG_GUN,
			[SHOP_CATS.AMMO]: SVG_AMMO,
			[SHOP_CATS.ARMOR]: SVG_ARMOR,
			[SHOP_CATS.CARS]: SVG_VEHICLE,
			[SHOP_CATS.AIRCRAFT]: SVG_AIRCRAFT,
		};
		b.appendChild(makeCategoryIcon(iconByCat[cat] || SVG_VEHICLE, active));
		b.appendChild(makeEl("span", null, {}, label));
		b.addEventListener("click", function () {
			setShopCategory(cat);
		});
		return b;
	};

	side.appendChild(mkCat("Weapons", SHOP_CATS.WEAPONS));
	side.appendChild(mkCat("Ammo", SHOP_CATS.AMMO));
	side.appendChild(mkCat("Armor", SHOP_CATS.ARMOR));
	side.appendChild(mkCat("Cars", SHOP_CATS.CARS));
	side.appendChild(mkCat("Aircraft", SHOP_CATS.AIRCRAFT));

	const main = makeEl("div", null, {
		flex: "1",
		minWidth: "0",
		minHeight: "0",
		display: "flex",
		flexDirection: "column",
	});

	if (shopCategory === SHOP_CATS.CARS) {
		const scroll = makeEl("div", null, {
			overflow: "auto",
			flex: "1",
			minHeight: "0",
			width: "100%",
		});
		scroll.appendChild(vehicleGridEl("shop"));
		main.appendChild(scroll);
	} else if (shopCategory === SHOP_CATS.AIRCRAFT) {
		main.appendChild(emptyPane("No aircraft available yet."));
	} else {
		main.appendChild(emptyPane("No items in this category yet."));
	}

	row.appendChild(side);
	row.appendChild(main);
	parent.appendChild(row);
}

function emptyPane(msg) {
	const w = makeEl("div", null, {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		padding: sc(32) + "px",
		minHeight: sc(220) + "px",
		width: "100%",
		color: COL.muted,
		fontSize: sc(18) + "px",
	}, msg);
	return w;
}

function vehicleCardEl(veh, mode) {
	const isGarage = mode === "garage";
	const card = makeEl("div", null, {
		width: "100%",
		minWidth: "0",
		maxWidth: "100%",
		boxSizing: "border-box",
		display: "flex",
		flexDirection: "column",
		background: "transparent",
		borderRadius: sc(11) + "px",
		border: "1px solid " + COL.border,
		overflow: "hidden",
		cursor: "pointer",
	});

	card.addEventListener("click", function (e) {
		if (e.target.closest && e.target.closest("button")) return;
		openVehicleDetail(veh.id, isGarage ? "garage" : "shop");
	});

	const thumb = makeEl("div", null, {
		width: "100%",
		aspectRatio: "1 / 0.92",
		background: COL.thumbBg,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		color: COL.muted,
		fontSize: sc(11) + "px",
		overflow: "hidden",
		flexShrink: "0",
	});
	mountVehicleThumb(thumb, veh.id, { placeholder: "Preview" });
	card.appendChild(thumb);

	const foot = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: sc(10) + "px",
		paddingTop: sc(8) + "px",
		width: "100%",
		boxSizing: "border-box",
	});

	foot.appendChild(
		makeEl("span", null, { fontSize: sc(13) + "px", fontWeight: "600", color: COL.text }, veh.label),
	);

	if (isGarage) {
		const controls = makeEl("div", null, {
			display: "flex",
			flexDirection: "row",
			alignItems: "center",
			gap: sc(8) + "px",
		});
		const removeBtn = makeRemoveButton();
		removeBtn.addEventListener("click", function (ev) {
			ev.stopPropagation();
			removeVehicleFromGarage(veh.id);
		});
		controls.appendChild(removeBtn);
		const btn = makeEl("button", null, {
			padding: sc(8) + "px " + sc(14) + "px",
			borderRadius: sc(8) + "px",
			border: "none",
			background: COL.blue,
			color: "#fff",
			fontSize: sc(17) + "px",
			fontWeight: "bold",
			cursor: "pointer",
			whiteSpace: "nowrap",
		});
		btn.type = "button";
		const lbl = makeEl("span", null, {}, "SPAWN");
		btn.appendChild(lbl);
		btn.addEventListener("click", function (ev) {
			ev.stopPropagation();
			if (isSpawnCoolingDown(veh.id)) return;
			spawnVehicle(veh.id);
		});
		spawnButtonEls.push({ btnEl: btn, labelEl: lbl, vehicleId: veh.id, spawnLabelIdle: "SPAWN" });
		controls.appendChild(btn);
		foot.appendChild(controls);
	} else {
		const owned = ownsVehicle(veh.id);
		const cta = makeEl("button", null, {
			padding: sc(6) + "px " + sc(10) + "px",
			borderRadius: sc(20) + "px",
			background: owned ? "#27272a" : "#0f1f14",
			border: owned ? "1px solid #3f3f46" : "1px solid #166534",
			color: owned ? "#a1a1aa" : COL.green,
			fontSize: Math.max(9, sc(10)) + "px",
			fontWeight: "bold",
			textAlign: "center",
			lineHeight: "1.2",
			whiteSpace: "nowrap",
			cursor: owned ? "default" : "pointer",
			opacity: owned ? "0.8" : "1",
		});
		cta.type = "button";
		cta.disabled = owned;
		cta.textContent = owned ? "Owned" : "Get it for free";
		cta.addEventListener("click", function (ev) {
			ev.stopPropagation();
			if (owned) return;
			buyVehicleForFree(veh.id);
		});
		foot.appendChild(cta);
	}

	card.appendChild(foot);
	return card;
}

function vehicleGridEl(mode) {
	const grid = makeEl("div", null, {
		display: "grid",
		gridTemplateColumns: "repeat(" + MAX_VEHICLE_GRID_COLS + ", minmax(0, 1fr))",
		gap: sc(12) + "px",
		width: "100%",
		boxSizing: "border-box",
		alignContent: "start",
	});
	const source = mode === "garage" ? VEHICLES.filter(function (v) { return ownsVehicle(v.id); }) : VEHICLES;
	for (let i = 0; i < source.length; i++) {
		grid.appendChild(vehicleCardEl(source[i], mode));
	}
	if (mode === "garage" && source.length === 0) {
		const empty = emptyPane("No vehicles in your garage yet. Get one from Shop.");
		empty.style.gridColumn = "1 / -1";
		empty.style.minHeight = sc(300) + "px";
		grid.appendChild(empty);
	}
	return grid;
}

function renderGarage(parent) {
	const row = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		width: "100%",
		height: "100%",
		minHeight: "0",
		flex: "1",
	});

	const side = makeEl("div", null, {
		width: sc(214) + "px",
		flexShrink: "0",
		display: "flex",
		flexDirection: "column",
		gap: sc(14) + "px",
		paddingRight: sc(14) + "px",
	});

	const cars = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: sc(16) + "px",
		paddingLeft: sc(18) + "px",
		borderRadius: sc(12) + "px",
		background: COL.sidebarHi,
	});
	const carsLeft = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: sc(10) + "px",
	});
	carsLeft.appendChild(makeCategoryIcon(SVG_VEHICLE, true));
	carsLeft.appendChild(makeEl("span", null, { color: COL.text, fontWeight: "bold", fontSize: sc(18) + "px" }, "Cars"));
	cars.appendChild(carsLeft);
	cars.appendChild(
		makeEl("span", null, { color: COL.muted, fontSize: sc(15) + "px" }, String(ownedVehicleIdSet.size)),
	);
	side.appendChild(cars);

	const air = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: sc(16) + "px",
		paddingLeft: sc(18) + "px",
		borderRadius: sc(12) + "px",
		background: COL.bg,
	});
	const airLeft = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: sc(10) + "px",
	});
	airLeft.appendChild(makeCategoryIcon(SVG_AIRCRAFT, false));
	airLeft.appendChild(makeEl("span", null, { color: COL.muted, fontWeight: "600", fontSize: sc(18) + "px" }, "Aircraft"));
	air.appendChild(airLeft);
	air.appendChild(makeEl("span", null, { color: COL.muted, fontSize: sc(15) + "px" }, "0"));
	side.appendChild(air);

	const main = makeEl("div", null, {
		flex: "1",
		minWidth: "0",
		minHeight: "0",
		overflow: "auto",
	});
	main.appendChild(vehicleGridEl("garage"));

	row.appendChild(side);
	row.appendChild(main);
	parent.appendChild(row);
}

function renderInventoryPlaceholder(parent) {
	const wrap = makeEl("div", null, {
		display: "flex",
		flexDirection: "column",
		gap: sc(14) + "px",
		width: "100%",
		height: "100%",
		minHeight: "0",
		flex: "1",
		overflow: "auto",
	});

	const body = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		gap: sc(24) + "px",
		width: "100%",
		minHeight: "0",
		flex: "1",
		alignItems: "flex-start",
	});

	const loadout = makeEl("div", null, {
		width: sc(360) + "px",
		flexShrink: "0",
		display: "flex",
		flexDirection: "column",
		gap: sc(10) + "px",
	});
	loadout.appendChild(makeEl("div", null, { fontSize: sc(14) + "px", color: COL.muted, fontWeight: "bold" }, "LOADOUT"));
	const loadGrid = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		flexWrap: "wrap",
		gap: sc(8) + "px",
		width: "100%",
	});
	for (let i = 0; i < getLoadoutSlotCount(); i++) {
		loadGrid.appendChild(invSlotEl(72, null));
	}
	loadout.appendChild(loadGrid);

	const backpack = makeEl("div", null, {
		display: "flex",
		flexDirection: "column",
		flex: "1",
		minWidth: "0",
		gap: sc(8) + "px",
	});
	const bpHead = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		width: "100%",
	});
	bpHead.appendChild(makeEl("span", null, { fontSize: sc(14) + "px", color: COL.muted, fontWeight: "bold" }, "BACKPACK"));
	bpHead.appendChild(makeEl("span", null, { fontSize: sc(14) + "px", color: COL.muted, fontWeight: "600" }, "0 / 24"));
	backpack.appendChild(bpHead);

	const bpGrid = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		flexWrap: "wrap",
		gap: sc(6) + "px",
		width: "100%",
	});
	for (let i = 0; i < 24; i++) {
		bpGrid.appendChild(invSlotEl(52, null));
	}
	backpack.appendChild(bpGrid);

	body.appendChild(loadout);
	body.appendChild(backpack);
	wrap.appendChild(body);
	parent.appendChild(wrap);
}

function invSlotEl(sizePx, label) {
	const s = sc(sizePx);
	const slot = makeEl("div", null, {
		width: s + "px",
		height: s + "px",
		borderRadius: sc(8) + "px",
		background: "#18181b",
		border: "1px solid " + COL.border,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		color: COL.muted,
		fontSize: Math.max(9, sc(11)) + "px",
		fontWeight: "bold",
	});
	if (label != null) slot.textContent = String(label);
	return slot;
}

function renderDetail(parent) {
	const veh = vehicleEntryById(selectedVehicleId);
	const title = veh ? veh.label : selectedVehicleId;
	const blurb = veh && veh.desc ? String(veh.desc) : "No description on file for this vehicle.";

	const wrap = makeEl("div", null, {
		display: "flex",
		flexDirection: "column",
		width: "100%",
		minHeight: "0",
		flex: "1",
		gap: sc(12) + "px",
	});

	const head = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-start",
		width: "100%",
	});

	const backBtn = makeEl("button", null, {
		border: "none",
		background: "transparent",
		color: COL.blue,
		fontSize: sc(13) + "px",
		fontWeight: "600",
		cursor: "pointer",
		padding: sc(4) + "px",
	});
	backBtn.type = "button";
	backBtn.textContent = "← Back";
	backBtn.addEventListener("click", closeDetail);
	head.appendChild(backBtn);

	wrap.appendChild(head);

	const body = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "stretch",
		gap: sc(18) + "px",
		flex: "1",
		minHeight: "0",
		overflow: "auto",
	});

	const thumb = makeEl("div", null, {
		flex: "0 0 56%",
		width: "56%",
		maxWidth: "56%",
		minWidth: "0",
		minHeight: sc(240) + "px",
		alignSelf: "stretch",
		background: "#0f0f10",
		borderRadius: sc(12) + "px",
		border: "1px solid " + COL.border,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		color: COL.muted,
		fontSize: sc(12) + "px",
		overflow: "hidden",
	});
	if (veh) mountVehicleThumb(thumb, veh.id, { placeholder: "Thumbnail", imgMinHeightPx: 260 });
	body.appendChild(thumb);

	const meta = makeEl("div", null, {
		display: "flex",
		flexDirection: "column",
		flex: "1",
		minWidth: "0",
		gap: sc(12) + "px",
		padding: sc(14) + "px " + sc(16) + "px",
		background: COL.panel2,
		borderRadius: sc(12) + "px",
		border: "1px solid " + COL.border,
		boxSizing: "border-box",
	});

	meta.appendChild(
		makeEl("div", null, { fontSize: sc(22) + "px", fontWeight: "800", color: COL.text, lineHeight: "1.15" }, title),
	);
	meta.appendChild(
		makeEl("div", null, {
			fontSize: sc(13) + "px",
			color: COL.muted,
			lineHeight: "1.5",
			flex: "1",
		}, blurb),
	);

	const ctaWrap = makeEl("div", null, {
		width: "100%",
		marginTop: "auto",
		paddingTop: sc(8) + "px",
	});

	const ctaBase = {
		width: "100%",
		boxSizing: "border-box",
		padding: sc(16) + "px " + sc(22) + "px",
		borderRadius: sc(12) + "px",
		fontSize: sc(16) + "px",
		fontWeight: "bold",
		cursor: "pointer",
		textAlign: "center",
	};

	if (detailContext === "garage") {
		const removeWrap = makeEl("div", null, { width: "100%", paddingBottom: sc(8) + "px" });
		const removeBtn = makeRemoveButton();
		removeBtn.style.width = "100%";
		removeBtn.style.boxSizing = "border-box";
		removeBtn.style.justifyContent = "center";
		removeBtn.style.padding = ctaBase.padding;
		removeBtn.style.borderRadius = ctaBase.borderRadius;
		removeBtn.style.fontSize = ctaBase.fontSize;
		removeBtn.addEventListener("click", function () {
			if (!selectedVehicleId) return;
			removeVehicleFromGarage(selectedVehicleId);
			closeDetail();
		});
		removeWrap.appendChild(removeBtn);
		ctaWrap.appendChild(removeWrap);

		const btn = makeEl(
			"button",
			null,
			Object.assign({}, ctaBase, {
				border: "none",
				background: COL.blue,
				color: "#fff",
			}),
		);
		btn.type = "button";
		const lbl = makeEl("span", null, {}, "SPAWN");
		btn.appendChild(lbl);
		btn.addEventListener("click", function () {
			if (isSpawnCoolingDown(selectedVehicleId)) return;
			if (selectedVehicleId) spawnVehicle(selectedVehicleId);
		});
		spawnButtonEls.push({
			btnEl: btn,
			labelEl: lbl,
			vehicleId: selectedVehicleId,
			spawnLabelIdle: "SPAWN",
		});
		ctaWrap.appendChild(btn);
	} else {
		const owned = ownsVehicle(selectedVehicleId);
		const freeBtn = makeEl(
			"button",
			null,
			Object.assign({}, ctaBase, {
				border: "none",
				background: "#166534",
				color: "#ecfdf5",
				boxShadow: "0 2px 0 rgba(0,0,0,0.35)",
			}),
		);
		freeBtn.type = "button";
		freeBtn.textContent = owned ? "Owned" : "Get it for free";
		freeBtn.disabled = owned;
		if (owned) {
			freeBtn.style.background = "#27272a";
			freeBtn.style.color = "#a1a1aa";
			freeBtn.style.cursor = "default";
			freeBtn.style.boxShadow = "none";
		}
		freeBtn.addEventListener("click", function () {
			if (owned || !selectedVehicleId) return;
			buyVehicleForFree(selectedVehicleId);
		});
		ctaWrap.appendChild(freeBtn);
	}

	meta.appendChild(ctaWrap);

	body.appendChild(meta);
	wrap.appendChild(body);
	parent.appendChild(wrap);
}

// -----------------------------------------------------------------------------
// Modal UI construction and visibility toggles
// -----------------------------------------------------------------------------
function buildDom() {
	if (domRoot) return;

	const vh = typeof window !== "undefined" ? window.innerHeight : 720;
	const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
	const margin = sc(24);
	const MODAL_H_OVER_W = 1.1;
	const WIDTH_MUL = 1.1;
	const HEIGHT_MUL = 0.7;
	let baseW = Math.min(784, vw * 0.744, vw - margin);
	let modalWNum = Math.min(baseW * WIDTH_MUL, vw - margin);
	let modalHNum = modalWNum * MODAL_H_OVER_W * HEIGHT_MUL;
	if (modalHNum > vh - margin) {
		modalHNum = vh - margin;
		modalWNum = Math.min(modalHNum / (MODAL_H_OVER_W * HEIGHT_MUL), vw - margin);
	}
	const modalW = modalWNum + "px";
	const modalH = modalHNum + "px";

	domRoot = makeEl("div", "stemcity-inv-root", {
		position: "fixed",
		left: "0",
		top: "0",
		right: "0",
		bottom: "0",
		zIndex: "6000",
		display: "none",
		alignItems: "center",
		justifyContent: "center",
		fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
	});

	const backdrop = makeEl("div", null, {
		position: "absolute",
		inset: "0",
		background: COL.overlayBg,
	});
	backdrop.addEventListener("click", closeModal);

	const modal = makeEl("div", null, {
		position: "relative",
		display: "flex",
		flexDirection: "column",
		boxSizing: "border-box",
		width: modalW,
		minWidth: modalW,
		maxWidth: modalW,
		height: modalH,
		minHeight: modalH,
		maxHeight: modalH,
		flexShrink: "0",
		alignSelf: "center",
		padding: sc(22) + "px",
		background: COL.panelGlass,
		borderRadius: sc(14) + "px",
		border: "1px solid " + COL.border,
		zIndex: "1",
		overflow: "hidden",
	});
	modal.addEventListener("click", function (e) {
		e.stopPropagation();
	});

	const top = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		width: "100%",
		marginBottom: sc(6) + "px",
		flexShrink: "0",
	});

	const leftTop = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: sc(26) + "px",
		flex: "1",
	});

	function mainTabButton(label, tabId) {
		const b = makeEl("button", null, {
			border: "none",
			background: "transparent",
			fontSize: sc(24) + "px",
			cursor: "pointer",
			padding: "0 0 " + sc(4) + "px 0",
		});
		b.type = "button";
		b.textContent = label;
		b.addEventListener("click", function () {
			setMainTab(tabId);
		});
		return b;
	}

	elTabShop = mainTabButton("Shop", MAIN_TABS.SHOP);
	elTabGarage = mainTabButton("Garage", MAIN_TABS.GARAGE);
	elTabInv = mainTabButton("Inventory", MAIN_TABS.INVENTORY);

	leftTop.appendChild(elTabShop);
	leftTop.appendChild(elTabGarage);
	leftTop.appendChild(elTabInv);

	const rightTop = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: sc(10) + "px",
	});

	const lvlPill = makeEl("div", null, {
		padding: sc(9) + "px " + sc(14) + "px",
		borderRadius: sc(20) + "px",
		background: COL.panel2,
		fontSize: sc(12) + "px",
		fontWeight: "600",
		color: COL.text,
	});
	elLevel = makeEl("span", null, {}, "Lvl —");
	lvlPill.appendChild(elLevel);

	const cashPill = makeEl("div", null, {
		padding: sc(9) + "px " + sc(16) + "px",
		borderRadius: sc(20) + "px",
		background: COL.moneyPillBg,
		border: "1px solid #14532d",
		fontSize: sc(13) + "px",
		fontWeight: "bold",
		color: COL.green,
	});
	elMoney = makeEl("span", null, {}, "$—");
	cashPill.appendChild(elMoney);

	const closeBtn = makeEl("button", null, {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: sc(32) + "px",
		height: sc(32) + "px",
		padding: "0",
		borderRadius: sc(6) + "px",
		border: "none",
		background: COL.panel2,
		color: COL.muted,
		cursor: "pointer",
		lineHeight: "0",
		flexShrink: "0",
	});
	closeBtn.type = "button";
	closeBtn.innerHTML = SVG_CLOSE;
	const closeSvg = closeBtn.querySelector("svg");
	if (closeSvg) {
		closeSvg.style.width = sc(18) + "px";
		closeSvg.style.height = sc(18) + "px";
		closeSvg.style.display = "block";
	}
	closeBtn.setAttribute("aria-label", "Close");
	closeBtn.addEventListener("click", closeModal);

	rightTop.appendChild(lvlPill);
	rightTop.appendChild(cashPill);
	rightTop.appendChild(closeBtn);

	top.appendChild(leftTop);
	top.appendChild(rightTop);

	const headerRule = makeEl("div", null, {
		width: "100%",
		height: "1px",
		marginBottom: sc(12) + "px",
		background: COL.border,
		opacity: "0.85",
		flexShrink: "0",
	});

	elContent = makeEl("div", null, {
		display: "flex",
		flexDirection: "column",
		width: "100%",
		flex: "1",
		minHeight: "0",
		overflow: "hidden",
		flexShrink: "1",
	});

	const foot = makeEl("div", null, {
		display: "flex",
		flexDirection: "row",
		justifyContent: "flex-end",
		width: "100%",
		marginTop: sc(8) + "px",
		flexShrink: "0",
		fontSize: sc(11) + "px",
		color: COL.muted,
	}, "Esc / Tab to close");

	modal.appendChild(top);
	modal.appendChild(headerRule);
	modal.appendChild(elContent);
	modal.appendChild(foot);

	domRoot.appendChild(backdrop);
	domRoot.appendChild(modal);

	document.body.appendChild(domRoot);
	syncTabStyles();
	renderBody();
	updatePlayerInfoDisplay(lastLevel, lastMoney);
}

function openModal() {
	if (!domRoot) return;
	isOpen = true;
	domRoot.style.display = "flex";
	emitInventoryModal(true);
	refreshPlayerEconomy();
	syncInventoryOwnedVehicles();
	renderBody();
}

function closeModal() {
	if (!domRoot) return;
	isOpen = false;
	viewMode = "list";
	selectedVehicleId = null;
	domRoot.style.display = "none";
	emitInventoryModal(false);
}

function toggleModal() {
	if (isOpen) closeModal();
	else openModal();
}

function shouldHandleInventoryKey() {
	if (typeof document === "undefined") return true;
	const ae = document.activeElement;
	if (!ae) return true;
	const tag = (ae.tagName || "").toUpperCase();
	if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
	if (ae.isContentEditable) return false;
	return true;
}

function onKeyDown(ev) {
	if (!ev || ev.code !== toggleKeyCode) return;
	if (!shouldHandleInventoryKey()) return;
	if (ev.repeat) return;
	if (typeof ev.preventDefault === "function") ev.preventDefault();
	if (typeof ev.stopPropagation === "function") ev.stopPropagation();
	toggleModal();
}

function onKeyDownGlobal(ev) {
	if (!ev || ev.code !== "Escape") return;
	if (!isOpen) return;
	if (typeof ev.preventDefault === "function") ev.preventDefault();
	closeModal();
}

function bindKeys() {
	if (keyListenerBound || typeof window === "undefined") return;
	window.addEventListener("keydown", onKeyDown, true);
	window.addEventListener("keydown", onKeyDownGlobal, true);
	keyListenerBound = true;
}

function unbindKeys() {
	if (!keyListenerBound || typeof window === "undefined") return;
	window.removeEventListener("keydown", onKeyDown, true);
	window.removeEventListener("keydown", onKeyDownGlobal, true);
	keyListenerBound = false;
}

// -----------------------------------------------------------------------------
// Event subscriptions and startup orchestration
// -----------------------------------------------------------------------------
function subscribeBus() {
	if (typeof EventBus === "undefined" || !EventBus.instance) return;
	const refresh = function () {
		refreshPlayerEconomy();
		syncInventoryOwnedVehicles();
	};
	const onSpawnGate = function (msg, data) {
		const payload = data && data.vehicleId != null ? data : msg;
		if (payload && payload.vehicleId != null && payload.nextAllowedAt != null) {
			spawnGateNextAllowedByVehicleId[String(payload.vehicleId)] = Number(payload.nextAllowedAt) || 0;
		}
		refreshSpawnCooldownUI();
	};
	eventTokens.push(EventBus.instance.subscribe("login.success", refresh));
	eventTokens.push(EventBus.instance.subscribe("login.finished", refresh));
	eventTokens.push(EventBus.instance.subscribe("update-currency", refresh));
	eventTokens.push(EventBus.instance.subscribe(STEMCITY_SPAWN_GATE, onSpawnGate));
}

function unsubscribeBus() {
	if (typeof EventBus === "undefined" || !EventBus.instance) return;
	eventTokens.forEach(function (t) {
		try {
			EventBus.instance.unsubscribe(t);
		} catch (_e) {}
	});
	eventTokens = [];
}

function readSkipInventoryUIKit() {
	return !!(script.attributes && script.attributes.skipInventoryUIKit === true);
}

function setupMinimal() {
	if (mounted || !gameManager) return;
	mounted = true;
	domMode = false;
	subscribeBus();
	emitInventoryModal(false);
	refreshPlayerEconomy();
	syncInventoryOwnedVehicles();
}

function setupFull() {
	if (mounted || !gameManager) return;
	mounted = true;
	domMode = true;
	buildDom();
	bindKeys();
	subscribeBus();
	isOpen = false;
	emitInventoryModal(false);
	refreshPlayerEconomy();
	syncInventoryOwnedVehicles();
}

function setup() {
	if (mounted || !gameManager) return;
	if (readSkipInventoryUIKit()) {
		setupMinimal();
		return;
	}
	setupFull();
}

function scheduleMountWhenLoggedIn() {
	if (typeof EventBus === "undefined" || !EventBus.instance) {
		setup();
		return;
	}
	const onReady = function () {
		if (mounted) return;
		clearLoginWaiters();
		setup();
	};
	loginWaitTokens.push(EventBus.instance.subscribe("login.finished", onReady));
	loginWaitTokens.push(EventBus.instance.subscribe("login.success", onReady));
}

// -----------------------------------------------------------------------------
// Script lifecycle
// -----------------------------------------------------------------------------
script.init = function (game) {
	gameManager = game;
	uiScale = (script.attributes && Number(script.attributes.uiScale)) || 0.72;
	toggleKeyCode = (script.attributes && script.attributes.inventoryToggleKey) || "Tab";
};

script.onStart = function () {
	clearLoginWaiters();
	const requireLogin = !(script.attributes && script.attributes.requireLogin === false);
	if (!requireLogin) {
		setup();
		return;
	}
	if (hasEstablishedSession()) {
		setup();
		return;
	}
	scheduleMountWhenLoggedIn();
};

script.update = function (_deltaTime) {
	if (!mounted || !domMode || !isOpen) return;
	if (spawnButtonEls.length) refreshSpawnCooldownUI();
};

script.dispose = function () {
	clearLoginWaiters();
	unbindKeys();
	unsubscribeBus();
	if (domRoot && domRoot.parentNode) {
		domRoot.parentNode.removeChild(domRoot);
	}
	domRoot = null;
	elContent = null;
	elLevel = null;
	elMoney = null;
	elTabShop = null;
	elTabGarage = null;
	elTabInv = null;
	gameManager = null;
	mounted = false;
	domMode = false;
	isOpen = false;
	if (typeof globalThis !== "undefined") globalThis.__stemcityInventoryIsOpen = false;
	if (typeof globalThis !== "undefined") globalThis.__stemcityOwnedVehicleIds = new Set();
	ownedInventoryItemIdsByVehicleId = {};
};

function makeRemoveButton() {
	const btn = makeEl("button", null, {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: sc(6) + "px",
		padding: sc(8) + "px " + sc(10) + "px",
		borderRadius: sc(8) + "px",
		border: "1px solid #3f3f46",
		background: "#18181b",
		color: "#e4e4e7",
		fontSize: sc(12) + "px",
		fontWeight: "700",
		cursor: "pointer",
	});
	btn.type = "button";
	btn.innerHTML = SVG_REMOVE + "<span>Remove</span>";
	const svg = btn.querySelector("svg");
	if (svg) {
		svg.style.width = sc(16) + "px";
		svg.style.height = sc(16) + "px";
		svg.style.display = "block";
	}
	return btn;
}
