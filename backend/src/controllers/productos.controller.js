// src/controllers/productos.controller.js
const pool = require('../config/db');

// GET /api/productos
// Lista todos los productos activos, con búsqueda opcional por nombre (?q=)
async function listar(req, res) {
  try {
    const { q } = req.query;
    let sql = 'SELECT * FROM productos WHERE activo = TRUE';
    const params = [];

    if (q) {
      sql += ' AND nombre LIKE ?';
      params.push(`%${q}%`);
    }

    sql += ' ORDER BY nombre ASC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener los productos' });
  }
}

// GET /api/productos/:id
async function obtener(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener el producto' });
  }
}

// POST /api/productos
async function crear(req, res) {
  try {
    const { nombre, precio, stock, categoria } = req.body;

    if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }
    if (precio === undefined || isNaN(Number(precio)) || Number(precio) < 0) {
      return res.status(400).json({ error: 'El precio debe ser un número válido' });
    }
    if (stock === undefined || isNaN(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ error: 'El stock debe ser un número válido' });
    }

    const [result] = await pool.query(
      'INSERT INTO productos (nombre, precio, stock, categoria, activo) VALUES (?, ?, ?, ?, TRUE)',
      [nombre.trim(), Number(precio), Number(stock), categoria || null]
    );

    const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear el producto' });
  }
}

// PUT /api/productos/:id
async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { nombre, precio, stock, categoria } = req.body;

    if (precio !== undefined && (isNaN(Number(precio)) || Number(precio) < 0)) {
      return res.status(400).json({ error: 'El precio debe ser un número válido' });
    }
    if (stock !== undefined && (isNaN(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ error: 'El stock debe ser un número válido' });
    }

    const [existente] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
    if (existente.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const actual = existente[0];
    await pool.query(
      'UPDATE productos SET nombre = ?, precio = ?, stock = ?, categoria = ? WHERE id = ?',
      [
        nombre ?? actual.nombre,
        precio !== undefined ? Number(precio) : actual.precio,
        stock !== undefined ? Number(stock) : actual.stock,
        categoria ?? actual.categoria,
        id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar el producto' });
  }
}

// DELETE /api/productos/:id  (borrado lógico)
async function eliminar(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('UPDATE productos SET activo = FALSE WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ mensaje: 'Producto desactivado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar el producto' });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
