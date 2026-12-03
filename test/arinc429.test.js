const test = require('node:test');
const assert = require('node:assert/strict');
const { encode } = require('../src/business/arinc429');

const instrument = { label: '204', minimo: 0, maximo: 100 };

test('encodes the configured octal label in reversed wire-bit order', () => {
  const word = encode({ ...instrument, valor: 50 });
  assert.equal(word.fields.label.value, '204');
  assert.equal(word.fields.label.bits, '00100001');
});

test('scales the range to signed 19-bit data and produces an odd-parity word', () => {
  for (const [valor, expectedData] of [[0, -(2 ** 18)], [50, 0], [100, (2 ** 18) - 1]]) {
    const word = encode({ ...instrument, valor });
    assert.equal(word.binary.length, 32);
    assert.equal(word.fields.data.value, expectedData);
    assert.equal([...word.binary].filter((bit) => bit === '1').length % 2, 1);
    assert.equal(word.decimal, Number(BigInt(word.hexadecimal)));
  }
});
