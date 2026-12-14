db = db.getSiblingDB("project_vinyl");

function upsertOne(collection, filter, doc) {
  if (db[collection].countDocuments(filter) === 0) {
    db[collection].insertOne(doc);
    print("Seed " + collection + " : créé " + JSON.stringify(filter));
  } else {
    print("Seed " + collection + " : existe déjà, ignoré : " + JSON.stringify(filter));
  }
}

const vinylId  = (artiste, album)  => db.ref_vinylle.findOne({ artiste, album })._id;
const accountId = (email)         => db.account.findOne({ email })._id;

[
  { artiste: "Daft Punk",   album: "Discovery",   genre: "Electro" },
  { artiste: "Miles Davis", album: "Kind of Blue", genre: "Jazz" },
  { artiste: "Nirvana",     album: "Nevermind",    genre: "Rock" },
  { artiste: "Air",         album: "Moon Safari",  genre: "Electro" }
].forEach(v => upsertOne("ref_vinylle", { artiste: v.artiste, album: v.album }, v));
[
  { f_name: "Yanis", l_name: "Rufflé", email: "yanis@test.fr", h_pwd: "$2b$12$GKdbIppoAQsO7FlIhDoVhelA7BWCE0LbrOyIhRa1iDk1SgKbrNsei",
    role: "admin",
    library: [vinylId("Daft Punk", "Discovery"), vinylId("Miles Davis", "Kind of Blue")] },
  { f_name: "Alice", l_name: "Dupont", email: "alice@test.fr", h_pwd: "$2b$12$GKdbIppoAQsO7FlIhDoVhelA7BWCE0LbrOyIhRa1iDk1SgKbrNsei",
    role: "user",
    library: [vinylId("Nirvana", "Nevermind")] },
  { f_name: "Bob",   l_name: "Martin", email: "bob@test.fr",   h_pwd: "$2b$12$GKdbIppoAQsO7FlIhDoVhelA7BWCE0LbrOyIhRa1iDk1SgKbrNsei",
    role: "user",
    library: [vinylId("Air", "Moon Safari")] }
].forEach(a => upsertOne("account", { email: a.email }, a));

[
  { vendeur: accountId("yanis@test.fr"), vinylle: vinylId("Nirvana", "Nevermind"),
    etat: "neuf", prix: 2500 },
  { vendeur: accountId("alice@test.fr"), vinylle: vinylId("Air", "Moon Safari"),
    etat: "tres-bon", prix: 1800 }
].forEach(s => upsertOne("sell_space", { vendeur: s.vendeur, vinylle: s.vinylle }, s));

const sellSpaceId = (email, artiste, album) =>
  db.sell_space.findOne({
    vendeur: accountId(email),
    vinylle: vinylId(artiste, album)
  })._id;

[
  { new_prix: 2000,
    proposition: sellSpaceId("yanis@test.fr", "Nirvana", "Nevermind"),
    buyeur: accountId("alice@test.fr") }
].forEach(o => upsertOne("offre", { proposition: o.proposition, buyeur: o.buyeur }, o));

const offreId = (proposition, buyeur) =>
  db.offre.findOne({ proposition, buyeur })._id;

[
  { sender: accountId("alice@test.fr"),
    receiver: accountId("yanis@test.fr"),
    content: "Bonjour, 20€ ?",
    offre: offreId(sellSpaceId("yanis@test.fr", "Nirvana", "Nevermind"), accountId("alice@test.fr")),
    date_time: new Date() }
].forEach(c => upsertOne("conversations",
  { sender: c.sender, receiver: c.receiver, content: c.content }, c));