require("dotenv").config();

const mongoose = require("mongoose");

const url = process.env.MONGO_URL;
if (!url) {
  throw new Error("MONGO_URL manquant : définissez la variable d'environnement (voir .env.example)");
}

async function connect() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(url);
  }
  return mongoose.connection;
}

async function close() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connect, close };
