import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: import('clsx').ClassValue[]) => twMerge(clsx(inputs));