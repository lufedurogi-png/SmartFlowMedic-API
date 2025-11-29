const Cita = require('../../../models/Cita');
const Usuario = require('../../../models/Usuario');
require('../../../models/Receta');
// @desc    Obtener todas las citas PENDIENTES del médico autenticado
// @route   GET /api/mobile/medico/citas
// @access  Private (Solo Médicos)
exports.obtenerMisCitas = async (req, res) => {
    try {
        // 1. Validar que el usuario que hace la petición sea un médico
        if (req.user.rol !== 'medico') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Esta función es exclusiva para médicos.',
            });
        }

        // 2. Construir la query:
        // - medicoId: Coincide con el ID del usuario logueado (req.user.id)
        // - estado: Estrictamente 'pendiente' como solicitaste
        let query = {
            medicoId: req.user.id,
            estado: 'pendiente'
        };

        // 4. Ejecutar la consulta trayendo todos los datos
        const citas = await Cita.find(query)
            // Populate es vital para ver quién es el paciente (nombre, foto, etc.)
            // ya que en el modelo Cita solo tienes el ObjectId
            .populate('pacienteId', 'nombre apellido foto telefono email historialMedico')
            // Ordenar: Las más antiguas primero para atenderlas en orden, o por hora
            .sort({ fecha: 1, hora: 1 });

        res.status(200).json({
            success: true,
            count: citas.length,
            data: citas,
        });

    } catch (error) {
        console.error('Error en obtenerMisCitas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener las citas pendientes',
            error: error.message,
        });
    }
};

// @desc    Obtener historial de citas COMPLETADAS del médico
// @route   GET /api/mobile/medico/citas/historial
// @access  Private (Solo Médicos)
exports.obtenerCitasCompletadas = async (req, res) => {
    try {
        if (req.user.rol !== 'medico') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Función exclusiva para médicos.',
            });
        }

        // Query: Mismo médico, estado 'completada'
        const query = {
            medicoId: req.user.id,
            estado: 'completada'
        };

        const citas = await Cita.find(query)
            .populate('pacienteId', 'nombre apellido foto telefono email historialMedico')
            .populate('recetaId') // También poblamos la receta por si se quiere ver qué se recetó
            // Ordenar: Las más recientes primero (Descendente)
            .sort({ fecha: -1, hora: -1 });

        res.status(200).json({
            success: true,
            count: citas.length,
            data: citas,
        });

    } catch (error) {
        console.error('Error en obtenerCitasCompletadas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener el historial de citas',
            error: error.message,
        });
    }
};

// @desc    Obtener detalle de una cita específica del médico
// @route   GET /api/mobile/medico/citas/:id
// @access  Private (Solo Médicos)
exports.obtenerCitaDetalle = async (req, res) => {
    try {
        const cita = await Cita.findById(req.params.id)
            .populate('pacienteId', 'nombre apellido foto telefono email historialMedico')
            .populate('recetaId');

        if (!cita) {
            return res.status(404).json({
                success: false,
                message: 'Cita no encontrada',
            });
        }

        // Verificar que la cita pertenezca al médico autenticado
        if (cita.medicoId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'No tiene permiso para ver esta cita',
            });
        }

        res.status(200).json({
            success: true,
            data: cita,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener el detalle de la cita',
            error: error.message,
        });
    }
};

// @desc    Actualizar estado de una cita (Confirmar, Cancelar o Completar)
// @route   PUT /api/mobile/medico/citas/:id/estado
// @access  Private (Solo Médicos)
exports.actualizarEstadoCita = async (req, res) => {
    try {
        const { estado } = req.body;
        const citaId = req.params.id;

        // Validar que envíen un estado permitido. Se incluye 'completada'.
        const estadosPermitidos = ['confirmada', 'cancelada', 'completada'];

        if (!estado || !estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                success: false,
                message: 'Estado inválido. Los valores permitidos son: confirmada, cancelada, completada',
            });
        }

        // Buscar la cita
        const cita = await Cita.findById(citaId);

        if (!cita) {
            return res.status(404).json({
                success: false,
                message: 'Cita no encontrada',
            });
        }

        // Verificar que la cita pertenezca al médico autenticado
        if (cita.medicoId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'No tiene permiso para gestionar esta cita',
            });
        }

        // Actualizar el estado
        cita.estado = estado;
        await cita.save();

        res.status(200).json({
            success: true,
            message: `Cita actualizada a estado: ${estado}`,
            data: cita,
        });

    } catch (error) {
        console.error('Error en actualizarEstadoCita:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar el estado de la cita',
            error: error.message,
        });
    }
};