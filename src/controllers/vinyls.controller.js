const vinylsService = require("../services/vinyls.service");


async function getVinyls(req, res) {
    if (Object.keys(req.body ?? {}).length === 1 && req.body.vinyl_id) {
        res.json({vinyls: await vinylsService.getVinylById(req.body.vinyl_id)});
    }
    if (Object.keys(req.body ?? {}).length === 1 && req.body.genre) {
        res.json({vinyls: await vinylsService.getVinylsByGenre(req.body.genre)});
    }
    if (Object.keys(req.body ?? {}).length === 1 && req.body.artiste) {
        res.json({vinyls: await vinylsService.getVinylsByArtiste(req.body.artiste)});
    }
    if (Object.keys(req.body ?? {}).length === 1 && req.body.album) {
        res.json({vinyls: await vinylsService.getVinylsByAlbum(req.body.album)});
    }
    if (Object.keys(req.body ?? {}).length === 2 && req.body.genre && req.body.artiste) {
        res.json({vinyls: await vinylsService.getVinylsByGenreAndArtiste(req.body.genre, req.body.artiste)});
    }
    if (Object.keys(req.body ?? {}).length === 2 && req.body.genre && req.body.album) {
        res.json({vinyls: await vinylsService.getVinylsByGenreAndAlbum(req.body.genre, req.body.album)});
    }
    if (Object.keys(req.body ?? {}).length === 2 && req.body.artiste && req.body.album) {
        res.json({vinyls: await vinylsService.getVinylsByArtisteAndAlbum(req.body.artiste, req.body.album)});
    }
    if (Object.keys(req.body ?? {}).length === 3 && req.body.genre && req.body.artiste && req.body.album) {
        res.json({vinyls: await vinylsService.getVinylsByGenreAndArtisteAndAlbum(req.body.genre, req.body.artiste, req.body.album)});
    } else {
        res.json({vinyls: await vinylsService.getAllVinyls()});
    }
}

async function create(req, res) {
  res.json({vinyls: await vinylsService.createVinyl(req.body)});
}

async function deleteVinyl(req, res) {
  res.json({ vinyls: await vinylsService.removeVinyl(req.user.id, req.body) });
}

async function update(req, res) {
  res.json({ vinyls: await vinylsService.updateVinyl(req.user.id, req.body) });
}

module.exports = { getVinyls, create, deleteVinyl, update };