// ============================================
// LÓGICA DEL JUEGO - WHACK-A-MOLE
// ============================================

// Configuración de la API
const API_BASE_URL = 'http://localhost:3000/api';

// Estado del juego
let gameState = {
    playerName: '',
    playerId: null,
    score: 0,
    timeLeft: 30,
    level: 1,
    isPlaying: false,
    isPaused: false,
    timer: null,
    moleInterval: null,
    activeMoles: new Set(),
    difficulty: {
        minTime: 1500,  // Tiempo mínimo que aparece un topo (ms)
        maxTime: 2500, // Tiempo máximo que aparece un topo (ms)
        spawnRate: 800  // Intervalo entre apariciones (ms)
    }
};

// Elementos del DOM
const elements = {
    startScreen: document.getElementById('startScreen'),
    gameScreen: document.getElementById('gameScreen'),
    pauseScreen: document.getElementById('pauseScreen'),
    resultScreen: document.getElementById('resultScreen'),
    playerForm: document.getElementById('playerForm'),
    playerName: document.getElementById('playerName'),
    gameBoard: document.getElementById('gameBoard'),
    score: document.getElementById('score'),
    timer: document.getElementById('timer'),
    level: document.getElementById('level'),
    pauseBtn: document.getElementById('pauseBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    quitBtn: document.getElementById('quitBtn'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    newPlayerBtn: document.getElementById('newPlayerBtn'),
    finalScore: document.getElementById('finalScore'),
    bestScore: document.getElementById('bestScore'),
    finalLevel: document.getElementById('finalLevel'),
    rankingList: document.getElementById('rankingList'),
    hitSound: document.getElementById('hitSound'),
    missSound: document.getElementById('missSound')
};

// ============================================
// INICIALIZACIÓN
// ============================================

// Crear el tablero de 9 agujeros (3x3)
function createGameBoard() {
    elements.gameBoard.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const hole = document.createElement('div');
        hole.className = 'hole';
        hole.dataset.index = i;
        hole.addEventListener('click', () => handleHoleClick(i));
        elements.gameBoard.appendChild(hole);
    }
}

// Inicializar el juego
createGameBoard();

// Asegurar que la pantalla de inicio esté visible al cargar
document.addEventListener('DOMContentLoaded', () => {
    showScreen('startScreen');
});

// ============================================
// EVENT LISTENERS
// ============================================

// Formulario de inicio
elements.playerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = elements.playerName.value.trim();
    if (name) {
        await startGame(name);
    }
});

// Botones de control
elements.pauseBtn.addEventListener('click', pauseGame);
elements.resumeBtn.addEventListener('click', resumeGame);
elements.quitBtn.addEventListener('click', quitGame);
elements.playAgainBtn.addEventListener('click', () => {
    showScreen('gameScreen');
    resetGame();
    startRound();
});
elements.newPlayerBtn.addEventListener('click', () => {
    showScreen('startScreen');
    elements.playerName.value = '';
    gameState.playerId = null;
    gameState.playerName = '';
});

// ============================================
// GESTIÓN DE PANTALLAS
// ============================================

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// ============================================
// INICIO DEL JUEGO
// ============================================

async function startGame(playerName) {
    try {
        // Crear o obtener jugador
        const player = await getOrCreatePlayer(playerName);
        gameState.playerName = playerName;
        gameState.playerId = player.id;
        
        // Mostrar pantalla de juego
        showScreen('gameScreen');
        
        // Iniciar ronda
        resetGame();
        startRound();
    } catch (error) {
        console.error('Error al iniciar juego:', error);
        alert('Error al iniciar el juego. Por favor, intenta de nuevo.');
    }
}

// Obtener o crear jugador
async function getOrCreatePlayer(name) {
    try {
        // Intentar obtener jugador existente
        const response = await fetch(`${API_BASE_URL}/jugadores/nombre/${encodeURIComponent(name)}`);
        
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                return data.data;
            }
        }
        
        // Si no existe, crear nuevo jugador
        const createResponse = await fetch(`${API_BASE_URL}/jugadores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre: name })
        });
        
        const createData = await createResponse.json();
        if (createData.success) {
            return createData.data;
        }
        
        throw new Error('No se pudo crear el jugador');
    } catch (error) {
        console.error('Error al obtener/crear jugador:', error);
        throw error;
    }
}

// ============================================
// LÓGICA DEL JUEGO
// ============================================

function resetGame() {
    gameState.score = 0;
    gameState.timeLeft = 30;
    gameState.level = 1;
    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.activeMoles.clear();
    
    // Limpiar intervalos
    if (gameState.timer) clearInterval(gameState.timer);
    if (gameState.moleInterval) clearInterval(gameState.moleInterval);
    
    // Limpiar topos activos
    document.querySelectorAll('.mole').forEach(mole => mole.remove());
    
    // Actualizar UI
    updateUI();
    updateDifficulty();
}

function startRound() {
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    // Iniciar temporizador
    gameState.timer = setInterval(() => {
        if (!gameState.isPaused) {
            gameState.timeLeft--;
            updateUI();
            
            // Aumentar nivel cada 10 segundos
            const newLevel = Math.floor((30 - gameState.timeLeft) / 10) + 1;
            if (newLevel > gameState.level) {
                gameState.level = newLevel;
                updateDifficulty();
                updateUI();
            }
            
            // Terminar juego cuando se acabe el tiempo
            if (gameState.timeLeft <= 0) {
                endGame();
            }
        }
    }, 1000);
    
    // Iniciar aparición de topos
    spawnMoles();
}

function updateDifficulty() {
    // Aumentar dificultad con el nivel
    const levelMultiplier = 1 - (gameState.level - 1) * 0.1; // Reduce tiempos en 10% por nivel
    gameState.difficulty.minTime = Math.max(500, 1500 * levelMultiplier);
    gameState.difficulty.maxTime = Math.max(800, 2500 * levelMultiplier);
    gameState.difficulty.spawnRate = Math.max(400, 800 * levelMultiplier);
    
    // Reiniciar intervalo de aparición con nueva dificultad
    if (gameState.moleInterval) {
        clearInterval(gameState.moleInterval);
        spawnMoles();
    }
}

function spawnMoles() {
    gameState.moleInterval = setInterval(() => {
        if (!gameState.isPlaying || gameState.isPaused) return;
        
        // Obtener agujeros disponibles (que no tengan topo activo)
        const holes = Array.from(document.querySelectorAll('.hole'));
        const availableHoles = holes.filter((hole, index) => 
            !gameState.activeMoles.has(index) && !hole.querySelector('.mole')
        );
        
        if (availableHoles.length === 0) return;
        
        // Seleccionar agujero aleatorio
        const randomHole = availableHoles[Math.floor(Math.random() * availableHoles.length)];
        const holeIndex = parseInt(randomHole.dataset.index);
        
        // Crear y mostrar topo
        showMole(holeIndex);
    }, gameState.difficulty.spawnRate);
}

function showMole(holeIndex) {
    const holes = document.querySelectorAll('.hole');
    const hole = holes[holeIndex];
    
    // Crear elemento topo
    const mole = document.createElement('div');
    mole.className = 'mole';
    mole.dataset.index = holeIndex;
    
    // Agregar topo al agujero
    hole.appendChild(mole);
    
    // Activar animación
    setTimeout(() => {
        mole.classList.add('active');
    }, 10);
    
    // Agregar a topos activos
    gameState.activeMoles.add(holeIndex);
    
    // Tiempo aleatorio que el topo permanece visible
    const visibleTime = gameState.difficulty.minTime + 
        Math.random() * (gameState.difficulty.maxTime - gameState.difficulty.minTime);
    
    // Ocultar topo después del tiempo
    setTimeout(() => {
        hideMole(holeIndex);
    }, visibleTime);
}

function hideMole(holeIndex) {
    const holes = document.querySelectorAll('.hole');
    const hole = holes[holeIndex];
    const mole = hole.querySelector('.mole');
    
    if (mole && !mole.classList.contains('hit')) {
        mole.classList.remove('active');
        setTimeout(() => {
            if (mole.parentNode) {
                mole.remove();
            }
            gameState.activeMoles.delete(holeIndex);
        }, 300);
    }
}

function handleHoleClick(holeIndex) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    const holes = document.querySelectorAll('.hole');
    const hole = holes[holeIndex];
    const mole = hole.querySelector('.mole');
    
    if (mole && mole.classList.contains('active') && !mole.classList.contains('hit')) {
        // Golpe exitoso
        mole.classList.add('hit');
        gameState.score += 10 * gameState.level; // Más puntos en niveles altos
        updateUI();
        
        // Reproducir sonido
        playSound('hit');
        
        // Ocultar topo
        setTimeout(() => {
            mole.remove();
            gameState.activeMoles.delete(holeIndex);
        }, 200);
    } else {
        // Golpe fallido (opcional: penalización)
        playSound('miss');
    }
}

function updateUI() {
    elements.score.textContent = gameState.score;
    elements.timer.textContent = gameState.timeLeft;
    elements.level.textContent = gameState.level;
}

// ============================================
// PAUSA Y SALIDA
// ============================================

function pauseGame() {
    if (!gameState.isPlaying) return;
    gameState.isPaused = true;
    showScreen('pauseScreen');
}

function resumeGame() {
    gameState.isPaused = false;
    showScreen('gameScreen');
}

function quitGame() {
    if (confirm('¿Estás seguro de que quieres salir? Se perderá tu puntuación actual.')) {
        showScreen('startScreen');
        resetGame();
    }
}

// ============================================
// FIN DEL JUEGO
// ============================================

async function endGame() {
    gameState.isPlaying = false;
    
    // Limpiar intervalos
    if (gameState.timer) clearInterval(gameState.timer);
    if (gameState.moleInterval) clearInterval(gameState.moleInterval);
    
    // Limpiar topos
    document.querySelectorAll('.mole').forEach(mole => mole.remove());
    gameState.activeMoles.clear();
    
    // Guardar partida
    try {
        await saveGame();
    } catch (error) {
        console.error('Error al guardar partida:', error);
    }
    
    // Mostrar resultados
    await showResults();
}

async function saveGame() {
    if (!gameState.playerId) {
        console.error('No se puede guardar partida: playerId no está definido');
        return;
    }
    
    try {
        console.log('Guardando partida:', {
            jugador_id: gameState.playerId,
            puntuacion: gameState.score,
            nombre: gameState.playerName
        });
        
        const response = await fetch(`${API_BASE_URL}/partidas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                jugador_id: gameState.playerId,
                puntuacion: gameState.score
            })
        });
        
        const data = await response.json();
        console.log('Respuesta del servidor:', data);
        
        if (data.success) {
            console.log('✅ Partida guardada exitosamente');
        } else {
            console.error('❌ Error al guardar partida:', data.message);
        }
    } catch (error) {
        console.error('❌ Error al guardar partida:', error);
    }
}

async function showResults() {
    // Actualizar estadísticas
    elements.finalScore.textContent = gameState.score;
    elements.finalLevel.textContent = gameState.level;
    
    // Obtener mejor puntuación del jugador
    try {
        const playerResponse = await fetch(`${API_BASE_URL}/jugadores/${gameState.playerId}`);
        const playerData = await playerResponse.json();
        if (playerData.success) {
            elements.bestScore.textContent = playerData.data.mejor_puntuacion || 0;
        }
    } catch (error) {
        console.error('Error al obtener mejor puntuación:', error);
        elements.bestScore.textContent = '-';
    }
    
    // Obtener ranking global
    await loadRanking();
    
    // Mostrar pantalla de resultados
    showScreen('resultScreen');
}

async function loadRanking() {
    elements.rankingList.innerHTML = '<p class="loading">Cargando ranking...</p>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/partidas/ranking?limit=10`);
        const data = await response.json();
        
        console.log('Ranking data:', data);
        
        if (data.success && data.data && data.data.length > 0) {
            elements.rankingList.innerHTML = '';
            data.data.forEach((player, index) => {
                const item = document.createElement('div');
                item.className = 'ranking-item';
                item.innerHTML = `
                    <span class="ranking-position">${index + 1}</span>
                    <span class="ranking-name">${player.nombre}</span>
                    <span class="ranking-score">${player.mejor_puntuacion || 0} pts</span>
                `;
                elements.rankingList.appendChild(item);
            });
        } else {
            elements.rankingList.innerHTML = '<p class="loading">No hay jugadores en el ranking aún. Asegúrate de completar al menos una partida.</p>';
        }
    } catch (error) {
        console.error('Error al cargar ranking:', error);
        elements.rankingList.innerHTML = '<p class="loading">Error al cargar el ranking. Verifica la consola para más detalles.</p>';
    }
}

// ============================================
// EFECTOS DE SONIDO
// ============================================

function playSound(type) {
    try {
        const sound = elements[`${type}Sound`];
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(err => {
                // Ignorar errores de reproducción (navegador puede bloquear autoplay)
                console.log('No se pudo reproducir sonido:', err);
            });
        }
    } catch (error) {
        console.log('Error al reproducir sonido:', error);
    }
}


