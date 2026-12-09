const mongoose = require("mongoose");
const { Schema } = mongoose;

const AccountSchema = new Schema({
  f_name:  { type: String, required: true, maxlength: 50 },
  l_name:  { type: String, required: true, maxlength: 50 },
  email:   { type: String, required: true, maxlength: 100, unique: true, lowercase: true, trim: true },
  h_pwd:   { type: String, required: true, maxlength: 100, select: false },
  library: { type: [Number], default: [] }   // ids des vinyles possédés
}, { collection: "account" });

const RefVinylleSchema = new Schema({
  artiste: { type: String, required: true, maxlength: 50 },
  album:   { type: String, required: true, maxlength: 100 },
  genre:   { type: String, required: true, enum: ["Rock", "Jazz", "Electro", "Rap", "Classique", "Pop"] }
}, { collection: "ref_vinylle" });

const SellSpaceSchema = new Schema({
  vendeur_id: { type: Number, required: true },
  vinylle_id: { type: Number, required: true },
  etat_id:    { type: Number, required: true },
  prix:       { type: Number, required: true, min: 0 }
}, { collection: "sell_space" });

const OffreSchema = new Schema({
  new_prix:       { type: Number, required: true, min: 0 },
  proposition_id: { type: Number, required: true },
  buyeur_id:      { type: Number, required: true }
}, { collection: "offre" });

const ConversationSchema = new Schema({
  sender_id:   { type: Number, required: true },
  receiver_id: { type: Number, required: true },
  content:     { type: String, required: true, maxlength: 400 },
  offre_id:    { type: Number, default: null },
  date_time:   { type: Date, required: true, default: Date.now }
}, { collection: "conversations" });

module.exports = {
  Account:       mongoose.model("Account", AccountSchema),
  RefVinylle:    mongoose.model("RefVinylle", RefVinylleSchema),
  SellSpace:     mongoose.model("SellSpace", SellSpaceSchema),
  Offre:         mongoose.model("Offre", OffreSchema),
  Conversation:  mongoose.model("Conversation", ConversationSchema)
};
