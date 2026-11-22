#!/usr/bin/env node
// Uso:
//   nit-colombia 900373913              Calcula el DV y escribe el NIT completo: 900.373.913-4
//   nit-colombia validar 900.373.913-4  ¿Está bien el DV? (código de salida 0 = sí, 1 = no)
//   nit-colombia cedula 1020304050      ¿Tiene forma de cédula? (código de salida 0 = sí, 1 = no)
//   Agrega --json para salida en JSON.
import { calcularDV, formatearNIT, partesNIT, validarCedula, formatearCedula } from '../src/index.js';

const args = process.argv.slice(2);
const json = args.includes('--json');
const [orden, ...resto] = args.filter(a => a !== '--json');
const valor = resto.join(' ');

const salir = (texto, codigo = 0) => { console.log(texto); process.exit(codigo); };
const USO = 'Uso: nit-colombia <nit sin DV> | validar <nit con DV> | cedula <número>  [--json]';

try {
  if (!orden || orden === '-h' || orden === '--help') salir(USO, orden ? 0 : 2);
  if (orden === 'validar') {
    const p = partesNIT(valor);
    if (json) salir(JSON.stringify(p), p.valido ? 0 : 1);
    salir(p.valido ? `Válido: ${formatearNIT(p.numero)}` : `No válido: el DV de ${p.numero} es ${p.dvCorrecto}, no ${p.dv}`, p.valido ? 0 : 1);
  }
  if (orden === 'cedula') {
    const ok = validarCedula(valor);
    if (json) salir(JSON.stringify({ cedula: valor, valida: ok }), ok ? 0 : 1);
    salir(ok ? `Forma de cédula correcta: ${formatearCedula(valor)}` : 'No tiene forma de cédula (de 3 a 10 dígitos)', ok ? 0 : 1);
  }
  const numero = [orden, ...resto].join(' ');
  if (json) salir(JSON.stringify({ numero, dv: calcularDV(numero), nit: formatearNIT(numero) }));
  salir(formatearNIT(numero));
} catch (err) {
  salir(`Error: ${err.message}`, 2);
}
