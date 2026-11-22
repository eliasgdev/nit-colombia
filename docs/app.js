import { calcularDV, partesNIT, formatearNIT } from './src/index.js';

const $ = id => document.getElementById(id);
const PESOS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

function el(tag, clase, texto) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto != null) n.textContent = texto;
  return n;
}

// Muestra la cuenta completa para el NIT sin dígito.
function pintarPasos(numero) {
  const d = [...numero].reverse();
  const filas = d.map((x, i) => {
    const li = el('li');
    li.append(el('span', 'tenue', x), el('span', null, `× ${PESOS[i]} = ${Number(x) * PESOS[i]}`));
    return li;
  });
  const suma = d.reduce((s, x, i) => s + Number(x) * PESOS[i], 0);
  const r = suma % 11;
  const fin = el('li');
  fin.append(el('span', null, ''), el('span', null, `Suma ${suma} · residuo ${r} · dígito ${r < 2 ? r : `11 − ${r} = ${11 - r}`}`));
  $('pasos').replaceChildren(...filas, fin);
}

function calcular() {
  const valor = $('nit').value.trim();
  const sinPuntos = valor.replace(/[.\s,]/g, '');
  const url = new URL(location.href);
  if (valor) url.searchParams.set('nit', valor); else url.searchParams.delete('nit');
  history.replaceState(null, '', url);
  if (!valor) {
    $('resNit').replaceChildren(el('span', 'tenue', 'Escribe un NIT para ver el resultado.'));
    pintarPasos('800197268');
    return;
  }
  try {
    if (sinPuntos.includes('-')) {
      const p = partesNIT(valor);
      pintarPasos(p.numero);
      $('resNit').replaceChildren(p.valido
        ? el('strong', 'ok', `${formatearNIT(p.numero)} está bien escrito`)
        : el('strong', 'error', `No coincide: el dígito de ${formatearNIT(p.numero, { conDV: false })} es ${p.dvCorrecto}, no ${p.dv}`));
      return;
    }
    const dv = calcularDV(valor);
    const numero = sinPuntos.replace(/^nit/i, '');
    pintarPasos(numero);
    const lineas = [el('strong', 'linea', `Dígito de verificación: ${dv}`), el('span', 'linea', formatearNIT(valor))];
    // Sin guion no se sabe si el último dígito ya era el DV: se avisa si coincide.
    if (numero.length > 1) {
      const p = partesNIT(numero);
      if (p.valido) lineas.push(el('span', 'tenue linea', `Si el último dígito ya era el de verificación, también está bien: ${formatearNIT(p.numero)}`));
    }
    $('resNit').replaceChildren(...lineas);
  } catch (err) {
    $('resNit').replaceChildren(el('span', 'error', err.message));
  }
}

$('nit').value = new URLSearchParams(location.search).get('nit') ?? '';
$('nit').addEventListener('input', calcular);
$('formNit').addEventListener('submit', e => e.preventDefault());
calcular();
