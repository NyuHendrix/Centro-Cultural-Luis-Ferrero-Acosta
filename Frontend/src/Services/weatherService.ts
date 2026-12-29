import { getEnv } from '@/Utils/env';

const WEATHER_ENDPOINT = getEnv(
  'VITE_WEATHER_API',
  'https://api.open-meteo.com/v1/forecast',
);

// Coordenadas de Orotina, Alajuela, Costa Rica
export const OROTINA_COORDS = { lat: 9.9118, lon: -84.5236 };

const WEATHER_CODES: Record<number, { texto: string; icono: string; animacion: string }> = {
  0: { texto: 'Cielo despejado', icono: 'sun', animacion: 'sun' },
  1: { texto: 'Mayormente despejado', icono: 'sun', animacion: 'sun' },
  2: { texto: 'Parcialmente nublado', icono: 'cloud-sun', animacion: 'cloud-sun' },
  3: { texto: 'Nublado', icono: 'cloud', animacion: 'cloud' },
  45: { texto: 'Neblina', icono: 'cloud-fog', animacion: 'fog' },
  48: { texto: 'Neblina con escarcha', icono: 'cloud-fog', animacion: 'fog' },
  51: { texto: 'Llovizna ligera', icono: 'cloud-drizzle', animacion: 'drizzle' },
  53: { texto: 'Llovizna moderada', icono: 'cloud-drizzle', animacion: 'drizzle' },
  55: { texto: 'Llovizna intensa', icono: 'cloud-drizzle', animacion: 'drizzle' },
  61: { texto: 'Lluvia ligera', icono: 'cloud-rain', animacion: 'rain' },
  63: { texto: 'Lluvia moderada', icono: 'cloud-rain', animacion: 'rain' },
  65: { texto: 'Lluvia intensa', icono: 'cloud-rain', animacion: 'rain' },
  71: { texto: 'Nieve ligera', icono: 'cloud-snow', animacion: 'cloud' },
  73: { texto: 'Nieve moderada', icono: 'cloud-snow', animacion: 'cloud' },
  75: { texto: 'Nieve intensa', icono: 'cloud-snow', animacion: 'cloud' },
  80: { texto: 'Aguaceros', icono: 'cloud-rain', animacion: 'rain' },
  81: { texto: 'Aguaceros moderados', icono: 'cloud-rain', animacion: 'rain' },
  82: { texto: 'Aguaceros violentos', icono: 'cloud-rain', animacion: 'rain' },
  95: { texto: 'Tormenta eléctrica', icono: 'cloud-lightning', animacion: 'storm' },
  96: { texto: 'Tormenta con granizo', icono: 'cloud-lightning', animacion: 'storm' },
  99: { texto: 'Tormenta intensa', icono: 'cloud-lightning', animacion: 'storm' },
};

interface WeatherDescription {
  texto: string;
  icono: string;
  animacion: string;
}

interface WeatherDay extends WeatherDescription {
  fecha: string;
  codigo: number;
  max: number;
  min: number;
  lluvia: number;
}

interface WeatherApiResponse {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
}

export const describeWeatherCode = (code: number): WeatherDescription =>
  WEATHER_CODES[code] ?? { texto: 'Condición variable', icono: 'cloud', animacion: 'cloud' };

export const weatherService = {
  async forecast({ lat = OROTINA_COORDS.lat, lon = OROTINA_COORDS.lon, days = 7, signal }: {
    lat?: number;
    lon?: number;
    days?: number;
    signal?: AbortSignal;
  } = {}): Promise<{
    actual: { temperatura: number } & WeatherDescription & { humedad: number; viento: number };
    diario: WeatherDay[];
    actualizadoEn: string;
  }> {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'America/Costa_Rica',
      forecast_days: String(days),
    });

    const res = await fetch(`${WEATHER_ENDPOINT}?${params.toString()}`, { signal });
    if (!res.ok) throw new Error('No se pudo obtener el pronóstico del clima.');

    const data: WeatherApiResponse = await res.json();
    const daily = data.daily.time.map((fecha, i) => ({
      fecha,
      codigo: data.daily.weather_code[i],
      ...describeWeatherCode(data.daily.weather_code[i]),
      max: Math.round(data.daily.temperature_2m_max[i]),
      min: Math.round(data.daily.temperature_2m_min[i]),
      lluvia: data.daily.precipitation_probability_max[i],
    }));

    return {
      actual: {
        temperatura: Math.round(data.current.temperature_2m),
        humedad: data.current.relative_humidity_2m,
        viento: Math.round(data.current.wind_speed_10m),
        ...describeWeatherCode(data.current.weather_code),
      },
      diario: daily,
      actualizadoEn: new Date().toISOString(),
    };
  },

  /** Recomendación para eventos al aire libre */
  evaluarAireLibre(day: WeatherDay | null | undefined) {
    if (!day) return { apto: false, mensaje: 'Sin datos de pronóstico.' };
    if (day.lluvia >= 70)
      return { apto: false, mensaje: `Alta probabilidad de lluvia (${day.lluvia}%). Se recomienda trasladar a un espacio techado.` };
    if (day.max >= 34)
      return { apto: false, mensaje: `Temperatura máxima de ${day.max}°C. Riesgo para actividades prolongadas al aire libre.` };
    return { apto: true, mensaje: `Condiciones favorables: ${day.texto}, ${day.max}°C máx. y ${day.lluvia}% de lluvia.` };
  },
};