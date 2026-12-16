const accounts = require("../repository/account.repository");
const vinyls = require("../repository/vinyls.repository");
const sellspace = require("../repository/sellspace.repository");
const fail = (status, message) => Object.assign(new Error(message), { status });

async function getLibrary(id) {
  const user = await accounts.findLibraryById(id);
  if (!user) throw fail(404, "Compte introuvable");
  return user;
}

async function addAndCreateToLibrary(id, { artiste, album, genre } = {}) {
    const vinyl = await vinyls.findVinylsByGenreAndArtisteAndAlbum(artiste, album, genre);
    let new_vinyl;
    if (!vinyl) new_vinyl = await vinyls.createVinyl({ artiste, album, genre });
    return await addToLibrary(id, { vinyl_id: vinyl ? vinyl._id : new_vinyl._id });
}

async function addToLibrary(id, { vinyl_id } = {}) {
  if (!(await vinyls.vinylExist(vinyl_id))) throw fail(400, "Vinyle introuvable");

  const result = await accounts.addVinyllebyId(id, vinyl_id);
  if (!result) throw fail(404, "Compte introuvable");
  return result;
}

async function removeFromLibrary(id, { vinyl_id } = {}) {
  if (!(await vinyls.vinylExist(vinyl_id))) throw fail(400, "Vinyle introuvable");

  const result = await accounts.removeVinylFromLibrary(id, vinyl_id);
  if (!result) throw fail(404, "Compte introuvable");
  return result;
}

async function sellFromLibrary(id, { vinyl_id, price,  etat } = {}) {
  if (!(await vinyls.vinylExist(vinyl_id))) throw fail(400, "Vinyle introuvable");

  const result = await sellspace.sellVinylFromLibrary(id, vinyl_id , price, etat);
  if (!result) throw fail(404, "Compte introuvable");
  return result;
}

module.exports = { getLibrary, addToLibrary, addAndCreateToLibrary, removeFromLibrary, sellFromLibrary };