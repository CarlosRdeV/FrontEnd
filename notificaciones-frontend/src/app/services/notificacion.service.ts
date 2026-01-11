import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';
import { environment } from '../../environments/environment';

/**
 * Servicio para manejar las notificaciones push de Firebase
 */
@Injectable({
  providedIn: 'root'
})
export class NotificacionService {
  private messaging: Messaging;

  constructor() {
    // Inicializar Firebase
    const app = initializeApp(environment.firebase);
    this.messaging = getMessaging(app);
    console.log('🔥 Firebase inicializado correctamente');
  }

  /**
   * Solicitar permiso al usuario y obtener el token FCM
   * @returns Token FCM o null si el permiso fue denegado
   */
  async solicitarPermiso(): Promise<string | null> {
    try {
      console.log('📱 Solicitando permiso para notificaciones...');

      // Verificar si el navegador soporta notificaciones
      if (!('Notification' in window)) {
        console.error('❌ Este navegador no soporta notificaciones');
        alert('Tu navegador no soporta notificaciones push');
        return null;
      }

      // Solicitar permiso al usuario
      const permission = await Notification.requestPermission();

      if (permission === 'granted') {
        console.log('✅ Permiso concedido');

        // Registrar el service worker primero
        await this.registrarServiceWorker();

        // Obtener el token FCM
        const token = await getToken(this.messaging, {
          vapidKey: environment.vapidKey
        });

        if (token) {
          console.log('✅ Token FCM obtenido:', token);
          return token;
        } else {
          console.log('❌ No se pudo obtener el token FCM');
          return null;
        }
      } else if (permission === 'denied') {
        console.log('❌ Permiso denegado');
        alert('Has denegado los permisos de notificaciones. Actívalos en la configuración del navegador.');
        return null;
      } else {
        console.log('⚠️ Permiso no concedido (cerrado sin seleccionar)');
        return null;
      }
    } catch (error: any) {
      console.error('❌ Error obteniendo token:', error);

      // Mensajes de error más específicos
      if (error.code === 'messaging/permission-blocked') {
        alert('Los permisos de notificaciones están bloqueados. Actívalos en la configuración del navegador.');
      } else if (error.code === 'messaging/failed-service-worker-registration') {
        alert('Error registrando el Service Worker. Verifica que firebase-messaging-sw.js esté en /src/');
      } else {
        alert('Error obteniendo token: ' + error.message);
      }

      return null;
    }
  }

  /**
   * Registrar el service worker de Firebase Messaging y esperar a que se active
   */
  private async registrarServiceWorker(): Promise<void> {
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
          scope: '/'
        });
        console.log('✅ Service Worker registrado:', registration);

        // Esperar a que el Service Worker se active
        if (registration.installing) {
          console.log('⏳ Service Worker instalando... Esperando activación');
          await this.esperarActivacion(registration.installing);
        } else if (registration.waiting) {
          console.log('⏳ Service Worker esperando... Activando');
          await this.esperarActivacion(registration.waiting);
        } else if (registration.active) {
          console.log('✅ Service Worker ya está activo');
        }

        // Verificar que realmente esté activo
        if (!registration.active) {
          throw new Error('Service Worker no se activó correctamente');
        }

        console.log('✅ Service Worker completamente activo y listo');
      }
    } catch (error) {
      console.error('❌ Error registrando Service Worker:', error);
      throw error;
    }
  }

  /**
   * Esperar a que un Service Worker se active
   */
  private esperarActivacion(sw: ServiceWorker): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout esperando activación del Service Worker'));
      }, 10000); // 10 segundos de timeout

      sw.addEventListener('statechange', function checkState() {
        console.log('🔄 Service Worker state:', sw.state);
        if (sw.state === 'activated') {
          clearTimeout(timeout);
          sw.removeEventListener('statechange', checkState);
          resolve();
        } else if (sw.state === 'redundant') {
          clearTimeout(timeout);
          sw.removeEventListener('statechange', checkState);
          reject(new Error('Service Worker se volvió redundante'));
        }
      });
    });
  }

  /**
   * Escuchar mensajes cuando la app está en foreground (abierta)
   */
  escucharMensajes(callback?: (payload: any) => void): void {
    onMessage(this.messaging, (payload) => {
      console.log('📬 Mensaje recibido en foreground:', payload);

      // Mostrar notificación del navegador
      if (payload.notification) {
        const title = payload.notification.title || 'Nueva Notificación';
        const options = {
          body: payload.notification.body || '',
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'notificacion-' + Date.now()
        };

        // Mostrar notificación
        new Notification(title, options);

        // Ejecutar callback si se proporcionó
        if (callback) {
          callback(payload);
        }
      }
    });

    console.log('👂 Escuchando mensajes en foreground...');
  }

  /**
   * Verificar si el navegador soporta notificaciones
   */
  soportaNotificaciones(): boolean {
    return 'Notification' in window && 'serviceWorker' in navigator;
  }

  /**
   * Verificar el estado actual del permiso
   */
  obtenerEstadoPermiso(): NotificationPermission {
    return Notification.permission;
  }
}
