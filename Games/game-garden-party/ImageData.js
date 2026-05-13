this.init = function(game) {
  const imageData = this.attributes.images;

  if ( !game.gardenParty || !game.gardenParty.images) {
    game.gardenParty = {
      images: new Map(),
    };
  }
  
  for ( const image of imageData) {
    game.gardenParty.images.set(image.split("/").pop(), image);
  }
}
