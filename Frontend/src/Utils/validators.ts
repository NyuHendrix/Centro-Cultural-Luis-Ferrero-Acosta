import { playEditorErrorSound } from './errorSound';

export type FormValue = string | number | boolean | null | undefined;
export type ValidationRule = (value: FormValue, values: Record<string, FormValue>) => string | null;
export type ValidationRules = Record<string, ValidationRule[]>;

export const isRequired = (v: unknown) => v !== undefined && v !== null && String(v).trim() !== '';

export const isEmail = (v: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

export const minLength = (v: unknown, n: number) => String(v ?? '').trim().length >= n;

export const isStrongEnough = (v: unknown) => String(v ?? '').length >= 6;

export const isFutureDate = (v: unknown) => {
  if (!v) return false;
  const fecha = String(v).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const hoy = new Date();
  const hoyIso = [
    String(hoy.getFullYear()),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0'),
  ].join('-');
  return fecha >= hoyIso;
};

export const horaValida = (v: unknown) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(String(v));

export const rangoHorarioValido = (inicio: string, fin: string) => horaValida(inicio) && horaValida(fin) && inicio < fin;

export function validateForm(values: Record<string, FormValue>, rules: ValidationRules) {
  const errors: Record<string, string> = {};
  Object.entries(rules).forEach(([field, fieldRules]) => {
    for (const rule of fieldRules) {
      const message = rule(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  });
  if (Object.keys(errors).length > 0) playEditorErrorSound();
  return { errors, isValid: Object.keys(errors).length === 0 };
}

export const required = (msg = 'Este campo es obligatorio'): ValidationRule => (v) => (!isRequired(v) ? msg : null);
export const email = (msg = 'Correo electrónico inválido'): ValidationRule => (v) => (!isEmail(v) ? msg : null);
export const min = (n: number, msg?: string): ValidationRule => (v) => (!minLength(v, n) ? msg ?? `Mínimo ${n} caracteres` : null);