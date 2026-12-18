const { Offre } = require("../models");

const findOffreById = (id) => Offre.findById(id);
const deleteOffreById = (id) => Offre.findByIdAndDelete(id);
const fullDetails = (id) =>
  Offre.findById(id)
    .populate({
      path: "proposition",
      populate: {
        path: "vinylle",
      },
    })
module.exports = { findOffreById, deleteOffreById, fullDetails };