const offresService = require("../services/offres.service");



async function accept(req, res) {
  res.json({ Offre: await offresService.accept(req.user.id, req.body) });
}

async function refuse(req, res) {
  res.json({ Offre: await offresService.refuse(req.user.id, req.body) });
}

async function info(req, res) {
  res.json({ Offre: await offresService.info(req.body) });
}

module.exports = { accept, refuse, info };