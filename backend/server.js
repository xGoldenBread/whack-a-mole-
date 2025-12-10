// ============================================
// SERVIDOR PRINCIPAL
// ============================================
// Servidor Express para la API del juego Whack-a-Mole

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/database');
const jugadorRoutes = require('./routes/jugadorRoutes');
const partidaRoutes = require('./routes/partidaRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARES
// ============================================

// Habilitar CORS para permitir peticiones desde el frontend
app.use(cors());

// Parsear JSON en las peticiones
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos del frontend
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// ============================================
// RUTAS
// ============================================

// Ruta raíz - servir el index.html del frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Rutas de la API
app.use('/api/jugadores', jugadorRoutes);
app.use('/api/partidas', partidaRoutes);

// Manejo de rutas no encontradas
// Si es una ruta de API, devolver JSON. Si no, servir el index.html (para SPA)
app.use((req, res) => {
    if (req.path.startsWith('/api')) {
        res.status(404).json({
            success: false,
            message: 'Ruta no encontrada'
        });
    } else {
        // Para cualquier otra ruta, servir el index.html (útil para rutas del frontend)
        res.sendFile(path.join(frontendPath, 'index.html'));
    }
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('Error en el servidor:', err);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: err.message
    });
});

// ============================================
// INICIALIZACIÓN DEL SERVIDOR
// ============================================

async function startServer() {
    // Probar conexión a la base de datos
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
        console.log('  Advertencia: No se pudo conectar a la base de datos.');
        console.log('  Asegúrate de que MySQL esté corriendo y la base de datos esté creada.');
    }

    // Iniciar servidor
    app.listen(PORT, () => {
        console.log('===========================================');
        console.log(' SERVIDOR WHACK-A-MOLE INICIADO');
        console.log('===========================================');
        console.log(` Servidor corriendo en http://localhost:${PORT}`);
        console.log(` Estado BD: ${dbConnected ? ' Conectada' : ' Desconectada'}`);
        console.log('===========================================');
    });
}

// Iniciar servidor
startServer();
