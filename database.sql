CREATE DATABASE IF NOT EXISTS arinc429
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE arinc429;

CREATE TABLE IF NOT EXISTS instruments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  minimo DECIMAL(12, 4) NOT NULL,
  maximo DECIMAL(12, 4) NOT NULL,
  label CHAR(3) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_instruments_range CHECK (minimo < maximo),
  CONSTRAINT chk_instruments_label CHECK (label REGEXP '^[0-7]{1,3}$')
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS shipments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  instrumento_id INT UNSIGNED NOT NULL,
  valor DECIMAL(12, 4) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_shipments_instrument
    FOREIGN KEY (instrumento_id) REFERENCES instruments(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_shipments_instrumento (instrumento_id)
) ENGINE=InnoDB;

INSERT INTO instruments (nombre, minimo, maximo, label)
SELECT 'Altitud', 0, 50000, '204'
WHERE NOT EXISTS (SELECT 1 FROM instruments WHERE nombre = 'Altitud');

INSERT INTO instruments (nombre, minimo, maximo, label)
SELECT 'Velocidad', 0, 600, '210'
WHERE NOT EXISTS (SELECT 1 FROM instruments WHERE nombre = 'Velocidad');

INSERT INTO shipments (instrumento_id, valor)
SELECT id, minimo + ((maximo - minimo) / 2)
FROM instruments
WHERE nombre = 'Altitud'
  AND NOT EXISTS (SELECT 1 FROM shipments WHERE instrumento_id = instruments.id);

INSERT INTO shipments (instrumento_id, valor)
SELECT id, minimo + ((maximo - minimo) / 2)
FROM instruments
WHERE nombre = 'Velocidad'
  AND NOT EXISTS (SELECT 1 FROM shipments WHERE instrumento_id = instruments.id);
