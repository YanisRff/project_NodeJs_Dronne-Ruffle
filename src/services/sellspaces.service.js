const { sell_space } = require("../models");

async function list() {
  return sell_space.find();
}

async function findById(id) {
  const vente = await SellSpace.findById(id);
  if (!vente) {
    const err = new Error("SELLSPACE_NOT_FOUND");
    err.status = 404;
    throw err;
  }
  return vente;
}

async function create(data) {
  return SellSpace.create(data);
}

async function addVinylToLibrary(accountId, vinylId) {
  const account = await findById(accountId); // réutilise la règle "404 si absent"
  if (account.library.includes(vinylId)) {
    const err = new Error("VINYL_ALREADY_OWNED");
    err.status = 409;
    throw err;
  }
  account.library.push(vinylId);
  await account.save();
  return account;
}

async function removeVinylFromLibrary(accountId, vinylId) {
  const account = await findById(accountId);
  const index = account.library.indexOf(vinylId);
  if (index === -1) {
    const err = new Error("VINYL_NOT_OWNED");
    err.status = 404;
    throw err;
  }
  account.library.splice(index, 1);
  await account.save();
  return account;
}

module.exports = { list, findById, create, addVinylToLibrary, removeVinylFromLibrary };