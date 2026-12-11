const { SellSpace } = require("../models");
const mongoose = require("mongoose");

async function list() {
  return SellSpace.find();
}

async function findById(id) {
  if (!mongoose.isValidObjectId(id)) {          // ← ligne à ajouter
    const err = new Error("INVALID_ID");
    err.status = 400;
    throw err;
  }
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