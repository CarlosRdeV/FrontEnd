# 🔧 Solucionar Error: "Registration failed - push service error"

## ❌ Error que estás viendo:

```
AbortError: Registration failed - push service error
```

Este error ocurre cuando el navegador no puede registrar el token FCM. Aquí están las soluciones en orden de más probable a menos probable:

---

## ✅ Solución 1: Usar 127.0.0.1 en lugar de localhost (MÁS COMÚN)

Chrome y otros navegadores tienen restricciones de seguridad con `localhost` para notificaciones push.

### Pasos:

1. **Detén el servidor Angular** (Ctrl+C en la terminal donde corre `ng serve`)

2. **Vuelve a ejecutar con la opción de host:**
   ```bash
   ng serve --host 127.0.0.1
   ```

3. **Abre el navegador en:**
   ```
   http://127.0.0.1:4200
   ```

   ⚠️ **NO uses** `http://localhost:4200`

4. **Vuelve a intentar obtener el token**

---

## ✅ Solución 2: Limpiar Service Workers y Cache

Si la solución 1 no funciona, los service workers antiguos pueden estar causando conflictos.

### Pasos:

1. Abre **DevTools** (F12)

2. Ve a **Application** (o **Aplicación**)

3. En el menú izquierdo:
   - **Service Workers**
     - Si ves alguno registrado, haz clic en **"Unregister"** en todos
   - **Storage** (al final del menú)
     - Haz clic en **"Clear site data"**

4. **Cierra y vuelve a abrir el navegador**

5. Vuelve a abrir: `http://127.0.0.1:4200`

6. Intenta obtener el token nuevamente

---

## ✅ Solución 3: Usar HTTPS (Para Producción)

Las notificaciones push requieren HTTPS en producción. Para desarrollo local, podemos usar un proxy HTTPS:

### Opción A: Crear certificado local

```bash
# Detén el servidor
# Ejecuta con SSL (Angular genera certificado automático)
ng serve --ssl
```

Luego abre: `https://localhost:4200` (acepta el certificado autofirmado)

### Opción B: Usar ngrok (Recomendado para pruebas)

```bash
# Instala ngrok
npm install -g ngrok

# En una terminal, ejecuta Angular normalmente
ng serve

# En otra terminal, crea túnel HTTPS
ngrok http 4200
```

Ngrok te dará una URL HTTPS pública que puedes usar.

---

## ✅ Solución 4: Verificar Permisos del Navegador

Asegúrate de que las notificaciones no estén bloqueadas a nivel del navegador.

### Chrome:

1. Abre: `chrome://settings/content/notifications`
2. Verifica que `http://127.0.0.1:4200` esté en **"Permitidos"**
3. Si está en **"Bloqueados"**, muévelo a Permitidos

### Firefox:

1. Abre: `about:preferences#privacy`
2. Desplázate a **"Permisos"** → **"Notificaciones"** → **"Configuración"**
3. Busca `127.0.0.1` y asegúrate de que esté en "Permitir"

---

## ✅ Solución 5: Probar en Modo Incógnito

A veces las extensiones del navegador interfieren.

1. Abre una **ventana de incógnito** (Ctrl+Shift+N en Chrome)
2. Ve a: `http://127.0.0.1:4200`
3. Intenta obtener el token

---

## ✅ Solución 6: Verificar Service Worker

Asegúrate de que el service worker se esté cargando correctamente.

### Pasos:

1. Abre **DevTools** (F12)

2. Ve a **Console**

3. Escribe y ejecuta:
   ```javascript
   navigator.serviceWorker.getRegistrations().then(registrations => {
     console.log('Service Workers registrados:', registrations);
   });
   ```

4. Deberías ver al menos un service worker para `firebase-messaging-sw.js`

5. Si no aparece, verifica que el archivo esté disponible en:
   ```
   http://127.0.0.1:4200/firebase-messaging-sw.js
   ```

---

## 🔍 Para Debugging Avanzado

Si ninguna solución anterior funciona, ejecuta esto en la **Console** de DevTools:

```javascript
// Verificar si messaging está soportado
console.log('Messaging soportado:', 'Notification' in window && 'serviceWorker' in navigator);

// Verificar permisos
console.log('Permiso actual:', Notification.permission);

// Intentar registrar manualmente
navigator.serviceWorker.register('/firebase-messaging-sw.js')
  .then(registration => {
    console.log('✅ Service Worker registrado:', registration);
  })
  .catch(error => {
    console.error('❌ Error registrando SW:', error);
  });
```

Copia los resultados y compártelos para más ayuda.

---

## 📋 Checklist de Verificación

- [ ] Estoy usando `http://127.0.0.1:4200` (NO localhost)
- [ ] Limpié service workers y cache
- [ ] Las notificaciones NO están bloqueadas en el navegador
- [ ] El backend está corriendo en puerto 8083
- [ ] Firebase Cloud Messaging API está habilitada
- [ ] Las credenciales en `environment.ts` son correctas
- [ ] La VAPID key es correcta

---

## 🆘 Si Nada Funciona

Prueba esta alternativa más simple:

1. **Prueba en un navegador diferente** (Firefox si usaste Chrome, o viceversa)

2. **Usa la versión de Firebase más reciente:**

   Edita `src/firebase-messaging-sw.js` y cambia las versiones:
   ```javascript
   // De esto:
   importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');

   // A esto (versión más nueva):
   importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
   importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');
   ```

3. **Verifica que tu proyecto de Firebase tenga Cloud Messaging V1 habilitado:**
   - Firebase Console → Proyecto → Configuración → Cloud Messaging
   - Debería decir "Firebase Cloud Messaging API (V1)" habilitado

---

**Empieza con la Solución 1 (usar 127.0.0.1) ya que es la causa más común del error.**
