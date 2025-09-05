# Sistema de Control de Horas para Empleadas Domésticas

Una aplicación web completa para el control de horas trabajadas y cálculo de pagos de empleadas domésticas.

## 🚀 Características

### Para Administradores
- ✅ Gestión completa de empleadas (crear, editar, eliminar)
- ✅ Visualización de todos los registros de tiempo
- ✅ Generación de reportes en PDF y Excel
- ✅ Dashboard con estadísticas y resúmenes
- ✅ Filtros avanzados por empleada, fecha y período
- ✅ Cálculo automático de pagos

### Para Empleadas
- ✅ Registro de entrada y salida con reloj en tiempo real
- ✅ Selección de fecha de trabajo
- ✅ Historial personal de horas trabajadas
- ✅ Visualización de pagos acumulados
- ✅ Interfaz intuitiva y fácil de usar

### Características Generales
- ✅ Autenticación segura con JWT
- ✅ Roles diferenciados (admin/empleada)
- ✅ Diseño responsive (móvil y desktop)
- ✅ Validaciones de datos
- ✅ Base de datos SQLite
- ✅ API REST completa

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** - Runtime de JavaScript
- **Express.js** - Framework web
- **SQLite** - Base de datos
- **JWT** - Autenticación
- **bcryptjs** - Encriptación de contraseñas
- **jsPDF** - Generación de PDFs
- **XLSX** - Generación de archivos Excel

### Frontend
- **React** - Biblioteca de interfaz de usuario
- **React Router** - Navegación
- **TailwindCSS** - Framework de CSS
- **Axios** - Cliente HTTP
- **Lucide React** - Iconos

## 📦 Instalación

### Prerrequisitos
- Node.js (versión 16 o superior)
- npm o yarn

### Pasos de instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd domestic-workers-time-tracker
   ```

2. **Instalar dependencias**
   ```bash
   npm run install-all
   ```

3. **Iniciar la aplicación**
   ```bash
   npm run dev
   ```

4. **Acceder a la aplicación**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## 🔐 Credenciales por Defecto

### Administrador
- **Email:** admin@example.com
- **Contraseña:** admin123

> ⚠️ **Importante:** Cambia estas credenciales en producción.

## 📱 Uso de la Aplicación

### Para Administradores

1. **Iniciar sesión** con las credenciales de administrador
2. **Gestionar empleadas:**
   - Crear nuevas empleadas
   - Editar información y tarifas
   - Eliminar empleadas
3. **Ver registros:**
   - Filtrar por empleada, fecha o período
   - Exportar reportes en PDF o Excel
4. **Dashboard:**
   - Ver estadísticas generales
   - Top empleadas por horas trabajadas

### Para Empleadas

1. **Iniciar sesión** con las credenciales proporcionadas por el administrador
2. **Registrar horas:**
   - Seleccionar fecha de trabajo
   - Marcar entrada al comenzar
   - Marcar salida al terminar
3. **Ver historial:**
   - Consultar registros personales
   - Ver resúmenes de pagos
   - Filtrar por período

## 🗂️ Estructura del Proyecto

```
domestic-workers-time-tracker/
├── client/                 # Frontend React
│   ├── public/
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── contexts/       # Contextos de React
│   │   ├── pages/          # Páginas de la aplicación
│   │   └── ...
│   └── package.json
├── server/                 # Backend Node.js
│   ├── routes/            # Rutas de la API
│   ├── middleware/        # Middleware personalizado
│   ├── database.js        # Configuración de base de datos
│   ├── index.js           # Punto de entrada del servidor
│   └── package.json
├── package.json           # Configuración principal
└── README.md
```

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en la carpeta `server/`:

```env
PORT=5000
JWT_SECRET=tu-clave-secreta-muy-segura
NODE_ENV=development
```

### Base de Datos

La aplicación usa SQLite y se inicializa automáticamente con:
- Tabla de usuarios (admin y empleadas)
- Tabla de registros de tiempo
- Usuario administrador por defecto

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/verify` - Verificar token
- `POST /api/auth/logout` - Cerrar sesión

### Empleadas (Solo Admin)
- `GET /api/employees` - Listar empleadas
- `POST /api/employees` - Crear empleada
- `GET /api/employees/:id` - Obtener empleada
- `PUT /api/employees/:id` - Actualizar empleada
- `DELETE /api/employees/:id` - Eliminar empleada

### Registros de Tiempo
- `GET /api/time-records` - Listar registros
- `POST /api/time-records/clock` - Marcar entrada/salida
- `GET /api/time-records/summary` - Resumen personal
- `GET /api/time-records/admin/stats` - Estadísticas admin

### Reportes (Solo Admin)
- `GET /api/reports/pdf` - Exportar PDF
- `GET /api/reports/excel` - Exportar Excel

## 🚀 Despliegue

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
# Construir frontend
npm run build

# Iniciar servidor
cd server
npm start
```

## 🔒 Seguridad

- Autenticación JWT con expiración
- Encriptación de contraseñas con bcrypt
- Rate limiting para prevenir ataques
- Validación de datos en frontend y backend
- CORS configurado apropiadamente

## 📱 Responsive Design

La aplicación está optimizada para:
- 📱 Dispositivos móviles
- 💻 Tablets
- 🖥️ Computadoras de escritorio

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## 🎯 Roadmap

- [ ] Notificaciones push
- [ ] Integración con calendario
- [ ] Reportes automáticos por email
- [ ] App móvil nativa
- [ ] Integración con sistemas de nómina
- [ ] Dashboard con gráficos avanzados

---

**Desarrollado con ❤️ para facilitar la gestión de empleadas domésticas**
