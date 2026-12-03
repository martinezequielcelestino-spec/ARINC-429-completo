require('dotenv').config();

const pool = require('./data/database');
const createApp = require('./app');
const SerialOutput = require('./business/serialOutput');

async function start() {
  await pool.query('SELECT 1');
  const serialOutput = new SerialOutput(process.env.SERIAL_PORT || '');
  await serialOutput.start();

  const port = Number(process.env.PORT || 3000);
  const server = createApp(serialOutput).listen(port, () => {
    console.log(`Consola ARINC-429 disponible en http://localhost:${port}`);
  });

  async function shutdown() {
    server.close(async () => {
      try {
        await serialOutput.close();
        await pool.end();
        process.exit(0);
      } catch (error) {
        console.error('Error al cerrar los recursos:', error);
        process.exit(1);
      }
    });
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('No se pudo iniciar la aplicación. Verifica MySQL y las variables de entorno.', error);
  process.exitCode = 1;
});
