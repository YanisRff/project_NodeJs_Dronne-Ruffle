const express = require("express");

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(require("cookie-parser")());

  app.use("/api/sellspaces", require("./routes/sellspaces.route"));
  app.use("/api/accounts", require("./routes/account.route"));
  app.use("/api/vinyls", require("./routes/vinyls.route"));

  app.set("view engine", "pug");
  app.set("views", require("path").join(__dirname, "..", "views"));
  app.use(express.static(require("path").join(__dirname, "..", "public")));
  app.get("/chat", (req, res) => res.render("chat"));
  app.use("/api/messages", require("./routes/messages.route"));

  app.use("/api/offres", require("./routes/offres.route"));

  app.get("/", (req, res) => res.json({ message: "Project Vinyl API" }));
  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.use((req, res) => res.status(404).json({ error: "Not found" }));

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? "Erreur serveur" : err.message });
  });

  return app;
}

module.exports = { createApp };