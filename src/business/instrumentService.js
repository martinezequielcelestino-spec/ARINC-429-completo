const repository = require('../data/instrumentRepository');

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validId(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
    throw httpError(400, 'El identificador debe ser un entero positivo.');
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw httpError(400, 'El identificador debe ser un entero positivo.');
  return id;
}

function numericValue(value, field) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
    throw httpError(400, `${field} debe ser numérico.`);
  }
  const number = Number(value);
  if (!Number.isFinite(number)) throw httpError(400, `${field} debe ser numérico.`);
  return number;
}

function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw httpError(400, 'Se esperaba un objeto de instrumento.');
  }
  const nombre = typeof input.nombre === 'string' ? input.nombre.trim() : '';
  const minimo = numericValue(input.minimo, 'El mínimo');
  const maximo = numericValue(input.maximo, 'El máximo');
  const label = typeof input.label === 'string' ? input.label.trim() : '';

  if (!nombre || nombre.length > 120) throw httpError(400, 'El nombre es obligatorio y debe tener hasta 120 caracteres.');
  if (!Number.isFinite(minimo) || !Number.isFinite(maximo) || minimo >= maximo) {
    throw httpError(400, 'El rango debe contener valores numéricos con mínimo menor que máximo.');
  }
  if (!/^[0-7]{1,3}$/.test(label) || Number.parseInt(label, 8) > 255) {
    throw httpError(400, 'El label debe ser octal, de 1 a 3 dígitos, y no superar 377.');
  }
  return { nombre, minimo, maximo, label: label.padStart(3, '0') };
}

async function list() {
  return repository.list();
}

async function create(input) {
  return repository.create(validate(input));
}

async function update(idValue, input) {
  const id = validId(idValue);
  const instrument = validate(input);
  const current = await repository.findById(id);
  if (!current) throw httpError(404, 'No se encontró el instrumento.');
  const rangeChanged = instrument.minimo !== current.minimo || instrument.maximo !== current.maximo;
  if (rangeChanged && await repository.hasShipmentsOutsideRange(id, instrument.minimo, instrument.maximo)) {
    throw httpError(409, 'El nuevo rango dejaría envíos existentes fuera de los límites.');
  }
  const result = await repository.update(id, instrument);
  if (!result) throw httpError(404, 'No se encontró el instrumento.');
  return result;
}

async function remove(idValue) {
  try {
    const removed = await repository.remove(validId(idValue));
    if (!removed) throw httpError(404, 'No se encontró el instrumento.');
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw httpError(409, 'No se puede eliminar el instrumento porque tiene envíos asociados.');
    }
    throw error;
  }
}

module.exports = { list, create, update, remove, validId, httpError };
