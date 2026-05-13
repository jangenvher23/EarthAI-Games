let object;

this.onAdded = function() {

	object = this.target;

	if ( this.attributes.tags.trim().length > 0 ) object.userData.Tags = this.attributes.tags.trim();
	if ( this.attributes.poolId.trim().length > 0 ) object.userData.poolId = this.attributes.poolId.trim();
	
}
