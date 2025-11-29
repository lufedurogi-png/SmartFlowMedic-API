const express = require('express');
const router = express.Router();
const { protect } = require('../../../middlewares/auth');
const { obtenerMiPerfilMedico } = require('../controllers/perfilMedicoController');

// Todas las rutas aquí requieren autenticación
router.use(protect);

// GET /api/mobile/medico/perfil
// Obtiene todos los datos del médico logueado (Info personal + MedicoInfo)
router.get('/', obtenerMiPerfilMedico);

module.exports = router;