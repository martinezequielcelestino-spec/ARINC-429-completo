const express = require('express');
const service = require('../business/instrumentService');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try { res.json(await service.list()); } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try { res.status(201).json(await service.create(req.body)); } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try { res.json(await service.update(req.params.id, req.body)); } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try { await service.remove(req.params.id); res.status(204).end(); } catch (error) { next(error); }
});

module.exports = router;
