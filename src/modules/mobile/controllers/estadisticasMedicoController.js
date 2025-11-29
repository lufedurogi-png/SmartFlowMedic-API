const Cita = require('../../../models/Cita');

// @desc    Obtener estadísticas de citas del médico autenticado (Porcentajes y Mes pico)
// @route   GET /api/mobile/medico/estadisticas
// @access  Private (Solo Médicos)
exports.obtenerEstadisticas = async (req, res) => {
    try {
        // 1. Validar que el usuario sea médico
        if (req.user.rol !== 'medico') {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Esta función es exclusiva para médicos.',
            });
        }

        const medicoId = req.user.id;

        // 2. Buscar TODAS las citas de este médico para hacer el cálculo
        // Seleccionamos solo los campos necesarios (estado y fecha) para optimizar la consulta
        const citas = await Cita.find({ medicoId: medicoId }).select('estado fecha');

        const totalCitas = citas.length;

        // Estructura inicial para contadores
        let contadores = {
            pendiente: 0,
            confirmada: 0,
            completada: 0,
            cancelada: 0
        };

        // Objeto para rastrear la frecuencia de los meses "MM/YYYY"
        let frecuenciaMeses = {};

        // 3. Recorrer citas para acumular datos
        citas.forEach(cita => {
            // A) Contar estados
            if (contadores[cita.estado] !== undefined) {
                contadores[cita.estado]++;
            }

            // B) Procesar fecha para mes con más citas
            if (cita.fecha) {
                const fechaObj = new Date(cita.fecha);
                // getMonth() devuelve 0-11, sumamos 1. padStart asegura "05" en lugar de "5"
                const mes = (fechaObj.getMonth() + 1).toString().padStart(2, '0');
                const anio = fechaObj.getFullYear();
                const mesAnio = `${mes}/${anio}`;

                if (frecuenciaMeses[mesAnio]) {
                    frecuenciaMeses[mesAnio]++;
                } else {
                    frecuenciaMeses[mesAnio] = 1;
                }
            }
        });

        // 4. Calcular porcentajes
        // Evitamos división por cero si no hay citas
        const calcularPorcentaje = (cantidad) => totalCitas > 0 ? ((cantidad / totalCitas) * 100).toFixed(2) : 0;

        const estadisticasEstados = {
            pendiente: parseFloat(calcularPorcentaje(contadores.pendiente)),
            confirmada: parseFloat(calcularPorcentaje(contadores.confirmada)),
            completada: parseFloat(calcularPorcentaje(contadores.completada)),
            cancelada: parseFloat(calcularPorcentaje(contadores.cancelada))
        };

        // 5. Determinar el mes con más citas
        let mesMasCitas = null;
        let maxCitasEnUnMes = 0;

        for (const [key, value] of Object.entries(frecuenciaMeses)) {
            if (value > maxCitasEnUnMes) {
                maxCitasEnUnMes = value;
                mesMasCitas = key;
            }
        }

        // 6. Responder
        res.status(200).json({
            success: true,
            data: {
                totalCitas,
                porcentajes: estadisticasEstados,
                mesMasActivo: mesMasCitas || 'Sin registros', // Ej: "11/2025"
                detalleConteo: contadores // Opcional: por si quieres mostrar los números absolutos también
            }
        });

    } catch (error) {
        console.error('Error en obtenerEstadisticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al calcular las estadísticas',
            error: error.message,
        });
    }
};