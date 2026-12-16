const { Account } = require("../models");

const findByEmail = (email) => Account.findOne({ email }).select("+h_pwd");
const findById = (id) => Account.findById(id);
const create = (data) => Account.create(data);

const findLibraryById = (id) => Account.findById(id).select("library");
const addVinyllebyId = (id, vinyl_id) => Account.findByIdAndUpdate(id, { $addToSet: { library: vinyl_id } }, { new: true }).select("library");
const removeVinylFromLibrary = (id, vinyl_id) => Account.findByIdAndUpdate(id, { $pull: { library: vinyl_id } }, { new: true }).select("library");
const elevateToAdmin = (id) => Account.findByIdAndUpdate(id, { role: "admin" }, { new: true });

module.exports = { findByEmail, findById, create, findLibraryById, addVinyllebyId, removeVinylFromLibrary, elevateToAdmin };