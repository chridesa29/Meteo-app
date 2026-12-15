import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fetchDatiMeteoMultipli, svuotaCacheMeteo } from '../js/api.js';

// Simulazione minima di localStorage per l'ambiente Node.js
const storageMock = new Map();
globalThis.localStorage = {
  getItem: (key) => (storageMock.has(key) ? storageMock.get(key) : null),
  setItem: (key, value) => storageMock.set(key, String(value)),
  removeItem: (key) => storageMock.delete(key),
  get length() {
    return storageMock.size;
  },
  key: (index) => Array.from(storageMock.keys())[index] ?? null
};

describe('fetchDatiMeteoMultipli e Cache (js/api.js)', () => {
  beforeEach(() => {
    storageMock.clear();
    svuotaCacheMeteo();
  });

  it('recupera i dati dall API alla prima ricerca e li serve dalla cache alla seconda', async () => {
    let chiamateFetch = 0;

    // Mock di globalThis.fetch per intercettare Geocoding e Forecast
    globalThis.fetch = async (url) => {
      chiamateFetch++;
      const urlString = String(url);

      if (urlString.includes('geocoding-api.open-meteo.com')) {
        return {
          ok: true,
          json: async () => ({
            results: [{ name: 'Londra', country: 'Regno Unito', latitude: 51.5, longitude: -0.12 }]
          })
        };
      }

      if (urlString.includes('api.open-meteo.com')) {
        return {
          ok: true,
          json: async () => ({
            current: {
              temperature_2m: 15.4,
              relative_humidity_2m: 72,
              weather_code: 2,
              wind_speed_10m: 18.2
            }
          })
        };
      }

      throw new Error(`URL imprevisto nel test: ${urlString}`);
    };

    // 1. Prima chiamata: deve contattare Geocoding + Forecast (2 fetch)
    const primaRicerca = await fetchDatiMeteoMultipli(['Londra']);
    assert.equal(primaRicerca.risultati.length, 1);
    assert.equal(primaRicerca.risultati[0].citta, 'Londra');
    assert.equal(primaRicerca.risultati[0].temperatura, 15);
    assert.equal(primaRicerca.risultati[0].daCache, false);
    assert.equal(chiamateFetch, 2);

    // 2. Seconda chiamata entro 1 ora: deve usare la cache (0 nuove fetch)
    const secondaRicerca = await fetchDatiMeteoMultipli(['Londra']);
    assert.equal(secondaRicerca.risultati[0].citta, 'Londra');
    assert.equal(secondaRicerca.risultati[0].daCache, true);
    assert.equal(chiamateFetch, 2); // Il contatore non aumenta!
  });
});