const DATA_MIN = -(2 ** 18);
const DATA_MAX = (2 ** 18) - 1;

function reverseByte(value) {
  let reversed = 0;
  for (let bit = 0; bit < 8; bit += 1) {
    reversed = (reversed << 1) | ((value >> bit) & 1);
  }
  return reversed;
}

function countOnes(value) {
  let count = 0;
  while (value > 0n) {
    count += Number(value & 1n);
    value >>= 1n;
  }
  return count;
}

function encode({ label, valor, minimo, maximo, sdi = 0, ssm = 0 }) {
  const labelValue = Number.parseInt(label, 8);
  const reversedLabel = reverseByte(labelValue);
  const scaledData = Math.round(
    ((valor - minimo) / (maximo - minimo)) * (DATA_MAX - DATA_MIN) + DATA_MIN
  );
  const data = Object.is(scaledData, -0) ? 0 : scaledData;
  const encodedData = data & 0x7ffff;

  let word = BigInt(reversedLabel);
  word |= BigInt(sdi) << 8n;
  word |= BigInt(encodedData) << 10n;
  word |= BigInt(ssm) << 29n;
  const parity = countOnes(word) % 2 === 0 ? 1 : 0;
  word |= BigInt(parity) << 31n;

  const binary = word.toString(2).padStart(32, '0');
  return {
    binary,
    hexadecimal: `0x${word.toString(16).toUpperCase().padStart(8, '0')}`,
    decimal: Number(word),
    fields: {
      label: { value: label.padStart(3, '0'), bits: binary.slice(24, 32) },
      sdi: { value: sdi, bits: binary.slice(22, 24) },
      data: { value: data, bits: binary.slice(3, 22) },
      ssm: { value: ssm, bits: binary.slice(1, 3) },
      parity: { value: parity, bits: binary.slice(0, 1), odd: true }
    }
  };
}

module.exports = { encode };
