# 🎯 Whack-a-Mole (Golpea al Topo)

Juego interactivo de "Golpea al Topo" desarrollado con HTML, CSS, JavaScript y Node.js.

## 📋 Descripción

Whack-a-Mole es un juego clásico donde los jugadores deben hacer clic en los topos que aparecen aleatoriamente en la pantalla. El objetivo es obtener la mayor puntuación posible en el tiempo límite.

## 🚀 Características

- ✅ Juego interactivo con sistema de puntuación
- ✅ Ranking global de mejores jugadores
- ✅ Estadísticas completas del juego
- ✅ Panel de administración
- ✅ Base de datos MySQL para persistencia de datos
- ✅ API RESTful con Express.js

## 🛠️ Tecnologías Utilizadas

### Frontend
- HTML5
- CSS3
- JavaScript (Vanilla)

### Backend
- Node.js
- Express.js
- MySQL2
- CORS

## 📦 Instalación

### Prerrequisitos
- Node.js (v14 o superior)
- MySQL (v5.7 o superior)
- npm o yarn

### Pasos de instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd whack-a-mole
   ```

2. **Configurar la base de datos**
   - Crear una base de datos MySQL llamada `whack_a_mole`
   - Crear las tablas necesarias (ver sección de Base de Datos)

3. **Configurar variables de entorno**
   ```bash
   cd backend
   cp .env.example .env
   ```
   Editar el archivo `.env` con tus credenciales de MySQL:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=tu_contraseña
   DB_NAME=whack_a_mole
   DB_PORT=3306
   PORT=3000
   ```

4. **Instalar dependencias**
   ```bash
   cd backend
   npm install
   ```

5. **Iniciar el servidor**
   ```bash
   npm start
   # o para desarrollo con auto-reload
   npm run dev
   ```

6. **Abrir el juego**
   - Abre tu navegador y ve a `http://localhost:3000`

## 🗄️ Base de Datos

### Estructura de Tablas

#### Tabla: `jugadores`
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `nombre` (VARCHAR(50))
- `mejor_puntuacion` (INT, DEFAULT 0)
- `fecha_registro` (DATETIME)

#### Tabla: `partidas`
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `jugador_id` (INT, FOREIGN KEY)
- `puntuacion` (INT)
- `fecha` (DATETIME)

## 📡 API Endpoints

### Jugadores
- `GET /api/jugadores` - Obtener todos los jugadores
- `GET /api/jugadores/:id` - Obtener un jugador por ID
- `GET /api/jugadores/nombre/:nombre` - Obtener un jugador por nombre
- `POST /api/jugadores` - Crear un nuevo jugador
- `PUT /api/jugadores/:id` - Actualizar un jugador
- `DELETE /api/jugadores/:id` - Eliminar un jugador

### Partidas
- `GET /api/partidas` - Obtener todas las partidas
- `GET /api/partidas/ranking` - Obtener ranking global
- `GET /api/partidas/stats` - Obtener estadísticas completas
- `GET /api/partidas/jugador/:jugador_id` - Obtener partidas de un jugador
- `POST /api/partidas` - Registrar una nueva partida

## 🎮 Cómo Jugar

1. Ingresa tu nombre en la pantalla de inicio
2. Haz clic en "Comenzar Juego"
3. Haz clic en los topos que aparecen en la pantalla
4. Cada topo golpeado suma puntos
5. Al finalizar el tiempo, tu puntuación se guardará automáticamente

## 📁 Estructura del Proyecto

```
whack-a-mole/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── jugadorController.js
│   │   └── partidaController.js
│   ├── routes/
│   │   ├── jugadorRoutes.js
│   │   └── partidaRoutes.js
│   ├── scripts/
│   │   └── check-db.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── admin.html
│   └── styles.css
├── .gitignore
└── README.md
```

## 👨‍💻 Autor

Desarrollado como proyecto de práctica.

## 📝 Licencia

ISC

