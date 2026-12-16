db = db.getSiblingDB("project_vinyl");

function ensureCollection(name, validatorJson, indexes) {
  const cols = db.getCollectionNames();
  if (!cols.includes(name)) {
    db.createCollection(name, { validator: validatorJson });
  } else {
    db.runCommand({ collMod: name, validator: validatorJson, validationLevel: "moderate" });
  }
  (indexes || []).forEach(({ key, ...opts }) => db[name].createIndex(key, opts));
}

ensureCollection("account", { $jsonSchema: {
  bsonType: "object",
  required: ["f_name", "l_name", "email", "h_pwd"],
  properties: {
    f_name:  { bsonType: "string", maxLength: 50 },
    l_name:  { bsonType: "string", maxLength: 50 },
    email:   { bsonType: "string", maxLength: 100 },
    h_pwd:   { bsonType: "string", maxLength: 100 },
    library: { bsonType: "array", items: { bsonType: "objectId" } },
    role:    { bsonType: "string", enum: ["user", "admin"] }
  }
}}, [{ key: { email: 1 }, unique: true }]);

ensureCollection("ref_vinylle", { $jsonSchema: {
  bsonType: "object",
  required: ["artiste", "album", "genre"],
  properties: {
    artiste: { bsonType: "string", maxLength: 50 },
    album:   { bsonType: "string", maxLength: 100 },
    genre:   { bsonType: "string", enum: ["Rock", "Jazz", "Electro", "Rap", "Classique", "Pop"] }
  }
}}, [{ key: { artiste: 1, album: 1 }, unique: true }]);

ensureCollection("sell_space", { $jsonSchema: {
  bsonType: "object",
  required: ["vendeur", "vinylle", "etat", "prix"],
  properties: {
    vendeur: { bsonType: "objectId" },
    vinylle: { bsonType: "objectId" },
    etat:    { bsonType: "string", enum: ["neuf", "tres-bon", "bon", "moyen"] },
    prix:    { bsonType: ["int", "long"], minimum: 0 }
  }
}}, [{ key: { vendeur: 1 } }, { key: { vinylle: 1 } }]);

ensureCollection("offre", { $jsonSchema: {
  bsonType: "object",
  required: ["new_prix", "proposition", "buyeur"],
  properties: {
    new_prix:    { bsonType: ["int", "long"], minimum: 0 },
    proposition: { bsonType: "objectId" },
    buyeur:      { bsonType: "objectId" }
  }
}}, [{ key: { proposition: 1 } }, { key: { buyeur: 1 } }]);

ensureCollection("conversations", { $jsonSchema: {
  bsonType: "object",
  required: ["sender", "receiver", "content", "date_time"],
  properties: {
    sender:    { bsonType: "objectId" },
    receiver:  { bsonType: "objectId" },
    content:   { bsonType: "string", maxLength: 400 },
    offre:     { bsonType: ["objectId", "null"] },
    date_time:  { bsonType: "date" }
  }
}}, [{ key: { sender: 1, receiver: 1, date_time: 1 } }]);