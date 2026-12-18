const offres = require("../repository/offres.repository");
const sellspace = require("../repository/sellspace.repository");
const libraryService = require("../services/library.service");
const fail = (status, message) => Object.assign(new Error(message), { status });

async function accept(id, { offre_id } = {}) {
    if (!id) throw fail(400, "ID manquant");
    if (!offre_id) throw fail(400, "ID d'offre manquant");
    const offre = await offres.findOffreById(offre_id);
    if (!offre) throw fail(404, "Offre introuvable");
    const proposition = await sellspace.findPropositionById(offre.proposition);
    if (!proposition) throw fail(404, "Proposition introuvable");
    await libraryService.addToLibrary(offre.buyeur, { vinyl_id: proposition.vinylle });
    await libraryService.removeFromLibrary(id, { vinyl_id: proposition.vinylle });
    await offres.deleteOffreById(offre_id);
    await sellspace.deletePropositionById(proposition._id);

    return await offres.fullDetails(offre_id);
}

async function refuse(id, { offre_id } = {}) {
    if (!id) throw fail(400, "ID manquant");
    if (!offre_id) throw fail(400, "ID d'offre manquant");
    const offre = await offres.findOffreById(offre_id);
    if (!offre) throw fail(404, "Offre introuvable");
    await offres.deleteOffreById(offre_id);
    return await offres.fullDetails(offre_id);
}

async function info({ offre_id } = {}) {
    if (!offre_id) throw fail(400, "ID d'offre manquant");
    const offre = await offres.findOffreById(offre_id);
    if (!offre) throw fail(404, "Offre introuvable");
    return await offres.fullDetails(offre_id);
}

module.exports = { accept, refuse, info };