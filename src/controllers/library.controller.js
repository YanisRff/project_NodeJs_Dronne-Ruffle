const libraryService = require("../services/library.service");


async function getLibrary(req, res) {
  res.json({ library: await libraryService.getLibrary(req.user.id) });
}

async function addToLibrary(req, res) {
  if (Object.keys(req.body ?? {}).length === 3) {
    res.json({ library: await libraryService.addAndCreateToLibrary(req.user.id, req.body) });
  } else {
    res.json({ library: await libraryService.addToLibrary(req.user.id, req.body) });
  }
}

async function removeFromLibrary(req, res) {
  res.json({ library: await libraryService.removeFromLibrary(req.user.id, req.body) });
}

async function sellFromLibrary(req, res) {
  res.json({ library: await libraryService.sellFromLibrary(req.user.id, req.body) });
}

module.exports = { getLibrary, addToLibrary, removeFromLibrary, sellFromLibrary };