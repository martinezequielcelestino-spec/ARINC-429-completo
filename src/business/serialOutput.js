const { SerialPort } = require('serialport');

class SerialOutput {
  constructor(path) {
    this.path = path;
    this.port = null;
    this.mode = 'simulado';
  }

  async start() {
    if (!this.path) {
      console.log('Puerto serial no configurado; los envíos se registrarán en modo simulado.');
      return;
    }

    try {
      const available = await SerialPort.list();
      const connected = available.find(
        (device) => device.path.toLowerCase() === this.path.toLowerCase()
      );
      if (!connected) {
        console.log(`Puerto ${this.path} no conectado; se usará el modo simulado.`);
        return;
      }

      const port = new SerialPort({ path: this.path, baudRate: Number(process.env.SERIAL_BAUD_RATE || 9600), autoOpen: false });
      port.on('error', (error) => {
        this.mode = 'simulado';
        if (this.port === port) console.error(`Error en puerto serial ${this.path}: ${error.message}`);
      });
      port.on('close', () => {
        if (this.port === port && this.mode === 'serial') {
          this.mode = 'simulado';
          console.warn(`Puerto ${this.path} desconectado; se usará el modo simulado.`);
        }
      });
      await new Promise((resolve, reject) => {
        port.open((error) => error ? reject(error) : resolve());
      });
      if (!port.isOpen) throw new Error('El puerto se cerró durante la conexión.');
      this.port = port;
      this.mode = 'serial';
      console.log(`Puerto serial ${this.path} conectado.`);
    } catch (error) {
      console.warn(`No se pudo abrir ${this.path}; se usará el modo simulado: ${error.message}`);
    }
  }

  async send(word) {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32LE(word.decimal, 0);

    if (this.mode !== 'serial' || !this.port || !this.port.isOpen) {
      console.info(`[SERIAL SIMULADO] ${word.hexadecimal} (${word.binary})`);
      return { mode: 'simulado', bytes: bytes.toString('hex') };
    }

    try {
      await new Promise((resolve, reject) => {
        this.port.write(bytes, (writeError) => {
          if (writeError) return reject(writeError);
          this.port.drain((drainError) => drainError ? reject(drainError) : resolve());
        });
      });
      return { mode: 'serial', path: this.path, bytes: bytes.toString('hex') };
    } catch (error) {
      this.mode = 'simulado';
      console.error(`Falló la transmisión por ${this.path}: ${error.message}`);
      const transmissionError = new Error(`El envío se guardó, pero falló la transmisión serial: ${error.message}`);
      transmissionError.status = 502;
      throw transmissionError;
    }
  }

  async close() {
    if (this.port && this.port.isOpen) {
      await new Promise((resolve, reject) => {
        this.port.close((error) => error ? reject(error) : resolve());
      });
    }
  }
}

module.exports = SerialOutput;
