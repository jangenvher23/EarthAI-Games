/**
 * STEM City — Shop / Garage / Inventory (UIKit Fullscreen + UIKitPointerEvents).
 * Toasts use a minimal DOM overlay for pixel-accurate styling. EventBus stemcity:inventoryModal.
 */

const script = this;

// -----------------------------------------------------------------------------
// Events and static catalog data
// -----------------------------------------------------------------------------

const STEMCITY_SPAWN = "stemcity:spawnVehicle";
const STEMCITY_INVENTORY_MODAL = "stemcity:inventoryModal";
const STEMCITY_SPAWN_GATE = "stemcity:spawnGate";
const STEMCITY_SET_LOADOUT_SLOT = "stemcity:setLoadoutSlot";

const STEMCITY_INV_SLOT_MUL = 2;
const STEMCITY_BP_SLOT_PX = 52 * STEMCITY_INV_SLOT_MUL;
const STEMCITY_LD_SLOT_PX = 72 * STEMCITY_INV_SLOT_MUL;

const STEMCITY_BP_COLS = 6;
const STEMCITY_BP_ROWS = 5;
const STEMCITY_BP_MAX_SLOTS = STEMCITY_BP_COLS * STEMCITY_BP_ROWS;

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

const WEAPON_CATALOG = [
	{
		id: "pistol01",
		label: "Pistol",
		tag: "weapon-pistol01",
		itemId: "weapon:pistol01",
		desc:
			"Semi-automatic sidearm. Magazine holds up to 12 rounds. Reserve ammunition is tracked in your backpack; reloading moves rounds from reserve into the magazine. Compatible only with pistol ammo.",
	},
];

const AMMO_CATALOG = [
	{
		id: "pistol",
		label: "Pistol Ammo",
		itemId: "ammo:pistol",
		ammoType: "pistol",
		packSize: 12,
		desc:
			"Twelve pistol rounds per purchase. Stacks in your backpack. Any pistol you own draws from this reserve when you reload (R). Future rifles will use separate ammo types.",
	},
];

const WEAPON_THUMB_ATTR_KEYS = {
	pistol01: ["weapon-pistol01", "weaponPistol01"],
};

const AMMO_THUMB_ATTR_KEYS = {
	pistol: ["ammo-pistol", "ammoPistol"],
};

function weaponCatalogEntryById(id) {
	for (let i = 0; i < WEAPON_CATALOG.length; i++) {
		if (WEAPON_CATALOG[i].id === id) return WEAPON_CATALOG[i];
	}
	return null;
}

function ammoCatalogEntryById(id) {
	for (let i = 0; i < AMMO_CATALOG.length; i++) {
		if (AMMO_CATALOG[i].id === id) return AMMO_CATALOG[i];
	}
	return null;
}

function resolveStemcityAssetUrl(path) {
	if (!path || typeof path !== "string") return "";
	const p = path.trim();
	if (/^(https?:|data:|blob:)/i.test(p)) return p;
	const endpointUrl =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("endpointUrl")
			: null;
	const base = endpointUrl ? String(endpointUrl) : "";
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

// Panel fill (baked rgba). Black base + MODAL_PANEL_OPACITY so the panel is as dark as possible at this alpha.
const MODAL_PANEL_OPACITY = 0.975;
const MODAL_PANEL_BG_RGBA = "rgba(2, 2, 3, " + MODAL_PANEL_OPACITY + ")";

// Invalidates async thumb loads when content is torn down (avoids stray UIKit meshes / scene corruption).
let contentRenderGeneration = 0;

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

const NUM_COL = {
	bg: 0x121214,
	panel: 0x1a1a1e,
	panel2: 0x222228,
	sidebarHi: 0x2e2e36,
	border: 0x3f3f46,
	text: 0xf4f4f5,
	muted: 0xa1a1aa,
	green: 0x4ade80,
	blue: 0x3b82f6,
	tabInactive: 0x71717a,
	thumbBg: 0x0a0a0c,
	moneyPillBg: 0x18181c,
	shopCtaOwnedBg: 0x27272a,
	shopCtaNewBorder: 0x166534,
	shopCtaNewBg: 0x0f1f14,
	detailFreeBg: 0x166534,
	detailFreeText: 0xecfdf5,
	removeBtnBg: 0x18181b,
	removeBtnBorder: 0x3f3f46,
	removeBtnText: 0xe4e4e7,
	moneyPillBorder: 0x14532d,
	closeBtnBg: 0x222228,
	iconActive: 0x111111,
	iconMuted: 0xc7c7cc,
};

// -----------------------------------------------------------------------------
// Runtime state
// -----------------------------------------------------------------------------
let gameManager = null;
let uiScale = 0.72;
let toggleKeyCode = "Tab";

let fullRoot = null;
let overlayEl = null;
let modalPanel = null;
let contentRoot = null;
let textLevel = null;
let textMoney = null;
let tabLabelShop = null;
let tabLabelGarage = null;
let tabLabelInv = null;

let mainTab = MAIN_TABS.SHOP;
let shopCategory = SHOP_CATS.CARS;
let viewMode = "list";
let detailContext = "shop";
let selectedVehicleId = null;
/** @type {'vehicle' | 'weapon' | 'ammo'} */
let shopDetailKind = "vehicle";
let selectedWeaponCatalogId = null;
let selectedAmmoCatalogId = null;
let stemcityBackpackSelection = null;
let stemcityLoadoutSelectionSlot = null;
let isOpen = false;

/** Detached inventory list shell reused across Shop/Garage tabs to avoid thumbnail rebuild flicker. */
let cachedInventoryListShell = null;
let cachedInventoryListSig = null;

let keyListenerBound = false;
let eventTokens = [];
let loginWaitTokens = [];
let mounted = false;
let uiMode = false;

let lastLevel = null;
let lastMoney = null;
let spawnGateNextAllowedByVehicleId = {};
let spawnButtonEls = [];
let ownedVehicleIdSet = new Set();
let ownedInventoryItemIdsByVehicleId = {};
let inventorySyncInFlight = false;
let cameraLockPointerPrev = null;
let cameraLockPointerOverridden = false;

const INVENTORY_ITEM_PREFIX = "vehicle:";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------
function sc(n) {
	return Math.max(1, Math.round(Number(n) * uiScale));
}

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

function pickWeaponThumbRaw(catalogId) {
	const keys = WEAPON_THUMB_ATTR_KEYS[catalogId];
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

function pickAmmoThumbRaw(catalogId) {
	const keys = AMMO_THUMB_ATTR_KEYS[catalogId];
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

function publishWeaponThumbGlobals() {
	const byCatalog = {};
	const byTag = {};
	for (let i = 0; i < WEAPON_CATALOG.length; i++) {
		const entry = WEAPON_CATALOG[i];
		if (!entry || !entry.id) continue;
		const raw = pickWeaponThumbRaw(entry.id);
		if (raw == null) continue;
		byCatalog[entry.id] = raw;
		if (entry.tag) byTag[String(entry.tag)] = raw;
	}
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityWeaponThumbRawByCatalog", byCatalog);
		script.erth.store.set("__stemcityWeaponThumbRawByTag", byTag);
	}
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

function clearChildren(panel) {
	if (!panel || !panel.children) return;
	while (panel.children.length > 0) {
		const ch = panel.children[0];
		panel.remove(ch);
		if (ch && ch.dispose) ch.dispose();
	}
}

/** Stable 1x1 transparent image so UIKit.Image always has a valid src before the real thumbnail loads. */
var INVENTORY_THUMB_EMPTY_SRC =
	"data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function getInventoryThumbState(thumbPanel) {
	if (!thumbPanel.__stemcityInventoryThumb) {
		thumbPanel.__stemcityInventoryThumb = {
			clip: null,
			img: null,
			placeholder: null,
			loadGen: 0,
			lastSrc: null,
		};
	}
	return thumbPanel.__stemcityInventoryThumb;
}

function hideInventoryThumbClip(st) {
	if (st.clip) {
		try {
			st.clip.setProperties({ visibility: "hidden" });
		} catch (_e) {}
	}
}

function showInventoryThumbClip(st) {
	if (st.clip) {
		try {
			st.clip.setProperties({ visibility: "visible" });
		} catch (_e) {}
	}
}

function hideInventoryThumbPlaceholder(st) {
	if (st.placeholder) {
		try {
			st.placeholder.setProperties({ visibility: "hidden", opacity: 0 });
		} catch (_e) {}
	}
}

function showInventoryThumbPlaceholder(thumbPanel, st, label) {
	hideInventoryThumbClip(st);
	st.lastSrc = null;
	try {
		thumbPanel.setProperties({ positionType: "relative" });
	} catch (_e) {}
	if (!st.placeholder) {
		st.placeholder = new UIKit.Text({
			text: label,
			fontSize: Math.max(9, sc(11)),
			color: NUM_COL.muted,
			pointerEvents: "none",
			positionType: "absolute",
			positionLeft: "50%",
			positionTop: "50%",
			transformTranslateX: "-50%",
			transformTranslateY: "-50%",
		});
		thumbPanel.add(st.placeholder);
	} else {
		st.placeholder.setProperties({
			text: label,
			visibility: "visible",
			opacity: 1,
		});
	}
}

function ensureInventoryThumbClipAndImage(thumbPanel, st) {
	if (!st.clip) {
		st.clip = new UIKit.Container({
			width: "100%",
			height: "100%",
			flexGrow: 1,
			alignSelf: "stretch",
			minHeight: 0,
			minWidth: 0,
			overflow: "hidden",
			alignItems: "center",
			justifyContent: "center",
			pointerEvents: "none",
			visibility: "visible",
		});
		st.img = new UIKit.Image({
			src: INVENTORY_THUMB_EMPTY_SRC,
			objectFit: "cover",
			width: "100%",
			height: "100%",
			pointerEvents: "none",
			keepAspectRatio: false,
			opacity: 0,
		});
		st.clip.add(st.img);
		thumbPanel.add(st.clip);
	}
}

function setInventoryThumbImageUrl(thumbPanel, url) {
	if (!url) return;
	const st = getInventoryThumbState(thumbPanel);
	hideInventoryThumbPlaceholder(st);
	ensureInventoryThumbClipAndImage(thumbPanel, st);
	showInventoryThumbClip(st);
	const stable = {
		objectFit: "cover",
		width: "100%",
		height: "100%",
		pointerEvents: "none",
		keepAspectRatio: false,
		opacity: 1,
	};
	if (st.lastSrc === url && st.img) {
		st.img.setProperties(stable);
		return;
	}
	st.img.setProperties(Object.assign({ src: url }, stable));
	st.lastSrc = url;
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
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityOwnedVehicleIds", ownedVehicleIdSet);
	}
}

function inventoryApi(action, payload, cb) {
	const reqPayload = payload || {};
	sendWs(action, reqPayload, function (resp) {
		if (cb) cb(resp);
	});
}

// -----------------------------------------------------------------------------
// Vehicle inventory ownership + API wiring
// -----------------------------------------------------------------------------
function stemcitySharedInventoryApi() {
	return script && script.erth && script.erth.store && script.erth.store.get
		? script.erth.store.get("StemcityInventory")
		: null;
}

function syncInventoryOwnedVehicles(done) {
	if (inventorySyncInFlight) return;
	inventorySyncInFlight = true;
	const shared = stemcitySharedInventoryApi();
	const fetchFn =
		shared && typeof shared.getInventory === "function"
			? shared.getInventory
			: function (cb) {
					inventoryApi("api:inventoryModule:get", {}, cb);
				};
	fetchFn(function (resp) {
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
		const sharedApi =
			script && script.erth && script.erth.store && script.erth.store.get
				? script.erth.store.get("StemcityInventory")
				: null;
		if (sharedApi && resp && resp.success && resp.data) {
			try {
				sharedApi.applyInventoryPayload(resp.data);
			} catch (_e) {}
		}
		if (uiMode) renderBody();
		if (done) done(resp);
	});
}

function buyVehicleForFree(vehicleId) {
	if (!vehicleId || ownsVehicle(vehicleId)) return;
	const shared = stemcitySharedInventoryApi();
	const addFn =
		shared && typeof shared.addVehicleForFree === "function"
			? shared.addVehicleForFree
			: function (id, cb) {
					inventoryApi(
						"api:inventoryModule:addItems",
						{
							items: [
								{
									itemId: inventoryItemIdFromVehicleId(id),
									itemType: "vehicle",
									quantity: 1,
									metadata: { source: "stemcity-free-shop", vehicleId: id },
								},
							],
						},
						cb,
					);
				};
	addFn(vehicleId, function (resp) {
		if (resp && resp.success) {
			showInventoryStatusToast("Vehicle added to garage.", "success");
			syncInventoryOwnedVehicles();
			return;
		}
		const msg = (resp && (resp.message || resp.code)) || "Failed to add vehicle.";
		showInventoryStatusToast(msg, "error");
	});
}

function removeVehicleFromGarage(vehicleId) {
	if (!vehicleId || !ownsVehicle(vehicleId)) return;
	const inventoryItemIds = ownedInventoryItemIdsByVehicleId[vehicleId] || [];
	if (!inventoryItemIds.length) {
		showInventoryStatusToast("Could not find vehicle item in inventory content.", "error");
		return;
	}
	const shared = stemcitySharedInventoryApi();
	const removeFn =
		shared && typeof shared.removeInventoryItemById === "function"
			? shared.removeInventoryItemById
			: function (invId, cb) {
					inventoryApi("api:inventoryModule:removeItems", { inventoryItemIds: [invId] }, cb);
				};
	removeFn(inventoryItemIds[0], function (resp) {
		if (resp && resp.success) {
			showInventoryStatusToast("Vehicle removed from garage.", "success");
			syncInventoryOwnedVehicles();
			return;
		}
		const msg = (resp && (resp.message || resp.code)) || "Failed to remove vehicle.";
		showInventoryStatusToast(msg, "error");
	});
}

// -----------------------------------------------------------------------------
// Weapon + ammo shop inventory API calls
// -----------------------------------------------------------------------------
function ownsStemcityWeaponCatalogEntry(entry) {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	return !!(api && entry && typeof api.ownsWeaponTag === "function" && api.ownsWeaponTag(entry.tag));
}

function ownsStemcityAmmoCatalogEntry(entry) {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || !entry || typeof api.snapshot !== "function") return false;
	const s = api.snapshot();
	if (entry.id === "pistol") return (s.ammoPistol || 0) > 0;
	return false;
}

function buyStemcityWeaponFree(entry) {
	if (!entry || ownsStemcityWeaponCatalogEntry(entry)) return;
	inventoryApi(
		"api:inventoryModule:addItems",
		{
			items: [
				{
					itemId: entry.itemId,
					itemType: "weapon",
					quantity: 1,
					metadata: { stemcityWeaponTag: entry.tag, source: "stemcity-shop" },
				},
			],
		},
		function (resp) {
			if (resp && resp.success) {
				showInventoryStatusToast("Weapon added to backpack.", "success");
				syncInventoryOwnedVehicles();
				return;
			}
			const msg = (resp && (resp.message || resp.code)) || "Failed to add weapon.";
			showInventoryStatusToast(msg, "error");
		},
	);
}

function removeStemcityWeapon(entry) {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || !entry || typeof api.getWeaponInventoryItemId !== "function") return;
	const invId = api.getWeaponInventoryItemId(entry.tag);
	if (!invId) {
		showInventoryStatusToast("Could not find weapon in inventory.", "error");
		return;
	}
	inventoryApi("api:inventoryModule:removeItems", { inventoryItemIds: [invId] }, function (resp) {
		if (resp && resp.success) {
			showInventoryStatusToast("Weapon removed.", "success");
			syncInventoryOwnedVehicles();
			return;
		}
		const msg = (resp && (resp.message || resp.code)) || "Failed to remove weapon.";
		showInventoryStatusToast(msg, "error");
	});
}

function buyStemcityAmmoPack(entry) {
	if (!entry) return;
	const qty = Math.max(1, Math.floor(Number(entry.packSize) || 12));
	inventoryApi(
		"api:inventoryModule:addItems",
		{
			items: [
				{
					itemId: entry.itemId,
					itemType: "ammo",
					quantity: qty,
					metadata: { ammoType: entry.ammoType, source: "stemcity-shop" },
				},
			],
		},
		function (resp) {
			if (resp && resp.success) {
				showInventoryStatusToast("Ammo added to backpack (+" + String(qty) + ").", "success");
				syncInventoryOwnedVehicles();
				return;
			}
			const msg = (resp && (resp.message || resp.code)) || "Failed to add ammo.";
			showInventoryStatusToast(msg, "error");
		},
	);
}

/** DOM toast — matches HTML overlay styling (UIKit has no equivalent toast primitive). */
function showInventoryStatusToast(message, type) {
	if (typeof document === "undefined" || !document.body) return;
	const ok = type === "success";
	const toast = document.createElement("div");
	toast.style.cssText = [
		"position:fixed",
		"left:50%",
		"top:50%",
		"transform:translate(-50%,-50%)",
		"z-index:7000",
		"padding:" + sc(10) + "px " + sc(12) + "px",
		"border-radius:" + sc(8) + "px",
		"background:" + (ok ? "#14532d" : "#7f1d1d"),
		"border:" + (ok ? "1px solid #166534" : "1px solid #991b1b"),
		"color:#fafafa",
		"font-size:" + sc(12) + "px",
		"font-weight:700",
		"box-shadow:0 6px 20px rgba(0,0,0,0.35)",
		"max-width:" + sc(320) + "px",
		"text-align:center",
		"font-family:system-ui,-apple-system,Segoe UI,sans-serif",
	].join(";");
	toast.textContent = String(message || "");
	document.body.appendChild(toast);
	setTimeout(function () {
		if (toast.parentNode) toast.parentNode.removeChild(toast);
	}, 2200);
}

function getSessionUser() {
	const fromStore =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("sessionUser")
			: null;
	if (fromStore) return fromStore;
	if (typeof globalThis !== "undefined" && globalThis.sessionUser) return globalThis.sessionUser;
	return null;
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
	if (data.coins != null) return data.coins;
	if (data.balance != null) return data.balance;
	if (data.money != null) return data.money;
	if (data.user && typeof data.user === "object") {
		if (data.user.playcoins != null) return data.user.playcoins;
		if (data.user.playcoin != null) return data.user.playcoin;
		if (data.user.currency != null) return data.user.currency;
		if (data.user.coins != null) return data.user.coins;
		if (data.user.balance != null) return data.user.balance;
		if (data.user.money != null) return data.user.money;
	}
	return null;
}

function emitInventoryModal(open) {
	const v = !!open;
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityInventoryIsOpen", v);
	}
	if (typeof EventBus === "undefined" || !EventBus.instance || !EventBus.instance.send) return;
	try {
		EventBus.instance.send(STEMCITY_INVENTORY_MODAL, { open: v });
	} catch (_e) {}
}

function getCameraControlScript() {
	if (!script || !script.erth || !script.erth.store || !script.erth.store.get) return null;
	return script.erth.store.get("CameraControl") || null;
}

function setCameraPointerLockOnStartEnabled(enabled) {
	const cameraControl = getCameraControlScript();
	if (!cameraControl) return;
	if (!cameraControl.attributes || typeof cameraControl.attributes !== "object") {
		cameraControl.attributes = {};
	}
	if (enabled) {
		if (!cameraLockPointerOverridden) return;
		if (cameraLockPointerPrev == null) delete cameraControl.attributes.lockPointerOnStart;
		else cameraControl.attributes.lockPointerOnStart = cameraLockPointerPrev;
		cameraLockPointerPrev = null;
		cameraLockPointerOverridden = false;
		return;
	}
	if (!cameraLockPointerOverridden) {
		cameraLockPointerPrev = cameraControl.attributes.lockPointerOnStart;
		cameraLockPointerOverridden = true;
	}
	cameraControl.attributes.lockPointerOnStart = false;
}

function unlockCameraPointerNow() {
	if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
		try {
			EventBus.instance.send("camera:pointer_unlock");
		} catch (_e) {}
	}
	if (typeof document !== "undefined" && document.pointerLockElement === document.body) {
		try {
			document.exitPointerLock();
		} catch (_e) {}
	}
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
	const lvlStr = level != null ? "Lvl " + String(level) : "Lvl —";
	const moneyStr = formatMoney(money);
	if (textLevel) textLevel.setProperties({ text: lvlStr });
	if (textMoney) textMoney.setProperties({ text: moneyStr });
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
		if (r.label) r.label.setProperties({ text: showCd ? String(sec) + "s" : idleLabel });
		if (r.btn) {
			r.btn.setProperties({
				opacity: showCd ? 0.48 : 1,
				cursor: showCd ? "default" : "pointer",
			});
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
	shopDetailKind = "vehicle";
	selectedWeaponCatalogId = null;
	selectedAmmoCatalogId = null;
	stemcityBackpackSelection = null;
	syncTabStyles();
	renderBody();
	if (t === MAIN_TABS.INVENTORY) syncInventoryOwnedVehicles();
}

function setShopCategory(c) {
	shopCategory = c;
	viewMode = "list";
	selectedVehicleId = null;
	selectedWeaponCatalogId = null;
	selectedAmmoCatalogId = null;
	shopDetailKind = "vehicle";
	renderBody();
}

function openVehicleDetail(vehicleId, ctx) {
	shopDetailKind = "vehicle";
	selectedVehicleId = vehicleId;
	detailContext = ctx;
	viewMode = "detail";
	renderBody();
}

function openWeaponShopDetail(catalogId) {
	shopDetailKind = "weapon";
	selectedWeaponCatalogId = catalogId;
	viewMode = "detail";
	renderBody();
}

function openAmmoShopDetail(catalogId) {
	shopDetailKind = "ammo";
	selectedAmmoCatalogId = catalogId;
	viewMode = "detail";
	renderBody();
}

function closeDetail() {
	viewMode = "list";
	selectedVehicleId = null;
	shopDetailKind = "vehicle";
	selectedWeaponCatalogId = null;
	selectedAmmoCatalogId = null;
	renderBody();
}

function syncTabStyles() {
	const activeC = NUM_COL.text;
	const inactiveC = NUM_COL.tabInactive;
	function apply(label, on) {
		if (!label) return;
		label.setProperties({ fontWeight: on ? "bold" : "500", color: on ? activeC : inactiveC });
	}
	apply(tabLabelShop, mainTab === MAIN_TABS.SHOP);
	apply(tabLabelGarage, mainTab === MAIN_TABS.GARAGE);
	apply(tabLabelInv, mainTab === MAIN_TABS.INVENTORY);
}

function getLoadoutSlotCount() {
	const raw = Number(
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("__stemcityHotbarSlotCount")
			: NaN,
	);
	if (Number.isFinite(raw)) return Math.max(1, Math.min(10, Math.floor(raw)));
	return 5;
}

function computeModalSizePx() {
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
	return { w: Math.round(modalWNum), h: Math.round(modalHNum) };
}

function categorySvg(cat, active) {
	const iconByCat = {
		[SHOP_CATS.WEAPONS]: SVG_GUN,
		[SHOP_CATS.AMMO]: SVG_AMMO,
		[SHOP_CATS.ARMOR]: SVG_ARMOR,
		[SHOP_CATS.CARS]: SVG_VEHICLE,
		[SHOP_CATS.AIRCRAFT]: SVG_AIRCRAFT,
	};
	const src = iconByCat[cat] || SVG_VEHICLE;
	return new UIKit.Svg({
		content: src,
		width: sc(22),
		height: sc(22),
		color: active ? NUM_COL.iconActive : NUM_COL.iconMuted,
		pointerEvents: "none",
		renderOrder: 1,
	});
}

function mountThumbFromPicker(thumbPanel, pickRawFn, logLabel, opts) {
	const gen = contentRenderGeneration;
	const placeholderLabel = (opts && opts.placeholder) || "Preview";
	const st = getInventoryThumbState(thumbPanel);
	const raw = pickRawFn();
	if (raw == null) {
		showInventoryThumbPlaceholder(thumbPanel, st, placeholderLabel);
		return;
	}
	if (typeof raw === "string") {
		const url = urlFromThumbString(raw);
		if (!url) {
			showInventoryThumbPlaceholder(thumbPanel, st, placeholderLabel);
			return;
		}
		setInventoryThumbImageUrl(thumbPanel, url);
		return;
	}
	if (isAssetRef(raw)) {
		st.loadGen = (st.loadGen || 0) + 1;
		const loadGen = st.loadGen;
		if (!st.lastSrc) {
			showInventoryThumbPlaceholder(thumbPanel, st, "…");
		} else {
			hideInventoryThumbPlaceholder(st);
		}
		loadImageUrlFromThumbRef(raw)
			.then(function (url) {
				if (gen !== contentRenderGeneration) return;
				if (loadGen !== st.loadGen) return;
				if (!url || !thumbPanel.parent) {
					showInventoryThumbPlaceholder(thumbPanel, st, placeholderLabel);
					return;
				}
				setInventoryThumbImageUrl(thumbPanel, url);
			})
			.catch(function (e) {
				if (gen !== contentRenderGeneration) return;
				console.error("[StemCity inventory UIKit] thumb image failed", logLabel, e);
				showInventoryThumbPlaceholder(thumbPanel, st, placeholderLabel);
			});
		return;
	}
	showInventoryThumbPlaceholder(thumbPanel, st, placeholderLabel);
}

function mountVehicleThumbUIKit(thumbPanel, vehicleId, opts) {
	mountThumbFromPicker(
		thumbPanel,
		function () {
			return pickVehicleThumbRaw(vehicleId);
		},
		vehicleId,
		opts,
	);
}

function mountWeaponThumbUIKit(thumbPanel, catalogId, opts) {
	mountThumbFromPicker(
		thumbPanel,
		function () {
			return pickWeaponThumbRaw(catalogId);
		},
		catalogId,
		opts,
	);
}

function mountAmmoThumbUIKit(thumbPanel, catalogId, opts) {
	mountThumbFromPicker(
		thumbPanel,
		function () {
			return pickAmmoThumbRaw(catalogId);
		},
		catalogId,
		opts,
	);
}

function addVehicleThumbImageUIKit(thumbPanel, url) {
	setInventoryThumbImageUrl(thumbPanel, url);
}

function makeRemoveButtonUIKit(onClick, wideDetail, compactCard) {
	const vPad = wideDetail ? sc(16) : compactCard ? sc(7) : sc(8);
	const hPad = wideDetail ? sc(22) : compactCard ? sc(9) : sc(10);
	const gap = sc(6);
	const iconPx = compactCard && !wideDetail ? 14 : 16;
	const fontPx = compactCard && !wideDetail ? 11 : 12;
	const btn = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: wideDetail ? "center" : "flex-start",
		gap: gap,
		padding: vPad,
		paddingLeft: hPad,
		paddingRight: hPad,
		borderRadius: compactCard && !wideDetail ? sc(7) : sc(8),
		borderWidth: 1,
		borderColor: NUM_COL.removeBtnBorder,
		backgroundColor: NUM_COL.removeBtnBg,
		cursor: "pointer",
		pointerEvents: "auto",
		width: wideDetail ? "100%" : undefined,
		onClick: function (e) {
			if (e && e.stopPropagation) e.stopPropagation();
			onClick();
		},
	});
	btn.add(
		new UIKit.Svg({
			content: SVG_REMOVE,
			width: sc(iconPx),
			height: sc(iconPx),
			pointerEvents: "none",
			renderOrder: 1,
		}),
	);
	btn.add(
		new UIKit.Text({
			text: "Remove",
			fontSize: sc(fontPx),
			fontWeight: "bold",
			color: NUM_COL.removeBtnText,
			pointerEvents: "none",
		}),
	);
	return btn;
}

function gridPlaceholderCell() {
	return new UIKit.Container({
		flexGrow: 1,
		flexBasis: 0,
		minWidth: 0,
		pointerEvents: "none",
	});
}

function modalBodyShell() {
	return new UIKit.Container({
		flexDirection: "column",
		width: "100%",
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minHeight: 0,
		minWidth: 0,
		overflow: "hidden",
		alignItems: "stretch",
		pointerEvents: "auto",
	});
}

function vehicleCardUIKit(veh, mode) {
	const isGarage = mode === "garage";
	const r = sc(17);
	const card = new UIKit.Container({
		width: "100%",
		minWidth: 0,
		flexDirection: "column",
		justifyContent: "flex-start",
		alignItems: "stretch",
		alignSelf: "flex-start",
		backgroundColor: NUM_COL.bg,
		borderRadius: r,
		borderWidth: 1,
		borderColor: NUM_COL.border,
		overflow: "hidden",
		cursor: "pointer",
		pointerEvents: "auto",
		onClick: function () {
			openVehicleDetail(veh.id, isGarage ? "garage" : "shop");
		},
	});

	const thumb = new UIKit.Container({
		width: "100%",
		aspectRatio: 1 / 0.638,
		flexGrow: 0,
		flexShrink: 0,
		backgroundColor: NUM_COL.thumbBg,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		pointerEvents: "none",
	});
	mountVehicleThumbUIKit(thumb, veh.id, { placeholder: "Preview" });
	card.add(thumb);

	const foot = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingLeft: sc(8),
		paddingRight: sc(8),
		paddingBottom: sc(9),
		paddingTop: sc(7),
		width: "100%",
		minHeight: sc(43),
		flexGrow: 0,
		flexShrink: 0,
		backgroundColor: NUM_COL.panel,
		pointerEvents: "auto",
	});
	const titleWrap = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		flexGrow: 1,
		flexShrink: 1,
		minWidth: 0,
		pointerEvents: "none",
	});
	titleWrap.add(
		new UIKit.Text({
			text: veh.label,
			fontSize: sc(12),
			fontWeight: "semi-bold",
			color: NUM_COL.text,
			pointerEvents: "none",
			textAlign: "left",
		}),
	);
	foot.add(titleWrap);

	if (isGarage) {
		const controls = new UIKit.Container({
			flexDirection: "row",
			alignItems: "center",
			gap: sc(7),
			flexShrink: 0,
			pointerEvents: "auto",
		});
		const removeBtn = makeRemoveButtonUIKit(function () {
			removeVehicleFromGarage(veh.id);
		}, false, true);
		controls.add(removeBtn);
		const spawnLbl = new UIKit.Text({ text: "SPAWN", fontSize: sc(15), fontWeight: "bold", color: 0xffffff, pointerEvents: "none" });
		const spawnBtn = new UIKit.Container({
			padding: sc(7),
			paddingLeft: sc(13),
			paddingRight: sc(13),
			borderRadius: sc(7),
			backgroundColor: NUM_COL.blue,
			cursor: "pointer",
			pointerEvents: "auto",
			onClick: function (e) {
				if (e && e.stopPropagation) e.stopPropagation();
				if (isSpawnCoolingDown(veh.id)) return;
				spawnVehicle(veh.id);
			},
		});
		spawnBtn.add(spawnLbl);
		spawnButtonEls.push({ btn: spawnBtn, label: spawnLbl, vehicleId: veh.id, spawnLabelIdle: "SPAWN" });
		controls.add(spawnBtn);
		foot.add(controls);
	} else {
		const owned = ownsVehicle(veh.id);
		const cta = new UIKit.Container({
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			padding: sc(7),
			paddingLeft: sc(11),
			paddingRight: sc(11),
			borderRadius: sc(9),
			backgroundColor: owned ? NUM_COL.shopCtaOwnedBg : NUM_COL.shopCtaNewBg,
			borderWidth: 1,
			borderColor: owned ? NUM_COL.border : NUM_COL.shopCtaNewBorder,
			cursor: owned ? "default" : "pointer",
			opacity: owned ? 0.85 : 1,
			flexShrink: 0,
			pointerEvents: "auto",
			onClick: function (e) {
				if (e && e.stopPropagation) e.stopPropagation();
				if (owned) return;
				buyVehicleForFree(veh.id);
			},
		});
		cta.add(
			new UIKit.Text({
				text: owned ? "Owned" : "Get it for free",
				fontSize: sc(10),
				fontWeight: "bold",
				color: owned ? NUM_COL.muted : NUM_COL.green,
				pointerEvents: "none",
				textAlign: "center",
			}),
		);
		foot.add(cta);
	}

	card.add(foot);

	return card;
}

function weaponShopCardUIKit(entry) {
	const r = sc(17);
	const owned = ownsStemcityWeaponCatalogEntry(entry);
	const card = new UIKit.Container({
		width: "100%",
		minWidth: 0,
		flexDirection: "column",
		justifyContent: "flex-start",
		alignItems: "stretch",
		alignSelf: "flex-start",
		backgroundColor: NUM_COL.bg,
		borderRadius: r,
		borderWidth: 1,
		borderColor: NUM_COL.border,
		overflow: "hidden",
		cursor: "pointer",
		pointerEvents: "auto",
		onClick: function () {
			openWeaponShopDetail(entry.id);
		},
	});
	const thumb = new UIKit.Container({
		width: "100%",
		aspectRatio: 1 / 0.638,
		flexGrow: 0,
		flexShrink: 0,
		backgroundColor: NUM_COL.thumbBg,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		pointerEvents: "none",
	});
	mountWeaponThumbUIKit(thumb, entry.id, { placeholder: "Preview" });
	card.add(thumb);
	const foot = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingLeft: sc(8),
		paddingRight: sc(8),
		paddingBottom: sc(9),
		paddingTop: sc(7),
		width: "100%",
		minHeight: sc(43),
		flexGrow: 0,
		flexShrink: 0,
		backgroundColor: NUM_COL.panel,
		pointerEvents: "auto",
	});
	foot.add(
		new UIKit.Text({
			text: entry.label,
			fontSize: sc(12),
			fontWeight: "semi-bold",
			color: NUM_COL.text,
			pointerEvents: "none",
			flexGrow: 1,
		}),
	);
	if (owned) {
		foot.add(
			makeRemoveButtonUIKit(function () {
				removeStemcityWeapon(entry);
			}, false, true),
		);
	} else {
		const cta = new UIKit.Container({
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			padding: sc(7),
			paddingLeft: sc(11),
			paddingRight: sc(11),
			borderRadius: sc(9),
			backgroundColor: NUM_COL.shopCtaNewBg,
			borderWidth: 1,
			borderColor: NUM_COL.shopCtaNewBorder,
			cursor: "pointer",
			flexShrink: 0,
			pointerEvents: "auto",
			onClick: function (e) {
				if (e && e.stopPropagation) e.stopPropagation();
				buyStemcityWeaponFree(entry);
			},
		});
		cta.add(
			new UIKit.Text({
				text: "FREE",
				fontSize: sc(10),
				fontWeight: "bold",
				color: NUM_COL.green,
				pointerEvents: "none",
			}),
		);
		foot.add(cta);
	}
	card.add(foot);
	return card;
}

function ammoShopCardUIKit(entry) {
	const r = sc(17);
	const owned = ownsStemcityAmmoCatalogEntry(entry);
	const card = new UIKit.Container({
		width: "100%",
		minWidth: 0,
		flexDirection: "column",
		justifyContent: "flex-start",
		alignItems: "stretch",
		alignSelf: "flex-start",
		backgroundColor: NUM_COL.bg,
		borderRadius: r,
		borderWidth: 1,
		borderColor: NUM_COL.border,
		overflow: "hidden",
		cursor: "pointer",
		pointerEvents: "auto",
		onClick: function () {
			openAmmoShopDetail(entry.id);
		},
	});
	const thumb = new UIKit.Container({
		width: "100%",
		aspectRatio: 1 / 0.638,
		flexGrow: 0,
		flexShrink: 0,
		backgroundColor: NUM_COL.thumbBg,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		pointerEvents: "none",
	});
	mountAmmoThumbUIKit(thumb, entry.id, { placeholder: "Preview" });
	card.add(thumb);
	const foot = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingLeft: sc(8),
		paddingRight: sc(8),
		paddingBottom: sc(9),
		paddingTop: sc(7),
		width: "100%",
		minHeight: sc(43),
		flexGrow: 0,
		flexShrink: 0,
		backgroundColor: NUM_COL.panel,
		pointerEvents: "auto",
	});
	foot.add(
		new UIKit.Text({
			text: entry.label,
			fontSize: sc(12),
			fontWeight: "semi-bold",
			color: NUM_COL.text,
			pointerEvents: "none",
			flexGrow: 1,
		}),
	);
	const cta = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		padding: sc(7),
		paddingLeft: sc(11),
		paddingRight: sc(11),
		borderRadius: sc(9),
		backgroundColor: NUM_COL.shopCtaNewBg,
		borderWidth: 1,
		borderColor: NUM_COL.shopCtaNewBorder,
		cursor: "pointer",
		flexShrink: 0,
		pointerEvents: "auto",
		onClick: function (e) {
			if (e && e.stopPropagation) e.stopPropagation();
			buyStemcityAmmoPack(entry);
		},
	});
	cta.add(
		new UIKit.Text({
			text: owned ? "More +" + String(entry.packSize || 12) + " (free)" : "FREE",
			fontSize: sc(10),
			fontWeight: "bold",
			color: NUM_COL.green,
			pointerEvents: "none",
		}),
	);
	foot.add(cta);
	card.add(foot);
	return card;
}

function weaponGridShopUIKit() {
	const grid = new UIKit.Container({
		flexDirection: "column",
		gap: sc(12),
		width: "100%",
		flexGrow: 0,
		flexShrink: 0,
		alignContent: "flex-start",
		pointerEvents: "auto",
	});
	let idx = 0;
	while (idx < WEAPON_CATALOG.length) {
		const row = new UIKit.Container({
			flexDirection: "row",
			gap: sc(12),
			width: "100%",
			flexShrink: 0,
			alignItems: "stretch",
		});
		for (let c = 0; c < MAX_VEHICLE_GRID_COLS && idx < WEAPON_CATALOG.length; c++) {
			const cell = new UIKit.Container({
				flexGrow: 1,
				flexBasis: 0,
				minWidth: 0,
				flexDirection: "column",
				alignItems: "stretch",
				pointerEvents: "auto",
			});
			cell.add(weaponShopCardUIKit(WEAPON_CATALOG[idx]));
			row.add(cell);
			idx++;
		}
		while (row.children.length < MAX_VEHICLE_GRID_COLS) {
			row.add(gridPlaceholderCell());
		}
		grid.add(row);
	}
	return grid;
}

function ammoGridShopUIKit() {
	const grid = new UIKit.Container({
		flexDirection: "column",
		gap: sc(12),
		width: "100%",
		flexGrow: 0,
		flexShrink: 0,
		alignContent: "flex-start",
		pointerEvents: "auto",
	});
	let idx = 0;
	while (idx < AMMO_CATALOG.length) {
		const row = new UIKit.Container({
			flexDirection: "row",
			gap: sc(12),
			width: "100%",
			flexShrink: 0,
			alignItems: "stretch",
		});
		for (let c = 0; c < MAX_VEHICLE_GRID_COLS && idx < AMMO_CATALOG.length; c++) {
			const cell = new UIKit.Container({
				flexGrow: 1,
				flexBasis: 0,
				minWidth: 0,
				flexDirection: "column",
				alignItems: "stretch",
				pointerEvents: "auto",
			});
			cell.add(ammoShopCardUIKit(AMMO_CATALOG[idx]));
			row.add(cell);
			idx++;
		}
		while (row.children.length < MAX_VEHICLE_GRID_COLS) {
			row.add(gridPlaceholderCell());
		}
		grid.add(row);
	}
	return grid;
}

function gridCellForVehicle(veh, mode) {
	const cell = new UIKit.Container({
		flexGrow: 1,
		flexBasis: 0,
		minWidth: 0,
		flexDirection: "column",
		alignItems: "stretch",
		justifyContent: "flex-start",
		pointerEvents: "auto",
	});
	cell.add(vehicleCardUIKit(veh, mode));
	return cell;
}

function vehicleGridUIKit(mode) {
	const grid = new UIKit.Container({
		flexDirection: "column",
		gap: sc(12),
		width: "100%",
		flexGrow: 0,
		flexShrink: 0,
		alignContent: "flex-start",
		pointerEvents: "auto",
	});
	const source = mode === "garage" ? VEHICLES.filter(function (v) { return ownsVehicle(v.id); }) : VEHICLES;
	let idx = 0;
	while (idx < source.length) {
		const row = new UIKit.Container({
			flexDirection: "row",
			gap: sc(12),
			width: "100%",
			flexShrink: 0,
			alignItems: "stretch",
		});
		for (let c = 0; c < MAX_VEHICLE_GRID_COLS && idx < source.length; c++) {
			row.add(gridCellForVehicle(source[idx], mode));
			idx++;
		}
		while (row.children.length < MAX_VEHICLE_GRID_COLS) {
			row.add(gridPlaceholderCell());
		}
		grid.add(row);
	}
	if (mode === "garage" && source.length === 0) {
		const empty = new UIKit.Container({
			width: "100%",
			minHeight: sc(300),
			alignItems: "center",
			justifyContent: "center",
			padding: sc(32),
			pointerEvents: "none",
		});
		empty.add(
			new UIKit.Text({
				text: "No vehicles in your garage yet. Get one from Shop.",
				fontSize: sc(18),
				color: NUM_COL.muted,
				pointerEvents: "none",
				textAlign: "center",
			}),
		);
		grid.add(empty);
	}
	return grid;
}

function emptyPaneUIKit(msg) {
	const w = new UIKit.Container({
		width: "100%",
		minHeight: sc(220),
		flexShrink: 0,
		alignItems: "center",
		justifyContent: "center",
		padding: sc(32),
		pointerEvents: "none",
	});
	w.add(
		new UIKit.Text({
			text: msg,
			fontSize: sc(18),
			color: NUM_COL.muted,
			pointerEvents: "none",
			textAlign: "center",
		}),
	);
	return w;
}

function renderShopUIKit(parent) {
	const row = new UIKit.Container({
		flexDirection: "row",
		width: "100%",
		height: "100%",
		flexGrow: 1,
		flexShrink: 1,
		minHeight: 0,
		minWidth: 0,
		overflow: "hidden",
		alignItems: "stretch",
		gap: 0,
		pointerEvents: "auto",
	});

	const side = new UIKit.Container({
		width: sc(214),
		flexShrink: 0,
		flexDirection: "column",
		gap: sc(14),
		paddingRight: sc(14),
		pointerEvents: "auto",
	});

	function mkCat(label, cat) {
		const active = shopCategory === cat;
		const b = new UIKit.Container({
			flexDirection: "row",
			alignItems: "center",
			gap: sc(14),
			padding: sc(16),
			paddingLeft: sc(18),
			borderRadius: sc(12),
			borderWidth: 0,
			backgroundColor: active ? NUM_COL.sidebarHi : NUM_COL.bg,
			cursor: "pointer",
			pointerEvents: "auto",
			onClick: function () {
				setShopCategory(cat);
			},
		});
		b.add(categorySvg(cat, active));
		b.add(
			new UIKit.Text({
				text: label,
				fontSize: sc(18),
				fontWeight: active ? "bold" : "600",
				color: active ? NUM_COL.text : NUM_COL.muted,
				pointerEvents: "none",
				textAlign: "left",
			}),
		);
		return b;
	}

	side.add(mkCat("Weapons", SHOP_CATS.WEAPONS));
	side.add(mkCat("Ammo", SHOP_CATS.AMMO));
	side.add(mkCat("Armor", SHOP_CATS.ARMOR));
	side.add(mkCat("Cars", SHOP_CATS.CARS));
	side.add(mkCat("Aircraft", SHOP_CATS.AIRCRAFT));

	const main = new UIKit.Container({
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minWidth: 0,
		minHeight: 0,
		width: "100%",
		height: "100%",
		flexDirection: "column",
		overflow: "hidden",
		pointerEvents: "auto",
	});

	if (shopCategory === SHOP_CATS.CARS) {
		main.add(vehicleGridUIKit("shop"));
	} else if (shopCategory === SHOP_CATS.AIRCRAFT) {
		main.add(emptyPaneUIKit("No aircraft available yet."));
	} else if (shopCategory === SHOP_CATS.WEAPONS) {
		main.add(weaponGridShopUIKit());
	} else if (shopCategory === SHOP_CATS.AMMO) {
		main.add(ammoGridShopUIKit());
	} else {
		main.add(emptyPaneUIKit("No items in this category yet."));
	}

	row.add(side);
	row.add(main);
	const shell = modalBodyShell();
	shell.add(row);
	parent.add(shell);
}

function renderGarageUIKit(parent) {
	const row = new UIKit.Container({
		flexDirection: "row",
		width: "100%",
		height: "100%",
		flexGrow: 1,
		flexShrink: 1,
		minHeight: 0,
		minWidth: 0,
		overflow: "hidden",
		alignItems: "stretch",
		pointerEvents: "auto",
	});

	const side = new UIKit.Container({
		width: sc(214),
		flexShrink: 0,
		flexDirection: "column",
		gap: sc(14),
		paddingRight: sc(14),
		pointerEvents: "auto",
	});

	const cars = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: sc(16),
		paddingLeft: sc(18),
		borderRadius: sc(12),
		backgroundColor: NUM_COL.sidebarHi,
		pointerEvents: "none",
	});
	const carsLeft = new UIKit.Container({ flexDirection: "row", alignItems: "center", gap: sc(10), pointerEvents: "none" });
	carsLeft.add(categorySvg(SHOP_CATS.CARS, true));
	carsLeft.add(
		new UIKit.Text({ text: "Cars", fontSize: sc(18), fontWeight: "bold", color: NUM_COL.text, pointerEvents: "none" }),
	);
	cars.add(carsLeft);
	cars.add(
		new UIKit.Text({
			text: String(ownedVehicleIdSet.size),
			fontSize: sc(15),
			color: NUM_COL.muted,
			pointerEvents: "none",
		}),
	);
	side.add(cars);

	const air = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: sc(16),
		paddingLeft: sc(18),
		borderRadius: sc(12),
		backgroundColor: NUM_COL.bg,
		pointerEvents: "none",
	});
	const airLeft = new UIKit.Container({ flexDirection: "row", alignItems: "center", gap: sc(10), pointerEvents: "none" });
	airLeft.add(categorySvg(SHOP_CATS.AIRCRAFT, false));
	airLeft.add(
		new UIKit.Text({
			text: "Aircraft",
			fontSize: sc(18),
			fontWeight: "600",
			color: NUM_COL.muted,
			pointerEvents: "none",
		}),
	);
	air.add(airLeft);
	air.add(new UIKit.Text({ text: "0", fontSize: sc(15), color: NUM_COL.muted, pointerEvents: "none" }));
	side.add(air);

	const main = new UIKit.Container({
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minWidth: 0,
		minHeight: 0,
		width: "100%",
		height: "100%",
		overflow: "hidden",
		flexDirection: "column",
		pointerEvents: "auto",
	});
	main.add(vehicleGridUIKit("garage"));

	row.add(side);
	row.add(main);
	const shell = modalBodyShell();
	shell.add(row);
	parent.add(shell);
}

function invSlotUIKit(sizePx, label) {
	const s = sc(sizePx);
	const slot = new UIKit.Container({
		width: s,
		height: s,
		borderRadius: sc(8),
		backgroundColor: 0x000000,
		borderWidth: 1,
		borderColor: NUM_COL.border,
		alignItems: "center",
		justifyContent: "center",
		pointerEvents: "none",
	});
	if (label != null) {
		slot.add(
			new UIKit.Text({
				text: String(label),
				fontSize: Math.max(9, sc(11)),
				fontWeight: "bold",
				color: NUM_COL.muted,
				pointerEvents: "none",
			}),
		);
	}
	return slot;
}

function canStemcityRowBePlacedOnLoadout(row) {
	if (!row) return false;
	const t = String(row.itemType || "").toLowerCase();
	if (t === "ammo") return false;
	const id = row.itemId != null ? String(row.itemId) : "";
	if (id.indexOf("ammo:") === 0) return false;
	if (row.itemType === "weapon") return true;
	return id.indexOf("weapon:") === 0;
}

/** Backend hotbar keys only by `inventoryItemId` — never use subdoc `_id` for API payloads. */
function stemcityInventoryCanonicalId(row) {
	if (!row || row.inventoryItemId == null) return "";
	return String(row.inventoryItemId);
}

function stemcityRowMatchesInventoryId(row, invId) {
	if (!row || invId == null || invId === "") return false;
	const want = String(invId);
	if (row.inventoryItemId != null && String(row.inventoryItemId) === want) return true;
	if (row._id != null && String(row._id) === want) return true;
	return false;
}

function findStemcityContentRowByInvId(content, invId) {
	if (!Array.isArray(content) || invId == null || invId === "") return null;
	for (let j = 0; j < content.length; j++) {
		if (stemcityRowMatchesInventoryId(content[j], invId)) return content[j];
	}
	return null;
}

function scheduleStemcityInventoryRenderBody() {
	const run = function () {
		renderBody();
	};
	if (typeof queueMicrotask === "function") queueMicrotask(run);
	else setTimeout(run, 0);
}

function hotbarSlotIndexForInventoryId(hotbarArr, invId) {
	const id = String(invId);
	for (let i = 0; i < hotbarArr.length; i++) {
		if (hotbarArr[i] != null && String(hotbarArr[i]) === id) return i;
	}
	return -1;
}

function filterStemcityBackpackWeaponsAmmoOnly(rows) {
	if (!Array.isArray(rows)) return [];
	return rows.filter(function (row) {
		if (!row) return false;
		const t = row.itemType != null ? String(row.itemType).toLowerCase() : "";
		const id = row.itemId != null ? String(row.itemId) : "";
		if (t === "vehicle") return false;
		if (id.indexOf("vehicle:") === 0) return false;
		if (t === "weapon" || t === "ammo") return true;
		if (id.indexOf("weapon:") === 0 || id.indexOf("ammo:") === 0) return true;
		return false;
	});
}

/** Fingerprint loadout + backpack grid + selection so only rebuild when data or highlight actually changes. */
function stemcityInventoryTabCacheSignature() {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	if (!api || typeof api.snapshot !== "function") return "no-api";
	const snap = api.snapshot();
	const content = Array.isArray(snap.content) ? snap.content : [];
	const hotbarArr = Array.isArray(snap.hotbarContent) ? snap.hotbarContent : [];
	const hotbarSlots = Math.max(1, Math.min(10, Number(snap.hotbarSlots) || 5));
	const bp = filterStemcityBackpackWeaponsAmmoOnly(content);
	const shown = bp.slice(0, STEMCITY_BP_MAX_SLOTS);
	let ids = "";
	for (let i = 0; i < shown.length; i++) {
		if (i) ids += ",";
		const row = shown[i];
		const q = row && row.quantity != null ? String(row.quantity) : "1";
		ids += stemcityInventoryCanonicalId(row) + "@" + q;
	}
	let hb = "";
	for (let i = 0; i < hotbarArr.length; i++) {
		if (i) hb += "|";
		hb += hotbarArr[i] != null ? String(hotbarArr[i]) : "";
	}
	const sel =
		stemcityBackpackSelection != null && stemcityBackpackSelection !== "" ? String(stemcityBackpackSelection) : "";
	const selLoadout =
		stemcityLoadoutSelectionSlot != null && Number.isFinite(Number(stemcityLoadoutSelectionSlot))
			? String(stemcityLoadoutSelectionSlot)
			: "";
	return "s" + String(hotbarSlots) + ":" + hb + ":" + ids + ":sel:" + sel + ":lsel:" + selLoadout;
}

function disposeInventoryTabCache() {
	if (cachedInventoryListShell) {
		try {
			if (cachedInventoryListShell.parent) cachedInventoryListShell.parent.remove(cachedInventoryListShell);
		} catch (_e) {}
		try {
			if (cachedInventoryListShell.dispose) cachedInventoryListShell.dispose();
		} catch (_e) {}
	}
	cachedInventoryListShell = null;
	cachedInventoryListSig = null;
}

function stripContentRootForListBody() {
	if (!contentRoot || !contentRoot.children) return;
	const kids = [];
	for (let i = 0; i < contentRoot.children.length; i++) {
		kids.push(contentRoot.children[i]);
	}
	for (let j = 0; j < kids.length; j++) {
		const ch = kids[j];
		try {
			contentRoot.remove(ch);
		} catch (_e) {}
		if (ch === cachedInventoryListShell) {
			continue;
		}
		if (ch && ch.dispose) {
			try {
				ch.dispose();
			} catch (_e) {}
		}
	}
}

function stemcityRowShortLabel(row) {
	if (!row) return "";
	const id = row.itemId != null ? String(row.itemId) : "";
	const qty = row.quantity != null ? Number(row.quantity) : 1;
	if (id === "weapon:pistol01") return "Pistol";
	if (id === "ammo:pistol") return "Ammo ×" + String(qty);
	return id.length > 14 ? id.slice(0, 12) + "…" : id;
}

function stemcityWeaponCatalogIdFromRow(row) {
	if (!row) return null;
	const itemId = row.itemId != null ? String(row.itemId) : "";
	if (!itemId || itemId.indexOf("weapon:") !== 0) return null;
	for (let i = 0; i < WEAPON_CATALOG.length; i++) {
		const entry = WEAPON_CATALOG[i];
		if (!entry) continue;
		if (entry.itemId && String(entry.itemId) === itemId) return entry.id;
	}
	return itemId.slice("weapon:".length) || null;
}

function stemcityAmmoCatalogIdFromRow(row) {
	if (!row) return null;
	const itemId = row.itemId != null ? String(row.itemId) : "";
	if (!itemId || itemId.indexOf("ammo:") !== 0) return null;
	for (let i = 0; i < AMMO_CATALOG.length; i++) {
		const entry = AMMO_CATALOG[i];
		if (!entry) continue;
		if (entry.itemId && String(entry.itemId) === itemId) return entry.id;
	}
	return itemId.slice("ammo:".length) || null;
}

function stemcityRowAmmoBadgeText(row) {
	if (!row) return "";
	const itemId = row.itemId != null ? String(row.itemId) : "";
	const qty = Math.max(0, Number(row.quantity) || 0);
	const md = row.metadata && typeof row.metadata === "object" ? row.metadata : {};
	if (itemId.indexOf("ammo:") === 0) {
		return "x" + String(qty);
	}
	if (itemId.indexOf("weapon:") === 0) {
		const curCandidates = [md.currentAmmo, md.current, md.ammoInMag, md.clip];
		const capCandidates = [md.capacity, md.magSize, md.magazineSize, md.clipSize, md.maxMagazine];
		let cur = NaN;
		let cap = NaN;
		for (let i = 0; i < curCandidates.length; i++) {
			const n = Number(curCandidates[i]);
			if (Number.isFinite(n)) {
				cur = n;
				break;
			}
		}
		for (let i = 0; i < capCandidates.length; i++) {
			const n = Number(capCandidates[i]);
			if (Number.isFinite(n)) {
				cap = n;
				break;
			}
		}
		if (Number.isFinite(cur) && Number.isFinite(cap)) {
			return String(Math.max(0, Math.floor(cur))) + "/" + String(Math.max(0, Math.floor(cap)));
		}
		if (qty > 0) return String(qty) + "/" + String(qty);
	}
	return "";
}

function invSlotClickableUIKit(sizePx, label, opts) {
	const s = sc(sizePx);
	const onClick = opts && opts.onClick;
	const highlight = opts && opts.highlight;
	const highlightColor = (opts && opts.highlightColor) || NUM_COL.blue;
	const freeSlotHint = !!(opts && opts.freeSlotHint);
	const row = opts && opts.row;
	const cornerLabel = opts && opts.cornerLabel;
	const weaponCatalogId = stemcityWeaponCatalogIdFromRow(row);
	const ammoCatalogId = stemcityAmmoCatalogIdFromRow(row);
	const hasThumb = !!weaponCatalogId || !!ammoCatalogId;
	const ammoBadgeText = stemcityRowAmmoBadgeText(row);
	const borderActive = highlight || freeSlotHint;
	const slot = new UIKit.Container({
		width: s,
		height: s,
		borderRadius: sc(8),
		backgroundColor: 0x000000,
		borderWidth: borderActive ? 2 : 1,
		borderColor: borderActive ? (freeSlotHint && !highlight ? "#f59e0b" : highlightColor) : NUM_COL.border,
		alignItems: "center",
		justifyContent: "center",
		padding: sc(4),
		overflow: "visible",
		cursor: onClick ? "pointer" : "default",
		pointerEvents: onClick ? "auto" : "none",
		onClick: onClick
			? function (e) {
					if (e && e.stopPropagation) e.stopPropagation();
					onClick();
				}
			: undefined,
	});
	if (cornerLabel != null && cornerLabel !== "") {
		const corner = new UIKit.Container({
			positionType: "absolute",
			positionTop: sc(-10),
			positionLeft: sc(-10),
			minWidth: sc(20),
			height: sc(20),
			borderRadius: sc(10),
			backgroundColor: "#ffbf00",
			paddingLeft: sc(5),
			paddingRight: sc(5),
			alignItems: "center",
			justifyContent: "center",
			pointerEvents: "none",
			zIndex: 20,
			renderOrder: 20,
		});
		corner.add(
			new UIKit.Text({
				text: String(cornerLabel),
				fontSize: Math.max(10, sc(12)),
				fontWeight: "bold",
				color: "#111111",
				pointerEvents: "none",
				textAlign: "center",
				zIndex: 21,
				renderOrder: 21,
			}),
		);
		slot.add(corner);
	}
	if (freeSlotHint && !hasThumb) {
		slot.add(
			new UIKit.Text({
				text: "Free Slot",
				fontSize: Math.max(8, sc(9)),
				fontWeight: "600",
				color: NUM_COL.muted,
				textAlign: "center",
				pointerEvents: "none",
			}),
		);
	}
	if (hasThumb) {
		const thumb = new UIKit.Container({
			width: Math.max(sc(30), s - sc(12)),
			height: Math.max(sc(30), s - sc(28)),
			borderRadius: sc(6),
			backgroundColor: 0x000000,
			alignItems: "center",
			justifyContent: "center",
			overflow: "hidden",
			pointerEvents: "none",
		});
		if (weaponCatalogId) mountWeaponThumbUIKit(thumb, weaponCatalogId, { placeholder: "Weapon" });
		else if (ammoCatalogId) mountAmmoThumbUIKit(thumb, ammoCatalogId, { placeholder: "Ammo" });
		slot.add(thumb);
		if (ammoBadgeText) {
			const ammoBadge = new UIKit.Container({
				positionType: "absolute",
				positionRight: sc(-10),
				positionBottom: sc(-10),
				borderRadius: sc(7),
				backgroundColor: "#000000",
				paddingTop: sc(3),
				paddingBottom: sc(3),
				paddingLeft: sc(4),
				paddingRight: sc(4),
				alignItems: "center",
				justifyContent: "center",
				pointerEvents: "none",
				zIndex: 20,
				renderOrder: 20,
			});
			ammoBadge.add(
				new UIKit.Text({
					text: ammoBadgeText,
					fontSize: Math.max(9, sc(10)),
					fontWeight: "bold",
					color: "#facc15",
					pointerEvents: "none",
					textAlign: "center",
					zIndex: 21,
					renderOrder: 21,
				}),
			);
			slot.add(ammoBadge);
		}
		return slot;
	}
	const labelText = label != null ? String(label) : "";
	if (labelText) {
		const fallbackLabel = new UIKit.Container({
			positionType: "absolute",
			positionLeft: sc(4),
			positionRight: sc(4),
			positionBottom: sc(4),
			borderRadius: sc(4),
			backgroundColor: "rgba(0,0,0,0.55)",
			paddingTop: sc(3),
			paddingBottom: sc(3),
			paddingLeft: sc(3),
			paddingRight: sc(3),
			alignItems: "center",
			justifyContent: "center",
			pointerEvents: "none",
		});
		fallbackLabel.add(
			new UIKit.Text({
				text: labelText,
				fontSize: sizePx >= 100 ? Math.max(10, sc(11)) : Math.max(8, sc(9)),
				fontWeight: "600",
				color: NUM_COL.text,
				pointerEvents: "none",
				textAlign: "center",
				lineHeight: 1.1,
			}),
		);
		slot.add(fallbackLabel);
	}
	return slot;
}

function renderInventoryTabUIKit(parent) {
	const api =
		script && script.erth && script.erth.store && script.erth.store.get
			? script.erth.store.get("StemcityInventory")
			: null;
	const snap = api && typeof api.snapshot === "function" ? api.snapshot() : { content: [], hotbarContent: [], hotbarSlots: 5 };
	const content = Array.isArray(snap.content) ? snap.content : [];
	const bpContent = filterStemcityBackpackWeaponsAmmoOnly(content);
	const hotbarSlots = Math.max(1, Math.min(10, Number(snap.hotbarSlots) || getLoadoutSlotCount()));
	const hotbarArr = Array.isArray(snap.hotbarContent) ? snap.hotbarContent : [];
	if (
		stemcityLoadoutSelectionSlot != null &&
		(Number(stemcityLoadoutSelectionSlot) < 0 ||
			Number(stemcityLoadoutSelectionSlot) >= hotbarSlots ||
			!hotbarArr[Number(stemcityLoadoutSelectionSlot)])
	) {
		stemcityLoadoutSelectionSlot = null;
	}
	const selectedLoadoutSlotIndex =
		stemcityLoadoutSelectionSlot != null &&
		Number.isFinite(Number(stemcityLoadoutSelectionSlot)) &&
		Number(stemcityLoadoutSelectionSlot) >= 0 &&
		Number(stemcityLoadoutSelectionSlot) < hotbarSlots
			? Number(stemcityLoadoutSelectionSlot)
			: -1;
	const selectedLoadoutInvId = selectedLoadoutSlotIndex >= 0 && hotbarArr[selectedLoadoutSlotIndex] ? String(hotbarArr[selectedLoadoutSlotIndex]) : "";

	const wrap = new UIKit.Container({
		flexDirection: "column",
		gap: sc(14),
		width: "100%",
		height: "100%",
		minHeight: 0,
		flexGrow: 1,
		overflow: "hidden",
		pointerEvents: "auto",
	});

	if (!api || typeof api.updateHotbarSlots !== "function") {
		wrap.add(
			new UIKit.Text({
				text: "Loadout requires the Stemcity inventory API behavior in this scene (stemcity-inventory-api).",
				fontSize: sc(13),
				color: NUM_COL.muted,
				pointerEvents: "none",
			}),
		);
		const shell0 = modalBodyShell();
		shell0.add(wrap);
		parent.add(shell0);
		return;
	}

	const hint = new UIKit.Container({ width: "100%", pointerEvents: "none" });
	hint.add(
		new UIKit.Text({
			text: stemcityBackpackSelection
				? "Tap a loadout slot to place the selected weapon. Empty loadout slot with nothing selected clears that slot."
				: "Tap a weapon in the backpack to select it, then tap a loadout slot to assign. Tap a weapon that is already on the loadout to jump the HUD to that slot (1–5).",
			fontSize: sc(14),
			color: NUM_COL.muted,
			pointerEvents: "none",
		}),
	);
	wrap.add(hint);

	const body = new UIKit.Container({
		flexDirection: "row",
		gap: sc(24),
		width: "100%",
		minHeight: 0,
		flexGrow: 1,
		alignItems: "flex-start",
		pointerEvents: "auto",
	});

	const loadout = new UIKit.Container({
		width: "30%",
		flexShrink: 0,
		minWidth: 0,
		flexDirection: "column",
		gap: sc(10),
		alignItems: "center",
		pointerEvents: "auto",
	});
	loadout.add(
		new UIKit.Text({
			text: "LOADOUT",
			fontSize: sc(14),
			color: NUM_COL.muted,
			fontWeight: "bold",
			textAlign: "center",
			pointerEvents: "none",
		}),
	);
	const loadGrid = new UIKit.Container({
		flexDirection: "row",
		flexWrap: "wrap",
		gap: sc(16),
		width: "auto",
		maxWidth: "100%",
		justifyContent: "center",
		pointerEvents: "auto",
	});
	for (let i = 0; i < hotbarSlots; i++) {
		const hid = hotbarArr[i];
		const rowH = hid ? findStemcityContentRowByInvId(content, hid) : null;
		const hasLoadoutSelection =
			selectedLoadoutSlotIndex >= 0 && !!hotbarArr[selectedLoadoutSlotIndex];
		const hasBackpackSelection =
			stemcityBackpackSelection != null && stemcityBackpackSelection !== "";
		const hasAnySelection = hasBackpackSelection || hasLoadoutSelection;
		const isEmpty = !hid || !rowH;
		const isLoadoutSelected = selectedLoadoutSlotIndex >= 0 && selectedLoadoutSlotIndex === i;
		(function (slotIndex) {
			const slotEl = invSlotClickableUIKit(STEMCITY_LD_SLOT_PX, null, {
					row: rowH,
					highlight: isLoadoutSelected,
					highlightColor: NUM_COL.blue,
					freeSlotHint: hasAnySelection && isEmpty && !isLoadoutSelected,
					cornerLabel: String(slotIndex + 1),
					onClick: function () {
						const selRaw = stemcityBackpackSelection;
						const sel = selRaw != null && selRaw !== "" ? String(selRaw) : "";
						if (sel) {
							const rowPick = findStemcityContentRowByInvId(content, sel);
							if (!rowPick) {
								console.error("[Stemcity inventory UI] loadout tap: no backpack row for selection", {
									selection: sel,
									contentLength: content.length,
									sample: content.slice(0, 6).map(function (r) {
										return r
											? { inventoryItemId: r.inventoryItemId, _id: r._id, itemId: r.itemId, itemType: r.itemType }
											: null;
									}),
								});
								showInventoryStatusToast("Could not find that item. Try closing and reopening inventory.", "error");
								return;
							}
							if (!canStemcityRowBePlacedOnLoadout(rowPick)) {
								console.error("[Stemcity inventory UI] loadout tap: selection is not a weapon", rowPick);
								showInventoryStatusToast("Only weapons can go on the loadout bar.", "error");
								return;
							}
							const assignId = rowPick.inventoryItemId != null ? String(rowPick.inventoryItemId) : "";
							if (!assignId) {
								console.error("[Stemcity inventory UI] loadout assign: row has no inventoryItemId", rowPick);
								showInventoryStatusToast("This item has no instance id — refresh inventory or re-acquire the weapon.", "error");
								return;
							}
							api.updateHotbarSlots(
								[{ slotIndex: slotIndex, inventoryItemId: assignId }],
								function (resp) {
									if (resp && resp.success) {
										stemcityBackpackSelection = null;
										stemcityLoadoutSelectionSlot = null;
										if (typeof api.activateHotbarSlot === "function") {
											api.activateHotbarSlot(slotIndex, function (_slotResp) {});
										}
										if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
											try {
												EventBus.instance.send(STEMCITY_SET_LOADOUT_SLOT, { slot: slotIndex + 1 });
											} catch (_e) {}
										}
										syncInventoryOwnedVehicles();
										return;
									}
									console.error("[Stemcity inventory UI] updateHotbarSlots failed", {
										slotIndex: slotIndex,
										assignId: assignId,
										code: resp && resp.code,
										message: resp && resp.message,
										resp: resp,
									});
									showInventoryStatusToast(
										(resp && (resp.message || resp.code)) || "Could not update loadout.",
										"error",
									);
								},
							);
							return;
						}
						if (hasLoadoutSelection) {
							const fromIndex = selectedLoadoutSlotIndex;
							const selectedInvId = hotbarArr[fromIndex] != null ? String(hotbarArr[fromIndex]) : "";
							if (selectedInvId && fromIndex !== slotIndex) {
								api.updateHotbarSlots(
									[
										{ slotIndex: fromIndex, inventoryItemId: null },
										{ slotIndex: slotIndex, inventoryItemId: selectedInvId },
									],
									function () {
										stemcityLoadoutSelectionSlot = null;
										syncInventoryOwnedVehicles();
									},
								);
								return;
							}
							if (fromIndex === slotIndex) {
								stemcityLoadoutSelectionSlot = null;
								scheduleStemcityInventoryRenderBody();
								return;
							}
						}
						const hidLocal = hotbarArr[slotIndex];
						const rowForSlot = hidLocal ? findStemcityContentRowByInvId(content, hidLocal) : null;
						if (hidLocal && !rowForSlot) {
							api.updateHotbarSlots([{ slotIndex: slotIndex, inventoryItemId: null }], function () {
								stemcityLoadoutSelectionSlot = null;
								syncInventoryOwnedVehicles();
							});
							return;
						}
						if (rowForSlot && canStemcityRowBePlacedOnLoadout(rowForSlot)) {
							stemcityLoadoutSelectionSlot = slotIndex;
							if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
								try {
									EventBus.instance.send(STEMCITY_SET_LOADOUT_SLOT, { slot: slotIndex + 1 });
								} catch (_e) {}
							}
							scheduleStemcityInventoryRenderBody();
							return;
						}
						api.updateHotbarSlots([{ slotIndex: slotIndex, inventoryItemId: null }], function () {
							stemcityLoadoutSelectionSlot = null;
							syncInventoryOwnedVehicles();
						});
					},
				});
			if (isLoadoutSelected && selectedLoadoutInvId) {
				const removeBtn = new UIKit.Container({
					positionType: "absolute",
					positionTop: sc(-10),
					positionRight: sc(-10),
					width: sc(24),
					height: sc(24),
					alignItems: "center",
					justifyContent: "center",
					borderRadius: sc(12),
					backgroundColor: 0x3f0d0d,
					cursor: "pointer",
					pointerEvents: "auto",
					zIndex: 30,
					renderOrder: 30,
					onClick: function (e) {
						if (e && e.stopPropagation) e.stopPropagation();
						api.updateHotbarSlots([{ slotIndex: slotIndex, inventoryItemId: null }], function () {
							stemcityLoadoutSelectionSlot = null;
							syncInventoryOwnedVehicles();
						});
					},
				});
				removeBtn.add(
					new UIKit.Svg({
						content: SVG_CLOSE,
						width: sc(16),
						height: sc(16),
						color: "#ef4444",
						pointerEvents: "none",
						renderOrder: 31,
					}),
				);
				slotEl.add(removeBtn);
			}
			loadGrid.add(slotEl);
		})(i);
	}
	loadout.add(loadGrid);

	const backpack = new UIKit.Container({
		width: "70%",
		flexDirection: "column",
		flexGrow: 1,
		minWidth: 0,
		gap: sc(8),
		pointerEvents: "auto",
	});
	const maxBp = STEMCITY_BP_MAX_SLOTS;
	const shown = bpContent.slice(0, maxBp);
	const bpHead = new UIKit.Container({
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		width: "100%",
		pointerEvents: "none",
	});
	bpHead.add(
		new UIKit.Text({
			text: "BACKPACK",
			fontSize: sc(14),
			color: NUM_COL.muted,
			fontWeight: "bold",
			pointerEvents: "none",
		}),
	);
	bpHead.add(
		new UIKit.Text({
			text: String(shown.length) + " / " + String(maxBp),
			fontSize: sc(14),
			color: NUM_COL.muted,
			fontWeight: "600",
			pointerEvents: "none",
		}),
	);
	backpack.add(bpHead);

	const bpGrid = new UIKit.Container({
		flexDirection: "column",
		gap: sc(10),
		width: "100%",
		pointerEvents: "auto",
	});
	for (let r = 0; r < STEMCITY_BP_ROWS; r++) {
		const rowWrap = new UIKit.Container({
			flexDirection: "row",
			flexWrap: "no-wrap",
			gap: sc(12),
			width: "100%",
			pointerEvents: "auto",
		});
		for (let c = 0; c < STEMCITY_BP_COLS; c++) {
			const i = r * STEMCITY_BP_COLS + c;
			const entry = shown[i];
			if (!entry) {
				rowWrap.add(invSlotUIKit(STEMCITY_BP_SLOT_PX, null));
				continue;
			}
			const invId = stemcityInventoryCanonicalId(entry);
			const selected = stemcityBackpackSelection && String(stemcityBackpackSelection) === String(invId);
			(function (id, rowRef) {
				rowWrap.add(
					invSlotClickableUIKit(STEMCITY_BP_SLOT_PX, stemcityRowShortLabel(rowRef), {
						row: rowRef,
						highlight: selected,
						onClick: function () {
							if (rowRef && !canStemcityRowBePlacedOnLoadout(rowRef)) {
								showInventoryStatusToast("Only weapons go on the loadout.", "error");
								return;
							}
							if (rowRef && canStemcityRowBePlacedOnLoadout(rowRef) && !id) {
								showInventoryStatusToast("Weapon instance id missing — wait for inventory sync or reopen this panel.", "error");
								return;
							}
							if (rowRef && canStemcityRowBePlacedOnLoadout(rowRef)) {
								const onBar = hotbarSlotIndexForInventoryId(hotbarArr, id);
								if (onBar >= 0) {
									stemcityLoadoutSelectionSlot = onBar;
									if (typeof EventBus !== "undefined" && EventBus.instance && EventBus.instance.send) {
										try {
											EventBus.instance.send(STEMCITY_SET_LOADOUT_SLOT, { slot: onBar + 1 });
										} catch (_e) {}
									}
									showInventoryStatusToast("Loadout slot " + String(onBar + 1) + " selected.", "success");
									stemcityBackpackSelection = null;
									scheduleStemcityInventoryRenderBody();
									return;
								}
							}
							stemcityLoadoutSelectionSlot = null;
							stemcityBackpackSelection = stemcityBackpackSelection === id ? null : id;
							scheduleStemcityInventoryRenderBody();
						},
					}),
				);
			})(invId, entry);
		}
		bpGrid.add(rowWrap);
	}
	backpack.add(bpGrid);

	body.add(loadout);
	body.add(backpack);
	wrap.add(body);
	const shell = modalBodyShell();
	shell.add(wrap);
	parent.add(shell);
}

function renderWeaponShopDetailUIKit(parent) {
	const entry = weaponCatalogEntryById(selectedWeaponCatalogId);
	const title = entry ? entry.label : "Weapon";
	const blurb = entry && entry.desc ? String(entry.desc) : "";
	const owned = entry ? ownsStemcityWeaponCatalogEntry(entry) : false;

	const wrap = new UIKit.Container({
		flexDirection: "column",
		width: "100%",
		minHeight: 0,
		flexGrow: 1,
		gap: sc(12),
		pointerEvents: "auto",
	});
	const head = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-start",
		width: "100%",
		pointerEvents: "auto",
	});
	const backBtn = new UIKit.Container({
		borderWidth: 0,
		backgroundOpacity: 0,
		cursor: "pointer",
		padding: sc(4),
		pointerEvents: "auto",
		onClick: closeDetail,
	});
	backBtn.add(
		new UIKit.Text({
			text: "← Back",
			fontSize: sc(13),
			fontWeight: "600",
			color: NUM_COL.blue,
			pointerEvents: "none",
		}),
	);
	head.add(backBtn);
	wrap.add(head);

	const body = new UIKit.Container({
		flexDirection: "row",
		alignItems: "stretch",
		gap: sc(18),
		flexGrow: 1,
		minHeight: 0,
		overflow: "hidden",
		pointerEvents: "auto",
	});
	const thumb = new UIKit.Container({
		width: "56%",
		flexShrink: 0,
		minWidth: 0,
		minHeight: sc(240),
		alignSelf: "stretch",
		backgroundColor: 0x0f0f10,
		borderRadius: sc(12),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		pointerEvents: "none",
	});
	if (entry) mountWeaponThumbUIKit(thumb, entry.id, { placeholder: "Thumbnail" });
	body.add(thumb);

	const meta = new UIKit.Container({
		flexDirection: "column",
		flexGrow: 1,
		minWidth: 0,
		gap: sc(12),
		padding: sc(14),
		paddingLeft: sc(16),
		paddingRight: sc(16),
		backgroundColor: NUM_COL.panel2,
		borderRadius: sc(12),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		pointerEvents: "auto",
	});
	meta.add(
		new UIKit.Text({
			text: title,
			fontSize: sc(22),
			fontWeight: "800",
			color: NUM_COL.text,
			lineHeight: 1.15,
			textAlign: "center",
			width: "100%",
			pointerEvents: "none",
		}),
	);
	meta.add(
		new UIKit.Text({
			text: blurb,
			fontSize: sc(13),
			color: NUM_COL.muted,
			lineHeight: 1.5,
			flexGrow: 1,
			pointerEvents: "none",
		}),
	);

	const ctaWrap = new UIKit.Container({
		width: "100%",
		marginTop: "auto",
		paddingTop: sc(8),
		flexDirection: "column",
		pointerEvents: "auto",
	});
	const ctaPad = sc(16);
	const ctaPadH = sc(22);
	if (owned) {
		const removeWrap = new UIKit.Container({ width: "100%", paddingBottom: sc(8), pointerEvents: "auto" });
		removeWrap.add(
			makeRemoveButtonUIKit(function () {
				if (entry) removeStemcityWeapon(entry);
				closeDetail();
			}, true),
		);
		ctaWrap.add(removeWrap);
	} else {
		const freeBtn = new UIKit.Container({
			width: "100%",
			padding: ctaPad,
			paddingLeft: ctaPadH,
			paddingRight: ctaPadH,
			borderRadius: sc(12),
			backgroundColor: NUM_COL.detailFreeBg,
			cursor: "pointer",
			pointerEvents: "auto",
			alignItems: "center",
			justifyContent: "center",
			onClick: function () {
				if (entry) buyStemcityWeaponFree(entry);
			},
		});
		freeBtn.add(
			new UIKit.Text({
				text: "Get it for free",
				fontSize: sc(16),
				fontWeight: "bold",
				color: NUM_COL.detailFreeText,
				pointerEvents: "none",
				textAlign: "center",
			}),
		);
		ctaWrap.add(freeBtn);
	}
	meta.add(ctaWrap);
	body.add(meta);
	wrap.add(body);
	const shell = modalBodyShell();
	shell.add(wrap);
	parent.add(shell);
}

function renderAmmoShopDetailUIKit(parent) {
	const entry = ammoCatalogEntryById(selectedAmmoCatalogId);
	const title = entry ? entry.label : "Ammo";
	const blurb = entry && entry.desc ? String(entry.desc) : "";
	const owned = entry ? ownsStemcityAmmoCatalogEntry(entry) : false;

	const wrap = new UIKit.Container({
		flexDirection: "column",
		width: "100%",
		minHeight: 0,
		flexGrow: 1,
		gap: sc(12),
		pointerEvents: "auto",
	});
	const head = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-start",
		width: "100%",
		pointerEvents: "auto",
	});
	const backBtn = new UIKit.Container({
		borderWidth: 0,
		backgroundOpacity: 0,
		cursor: "pointer",
		padding: sc(4),
		pointerEvents: "auto",
		onClick: closeDetail,
	});
	backBtn.add(
		new UIKit.Text({
			text: "← Back",
			fontSize: sc(13),
			fontWeight: "600",
			color: NUM_COL.blue,
			pointerEvents: "none",
		}),
	);
	head.add(backBtn);
	wrap.add(head);

	const body = new UIKit.Container({
		flexDirection: "row",
		alignItems: "stretch",
		gap: sc(18),
		flexGrow: 1,
		minHeight: 0,
		overflow: "hidden",
		pointerEvents: "auto",
	});
	const thumb = new UIKit.Container({
		width: "56%",
		flexShrink: 0,
		minWidth: 0,
		minHeight: sc(240),
		alignSelf: "stretch",
		backgroundColor: 0x0f0f10,
		borderRadius: sc(12),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		pointerEvents: "none",
	});
	if (entry) mountAmmoThumbUIKit(thumb, entry.id, { placeholder: "Thumbnail" });
	body.add(thumb);

	const meta = new UIKit.Container({
		flexDirection: "column",
		flexGrow: 1,
		minWidth: 0,
		gap: sc(12),
		padding: sc(14),
		paddingLeft: sc(16),
		paddingRight: sc(16),
		backgroundColor: NUM_COL.panel2,
		borderRadius: sc(12),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		pointerEvents: "auto",
	});
	meta.add(
		new UIKit.Text({
			text: title,
			fontSize: sc(22),
			fontWeight: "800",
			color: NUM_COL.text,
			lineHeight: 1.15,
			textAlign: "center",
			width: "100%",
			pointerEvents: "none",
		}),
	);
	meta.add(
		new UIKit.Text({
			text: blurb,
			fontSize: sc(13),
			color: NUM_COL.muted,
			lineHeight: 1.5,
			flexGrow: 1,
			pointerEvents: "none",
		}),
	);

	const ctaWrap = new UIKit.Container({
		width: "100%",
		marginTop: "auto",
		paddingTop: sc(8),
		flexDirection: "column",
		pointerEvents: "auto",
	});
	const ctaPad = sc(16);
	const ctaPadH = sc(22);
	const freeBtn = new UIKit.Container({
		width: "100%",
		padding: ctaPad,
		paddingLeft: ctaPadH,
		paddingRight: ctaPadH,
		borderRadius: sc(12),
		backgroundColor: NUM_COL.detailFreeBg,
		cursor: "pointer",
		pointerEvents: "auto",
		alignItems: "center",
		justifyContent: "center",
		onClick: function () {
			if (entry) buyStemcityAmmoPack(entry);
		},
	});
	freeBtn.add(
		new UIKit.Text({
			text: entry
				? (owned ? "Add +" + String(entry.packSize || 12) + " more (free)" : "Get +" + String(entry.packSize || 12) + " (free)")
				: "Get",
			fontSize: sc(16),
			fontWeight: "bold",
			color: NUM_COL.detailFreeText,
			pointerEvents: "none",
			textAlign: "center",
		}),
	);
	ctaWrap.add(freeBtn);
	meta.add(ctaWrap);
	body.add(meta);
	wrap.add(body);
	const shell = modalBodyShell();
	shell.add(wrap);
	parent.add(shell);
}

function renderDetailUIKit(parent) {
	const veh = vehicleEntryById(selectedVehicleId);
	const title = veh ? veh.label : selectedVehicleId;
	const blurb = veh && veh.desc ? String(veh.desc) : "No description on file for this vehicle.";

	const wrap = new UIKit.Container({
		flexDirection: "column",
		width: "100%",
		minHeight: 0,
		flexGrow: 1,
		gap: sc(12),
		pointerEvents: "auto",
	});

	const head = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-start",
		width: "100%",
		pointerEvents: "auto",
	});
	const backBtn = new UIKit.Container({
		borderWidth: 0,
		backgroundOpacity: 0,
		cursor: "pointer",
		padding: sc(4),
		pointerEvents: "auto",
		onClick: closeDetail,
	});
	backBtn.add(
		new UIKit.Text({
			text: "← Back",
			fontSize: sc(13),
			fontWeight: "600",
			color: NUM_COL.blue,
			pointerEvents: "none",
		}),
	);
	head.add(backBtn);
	wrap.add(head);

	const body = new UIKit.Container({
		flexDirection: "row",
		alignItems: "stretch",
		gap: sc(18),
		flexGrow: 1,
		minHeight: 0,
		overflow: "hidden",
		pointerEvents: "auto",
	});

	const thumb = new UIKit.Container({
		width: "56%",
		flexShrink: 0,
		minWidth: 0,
		minHeight: sc(240),
		alignSelf: "stretch",
		backgroundColor: 0x0f0f10,
		borderRadius: sc(12),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		pointerEvents: "none",
	});
	if (veh) mountVehicleThumbUIKit(thumb, veh.id, { placeholder: "Thumbnail", imgMinHeightPx: 260 });
	body.add(thumb);

	const meta = new UIKit.Container({
		flexDirection: "column",
		flexGrow: 1,
		minWidth: 0,
		gap: sc(12),
		padding: sc(14),
		paddingLeft: sc(16),
		paddingRight: sc(16),
		backgroundColor: NUM_COL.panel2,
		borderRadius: sc(12),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		pointerEvents: "auto",
	});

	const titleRow = new UIKit.Container({
		width: "100%",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		pointerEvents: "none",
	});
	titleRow.add(
		new UIKit.Text({
			text: title,
			fontSize: sc(22),
			fontWeight: "800",
			color: NUM_COL.text,
			lineHeight: 1.15,
			textAlign: "center",
			width: "100%",
			pointerEvents: "none",
		}),
	);
	meta.add(titleRow);
	meta.add(
		new UIKit.Text({
			text: blurb,
			fontSize: sc(13),
			color: NUM_COL.muted,
			lineHeight: 1.5,
			flexGrow: 1,
			pointerEvents: "none",
		}),
	);

	const ctaWrap = new UIKit.Container({
		width: "100%",
		marginTop: "auto",
		paddingTop: sc(8),
		flexDirection: "column",
		pointerEvents: "auto",
	});

	const ctaPad = sc(16);
	const ctaPadH = sc(22);

	if (detailContext === "garage") {
		const removeWrap = new UIKit.Container({ width: "100%", paddingBottom: sc(8), pointerEvents: "auto" });
		const removeBtn = makeRemoveButtonUIKit(function () {
			if (!selectedVehicleId) return;
			removeVehicleFromGarage(selectedVehicleId);
			closeDetail();
		}, true);
		removeWrap.add(removeBtn);
		ctaWrap.add(removeWrap);

		const spawnLbl = new UIKit.Text({
			text: "SPAWN",
			fontSize: sc(16),
			fontWeight: "bold",
			color: 0xffffff,
			pointerEvents: "none",
		});
		const btn = new UIKit.Container({
			width: "100%",
			padding: ctaPad,
			paddingLeft: ctaPadH,
			paddingRight: ctaPadH,
			borderRadius: sc(12),
			backgroundColor: NUM_COL.blue,
			cursor: "pointer",
			pointerEvents: "auto",
			alignItems: "center",
			justifyContent: "center",
			onClick: function () {
				if (isSpawnCoolingDown(selectedVehicleId)) return;
				if (selectedVehicleId) spawnVehicle(selectedVehicleId);
			},
		});
		btn.add(spawnLbl);
		spawnButtonEls.push({
			btn: btn,
			label: spawnLbl,
			vehicleId: selectedVehicleId,
			spawnLabelIdle: "SPAWN",
		});
		ctaWrap.add(btn);
	} else {
		const owned = ownsVehicle(selectedVehicleId);
		const freeBtn = new UIKit.Container({
			width: "100%",
			padding: ctaPad,
			paddingLeft: ctaPadH,
			paddingRight: ctaPadH,
			borderRadius: sc(12),
			backgroundColor: owned ? NUM_COL.shopCtaOwnedBg : NUM_COL.detailFreeBg,
			cursor: owned ? "default" : "pointer",
			pointerEvents: owned ? "none" : "auto",
			alignItems: "center",
			justifyContent: "center",
			onClick: function () {
				if (owned || !selectedVehicleId) return;
				buyVehicleForFree(selectedVehicleId);
			},
		});
		freeBtn.add(
			new UIKit.Text({
				text: owned ? "Owned" : "Get it for free",
				fontSize: sc(16),
				fontWeight: "bold",
				color: owned ? NUM_COL.muted : NUM_COL.detailFreeText,
				pointerEvents: "none",
				textAlign: "center",
			}),
		);
		ctaWrap.add(freeBtn);
	}

	meta.add(ctaWrap);
	body.add(meta);
	wrap.add(body);
	const shell = modalBodyShell();
	shell.add(wrap);
	parent.add(shell);
}

function renderBody() {
	if (!contentRoot) return;
	contentRenderGeneration++;
	spawnButtonEls = [];

	if (viewMode === "detail") {
		if (cachedInventoryListShell && cachedInventoryListShell.parent === contentRoot) {
			try {
				contentRoot.remove(cachedInventoryListShell);
			} catch (_e) {}
		}
		clearChildren(contentRoot);
		if (shopDetailKind === "weapon" && selectedWeaponCatalogId) {
			renderWeaponShopDetailUIKit(contentRoot);
			refreshSpawnCooldownUI();
			return;
		}
		if (shopDetailKind === "ammo" && selectedAmmoCatalogId) {
			renderAmmoShopDetailUIKit(contentRoot);
			refreshSpawnCooldownUI();
			return;
		}
		if (shopDetailKind === "vehicle" && selectedVehicleId) {
			renderDetailUIKit(contentRoot);
			refreshSpawnCooldownUI();
			return;
		}
	}

	stripContentRootForListBody();

	if (mainTab === MAIN_TABS.INVENTORY) {
		const invSig = stemcityInventoryTabCacheSignature();
		if (cachedInventoryListShell && cachedInventoryListSig === invSig) {
			contentRoot.add(cachedInventoryListShell);
		} else {
			if (cachedInventoryListShell) {
				disposeInventoryTabCache();
			}
			renderInventoryTabUIKit(contentRoot);
			const ch = contentRoot.children;
			cachedInventoryListShell = ch.length ? ch[ch.length - 1] : null;
			cachedInventoryListSig = invSig;
		}
	} else {
		if (mainTab === MAIN_TABS.SHOP) {
			renderShopUIKit(contentRoot);
		} else {
			renderGarageUIKit(contentRoot);
		}
	}
	refreshSpawnCooldownUI();
}

function mainTabButtonUIKit(label, tabId) {
	const lab = new UIKit.Text({
		text: label,
		fontSize: sc(24),
		color: NUM_COL.tabInactive,
		fontWeight: "500",
		pointerEvents: "none",
	});
	const b = new UIKit.Container({
		borderWidth: 0,
		backgroundOpacity: 0,
		cursor: "pointer",
		padding: 0,
		paddingBottom: sc(4),
		pointerEvents: "auto",
		onClick: function () {
			setMainTab(tabId);
		},
	});
	b.add(lab);
	b._stemcityTabLabel = lab;
	return b;
}

function buildUIKit() {
	if (fullRoot) return;

	const renderer = gameManager && (gameManager.renderer || (gameManager.app && gameManager.app.renderer));
	if (!renderer || typeof UIKit === "undefined" || !UIKit.Fullscreen) return;

	const { w: modalW, h: modalH } = computeModalSizePx();

	fullRoot = new UIKit.Fullscreen(renderer, {
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		padding: 0,
		backgroundOpacity: 0,
		pointerEvents: "none",
		visibility: "hidden",
		zIndex: 6000,
		renderOrder: 1,
		"*": { renderOrder: 1 },
		distanceToCamera: 0.5,
	});

	overlayEl = new UIKit.Container({
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		positionType: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		backgroundColor: "transparent",
		depthTest: false,
		depthWrite: false,
		pointerEvents: "none",
		visibility: "hidden",
		zIndex: 6000,
		renderOrder: 1,
		onClick: closeModal,
	});

	modalPanel = new UIKit.Container({
		flexDirection: "column",
		width: modalW,
		height: modalH,
		padding: sc(22),
		backgroundColor: MODAL_PANEL_BG_RGBA,
		opacity: 1,
		borderRadius: sc(14),
		borderWidth: 1,
		borderColor: NUM_COL.border,
		overflow: "hidden",
		pointerEvents: "auto",
		zIndex: 6001,
		renderOrder: 1,
		depthTest: false,
		depthWrite: false,
		onClick: function (e) {
			if (e && e.stopPropagation) e.stopPropagation();
		},
	});

	const top = new UIKit.Container({
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		width: "100%",
		marginBottom: sc(6),
		flexShrink: 0,
		pointerEvents: "auto",
	});

	const leftTop = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		gap: sc(26),
		flexGrow: 1,
		pointerEvents: "auto",
	});

	const bShop = mainTabButtonUIKit("Shop", MAIN_TABS.SHOP);
	const bGarage = mainTabButtonUIKit("Garage", MAIN_TABS.GARAGE);
	const bInv = mainTabButtonUIKit("Inventory", MAIN_TABS.INVENTORY);
	tabLabelShop = bShop._stemcityTabLabel;
	tabLabelGarage = bGarage._stemcityTabLabel;
	tabLabelInv = bInv._stemcityTabLabel;
	leftTop.add(bShop);
	leftTop.add(bGarage);
	leftTop.add(bInv);

	const rightTop = new UIKit.Container({
		flexDirection: "row",
		alignItems: "center",
		gap: sc(10),
		pointerEvents: "auto",
	});

	const lvlPill = new UIKit.Container({
		padding: sc(9),
		paddingLeft: sc(14),
		paddingRight: sc(14),
		borderRadius: sc(20),
		backgroundColor: NUM_COL.panel2,
		pointerEvents: "none",
	});
	textLevel = new UIKit.Text({
		text: "Lvl —",
		fontSize: sc(12),
		fontWeight: "600",
		color: NUM_COL.text,
		pointerEvents: "none",
	});
	lvlPill.add(textLevel);

	const cashPill = new UIKit.Container({
		padding: sc(9),
		paddingLeft: sc(16),
		paddingRight: sc(16),
		borderRadius: sc(20),
		backgroundColor: NUM_COL.moneyPillBg,
		borderWidth: 1,
		borderColor: NUM_COL.moneyPillBorder,
		pointerEvents: "none",
	});
	textMoney = new UIKit.Text({
		text: "$—",
		fontSize: sc(13),
		fontWeight: "bold",
		color: NUM_COL.green,
		pointerEvents: "none",
	});
	cashPill.add(textMoney);

	const closeBtn = new UIKit.Container({
		width: sc(32),
		height: sc(32),
		alignItems: "center",
		justifyContent: "center",
		borderRadius: sc(6),
		borderWidth: 0,
		backgroundColor: NUM_COL.closeBtnBg,
		cursor: "pointer",
		pointerEvents: "auto",
		onClick: closeModal,
	});
	closeBtn.add(
		new UIKit.Svg({
			content: SVG_CLOSE,
			width: sc(18),
			height: sc(18),
			color: NUM_COL.muted,
			pointerEvents: "none",
			renderOrder: 1,
		}),
	);

	rightTop.add(lvlPill);
	rightTop.add(cashPill);
	rightTop.add(closeBtn);

	top.add(leftTop);
	top.add(rightTop);

	const headerRule = new UIKit.Container({
		width: "100%",
		height: 1,
		marginBottom: sc(12),
		backgroundColor: NUM_COL.border,
		opacity: 0.85,
		flexShrink: 0,
		pointerEvents: "none",
	});

	contentRoot = new UIKit.Container({
		flexDirection: "column",
		width: "100%",
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minHeight: 0,
		overflow: "hidden",
		alignItems: "stretch",
		alignContent: "stretch",
		pointerEvents: "auto",
	});

	const foot = new UIKit.Container({
		flexDirection: "row",
		justifyContent: "flex-end",
		width: "100%",
		marginTop: sc(8),
		flexShrink: 0,
		pointerEvents: "none",
	});
	foot.add(
		new UIKit.Text({
			text: "Esc / Tab to close",
			fontSize: sc(11),
			color: NUM_COL.muted,
			pointerEvents: "none",
		}),
	);

	modalPanel.add(top);
	modalPanel.add(headerRule);
	modalPanel.add(contentRoot);
	modalPanel.add(foot);

	overlayEl.add(modalPanel);
	fullRoot.add(overlayEl);

	if (gameManager.uiCamera && gameManager.uiCamera.add) gameManager.uiCamera.add(fullRoot);
	else if (gameManager.scene && gameManager.scene.add) gameManager.scene.add(fullRoot);

	UIKitPointerEvents.registerRoot(fullRoot);

	syncTabStyles();
	renderBody();
	updatePlayerInfoDisplay(lastLevel, lastMoney);

	/* detach overlay while closed so UIKit does not keep a full-screen layer in the scene. */
	try {
		if (overlayEl.parent && overlayEl.parent.remove) overlayEl.parent.remove(overlayEl);
	} catch (_e) {}
	fullRoot.setProperties({ visibility: "hidden", pointerEvents: "none" });
}

function openModal() {
	if (!overlayEl || !fullRoot) return;
	isOpen = true;
	setCameraPointerLockOnStartEnabled(false);
	unlockCameraPointerNow();
	if (!overlayEl.parent || overlayEl.parent !== fullRoot) {
		try {
			fullRoot.add(overlayEl);
		} catch (_e) {}
	}
	fullRoot.setProperties({ visibility: "visible", pointerEvents: "auto" });
	overlayEl.setProperties({ visibility: "visible", pointerEvents: "auto" });
	emitInventoryModal(true);
	refreshPlayerEconomy();
	syncInventoryOwnedVehicles();
	renderBody();
}

function closeModal() {
	if (!overlayEl || !fullRoot) return;
	isOpen = false;
	setCameraPointerLockOnStartEnabled(true);
	viewMode = "list";
	selectedVehicleId = null;
	shopDetailKind = "vehicle";
	selectedWeaponCatalogId = null;
	selectedAmmoCatalogId = null;
	stemcityBackpackSelection = null;
	stemcityLoadoutSelectionSlot = null;
	overlayEl.setProperties({ visibility: "hidden", pointerEvents: "none" });
	fullRoot.setProperties({ visibility: "hidden", pointerEvents: "none" });
	try {
		if (overlayEl.parent && overlayEl.parent.remove) overlayEl.parent.remove(overlayEl);
	} catch (_e) {}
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
	uiMode = false;
	subscribeBus();
	emitInventoryModal(false);
	refreshPlayerEconomy();
	syncInventoryOwnedVehicles();
}

function setupFull() {
	if (mounted || !gameManager) return;
	if (typeof UIKit === "undefined" || !UIKit.Fullscreen) {
		setupMinimal();
		return;
	}
	const renderer = gameManager.renderer || (gameManager.app && gameManager.app.renderer);
	if (!renderer) {
		setupMinimal();
		return;
	}
	UIKitPointerEvents.initialize(gameManager);
	if (typeof UIKit.reversePainterSortStable !== "undefined") {
		try {
			renderer.setTransparentSort(UIKit.reversePainterSortStable);
		} catch (_e) {}
	}
	buildUIKit();
	if (!fullRoot) {
		try {
			UIKitPointerEvents.deinitialize();
		} catch (_e) {}
		setupMinimal();
		return;
	}
	mounted = true;
	uiMode = true;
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

function destroyUIKit() {
	unbindKeys();
	unsubscribeBus();
	setCameraPointerLockOnStartEnabled(true);
	if (fullRoot) {
		try {
			UIKitPointerEvents.unregisterRoot(fullRoot);
		} catch (_e) {}
		try {
			if (fullRoot.parent) fullRoot.parent.remove(fullRoot);
		} catch (_e) {}
		try {
			fullRoot.dispose();
		} catch (_e) {}
		try {
			UIKitPointerEvents.deinitialize();
		} catch (_e) {}
	}
	disposeInventoryTabCache();
	fullRoot = null;
	overlayEl = null;
	modalPanel = null;
	contentRoot = null;
	textLevel = null;
	textMoney = null;
	tabLabelShop = null;
	tabLabelGarage = null;
	tabLabelInv = null;
}

// -----------------------------------------------------------------------------
// Script lifecycle
// -----------------------------------------------------------------------------
script.init = function (game) {
	gameManager = game;
	uiScale = (script.attributes && Number(script.attributes.uiScale)) || 0.72;
	toggleKeyCode = (script.attributes && script.attributes.inventoryToggleKey) || "Tab";
	publishWeaponThumbGlobals();
	if (script.attributes && script.attributes.stemcityGameId) {
		if (script && script.erth && script.erth.store && script.erth.store.set) {
			script.erth.store.set("__stemcityGameId", String(script.attributes.stemcityGameId));
		}
	}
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
	if (!mounted || !uiMode || !isOpen) return;
	if (typeof UIKitPointerEvents !== "undefined" && UIKitPointerEvents.update) {
		UIKitPointerEvents.update(_deltaTime);
	}
	if (spawnButtonEls.length) refreshSpawnCooldownUI();
};

script.dispose = function () {
	clearLoginWaiters();
	destroyUIKit();
	gameManager = null;
	mounted = false;
	uiMode = false;
	isOpen = false;
	if (script && script.erth && script.erth.store && script.erth.store.set) {
		script.erth.store.set("__stemcityInventoryIsOpen", false);
		script.erth.store.set("__stemcityOwnedVehicleIds", new Set());
	}
	ownedInventoryItemIdsByVehicleId = {};
};
