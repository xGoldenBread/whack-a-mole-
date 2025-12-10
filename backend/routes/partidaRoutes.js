// ============================================
// RUTAS DE PARTIDAS
// ============================================

const express = require('express');
const router = express.Router();
const {
    createPartida,
    getAllPartidas,
    getPartidasByJugador,
    getRanking,
    getStats
} = require('../controllers/partidaController');

// POST /api/partidas - Registrar nueva partida
router.post('/', createPartida);

// GET /api/partidas - Obtener todas las partidas
router.get('/', getAllPartidas);

// GET /api/partidas/ranking - Obtener ranking global
router.get('/ranking', getRanking);

// GET /api/partidas/stats - Obtener estadísticas completas
router.get('/stats', getStats);

// GET /api/partidas/jugador/:jugador_id - Obtener partidas por jugador
router.get('/jugador/:jugador_id', getPartidasByJugador);

module.exports = router;

