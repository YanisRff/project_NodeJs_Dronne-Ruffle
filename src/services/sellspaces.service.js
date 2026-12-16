const { SellSpace } = require("../models");
const mongoose = require("mongoose");

async function list() {
  return SellSpace.find();
}

async function findLike(data) {
  const { _id } = data;

  if (!mongoose.isValidObjectId(_id)) {
    const err = new Error("INVALID_ID");
    err.status = 400;
    throw err;
  }
  
  const sellSapces = SellSpace.find(data);
  return sellSapces;
}

async function create(data) {
  return SellSpace.create(data);
}

async function update(data) {
  const { _id } = data
  if (!_id) {
    const err = new Error("ID_MISSING");
    err.status = 400;
    throw err;
  }
  if (!mongoose.isValidObjectId(_id)) {
    const err = new Error("INVALID_ID");
    err.status = 400;
    throw err;
  }
  return SellSpace.findByIdAndUpdate(_id, data);
}

async function remove(sells_id, user_id) {
  if (!sells_id) {
    const err = new Error("sells_ID_MISSING");
    err.status = 400;
    throw err;
  }

  if (!mongoose.isValidObjectId(sells_id)) {
    const err = new Error("INVALID_ID");
    err.status = 400;
    throw err;
  }

  if (!user_id) {
    const err = new Error("USER_ID_MISSING");
    err.status = 401;
    throw err;
  }

  const vente = await SellSpace.findById(sells_id);

  if (!vente) {
    const err = new Error("SELLSPACE_NOT_FOUND");
    err.status = 404;
    throw err;
  }

  if (String(vente.vendeur) !== String(user_id)) {
    const err = new Error("FORBIDDEN");
    err.status = 403;
    throw err;
  }

  const deletedVente = await SellSpace.findByIdAndDelete(sells_id);
  return deletedVente;
}

module.exports = { list, findLike, create, update, remove };