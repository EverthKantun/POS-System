import React, { useMemo, useState } from 'react';
import './Carrito.css';

const METODOS_PAGO = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'transferencia', label: 'Transferencia' },
];

export default function Carrito({ items, error, procesando, onCambiarCantidad, onQuitar, onConfirmar }) {
  const [metodoPago, setMetodoPago] = useState('efectivo');

  const total = useMemo(
    () => items.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [items]
  );

  return (
    <aside className="carrito">
      <h2>Venta actual</h2>

      {items.length === 0 ? (
        <p className="carrito__vacio">
          Agrega productos del catálogo para comenzar una venta.
        </p>
      ) : (
        <ul className="carrito__lista">
          {items.map((item) => (
            <li key={item.id} className="carrito__item">
              <div className="carrito__item-info">
                <p className="carrito__item-nombre">{item.nombre}</p>
                <span className="carrito__item-precio">
                  ${Number(item.precio).toFixed(2)} c/u
                </span>
              </div>

              <div className="carrito__item-controles">
                <button
                  className="carrito__stepper-btn"
                  onClick={() => onCambiarCantidad(item.id, -1)}
                  aria-label={`Quitar una unidad de ${item.nombre}`}
                >
                  −
                </button>
                <span className="carrito__cantidad">{item.cantidad}</span>
                <button
                  className="carrito__stepper-btn"
                  onClick={() => onCambiarCantidad(item.id, 1)}
                  disabled={item.cantidad >= item.stock}
                  aria-label={`Agregar una unidad de ${item.nombre}`}
                >
                  +
                </button>
              </div>

              <span className="carrito__item-subtotal">
                ${(item.precio * item.cantidad).toFixed(2)}
              </span>

              <button
                className="carrito__quitar"
                onClick={() => onQuitar(item.id)}
                aria-label={`Quitar ${item.nombre} del carrito`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="carrito__metodo-pago">
        <span>Método de pago</span>
        <div className="carrito__metodo-opciones">
          {METODOS_PAGO.map((metodo) => (
            <button
              key={metodo.value}
              className={
                metodoPago === metodo.value
                  ? 'carrito__metodo-btn carrito__metodo-btn--activo'
                  : 'carrito__metodo-btn'
              }
              onClick={() => setMetodoPago(metodo.value)}
            >
              {metodo.label}
            </button>
          ))}
        </div>
      </div>

      <div className="carrito__total">
        <span>Total</span>
        <span className="carrito__total-valor">${total.toFixed(2)}</span>
      </div>

      {error && <p className="carrito__error">{error}</p>}

      <button
        className="carrito__confirmar"
        disabled={items.length === 0 || procesando}
        onClick={() => onConfirmar(metodoPago)}
      >
        {procesando ? 'Procesando venta...' : 'Confirmar venta'}
      </button>
    </aside>
  );
}
