# Sistema de Control de Horas - WebMa

Sistema de control de horas trabajadas para empleadas domésticas con interfaz web moderna.

## 🚀 Características

- **Autenticación segura** con JWT
- **Control de tiempo** con registro de entrada y salida
- **Gestión de empleados** con roles de administrador y empleado
- **Reportes detallados** con exportación a PDF y Excel
- **Interfaz moderna** construida con React y Tailwind CSS
- **Base de datos SQLite** para almacenamiento local

## 📋 Requisitos

- Node.js 18 o superior
- npm o yarn

## 🛠️ Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/richi1109/WebMa.git
cd WebMa
```

### 2. Instalar dependencias
```bash
npm run install-all
```

### 3. Configurar variables de entorno
```bash
# Copiar archivo de ejemplo
cp server/env.example server/.env

# Editar las variables según tu configuración
nano server/.env
```

### 4. Inicializar la base de datos
La base de datos se inicializa automáticamente al ejecutar el servidor por primera vez.

## 🚀 Uso

### Desarrollo
```bash
# Ejecutar en modo desarrollo (servidor + cliente)
npm run dev

# O ejecutar por separado:
npm run server  # Servidor en puerto 5000
npm run client  # Cliente en puerto 3000
```

### Producción
```bash
# Construir cliente
npm run build

# Ejecutar servidor
cd server && npm start
```

## 🔐 Credenciales por defecto

- **Administrador:**
  - Email: `admin@example.com`
  - Contraseña: `admin123`

## 📁 Estructura del proyecto

```
WebMa/
├── client/                 # Aplicación React
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/         # Páginas de la aplicación
│   │   ├── contexts/      # Contextos de React
│   │   └── ...
│   └── package.json
├── server/                # API Node.js
│   ├── routes/           # Rutas de la API
│   ├── middleware/       # Middleware personalizado
│   ├── database.js       # Configuración de base de datos
│   └── package.json
└── package.json          # Configuración raíz
```

## 🗄️ Base de datos

El sistema utiliza SQLite con las siguientes tablas:

- **users**: Usuarios del sistema (admin y empleados)
- **time_records**: Registros de tiempo trabajado

## 🔧 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario

### Empleados
- `GET /api/employees` - Listar empleados
- `POST /api/employees` - Crear empleado
- `PUT /api/employees/:id` - Actualizar empleado
- `DELETE /api/employees/:id` - Eliminar empleado

### Registros de tiempo
- `GET /api/time-records` - Listar registros
- `POST /api/time-records` - Crear registro
- `PUT /api/time-records/:id` - Actualizar registro
- `DELETE /api/time-records/:id` - Eliminar registro

### Reportes
- `GET /api/reports/summary` - Resumen de reportes
- `GET /api/reports/export` - Exportar reportes

## 🚀 Despliegue

### GitHub Pages
El proyecto está configurado para desplegarse automáticamente en GitHub Pages cuando se hace push a la rama `main`.

### Servidor propio
1. Construir el cliente: `npm run build`
2. Configurar variables de entorno en producción
3. Ejecutar el servidor: `cd server && npm start`

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 👨‍💻 Autor

**Ricardo** - [@richi1109](https://github.com/richi1109)

## 📞 Soporte

Si tienes alguna pregunta o problema, por favor abre un [issue](https://github.com/richi1109/WebMa/issues) en GitHub.