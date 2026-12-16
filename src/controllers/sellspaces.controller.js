const service = require("../services/sellspaces.service");

async function getSellSpaces(req, res) {
  const body = req.body;
  let sellspaces;

  const hasCriteria = body && Object.keys(body).length > 0;

  if (hasCriteria) {
    sellspaces = await service.findLike(body);
    
    if (!sellspaces || (Array.isArray(sellspaces) && sellspaces.length === 0)) {
      return res.status(404).json({ error: "Not found" });
    }
  } else {
    sellspaces = await service.list();
  }
  res.status(200).json(sellspaces);
}

async function create(req, res) {
  const data = {
    ...req.body,
    vendeur: req.user.id,
  };

  const sellspace = await service.create(data);
  res.status(201).json(sellspace);
}

async function update(req, res) {
  const data = {
    ...req.body,
    vendeur: req.user.id,
  };
  const updateSellSpace = await service.update(data);
  return res.status(200).json({
      message: "SellSpace successfully modified",
      data: updateSellSpace
    });
}

async function remove(req, res) {
  try {
    const { _id } = req.body;

    const deletedSellSpace = await service.remove(_id, req.user.id);

    return res.status(200).json({
      message: "SellSpace successfully deleted",
      data: deletedSellSpace
    });
  } catch (error) {
    const statusCode = error.status || 500;
    return res.status(statusCode).json({ error: error.message });
  }
}

module.exports = { getSellSpaces, create, remove, update };