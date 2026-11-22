// NIT y cédula de Colombia: dígito de verificación (DV) de la DIAN, validación y formato.
// Sin dependencias.
//
// El DV se calcula con el método de la DIAN (módulo 11): cada dígito del NIT,
// de derecha a izquierda, se multiplica por 3, 7, 13, 17, 19, 23, 29, 37, 41,
// 43, 47, 53, 59, 67 y 71; se suma todo y se saca el residuo de dividir por 11.
// Si el residuo es 0 o 1, ese es el DV; si no, el DV es 11 menos el residuo.

const PESOS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

/** Cantidad máxima de dígitos de un NIT sin el DV. */
export const NIT_MAX_DIGITOS = PESOS.length;

/** @typedef {{ numero: string, dv: number, dvCorrecto: number, valido: boolean }} PartesNIT */

// Acepta dígitos con puntos, comas o espacios como separadores de miles.
const SOLO_NUMERO = /^\d{1,3}(?:[.,\s]?\d{3})*$|^\d+$/;

function texto(valor) {
  if (typeof valor === 'number') {
    if (!Number.isSafeInteger(valor) || valor <= 0) throw new TypeError('El número debe ser un entero positivo.');
    return String(valor);
  }
  if (typeof valor !== 'string') throw new TypeError('Se esperaba un texto o un número.');
  return valor.trim().replace(/^nit\.?\s*/i, '');
}

/**
 * Deja solo los dígitos de un número escrito con separadores de miles.
 * @param {string | number} valor
 * @returns {string}
 */
function digitos(valor) {
  const t = texto(valor);
  if (!SOLO_NUMERO.test(t)) throw new TypeError(`«${valor}» no es un número de NIT o cédula válido.`);
  const d = t.replace(/[.,\s]/g, '');
  if (d.startsWith('0')) throw new TypeError('El número no puede empezar por 0.');
  return d;
}

function numeroNIT(valor) {
  const d = digitos(valor);
  if (d.length > NIT_MAX_DIGITOS) throw new RangeError(`Un NIT tiene máximo ${NIT_MAX_DIGITOS} dígitos sin el de verificación.`);
  return d;
}

/**
 * Calcula el dígito de verificación de un NIT.
 * @param {string | number} numero NIT **sin** el dígito de verificación: 900373913, '900.373.913'
 * @returns {number} de 0 a 9
 */
export function calcularDV(numero) {
  const d = numeroNIT(numero);
  let suma = 0;
  for (let i = 0; i < d.length; i++) suma += Number(d[d.length - 1 - i]) * PESOS[i];
  const residuo = suma % 11;
  return residuo < 2 ? residuo : 11 - residuo;
}

/**
 * Separa un NIT completo en número y dígito de verificación, y dice si el DV es correcto.
 * El último dígito siempre se toma como DV, haya guion o no: '900.373.913-4' y '9003739134' son lo mismo.
 * @param {string | number} nitCompleto NIT **con** el dígito de verificación
 * @returns {PartesNIT}
 */
export function partesNIT(nitCompleto) {
  const t = texto(nitCompleto);
  const conGuion = t.match(/^(.+?)\s*-\s*(\d)$/);
  let numero, dv;
  if (conGuion) {
    numero = numeroNIT(conGuion[1]);
    dv = Number(conGuion[2]);
  } else {
    const d = digitos(t);
    if (d.length < 2) throw new TypeError('Falta el dígito de verificación.');
    numero = numeroNIT(d.slice(0, -1));
    dv = Number(d.slice(-1));
  }
  const dvCorrecto = calcularDV(numero);
  return { numero, dv, dvCorrecto, valido: dv === dvCorrecto };
}

/**
 * ¿El NIT completo tiene bien el dígito de verificación? Nunca lanza error: si el texto no es un NIT, devuelve false.
 * @param {string | number} nitCompleto NIT **con** el dígito de verificación: '900.373.913-4'
 * @returns {boolean}
 */
export function validarNIT(nitCompleto) {
  try {
    return partesNIT(nitCompleto).valido;
  } catch {
    return false;
  }
}

const miles = d => d.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Escribe el NIT con puntos de miles y el dígito de verificación calculado.
 * @param {string | number} numero NIT **sin** el dígito de verificación
 * @param {{ conDV?: boolean }} [opciones] conDV: false para no agregar el DV
 * @returns {string} '900.373.913-4'
 */
export function formatearNIT(numero, { conDV = true } = {}) {
  const d = numeroNIT(numero);
  return conDV ? `${miles(d)}-${calcularDV(d)}` : miles(d);
}

/** Largo permitido de una cédula de ciudadanía. */
export const CEDULA_MIN_DIGITOS = 3;
export const CEDULA_MAX_DIGITOS = 10;

/**
 * ¿El texto tiene forma de cédula de ciudadanía? La cédula no tiene dígito de verificación,
 * así que solo se revisa el formato: de 3 a 10 dígitos, sin empezar por 0. No consulta si existe.
 * @param {string | number} cedula
 * @returns {boolean}
 */
export function validarCedula(cedula) {
  try {
    const d = digitos(cedula);
    return d.length >= CEDULA_MIN_DIGITOS && d.length <= CEDULA_MAX_DIGITOS;
  } catch {
    return false;
  }
}

/**
 * Escribe la cédula con puntos de miles.
 * @param {string | number} cedula
 * @returns {string} '1.020.304.050'
 */
export function formatearCedula(cedula) {
  if (!validarCedula(cedula)) throw new TypeError(`«${cedula}» no tiene forma de cédula (de ${CEDULA_MIN_DIGITOS} a ${CEDULA_MAX_DIGITOS} dígitos).`);
  return miles(digitos(cedula));
}
