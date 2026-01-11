// ARCHIVO DE EJEMPLO - NO CONTIENE CREDENCIALES REALES
// Copia este archivo como environment.ts y reemplaza los valores con tus credenciales de Firebase

export const environment = {
  production: false,

  // Configuración de Firebase
  // Obtén estos valores de: Firebase Console → Configuración del proyecto → Tus aplicaciones → SDK
  firebase: {
    apiKey: "TU_API_KEY_AQUI",
    authDomain: "tu-proyecto.firebaseapp.com",
    projectId: "tu-proyecto",
    storageBucket: "tu-proyecto.firebasestorage.app",
    messagingSenderId: "TU_SENDER_ID",
    appId: "TU_APP_ID"
  },

  // VAPID Key (Clave Web Push)
  // Obtén esto de: Firebase Console → Configuración del proyecto → Mensajería en la nube → Certificados de notificaciones push web
  vapidKey: "TU_VAPID_KEY_AQUI",

  // URL del backend Spring Boot
  // IMPORTANTE: Ajusta el puerto según tu configuración del backend
  apiUrl: "http://localhost:8083/api/notificaciones"
};
