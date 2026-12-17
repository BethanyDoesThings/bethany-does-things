/* Deducto investigation-object asset library.
 * Test-only source: public/games/deducto/assets/investigation-objects/
 * These are independent Deducto assets; do not redirect to MysteryGrid.
 */
(function(root){
 'use strict';
 const base='/games/deducto/assets/investigation-objects/';
 const householdBase='/games/deducto/assets/household-objects/';
 const items=[
  {
    "id": "antique-keys",
    "name": "Antique keys",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "antique-keys.webp"
  },
  {
    "id": "ashtray-cigar",
    "name": "Ashtray and cigar",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "ashtray-cigar.webp"
  },
  {
    "id": "binoculars-purple",
    "name": "Purple binoculars",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "binoculars-purple.webp"
  },
  {
    "id": "binoculars",
    "name": "Binoculars",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "binoculars.webp"
  },
  {
    "id": "book-floorplan",
    "name": "Floor-plan book",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "book-floorplan.webp"
  },
  {
    "id": "book",
    "name": "Book",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "book.webp"
  },
  {
    "id": "brooch",
    "name": "Brooch",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "brooch.webp"
  },
  {
    "id": "camera",
    "name": "Camera",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "camera.webp"
  },
  {
    "id": "cards",
    "name": "Playing cards",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "cards.webp"
  },
  {
    "id": "chess-knight",
    "name": "Chess knight",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "chess-knight.webp"
  },
  {
    "id": "coins",
    "name": "Coins",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "coins.webp"
  },
  {
    "id": "dagger",
    "name": "Dagger",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "dagger.webp"
  },
  {
    "id": "dice",
    "name": "Dice",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "dice.webp"
  },
  {
    "id": "documents",
    "name": "Documents",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "documents.webp"
  },
  {
    "id": "envelope",
    "name": "Envelope",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "envelope.webp"
  },
  {
    "id": "evidence-tag",
    "name": "Evidence tag",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "evidence-tag.webp"
  },
  {
    "id": "gloves",
    "name": "Gloves",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "gloves.webp"
  },
  {
    "id": "hand-fan",
    "name": "Hand fan",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "hand-fan.webp"
  },
  {
    "id": "handkerchief",
    "name": "Handkerchief",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "handkerchief.webp"
  },
  {
    "id": "jewellery-box",
    "name": "Jewellery box",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "jewellery-box.webp"
  },
  {
    "id": "journal-biology",
    "name": "Biology journal",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "journal-biology.webp"
  },
  {
    "id": "journal-locked",
    "name": "Locked journal",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "journal-locked.webp"
  },
  {
    "id": "journal",
    "name": "Journal",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "journal.webp"
  },
  {
    "id": "locket",
    "name": "Locket",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "locket.webp"
  },
  {
    "id": "magnifying-glass",
    "name": "Magnifying glass",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "magnifying-glass.webp"
  },
  {
    "id": "map",
    "name": "Map",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "map.webp"
  },
  {
    "id": "matchbox",
    "name": "Matchbox",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "matchbox.webp"
  },
  {
    "id": "music-box",
    "name": "Music box",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "music-box.webp"
  },
  {
    "id": "newspaper",
    "name": "Newspaper",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "newspaper.webp"
  },
  {
    "id": "parchment-scroll",
    "name": "Parchment scroll",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "parchment-scroll.webp"
  },
  {
    "id": "pearl-necklace",
    "name": "Pearl necklace",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "pearl-necklace.webp"
  },
  {
    "id": "pen-inkwell",
    "name": "Pen and inkwell",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "pen-inkwell.webp"
  },
  {
    "id": "perfume",
    "name": "Perfume",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "perfume.webp"
  },
  {
    "id": "photograph-estate",
    "name": "Estate photograph",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "photograph-estate.webp"
  },
  {
    "id": "photograph",
    "name": "Photograph",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "photograph.webp"
  },
  {
    "id": "pipe",
    "name": "Pipe",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "pipe.webp"
  },
  {
    "id": "pocket-watch",
    "name": "Pocket watch",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "pocket-watch.webp"
  },
  {
    "id": "poison",
    "name": "Poison bottle",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "poison.webp"
  },
  {
    "id": "purse",
    "name": "Purse",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "purse.webp"
  },
  {
    "id": "red-vial",
    "name": "Red vial",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "red-vial.webp"
  },
  {
    "id": "revolver",
    "name": "Revolver",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "revolver.webp"
  },
  {
    "id": "ring",
    "name": "Ring",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "ring.webp"
  },
  {
    "id": "spyglass",
    "name": "Spyglass",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "spyglass.webp"
  },
  {
    "id": "stamp-seal",
    "name": "Stamp and seal",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "stamp-seal.webp"
  },
  {
    "id": "treasure-chest",
    "name": "Treasure chest",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "treasure-chest.webp"
  },
  {
    "id": "wallet",
    "name": "Wallet",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "wallet.webp"
  },
  {
    "id": "will-testement",
    "name": "Last will and testament",
    "category": "investigation",
    "room": "any",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "image": "will-testement.webp"
  },
  {
    "id": "bell",
    "name": "Service bell",
    "category": "household",
    "room": "entry",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "bell.webp"
  },
  {
    "id": "birdcage",
    "name": "Birdcage",
    "category": "household",
    "room": "living-room",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "birdcage.webp"
  },
  {
    "id": "books",
    "name": "Stack of books",
    "category": "household",
    "room": "library",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "books.webp"
  },
  {
    "id": "candelabra",
    "name": "Candelabra",
    "category": "household",
    "room": "dining-room",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "candelabra.webp"
  },
  {
    "id": "clock",
    "name": "Mantel clock",
    "category": "household",
    "room": "living-room",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "clock.webp"
  },
  {
    "id": "cookie-jar",
    "name": "Cookie jar",
    "category": "household",
    "room": "kitchen",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "cookie-jar.webp"
  },
  {
    "id": "decanter",
    "name": "Decanter",
    "category": "household",
    "room": "dining-room",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "decanter.webp"
  },
  {
    "id": "frying-pan",
    "name": "Frying pan",
    "category": "household",
    "room": "kitchen",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "frying-pan.webp"
  },
  {
    "id": "glass",
    "name": "Drinking glass",
    "category": "household",
    "room": "dining-room",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "glass.webp"
  },
  {
    "id": "pot",
    "name": "Cooking pot",
    "category": "household",
    "room": "kitchen",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "pot.webp"
  },
  {
    "id": "soap-dish",
    "name": "Soap dish",
    "category": "household",
    "room": "bathroom",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "soap-dish.webp"
  },
  {
    "id": "teapot",
    "name": "Teapot",
    "category": "household",
    "room": "dining-room",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "teapot.webp"
  },
  {
    "id": "telephone",
    "name": "Telephone",
    "category": "household",
    "room": "study",
    "footprint": "1x1",
    "rotatable": false,
    "occupiable": false,
    "assetBase": householdBase,
    "image": "telephone.webp"
  }
].map(({assetBase,...item})=>({...item,image:(assetBase||base)+item.image}));
 function get(id){return items.find(item=>item.id===id)||null;}
 root.DeductoInvestigationObjects=Object.freeze({items,get,version:'0.2.0',source:base,sources:[base,householdBase]});
})(window);
