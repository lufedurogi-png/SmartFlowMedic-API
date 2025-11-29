const express = require('express');
const router = express.Router();
const { protect } = require('../../../middlewares/auth');
const {
    obtenerMisCitas,
    obtenerCitaDetalle,
    actualizarEstadoCita,
    obtenerCitasCompletadas
} = require('../controllers/citasMedicoController');

// Todas las rutas aquí requieren autenticación (Token de Médico)
router.use(protect);

// -----------------------------------------------------------------------------------
// 1. LISTA DE CITAS PENDIENTES
// GET /api/mobile/medico/citas
// Función: Trae todas las citas que tienen estado 'pendiente'. Son las próximas a atender.
// -----------------------------------------------------------------------------------
router.get('/', obtenerMisCitas);

// -----------------------------------------------------------------------------------
// 2. HISTORIAL DE CITAS COMPLETADAS
// GET /api/mobile/medico/citas/historial
// Función: Trae todas las citas que tienen estado 'completada'. Es el historial pasado.
// IMPORTANTE: Esta ruta debe ir ANTES de /:id para que no se confunda 'historial' con un ID.
// -----------------------------------------------------------------------------------
router.get('/historial', obtenerCitasCompletadas);

// -----------------------------------------------------------------------------------
// 3. DETALLE DE UNA CITA
// GET /api/mobile/medico/citas/:id
// Función: Obtiene todos los datos de una cita específica por su ID.
// -----------------------------------------------------------------------------------
router.get('/:id', obtenerCitaDetalle);

// -----------------------------------------------------------------------------------
// 4. ACTUALIZAR ESTADO (Confirmar, Cancelar, Completar)
// PUT /api/mobile/medico/citas/:id
// Función: Cambia el estado de la cita.
// Body esperado: { "estado": "confirmada" } o { "estado": "cancelada" } o { "estado": "completada" }
// -----------------------------------------------------------------------------------
router.put('/:id', actualizarEstadoCita);

// PUT /api/mobile/medico/citas/:id/estado
// (Ruta alternativa explícita para lo mismo de arriba)
router.put('/:id/estado', actualizarEstadoCita);

module.exports = router;