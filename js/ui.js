import { interpretaCodiceMeteo } from './utils.js';

const statoMessaggio = document.getElementById('stato-messaggio');
const meteoGrid = document.getElementById('meteo-grid');

/**
 * Formatta una data ISO (es. "2026-12-15") in un'etichetta breve italiana (es. "Oggi" o "Mer 16").
 * @param {string} dataISO
 * @param {number} index
 * @returns {string}
 */
function formattaGiornoSettimana(dataISO, index) {
  if (index === 0) return 'Oggi';

  const data = new Date(`${dataISO}T00:00:00`);
  const etichetta = new Intl.DateTimeFormat('it-IT', {
    weekday: 'short',
    day: 'numeric'
  }).format(data);

  // Rende maiuscola la prima lettera (es. "mer 16" -> "Mer 16")
  return etichetta.charAt(0).toUpperCase() + etichetta.slice(1);
}

/**
 * Mostra lo stato di caricamento e nasconde i risultati precedenti.
 * @param {string} [messaggio="Ricerca in corso..."]
 */
export function mostraCaricamento(messaggio = "Ricerca in corso...") {
  meteoGrid.classList.add('hidden');
  meteoGrid.innerHTML = '';
  statoMessaggio.className = 'status-message';
  statoMessaggio.textContent = messaggio;
}

/**
 * Mostra un messaggio di errore bloccante.
 * @param {string} messaggio
 */
export function mostraErrore(messaggio) {
  meteoGrid.classList.add('hidden');
  meteoGrid.innerHTML = '';
  statoMessaggio.className = 'status-message error';
  statoMessaggio.textContent = messaggio;
}

/**
 * Crea l'elemento DOM di una singola card meteo comprensiva delle previsioni a 5 giorni.
 * @param {Object} dati
 * @returns {HTMLElement}
 */
function creaCardElemento(dati) {
  const infoMeteo = interpretaCodiceMeteo(dati.codiceMeteo);

  const card = document.createElement('article');
  card.className = 'weather-card';

  card.innerHTML = `
    <div>
      <div class="weather-header">
        <div>
          <h2></h2>
          <span class="cache-badge hidden">In cache</span>
        </div>
        <span class="weather-icon" aria-hidden="true"></span>
      </div>
      <div class="weather-main">
        <p class="temperature"></p>
        <p class="description"></p>
      </div>
      <div class="weather-details">
        <div class="detail-item">
          <span class="detail-label">Umidità</span>
          <span class="detail-value umidita-val"></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Vento</span>
          <span class="detail-value vento-val"></span>
        </div>
      </div>
    </div>

    <div class="forecast-section">
      <h3 class="forecast-title">Prossimi 5 giorni</h3>
      <ul class="forecast-list"></ul>
    </div>
  `;

  card.querySelector('h2').textContent = `${dati.citta}, ${dati.paese}`;
  card.querySelector('.weather-icon').textContent = infoMeteo.icona;
  card.querySelector('.temperature').textContent = `${dati.temperatura}°C`;
  card.querySelector('.description').textContent = infoMeteo.descrizione;
  card.querySelector('.umidita-val').textContent = `${dati.umidita}%`;
  card.querySelector('.vento-val').textContent = `${dati.vento} km/h`;

  if (dati.daCache) {
    card.querySelector('.cache-badge').classList.remove('hidden');
  }

  // Popolamento sicuro delle previsioni a 5 giorni
  const forecastList = card.querySelector('.forecast-list');
  const giorni = dati.previsioni5Giorni || [];

  giorni.forEach((giorno, idx) => {
    const infoGiorno = interpretaCodiceMeteo(giorno.codiceMeteo);
    const li = document.createElement('li');
    li.className = 'forecast-item';

    const spanGiorno = document.createElement('span');
    spanGiorno.className = 'forecast-day';
    spanGiorno.textContent = formattaGiornoSettimana(giorno.data, idx);

    const spanIcona = document.createElement('span');
    spanIcona.className = 'forecast-icon';
    spanIcona.title = infoGiorno.descrizione;
    spanIcona.textContent = infoGiorno.icona;

    const spanTemp = document.createElement('span');
    spanTemp.className = 'forecast-temps';
    spanTemp.innerHTML = `<span class="temp-min">${giorno.tempMin}°</span> / <span class="temp-max">${giorno.tempMax}°</span>`;

    li.append(spanGiorno, spanIcona, spanTemp);
    forecastList.appendChild(li);
  });

  return card;
}

/**
 * Renderizza tutte le card meteo nella griglia e mostra un avviso se alcune città non sono state trovate.
 *
 * @function renderizzaGrigliaMeteo
 * @param {Object[]} listaDati - Array di oggetti meteo validi.
 * @param {string[]} [nonTrovate=[]] - Nomi di eventuali città non trovate.
 * @returns {void}
 */
export function renderizzaGrigliaMeteo(listaDati, nonTrovate = []) {
  meteoGrid.innerHTML = '';

  const fragment = document.createDocumentFragment();
  listaDati.forEach((dati) => {
    fragment.appendChild(creaCardElemento(dati));
  });

  meteoGrid.appendChild(fragment);
  meteoGrid.classList.remove('hidden');

  if (nonTrovate.length > 0) {
    statoMessaggio.className = 'status-message warning';
    statoMessaggio.textContent = `Città non trovate: ${nonTrovate.join(', ')}`;
  } else {
    statoMessaggio.classList.add('hidden');
  }
}