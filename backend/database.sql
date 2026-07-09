-- =============================================
--  Base de datos: pos_db
--  Sistema de Punto de Venta (POS)
-- =============================================

CREATE DATABASE IF NOT EXISTS pos_db CHARACTER SET utf8mb4;
USE pos_db;

-- -------------------------------------------
-- Tabla: productos
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  categoria VARCHAR(50),
  activo BOOLEAN DEFAULT TRUE
);

-- -------------------------------------------
-- Tabla: ventas
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS ventas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(10,2) NOT NULL,
  metodo_pago VARCHAR(20) DEFAULT 'efectivo'
);

-- -------------------------------------------
-- Tabla: venta_detalle
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS venta_detalle (
  id INT AUTO_INCREMENT PRIMARY KEY,
  venta_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (venta_id) REFERENCES ventas(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- -------------------------------------------
-- Tabla: usuarios (opcional, para el reto de JWT/roles)
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('cajero', 'administrador') DEFAULT 'cajero'
);

-- -------------------------------------------
-- Datos de prueba: productos
-- -------------------------------------------
INSERT INTO productos (nombre, precio, stock, categoria, activo) VALUES
  ('Coca-Cola 600ml',        18.00, 50, 'Bebidas',    TRUE),
  ('Agua natural 1L',        12.00, 80, 'Bebidas',    TRUE),
  ('Sabritas Original 45g',  17.50, 40, 'Botanas',    TRUE),
  ('Doritos Nacho 62g',      19.00, 35, 'Botanas',    TRUE),
  ('Pan Bimbo Blanco',       42.00, 20, 'Panadería',  TRUE),
  ('Leche Lala 1L',          26.50, 30, 'Lácteos',    TRUE),
  ('Huevo San Juan 12 pz',   38.00, 25, 'Lácteos',    TRUE),
  ('Café Nescafé 100g',      85.00, 15, 'Despensa',   TRUE),
  ('Jabón Zote barra',       15.00, 60, 'Limpieza',   TRUE),
  ('Papel higiénico 4pz',    45.00, 22, 'Limpieza',   TRUE);

-- -------------------------------------------
-- Venta de prueba (opcional, para validar reportes)
-- -------------------------------------------
INSERT INTO ventas (total, metodo_pago) VALUES (47.50, 'efectivo');
SET @venta_id = LAST_INSERT_ID();

INSERT INTO venta_detalle (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES
  (@venta_id, 1, 1, 18.00, 18.00),
  (@venta_id, 3, 1, 17.50, 17.50),
  (@venta_id, 9, 1, 15.00, 15.00);

UPDATE productos SET stock = stock - 1 WHERE id IN (1, 3, 9);
