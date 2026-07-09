// src/services/api.js
// Centraliza todas las llamadas HTTP al backend.

const API_URL = 'http://localhost:4000/api';

async function manejarRespuesta(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Ocurrió un error inesperado');
  }
  return data;
}

// El backend puede devolver precio/stock como string dependiendo del driver
// de MySQL. Normalizamos aquí para que el resto de la app siempre trabaje
// con números reales.
function normalizarProducto(producto) {
  return {
    ...producto,
    precio: Number(producto.precio),
    stock: Number(producto.stock),
  };
}

export const api = {
  // Productos
  async obtenerProductos(busqueda = '') {
    const query = busqueda ? `?q=${encodeURIComponent(busqueda)}` : '';
    const data = await fetch(`${API_URL}/productos${query}`).then(manejarRespuesta);
    return data.map(normalizarProducto);
  },

  crearProducto(producto) {
    return fetch(`${API_URL}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(producto),
    }).then(manejarRespuesta);
  },

  // Ventas
  registrarVenta(carrito, metodoPago) {
    return fetch(`${API_URL}/ventas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ carrito, metodoPago }),
    }).then(manejarRespuesta);
  },

  obtenerVentasHoy() {
    return fetch(`${API_URL}/ventas/hoy`).then(manejarRespuesta);
  },
};
