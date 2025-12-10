// ============================================
// RUTAS DE JUGADORES
// ============================================

const express = require('express');
const router = express.Router();
const {
    getAllJugadores,
    getJugadorById,
    getJugadorByNombre,
    createJugador,
    updateJugador,
    deleteJugador
} = require('../controllers/jugadorController');

// GET /api/jugadores - Obtener todos los jugadores
router.get('/', getAllJugadores);

// GET /api/jugadores/:id - Obtener jugador por ID
router.get('/:id', getJugadorById);

// GET /api/jugadores/nombre/:nombre - Obtener jugador por nombre
router.get('/nombre/:nombre', getJugadorByNombre);

// POST /api/jugadores - Crear nuevo jugador
router.post('/', createJugador);

// PUT /api/jugadores/:id - Actualizar jugador
router.put('/:id', updateJugador);

// DELETE /api/jugadores/:id - Eliminar jugador
router.delete('/:id', deleteJugador);

module.exports = router;

