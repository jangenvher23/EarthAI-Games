	/*
	Weapon pickup behavior

	attributes = {
		weaponPrefab: prefab,
		triggerPickupEvent: string,
		allowRespawn: boolean,
		respawnTime: number,
		weaponInventoryTag: string // e.g. weapon-pistol01; gates pickup if already owned inInventory
	}
	*/

	const script = this;

	const defaults = {
		triggerPickupEvent: 'weapon:pickup',
		allowRespawn: false,
		respawnTime: 10,
		weaponInventoryTag: 'weapon-pistol01',
	};

	let gameManager;
	let isPickedUp = false;
	let respawnTimer = 0;

	const pickupBox = new THREE.Box3();
	const playerBox = new THREE.Box3();

	function getObjectTagsLower(obj) {
		const out = [];
		if (!obj || !obj.userData) return out;
		const rawArray = obj.userData.tags;
		if (Array.isArray(rawArray)) {
			for (let i = 0; i < rawArray.length; i++) {
				const t = rawArray[i];
				if (typeof t === "string" && t.trim()) out.push(t.trim().toLowerCase());
			}
		}
		return out;
	}

	function resolveWeaponInventoryTag() {
		const fallback =
			script.attributes.weaponInventoryTag != null ? script.attributes.weaponInventoryTag : defaults.weaponInventoryTag;
		if (!script.target) return fallback;
		const tags = getObjectTagsLower(script.target);
		for (let i = 0; i < tags.length; i++) {
			if (tags[i] === "weapon-pistol01") return "weapon-pistol01";
		}
		return fallback;
	}

	script.init = function(game) {
		gameManager = game;
		const tag = resolveWeaponInventoryTag();
		if (tag === "weapon-pistol01" && script.attributes.weaponPrefab) {
			if (script && script.erth && script.erth.store && script.erth.store.set) {
				script.erth.store.set("__stemcityPistolWeaponPrefab", script.attributes.weaponPrefab);
			}
		}
	};

	script.dispose = function() {
	};

	script.update = function(deltaTime = 0) {
		if (isPickedUp) {
			const allowRespawn = script.attributes.allowRespawn ?? defaults.allowRespawn;
			if (allowRespawn) {
				respawnTimer += deltaTime;
				const respawnTime = script.attributes.respawnTime ?? defaults.respawnTime;
				if (respawnTimer >= respawnTime) {
					if (script.target) {
						script.target.visible = true;
					}
					isPickedUp = false;
					respawnTimer = 0;
				}
			}
			return;
		}

		if (!script.target || !gameManager.player) {
			return;
		}

		if (!script.target.visible) {
			return;
		}

		const player = gameManager.player;

		pickupBox.setFromObject(script.target);
		playerBox.setFromObject(player);

		if (pickupBox.intersectsBox(playerBox)) {
			onCollision(player);
		}
	};

	function finishPickup(prefab, pickupEvent) {
		EventBus.instance.send(pickupEvent, { prefab });
		const allowRespawn = script.attributes.allowRespawn ?? defaults.allowRespawn;
		if (allowRespawn) {
			startRespawnTimer();
		} else {
			destroySelf();
		}
	}

	function onCollision(player) {
		if (isPickedUp) {
			return;
		}

		console.warn("Weapon Pickup collided with player", player, "Prefab:", script.attributes.weaponPrefab);
		const prefab = script.attributes.weaponPrefab;
		if (!prefab || !player) {
			return;
		}

		const pickupEvent = script.attributes.triggerPickupEvent || defaults.triggerPickupEvent;
		const tag = resolveWeaponInventoryTag();
		const api =
			script && script.erth && script.erth.store && script.erth.store.get
				? script.erth.store.get("StemcityInventory")
				: null;

		if (api && typeof api.ownsWeaponTag === "function" && api.ownsWeaponTag(tag)) {
			return;
		}

		isPickedUp = true;

		if (api && typeof api.grantWeaponPickup === "function") {
			api.grantWeaponPickup(tag, function (ok) {
				if (!ok) {
					isPickedUp = false;
					return;
				}
				finishPickup(prefab, pickupEvent);
			});
			return;
		}

		finishPickup(prefab, pickupEvent);
	}

	function startRespawnTimer() {
		if (script.target) {
			script.target.visible = false;
		}
		respawnTimer = 0;
	}

	function destroySelf() {
		if (!script.target) {
			return;
		}

		if (script.target.parent) {
			script.target.parent.remove(script.target);
		}
	}
