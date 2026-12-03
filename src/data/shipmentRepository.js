const pool = require('./database');

const joinedColumns = `
  s.id, s.instrumento_id, s.valor, s.created_at,
  i.nombre AS instrumento_nombre, i.minimo, i.maximo, i.label
`;

async function list() {
  const [rows] = await pool.query(`
    SELECT ${joinedColumns}
    FROM shipments s
    JOIN instruments i ON i.id = s.instrumento_id
    ORDER BY s.id DESC
  `);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(`
    SELECT ${joinedColumns}
    FROM shipments s
    JOIN instruments i ON i.id = s.instrumento_id
    WHERE s.id = ?
  `, [id]);
  return rows[0] || null;
}

async function create(shipment) {
  const [result] = await pool.execute(
    'INSERT INTO shipments (instrumento_id, valor) VALUES (?, ?)',
    [shipment.instrumento_id, shipment.valor]
  );
  return findById(result.insertId);
}

async function update(id, shipment) {
  const [result] = await pool.execute(
    'UPDATE shipments SET instrumento_id = ?, valor = ? WHERE id = ?',
    [shipment.instrumento_id, shipment.valor, id]
  );
  return result.affectedRows ? findById(id) : null;
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM shipments WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { list, findById, create, update, remove };
