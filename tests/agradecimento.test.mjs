import test from 'node:test';
import assert from 'node:assert/strict';
import { noPeriodoAgradecimento, noPeriodoBandeira } from '../src/app/agradecimento/periodo.ts';

test('mensagem de fim de ano só de 30/12/2026 a 05/01/2027', () => {
  assert.equal(noPeriodoAgradecimento(new Date(2026, 11, 29, 23, 59)), false);
  assert.equal(noPeriodoAgradecimento(new Date(2026, 11, 30)), true);
  assert.equal(noPeriodoAgradecimento(new Date(2027, 0, 5, 23, 59)), true);
  assert.equal(noPeriodoAgradecimento(new Date(2027, 0, 6)), false);
});

test('bandeira Feliz 2027 só de 01/01 a 05/01/2027', () => {
  assert.equal(noPeriodoBandeira(new Date(2026, 11, 31, 23, 59)), false);
  assert.equal(noPeriodoBandeira(new Date(2027, 0, 1)), true);
  assert.equal(noPeriodoBandeira(new Date(2027, 0, 5, 23, 59)), true);
  assert.equal(noPeriodoBandeira(new Date(2027, 0, 6)), false);
});
