import React from 'react';
import './Ticket.css';

export default function Ticket({ venta, onCerrar }) {
  const fecha = new Date(venta.fecha);

  return (
    <div className="ticket-overlay">
      <div className="ticket-overlay__panel">
        <div className="ticket">
          <div className="ticket__paper">
            <header className="ticket__header">
              <p className="ticket__tienda">Mi Tiendita</p>
              <p className="ticket__subtitulo">Comprobante de venta</p>
            </header>

            <div className="ticket__meta">
              <div>
                <span>Folio</span>
                <strong>#{String(venta.folio).padStart(6, '0')}</strong>
              </div>
              <div>
                <span>Fecha</span>
                <strong>{fecha.toLocaleDateString('es-MX')}</strong>
              </div>
              <div>
                <span>Hora</span>
                <strong>{fecha.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</strong>
              </div>
            </div>

            <div className="ticket__divisor" aria-hidden="true" />

            <table className="ticket__tabla">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>Importe</th>
                </tr>
              </thead>
              <tbody>
                {venta.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>${(item.precio * item.cantidad).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ticket__divisor" aria-hidden="true" />

            <div className="ticket__total">
              <span>Total</span>
              <strong>${venta.total.toFixed(2)}</strong>
            </div>

            <p className="ticket__pago">Pago con {venta.metodoPago}</p>

            <p className="ticket__gracias">¡Gracias por su compra!</p>
          </div>
          <div className="ticket__perforado" aria-hidden="true" />
        </div>

        <div className="ticket-overlay__acciones">
          <button className="ticket-overlay__btn ticket-overlay__btn--secundario" onClick={onCerrar}>
            Cerrar
          </button>
          <button className="ticket-overlay__btn ticket-overlay__btn--primario" onClick={() => window.print()}>
            Imprimir ticket
          </button>
        </div>
      </div>
    </div>
  );
}
