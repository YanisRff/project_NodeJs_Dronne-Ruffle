const service = require("../services/sellspaces.service");

async function getAll(req, res) {
  const ventes = await service.list();
  res.json(ventes);
}

async function getOne(req, res) {
  const vente = await service.findById(req.params.id);
  if (!vente) return res.status(404).json({ error: "Not found" });
  res.json(vente);
}

async function create(req, res) {
  const vente = await service.create(req.body);
  res.status(201).json(vente);
}

module.exports = { getAll, getOne, create };