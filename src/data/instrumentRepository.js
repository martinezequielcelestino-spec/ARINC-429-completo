const pool = require('./database');

async function list() {
  const [rows] = await pool.query(
    'SELECT id, nombre, minimo, maximo, label FROM instruments ORDER BY id'
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, nombre, minimo, maximo, label FROM instruments WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function create(instrument) {
  const [result] = await pool.execute(
    'INSERT INTO instruments (nombre, minimo, maximo, label) VALUES (?, ?, ?, ?)',
    [instrument.nombre, instrument.minimo, instrument.maximo, instrument.label]
  );
  return findById(result.insertId);
}

async function update(id, instrument) {
  const [result] = await pool.execute(
    'UPDATE instruments SET nombre = ?, minimo = ?, maximo = ?, label = ? WHERE id = ?',
    [instrument.nombre, instrument.minimo, instrument.maximo, instrument.label, id]
  );
  return result.affectedRows ? findById(id) : null;
}

async function hasShipmentsOutsideRange(id, minimo, maximo) {
  const [rows] = await pool.execute(
    'SELECT 1 FROM shipments WHERE instrumento_id = ? AND (valor < ? OR valor > ?) LIMIT 1',
    [id, minimo, maximo]
  );
  return rows.length > 0;
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM instruments WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { list, findById, create, update, hasShipmentsOutsideRange, remove };
