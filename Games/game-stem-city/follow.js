/**
 * Follow Behavior (JS Port)
 * 
 * Makes an object follow a target object or the camera.
 */

// Temporary variables to avoid allocation every frame
const tmpVectorA = new THREE.Vector3();
const tmpQuaternionA = new THREE.Quaternion();

// this.attributes = {
//     followTargetUuid: { type: 'string', value: '' },
//     speed: { type: 'number', value: 2.0 },
//     distance: { type: 'number', value: 2.0 },
//     rotationSpeed: { type: 'number', value: 5.0 },
//     startOnTrigger: { type: 'boolean', value: false }
// };

this.followTarget = null;
this.initialOffset = null;
this.isActive = false;

this.init = function(game) {
    this.game = game;
    this.followTarget = this.findTarget();
    this.isActive = !this.attributes.startOnTrigger;
    
    console.log("FollowBehavior initialized", { 
        target: this.target.name, 
        followTarget: this.followTarget ? this.followTarget.name : "None"
    });
};

this.findTarget = function() {
    if (!this.game || !this.game.scene) return null;
    
    // Attempt to find by UUID
    if (this.attributes.followTargetUuid) {
        return this.game.scene.getObjectByProperty("uuid", this.attributes.followTargetUuid);
    }
    
    return null;
};

this.update = function(deltaTime) {
    if (!this.target) return;

    // Special handling for DirectionalLight (similar to original TS)
    if (this.target.isDirectionalLight) {
        if (!this.followTarget) {
            this.followTarget = this.game.camera;
            this.initialOffset = this.target.position.clone();
        }
        
        if (this.followTarget) {
            if (!this.initialOffset) {
                // If offset wasn't captured yet, captured it relative to current follow target pos
                this.initialOffset = this.target.position.clone().sub(this.followTarget.position.clone());
            }

            // Sync target (where light points to)
            if (this.target.target) {
                 this.target.target.position.copy(this.followTarget.position);
                 if (this.target.target.updateMatrixWorld) {
                     this.target.target.updateMatrixWorld();
                 }
            }
            
            // Sync position with offset
            const newPos = this.followTarget.position.clone().add(this.initialOffset);
            this.target.position.copy(newPos);
            return;
        }
    }

    // Standard object following
    if (!this.isActive) return;
    
    // If target was lost or changed, try to find it again
    if (!this.followTarget && this.attributes.followTargetUuid) {
        this.followTarget = this.findTarget();
    }
    
    if (!this.followTarget || this.attributes.speed <= 0) return;

    const followPosition = new THREE.Vector3();
    this.followTarget.getWorldPosition(followPosition);
    
    const currentPosition = new THREE.Vector3();
    this.target.getWorldPosition(currentPosition);

    const distanceToTarget = currentPosition.distanceTo(followPosition);

    // Movement Logic
    if (distanceToTarget > 0 && distanceToTarget > this.attributes.distance) {
        // const alpha = THREE.MathUtils.clamp(this.attributes.speed * deltaTime, 0, 1);
        
        // const newPosition = currentPosition.clone().lerp(followPosition, alpha);
        // move to target with constant speed
        const direction = followPosition.clone().sub(currentPosition).normalize();
        const moveDistance = Math.min(this.attributes.speed * deltaTime, distanceToTarget - this.attributes.distance);
        const newPosition = currentPosition.clone().add(direction.multiplyScalar(moveDistance));
        
        // If parent exists, convert world newPosition to local
        if (this.target.parent) {
            this.target.parent.worldToLocal(newPosition);
        }
        
        this.target.position.copy(newPosition);
    }

    // Rotation Logic
    if (this.attributes.rotationSpeed > 0) {
        const lookAtPos = followPosition.clone();
        // Keep the object upright if needed, or just look directly.
        // Original code: this.target.lookAt(followPosition);
        // But we want smooth rotation:
        
        const dummy = new THREE.Object3D();
        dummy.position.copy(this.target.position);
        
        // Handle parent transforms for lookAt
        if (this.target.parent) {
             // temporarily attach dummy to parent to get correct rotation
             // This is expensive, better way:
             // 1. Get target look rotation in world space
             // 2. Slerp current world quaternion to target world quaternion
        }

        // Simple approach: LookAt, then mix quarters
        const startQuaternion = this.target.quaternion.clone();
        this.target.lookAt(lookAtPos);
        const endQuaternion = this.target.quaternion.clone();
        
        // Revert to start to interpolate
        this.target.quaternion.copy(startQuaternion);
        
        const alpha = THREE.MathUtils.clamp(this.attributes.rotationSpeed * deltaTime, 0, 1);
        this.target.quaternion.slerp(endQuaternion, alpha);
    }

    this.updatePhysics();
};

this.updatePhysics = function() {
    // Basic support for DotEarth physics engine if available
    const physics = this.game.collisionDetector?.physics;
    
    // Check if physics is enabled on the object before trying to update it
    const physicsEnabled = this.target.userData?.physics?.enabled;
    
    if (physics && this.target.uuid && physicsEnabled) {
        // Assuming simple box/mesh collider centered on object
        // NOTE: Does not handle complex collider offsets used in PhysicsUtil
        if (typeof physics.setOrigin === 'function') {
            this.target.getWorldPosition(tmpVectorA);
            physics.setOrigin(this.target.uuid, tmpVectorA);
        }
        if (typeof physics.setRotation === 'function') {
            this.target.getWorldQuaternion(tmpQuaternionA);
            physics.setRotation(this.target.uuid, tmpQuaternionA);
        }
    }
};

this.onAttributesUpdated = function() {
    this.followTarget = this.findTarget();
    // Start automatically if trigger requirement is removed
    if (!this.attributes.startOnTrigger) {
        this.isActive = true;
    }
    console.log("FollowBehavior updated", this.attributes);
};

this.onEvent = function(msg, data) {
    if (msg === 'trigger' && data) {
         if (data.actionType === 'activate') {
             this.isActive = true;
         } else if (data.actionType === 'deactivate') {
             this.isActive = false;
         }
    }
    // Direct commands
    else if (msg === 'follow:activate') {
        this.isActive = true;
    }
    else if (msg === 'follow:deactivate') {
        this.isActive = false;
    }
};

this.onStart = function() {
    // Re-check target on start
    this.followTarget = this.findTarget();
};
