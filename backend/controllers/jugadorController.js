// ============================================
// CONTROLADOR DE JUGADORES
// ============================================
// Maneja todas las operaciones CRUD relacionadas con jugadores

const { pool } = require('../config/database');

/**
 * Obtener todos los jugadores
 * GET /api/jugadores
 */
async function getAllJugadores(req, res) {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM jugadores ORDER BY mejor_puntuacion DESC, nombre ASC'
        );
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error al obtener jugadores:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener jugadores',
            error: error.message
        });
    }
}

/**
 * Obtener un jugador por ID
 * GET /api/jugadores/:id
 */
async function getJugadorById(req, res) {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Jugador no encontrado'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al obtener jugador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener jugador',
            error: error.message
        });
    }
}

/**
 * Obtener un jugador por nombre
 * GET /api/jugadores/nombre/:nombre
 */
async function getJugadorByNombre(req, res) {
    try {
        const { nombre } = req.params;
        const [rows] = await pool.execute(
            'SELECT * FROM jugadores WHERE nombre = ?',
            [nombre]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Jugador no encontrado'
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error('Error al obtener jugador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener jugador',
            error: error.message
        });
    }
}

/**
 * Crear un nuevo jugador
 * POST /api/jugadores
 * Body: { nombre: string }
 */
async function createJugador(req, res) {
    try {
        const { nombre } = req.body;

        // Validar que se proporcione el nombre
        if (!nombre || nombre.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'El nombre es requerido'
            });
        }

        // Verificar si el jugador ya existe
        const [existing] = await pool.execute(
            'SELECT * FROM jugadores WHERE nombre = ?',
            [nombre.trim()]
        );

        if (existing.length > 0) {
            return res.json({
                success: true,
                data: existing[0],
                message: 'Jugador ya existe'
            });
        }

        // Crear nuevo jugador con fecha de registro
        const [result] = await pool.execute(
            'INSERT INTO jugadores (nombre, fecha_registro) VALUES (?, NOW())',
            [nombre.trim()]
        );

        const [newJugador] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            data: newJugador[0],
            message: 'Jugador creado exitosamente'
        });
    } catch (error) {
        console.error('Error al crear jugador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear jugador',
            error: error.message
        });
    }
}

/**
 * Actualizar un jugador
 * PUT /api/jugadores/:id
 * Body: { nombre?: string, mejor_puntuacion?: number }
 */
async function updateJugador(req, res) {
    try {
        const { id } = req.params;
        const { nombre, mejor_puntuacion } = req.body;

        // Verificar que el jugador existe
        const [existing] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Jugador no encontrado'
            });
        }

        // Construir query dinámicamente
        const updates = [];
        const values = [];

        if (nombre !== undefined) {
            updates.push('nombre = ?');
            values.push(nombre.trim());
        }

        if (mejor_puntuacion !== undefined) {
            updates.push('mejor_puntuacion = ?');
            values.push(mejor_puntuacion);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No hay campos para actualizar'
            });
        }

        values.push(id);
        await pool.execute(
            `UPDATE jugadores SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        const [updated] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            data: updated[0],
            message: 'Jugador actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar jugador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar jugador',
            error: error.message
        });
    }
}

/**
 * Eliminar un jugador
 * DELETE /api/jugadores/:id
 */
async function deleteJugador(req, res) {
    try {
        const { id } = req.params;

        // Verificar que el jugador existe
        const [existing] = await pool.execute(
            'SELECT * FROM jugadores WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Jugador no encontrado'
            });
        }

        await pool.execute('DELETE FROM jugadores WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Jugador eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar jugador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al eliminar jugador',
            error: error.message
        });
    }
}

module.exports = {
    getAllJugadores,
    getJugadorById,
    getJugadorByNombre,
    createJugador,
    updateJugador,
    deleteJugador
};

