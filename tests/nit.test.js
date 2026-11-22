import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularDV, partesNIT, validarNIT, formatearNIT, validarCedula, formatearCedula, NIT_MAX_DIGITOS,
} from '../src/index.js';

// NIT públicos de entidades conocidas, tal como aparecen en sus facturas y en el RUT.
const REALES = [
  ['800197268', 4, 'DIAN'],
  ['890903938', 8, 'Bancolombia'],
  ['899999068', 1, 'Ecopetrol'],
  ['860034313', 7, 'Davivienda'],
];

test('calcula el DV de NIT reales', () => {
  for (const [numero, dv, quien] of REALES) assert.equal(calcularDV(numero), dv, quien);
});

test('casos borde del módulo 11: residuo 0 y residuo 1', () => {
  // 15 → 5·3 + 1·7 = 22, residuo 0 → DV 0
  assert.equal(calcularDV('15'), 0);
  // 4 → 4·3 = 12, residuo 1 → DV 1
  assert.equal(calcularDV('4'), 1);
  // 1 → 3, residuo 3 → DV 8
  assert.equal(calcularDV('1'), 8);
});

test('acepta puntos, espacios, comas, número y el prefijo NIT', () => {
  for (const v of ['800197268', '800.197.268', '800 197 268', '800,197,268', 800197268, 'NIT 800.197.268', 'nit. 800197268']) {
    assert.equal(calcularDV(v), 4, String(v));
  }
});

test('rechaza lo que no es un NIT', () => {
  for (const v of ['', 'abc', '80.0197268', '0800197268', '800-197-268', '12a45', -5, 1.5, null, undefined]) {
    assert.throws(() => calcularDV(v), TypeError, String(v));
  }
  assert.throws(() => calcularDV('1'.repeat(NIT_MAX_DIGITOS + 1)), RangeError);
  assert.equal(calcularDV('1'.repeat(NIT_MAX_DIGITOS)) >= 0, true);
});

test('partesNIT separa con o sin guion', () => {
  assert.deepEqual(partesNIT('800.197.268-4'), { numero: '800197268', dv: 4, dvCorrecto: 4, valido: true });
  assert.deepEqual(partesNIT('8001972684'), { numero: '800197268', dv: 4, dvCorrecto: 4, valido: true });
  assert.deepEqual(partesNIT('800197268 - 5'), { numero: '800197268', dv: 5, dvCorrecto: 4, valido: false });
  assert.deepEqual(partesNIT(8001972684), { numero: '800197268', dv: 4, dvCorrecto: 4, valido: true });
  assert.throws(() => partesNIT('8'), TypeError);
  assert.throws(() => partesNIT('800197268-45'), TypeError);
});

test('validarNIT', () => {
  for (const [numero, dv] of REALES) {
    assert.equal(validarNIT(`${numero}-${dv}`), true);
    assert.equal(validarNIT(`${numero}-${(dv + 1) % 10}`), false);
  }
  for (const v of ['', 'hola', null, '800197268-', '-4']) assert.equal(validarNIT(v), false, String(v));
});

test('formatearNIT', () => {
  assert.equal(formatearNIT('800197268'), '800.197.268-4');
  assert.equal(formatearNIT(899999068), '899.999.068-1');
  assert.equal(formatearNIT('800197268', { conDV: false }), '800.197.268');
  assert.equal(formatearNIT('15'), '15-0');
  assert.equal(formatearNIT('1020304050'), '1.020.304.050-' + calcularDV('1020304050'));
});

test('invariante: todo NIT formateado es válido y cualquier otro DV no lo es', () => {
  let semilla = 7;
  const azar = () => (semilla = (semilla * 48271) % 2147483647);
  for (let i = 0; i < 5000; i++) {
    const largo = 1 + (azar() % NIT_MAX_DIGITOS);
    let n = String(1 + (azar() % 9));
    while (n.length < largo) n += String(azar() % 10);
    const nit = formatearNIT(n);
    assert.equal(validarNIT(nit), true, nit);
    const dv = calcularDV(n);
    for (let otro = 0; otro <= 9; otro++) if (otro !== dv) assert.equal(validarNIT(`${n}-${otro}`), false);
  }
});

test('cédula: solo formato', () => {
  for (const v of ['1020304050', '1.020.304.050', '79 123 456', 52123456, '123']) assert.equal(validarCedula(v), true, String(v));
  for (const v of ['12', '12345678901', '0123456', 'abc', '', null, '52.123.456-7']) assert.equal(validarCedula(v), false, String(v));
  assert.equal(formatearCedula('1020304050'), '1.020.304.050');
  assert.equal(formatearCedula(52123456), '52.123.456');
  assert.throws(() => formatearCedula('12'), TypeError);
});
