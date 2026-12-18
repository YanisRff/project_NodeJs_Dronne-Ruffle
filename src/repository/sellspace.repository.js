const { SellSpace } = require("../models");

const sellVinylFromLibrary = (id, vinyl_id , price, etat) => SellSpace.create({ vendeur: id, vinylle: vinyl_id , prix: price, etat: etat });
const findPropositionById = (id) => SellSpace.findById(id);
const deletePropositionById = (id) => SellSpace.findByIdAndDelete(id);

module.exports = { sellVinylFromLibrary, findPropositionById, deletePropositionById };