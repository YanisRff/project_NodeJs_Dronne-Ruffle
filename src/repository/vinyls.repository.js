const { RefVinylle } = require("../models");

const vinylExist = (id) => RefVinylle.exists({ _id: id });
const findVinylById = (id) => RefVinylle.findById(id);
const findVinylsByGenre = (genre) => RefVinylle.find({ genre });
const findVinylsByArtiste = (artiste) => RefVinylle.find({ artiste });
const findVinylsByAlbum = (album) => RefVinylle.find({ album });
const findVinylsByGenreAndArtiste = (genre, artiste) => RefVinylle.find({ genre, artiste });
const findVinylsByGenreAndAlbum = (genre, album) => RefVinylle.find({ genre, album });
const findVinylsByArtisteAndAlbum = (artiste, album) => RefVinylle.find({ artiste, album });
const findVinylsByGenreAndArtisteAndAlbum = (genre, artiste, album) => RefVinylle.findOne({ artiste, album, genre });
const findAllVinyls = () => RefVinylle.find();
const createVinyl = (data) => RefVinylle.create(data);
const removeVinyl = (id) => RefVinylle.findByIdAndDelete(id);
const updateVinyl = (id, data) => RefVinylle.findByIdAndUpdate(id, data, { new: true });



module.exports = { vinylExist, findVinylById, findVinylsByGenre, findVinylsByArtiste, findVinylsByAlbum, findVinylsByGenreAndArtiste, findVinylsByGenreAndAlbum, findVinylsByArtisteAndAlbum, findVinylsByGenreAndArtisteAndAlbum, findAllVinyls, createVinyl, removeVinyl, updateVinyl };