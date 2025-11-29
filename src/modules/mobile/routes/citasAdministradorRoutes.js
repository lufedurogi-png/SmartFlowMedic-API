const express = require('express');
const router = express.Router();

const {
    crearCitaAdministrador
} = require('../controllers/citasAdministradorController');

// Ruta para crear citas administrativamente (ej. desde panel web)
router.post('/crear', crearCitaAdministrador);

module.exports = router;
