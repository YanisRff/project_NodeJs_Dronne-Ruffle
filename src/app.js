const express = require("express");

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(require("cookie-parser")());

  //app.use("/api/accounts", require("./routes/accounts.routes"));

  app.use("/api/sellspace", require("./routes/sellspaces.routes"));
  app.use("/api/accounts", require("./routes/account.route"));
  app.use("/api/vinyls", require("./routes/vinyls.route"));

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