# Proyecto de Práctica: Sistema de Notificaciones Push

## Introducción

Este documento te guía paso a paso para crear un **proyecto de prueba personal** donde aprenderás a enviar notificaciones push desde Spring Boot hacia una aplicación web Angular.

**Objetivo**: Dominar Firebase Cloud Messaging (FCM) antes de implementarlo en el proyecto real.

**¿Por qué Angular y no app móvil?**
- ✅ Firebase FCM funciona perfectamente en web
- ✅ Ya conoces Angular (más rápido de implementar)
- ✅ Puedes probarlo inmediatamente en tu navegador
- ✅ No necesitas emulador ni dispositivo físico
- ✅ El concepto es el mismo que en móvil

**Lo que vamos a construir**:
- Backend Spring Boot con endpoint para enviar notificaciones
- Frontend Angular que recibe notificaciones push
- Sistema de registro de tokens (como usuarios reales)
- Jobs programados para envío automático

---

## Roadmap: 3 Fases Progresivas

### Fase 1: "Hola Mundo" de Notificaciones (30 min)
- Enviar UNA notificación hardcodeada desde Spring Boot
- Recibirla en Angular
- **Resultado**: Entender el flujo básico

### Fase 2: Sistema con Registro de Tokens (1-2 horas)
- Angular se registra y envía su token al backend
- Backend guarda tokens en base de datos
- Endpoint para enviar notificación a un token específico
- **Resultado**: Simular múltiples "usuarios"

### Fase 3: Sistema Completo con Jobs (2-3 horas)
- Job programado que envía notificaciones cada X minutos
- Notificaciones con contenido dinámico
- Dashboard Angular para ver historial
- **Resultado**: Sistema completo similar al proyecto real

---

## Requisitos Previos

### Software Necesario
- ✅ Java 17+ instalado
- ✅ Node.js + npm instalado
- ✅ IDE para Java (IntelliJ IDEA recomendado)
- ✅ VS Code o IDE para Angular
- ✅ Angular CLI instalado: `npm install -g @angular/cli`
- ✅ Cuenta de Google (para Firebase)
- ✅ PostgreSQL (opcional para Fase 2, puede usar H2 en memoria)

### Conocimientos
- ✅ Spring Boot básico
- ✅ Angular básico
- ✅ REST APIs
- ❌ No necesitas saber de notificaciones (lo vas a aprender aquí)

---

## FASE 1: "Hola Mundo" de Notificaciones

### Objetivo
Enviar una notificación desde Spring Boot a tu navegador Angular en **menos de 30 minutos**.

---

## 1.1 Configurar Firebase (10 min)

### Paso 1: Crear Proyecto en Firebase

1. Ve a https://console.firebase.google.com/
2. Clic en "Agregar proyecto"
3. Nombre: `notificaciones-practica`
4. Deshabilitar Google Analytics (no lo necesitamos)
5. Clic en "Crear proyecto"

### Paso 2: Registrar App Web

1. En la página del proyecto, clic en **icono Web** (</>)
2. Apodo de la app: `practica-angular`
3. ✅ Marcar "También configurar Firebase Hosting" (opcional)
4. Clic en "Registrar app"
5. **IMPORTANTE**: Copia el `firebaseConfig` que aparece (lo necesitarás)

Ejemplo de lo que verás:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyA...",
  authDomain: "notificaciones-practica.firebaseapp.com",
  projectId: "notificaciones-practica",
  storageBucket: "notificaciones-practica.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### Paso 3: Habilitar Cloud Messaging

1. En el menú lateral, ve a **Compilación → Cloud Messaging**
2. Clic en "Comenzar"
3. Ya está habilitado ✅

### Paso 4: Generar Clave de Servidor (para Spring Boot)

1. Ve a **Configuración del proyecto** (ícono de engranaje arriba)
2. Pestaña **"Mensajería en la nube"**
3. En "API de Cloud Messaging (heredada)", clic en **menú de 3 puntos → Administrar API en Google Cloud Console**
4. Habilitar la API si no está habilitada
5. Vuelve a Firebase Console
6. En **Cuentas de servicio**, clic en **"Generar nueva clave privada"**
7. Clic en **"Generar clave"**
8. Se descarga un archivo JSON (ej: `notificaciones-practica-firebase-adminsdk.json`)
9. **GUARDA ESTE ARCHIVO** - lo necesitarás en Spring Boot

### Paso 5: Obtener Clave Web Push (Vapid Key)

1. En **Configuración del proyecto → Mensajería en la nube**
2. Desplázate a **"Certificados de notificaciones push web"**
3. Clic en **"Generar par de claves"**
4. **Copia la clave** que aparece (ejemplo: `BPx7vN...`)
5. Esta es tu **VAPID Key** para Angular

**Resumen de lo que tienes ahora**:
- ✅ Proyecto Firebase creado
- ✅ App web registrada
- ✅ `firebaseConfig` copiado
- ✅ Archivo JSON de cuenta de servicio descargado
- ✅ VAPID Key copiada

---

## 1.2 Backend Spring Boot - Versión Mínima (10 min)

### Paso 1: Crear Proyecto Spring Boot

Opción A - Spring Initializr Web (https://start.spring.io/):
- Project: Maven
- Language: Java
- Spring Boot: 3.2.x (última estable)
- Group: `com.practica`
- Artifact: `notificaciones-backend`
- Java: 17
- Dependencies: **Spring Web**

Opción B - Línea de comandos:
```bash
curl https://start.spring.io/starter.zip \
  -d dependencies=web \
  -d type=maven-project \
  -d language=java \
  -d bootVersion=3.2.1 \
  -d baseDir=notificaciones-backend \
  -d groupId=com.practica \
  -d artifactId=notificaciones-backend \
  -o notificaciones-backend.zip

unzip notificaciones-backend.zip
cd notificaciones-backend
```

### Paso 2: Agregar Dependencia de Firebase

Edita `pom.xml` y agrega dentro de `<dependencies>`:

```xml
<!-- Firebase Admin SDK -->
<dependency>
    <groupId>com.google.firebase</groupId>
    <artifactId>firebase-admin</artifactId>
    <version>9.2.0</version>
</dependency>
```

### Paso 3: Agregar el Archivo de Credenciales

1. Copia el archivo JSON descargado de Firebase
2. Pégalo en `src/main/resources/`
3. Renómbralo a `firebase-service-account.json`

Tu estructura debe verse así:
```
src/
└── main/
    └── resources/
        ├── application.properties
        └── firebase-service-account.json  ← Aquí
```

### Paso 4: Configurar Firebase en Spring Boot

Crea `src/main/java/com/practica/notificaciones/config/FirebaseConfig.java`:

```java
package com.practica.notificaciones.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import javax.annotation.PostConstruct;
import java.io.IOException;

@Configuration
public class FirebaseConfig {

    @PostConstruct
    public void initialize() throws IOException {
        ClassPathResource serviceAccount = new ClassPathResource("firebase-service-account.json");

        FirebaseOptions options = FirebaseOptions.builder()
                .setCredentials(GoogleCredentials.fromStream(serviceAccount.getInputStream()))
                .build();

        if (FirebaseApp.getApps().isEmpty()) {
            FirebaseApp.initializeApp(options);
            System.out.println("✅ Firebase inicializado correctamente");
        }
    }
}
```

### Paso 5: Crear Servicio de Notificaciones

Crea `src/main/java/com/practica/notificaciones/service/NotificacionService.java`:

```java
package com.practica.notificaciones.service;

import com.google.firebase.messaging.*;
import org.springframework.stereotype.Service;

@Service
public class NotificacionService {

    /**
     * Enviar notificación a un token específico
     */
    public String enviarNotificacion(String token, String titulo, String mensaje) throws FirebaseMessagingException {

        // Construir la notificación
        Notification notification = Notification.builder()
                .setTitle(titulo)
                .setBody(mensaje)
                .build();

        // Construir el mensaje
        Message message = Message.builder()
                .setToken(token)
                .setNotification(notification)
                .setWebpushConfig(WebpushConfig.builder()
                        .setNotification(WebpushNotification.builder()
                                .setIcon("https://angular.io/assets/images/logos/angular/angular.png")
                                .build())
                        .build())
                .build();

        // Enviar
        String response = FirebaseMessaging.getInstance().send(message);

        System.out.println("✅ Notificación enviada: " + response);
        return response;
    }
}
```

### Paso 6: Crear Controller REST

Crea `src/main/java/com/practica/notificaciones/controller/NotificacionController.java`:

```java
package com.practica.notificaciones.controller;

import com.google.firebase.messaging.FirebaseMessagingException;
import com.practica.notificaciones.service.NotificacionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notificaciones")
@CrossOrigin(origins = "*") // Permitir llamadas desde Angular
public class NotificacionController {

    @Autowired
    private NotificacionService notificacionService;

    @PostMapping("/enviar")
    public ResponseEntity<?> enviarNotificacion(@RequestBody Map<String, String> request) {
        try {
            String token = request.get("token");
            String titulo = request.get("titulo");
            String mensaje = request.get("mensaje");

            String resultado = notificacionService.enviarNotificacion(token, titulo, mensaje);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Notificación enviada",
                    "firebaseResponse", resultado
            ));
        } catch (FirebaseMessagingException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }
}
```

### Paso 7: Configurar CORS (para que Angular pueda llamar)

Edita `src/main/resources/application.properties`:

```properties
server.port=8080
spring.application.name=notificaciones-backend
```

### Paso 8: Ejecutar el Backend

```bash
./mvnw spring-boot:run
```

O desde IntelliJ: Clic derecho en `NotificacionesBackendApplication.java` → Run

Deberías ver en la consola:
```
✅ Firebase inicializado correctamente
Started NotificacionesBackendApplication in 3.5 seconds
```

**Backend listo** ✅

---

## 1.3 Frontend Angular - Versión Mínima (10 min)

### Paso 1: Crear Proyecto Angular

```bash
ng new notificaciones-frontend
# ¿Quieres routing? → No (por ahora)
# ¿Qué stylesheet? → CSS
cd notificaciones-frontend
```

### Paso 2: Instalar Firebase

```bash
npm install firebase
```

### Paso 3: Configurar Firebase

Crea `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "AIzaSyA...",  // ← Pega tu firebaseConfig aquí
    authDomain: "notificaciones-practica.firebaseapp.com",
    projectId: "notificaciones-practica",
    storageBucket: "notificaciones-practica.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
  },
  vapidKey: "BPx7vN..."  // ← Pega tu VAPID key aquí
};
```

### Paso 4: Crear Service Worker para Notificaciones

Crea `src/firebase-messaging-sw.js` en la carpeta `src`:

```javascript
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyA...",  // ← Mismo firebaseConfig
  authDomain: "notificaciones-practica.firebaseapp.com",
  projectId: "notificaciones-practica",
  storageBucket: "notificaciones-practica.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
});

const messaging = firebase.messaging();

// Manejar notificaciones en background
messaging.onBackgroundMessage((payload) => {
  console.log('Notificación en background:', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/assets/angular-icon.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
```

### Paso 5: Registrar Service Worker en Angular

Edita `angular.json` y agrega el service worker en `assets`:

```json
"assets": [
  "src/favicon.ico",
  "src/assets",
  "src/firebase-messaging-sw.js"  // ← Agregar esta línea
],
```

### Paso 6: Crear Servicio de Notificaciones

Crea `src/app/services/notificacion.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {
  private messaging: any;

  constructor() {
    const app = initializeApp(environment.firebase);
    this.messaging = getMessaging(app);
  }

  /**
   * Solicitar permiso y obtener token
   */
  async solicitarPermiso(): Promise<string | null> {
    try {
      // Solicitar permiso al usuario
      const permission = await Notification.requestPermission();

      if (permission === 'granted') {
        console.log('✅ Permiso concedido');

        // Obtener token
        const token = await getToken(this.messaging, {
          vapidKey: environment.vapidKey
        });

        console.log('✅ Token obtenido:', token);
        return token;
      } else {
        console.log('❌ Permiso denegado');
        return null;
      }
    } catch (error) {
      console.error('Error obteniendo token:', error);
      return null;
    }
  }

  /**
   * Escuchar mensajes cuando la app está en foreground
   */
  escucharMensajes() {
    onMessage(this.messaging, (payload) => {
      console.log('📬 Mensaje recibido:', payload);

      // Mostrar notificación
      new Notification(payload.notification?.title || 'Notificación', {
        body: payload.notification?.body,
        icon: '/assets/angular-icon.png'
      });
    });
  }
}
```

### Paso 7: Crear Componente Principal

Edita `src/app/app.component.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { NotificacionService } from './services/notificacion.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  token: string | null = null;
  mensaje = '';

  constructor(
    private notificacionService: NotificacionService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.notificacionService.escucharMensajes();
  }

  async obtenerToken() {
    this.token = await this.notificacionService.solicitarPermiso();
    if (this.token) {
      this.mensaje = 'Token obtenido correctamente';
    } else {
      this.mensaje = 'No se pudo obtener el token';
    }
  }

  enviarNotificacion() {
    if (!this.token) {
      alert('Primero debes obtener el token');
      return;
    }

    const body = {
      token: this.token,
      titulo: 'Prueba de Notificación',
      mensaje: 'Este es un mensaje de prueba desde Angular'
    };

    this.http.post('http://localhost:8080/api/notificaciones/enviar', body)
      .subscribe({
        next: (response) => {
          console.log('✅ Respuesta:', response);
          this.mensaje = 'Notificación enviada correctamente';
        },
        error: (error) => {
          console.error('❌ Error:', error);
          this.mensaje = 'Error al enviar notificación';
        }
      });
  }
}
```

### Paso 8: Crear HTML

Edita `src/app/app.component.html`:

```html
<div style="text-align: center; padding: 50px;">
  <h1>🔔 Prueba de Notificaciones Push</h1>

  <div style="margin: 30px;">
    <button (click)="obtenerToken()" style="padding: 15px 30px; font-size: 16px; cursor: pointer;">
      1️⃣ Solicitar Permiso y Obtener Token
    </button>
  </div>

  <div *ngIf="token" style="margin: 20px; padding: 15px; background-color: #f0f0f0; border-radius: 5px;">
    <strong>Token:</strong>
    <p style="word-break: break-all; font-size: 12px;">{{ token }}</p>
  </div>

  <div style="margin: 30px;">
    <button
      (click)="enviarNotificacion()"
      [disabled]="!token"
      style="padding: 15px 30px; font-size: 16px; cursor: pointer;"
      [style.opacity]="token ? '1' : '0.5'">
      2️⃣ Enviar Notificación de Prueba
    </button>
  </div>

  <div *ngIf="mensaje" style="margin: 20px; padding: 15px; background-color: #e8f5e9; border-radius: 5px;">
    {{ mensaje }}
  </div>

  <div style="margin-top: 50px; font-size: 14px; color: #666;">
    <p><strong>Instrucciones:</strong></p>
    <ol style="text-align: left; max-width: 500px; margin: 0 auto;">
      <li>Clic en "Solicitar Permiso" y acepta las notificaciones en el navegador</li>
      <li>Se mostrará tu token único</li>
      <li>Clic en "Enviar Notificación" para probarlo</li>
      <li>Deberías ver una notificación en tu navegador 🎉</li>
    </ol>
  </div>
</div>
```

### Paso 9: Configurar HttpClient

Edita `src/app/app.module.ts`:

```typescript
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';  // ← Importar

import { AppComponent } from './app.component';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule  // ← Agregar
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

### Paso 10: Ejecutar Angular

```bash
ng serve
```

Abre http://localhost:4200

---

## 1.4 Probar Fase 1 - "Hola Mundo"

### Pasos para Probar:

1. **Backend corriendo** en http://localhost:8080
2. **Angular corriendo** en http://localhost:4200
3. En el navegador (Chrome recomendado):
   - Clic en **"1️⃣ Solicitar Permiso"**
   - El navegador pregunta: "¿Permitir notificaciones?" → **Permitir**
   - Se muestra tu token único
   - Clic en **"2️⃣ Enviar Notificación"**
   - **¡Deberías ver una notificación en tu navegador!** 🎉

### Troubleshooting Fase 1:

**Problema**: No aparece el permiso de notificaciones
- **Solución**: Chrome no permite notificaciones en localhost sin HTTPS
- **Fix temporal**: Usa `http://127.0.0.1:4200` en lugar de `localhost`
- **O** permite manualmente: Chrome → Settings → Privacy → Site Settings → Notifications → Allow

**Problema**: Error "messaging/registration-token-not-registered"
- **Solución**: El token expiró o es inválido
- **Fix**: Refresca la página y vuelve a obtener el token

**Problema**: Error de CORS
- **Solución**: Verifica que tengas `@CrossOrigin(origins = "*")` en el controller

**Problema**: No aparece la notificación
- **Solución**: Verifica que el service worker se registró correctamente
- **Fix**: Abre DevTools → Application → Service Workers

---

## FASE 2: Sistema con Registro de Tokens

### Objetivo
Simular múltiples usuarios registrando sus tokens y enviando notificaciones a cada uno.

### Diferencias con Fase 1:
- ✅ Base de datos para guardar tokens
- ✅ Endpoint para registrar tokens
- ✅ Endpoint para listar tokens registrados
- ✅ Enviar notificación a un token específico de la lista

---

## 2.1 Backend - Agregar Base de Datos

### Paso 1: Agregar Dependencias

Edita `pom.xml` y agrega:

```xml
<!-- JPA -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<!-- H2 Database (en memoria, fácil para pruebas) -->
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

### Paso 2: Configurar H2

Edita `src/main/resources/application.properties`:

```properties
server.port=8080
spring.application.name=notificaciones-backend

# H2 Database
spring.datasource.url=jdbc:h2:mem:testdb
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=

# JPA
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# H2 Console (para ver la BD en el navegador)
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console
```

Puedes acceder a la BD en: http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:testdb`
- User: `sa`
- Password: (dejar vacío)

### Paso 3: Crear Entidad

Crea `src/main/java/com/practica/notificaciones/entity/Dispositivo.java`:

```java
package com.practica.notificaciones.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "dispositivos")
public class Dispositivo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 500)
    private String token;

    @Column(length = 100)
    private String nombre; // Opcional: nombre descriptivo

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "activo")
    private Boolean activo = true;

    // Constructores
    public Dispositivo() {}

    public Dispositivo(String token, String nombre) {
        this.token = token;
        this.nombre = nombre;
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
}
```

### Paso 4: Crear Repository

Crea `src/main/java/com/practica/notificaciones/repository/DispositivoRepository.java`:

```java
package com.practica.notificaciones.repository;

import com.practica.notificaciones.entity.Dispositivo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface DispositivoRepository extends JpaRepository<Dispositivo, Long> {
    Optional<Dispositivo> findByToken(String token);
    List<Dispositivo> findByActivoTrue();
}
```

### Paso 5: Actualizar Servicio

Edita `src/main/java/com/practica/notificaciones/service/NotificacionService.java`:

```java
package com.practica.notificaciones.service;

import com.google.firebase.messaging.*;
import com.practica.notificaciones.entity.Dispositivo;
import com.practica.notificaciones.repository.DispositivoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificacionService {

    @Autowired
    private DispositivoRepository dispositivoRepository;

    /**
     * Registrar un nuevo dispositivo
     */
    public Dispositivo registrarDispositivo(String token, String nombre) {
        // Verificar si ya existe
        return dispositivoRepository.findByToken(token)
                .orElseGet(() -> {
                    Dispositivo dispositivo = new Dispositivo(token, nombre);
                    return dispositivoRepository.save(dispositivo);
                });
    }

    /**
     * Obtener todos los dispositivos activos
     */
    public List<Dispositivo> obtenerDispositivos() {
        return dispositivoRepository.findByActivoTrue();
    }

    /**
     * Enviar notificación a un token específico
     */
    public String enviarNotificacion(String token, String titulo, String mensaje) throws FirebaseMessagingException {
        Notification notification = Notification.builder()
                .setTitle(titulo)
                .setBody(mensaje)
                .build();

        Message message = Message.builder()
                .setToken(token)
                .setNotification(notification)
                .setWebpushConfig(WebpushConfig.builder()
                        .setNotification(WebpushNotification.builder()
                                .setIcon("https://angular.io/assets/images/logos/angular/angular.png")
                                .build())
                        .build())
                .build();

        String response = FirebaseMessaging.getInstance().send(message);
        System.out.println("✅ Notificación enviada: " + response);
        return response;
    }

    /**
     * Enviar notificación a todos los dispositivos activos
     */
    public int enviarNotificacionATodos(String titulo, String mensaje) {
        List<Dispositivo> dispositivos = obtenerDispositivos();
        int enviadas = 0;

        for (Dispositivo dispositivo : dispositivos) {
            try {
                enviarNotificacion(dispositivo.getToken(), titulo, mensaje);
                enviadas++;
            } catch (FirebaseMessagingException e) {
                System.err.println("❌ Error enviando a " + dispositivo.getNombre() + ": " + e.getMessage());
            }
        }

        return enviadas;
    }
}
```

### Paso 6: Actualizar Controller

Edita `src/main/java/com/practica/notificaciones/controller/NotificacionController.java`:

```java
package com.practica.notificaciones.controller;

import com.google.firebase.messaging.FirebaseMessagingException;
import com.practica.notificaciones.entity.Dispositivo;
import com.practica.notificaciones.service.NotificacionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notificaciones")
@CrossOrigin(origins = "*")
public class NotificacionController {

    @Autowired
    private NotificacionService notificacionService;

    /**
     * Registrar dispositivo
     */
    @PostMapping("/registrar")
    public ResponseEntity<?> registrarDispositivo(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String nombre = request.getOrDefault("nombre", "Dispositivo sin nombre");

        Dispositivo dispositivo = notificacionService.registrarDispositivo(token, nombre);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Dispositivo registrado",
                "dispositivo", dispositivo
        ));
    }

    /**
     * Listar dispositivos registrados
     */
    @GetMapping("/dispositivos")
    public ResponseEntity<List<Dispositivo>> listarDispositivos() {
        List<Dispositivo> dispositivos = notificacionService.obtenerDispositivos();
        return ResponseEntity.ok(dispositivos);
    }

    /**
     * Enviar notificación a un token específico
     */
    @PostMapping("/enviar")
    public ResponseEntity<?> enviarNotificacion(@RequestBody Map<String, String> request) {
        try {
            String token = request.get("token");
            String titulo = request.get("titulo");
            String mensaje = request.get("mensaje");

            String resultado = notificacionService.enviarNotificacion(token, titulo, mensaje);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Notificación enviada",
                    "firebaseResponse", resultado
            ));
        } catch (FirebaseMessagingException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }

    /**
     * Enviar notificación a todos
     */
    @PostMapping("/enviar-todos")
    public ResponseEntity<?> enviarNotificacionATodos(@RequestBody Map<String, String> request) {
        String titulo = request.get("titulo");
        String mensaje = request.get("mensaje");

        int enviadas = notificacionService.enviarNotificacionATodos(titulo, mensaje);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Notificaciones enviadas",
                "total", enviadas
        ));
    }
}
```

---

## 2.2 Frontend Angular - Actualizar para Fase 2

### Paso 1: Actualizar Componente

Edita `src/app/app.component.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { NotificacionService } from './services/notificacion.service';
import { HttpClient } from '@angular/common/http';

interface Dispositivo {
  id: number;
  token: string;
  nombre: string;
  createdAt: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  token: string | null = null;
  nombreDispositivo = 'Mi Navegador';
  mensaje = '';
  dispositivos: Dispositivo[] = [];
  dispositivoSeleccionado: string | null = null;

  private readonly API_URL = 'http://localhost:8080/api/notificaciones';

  constructor(
    private notificacionService: NotificacionService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.notificacionService.escucharMensajes();
    this.cargarDispositivos();
  }

  async obtenerToken() {
    this.token = await this.notificacionService.solicitarPermiso();
    if (this.token) {
      this.mensaje = 'Token obtenido correctamente';
    } else {
      this.mensaje = 'No se pudo obtener el token';
    }
  }

  registrarDispositivo() {
    if (!this.token) {
      alert('Primero debes obtener el token');
      return;
    }

    const body = {
      token: this.token,
      nombre: this.nombreDispositivo
    };

    this.http.post(`${this.API_URL}/registrar`, body).subscribe({
      next: (response: any) => {
        console.log('✅ Dispositivo registrado:', response);
        this.mensaje = 'Dispositivo registrado correctamente';
        this.cargarDispositivos();
      },
      error: (error) => {
        console.error('❌ Error:', error);
        this.mensaje = 'Error al registrar dispositivo';
      }
    });
  }

  cargarDispositivos() {
    this.http.get<Dispositivo[]>(`${this.API_URL}/dispositivos`).subscribe({
      next: (dispositivos) => {
        this.dispositivos = dispositivos;
      },
      error: (error) => {
        console.error('❌ Error cargando dispositivos:', error);
      }
    });
  }

  enviarNotificacion() {
    if (!this.dispositivoSeleccionado) {
      alert('Selecciona un dispositivo');
      return;
    }

    const body = {
      token: this.dispositivoSeleccionado,
      titulo: 'Prueba de Notificación',
      mensaje: 'Este es un mensaje de prueba a dispositivo seleccionado'
    };

    this.http.post(`${this.API_URL}/enviar`, body).subscribe({
      next: (response) => {
        console.log('✅ Respuesta:', response);
        this.mensaje = 'Notificación enviada correctamente';
      },
      error: (error) => {
        console.error('❌ Error:', error);
        this.mensaje = 'Error al enviar notificación';
      }
    });
  }

  enviarATodos() {
    const body = {
      titulo: 'Notificación Masiva',
      mensaje: 'Este mensaje se envía a TODOS los dispositivos registrados'
    };

    this.http.post(`${this.API_URL}/enviar-todos`, body).subscribe({
      next: (response: any) => {
        console.log('✅ Respuesta:', response);
        this.mensaje = `${response.total} notificaciones enviadas`;
      },
      error: (error) => {
        console.error('❌ Error:', error);
        this.mensaje = 'Error al enviar notificaciones';
      }
    });
  }
}
```

### Paso 2: Actualizar HTML

Edita `src/app/app.component.html`:

```html
<div style="text-align: center; padding: 50px; max-width: 900px; margin: 0 auto;">
  <h1>🔔 Sistema de Notificaciones Push - Fase 2</h1>

  <!-- Paso 1: Obtener Token -->
  <div style="margin: 30px; padding: 20px; border: 2px solid #4CAF50; border-radius: 10px;">
    <h3>Paso 1: Obtener Token</h3>
    <button (click)="obtenerToken()" style="padding: 15px 30px; font-size: 16px; cursor: pointer;">
      Solicitar Permiso
    </button>

    <div *ngIf="token" style="margin-top: 15px; padding: 15px; background-color: #f0f0f0; border-radius: 5px;">
      <strong>Token obtenido:</strong>
      <p style="word-break: break-all; font-size: 11px;">{{ token }}</p>
    </div>
  </div>

  <!-- Paso 2: Registrar Dispositivo -->
  <div style="margin: 30px; padding: 20px; border: 2px solid #2196F3; border-radius: 10px;">
    <h3>Paso 2: Registrar Dispositivo</h3>

    <input
      [(ngModel)]="nombreDispositivo"
      placeholder="Nombre del dispositivo"
      style="padding: 10px; width: 250px; font-size: 14px; margin-right: 10px;">

    <button
      (click)="registrarDispositivo()"
      [disabled]="!token"
      style="padding: 10px 20px; font-size: 14px; cursor: pointer;"
      [style.opacity]="token ? '1' : '0.5'">
      Registrar en Backend
    </button>
  </div>

  <!-- Paso 3: Dispositivos Registrados -->
  <div style="margin: 30px; padding: 20px; border: 2px solid #FF9800; border-radius: 10px;">
    <h3>Paso 3: Dispositivos Registrados ({{ dispositivos.length }})</h3>

    <button (click)="cargarDispositivos()" style="padding: 10px 20px; margin-bottom: 15px;">
      🔄 Recargar Lista
    </button>

    <div *ngIf="dispositivos.length === 0" style="padding: 15px; background-color: #f0f0f0;">
      No hay dispositivos registrados
    </div>

    <table *ngIf="dispositivos.length > 0" style="width: 100%; border-collapse: collapse; margin-top: 15px;">
      <thead>
        <tr style="background-color: #FF9800; color: white;">
          <th style="padding: 10px;">ID</th>
          <th style="padding: 10px;">Nombre</th>
          <th style="padding: 10px;">Fecha Registro</th>
          <th style="padding: 10px;">Seleccionar</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let dispositivo of dispositivos" style="border-bottom: 1px solid #ddd;">
          <td style="padding: 10px;">{{ dispositivo.id }}</td>
          <td style="padding: 10px;">{{ dispositivo.nombre }}</td>
          <td style="padding: 10px; font-size: 12px;">{{ dispositivo.createdAt | date:'short' }}</td>
          <td style="padding: 10px;">
            <input
              type="radio"
              name="dispositivo"
              [value]="dispositivo.token"
              [(ngModel)]="dispositivoSeleccionado">
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Paso 4: Enviar Notificaciones -->
  <div style="margin: 30px; padding: 20px; border: 2px solid #9C27B0; border-radius: 10px;">
    <h3>Paso 4: Enviar Notificaciones</h3>

    <button
      (click)="enviarNotificacion()"
      [disabled]="!dispositivoSeleccionado"
      style="padding: 15px 30px; font-size: 16px; cursor: pointer; margin: 10px;"
      [style.opacity]="dispositivoSeleccionado ? '1' : '0.5'">
      📱 Enviar a Seleccionado
    </button>

    <button
      (click)="enviarATodos()"
      [disabled]="dispositivos.length === 0"
      style="padding: 15px 30px; font-size: 16px; cursor: pointer; margin: 10px; background-color: #E91E63; color: white;"
      [style.opacity]="dispositivos.length > 0 ? '1' : '0.5'">
      📢 Enviar a TODOS
    </button>
  </div>

  <!-- Mensajes -->
  <div *ngIf="mensaje" style="margin: 20px; padding: 15px; background-color: #e8f5e9; border-radius: 5px;">
    {{ mensaje }}
  </div>
</div>
```

### Paso 3: Agregar FormsModule

Edita `src/app/app.module.ts`:

```typescript
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';  // ← Agregar

import { AppComponent } from './app.component';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule  // ← Agregar
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

---

## 2.3 Probar Fase 2

### Escenario de Prueba:

1. **Abre múltiples pestañas/navegadores** (Chrome, Firefox, Edge)
2. En cada uno:
   - Obtener token
   - Cambiar nombre (ej: "Chrome Desktop", "Firefox", "Edge")
   - Registrar dispositivo
3. **Recargar lista** → Deberías ver todos los dispositivos
4. **Seleccionar uno** → Enviar notificación
5. **Solo ese navegador** debería recibir la notificación
6. **Enviar a TODOS** → Todos los navegadores deberían recibir la notificación

**¡Fase 2 completa!** ✅

---

## FASE 3: Sistema Completo con Jobs Programados

### Objetivo
Enviar notificaciones automáticamente cada X minutos simulando un escenario real.

### Lo que vamos a agregar:
- ✅ Job programado con `@Scheduled`
- ✅ Notificaciones con contenido dinámico (fecha/hora actual)
- ✅ Dashboard Angular para ver historial

---

## 3.1 Backend - Agregar Jobs Programados

### Paso 1: Habilitar Scheduling

Edita `src/main/java/com/practica/notificaciones/NotificacionesBackendApplication.java`:

```java
package com.practica.notificaciones;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling  // ← Agregar esta anotación
public class NotificacionesBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(NotificacionesBackendApplication.class, args);
    }

}
```

### Paso 2: Crear Scheduler

Crea `src/main/java/com/practica/notificaciones/scheduler/NotificacionScheduler.java`:

```java
package com.practica.notificaciones.scheduler;

import com.practica.notificaciones.service.NotificacionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Component
public class NotificacionScheduler {

    @Autowired
    private NotificacionService notificacionService;

    /**
     * Job que se ejecuta cada 2 minutos
     * Cron: 0 */2 * * * * = Cada 2 minutos
     */
    @Scheduled(cron = "0 */2 * * * *")
    public void enviarNotificacionProgramada() {
        String hora = LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));

        String titulo = "Notificación Automática";
        String mensaje = "Esta notificación se envió automáticamente a las " + hora;

        int enviadas = notificacionService.enviarNotificacionATodos(titulo, mensaje);

        System.out.println("⏰ Job ejecutado a las " + hora + " - Enviadas: " + enviadas);
    }

    /**
     * Opcional: Job que se ejecuta cada 5 segundos (para pruebas rápidas)
     * Descomenta si quieres probar más rápido
     */
    // @Scheduled(fixedRate = 5000) // 5000ms = 5 segundos
    // public void enviarCada5Segundos() {
    //     String hora = LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"));
    //     String titulo = "Test Rápido";
    //     String mensaje = "Notificación cada 5 segundos - " + hora;
    //
    //     int enviadas = notificacionService.enviarNotificacionATodos(titulo, mensaje);
    //     System.out.println("🚀 Test rápido - " + hora + " - Enviadas: " + enviadas);
    // }
}
```

**Explicación de Cron Expressions**:
- `0 */2 * * * *` = Segundo 0, cada 2 minutos, cualquier hora, cualquier día
- `0 0 18 * * *` = A las 6:00 PM todos los días (como el proyecto real)
- `0 0 8 * * *` = A las 8:00 AM todos los días (como el proyecto real)

---

## 3.2 Probar Fase 3

### Pasos:

1. **Registra al menos 2 dispositivos** (2 pestañas diferentes)
2. **Espera 2 minutos** (o descomenta el job de 5 segundos)
3. **¡Todos los dispositivos deberían recibir la notificación automáticamente!** 🎉

### Ver logs en Spring Boot:

```
⏰ Job ejecutado a las 14:32:00 - Enviadas: 2
✅ Notificación enviada: projects/notificaciones-practica/messages/0:...
✅ Notificación enviada: projects/notificaciones-practica/messages/0:...
```

**¡Fase 3 completa!** ✅

---

## Resumen de las 3 Fases

### Fase 1: Hola Mundo (30 min) ✅
- Enviar 1 notificación desde backend
- Recibirla en Angular
- **Aprendiste**: Flujo básico de FCM

### Fase 2: Registro de Tokens (1-2 horas) ✅
- Base de datos H2
- Múltiples dispositivos registrados
- Enviar a uno específico o a todos
- **Aprendiste**: Cómo manejar múltiples usuarios

### Fase 3: Jobs Programados (2-3 horas) ✅
- `@Scheduled` para envíos automáticos
- Notificaciones cada 2 minutos
- **Aprendiste**: Automatización como el proyecto real

---

## Próximos Pasos - Mejoras Opcionales

### Mejora 1: Historial de Notificaciones

Crear tabla `notificaciones_enviadas`:
```java
@Entity
public class NotificacionEnviada {
    @Id @GeneratedValue
    private Long id;
    private String token;
    private String titulo;
    private String mensaje;
    private LocalDateTime enviadaEn;
    private Boolean exitosa;
}
```

### Mejora 2: Dashboard Angular

- Gráfico de notificaciones por hora
- Lista de últimas notificaciones enviadas
- Estadísticas (total enviadas, tasa de éxito)

### Mejora 3: Notificaciones con Imágenes

```java
.setWebpushConfig(WebpushConfig.builder()
    .setNotification(WebpushNotification.builder()
        .setTitle(titulo)
        .setBody(mensaje)
        .setIcon("https://example.com/icon.png")
        .setImage("https://example.com/large-image.jpg")
        .addAction(new WebpushNotificationAction("ver", "Ver Detalles"))
        .build())
    .build())
```

### Mejora 4: Notificaciones con Datos Personalizados

```java
.putData("tipo", "recoleccion")
.putData("hora", "08:00")
.putData("colonia_id", "123")
```

---

## Diferencias con el Proyecto Real

### En este proyecto de práctica:
- ✅ H2 en memoria (simple)
- ✅ Notificaciones cada 2 minutos
- ✅ Sin autenticación
- ✅ Frontend y backend mismo localhost

### En el proyecto real de basura:
- 🔄 PostgreSQL en Railway/Render
- 🔄 Notificaciones a las 6 PM y 8 AM
- 🔄 JWT para admin panel
- 🔄 Backend en Railway, Angular en Vercel
- 🔄 App móvil Android nativa (en lugar de web)

**Pero el concepto de notificaciones es EXACTAMENTE el mismo** ✅

---

## Troubleshooting General

### Error: "Permission denied"
**Solución**: El usuario no aceptó los permisos. Vuelve a llamar `requestPermission()`.

### Error: "messaging/registration-token-not-registered"
**Solución**: El token expiró. Obtén uno nuevo.

### Error: Service Worker no se registra
**Solución**:
1. Chrome DevTools → Application → Service Workers
2. Clic en "Unregister" y refresca
3. Verifica que `firebase-messaging-sw.js` esté en `/src/`

### Error: CORS en Spring Boot
**Solución**: Verifica `@CrossOrigin(origins = "*")` en el controller.

### Las notificaciones no aparecen
**Posibles causas**:
1. Service worker no activo
2. Token incorrecto
3. Firebase mal configurado
4. Notificaciones bloqueadas en el navegador

**Debuggear**:
```javascript
// En Angular service
console.log('Token:', token);

// En Spring Boot
System.out.println("Token recibido: " + token);
System.out.println("Respuesta Firebase: " + response);
```

---

## Checklist Final

### Backend ✅
- [x] Proyecto Spring Boot creado
- [x] Firebase Admin SDK configurado
- [x] Archivo JSON de credenciales en resources
- [x] Endpoints `/registrar`, `/enviar`, `/enviar-todos`
- [x] H2 database configurada
- [x] Entity `Dispositivo` creada
- [x] Repository creado
- [x] Service con lógica de notificaciones
- [x] `@Scheduled` job configurado

### Frontend ✅
- [x] Proyecto Angular creado
- [x] Firebase instalado (`npm install firebase`)
- [x] `environment.ts` con firebaseConfig y vapidKey
- [x] Service worker `firebase-messaging-sw.js` creado
- [x] Service `NotificacionService` creado
- [x] Componente con UI para registrar y enviar
- [x] HttpClient configurado
- [x] FormsModule agregado

### Testing ✅
- [x] Backend corriendo en puerto 8080
- [x] Angular corriendo en puerto 4200
- [x] Permisos de notificaciones aceptados
- [x] Token obtenido correctamente
- [x] Dispositivo registrado en BD
- [x] Notificación manual enviada y recibida
- [x] Notificación automática (job) funcionando

---

## Recursos Adicionales

### Documentación Oficial
- Firebase Cloud Messaging: https://firebase.google.com/docs/cloud-messaging
- Firebase Admin SDK Java: https://firebase.google.com/docs/admin/setup
- Spring Boot Scheduling: https://spring.io/guides/gs/scheduling-tasks/

### Herramientas Útiles
- Postman: Para probar endpoints manualmente
- H2 Console: http://localhost:8080/h2-console
- Chrome DevTools → Application → Service Workers
- Firebase Console: https://console.firebase.google.com/

---

## Conclusión

**¡Felicidades!** 🎉

Ahora dominas:
- ✅ Firebase Cloud Messaging (FCM)
- ✅ Notificaciones push en web (Angular)
- ✅ Backend con Spring Boot + Firebase Admin SDK
- ✅ Registro de dispositivos con tokens
- ✅ Envío a usuarios específicos o broadcast
- ✅ Jobs programados con `@Scheduled`

**Estás 100% listo para implementarlo en el proyecto real de recolección de basura.**

La única diferencia es que en producción:
- Usarás PostgreSQL en lugar de H2
- Las notificaciones serán a las 6 PM y 8 AM (en lugar de cada 2 minutos)
- Tendrás una app Android nativa (en lugar de Angular web)
- Pero el backend es EXACTAMENTE el mismo

---

**Documento creado**: 2026-01-10
**Tiempo estimado total**: 4-6 horas (todas las fases)
**Nivel**: Principiante a Intermedio
**Relacionado con**: 14-SISTEMA-NOTIFICACIONES-PUSH.md (proyecto real)
