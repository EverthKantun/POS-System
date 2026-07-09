// src/routes/ventas.routes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/ventas.controller');

// IMPORTANTE: /hoy debe declararse antes de /:id para que Express no
// interprete "hoy" como un parámetro :id.
router.get('/hoy', controller.ventasHoy);
router.get('/:id', controller.obtenerVenta);
router.post('/', controller.registrarVenta);

module.exports = router;
