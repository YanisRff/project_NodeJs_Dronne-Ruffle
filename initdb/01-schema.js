db = db.getSiblingDB("project_vinyl");

function ensureCollection(name, validatorJson, indexes) {
  const cols = db.getCollectionNames();
  if (!cols.includes(name)) {
    // Cas 1 : la collection n'existe pas (première installation) → création
    db.createCollection(name, { validator: validatorJson });
  } else {
    // Cas 2 : la collection existe (déploiement suivant) → mise à jour du validateur
    db.runCommand({ collMod: name, validator: validatorJson });
  }
  // createIndex est idempotent : re-créer un index identique ne fait rien
  (indexes || []).forEach(({ key, ...opts }) => db[name].createIndex(key, opts));
}

// --- account
ensureCollection("account", { $jsonSchema: {
  bsonType: "object",
  required: ["f_name", "l_name", "email", "h_pwd"],
  properties: {
    f_name:  { bsonType: "string", maxLength: 50 },
    l_name:  { bsonType: "string", maxLength: 50 },
    email:   { bsonType: "string", maxLength: 100 },
    h_pwd:   { bsonType: "string", maxLength: 100 },
    library: { bsonType: "array", items: { bsonType: "int" } }
  }
}}, [{ key: { email: 1 }, unique: true }]);

// --- ref_vinylle
ensureCollection("ref_vinylle", { $jsonSchema: {
  bsonType: "object",
  required: ["artiste", "album", "genre"],
  properties: {
    artiste: { bsonType: "string", maxLength: 50 },
    album:   { bsonType: "string", maxLength: 100 },
    genre:   { enum: ["Rock", "Jazz", "Electro", "Rap", "Classique", "Pop"] }
  }
}});

// --- sell_space
ensureCollection("sell_space", { $jsonSchema: {
  bsonType: "object",
  required: ["vendeur_id", "vinylle_id", "etat_id", "prix"],
  properties: {
    vendeur_id: { bsonType: "int" },
    vinylle_id: { bsonType: "int" },
    etat_id:    { bsonType: "int" },
    prix:       { bsonType: ["int", "long"] }
  }
}}, [{ key: { vendeur_id: 1 } }, { key: { vinylle_id: 1 } }]);

// --- offre
ensureCollection("offre", { $jsonSchema: {
  bsonType: "object",
  required: ["new_prix", "proposition_id", "buyeur_id"],
  properties: {
    new_prix:       { bsonType: ["int", "long"] },
    proposition_id: { bsonType: "int" },
    buyeur_id:      { bsonType: "int" }
  }
}}, [{ key: { proposition_id: 1 } }, { key: { buyeur_id: 1 } }]);

// --- conversations
ensureCollection("conversations", { $jsonSchema: {
  bsonType: "object",
  required: ["sender_id", "receiver_id", "content", "date_time"],
  properties: {
    sender_id:   { bsonType: "int" },
    receiver_id: { bsonType: "int" },
    content:     { bsonType: "string", maxLength: 400 },
    offre_id:    { bsonType: ["int", "null"] },
    date_time:   { bsonType: "date" }
  }
}}, [{ key: { sender_id: 1, receiver_id: 1, date_time: 1 } }]);