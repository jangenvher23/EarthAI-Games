/* TR Wing Physics — Icarus aero system.
   Ported from TriggerRally vehicle.js wing section.
   Reads body/input state from trVehicleController; applies aero forces. */
   let game;
   const CLAMP = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
   
   // Pre-allocated math objects (never allocate in fixedUpdate)
   const _torqueA = new THREE.Vector3();
   const _torqueB = new THREE.Vector3();
   const _torqueFin = new THREE.Vector3();
   const _force = new THREE.Vector3();
   const _angTarget = new THREE.Vector3();
   
   const attrs = {};
   let erth;
   
   function initializeWingMasses(body) {
     this.origAngMass = body.angMass.clone();
     this.origAngMassInv = body.angMassInv.clone();
     const guess = this.origAngMass.x;
     this.wingAngMass.set(guess, guess * 2, guess);
     const guessInv = guess !== 0 ? 1 / guess : 0;
     this.wingAngMassInv.set(guessInv, guessInv * 2, guessInv);
     this.angMassInitialized = true;
   }
   
   this.init = function (_game) {
     erth = this.erth;
     Object.assign(attrs, this.attributes);
     this.wingFold = 0;
     this.foldTimer = 0;
     this.origAngMass = new THREE.Vector3();
     this.origAngMassInv = new THREE.Vector3();
     this.wingAngMass = new THREE.Vector3();
     this.wingAngMassInv = new THREE.Vector3();
     this.angMassInitialized = false;
   };
   
   this.fixedUpdate = function (dt) {
     if (!attrs.hasWings) return;
   
     const store = erth.store;
     const vehicleBehavior = erth.behaviors.find(this.gameObject, 'tr.vehicleController');
     if (!vehicleBehavior) return;
     const body = vehicleBehavior.body;
     if (!body) return;
   
     // Initialize angular mass on first run
     if (!this.angMassInitialized && body.angMass) {
       initializeWingMasses.call(this, body);
     }
   
     // --- Wing fold/unfold logic ---
     const hasContact = store.get('tr_grounded') || false;
     const timeOut = attrs.foldTimeout;
     const foldRate = attrs.foldRate;
     let wingsShouldFold = true;
   
     if (hasContact) {
       // Landing: reset fold timer, wings should fold
       if (this.foldTimer >= timeOut) {
         store.set('tr_sfxEvent', 'sfx:hydraulic');
       }
       this.foldTimer = 0;
       wingsShouldFold = true;
     } else {
       // Airborne: count up fold timer
       if (this.foldTimer < timeOut) {
         this.foldTimer += dt;
         if (this.foldTimer >= timeOut) {
           wingsShouldFold = false;
         }
       }
       if (this.foldTimer >= timeOut) {
         wingsShouldFold = false;
       } else {
         wingsShouldFold = true;
       }
     }
   
     // Apply fold / unfold
     if (wingsShouldFold) {
       if (this.wingFold === 0) {
         store.set('tr_sfxEvent', 'sfx:hydraulic');
       }
       if (this.wingFold < 1) {
         this.wingFold += dt * foldRate;
         if (this.wingFold >= 1) {
           this.wingFold = 1;
           store.set('tr_sfxEvent', 'sfx:slam');
         }
       }
     } else {
       if (this.wingFold === 1) {
         store.set('tr_sfxEvent', 'sfx:hydraulic');
       }
       if (this.wingFold > 0) {
         this.wingFold -= dt * foldRate;
         if (this.wingFold <= 0) {
           this.wingFold = 0;
           store.set('tr_sfxEvent', 'sfx:slam');
         }
       }
     }
   
     const wingFactor = 1 - this.wingFold;
     store.set('tr_wingFold', this.wingFold);
   
     // --- Angular mass interpolation ---
     if (this.angMassInitialized && body.angMass) {
       const oam = this.origAngMass;
       const wam = this.wingAngMass;
       body.angMass.set(
         oam.x + (wam.x - oam.x) * wingFactor,
         oam.y + (wam.y - oam.y) * wingFactor,
         oam.z + (wam.z - oam.z) * wingFactor
       );
       const oami = this.origAngMassInv;
       const wami = this.wingAngMassInv;
       body.angMassInv.set(
         oami.x + (wami.x - oami.x) * wingFactor,
         oami.y + (wami.y - oami.y) * wingFactor,
         oami.z + (wami.z - oami.z) * wingFactor
       );
     }
   
     // Angular damping: pow(10, base + range * wingFactor)
     body.angDamping = Math.pow(10, attrs.angDampingBase + attrs.angDampingRange * wingFactor);
   
     // Scale aero coefficients by wingFactor (source multiplied all by wingFactor)
     const liftX = attrs.liftX * wingFactor;
     const liftY = attrs.liftY * wingFactor;
     const linDragX = attrs.linDragX * wingFactor;
     const linDragY = attrs.linDragY * wingFactor;
     const linDragZ = attrs.linDragZ * wingFactor;
     const finEffectX = attrs.finEffectX * wingFactor;
     const finEffectY = attrs.finEffectY * wingFactor;
     const finEffectZ = attrs.finEffectZ * wingFactor;
     const turnRateA = attrs.turnRateA * wingFactor;
     const turnRateB = attrs.turnRateB * wingFactor;
   
     // --- Local velocities ---
     const llv = body.getLocLinearVel();
     const locLinVelX = llv.x;
     const locLinVelY = llv.y;
     const locLinVelZ = llv.z;
     // Note: source comment says getLocAngularVel overwrites llv buffer
     const locAngVel = body.getLocAngularVel();
   
     const logFwdVel = Math.log(Math.abs(locLinVelZ) + 0.5);
   
     // --- Control surface inputs ---
     const input = vehicleBehavior.controller ? vehicleBehavior.controller.input : null;
     const turn = vehicleBehavior.wheelTurnPos || 0;
   
     if (input && body.oriMat) {
       const elements = body.oriMat.elements;
       const pitch = Math.acos(CLAMP(elements[10], -1, 1));
       const roll = Math.asin(CLAMP(elements[2], -1, 1));
   
       let angX = 0.05 + Math.PI / 2 - pitch + (input.throttle - input.brake) * 0.6;
       let angY = turn * 0.8;
       let angZ = turn * 0.2 - roll;
       angX = CLAMP(angX, -1, 1);
       angY = CLAMP(angY, -1, 1);
       angZ = CLAMP(angZ, -1, 1);
   
       _angTarget.set(angX, angY, angZ).multiplyScalar(attrs.turnSpeed);
   
       // 1. Control torque (speed-independent)
       _torqueA.copy(_angTarget).multiplyScalar(turnRateA);
       body.addLocTorque(_torqueA);
   
       // 2. Speed-dependent stabilization torque
       _torqueB.copy(_angTarget).sub(locAngVel).multiplyScalar(logFwdVel * turnRateB);
       body.addLocTorque(_torqueB);
     }
   
     // 3. Fin effect (torque due to drag)
     _torqueFin.set(
       -locLinVelY * finEffectX - locLinVelZ * finEffectZ,
       locLinVelX * finEffectY,
       0
     );
     body.addLocTorque(_torqueFin);
   
     // --- Linear drag and lift ---
     _force.x = -(linDragX + liftX * logFwdVel) * locLinVelX * Math.abs(locLinVelX);
     _force.y = -(linDragY + liftY * logFwdVel) * locLinVelY * Math.abs(locLinVelY);
     _force.z = -linDragZ * locLinVelZ * Math.abs(locLinVelZ);
     body.addLocForce(_force);
   
     this.liftForce = _force.y;
     store.set('tr_liftForce', this.liftForce);
   };
   
   this.dispose = function () {
     // No runtime resources to clean up
   };
   