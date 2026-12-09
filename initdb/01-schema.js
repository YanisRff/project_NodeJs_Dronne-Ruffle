db = db.getSiblingDB("project_vinyl");

db.createCollection("account", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["f_name", "l_name", "email", "h_pwd"],
    properties: {
      f_name: { bsonType: "string", maxLength: 50 },
      l_name: { bsonType: "string", maxLength: 50 },
      email: { bsonType: "string", maxLength: 100 },
      h_pwd: { bsonType: "string", maxLength: 100 },
      library: { bsonType: "array", items: { bsonType: "int" } }
    }
  }}
});

db.createCollection("ref_vinylle", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["artiste", "album", "genre"],
    properties: {
      artiste: { bsonType: "string", maxLength: 50 },
      album: { bsonType: "string", maxLength: 100 },
      genre: { enum: ["Rock", "Jazz", "Electro", "Rap", "Classique", "Pop"] }
    }
  }}
});

db.createCollection("sell_space", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["vendeur_id", "vinylle_id", "etat_id", "prix"],
    properties: {
      vendeur_id: { bsonType: "int" },
      vinylle_id: { bsonType: "int" },
      etat_id: { bsonType: "int" },
      prix: { bsonType: ["int", "long"] }
    }
  }}
});

db.createCollection("offre", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["new_prix", "proposition_id", "buyeur_id"],
    properties: {
      new_prix: { bsonType: ["int", "long"] },
      proposition_id: { bsonType: "int" },
      buyeur_id: { bsonType: "int" }
    }
  }}
});

db.createCollection("conversations", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["sender_id", "receiver_id", "content", "date_time"],
    properties: {
      sender_id: { bsonType: "int" },
      receiver_id: { bsonType: "int" },
      content: { bsonType: "string", maxLength: 400 },
      offre_id: { bsonType: ["int", "null"] },
      date_time: { bsonType: "date" }
    }
  }}
});

db.account.createIndex({ email: 1 }, { unique: true });
db.sell_space.createIndex({ vendeur_id: 1 });
db.sell_space.createIndex({ vinylle_id: 1 });
db.offre.createIndex({ proposition_id: 1 });
db.conversations.createIndex({ sender_id: 1, receiver_id: 1, date_time: 1 });
