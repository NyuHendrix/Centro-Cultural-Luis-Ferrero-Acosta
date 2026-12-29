import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

Object.defineProperty(global, 'TextEncoder', { value: TextEncoder, configurable: true, writable: true });
Object.defineProperty(global, 'TextDecoder', { value: TextDecoder, configurable: true, writable: true });

// Mock de matchMedia para jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }),
});

// Silencia errores esperados de fetch no configurado
global.fetch = global.fetch ?? jest.fn();