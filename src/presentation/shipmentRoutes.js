const express = require('express');
const service = require('../business/shipmentService');
const { encode } = require('../business/arinc429');

const router = express.Router();

function transmit(shipment, serialOutput) {
  const word = shipment.palabra || encode({
    label: shipment.label,
    valor: shipment.valor,
    minimo: shipment.minimo,
    maximo: shipment.maximo
  });
  return serialOutput.send(word);
}

router.get('/', async (req, res, next) => {
  try { res.json(await service.list()); } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const shipment = await service.create(req.body);
    const salida = await transmit(shipment, req.app.locals.serialOutput);
    res.status(201).json({ ...shipment, salida });
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const shipment = await service.update(req.params.id, req.body);
    const salida = await transmit(shipment, req.app.locals.serialOutput);
    res.json({ ...shipment, salida });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try { await service.remove(req.params.id); res.status(204).end(); } catch (error) { next(error); }
});

module.exports = router;
