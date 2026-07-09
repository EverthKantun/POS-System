import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import './ReporteVentas.css';

export default function ReporteVentas() {
  const [reporte, setReporte] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarReporte();
  }, []);

  async function cargarReporte() {
    setCargando(true);
    setError('');
    try {
      const data = await api.obtenerVentasHoy();
      setReporte(data);
    } catch (err) {
      setError('No se pudo obtener el reporte del día.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="reporte">
      <div className="reporte__header">
        <div>
          <h2>Reporte de ventas de hoy</h2>
          {reporte && <p className="reporte__fecha">{reporte.fecha}</p>}
        </div>
        <button className="reporte__refrescar" onClick={cargarReporte}>
          Actualizar
        </button>
      </div>

      {cargando && <p className="reporte__estado">Cargando reporte...</p>}
      {error && <p className="reporte__estado reporte__estado--error">{error}</p>}

      {reporte && !cargando && (
        <>
          <div className="reporte__resumen">
            <div className="reporte__tarjeta">
              <span>Ventas realizadas</span>
              <strong>{reporte.totalVentas}</strong>
            </div>
            <div className="reporte__tarjeta reporte__tarjeta--acento">
              <span>Total acumulado</span>
              <strong>${reporte.totalAcumulado.toFixed(2)}</strong>
            </div>
          </div>

          {reporte.ventas.length === 0 ? (
            <p className="reporte__estado">Aún no se han registrado ventas hoy.</p>
          ) : (
            <table className="reporte__tabla">
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Hora</th>
                  <th>Método de pago</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {reporte.ventas.map((venta) => (
                  <tr key={venta.id}>
                    <td>#{String(venta.id).padStart(6, '0')}</td>
                    <td>
                      {new Date(venta.fecha).toLocaleTimeString('es-MX', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="reporte__metodo">{venta.metodo_pago}</td>
                    <td className="reporte__monto">${Number(venta.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}
