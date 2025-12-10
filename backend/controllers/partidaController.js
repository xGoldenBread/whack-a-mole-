// ============================================
// CONTROLADOR DE PARTIDAS
// ============================================
// Maneja todas las operaciones relacionadas con partidas

const { pool } = require('../config/database');

/**
 * Registrar una nueva partida
 * POST /api/partidas
 * Body: { jugador_id: number, puntuacion: number }
 */
async function createPartida(req, res) {
    try {
        const { jugador_id, puntuacion } = req.body;

        // Validar datos
        if (!jugador_id || !puntuacion) {
            return res.status(400).json({
                success: false,
                message: 'jugador_id y puntuacion son requeridos'
            });
        }

        if (typeof puntuacion !== 'number' || puntuacion < 0) {
            return res.status(400).json({
                success: false,
                message: 'La puntuación debe ser un número positivo'
            });
        }

        // Verificar que el jugador existe
        const [jugador] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [jugador_id]
        );

        if (jugador.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Jugador no encontrado'
            });
        }

        // Insertar nueva partida
        const [result] = await pool.execute(
            'INSERT INTO partidas (jugador_id, puntuacion) VALUES (?, ?)',
            [jugador_id, puntuacion]
        );

        // Actualizar mejor puntuación del jugador si es necesario
        const mejorPuntuacion = jugador[0].mejor_puntuacion || 0;
        if (puntuacion > mejorPuntuacion) {
            await pool.execute(
                'UPDATE jugadores SET mejor_puntuacion = ? WHERE id = ?',
                [puntuacion, jugador_id]
            );
        }

        // Obtener la partida creada
        const [newPartida] = await pool.execute(
            'SELECT * FROM partidas WHERE id = ?',
            [result.insertId]
        );

        // Obtener jugador actualizado
        const [updatedJugador] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [jugador_id]
        );

        res.status(201).json({
            success: true,
            data: {
                partida: newPartida[0],
                jugador: updatedJugador[0],
                nuevaMejorPuntuacion: puntuacion > mejorPuntuacion
            },
            message: 'Partida registrada exitosamente'
        });
    } catch (error) {
        console.error('Error al crear partida:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar partida',
            error: error.message
        });
    }
}

/**
 * Obtener todas las partidas
 * GET /api/partidas
 */
async function getAllPartidas(req, res) {
    try {
        const [rows] = await pool.execute(
            `SELECT p.*, j.nombre as jugador_nombre 
             FROM partidas p 
             INNER JOIN jugadores j ON p.jugador_id = j.id 
             ORDER BY p.fecha DESC 
             LIMIT 100`
        );
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error al obtener partidas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener partidas',
            error: error.message
        });
    }
}

/**
 * Obtener historial de partidas por jugador
 * GET /api/partidas/jugador/:jugador_id
 */
async function getPartidasByJugador(req, res) {
    try {
        const { jugador_id } = req.params;

        // Verificar que el jugador existe
        const [jugador] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [jugador_id]
        );

        if (jugador.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Jugador no encontrado'
            });
        }

        const [rows] = await pool.execute(
            `SELECT * FROM partidas 
             WHERE jugador_id = ? 
             ORDER BY fecha DESC 
             LIMIT 50`
        );

        res.json({
            success: true,
            data: {
                jugador: jugador[0],
                partidas: rows,
                total: rows.length
            }
        });
    } catch (error) {
        console.error('Error al obtener partidas del jugador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener partidas del jugador',
            error: error.message
        });
    }
}

/**
 * Obtener ranking global de mejores puntuaciones
 * GET /api/partidas/ranking
 * Query params: limit (opcional, default: 10)
 */
async function getRanking(req, res) {
    try {
        const limit = parseInt(req.query.limit) || 10;

        const [rows] = await pool.execute(
            `SELECT 
                j.id,
                j.nombre,
                COALESCE(j.mejor_puntuacion, 0) as mejor_puntuacion,
                COUNT(p.id) as total_partidas,
                MAX(p.fecha) as ultima_partida
             FROM jugadores j
             LEFT JOIN partidas p ON j.id = p.jugador_id
             GROUP BY j.id, j.nombre, j.mejor_puntuacion
             ORDER BY j.mejor_puntuacion DESC, j.nombre ASC
             LIMIT ${limit}`
        );

        // Procesar resultados para manejar NULLs
        const processedRows = rows.map(row => ({
            ...row,
            mejor_puntuacion: row.mejor_puntuacion || 0
        }));

        res.json({
            success: true,
            data: processedRows
        });
    } catch (error) {
        console.error('Error al obtener ranking:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener ranking',
            error: error.message
        });
    }
}

/**
 * Obtener estadísticas completas del juego
 * GET /api/partidas/stats
 */
async function getStats(req, res) {
    try {
        // Obtener todos los jugadores con sus partidas
        const [jugadores] = await pool.execute(
            `SELECT 
                j.id,
                j.nombre,
                j.mejor_puntuacion,
                j.fecha_registro,
                COUNT(p.id) as total_partidas,
                MAX(p.fecha) as ultima_partida,
                AVG(p.puntuacion) as puntuacion_promedio
             FROM jugadores j
             LEFT JOIN partidas p ON j.id = p.jugador_id
             GROUP BY j.id, j.nombre, j.mejor_puntuacion, j.fecha_registro
             ORDER BY j.mejor_puntuacion DESC, j.nombre ASC`
        );

        // Procesar resultados para manejar NULLs
        const processedJugadores = jugadores.map(jugador => ({
            ...jugador,
            mejor_puntuacion: jugador.mejor_puntuacion || 0,
            puntuacion_promedio: jugador.puntuacion_promedio ? parseFloat(jugador.puntuacion_promedio).toFixed(2) : '0.00'
        }));

        // Obtener todas las partidas recientes
        const [partidas] = await pool.execute(
            `SELECT 
                p.id,
                p.jugador_id,
                j.nombre as jugador_nombre,
                p.puntuacion,
                p.fecha
             FROM partidas p
             INNER JOIN jugadores j ON p.jugador_id = j.id
             ORDER BY p.fecha DESC
             LIMIT 50`
        );

        res.json({
            success: true,
            data: {
                total_jugadores: processedJugadores.length,
                total_partidas: partidas.length,
                jugadores: processedJugadores,
                partidas_recientes: partidas
            }
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas',
            error: error.message
        });
    }
}

module.exports = {
    createPartida,
    getAllPartidas,
    getPartidasByJugador,
    getRanking,
    getStats
};

