const { Account } = require("../models");
const mongoose = require("mongoose");

const users = [];
const refreshTokens = new Map();

const userRepository = {
  findByEmail: (email) => users.find((u) => u.email === email) || null,
  create: (data) => {
    const user = { id: users.length + 1, ...data };
    users.push(user);
    return user;
  },
};