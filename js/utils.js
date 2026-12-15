/**
 * Traduce i codici meteo WMO di Open-Meteo in descrizione italiana ed emoji.
 * Se aggiungi file SVG in assets/icons/, puoi sostituire le emoji con percorsi file.
 */
export function interpretaCodiceMeteo(code) {
  const mappaWMO = {
    0: { descrizione: "Cielo sereno", icona: "☀️" },
    1: { descrizione: "Prevalentemente sereno", icona: "🌤️" },
    2: { descrizione: "Parzialmente nuvoloso", icona: "⛅" },
    3: { descrizione: "Coperto", icona: "☁️" },
    45: { descrizione: "Nebbia", icona: "🌫️" },
    48: { descrizione: "Nebbia con brina", icona: "🌫️" },
    51: { descrizione: "Pioviggine leggera", icona: "🌦️" },
    53: { descrizione: "Pioviggine moderata", icona: "🌦️" },
    55: { descrizione: "Pioviggine intensa", icona: "🌧️" },
    61: { descrizione: "Pioggia leggera", icona: "🌧️" },
    63: { descrizione: "Pioggia moderata", icona: "🌧️" },
    65: { descrizione: "Pioggia forte", icona: "🌧️" },
    71: { descrizione: "Nevicata leggera", icona: "🌨️" },
    73: { descrizione: "Nevicata moderata", icona: "❄️" },
    75: { descrizione: "Nevicata abbondante", icona: "❄️" },
    80: { descrizione: "Rovesci di pioggia leggeri", icona: "🌦️" },
    81: { descrizione: "Rovesci di pioggia moderati", icona: "🌧️" },
    82: { descrizione: "Rovesci violenti", icona: "⛈️" },
    95: { descrizione: "Temporale", icona: "⛈️" },
    96: { descrizione: "Temporale con grandine", icona: "⛈️" },
    99: { descrizione: "Temporale forte con grandine", icona: "⛈️" }
  };

  return mappaWMO[code] || { descrizione: "Condizioni variabili", icona: "🌡️" };
}