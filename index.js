const { connect, close } = require("./src/config/db");
const { createApp } = require("./src/app");

async function start(port = process.env.PORT || 3000) {
  await connect();
  const app = createApp();
  const server = app.listen(port, () =>
    console.log(`Serveur sur le port ${port}`)
  );
  return server;
}

process.on("SIGTERM", async () => { await close(); process.exit(0); });

start();