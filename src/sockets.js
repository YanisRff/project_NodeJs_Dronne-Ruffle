const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { Conversation, Offre, Account, SellSpace } = require("./models");

function createSocketServer(server) {
  const io = new Server(server, { cors: { origin: true, credentials: true } });

  io.use((socket, next) => {
    try {
      const cookie = socket.handshake.headers.cookie || "";
      const token = cookie.split(";").map(c => c.trim()).find(c => c.startsWith("token="))?.slice(6);
      const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
      socket.userId = payload.sub;
      next();
    } catch {
      next(new Error("Non authentifié"));
    }
  });

  io.on("connection", (socket) => {
    const room = `user:${socket.userId}`;
    socket.join(room);

    socket.on("message:send", async ({ receiver, content, offre = null }, ack) => {
      try {
        if (typeof content !== "string" || !content.trim() || content.length > 400)
          throw new Error("Message invalide (400 caractères max)");
        const msg = await Conversation.create({
          sender: socket.userId, receiver, content: content.trim(), offre, date_time: new Date()
        });
        const payload = msg.toObject();
        io.to(`user:${receiver}`).to(room).emit("message:new", payload);
        if (typeof ack === "function") ack({ ok: true, message: payload });
      } catch (err) {
        if (typeof ack === "function") ack({ ok: false, error: err.message });
      }
    });

    socket.on("message:history", async ({ with: otherId, limit }, ack) => {
      try {
        const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
        const msgs = await Conversation.find({
          $or: [
            { sender: socket.userId, receiver: otherId },
            { sender: otherId, receiver: socket.userId }
          ]
        }).sort({ date_time: -1 }).limit(safeLimit);
        if (typeof ack === "function") ack({ ok: true, messages: msgs.reverse() });
      } catch (err) {
        if (typeof ack === "function") ack({ ok: false, error: err.message });
      }
    });

    socket.on("offre:send", async ({ proposition, new_prix, content }, ack) => {
      try {
        const sellSpace = await SellSpace.findById(proposition);
        if (!sellSpace) throw new Error("Annonce introuvable");
        if (typeof new_prix !== "number" || new_prix < 0)
          throw new Error("Prix invalide");
        if (content && (typeof content !== "string" || content.length > 400))
          throw new Error("Message invalide (400 caractères max)");
        const buyeur = await Account.findById(socket.userId);
        if (!buyeur) throw new Error("Compte introuvable");
        if (String(sellSpace.vendeur) === String(socket.userId))
          throw new Error("Vous ne pouvez pas faire d'offre sur votre propre annonce");
        const old_offre = await Offre.find({ proposition, buyeur: socket.userId });

        const offre = await Offre.create({ new_prix, proposition, buyeur: socket.userId });

        if (old_offre.length > 0) {
          old_offre.forEach(async (o) => await Offre.findByIdAndDelete(o._id));
        }

        let data;
        if(content){
          data = `Offre de ${new_prix} € with id ${offre._id} and message: ${content}`;
        } else {
            data = `Offre de ${new_prix} € with id ${offre._id}`;
        }
        const msg = await Conversation.create({
          sender: socket.userId, receiver: sellSpace.vendeur,
          content: data, offre: offre._id, date_time: new Date()
        });
        const payload = msg.toObject();
        io.to(`user:${sellSpace.vendeur}`).to(room).emit("message:new", payload);
      } catch (err) {
        if (typeof ack === "function") ack({ ok: false, error: err.message });
      }
    });
  });

  return io;
}

module.exports = { createSocketServer };
