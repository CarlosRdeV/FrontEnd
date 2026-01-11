# 🔑 Cómo Obtener tu VAPID Key de Firebase

Tu proyecto ya está casi listo. Solo falta configurar la **VAPID Key** (clave para notificaciones web push).

## 📍 Pasos para Obtener la VAPID Key

### Opción 1: Desde Firebase Console (Recomendado)

1. Ve a **Firebase Console**: https://console.firebase.google.com/

2. Selecciona tu proyecto: **notificaciones-practica**

3. Haz clic en el **ícono de engranaje** ⚙️ (arriba a la izquierda) → **Configuración del proyecto**

4. Ve a la pestaña **"Mensajería en la nube"** (Cloud Messaging)

5. Desplázate hacia abajo hasta la sección **"Certificados de notificaciones push web"** o **"Web Push certificates"**

6. Busca donde dice **"Par de claves"** o **"Key pair"**

   - Si NO existe ninguna clave: Haz clic en **"Generar par de claves"** o **"Generate key pair"**
   - Si YA existe una clave: Cópiala directamente

7. Copia la clave que aparece (es una cadena larga que empieza con algo como `BPx7vN...` o `BMtx...`)

### Opción 2: Desde la Terminal (Alternativa)

Si prefieres usar la CLI de Firebase:

```bash
# Instalar Firebase CLI si no la tienes
npm install -g firebase-tools

# Iniciar sesión
firebase login

# Obtener la VAPID key
firebase projects:list
```

---

## 📝 Una vez que tengas tu VAPID Key

### Paso 1: Edita el archivo de environment

Abre el archivo:
```
notificaciones-frontend/src/environments/environment.ts
```

### Paso 2: Reemplaza la línea 21

Cambia esto:
```typescript
vapidKey: "TU_VAPID_KEY_AQUI",
```

Por esto (con tu clave real):
```typescript
vapidKey: "BPx7vN...",  // Pega tu VAPID Key aquí
```

---

## ✅ Después de Configurar

Una vez que pegues tu VAPID Key, estarás listo para ejecutar:

```bash
cd notificaciones-frontend
ng serve
```

Y abrir: **http://localhost:4200**

---

## 🔍 Cómo se ve la VAPID Key

Ejemplo de formato (NO uses esta, es solo un ejemplo):
```
BPx7vNsO4FkJd8VZrRN3TxYhWq9vP2mK5rLnG8cH4dJ6sT3bF9aQ1xZ7vC8mN5kR2pL4wE6yU3iO7hG9tF5sD8aQ==
```

- Empieza con una letra (usualmente B)
- Es muy larga (aprox. 88 caracteres)
- Contiene letras mayúsculas, minúsculas, números y símbolos
- Puede terminar con `==`

---

## ⚠️ Importante

- La VAPID Key es diferente a las demás credenciales de Firebase
- Es específica para notificaciones web push
- NO la compartas públicamente (aunque es menos sensible que apiKey)
- Si no la generas, las notificaciones NO funcionarán

---

## 🆘 ¿Problemas para encontrarla?

Si no encuentras la opción en Firebase Console:

1. Verifica que Cloud Messaging esté habilitado:
   - Firebase Console → Compilación → Cloud Messaging
   - Haz clic en "Comenzar" si no está activo

2. Asegúrate de estar en la sección correcta:
   - Configuración del proyecto (⚙️)
   - Pestaña "Mensajería en la nube"
   - Scroll down hasta "Web Push certificates"

3. Si aún no aparece, intenta:
   - Refrescar la página
   - Cerrar sesión y volver a entrar
   - Usar otro navegador

---

**Una vez que tengas la VAPID Key, avísame y verificamos que todo esté configurado correctamente antes de ejecutar.**
