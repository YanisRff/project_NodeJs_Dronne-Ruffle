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

async function remove(id) {
  if (!id) {
    const err = new Error("ID_MISSING");
    err.status = 400;
    throw err;
  }

  if (!mongoose.isValidObjectId(id)) {
    const err = new Error("INVALID_ID");
    err.status = 400;
    throw err;
  }

  const deletedVente = await SellSpace.findByIdAndDelete(id);

  if (!deletedVente) {
    const err = new Error("SELLSPACE_NOT_FOUND");
    err.status = 404;
    throw err;
  }

  return deletedVente;
}

module.exports = { list, findLike, create, update, remove };