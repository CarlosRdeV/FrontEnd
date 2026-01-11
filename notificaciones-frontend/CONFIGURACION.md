# 🔔 Sistema de Notificaciones Push - Frontend Angular

## ⚙️ Configuración Inicial

Antes de ejecutar la aplicación, necesitas configurar tus credenciales de Firebase en **2 archivos**:

### 1. Configurar `src/environments/environment.ts`

Abre el archivo `src/environments/environment.ts` y reemplaza los valores con tu configuración de Firebase:

```typescript
firebase: {
  apiKey: "TU_API_KEY_AQUI",  // Reemplazar con tu apiKey
  authDomain: "TU_AUTH_DOMAIN_AQUI",  // Reemplazar con tu authDomain
  projectId: "TU_PROJECT_ID_AQUI",  // Reemplazar con tu projectId
  storageBucket: "TU_STORAGE_BUCKET_AQUI",  // Reemplazar con tu storageBucket
  messagingSenderId: "TU_MESSAGING_SENDER_ID_AQUI",  // Reemplazar
  appId: "TU_APP_ID_AQUI"  // Reemplazar con tu appId
},

vapidKey: "TU_VAPID_KEY_AQUI"  // Reemplazar con tu VAPID Key
```

**¿Dónde obtener estos valores?**
- Firebase Console → Configuración del proyecto → Tus aplicaciones → SDK de configuración
- VAPID Key: Firebase Console → Mensajería en la nube → Certificados de notificaciones push web

### 2. Configurar `src/firebase-messaging-sw.js`

Abre el archivo `src/firebase-messaging-sw.js` y reemplaza **los mismos valores** que en el archivo anterior:

```javascript
firebase.initializeApp({
  apiKey: "TU_API_KEY_AQUI",  // MISMOS valores que en environment.ts
  authDomain: "TU_AUTH_DOMAIN_AQUI",
  projectId: "TU_PROJECT_ID_AQUI",
  storageBucket: "TU_STORAGE_BUCKET_AQUI",
  messagingSenderId: "TU_MESSAGING_SENDER_ID_AQUI",
  appId: "TU_APP_ID_AQUI"
});
```

**⚠️ IMPORTANTE:** Los valores en ambos archivos deben ser **EXACTAMENTE los mismos**.

---

## 🚀 Ejecutar la Aplicación

### 1. Verificar que el backend esté corriendo

Asegúrate de que tu backend Spring Boot esté corriendo en el puerto **8083**:

```bash
# En el directorio de tu backend
./mvnw spring-boot:run
```

Verifica que esté accesible en: `http://localhost:8083`

### 2. Ejecutar el frontend

En el directorio del proyecto Angular:

```bash
# Instalar dependencias (solo la primera vez)
npm install

# Ejecutar servidor de desarrollo
ng serve
```

### 3. Abrir en el navegador

Abre tu navegador en: **http://localhost:4200**

**Recomendado:** Usa Chrome o Firefox para mejor compatibilidad con notificaciones.

---

## 📋 Pasos de Uso

Una vez que la aplicación esté corriendo:

1. **Paso 1:** Clic en "Solicitar Permiso" → Acepta las notificaciones en el navegador
2. **Paso 2:** Se mostrará tu token FCM → Ingresa un nombre y registra el dispositivo
3. **Paso 3:** Verás tu dispositivo en la lista
4. **Paso 4:** Selecciona un dispositivo y envía una notificación de prueba
5. **¡Listo!** Deberías ver la notificación 🎉

---

## 🔍 Verificación de Configuración

### ✅ Checklist antes de empezar:

- [ ] Backend Spring Boot corriendo en puerto 8083
- [ ] Credenciales de Firebase configuradas en `environment.ts`
- [ ] Credenciales de Firebase configuradas en `firebase-messaging-sw.js`
- [ ] VAPID Key configurada en `environment.ts`
- [ ] Permisos de notificaciones aceptados en el navegador

### 🐛 Problemas Comunes

#### Error: "messaging/registration-token-not-registered"
**Solución:** Verifica que las credenciales de Firebase sean correctas en AMBOS archivos.

#### Error: "Service Worker registration failed"
**Solución:** Asegúrate de que `firebase-messaging-sw.js` tenga las credenciales correctas.

#### Las notificaciones no aparecen
**Solución:**
1. Verifica que el backend esté corriendo en puerto 8083
2. Abre DevTools → Console para ver errores
3. Verifica permisos de notificaciones en el navegador

#### Error de CORS
**Solución:** Verifica que el backend tenga `@CrossOrigin(origins = "*")` en el controlador.

---

## 📁 Estructura de Archivos Importantes

```
src/
├── app/
│   ├── app.ts                    # Componente principal
│   ├── app.html                  # Template HTML
│   ├── app.css                   # Estilos
│   └── services/
│       └── notificacion.service.ts  # Servicio de Firebase
├── environments/
│   └── environment.ts            # ⚠️ CONFIGURAR AQUÍ
└── firebase-messaging-sw.js      # ⚠️ CONFIGURAR AQUÍ
```

---

## 🎯 Endpoints del Backend

La aplicación se conecta a estos endpoints (puerto 8083):

- `POST /api/notificaciones/registrar` - Registrar dispositivo
- `GET /api/notificaciones/dispositivos` - Listar dispositivos
- `POST /api/notificaciones/enviar` - Enviar notificación individual
- `POST /api/notificaciones/enviar-todos` - Enviar a todos

---

## 📝 Notas Adicionales

### Probar con múltiples dispositivos

Puedes abrir la aplicación en:
- Múltiples pestañas del mismo navegador
- Diferentes navegadores (Chrome, Firefox, Edge)
- Modo incógnito
- Otros dispositivos en la misma red

Cada uno tendrá su propio token FCM único.

### Ver logs

Abre DevTools (F12) → Console para ver logs detallados de:
- Inicialización de Firebase
- Obtención de tokens
- Envío de notificaciones
- Errores

---

## 🆘 Soporte

Si tienes problemas:
1. Revisa la consola del navegador (F12)
2. Verifica que el backend esté corriendo
3. Confirma que las credenciales de Firebase sean correctas
4. Revisa los permisos de notificaciones del navegador

---

**Creado:** 2026-01-10
**Versión:** 1.0
**Backend:** Spring Boot en puerto 8083
**Frontend:** Angular 21 con Firebase Cloud Messaging
