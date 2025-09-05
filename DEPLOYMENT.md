# Guía de Despliegue - WebMa

Esta guía te ayudará a desplegar el sistema WebMa en diferentes entornos.

## 🚀 Despliegue en GitHub Pages

### Configuración automática
El proyecto ya está configurado con GitHub Actions para desplegar automáticamente en GitHub Pages.

### Pasos para activar GitHub Pages:

1. **Ir a la configuración del repositorio:**
   - Ve a `https://github.com/richi1109/WebMa/settings`
   - Navega a la sección "Pages" en el menú lateral

2. **Configurar la fuente:**
   - En "Source", selecciona "GitHub Actions"
   - Esto permitirá que el workflow automático despliegue tu aplicación

3. **Verificar el despliegue:**
   - Después de hacer push a la rama `main`, el workflow se ejecutará automáticamente
   - Puedes ver el progreso en la pestaña "Actions" de tu repositorio
   - Una vez completado, tu aplicación estará disponible en: `https://richi1109.github.io/WebMa`

### Configuración manual (si es necesario):

Si necesitas configurar manualmente, sigue estos pasos:

```bash
# 1. Clonar el repositorio
git clone https://github.com/richi1109/WebMa.git
cd WebMa

# 2. Instalar dependencias
npm run install-all

# 3. Construir la aplicación
npm run build

# 4. Configurar variables de entorno para producción
cp server/env.example server/.env
# Editar server/.env con las configuraciones de producción
```

## 🖥️ Despliegue en servidor propio

### Requisitos del servidor:
- Node.js 18 o superior
- npm o yarn
- Puerto 5000 disponible (o configurar otro puerto)

### Pasos de instalación:

1. **Subir archivos al servidor:**
```bash
# Usando SCP
scp -r . usuario@tu-servidor.com:/ruta/del/proyecto

# O usando Git
git clone https://github.com/richi1109/WebMa.git
cd WebMa
```

2. **Instalar dependencias:**
```bash
npm run install-all
```

3. **Configurar variables de entorno:**
```bash
cp server/env.example server/.env
nano server/.env
```

Configura las siguientes variables para producción:
```env
PORT=5000
JWT_SECRET=tu-clave-secreta-super-segura-para-produccion
NODE_ENV=production
DB_PATH=./database.sqlite
CORS_ORIGIN=https://tu-dominio.com
```

4. **Construir la aplicación:**
```bash
npm run build
```

5. **Ejecutar el servidor:**
```bash
cd server
npm start
```

### Usando PM2 (recomendado para producción):

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Crear archivo de configuración PM2
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'webma',
    script: './server/start.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    }
  }]
};
EOF

# Iniciar la aplicación
pm2 start ecosystem.config.js

# Configurar PM2 para iniciar automáticamente
pm2 startup
pm2 save
```

## 🐳 Despliegue con Docker

### Crear Dockerfile:

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Instalar dependencias
RUN npm run install-all

# Copiar código fuente
COPY . .

# Construir aplicación
RUN npm run build

# Exponer puerto
EXPOSE 5000

# Comando de inicio
CMD ["npm", "run", "server"]
```

### Crear docker-compose.yml:

```yaml
version: '3.8'

services:
  webma:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - PORT=5000
      - JWT_SECRET=tu-clave-secreta-super-segura
      - DB_PATH=/app/database.sqlite
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

### Comandos Docker:

```bash
# Construir y ejecutar
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

## 🔧 Configuración de base de datos

### SQLite (por defecto):
- La base de datos se crea automáticamente en `server/database.sqlite`
- No requiere configuración adicional
- Ideal para aplicaciones pequeñas y medianas

### Migración a PostgreSQL (opcional):

Si necesitas una base de datos más robusta:

1. **Instalar dependencias:**
```bash
cd server
npm install pg
```

2. **Configurar variables de entorno:**
```env
DB_TYPE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=webma
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
```

3. **Modificar database.js** para soportar PostgreSQL

## 🔒 Configuración de seguridad

### Variables de entorno importantes:

```env
# Cambiar en producción
JWT_SECRET=clave-super-secreta-y-larga-para-produccion

# Configurar CORS correctamente
CORS_ORIGIN=https://tu-dominio.com

# Usar HTTPS en producción
NODE_ENV=production
```

### Recomendaciones de seguridad:

1. **Cambiar credenciales por defecto:**
   - Email: `admin@example.com`
   - Contraseña: `admin123`

2. **Configurar HTTPS:**
   - Usar certificados SSL válidos
   - Redirigir HTTP a HTTPS

3. **Configurar firewall:**
   - Solo abrir puertos necesarios
   - Restringir acceso a la base de datos

## 📊 Monitoreo

### Logs:
```bash
# Ver logs en tiempo real
tail -f logs/app.log

# Con PM2
pm2 logs webma
```

### Métricas:
- Usar herramientas como New Relic, DataDog o Prometheus
- Monitorear uso de CPU, memoria y disco
- Configurar alertas para errores críticos

## 🆘 Solución de problemas

### Problemas comunes:

1. **Error de puerto en uso:**
```bash
# Cambiar puerto en .env
PORT=3001
```

2. **Error de base de datos:**
```bash
# Verificar permisos de archivo
chmod 664 server/database.sqlite
```

3. **Error de CORS:**
```bash
# Verificar configuración en .env
CORS_ORIGIN=https://tu-dominio-correcto.com
```

### Logs de depuración:
```bash
# Habilitar logs detallados
DEBUG=* npm run server
```

## 📞 Soporte

Si encuentras problemas durante el despliegue:

1. Revisar los logs de la aplicación
2. Verificar la configuración de variables de entorno
3. Comprobar que todos los puertos estén disponibles
4. Abrir un issue en GitHub con detalles del error
