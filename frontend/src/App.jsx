import React, { useState } from 'react';
import Catalogo from './components/Catalogo.jsx';
import Carrito from './components/Carrito.jsx';
import Ticket from './components/Ticket.jsx';
import ReporteVentas from './components/ReporteVentas.jsx';
import { api } from './services/api.js';
import './App.css';

export default function App() {
  const [vista, setVista] = useState('caja'); // 'caja' | 'reporte'
  const [carrito, setCarrito] = useState([]); // [{ id, nombre, precio, stock, cantidad }]
  const [ventaConfirmada, setVentaConfirmada] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  function agregarAlCarrito(producto) {
    setError('');
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);

      if (existente) {
        if (existente.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }

      if (producto.stock <= 0) return prev;

      return [...prev, { ...producto, cantidad: 1 }];
    });
  }

  function cambiarCantidad(id, delta) {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nuevaCantidad = item.cantidad + delta;
          if (nuevaCantidad > item.stock) return item;
          return { ...item, cantidad: nuevaCantidad };
        })
        .filter((item) => item.cantidad > 0)
    );
  }

  function quitarDelCarrito(id) {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  }

  async function confirmarVenta(metodoPago) {
    if (carrito.length === 0) return;
    setProcesando(true);
    setError('');
    try {
      const resultado = await api.registrarVenta(carrito, metodoPago);
      setVentaConfirmada({
        folio: resultado.venta.id,
        fecha: resultado.venta.fecha,
        metodoPago: resultado.venta.metodo_pago,
        items: carrito,
        total: resultado.total,
      });
      setCarrito([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <span className="app-brand__mark">POS</span>
          <h1>Punto de Venta</h1>
        </div>
        <nav className="app-nav">
          <button
            className={vista === 'caja' ? 'app-nav__btn app-nav__btn--activo' : 'app-nav__btn'}
            onClick={() => setVista('caja')}
          >
            Caja
          </button>
          <button
            className={vista === 'reporte' ? 'app-nav__btn app-nav__btn--activo' : 'app-nav__btn'}
            onClick={() => setVista('reporte')}
          >
            Reporte del día
          </button>
        </nav>
      </header>

      {vista === 'caja' ? (
        <main className="pos-layout">
          <Catalogo onAgregar={agregarAlCarrito} />
          <Carrito
            items={carrito}
            error={error}
            procesando={procesando}
            onCambiarCantidad={cambiarCantidad}
            onQuitar={quitarDelCarrito}
            onConfirmar={confirmarVenta}
          />
        </main>
      ) : (
        <main className="reporte-layout">
          <ReporteVentas />
        </main>
      )}

      {ventaConfirmada && (
        <Ticket venta={ventaConfirmada} onCerrar={() => setVentaConfirmada(null)} />
      )}
    </div>
  );
}
