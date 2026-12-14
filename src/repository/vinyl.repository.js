const { RefVinylle } = require("../models");

const vinylExist = (id) => RefVinylle.exists({ _id: id });
const findVinylByDetails = (artiste, album, genre) => RefVinylle.findOne({ artiste, album, genre });
const createVinyl = (data) => RefVinylle.create(data);

module.exports = { vinylExist, findVinylByDetails, createVinyl };