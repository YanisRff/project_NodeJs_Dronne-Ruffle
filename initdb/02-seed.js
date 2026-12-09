db = db.getSiblingDB("project_vinyl");

function seedIfEmpty(name, docs) {
  if (db[name].countDocuments({}) === 0) {
    db[name].insertMany(docs);
    print("Seed de " + name + " : " + docs.length + " documents insérés");
  } else {
    print("Seed de " + name + " : ignoré (collection non vide)");
  }
}

seedIfEmpty("account", [
  { _id: 1, f_name: "Yanis", l_name: "Rufflé", email: "yanis@test.fr", h_pwd: "hash1", library: [1, 2] },
  { _id: 2, f_name: "Alice", l_name: "Dupont", email: "alice@test.fr", h_pwd: "hash2", library: [3] },
  { _id: 3, f_name: "Bob",   l_name: "Martin", email: "bob@test.fr",   h_pwd: "hash3", library: [4] }
]);

seedIfEmpty("ref_vinylle", [
  { _id: 1, artiste: "Daft Punk",   album: "Discovery",   genre: "Electro" },
  { _id: 2, artiste: "Miles Davis", album: "Kind of Blue", genre: "Jazz" },
  { _id: 3, artiste: "Nirvana",     album: "Nevermind",    genre: "Rock" },
  { _id: 4, artiste: "Air",         album: "Moon Safari",  genre: "Electro" }
]);

seedIfEmpty("sell_space", [
  { _id: 1, vendeur_id: 1, vinylle_id: 3, etat_id: 1, prix: 2500 },
  { _id: 2, vendeur_id: 2, vinylle_id: 4, etat_id: 2, prix: 1800 }
]);

seedIfEmpty("offre", [
  { _id: 1, new_prix: 2000, proposition_id: 1, buyeur_id: 2 }
]);

seedIfEmpty("conversations", [
  { _id: 1, sender_id: 2, receiver_id: 1, content: "Bonjour, 20€ ?", offre_id: 1, date_time: new Date() }
]);