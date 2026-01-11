# Sistema de Notificaciones Push - Frontend Angular

Sistema web de demostración para implementar notificaciones push usando Angular 21 y Firebase Cloud Messaging (FCM). Este proyecto ilustra cómo integrar notificaciones push en una aplicación web moderna, permitiendo el envío de notificaciones tanto en foreground (app abierta) como en background (app cerrada).

## Tabla de Contenidos

- [Características](#características)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración de Credenciales](#configuración-de-credenciales)
- [Ejecución del Proyecto](#ejecución-del-proyecto)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Arquitectura](#arquitectura)
- [Uso de la Aplicación](#uso-de-la-aplicación)
- [Seguridad](#seguridad)
- [Troubleshooting](#troubleshooting)
- [Documentación Adicional](#documentación-adicional)

## Características

- Solicitud de permisos de notificaciones del navegador
- Obtención de tokens FCM únicos por dispositivo/navegador
- Envío de notificaciones personalizadas (título y mensaje)
- Notificaciones en foreground (aplicación abierta)
- Notificaciones en background (aplicación cerrada) mediante Service Worker
- Respuesta a clics en notificaciones (enfocar/abrir ventana)
- Verificación de estado del backend
- Interfaz moderna y responsive
- Validaciones y mensajes de error informativos

## Tecnologías Utilizadas

### Core
- **Angular 21.0.0** - Framework web moderno con standalone components
- **TypeScript 5.9.2** - Lenguaje tipado para desarrollo robusto
- **Firebase Cloud Messaging 12.7.0** - Sistema de notificaciones push de Google
- **RxJS 7.8.0** - Programación reactiva con observables

### Herramientas de Desarrollo
- **Angular CLI 21.0.5** - Herramienta de línea de comandos
- **Vitest 4.0.8** - Framework de testing moderno
- **jsdom 27.1.0** - Simulador de DOM para pruebas

### Navegadores Soportados
- Chrome/Edge (soporte completo)
- Firefox (soporte completo)
- Safari (soporte limitado para notificaciones push)

## Requisitos Previos

### Software Requerido
- **Node.js** >= 18.19.0 o >= 20.11.0 o >= 22.0.0
- **npm** 10.9.2 (especificado en package.json)
- **Navegador moderno** con soporte para Service Workers y Notifications API
- **Backend Spring Boot** corriendo en puerto 8083 (proyecto complementario)

### Cuenta Firebase
- Proyecto de Firebase creado en [Firebase Console](https://console.firebase.google.com/)
- Aplicación web registrada en el proyecto Firebase
- Firebase Cloud Messaging habilitado
- VAPID Key generada para notificaciones web push

## Instalación

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd FrontEnd/notificaciones-frontend
```

### 2. Instalar dependencias

```bash
npm install
```

Este comando instalará todas las dependencias especificadas en `package.json`, incluyendo Angular 21, Firebase SDK y herramientas de desarrollo.

## Configuración de Credenciales

### IMPORTANTE: Seguridad de Credenciales

Este proyecto requiere credenciales de Firebase que **NO DEBEN** ser versionadas en Git. Sigue estos pasos para configurar tus credenciales de forma segura:

### Paso 1: Configurar Firebase

#### Opción A: Crear archivo environment.ts (Desarrollo Local)

```bash
# Copiar el archivo de ejemplo
cp src/environments/environment.example.ts src/environments/environment.ts
```

Edita `src/environments/environment.ts` y reemplaza los valores con tus credenciales de Firebase:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "TU_API_KEY_AQUI",
    authDomain: "tu-proyecto.firebaseapp.com",
    projectId: "tu-proyecto",
    storageBucket: "tu-proyecto.firebasestorage.app",
    messagingSenderId: "TU_SENDER_ID",
    appId: "TU_APP_ID"
  },
  vapidKey: "TU_VAPID_KEY_AQUI",
  apiUrl: "http://localhost:8083/api/notificaciones"
};
```

#### Opción B: Usar variables de entorno (Recomendado para Producción)

```bash
# Copiar el archivo de ejemplo
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales (este archivo está excluido en .gitignore).

### Paso 2: Configurar Service Worker

```bash
# Copiar el archivo de ejemplo
cp src/firebase-messaging-sw.example.js src/firebase-messaging-sw.js
```

Edita `src/firebase-messaging-sw.js` y reemplaza con las **mismas credenciales** que usaste en `environment.ts`:

```javascript
firebase.initializeApp({
  apiKey: "TU_API_KEY_AQUI",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.firebasestorage.app",
  messagingSenderId: "TU_SENDER_ID",
  appId: "TU_APP_ID"
});
```

### Paso 3: Obtener Credenciales de Firebase

#### Obtener Configuración de Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto (o crea uno nuevo)
3. Ve a **Configuración del proyecto** (ícono de engranaje)
4. En la sección **Tus aplicaciones**, selecciona tu app web
5. En **Configuración del SDK**, copia los valores de `firebaseConfig`

#### Obtener VAPID Key

1. En Firebase Console, ve a **Configuración del proyecto**
2. Selecciona la pestaña **Mensajería en la nube**
3. En **Configuración de la API web**, busca **Certificados de notificaciones push web**
4. Copia la clave VAPID (o genera una nueva si no existe)

Para más detalles, consulta: [OBTENER-VAPID-KEY.md](./OBTENER-VAPID-KEY.md)

## Ejecución del Proyecto

### Servidor de Desarrollo

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200/`. La app se recargará automáticamente cuando modifiques archivos del código fuente.

### Compilación para Producción

```bash
ng build
```

Los archivos compilados se guardarán en el directorio `dist/`. La compilación de producción optimiza la aplicación para mejor rendimiento.

### Ejecutar Tests

```bash
ng test
```

Ejecuta las pruebas unitarias usando Vitest.

## Estructura del Proyecto

```
notificaciones-frontend/
├── .angular/                     # Cache de compilación de Angular
├── .vscode/                      # Configuración de VS Code
├── node_modules/                 # Dependencias (no versionado)
├── public/                       # Archivos estáticos
│   └── favicon.ico
├── src/                          # Código fuente
│   ├── app/                      # Componentes y servicios
│   │   ├── app.ts                # Componente raíz
│   │   ├── app.html              # Template del componente
│   │   ├── app.css               # Estilos del componente
│   │   ├── app.config.ts         # Configuración de Angular
│   │   └── services/
│   │       └── notificacion.service.ts  # Servicio de FCM
│   ├── environments/
│   │   ├── environment.example.ts       # Template de configuración
│   │   └── environment.ts               # Credenciales (NO VERSIONADO)
│   ├── firebase-messaging-sw.js         # Service Worker (NO VERSIONADO)
│   ├── firebase-messaging-sw.example.js # Template de SW
│   ├── index.html                       # HTML principal
│   ├── main.ts                          # Punto de entrada
│   └── styles.css                       # Estilos globales
├── .env.example                  # Template de variables de entorno
├── .gitignore                    # Archivos ignorados por Git
├── angular.json                  # Configuración de Angular CLI
├── package.json                  # Dependencias del proyecto
├── tsconfig.json                 # Configuración de TypeScript
├── CONFIGURACION.md              # Guía de configuración inicial
├── DIAGNOSTICO.md                # Script de diagnóstico de errores
├── OBTENER-VAPID-KEY.md          # Guía para obtener VAPID Key
├── SOLUCIONAR-ERROR-TOKEN.md     # Guía de troubleshooting
└── README.md                     # Este archivo
```

## Arquitectura

### Patrón Arquitectónico

El proyecto utiliza **Angular Standalone Components** (patrón moderno introducido en Angular 14+), eliminando la necesidad de NgModules y simplificando la estructura de la aplicación.

### Capas de la Aplicación

```
┌─────────────────────────────────────────┐
│         Capa de Presentación             │
│    (app.html, app.css, app.ts)          │
│    - Interfaz de usuario                 │
│    - Manejo de eventos                   │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│         Capa de Servicios                │
│    (notificacion.service.ts)            │
│    - Lógica de negocio                   │
│    - Integración con Firebase            │
│    - Gestión de Service Worker           │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│    Capa de Comunicación HTTP             │
│    (HttpClient)                          │
│    - Llamadas al backend                 │
│    - Manejo de respuestas                │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│    Backend Spring Boot (Puerto 8083)     │
│    POST /api/notificaciones/enviar      │
└─────────────────────────────────────────┘
```

### Componentes Principales

#### AppComponent (`src/app/app.ts`)
Componente raíz de la aplicación.

**Responsabilidades:**
- Gestionar el estado de la aplicación
- Coordinar la obtención de tokens FCM
- Enviar notificaciones al backend
- Mostrar mensajes de estado al usuario

**Métodos principales:**
- `obtenerToken()`: Solicita permiso y obtiene token FCM
- `enviarNotificacion()`: Envía notificación personalizada al backend
- `copiarToken()`: Copia token al portapapeles
- `verificarBackend()`: Verifica que el backend esté disponible

#### NotificacionService (`src/app/services/notificacion.service.ts`)
Servicio para gestionar la integración con Firebase Cloud Messaging.

**Responsabilidades:**
- Inicializar Firebase con credenciales
- Registrar Service Worker
- Solicitar permisos de notificaciones
- Obtener tokens FCM
- Escuchar mensajes en foreground
- Mostrar notificaciones del navegador

**Métodos principales:**
- `solicitarPermiso()`: Solicita permiso y registra SW
- `registrarServiceWorker()`: Registra firebase-messaging-sw.js
- `escucharMensajes()`: Escucha mensajes cuando la app está abierta
- `soportaNotificaciones()`: Verifica soporte del navegador

#### Service Worker (`src/firebase-messaging-sw.js`)
Worker en segundo plano para manejar notificaciones en background.

**Responsabilidades:**
- Escuchar mensajes cuando la aplicación está cerrada
- Mostrar notificaciones del navegador
- Responder a clics en notificaciones
- Enfocar o abrir la aplicación

### Flujo de Datos

#### 1. Obtención de Token FCM

```
Usuario → Click "Obtener Token" → AppComponent.obtenerToken()
    ↓
NotificacionService.solicitarPermiso()
    ↓
Notification.requestPermission() → Usuario acepta
    ↓
registrarServiceWorker() → Register firebase-messaging-sw.js
    ↓
getToken(messaging, { vapidKey }) → Firebase
    ↓
Token FCM retornado → Mostrado en interfaz
```

#### 2. Envío de Notificación

```
Usuario → Escribe título y mensaje → Click "Enviar Notificación"
    ↓
AppComponent.enviarNotificacion()
    ↓
Validar token, título, mensaje
    ↓
HttpClient.post('/api/notificaciones/enviar', payload)
    ↓
Backend Spring Boot → Valida y envía a Firebase
    ↓
Firebase → Envía a dispositivo mediante token
```

#### 3. Recepción de Notificación (Foreground)

```
Firebase → Mensaje entrante
    ↓
NotificacionService.escucharMensajes()
    ↓
onMessage listener activado
    ↓
new Notification(title, options)
    ↓
Notificación mostrada en navegador
```

#### 4. Recepción de Notificación (Background)

```
Firebase → Mensaje entrante
    ↓
firebase-messaging-sw.js → onBackgroundMessage
    ↓
self.registration.showNotification()
    ↓
Notificación mostrada en navegador
    ↓
Usuario hace clic → notificationclick event
    ↓
Enfocar ventana existente o abrir nueva
```

## Uso de la Aplicación

### Paso 1: Iniciar el Backend

Asegúrate de que el backend Spring Boot esté corriendo en el puerto 8083:

```bash
# En el directorio del backend
./mvnw spring-boot:run
```

El backend debe estar disponible en `http://localhost:8083`.

### Paso 2: Iniciar el Frontend

```bash
ng serve
```

Abre `http://localhost:4200` en tu navegador.

### Paso 3: Obtener Token FCM

1. Haz clic en el botón **"Obtener Token FCM"**
2. Acepta los permisos de notificaciones cuando el navegador lo solicite
3. El token se mostrará en el cuadro de texto
4. Opcionalmente, usa el botón **"Copiar"** para copiar el token al portapapeles

### Paso 4: Enviar Notificación

1. Asegúrate de tener un token FCM (Paso 3)
2. Escribe un título para la notificación (ej: "¡Hola!")
3. Escribe un mensaje (ej: "Esta es una notificación de prueba")
4. Haz clic en **"Enviar Notificación"**
5. La notificación aparecerá en tu navegador

### Probar Notificaciones en Background

1. Envía una notificación (Paso 4)
2. **Minimiza o cambia de pestaña** del navegador
3. Envía otra notificación
4. Verás la notificación del sistema operativo
5. Haz clic en la notificación para volver a la aplicación

## Seguridad

### Credenciales de Firebase

**CRÍTICO:** Este proyecto maneja credenciales sensibles de Firebase que **NO DEBEN** ser expuestas en repositorios públicos.

#### Archivos Sensibles (NO versionados)

Los siguientes archivos contienen credenciales y están excluidos en `.gitignore`:

```
src/environments/environment.ts
src/environments/environment.local.ts
src/environments/environment.prod.ts
src/firebase-messaging-sw.js
.env
.env.local
.env.*.local
secrets/
*.key
*.pem
```

#### Archivos de Ejemplo (SÍ versionados)

Los siguientes archivos son templates sin credenciales reales:

```
src/environments/environment.example.ts
src/firebase-messaging-sw.example.js
.env.example
```

### Antes de Subir a GitHub

**IMPORTANTE:** Antes de hacer push a un repositorio público:

1. **Verifica que .gitignore esté actualizado**
   ```bash
   cat .gitignore | grep environment
   ```

2. **Revisa archivos en staging**
   ```bash
   git status
   ```

   NO debe aparecer:
   - `environment.ts`
   - `firebase-messaging-sw.js`
   - `.env` o `.env.local`

3. **Si ya versionaste credenciales por error**
   ```bash
   # Remover del historial (PELIGROSO - solo si no has hecho push)
   git rm --cached src/environments/environment.ts
   git rm --cached src/firebase-messaging-sw.js

   # Hacer commit
   git commit -m "Remove sensitive credentials from repository"

   # IMPORTANTE: Rotar credenciales en Firebase Console
   # Las credenciales expuestas deben ser regeneradas
   ```

4. **Rotar credenciales comprometidas**
   - Ve a Firebase Console
   - Genera una nueva VAPID Key
   - Considera crear un nuevo proyecto Firebase si las credenciales fueron expuestas públicamente

### Buenas Prácticas de Seguridad

- **Nunca** commits archivos con credenciales reales
- **Siempre** usa archivos `.example` para documentar la estructura
- **Usa** variables de entorno en producción
- **Rota** credenciales periódicamente
- **Limita** el acceso a Firebase usando reglas de seguridad
- **Configura** dominios autorizados en Firebase Console
- **Revisa** logs de Firebase para detectar uso no autorizado

### Configuración de Firebase Console

Para limitar el uso de tus credenciales:

1. **Restricciones de API Key:**
   - Firebase Console → Proyecto → Configuración
   - APIs y servicios → Credenciales
   - Edita la API Key y agrega restricciones de dominio

2. **Dominios Autorizados:**
   - Firebase Console → Authentication → Settings
   - Authorized domains → Agrega solo tus dominios (localhost, tu-dominio.com)

3. **Reglas de Seguridad:**
   - Configura reglas de Firestore/Storage si las usas
   - Por defecto, FCM requiere un backend para enviar mensajes (ya implementado)

## Troubleshooting

### Error: "No se pudo obtener el token"

**Causas comunes:**
- Permisos de notificaciones bloqueados
- Service Worker no registrado correctamente
- Credenciales de Firebase incorrectas
- VAPID Key inválida

**Soluciones:**
1. Verifica permisos en la configuración del navegador
2. Abre DevTools → Application → Service Workers y verifica registro
3. Revisa que `environment.ts` tenga las credenciales correctas
4. Compara VAPID Key con la de Firebase Console

Ver: [SOLUCIONAR-ERROR-TOKEN.md](./SOLUCIONAR-ERROR-TOKEN.md)

### Error: "Backend no disponible"

**Causas:**
- Backend no está corriendo
- Puerto incorrecto (debe ser 8083)
- CORS bloqueado

**Soluciones:**
```bash
# Verificar si el backend está corriendo
curl http://localhost:8083/api/notificaciones/health

# Iniciar el backend si no está corriendo
cd <directorio-backend>
./mvnw spring-boot:run
```

### Error: "Service Worker registration failed"

**Causas:**
- Archivo `firebase-messaging-sw.js` no existe en `src/`
- Credenciales incorrectas en el Service Worker
- HTTPS requerido en producción

**Soluciones:**
1. Verifica que existe `src/firebase-messaging-sw.js`
2. Compara credenciales con `environment.ts` (deben ser idénticas)
3. En producción, usa HTTPS

### Las notificaciones no aparecen

**Diagnóstico:**
1. Abre DevTools → Console y busca errores
2. Verifica que el token se obtuvo correctamente
3. Revisa logs del backend
4. Comprueba que Firebase Cloud Messaging está habilitado

**Soluciones:**
- Ejecuta el script de diagnóstico: [DIAGNOSTICO.md](./DIAGNOSTICO.md)
- Verifica que el navegador soporta notificaciones
- En Safari, el soporte es limitado (usa Chrome/Firefox para testing)

### Error: "Notification permission denied"

**Solución:**
1. Ve a la configuración del navegador
2. Busca permisos del sitio `localhost:4200`
3. Cambia permisos de notificaciones a "Permitir"
4. Recarga la página y vuelve a solicitar el token

## Documentación Adicional

Este proyecto incluye documentación detallada en archivos separados:

- **[CONFIGURACION.md](./CONFIGURACION.md)** - Guía completa de configuración inicial, incluyendo:
  - Creación de proyecto Firebase
  - Configuración de FCM
  - Registro de aplicación web
  - Obtención de credenciales

- **[OBTENER-VAPID-KEY.md](./OBTENER-VAPID-KEY.md)** - Guía paso a paso para:
  - Acceder a Firebase Console
  - Generar VAPID Key
  - Copiar la clave correctamente
  - Screenshots ilustrativos

- **[SOLUCIONAR-ERROR-TOKEN.md](./SOLUCIONAR-ERROR-TOKEN.md)** - Troubleshooting detallado:
  - Errores comunes y soluciones
  - Verificación de Service Worker
  - Depuración de permisos
  - Validación de credenciales

- **[DIAGNOSTICO.md](./DIAGNOSTICO.md)** - Script de diagnóstico automatizado:
  - Verificación de soporte del navegador
  - Estado de Service Workers
  - Validación de credenciales
  - Prueba de conexión con Firebase

- **[18-PROYECTO-PRACTICA-NOTIFICACIONES.md](../18-PROYECTO-PRACTICA-NOTIFICACIONES.md)** - Documentación completa del proyecto:
  - Arquitectura del sistema completo (Frontend + Backend)
  - Diagramas de flujo
  - Explicación técnica detallada
  - Casos de uso

## Scripts Disponibles

### Desarrollo
```bash
# Servidor de desarrollo
npm start
# o
ng serve

# Servidor con host específico
ng serve --host 0.0.0.0

# Servidor con SSL (para testing en HTTPS)
ng serve --ssl
```

### Build
```bash
# Build de desarrollo
npm run build
# o
ng build

# Build de producción
ng build --configuration production

# Build con watch (reconstruye automáticamente)
npm run watch
```

### Testing
```bash
# Tests unitarios
npm test
# o
ng test

# Tests con coverage
ng test --coverage
```

### Otros
```bash
# Ver versión de Angular CLI
ng version

# Generar nuevo componente
ng generate component nombre-componente

# Generar nuevo servicio
ng generate service nombre-servicio

# Ayuda de Angular CLI
ng help
```

## Consideraciones de Producción

### Variables de Entorno

Para producción, considera usar un sistema de configuración basado en variables de entorno:

1. **Usar archivos de environment por ambiente:**
   ```
   environment.ts           → Desarrollo
   environment.staging.ts   → Staging
   environment.prod.ts      → Producción
   ```

2. **Integrar con CI/CD:**
   - Usa secretos de GitHub Actions / GitLab CI
   - Inyecta variables de entorno durante el build
   - Nunca versiones archivos de producción

3. **Backend URL:**
   - En desarrollo: `http://localhost:8083`
   - En producción: `https://api.tu-dominio.com`

### HTTPS

Las notificaciones push **requieren HTTPS** en producción:

- Navegadores bloquean notificaciones en HTTP (excepto localhost)
- Service Workers solo funcionan con HTTPS
- Usa certificados SSL válidos (Let's Encrypt, etc.)

### Optimizaciones

```bash
# Build optimizado para producción
ng build --configuration production

# Análisis del tamaño del bundle
ng build --stats-json
npx webpack-bundle-analyzer dist/notificaciones-frontend/stats.json
```

## Licencia

Este proyecto es de práctica educativa. Puedes usarlo y modificarlo libremente para aprendizaje.

## Autor

Carlos Rivera - Proyecto de Práctica de Notificaciones Push

---

**Última actualización:** 2026-01-11

Para reportar problemas o sugerencias, crea un issue en el repositorio del proyecto.
