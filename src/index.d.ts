export interface PartesNIT {
  /** NIT sin el dígito de verificación, solo dígitos: '900373913' */
  numero: string;
  /** Dígito de verificación que venía escrito */
  dv: number;
  /** Dígito de verificación que le corresponde según la DIAN */
  dvCorrecto: number;
  /** true si dv === dvCorrecto */
  valido: boolean;
}

export const NIT_MAX_DIGITOS: number;
export const CEDULA_MIN_DIGITOS: number;
export const CEDULA_MAX_DIGITOS: number;

/** Dígito de verificación de un NIT escrito **sin** DV. */
export function calcularDV(numero: string | number): number;
/** Separa un NIT **con** DV (el último dígito es el DV, haya guion o no). */
export function partesNIT(nitCompleto: string | number): PartesNIT;
/** ¿El NIT **con** DV es correcto? Nunca lanza error. */
export function validarNIT(nitCompleto: string | number): boolean;
/** '900373913' → '900.373.913-4' */
export function formatearNIT(numero: string | number, opciones?: { conDV?: boolean }): string;
/** ¿Tiene forma de cédula de ciudadanía? (3 a 10 dígitos; no consulta si existe) */
export function validarCedula(cedula: string | number): boolean;
/** '1020304050' → '1.020.304.050' */
export function formatearCedula(cedula: string | number): string;
