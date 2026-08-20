# 📝 Especificaciones de Arquitectura y Desarrollo: MVP Canal Ético y de Denuncias

## 📌 Contexto para la Inteligencia Artificial (IA Desarrolladora)
Actúa como un **Tech Lead y Desarrollador Full-Stack Senior**. Tu objetivo es construir el Producto Mínimo Viable (MVP) de un **Canal Ético y de Denuncias**. Este sistema debe estar diseñado con una arquitectura modular, escalable y segura, separando estrictamente el sitio público (para denunciantes) del panel administrativo (para gestión interna).

---

## 🛠️ Stack Tecnológico Definido

### Backend (API RESTful)
*   **Framework:** FastAPI (Python 3.11+). Elegido por su alto rendimiento, validación automática de datos y documentación OpenAPI nativa.
*   **Base de Datos:** PostgreSQL (Se puede iniciar con SQLite para el desarrollo rápido del MVP, pero usando SQLAlchemy como ORM para fácil migración).
*   **Validación y Serialización:** Pydantic V2.
*   **Autenticación:** JWT (JSON Web Tokens) y Hashing seguro (Bcrypt/Argon2) para contraseñas de administradores y claves generadas para los denunciantes.
*   **Migraciones:** Alembic.
*   **Arquitectura Recomendada:** *Clean Architecture* o estructura modular (separando `routers`, `schemas`, `models`, `crud`/`services` y `core`).

### Frontend (SPA)
*   **Librería:** React 18+ con TypeScript.
*   **Bundler:** Vite.
*   **Estilos y UI:** Tailwind CSS (para un diseño rápido, accesible y responsivo) + Radix UI o Shadcn/ui (para componentes accesibles que cumplan WCAG 2.1).
*   **Manejo de Estado:** Zustand (ligero) o React Context.
*   **Formularios:** React Hook Form + Zod (validación en cliente alineada con los schemas de Pydantic).
*   **Peticiones HTTP:** Axios o React Query (para manejo de caché y estados de carga).

---

## 🚀 Requerimientos Funcionales del MVP (Sitio Público - Denunciantes)

### 1. Acceso y Pantalla Inicial
*   **Componentes Front:** Botones de acceso rápido ("Canal Ético y de Denuncias") adaptables a Header, Footer o Sidebar.
*   **Landing Page del Canal:**
    *   Breve explicación, aviso de confidencialidad y advertencia de emergencias.
    *   Opciones principales: **"Ingresar una denuncia"** y **"Consultar una denuncia"**.
    *   No requiere inicio de sesión corporativo.

### 2. Flujo de Denuncia (Formulario Dinámico)
*   **Modalidad:** Selector inicial entre "Denuncia Anónima" y "Denuncia Identificada".
*   **Comportamiento Dinámico:** Si es anónima, ocultar campos personales. Si es identificada, mostrar: *Nombre, Correo, Teléfono, Relación con la empresa y Medio preferido de contacto.*
*   **Campos de la Denuncia:**
    *   Categoría (Select dinámico desde la BD).
    *   Empresa/Sucursal/Área.
    *   Fecha/Período, Lugar de los hechos.
    *   Descripción detallada (Obligatorio).
    *   Involucrados, Testigos, Riesgo inmediato (Booleano), Reporte previo (Booleano).
*   **Archivos Adjuntos:** 
    *   Input de archivos (PDF, Word, Excel, Img, Audio, Video). 
    *   Validación de peso y extensión en Front y Back.
*   **UX del Formulario:** Validación paso a paso (Stepper), guardado del progreso (SessionStorage), protección anti-spam (sin usar CAPTCHAs invasivos de terceros, preferir honeypots o self-hosted captchas).
*   **Privacidad:** Checkbox obligatorio para Aviso de Privacidad antes del envío.

### 3. Emisión de Comprobante (Buzón Seguro)
*   Al enviar, el backend genera un **Número Único (Tracking ID)** y una **Clave Privada (Password autogenerada)**.
*   El usuario visualiza y puede descargar un comprobante (PDF ligero generado en Front o Back) con estos datos.
*   **Consulta:** Pantalla donde el usuario ingresa su Número de Caso + Clave Privada para acceder a un "Buzón Seguro".
*   **Funciones del Buzón:** Ver estado, leer mensajes del investigador, responder mensajes y adjuntar nuevos archivos de forma 100% segura y anónima.

---

## 🏢 Flujo de Usuarios Internos (Backoffice / Panel de Administración)

Este es un entorno completamente separado (ej. `/admin`) exclusivo para el personal de la empresa encargado de gestionar las denuncias.

### 1. Autenticación y Seguridad Interna
*   **Login Seguro:** Acceso mediante correo corporativo y contraseña.
*   **2FA Obligatorio:** Doble factor de autenticación (código al correo o app tipo Google Authenticator) para administradores e investigadores.
*   **Bloqueos:** Bloqueo temporal por intentos fallidos y cierre automático de sesión por inactividad.

### 2. Vistas del Dashboard
*   **Bandeja de Entrada (DataGrid):** Tabla central donde caen las denuncias. Debe permitir buscar por número de caso y filtrar por fecha, categoría, estado, empresa y nivel de riesgo.
*   **Expediente del Caso (Vista Detalle):** Al abrir una denuncia, el usuario interno debe poder:
    *   Ver toda la información proporcionada y descargar archivos.
    *   **Cambiar el estado:** Recibida, En evaluación, En investigación, Antecedentes solicitados, Investigación finalizada, Cerrada.
    *   **Chat Seguro:** Enviar mensajes al denunciante (el denunciante los verá en su Buzón Seguro de forma anónima).
    *   **Notas Internas:** Área de texto para apuntes de la investigación. **Estas notas nunca son visibles para el denunciante.**
    *   Asignar/Derivar el caso a un responsable.

### 3. Usuarios, Roles y Permisos (RBAC)
*   **Administrador técnico:** Mantiene el sistema y gestiona usuarios, **pero no puede leer el contenido de las denuncias**.
*   **Receptor del canal:** Revisa los casos nuevos y los deriva/asigna.
*   **Investigador:** Accede única y exclusivamente a los casos que se le han asignado.
*   **Supervisor:** Revisa casos y estadísticas generales.
*   **Auditor:** Acceso de solo lectura a la trazabilidad y logs.

---

## 🔒 Seguridad y Arquitectura Adicional (Best Practices)

1.  **Limpieza de Metadatos (EXIF):** En el backend, interceptar imágenes subidas (PNG, JPG) y utilizar la librería `Pillow` para eliminar la metadata (geolocalización, modelo de cámara) protegiendo el anonimato.
2.  **Rate Limiting:** Implementar `slowapi` en FastAPI para prevenir ataques de fuerza bruta en la generación de denuncias y consulta de casos.
3.  **Almacenamiento Aislado:** Los archivos adjuntos no deben guardarse en la carpeta pública del servidor. Deben almacenarse en un directorio protegido o un bucket S3 privado, y servirse mediante endpoints autenticados o con presigned URLs. Evitar que el nombre o ruta del archivo revele información interna.
4.  **Trazabilidad Inalterable (Soft Deletes & Triggers):** Tabla `audit_logs` que registre (Usuario/Rol, Acción, Timestamp, ID Caso) para cada cambio de estado, acceso, descarga o cierre. Usar *Soft Deletes* (marcar como eliminado en lugar de borrar la fila). Las acciones no podrán borrarse desde el panel.
5.  **Alertas Limpias:** Si la denuncia tiene "Riesgo Inmediato", "Acoso" o similar, enviar un correo automático a los responsables. El correo no debe contener datos sensibles, solo debe decir: *"Se recibió una nueva denuncia. Ingrese al sistema seguro para revisarla"*.
6.  **Protección Front/Back:** No integrar Google Analytics, Meta Pixel ni cookies de rastreo en el sitio público. Sanitizar inputs contra XSS, CSRF e Inyecciones SQL. No registrar IPs si la denuncia es anónima.

---

## 📋 Instrucciones de Ejecución para la IA
Para comenzar a desarrollar este MVP, por favor procede en el siguiente orden, entregando código limpio, comentado y modular:

1.  **Paso 1: Configuración Backend y Modelos de BD:** Inicia creando la estructura de FastAPI, modelos SQLAlchemy (`User`, `Role`, `Category`, `Report`, `Message`, `AuditLog`, `Attachment`) y el sistema de Auth (JWT + roles).
2.  **Paso 2: API Pública (Sitio Denunciantes):** Crea las rutas para enviar una denuncia (identificada/anónima) y el acceso al buzón seguro (con Tracking ID y Clave autogenerada).
3.  **Paso 3: API Privada (Backoffice):** Endpoints del panel (CRUD de casos, notas internas, cambio de estados, chat bidireccional, logs de auditoría).
4.  **Paso 4: Frontend Público:** Configura las rutas en React y crea el flujo del formulario de denuncia por pasos usando `react-hook-form` y `zod`, culminando en el comprobante.
5.  **Paso 5: Frontend Backoffice:** Crea el login de administradores (con 2FA), middleware de permisos, la Bandeja de casos (DataGrid) y la vista de Expediente para los investigadores.