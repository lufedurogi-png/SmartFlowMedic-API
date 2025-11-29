const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const citasRoutes = require('./citasRoutes');
const citasMedicoRoutes = require('./citasMedicoRoutes');
const estadisticasMedicoRoutes = require('./estadisticasMedicoRoutes'); // Importar nuevas rutas
const perfilMedicoRoutes = require('./perfilMedicoRoutes');
const turnosRoutes = require('./turnosRoutes');
const especialidadesRoutes = require('./especialidadesRoutes');
const medicosRoutes = require('./medicosRoutes');
const citasAdministradorRoutes = require('./citasAdministradorRoutes');

// Rutas de autenticación móvil
router.use('/auth', authRoutes);

// Rutas de citas
router.use('/citas', citasRoutes);

// Endpoint base: /api/mobile/medico/citas
router.use('/medico/citas', citasMedicoRoutes);

// Endpoint base: /api/mobile/medico/estadisticas
router.use('/medico/estadisticas', estadisticasMedicoRoutes); // Nueva ruta base

// Endpoint base: /api/mobile/medico/perfil
router.use('/medico/perfil', perfilMedicoRoutes);

// Rutas de citas del administrador
router.use('/citas-admin', citasAdministradorRoutes);

// Rutas de turnos virtuales
router.use('/turnos', turnosRoutes);

// Rutas de especialidades
router.use('/especialidades', especialidadesRoutes);

// Rutas de médicos
router.use('/medicos', medicosRoutes);

// Ruta de prueba
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API Mobile funcionando correctamente',
        platform: 'Android',
        timestamp: new Date().toISOString(),
    });
});

module.exports = router;