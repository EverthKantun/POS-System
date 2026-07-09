// src/controllers/ventas.controller.js
const pool = require('../config/db');

// POST /api/ventas
// Body esperado: { carrito: [{ id, nombre, precio, cantidad }], metodoPago }
// Registra la venta y su detalle, y descuenta el stock, todo en una transacción.
async function registrarVenta(req, res) {
  const { carrito, metodoPago } = req.body;

  if (!Array.isArray(carrito) || carrito.length === 0) {
    return res.status(400).json({ error: 'El carrito no puede estar vacío' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Verificar stock disponible y bloquear las filas involucradas
    for (const item of carrito) {
      const [rows] = await conn.query(
        'SELECT id, nombre, precio, stock FROM productos WHERE id = ? FOR UPDATE',
        [item.id]
      );

      if (rows.length === 0) {
        throw new Error(`El producto con id ${item.id} no existe`);
      }
      if (rows[0].stock < item.cantidad) {
        throw new Error(`Stock insuficiente para "${rows[0].nombre}" (disponible: ${rows[0].stock})`);
      }
    }

    const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    const [ventaResult] = await conn.query(
      'INSERT INTO ventas (total, metodo_pago) VALUES (?, ?)',
      [total, metodoPago || 'efectivo']
    );
    const ventaId = ventaResult.insertId;

    for (const item of carrito) {
      const subtotal = item.precio * item.cantidad;
      await conn.query(
        `INSERT INTO venta_detalle
         (venta_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [ventaId, item.id, item.cantidad, item.precio, subtotal]
      );

      await conn.query(
        'UPDATE productos SET stock = stock - ? WHERE id = ?',
        [item.cantidad, item.id]
      );
    }

    await conn.commit();

    const [ventaRows] = await pool.query('SELECT * FROM ventas WHERE id = ?', [ventaId]);

    res.status(201).json({
      venta: ventaRows[0],
      detalle: carrito,
      total,
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(400).json({ error: err.message || 'Error al registrar la venta' });
  } finally {
    conn.release();
  }
}

// GET /api/ventas/hoy
// Devuelve las ventas del día actual y su total acumulado.
async function ventasHoy(req, res) {
  try {
    const [ventas] = await pool.query(
      `SELECT id, fecha, total, metodo_pago
       FROM ventas
       WHERE DATE(fecha) = CURDATE()
       ORDER BY fecha DESC`
    );

    const [[{ acumulado }]] = await pool.query(
      `SELECT COALESCE(SUM(total), 0) AS acumulado
       FROM ventas
       WHERE DATE(fecha) = CURDATE()`
    );

    res.json({
      fecha: new Date().toISOString().slice(0, 10),
      ventas,
      totalVentas: ventas.length,
      totalAcumulado: Number(acumulado),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener el reporte del día' });
  }
}

// GET /api/ventas/:id  (detalle de una venta puntual, útil para reimprimir ticket)
async function obtenerVenta(req, res) {
  try {
    const { id } = req.params;

    const [ventaRows] = await pool.query('SELECT * FROM ventas WHERE id = ?', [id]);
    if (ventaRows.length === 0) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    const [detalleRows] = await pool.query(
      `SELECT vd.*, p.nombre
       FROM venta_detalle vd
       JOIN productos p ON p.id = vd.producto_id
       WHERE vd.venta_id = ?`,
      [id]
    );

    res.json({ venta: ventaRows[0], detalle: detalleRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener la venta' });
  }
}

module.exports = { registrarVenta, ventasHoy, obtenerVenta };
