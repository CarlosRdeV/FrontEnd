import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { NotificacionService } from './services/notificacion.service';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, HttpClientModule],
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('Sistema de Notificaciones Push - Versión Simple');

  // Variables del componente
  token: string | null = null;
  mensaje = '';
  tituloNotificacion = 'Prueba de Notificación';
  mensajeNotificacion = 'Este es un mensaje de prueba desde Angular';

  // URL del backend (puerto 8083) - Solo endpoint /enviar
  private readonly API_URL = 'http://localhost:8083/api/notificaciones';

  constructor(
    private notificacionService: NotificacionService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    // Verificar soporte de notificaciones
    if (!this.notificacionService.soportaNotificaciones()) {
      this.mensaje = '❌ Tu navegador no soporta notificaciones push';
      return;
    }

    // Verificar permisos
    const permisoActual = this.notificacionService.obtenerEstadoPermiso();
    if (permisoActual === 'granted') {
      this.mensaje = 'ℹ️ Ya tienes permisos concedidos. Clic en "Obtener Token"';
    } else if (permisoActual === 'denied') {
      this.mensaje = '❌ Los permisos fueron denegados. Actívalos en la configuración del navegador';
    }

    // Escuchar mensajes en foreground
    this.notificacionService.escucharMensajes((payload) => {
      this.mensaje = `📬 Notificación recibida: ${payload.notification?.title}`;
    });
  }

  /**
   * Obtener token FCM del navegador
   */
  async obtenerToken() {
    this.mensaje = '⏳ Solicitando permiso...';

    try {
      this.token = await this.notificacionService.solicitarPermiso();

      if (this.token) {
        this.mensaje = '✅ Token obtenido correctamente. Ahora puedes enviar notificaciones.';
        console.log('✅ Token FCM:', this.token);
      } else {
        this.mensaje = '❌ No se pudo obtener el token. Revisa la consola para más detalles.';
      }
    } catch (error: any) {
      console.error('Error al obtener token:', error);
      this.mensaje = `❌ Error: ${error.message}`;
    }
  }

  /**
   * Enviar notificación usando el token actual
   */
  enviarNotificacion() {
    if (!this.token) {
      alert('⚠️ Primero debes obtener el token (Paso 1)');
      return;
    }

    if (!this.tituloNotificacion.trim() || !this.mensajeNotificacion.trim()) {
      alert('⚠️ El título y mensaje no pueden estar vacíos');
      return;
    }

    this.mensaje = '⏳ Enviando notificación...';

    const body = {
      token: this.token,
      titulo: this.tituloNotificacion,
      mensaje: this.mensajeNotificacion
    };

    console.log('📤 Enviando notificación:', body);

    this.http.post(`${this.API_URL}/enviar`, body).subscribe({
      next: (response: any) => {
        console.log('✅ Respuesta del backend:', response);
        this.mensaje = '✅ Notificación enviada correctamente. Revisa tu navegador.';
      },
      error: (error) => {
        console.error('❌ Error enviando notificación:', error);
        if (error.status === 0) {
          this.mensaje = '❌ Error: No se puede conectar al backend. ¿Está corriendo en puerto 8083?';
        } else if (error.status === 400) {
          this.mensaje = `❌ Error del backend: ${error.error.error || 'Error desconocido'}`;
        } else {
          this.mensaje = `❌ Error ${error.status}: ${error.statusText}`;
        }
      }
    });
  }

  /**
   * Copiar token al portapapeles
   */
  copiarToken() {
    if (this.token) {
      navigator.clipboard.writeText(this.token).then(() => {
        this.mensaje = '✅ Token copiado al portapapeles';
      });
    }
  }

  /**
   * Verificar estado del backend
   */
  verificarBackend() {
    this.mensaje = '⏳ Verificando backend...';

    this.http.get(`${this.API_URL.replace('/notificaciones', '')}/actuator/health`, { observe: 'response' }).subscribe({
      next: (response) => {
        this.mensaje = '✅ Backend conectado correctamente (puerto 8083)';
      },
      error: (error) => {
        if (error.status === 0) {
          this.mensaje = '❌ Backend NO está corriendo en puerto 8083';
        } else {
          // Si responde pero no tiene actuator, asumimos que está corriendo
          this.mensaje = '⚠️ Backend responde en puerto 8083 (sin health check)';
        }
      }
    });
  }
}
