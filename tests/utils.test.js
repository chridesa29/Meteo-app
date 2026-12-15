import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { interpretaCodiceMeteo } from '../js/utils.js';

describe('interpretaCodiceMeteo (js/utils.js)', () => {
  it('restituisce descrizione e icona corrette per un codice WMO noto (0 = Cielo sereno)', () => {
    const risultato = interpretaCodiceMeteo(0);

    assert.equal(risultato.descrizione, 'Cielo sereno');
    assert.equal(risultato.icona, '☀️');
  });

  it('restituisce il valore di fallback per un codice WMO sconosciuto', () => {
    const risultato = interpretaCodiceMeteo(999);

    assert.equal(risultato.descrizione, 'Condizioni variabili');
    assert.equal(risultato.icona, '🌡️');
  });
});