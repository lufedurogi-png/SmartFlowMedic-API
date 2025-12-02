const admin = require('firebase-admin');

let firebaseApp;

try {
    // Lógica inteligente: Primero intenta leer la variable de entorno para Render
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {

        // Parsea el string JSON de la variable de entorno
        const serviceAccount = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS);

        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });

        console.log('✅ Firebase Admin SDK inicializado desde variable de entorno (Render).');

    }
    // Si no existe, busca el archivo local (para tu PC)
    else {
        const serviceAccount = require('./serviceAccountKey.json');

        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });

        console.log('✅ Firebase Admin SDK inicializado desde archivo local.');
    }

} catch (error) {
    console.warn('⚠️ Firebase Admin no configurado. Login con Google deshabilitado.');
    // Añadimos un error más detallado para el futuro
    console.error('Error detallado de inicialización de Firebase:', error.message);
}

// El resto de tu archivo sigue igual
const verifyFirebaseToken = async (idToken) => {
    try {
        if (!firebaseApp) {
            throw new Error('Firebase no está configurado');
        }

        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        throw new Error(`Error verificando token de Firebase: ${error.message}`);
    }
};

module.exports = {
    admin,
    verifyFirebaseToken,
};