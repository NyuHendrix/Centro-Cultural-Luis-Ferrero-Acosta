export const getEnv = (key, fallback = '') => {
  if (typeof __APP_ENV__ !== 'undefined') {
    return __APP_ENV__[key] ?? fallback;
  }
  return fallback;
};
