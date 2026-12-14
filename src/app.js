const express = require("express");

function createApp() {
  const app = express();

  app.use(express.json());

  //app.use("/api/accounts", require("./routes/accounts.routes"));

  app.use("/api/sellspace", require("./routes/sellspaces.routes"));
  app.use("/api/accounts", require("./routes/auth.route"));

  app.get("/", (req, res) => res.json({ message: "Project Vinyl API" }));
  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.use((req, res) => res.status(404).json({ error: "Not found" }));

  return app;
}

module.exports = { createApp };