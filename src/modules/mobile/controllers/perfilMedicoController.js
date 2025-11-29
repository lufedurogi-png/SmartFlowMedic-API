const Usuario = require('../../../models/Usuario');

// @desc    Obtener perfil completo del médico autenticado
// @route   GET /api/mobile/medico/perfil
// @access  Private (Solo Médicos)
exports.obtenerMiPerfilMedico = async (req, res) => {
    try {
        // 1. Validar rol (aunque el middleware ya nos da el usuario, doble validación de seguridad)
        if (req.user.rol !== 'medico') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Perfil exclusivo para médicos.',
            });
        }

        // 2. Buscar el usuario por el ID del token
        // Usamos select('-password') para no devolver la contraseña encriptada
        const medico = await Usuario.findById(req.user.id)
            .select('-password')
            .populate('medicoInfo.especialidades'); // Traer datos reales de la especialidad, no solo el ID

        if (!medico) {
            return res.status(404).json({
                success: false,
                message: 'Usuario médico no encontrado',
            });
        }

        // 3. Validar que tenga la información de médico (medicoInfo)
        if (!medico.medicoInfo) {
            return res.status(400).json({
                success: false,
                message: 'El perfil de usuario no contiene información médica configurada.',
            });
        }

        res.status(200).json({
            success: true,
            data: medico,
        });

    } catch (error) {
        console.error('Error en obtenerMiPerfilMedico:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener el perfil del médico',
            error: error.message,
        });
    }
};