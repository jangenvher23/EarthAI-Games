
// Called only once when the behavior is instantiated
this.init = function(game) {

}

// Called when the behavior is added to the target
this.onAdded = function() {
    globalThis.toolTeleportPos = this.target.position;
}