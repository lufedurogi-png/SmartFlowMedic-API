const Cita = require('../../../models/Cita');
const Usuario = require('../../../models/Usuario');

exports.crearCitaAdministrador = async (req, res) => {
    try {
        const {
            pacienteId,
            medicoId,
            especialidadId, // AGREGADO: Extraer especialidadId del body
            fecha,
            hora,
            motivo,
            modoPago,
            pagado,
            monto
        } = req.body;

        // Validación de campos requeridos
        // AGREGADO: !especialidadId a la validación
        if (!pacienteId || !medicoId || !especialidadId || !hora || !motivo || !modoPago || pagado === undefined || monto === undefined) {
            return res.status(400).json({
                success: false,
                message: "Faltan campos obligatorios. Asegúrese de incluir 'especialidadId'."
            });
        }

        const paciente = await Usuario.findById(pacienteId);
        const medico = await Usuario.findById(medicoId);

        if (!paciente || !medico) {
            return res.status(404).json({
                success: false,
                message: 'Paciente o médico no existe'
            });
        }

        const fechaCita = fecha && !isNaN(new Date(fecha)) ? new Date(fecha) : new Date();
        const ahora = new Date();

        const nuevaCita = new Cita({
            pacienteId,
            medicoId,
            especialidadId, // AGREGADO: Asignar al modelo
            fecha: fechaCita,
            hora,
            motivo,
            modoPago,
            pagado,
            monto,
            estado: 'pendiente',
            creadoEn: ahora,
            actualizadoEn: ahora,
            recetaId: null,
            calificacion: null,
            comentarios: null
        });

        await nuevaCita.save();

        return res.json({
            success: true,
            message: 'Cita creada correctamente',
            cita: nuevaCita
        });

    } catch (error) {
        console.error('Error al crear cita:', error);

        // Mejora en el manejo de errores de validación de Mongo (Error 121)
        if (error.code === 121) {
            return res.status(400).json({
                success: false,
                message: 'Error de validación de base de datos. Verifique que todos los campos requeridos (incluyendo especialidadId) estén presentes y tengan el formato correcto.',
                error: error.message,
                details: error.errInfo
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Error en el servidor',
            error: error.message
        });
    }
};