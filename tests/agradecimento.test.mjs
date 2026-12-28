import test from 'node:test';
import assert from 'node:assert/strict';
import { noPeriodoAgradecimento } from '../src/app/agradecimento/periodo.ts';

test('mensagem de fim de ano só de 30/12/2026 a 05/01/2027', () => {
  assert.equal(noPeriodoAgradecimento(new Date(2026, 11, 29, 23, 59)), false);
  assert.equal(noPeriodoAgradecimento(new Date(2026, 11, 30)), true);
  assert.equal(noPeriodoAgradecimento(new Date(2027, 0, 5, 23, 59)), true);
  assert.equal(noPeriodoAgradecimento(new Date(2027, 0, 6)), false);
});
