const http = require("http");
const { connect, close } = require("./src/db");

function createServer() {
  return http.createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");

    if (req.url === "/health") {
      res.writeHead(200);
      return res.end(JSON.stringify({ status: "ok" }));
    }

    if (req.url === "/") {
      res.writeHead(200);
      return res.end(JSON.stringify({ message: "Project Vinyl API" }));
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: "Not found" }));
  });
}

async function start(port = process.env.PORT || 3000) {
  await connect();
  const server = createServer();
  await new Promise((resolve) => server.listen(port, resolve));
  console.log(`Serveur sur le port ${port}`);
  return server;
}

if (require.main === module) {
  start();
  process.on("SIGTERM", async () => { await close(); process.exit(0); });
}

module.exports = { createServer, start, close };
