// ============================================
// SCRIPT DE VERIFICACIÓN DE BASE DE DATOS
// ============================================
// Ejecuta este script para verificar la conexión y estructura de la BD
// Uso: node scripts/check-db.js

require('dotenv').config();
const { pool } = require('../config/database');

async function checkDatabase() {
    console.log('🔍 Verificando base de datos...\n');
    
    try {
        // Verificar conexión
        const connection = await pool.getConnection();
        console.log('✅ Conexión a la base de datos: OK');
        connection.release();
        
        // Verificar tablas
        const [tables] = await pool.execute(
            "SHOW TABLES LIKE 'jugadores'"
        );
        
        if (tables.length === 0) {
            console.log('❌ Tabla "jugadores" no encontrada');
            console.log('   Ejecuta: mysql -u root -p whack_a_mole < ../database/schema.sql');
            process.exit(1);
        }
        
        console.log('✅ Tabla "jugadores": OK');
        
        const [tables2] = await pool.execute(
            "SHOW TABLES LIKE 'partidas'"
        );
        
        if (tables2.length === 0) {
            console.log('❌ Tabla "partidas" no encontrada');
            console.log('   Ejecuta: mysql -u root -p whack_a_mole < ../database/schema.sql');
            process.exit(1);
        }
        
        console.log('✅ Tabla "partidas": OK');
        
        // Contar registros
        const [jugadores] = await pool.execute('SELECT COUNT(*) as count FROM jugadores');
        const [partidas] = await pool.execute('SELECT COUNT(*) as count FROM partidas');
        
        console.log(`\n📊 Estadísticas:`);
        console.log(`   Jugadores: ${jugadores[0].count}`);
        console.log(`   Partidas: ${partidas[0].count}`);
        
        console.log('\n✅ Base de datos lista para usar!');
        process.exit(0);
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('\n💡 Verifica:');
        console.error('   1. MySQL está corriendo');
        console.error('   2. Las credenciales en .env son correctas');
        console.error('   3. La base de datos "whack_a_mole" existe');
        process.exit(1);
    }
}

checkDatabase();

