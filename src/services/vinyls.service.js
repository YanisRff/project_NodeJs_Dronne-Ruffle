const vinyls = require("../repository/vinyls.repository");
const fail = (status, message) => Object.assign(new Error(message), { status });
const isText = (v) => typeof v === "string" && v.trim() !== "";

async function getVinylById(vinyl_id) {
  const vinyl = await vinyls.findVinylById(vinyl_id);
  if (!vinyl) throw fail(404, "Vinyle introuvable");
  return vinyl;
}

async function getVinylsByGenre(genre) {
  const vinylsByGenre = await vinyls.findVinylsByGenre(genre);
  if (!vinylsByGenre || vinylsByGenre.length === 0) throw fail(404, "Aucun vinyle trouvé pour ce genre");
  return vinylsByGenre;
}

async function getVinylsByArtiste(artiste) {
  const vinylsByArtiste = await vinyls.findVinylsByArtiste(artiste);
  if (!vinylsByArtiste || vinylsByArtiste.length === 0) throw fail(404, "Aucun vinyle trouvé pour cet artiste");
  return vinylsByArtiste;
}

async function getVinylsByAlbum(album) {
  const vinylsByAlbum = await vinyls.findVinylsByAlbum(album);
  if (!vinylsByAlbum || vinylsByAlbum.length === 0) throw fail(404, "Aucun vinyle trouvé pour cet album");
  return vinylsByAlbum;
}

async function getVinylsByGenreAndArtiste(genre, artiste) {
  const vinylsByGenreAndArtiste = await vinyls.findVinylsByGenreAndArtiste(genre, artiste);
  if (!vinylsByGenreAndArtiste || vinylsByGenreAndArtiste.length === 0) throw fail(404, "Aucun vinyle trouvé pour ce genre et cet artiste");
  return vinylsByGenreAndArtiste;
}

async function getVinylsByGenreAndAlbum(genre, album) {
  const vinylsByGenreAndAlbum = await vinyls.findVinylsByGenreAndAlbum(genre, album);
  if (!vinylsByGenreAndAlbum || vinylsByGenreAndAlbum.length === 0) throw fail(404, "Aucun vinyle trouvé pour ce genre et cet album");
  return vinylsByGenreAndAlbum;
}

async function getVinylsByArtisteAndAlbum(artiste, album) {
  const vinylsByArtisteAndAlbum = await vinyls.findVinylsByArtisteAndAlbum(artiste, album);
  if (!vinylsByArtisteAndAlbum || vinylsByArtisteAndAlbum.length === 0) throw fail(404, "Aucun vinyle trouvé pour cet artiste et cet album");
  return vinylsByArtisteAndAlbum;
}

async function getVinylsByGenreAndArtisteAndAlbum(genre, artiste, album) {
  const vinylsByAllCriteria = await vinyls.findVinylsByGenreAndArtisteAndAlbum(genre, artiste, album);
  if (!vinylsByAllCriteria || vinylsByAllCriteria.length === 0) throw fail(404, "Aucun vinyle trouvé pour ce genre, cet artiste et cet album");
  return vinylsByAllCriteria;
}

async function getAllVinyls() {
  const allVinyls = await vinyls.findAllVinyls();
  if (!allVinyls || allVinyls.length === 0) throw fail(404, "Aucun vinyle trouvé");
  return allVinyls;
}

async function createVinyl({ artiste, album, genre } = {}) {
  if (![artiste, album, genre].every(isText)) throw fail(400, "Champs manquants ou invalides");
  if (!["Rock", "Jazz", "Electro", "Rap", "Classique", "Pop"].includes(genre)) throw fail(400, "Genre invalide");

  try {
    const vinyl = await vinyls.createVinyl({ artiste, album, genre });
    return vinyl;
  } catch (err) {
    if (err.code === 11000) throw fail(409, "Vinyle déjà existant");
    if (err.name === "ValidationError") throw fail(400, "Données invalides");
    throw err;
  }
}

async function removeVinyl(id, { vinyl_id } = {}) {
  if (!(await vinyls.vinylExist(vinyl_id))) throw fail(400, "Vinyle introuvable");

  const result = await vinyls.removeVinyl(vinyl_id);
  if (!result) throw fail(404, "Vinyle introuvable");
  return result;
}

async function updateVinyl(id, { vinyl_id, artiste, album, genre } = {}) {
  if (!(await vinyls.vinylExist(vinyl_id))) throw fail(400, "Vinyle introuvable");
  if (![artiste, album, genre].every(isText)) throw fail(400, "Champs manquants ou invalides");
  if (!["Rock", "Jazz", "Electro", "Rap", "Classique", "Pop"].includes(genre)) throw fail(400, "Genre invalide");

  const result = await vinyls.updateVinyl(vinyl_id, { artiste, album, genre });
  if (!result) throw fail(404, "Vinyle introuvable");
  return result;
}

module.exports = { getVinylById, getVinylsByGenre, getVinylsByArtiste, getVinylsByAlbum, getVinylsByGenreAndArtiste, getVinylsByGenreAndAlbum, getVinylsByArtisteAndAlbum, getVinylsByGenreAndArtisteAndAlbum, getAllVinyls, createVinyl, removeVinyl, updateVinyl };