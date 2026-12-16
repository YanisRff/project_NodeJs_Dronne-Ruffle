const { SellSpace } = require("../models");
const mongoose = require("mongoose");

async function list() {
  return SellSpace.find();
}

async function findLike(data) {
  const { _id, price_min, price_max, ...rest } = data;

  if (_id && !mongoose.isValidObjectId(_id)) {
    const err = new Error("INVALID_ID");
    err.status = 400;
    throw err;
  } 

  const filter = { ...rest };
  if (_id) {
    filter._id = _id;
  }

  const query = SellSpace.find(filter); 

  if (price_min) {
    query.where("prix").gte(Number(price_min));
  }
  if (price_max) {
    query.where("prix").lte(Number(price_max));
  }

  return await query;
}

async function create(data) {
  return SellSpace.create(data);
}

async function update(data) {
  const { _id } = data;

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

  return SellSpace.findByIdAndUpdate(_id, data, { new: true });
}

async function remove(sells_id) {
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

  const vente = await SellSpace.findById(sells_id);

  if (!vente) {
    const err = new Error("SELLSPACE_NOT_FOUND");
    err.status = 404;
    throw err;
  }

  return SellSpace.findByIdAndDelete(sells_id);
}

module.exports = { list, findLike, create, update, remove };