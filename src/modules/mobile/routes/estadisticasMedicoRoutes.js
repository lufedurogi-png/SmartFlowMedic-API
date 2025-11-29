const express = require('express');
const router = express.Router();
const { protect } = require('../../../middlewares/auth');
const { obtenerEstadisticas } = require('../controllers/estadisticasMedicoController');

// Todas las rutas aquí requieren autenticación (Token de Médico)
router.use(protect);

// -----------------------------------------------------------------------------------
// 1. OBTENER ESTADÍSTICAS DEL MÉDICO
// GET /api/mobile/medico/estadisticas
// Función: Devuelve porcentajes de estados de citas y el mes con mayor actividad.
// -----------------------------------------------------------------------------------
router.get('/', obtenerEstadisticas);

module.exports = router;