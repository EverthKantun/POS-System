import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import './Catalogo.css';

export default function Catalogo({ onAgregar }) {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarProductos();
  }, []);

  async function cargarProductos() {
    setCargando(true);
    setError('');
    try {
      const data = await api.obtenerProductos();
      setProductos(data);
    } catch (err) {
      setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.');
    } finally {
      setCargando(false);
    }
  }

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return productos;
    return productos.filter((p) => p.nombre.toLowerCase().includes(termino));
  }, [productos, busqueda]);

  return (
    <section className="catalogo">
      <div className="catalogo__header">
        <h2>Catálogo</h2>
        <div className="catalogo__buscador">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.4" />
            <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Buscar producto por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {cargando && <p className="catalogo__estado">Cargando productos...</p>}
      {error && <p className="catalogo__estado catalogo__estado--error">{error}</p>}

      {!cargando && !error && productosFiltrados.length === 0 && (
        <p className="catalogo__estado">No se encontraron productos para "{busqueda}".</p>
      )}

      <div className="catalogo__grid">
        {productosFiltrados.map((producto) => (
          <button
            key={producto.id}
            className="producto-card"
            onClick={() => onAgregar(producto)}
            disabled={producto.stock <= 0}
          >
            <div className="producto-card__top">
              <span className="producto-card__categoria">{producto.categoria || 'General'}</span>
              {producto.stock <= 5 && producto.stock > 0 && (
                <span className="producto-card__stock-bajo">Quedan {producto.stock}</span>
              )}
              {producto.stock <= 0 && <span className="producto-card__agotado">Agotado</span>}
            </div>
            <p className="producto-card__nombre">{producto.nombre}</p>
            <div className="producto-card__footer">
              <span className="producto-card__precio">${Number(producto.precio).toFixed(2)}</span>
              <span className="producto-card__agregar" aria-hidden="true">+</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
