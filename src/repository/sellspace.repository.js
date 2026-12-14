const { SellSpace } = require("../models");

const sellVinylFromLibrary = (id, vinyl_id , price, etat) => SellSpace.create({ vendeur: id, vinylle: vinyl_id , prix: price, etat: etat });

module.exports = { sellVinylFromLibrary };