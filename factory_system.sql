SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS factory_system
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE factory_system;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS ordenes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente VARCHAR(100) NOT NULL,
  cedula VARCHAR(20) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  equipo VARCHAR(100) NOT NULL,
  falla VARCHAR(255) NOT NULL,
  diagnostico VARCHAR(500) NOT NULL DEFAULT '',
  estado VARCHAR(20) NOT NULL DEFAULT 'Recibido',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Órdenes de ejemplo (ejecuta esta parte una sola vez)
INSERT INTO ordenes (cliente, cedula, telefono, equipo, falla, diagnostico, estado)
VALUES
  ('Laura Gómez', '1065432100', '3001234567', 'Portátil HP Pavilion', 'No enciende', 'Fuente de poder dañada', 'En reparación'),
  ('Carlos Pérez', '77123456', '3109876543', 'Celular Samsung A32', 'Pantalla rota', '', 'Recibido'),
  ('Marta Ruiz', '49876543', '3205551122', 'Consola PlayStation 4', 'Se sobrecalienta', 'Limpieza y cambio de pasta térmica', 'Listo');

-- Para volver administrador a un usuario (cambia el email):
-- UPDATE usuarios SET rol = 'admin' WHERE email = 'tu@correo.com';
