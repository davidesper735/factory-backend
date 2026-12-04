# Factory System - API (back-end)

API REST hecha con Node.js y Express para gestionar **órdenes de reparación** de equipos. Tiene registro e inicio de sesión de usuarios (contraseñas cifradas con bcrypt y token JWT), y los datos se guardan en MySQL.

Además tiene una ruta pública para que el cliente consulte el estado de su equipo con su cédula y el número de orden.

El front-end que consume esta API está en otro repositorio: _(pega aquí el enlace del repo del front)_.

## Requisitos

- Node.js 20.6 o superior (usa `--env-file`)
- MySQL en funcionamiento (servicio MySQL80 o XAMPP, puerto 3306)

## Cómo ejecutarlo

1. Instalar los paquetes:
   ```
   npm install
   ```
2. Crear la base de datos: ejecutar `factory_system.sql` en DBeaver, Workbench o phpMyAdmin (crea la base `factory_system` con las tablas `usuarios` y `ordenes`, y tres órdenes de ejemplo).
3. Crear el archivo `.env` en la raíz del proyecto, copiando `.env.example`:
   ```
   DB_PASSWORD=la_clave_de_tu_mysql
   JWT_SECRET=una_frase_larga_y_secreta
   ```
4. Arrancar el servidor:
   ```
   npm start
   ```
   (o `npm run dev` para que se reinicie solo al guardar). Queda en `http://localhost:3000`.

El `.env` no se sube a git.

## Endpoints

| Método | Ruta | Acceso | Respuestas |
|--------|------|--------|------------|
| POST | `/registro` | público | 201, 400, 409 |
| POST | `/login` | público | 200 (con `token`), 400, 401 |
| GET | `/consulta?cedula=&orden=` | público (cliente) | 200, 400, 404 |
| GET | `/ordenes` (opcional `?estado=` y `?buscar=`) | token | 200, 400, 401 |
| GET | `/ordenes/:id` | token | 200, 401, 404 |
| POST | `/ordenes` | token | 201, 400, 401 |
| PUT | `/ordenes/:id` | token | 200, 400, 401, 404 |
| PATCH | `/ordenes/:id` | token | 200, 400, 401, 404 |
| DELETE | `/ordenes/:id` | token + rol admin | 204, 401, 403, 404 |

El token se envía en el encabezado `Authorization: Bearer <token>` y dura 1 hora.

Las órdenes tienen datos personales de los clientes (cédula y teléfono), por eso las rutas `GET /ordenes` también piden token. La ruta pública `/consulta` solo responde si la cédula y el número de orden coinciden, y no devuelve la cédula ni el teléfono.

### Campos de una orden

| Campo | Regla |
|-------|-------|
| `cliente` | obligatorio, máximo 100 caracteres |
| `cedula` | obligatoria, solo números (5 a 12 dígitos) |
| `telefono` | obligatorio, solo números (7 a 15 dígitos) |
| `equipo` | obligatorio, máximo 100 caracteres |
| `falla` | obligatoria, máximo 255 caracteres |
| `diagnostico` | opcional (puede ir vacío), máximo 500 caracteres |
| `estado` | `Recibido` (por defecto), `En diagnóstico`, `En reparación`, `Listo` o `Entregado` |

### Formato de los errores

Cuando los datos llegan mal, la API responde con un mensaje por cada campo:

```json
{
  "errores": {
    "cliente": "El nombre del cliente es obligatorio",
    "cedula": "La cédula debe tener solo números (de 5 a 12 dígitos)"
  }
}
```

Los demás errores (401, 403, 404, 500) responden con un solo mensaje: `{ "error": "..." }`.

## Roles

Los usuarios nuevos se crean con el rol `usuario`. Para volver administrador a alguien (necesario para borrar órdenes):

```sql
UPDATE usuarios SET rol = 'admin' WHERE email = 'correo@ejemplo.com';
```

Después, esa persona debe iniciar sesión otra vez, porque el rol va dentro del token.

## Estructura

```
proyecto-back/
├── package.json
├── .env.example          plantilla del .env
├── factory_system.sql    crea las tablas usuarios y ordenes
├── postman/              colección de Postman con las pruebas
└── src/
    ├── server.js         conecta las piezas y habilita CORS
    ├── db.js             conexión a MySQL
    ├── validaciones.js   validaciones (un error por campo)
    ├── routes/
    │   ├── auth.routes.js
    │   ├── ordenes.routes.js
    │   └── consulta.routes.js
    └── middlewares/
        └── auth.middleware.js   verificarToken y soloAdmin
```

## Pruebas con Postman

1. En Postman: **Import** y elegir `postman/factory-system.postman_collection.json`.
2. Con el servidor encendido, ejecutar **Auth → Login** (guarda el token solo).
3. Ejecutar las demás peticiones. Cada una tiene pruebas que verifican el código de estado esperado.

La petición **DELETE con admin (204)** solo da 204 después de volver admin al usuario `prueba@correo.com` (ver la sección Roles) y hacer Login otra vez.

## CORS

El servidor usa el paquete `cors`, para que la página del front (en otro puerto) pueda hacer peticiones a la API.
