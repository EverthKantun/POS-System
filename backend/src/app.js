// src/app.js
const express = require('express');
const cors = require('cors');

const productosRoutes = require('./routes/productos.routes');
const ventasRoutes = require('./routes/ventas.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ estado: 'OK', mensaje: 'API del POS funcionando correctamente' });
});

app.use('/api/productos', productosRoutes);
app.use('/api/ventas', ventasRoutes);

// Manejador de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

module.exports = app;
