const { Account } = require("../models");

const findByEmail = (email) => Account.findOne({ email }).select("+h_pwd");
const findById = (id) => Account.findById(id);
const create = (data) => Account.create(data);

module.exports = { findByEmail, findById, create };