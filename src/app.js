const path = require('path');
const express = require('express');
const instrumentRoutes = require('./presentation/instrumentRoutes');
const shipmentRoutes = require('./presentation/shipmentRoutes');

function createApp(serialOutput) {
  const app = express();
  app.locals.serialOutput = serialOutput;
  app.use(express.json({ limit: '32kb' }));

  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
  });
  app.get('/api/status', (req, res) => {
    res.json({ serial: serialOutput.mode, puerto: serialOutput.path || null });
  });
  app.use('/api/instruments', instrumentRoutes);
  app.use('/api/shipments', shipmentRoutes);
  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status || (error.type === 'entity.parse.failed' ? 400 : 500);
    if (status >= 500) console.error(error);
    res.status(status).json({
      error: status === 500 ? 'Error interno del servidor.' : error.message
    });
  });

  return app;
}

module.exports = createApp;
