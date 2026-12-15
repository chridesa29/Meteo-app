import { fetchDatiMeteoMultipli, svuotaCacheMeteo } from './api.js';
import { mostraCaricamento, mostraErrore, renderizzaGrigliaMeteo } from './ui.js';

const form = document.getElementById('meteo-form');
const input = document.getElementById('citta-input');
const aggiornaBtn = document.getElementById('aggiorna-btn');

let ultimaListaCitta = [];

/**
 * Estrae e deduplica i nomi delle città dal campo di input.
 * @returns {string[]}
 */
function estraiCittaDaInput() {
  const viste = new Set();
  return input.value
    .split(',')
    .map((c) => c.trim())
    .filter((c) => {
      if (!c) return false;
      const chiave = c.toLowerCase();
      if (viste.has(chiave)) return false;
      viste.add(chiave);
      return true;
    });
}

/**
 * Esegue la ricerca meteo e aggiorna la UI.
 * @param {string[]} listaCitta
 * @param {boolean} [forzaAggiornamento=false]
 */
async function eseguiRicerca(listaCitta, forzaAggiornamento = false) {
  if (listaCitta.length === 0) return;

  ultimaListaCitta = listaCitta;

  const testoCaricamento = forzaAggiornamento
    ? "Aggiornamento dati freschi dall'API..."
    : listaCitta.length === 1
      ? `Cerco il meteo per "${listaCitta[0]}"...`
      : `Cerco il meteo per ${listaCitta.length} città...`;

  mostraCaricamento(testoCaricamento);

  try {
    const { risultati, nonTrovate } = await fetchDatiMeteoMultipli(listaCitta, forzaAggiornamento);
    renderizzaGrigliaMeteo(risultati, nonTrovate);
    aggiornaBtn.classList.remove('hidden');
  } catch (errore) {
    mostraErrore(errore.message);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const listaCitta = estraiCittaDaInput();
  eseguiRicerca(listaCitta, false);
});

aggiornaBtn.addEventListener('click', () => {
  svuotaCacheMeteo();
  const listaCitta = estraiCittaDaInput();
  const target = listaCitta.length > 0 ? listaCitta : ultimaListaCitta;
  eseguiRicerca(target, true);
});