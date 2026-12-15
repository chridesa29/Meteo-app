const CACHE_PREFIX = 'meteo_cache_v2_'; // Aggiornato prefisso cache per includere i dati daily
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 ora in millisecondi

function getCacheKey(nomeCitta) {
  return `${CACHE_PREFIX}${nomeCitta.trim().toLowerCase()}`;
}

function leggiDaCache(nomeCitta) {
  try {
    const raw = localStorage.getItem(getCacheKey(nomeCitta));
    if (!raw) return null;

    const record = JSON.parse(raw);
    const isScaduto = Date.now() - record.timestamp > CACHE_TTL_MS;

    if (isScaduto) {
      localStorage.removeItem(getCacheKey(nomeCitta));
      return null;
    }

    return { ...record.dati, daCache: true };
  } catch {
    return null;
  }
}

function salvaInCache(queryOriginale, datiMeteo) {
  try {
    const record = {
      timestamp: Date.now(),
      dati: { ...datiMeteo, daCache: false }
    };
    const serializzato = JSON.stringify(record);

    localStorage.setItem(getCacheKey(queryOriginale), serializzato);
    localStorage.setItem(getCacheKey(datiMeteo.citta), serializzato);
  } catch {
    // Ignora errori di quota o modalità privata
  }
}

/**
 * Rimuove dal localStorage tutte le voci salvate dalla cache dell'app meteo.
 * @function svuotaCacheMeteo
 * @returns {void}
 */
export function svuotaCacheMeteo() {
  try {
    const chiaviDaRimuovere = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith(CACHE_PREFIX) || key.startsWith('meteo_cache_v1_'))) {
        chiaviDaRimuovere.push(key);
      }
    }
    chiaviDaRimuovere.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignora eventuali blocchi di accesso al localStorage
  }
}

/**
 * Converte gli array giornalieri restituiti da Open-Meteo in una lista strutturata per 5 giorni.
 * @param {Object} daily - Oggetto `daily` della risposta Open-Meteo.
 * @returns {Array<{ data: string, codiceMeteo: number, tempMin: number, tempMax: number }>}
 */
function formattaPrevisioniSettimanali(daily) {
  if (!daily || !Array.isArray(daily.time)) return [];

  return daily.time.map((dataISO, index) => ({
    data: dataISO,
    codiceMeteo: daily.weather_code[index],
    tempMin: Math.round(daily.temperature_2m_min[index]),
    tempMax: Math.round(daily.temperature_2m_max[index])
  }));
}

/**
 * Recupera i dati meteorologici attuali e le previsioni a 5 giorni per più città
 * contemporaneamente, utilizzando una cache locale di 1 ora salvo forzatura manuale.
 *
 * @async
 * @function fetchDatiMeteoMultipli
 * @param {string[]} nomiCitta - Elenco dei nomi delle città da cercare.
 * @param {boolean} [forzaAggiornamento=false] - Se true, ignora la cache e scarica dati freschi.
 * @returns {Promise<{ risultati: Object[], nonTrovate: string[] }>}
 */
export async function fetchDatiMeteoMultipli(nomiCitta, forzaAggiornamento = false) {
  if (!Array.isArray(nomiCitta) || nomiCitta.length === 0) {
    throw new Error("Inserisci almeno una città valida.");
  }

  const mappaRisultati = new Map();
  const daScaricare = [];

  // 1. Controlla la cache solo se non è stato richiesto un aggiornamento forzato
  for (const citta of nomiCitta) {
    const cached = forzaAggiornamento ? null : leggiDaCache(citta);
    if (cached) {
      mappaRisultati.set(citta, cached);
    } else {
      daScaricare.push(citta);
    }
  }

  const nonTrovate = [];

  // 2. Scarica dall'API le città mancanti o forzate
  if (daScaricare.length > 0) {
    const promesseGeo = daScaricare.map(async (citta) => {
      const geoParams = new URLSearchParams({
        name: citta,
        count: "1",
        language: "it",
        format: "json"
      });

      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${geoParams}`);
      if (!response.ok) {
        throw new Error("Errore di rete durante il geocoding.");
      }

      const data = await response.json();
      const luogo = data.results?.[0];
      if (!luogo) {
        return { trovata: false, query: citta };
      }

      return { trovata: true, query: citta, luogo };
    });

    const esitiGeo = await Promise.all(promesseGeo);

    const trovati = [];
    for (const item of esitiGeo) {
      if (item.trovata) {
        trovati.push(item);
      } else {
        nonTrovate.push(item.query);
      }
    }

    if (trovati.length > 0) {
      const weatherParams = new URLSearchParams({
        latitude: trovati.map((t) => t.luogo.latitude).join(","),
        longitude: trovati.map((t) => t.luogo.longitude).join(","),
        current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min",
        forecast_days: "5",
        timezone: "auto"
      });

      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`);
      if (!weatherResponse.ok) {
        throw new Error("Impossibile recuperare i dati meteorologici.");
      }

      const weatherData = await weatherResponse.json();
      const listaMeteo = Array.isArray(weatherData) ? weatherData : [weatherData];

      trovati.forEach((item, index) => {
        const bloccoMeteo = listaMeteo[index];
        const current = bloccoMeteo.current;

        const datiFormattati = {
          citta: item.luogo.name,
          paese: item.luogo.country,
          temperatura: Math.round(current.temperature_2m),
          umidita: current.relative_humidity_2m,
          vento: Math.round(current.wind_speed_10m),
          codiceMeteo: current.weather_code,
          previsioni5Giorni: formattaPrevisioniSettimanali(bloccoMeteo.daily),
          daCache: false
        };

        salvaInCache(item.query, datiFormattati);
        mappaRisultati.set(item.query, datiFormattati);
      });
    }
  }

  const risultati = nomiCitta
    .map((citta) => mappaRisultati.get(citta))
    .filter(Boolean);

  if (risultati.length === 0) {
    throw new Error(`Nessuna città trovata per: "${nonTrovate.join('", "')}".`);
  }

  return { risultati, nonTrovate };
}