const instruments = require('../data/instrumentRepository');
const shipments = require('../data/shipmentRepository');
const { encode } = require('./arinc429');
const { validId, httpError } = require('./instrumentService');

function validateValue(value, instrument) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
    throw httpError(400, 'El valor debe ser numérico.');
  }
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) throw httpError(400, 'El valor debe ser numérico.');
  if (numericValue < instrument.minimo || numericValue > instrument.maximo) {
    throw httpError(400, `El valor debe estar entre ${instrument.minimo} y ${instrument.maximo}.`);
  }
  return numericValue;
}

async function validateInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw httpError(400, 'Se esperaba un objeto de envío.');
  }
  const instrumentoId = validId(input.instrumento_id);
  const instrument = await instruments.findById(instrumentoId);
  if (!instrument) throw httpError(400, 'El instrumento seleccionado no existe.');
  return {
    instrumento_id: instrumentoId,
    valor: validateValue(input.valor, instrument)
  };
}

function withWord(shipment) {
  return {
    ...shipment,
    palabra: encode({
      label: shipment.label,
      valor: shipment.valor,
      minimo: shipment.minimo,
      maximo: shipment.maximo
    })
  };
}

async function list() {
  return (await shipments.list()).map(withWord);
}

async function create(input) {
  return withWord(await shipments.create(await validateInput(input)));
}

async function update(idValue, input) {
  const id = validId(idValue);
  const shipment = await shipments.update(id, await validateInput(input));
  if (!shipment) throw httpError(404, 'No se encontró el envío.');
  return withWord(shipment);
}

async function remove(idValue) {
  const removed = await shipments.remove(validId(idValue));
  if (!removed) throw httpError(404, 'No se encontró el envío.');
}

module.exports = { list, create, update, remove, validateValue, withWord };
