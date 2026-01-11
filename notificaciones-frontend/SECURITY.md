# Guía de Seguridad - Sistema de Notificaciones Push

## ✅ Estado Actual: PROTEGIDO

**Todas las protecciones de seguridad han sido aplicadas.** El proyecto está listo para ser subido a GitHub.

---

## Protecciones Aplicadas

### 1. .gitignore Actualizado

Los siguientes archivos con credenciales **NO se versionarán**:

```bash
# Archivos protegidos
src/environments/environment.ts
src/firebase-messaging-sw.js
.env
.env.local
.env.*.local
environment.local.ts
environment.prod.ts
*.key
*.pem
*.p12
*.jks
```

### 2. Archivos de Ejemplo Creados

Templates disponibles para nuevos desarrolladores:
- ✅ `src/environments/environment.example.ts`
- ✅ `src/firebase-messaging-sw.example.js`
- ✅ `.env.example`

### 3. Documentación Limpia

Archivos de documentación sin credenciales reales:
- ✅ `DIAGNOSTICO.md` - Limpio de credenciales
- ✅ `README.md` - Documentación completa
- ✅ Este archivo

---

## Archivos con Credenciales (Protegidos)

Los siguientes archivos contienen tus credenciales de Firebase y están protegidos:

| Archivo | Contenido | Estado |
|---------|-----------|--------|
| `src/environments/environment.ts` | API Key, VAPID Key, Firebase Config | 🔒 Excluido en .gitignore |
| `src/firebase-messaging-sw.js` | Firebase Config | 🔒 Excluido en .gitignore |

**Estos archivos existen en tu máquina local pero NO se subirán a GitHub.**

---

## Inicializar Git de Forma Segura

Ahora puedes inicializar Git con confianza:

```bash
# 1. Inicializar repositorio
git init

# 2. Verificar archivos
git status
# NO deben aparecer: environment.ts ni firebase-messaging-sw.js

# 3. Agregar archivos
git add .

# 4. Verificación de seguridad
git diff --cached | grep -i "AIzaSy"
# Solo debe aparecer en comandos de ejemplo (SECURITY.md, CHECKLIST-GITHUB.md)

# 5. Commit
git commit -m "Initial commit - Sistema de Notificaciones Push Frontend"

# 6. Push a GitHub
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git branch -M main
git push -u origin main
```

---

## Para Otros Desarrolladores

Cuando alguien clone tu repositorio:

### NO encontrará:
- ❌ `src/environments/environment.ts` (excluido)
- ❌ `src/firebase-messaging-sw.js` (excluido)

### SÍ encontrará:
- ✅ `src/environments/environment.example.ts` (template)
- ✅ `src/firebase-messaging-sw.example.js` (template)
- ✅ Instrucciones completas en README.md

### Pasos para configurar:

```bash
# Copiar templates
cp src/environments/environment.example.ts src/environments/environment.ts
cp src/firebase-messaging-sw.example.js src/firebase-messaging-sw.js

# Editar y agregar credenciales propias
# Seguir instrucciones en README.md
```

---

## Configuración de Seguridad en Firebase Console

### Restricciones de API Key

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. APIs y servicios → Credenciales
3. Edita la API Key de tu proyecto
4. En **Restricciones de aplicación**, selecciona **Referentes HTTP (sitios web)**
5. Agrega tus dominios autorizados:
   ```
   http://localhost:4200/*
   https://tu-dominio.com/*
   ```

### Dominios Autorizados en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto
3. Ve a **Authentication** → **Settings** → **Authorized domains**
4. Asegúrate de que solo están:
   - `localhost` (para desarrollo)
   - Tu dominio de producción

---

## Monitoreo de Uso

Revisa periódicamente:
- **Firebase Console → Uso y facturación:** Detecta picos inusuales
- **Firebase Console → Mensajería en la nube → Estadísticas:** Verifica envíos
- **Google Cloud Console → APIs y servicios:** Monitorea llamadas

---

## Si Expusiste Credenciales por Error

### Si NO has hecho push todavía:

```bash
# Verificar que .gitignore funciona
git status
# Si aparecen archivos con credenciales:

git rm --cached src/environments/environment.ts
git rm --cached src/firebase-messaging-sw.js
git add .gitignore
git commit -m "Remove sensitive files from tracking"
```

### Si YA hiciste push a GitHub:

**CRÍTICO - Acción Inmediata:**

1. **Rotar VAPID Key:**
   - Firebase Console → Configuración → Mensajería en la nube
   - Genera nueva VAPID Key

2. **Restringir API Key:**
   - Google Cloud Console → Credenciales
   - Edita API Key → Agrega restricciones de dominio

3. **Considerar nuevo proyecto Firebase** si las credenciales estuvieron públicas mucho tiempo

4. **Limpiar historial de Git** (avanzado):
   ```bash
   # Usar BFG Repo-Cleaner (recomendado)
   # https://rtyley.github.io/bfg-repo-cleaner/

   bfg --delete-files environment.ts
   bfg --delete-files firebase-messaging-sw.js
   git reflog expire --expire=now --all
   git gc --prune=now --aggressive
   git push origin --force --all
   ```

---

## Buenas Prácticas

### Para Desarrollo
- ✅ Nunca commits archivos con credenciales
- ✅ Usa archivos `.example` para documentar estructura
- ✅ Revisa `git status` antes de cada commit
- ✅ Usa gestores de contraseñas para compartir credenciales

### Para Producción
- ✅ Usa servicios de secretos (GitHub Secrets, AWS Secrets Manager)
- ✅ Inyecta credenciales en tiempo de build (CI/CD)
- ✅ Rota credenciales periódicamente (cada 3-6 meses)
- ✅ HTTPS obligatorio
- ✅ Configura alertas de uso inusual

### Para Colaboradores
- ✅ Comparte credenciales por canal seguro (1Password, LastPass)
- ❌ NO envíes por email, Slack, WhatsApp
- ✅ Considera proyectos Firebase separados (dev/prod)

---

## Backup de Credenciales

**IMPORTANTE:** Tus credenciales en `environment.ts` y `firebase-messaging-sw.js` solo existen en tu máquina local.

**Haz backup de estos archivos:**
- ✅ Gestor de contraseñas (1Password, LastPass, Bitwarden)
- ✅ Almacenamiento seguro cifrado
- ❌ NO en email, Dropbox sin cifrar, Google Drive sin protección

---

## Recursos Adicionales

- [Firebase Security Best Practices](https://firebase.google.com/docs/rules/basics)
- [GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning)
- [OWASP API Security](https://owasp.org/www-project-api-security/)

---

## Contacto de Seguridad

Si detectas credenciales expuestas o problemas de seguridad:

1. **NO** abras un issue público en GitHub
2. Contacta directamente al mantenedor
3. Si es crítico, rota las credenciales inmediatamente

---

**Última actualización:** 2026-01-11

**Estado de seguridad:** ✅ PROTEGIDO - Listo para GitHub
