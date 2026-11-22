# nit-colombia

Dígito de verificación del NIT con el método de la DIAN, y validación y formato de NIT y cédula de Colombia. En JavaScript, sin dependencias y con tipos para TypeScript.

**Calculadora en línea:** https://eliasgdev.github.io/nit-colombia/

![Calculadora del dígito de verificación](capturas/pagina.png)

## Por qué

Casi todo formulario que pide un NIT (registro de clientes, proveedores, facturación) debería revisar el dígito de verificación antes de guardar. Un NIT con el dígito mal escrito termina en facturas rechazadas y en retenciones a nombre de quien no es. El cálculo es corto, pero es fácil equivocarse con el orden de los pesos o con los residuos 0 y 1.

## Instalación

```bash
npm install github:eliasgdev/nit-colombia
```

## Uso

```js
import {
  calcularDV, validarNIT, partesNIT, formatearNIT, validarCedula, formatearCedula,
} from 'nit-colombia';

calcularDV('800197268');            // 4
calcularDV('800.197.268');          // 4 (acepta puntos, espacios y el prefijo «NIT»)

validarNIT('800.197.268-4');        // true
validarNIT('8001972684');           // true: sin guion, el último dígito es el de verificación
validarNIT('800.197.268-5');        // false
validarNIT('hola');                 // false (nunca lanza error)

partesNIT('800197268-5');
// { numero: '800197268', dv: 5, dvCorrecto: 4, valido: false }

formatearNIT('800197268');          // '800.197.268-4'
formatearNIT(800197268, { conDV: false });  // '800.197.268'

validarCedula('1.020.304.050');     // true
formatearCedula(52123456);          // '52.123.456'
```

### Con o sin el dígito de verificación

Para evitar ambigüedades, cada función dice qué espera:

| Función | Recibe |
|---|---|
| `calcularDV`, `formatearNIT` | el NIT **sin** el dígito de verificación |
| `validarNIT`, `partesNIT` | el NIT **con** el dígito; si no hay guion, el último dígito es el de verificación |

Un texto que no es un número de NIT lanza `TypeError`, y uno de más de 15 dígitos lanza `RangeError`. `validarNIT` y `validarCedula` nunca lanzan: devuelven `false`.

### Cédula

La cédula de ciudadanía no tiene dígito de verificación, así que `validarCedula` solo revisa la forma: de 3 a 10 dígitos y que no empiece por 0. No consulta si la cédula existe. El NIT de una persona natural es su cédula más el dígito de verificación: `formatearNIT('1020304050')`.

## Cómo se calcula

Es el método de la DIAN, módulo 11:

1. Cada dígito del NIT, empezando por la derecha, se multiplica por 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 y 71.
2. Se suman los resultados y se saca el residuo de dividir por 11.
3. Si el residuo es 0 o 1, ese es el dígito; si no, el dígito es 11 menos el residuo.

Las pruebas comparan el resultado con NIT públicos (DIAN, Bancolombia, Ecopetrol y Davivienda), cubren los residuos 0 y 1, y revisan con 5.000 números al azar que todo NIT formateado sea válido y que cualquier otro dígito no lo sea.

## Línea de comandos

```bash
npx github:eliasgdev/nit-colombia 800197268               # 800.197.268-4
npx github:eliasgdev/nit-colombia validar 800.197.268-4   # código de salida 0 si es válido
npx github:eliasgdev/nit-colombia cedula 1020304050 --json
```

## Desarrollo

```bash
npm test        # node:test, Node 18 o superior
npm start       # página en http://localhost:8080
```

Las pruebas corren en Node 18, 20, 22 y 24 en cada cambio. La página se publica en GitHub Pages desde `main`.

## Origen

Lo saqué de proyectos privados donde había que validar el NIT de clientes y proveedores antes de facturar.

## Licencia

MIT. La fuente Inter de la página usa la SIL Open Font License.

---

<a href="https://avirexis.com/?utm_source=github&utm_medium=readme&utm_campaign=nit-colombia"><picture><source media="(prefers-color-scheme: dark)" srcset="https://avirexis.com/avx-logo-nav-white.png"><img src="https://avirexis.com/avx-logo-nav.png" alt="Avirexis" height="22"></picture></a>

Hecho por [Avirexis](https://avirexis.com/?utm_source=github&utm_medium=readme&utm_campaign=nit-colombia), software de gestión para negocios hecho en Colombia.
