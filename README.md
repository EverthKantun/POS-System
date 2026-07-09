# Sistema de Punto de Venta (POS)

Aplicación fullstack para el registro de ventas de un comercio pequeño: catálogo de
productos, carrito de venta, registro transaccional con actualización de inventario,
ticket imprimible y reporte de ventas del día.

- **Backend:** Node.js + Express + MySQL (mysql2/promise)
- **Frontend:** React (Vite)

## 1. Requisitos previos

- Node.js 18 o superior
- MySQL o MariaDB corriendo localmente

## 2. Base de datos

1. Entra a tu cliente de MySQL (consola, MySQL Workbench, TablePlus, etc.).
2. Ejecuta el script `backend/database.sql`. Esto crea la base `pos_db`, sus tablas
   y 10 productos de prueba (más una venta de ejemplo para probar el reporte):

   ```bash
   mysql -u root -p < backend/database.sql
   ```

## 3. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `.env` con tus credenciales reales de MySQL:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=pos_db
PORT=4000
```

Levanta el servidor:

```bash
npm run dev      # con recarga automática (nodemon)
# o
npm start        # ejecución simple con node
```

Verifica que responde correctamente:

```bash
curl http://localhost:4000/api/health
# {"estado":"OK","mensaje":"API del POS funcionando correctamente"}
```

### Endpoints disponibles

| Método | Ruta                  | Descripción                                |
|--------|-----------------------|---------------------------------------------|
| GET    | /api/health            | Estado del servidor                        |
| GET    | /api/productos          | Lista productos activos (`?q=` para buscar)|
| GET    | /api/productos/:id      | Obtiene un producto                        |
| POST   | /api/productos          | Crea un producto                           |
| PUT    | /api/productos/:id      | Actualiza un producto                      |
| DELETE | /api/productos/:id      | Desactiva un producto (borrado lógico)     |
| POST   | /api/ventas             | Registra una venta (transacción + stock)   |
| GET    | /api/ventas/hoy         | Reporte de ventas del día                  |
| GET    | /api/ventas/:id         | Detalle de una venta puntual               |

**Ejemplo de body para `POST /api/ventas`:**

```json
{
  "carrito": [
    { "id": 1, "nombre": "Coca-Cola 600ml", "precio": 18.00, "cantidad": 2 },
    { "id": 9, "nombre": "Jabón Zote barra", "precio": 15.00, "cantidad": 1 }
  ],
  "metodoPago": "efectivo"
}
```

## 4. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. El frontend está configurado para consumir el backend
en `http://localhost:4000/api` (ver `frontend/src/services/api.js`); si cambias el
puerto del backend, actualiza esa constante.

## 5. Flujo de uso

1. **Caja:** busca un producto y da clic para agregarlo al carrito.
2. Ajusta cantidades con los botones `+` / `−` (respeta el stock disponible).
3. Elige el método de pago y presiona **Confirmar venta**. Esto registra la venta
   en la base de datos dentro de una transacción y descuenta el stock.
4. Se muestra el **ticket** de la venta; puedes imprimirlo con el botón correspondiente.
5. En la pestaña **Reporte del día** puedes ver todas las ventas registradas hoy y
   el total acumulado, con un botón para actualizar la información.

## 6. Estructura del proyecto

```
punto-de-venta/
├── backend/
│   ├── database.sql
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── config/db.js
│       ├── controllers/
│       │   ├── productos.controller.js
│       │   └── ventas.controller.js
│       ├── routes/
│       │   ├── productos.routes.js
│       │   └── ventas.routes.js
│       └── app.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx / App.css
        ├── index.css
        ├── services/api.js
        └── components/
            ├── Catalogo.jsx / .css
            ├── Carrito.jsx / .css
            ├── Ticket.jsx / .css
            └── ReporteVentas.jsx / .css
```

## 7. Notas y siguientes pasos

Este proyecto cubre los pasos 1 al 8 del ejercicio guiado (base de datos, API REST,
catálogo, carrito, transacción de venta, ticket imprimible y reporte del día). El
paso 9 queda como retos opcionales para extender el proyecto:

- Autenticación con JWT y roles (la tabla `usuarios` ya está creada en `database.sql`).
- Panel de administración para altas de productos y categorías.
- Corte de caja (efectivo esperado vs. reportado).
- Métodos de pago mixtos en una misma venta.
- Ticket como PDF descargable.
- Dashboard con gráficas (Chart.js / Recharts).
