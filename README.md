🌤️ App Meteo (Vanilla JS)

Una web application leggera, veloce e responsive per consultare le condizioni meteorologiche in tempo reale di qualsiasi città nel mondo. Sviluppata interamente in HTML5, CSS3 e JavaScript puro (ES Modules) senza dipendenze esterne, sfrutta le API pubbliche e gratuite di Open-Meteo.

📋 Funzionalità principali

Ricerca globale per città: Conversione automatica del nome della città in coordinate geografiche tramite l'API di Geocoding.

Dati meteo in tempo reale: Visualizzazione di temperatura attuale (°C), umidità relativa (%) e velocità del vento (km/h).

Traduzione condizioni meteo (Codici WMO): Interpretazione automatica dei codici meteorologici internazionali in descrizioni in lingua italiana e icone dedicate.

Gestione degli stati UI: Feedback visivo chiaro durante il caricamento dei dati e messaggi di errore espliciti (es. città inesistente o problemi di rete).

Design Responsive: Interfaccia pulita e adattabile sia a schermi desktop che dispositivi mobili.

🛠️ Installazione e Avvio (VS Code)

Il progetto utilizza i moduli nativi di JavaScript (import / export). Per evitare blocchi di sicurezza CORS da parte del browser, è necessario avviare l'app tramite un server locale anziché aprire direttamente il file HTML.

Prerequisiti

Visual Studio Code

Estensione Live Server (di Ritwick Dey) installata su VS Code

Passaggi

Clona o scarica il progetto sul tuo computer:

git clone https://github.com/tuo-username/meteo-app.git


Apri la cartella meteo-app all'interno di Visual Studio Code.

Assicurati che la struttura dei file sia integra (index.html, css/, js/).

Fai clic con il tasto destro sul file index.html nell'esplora risorse di VS Code e seleziona Open with Live Server (oppure clicca su Go Live nella barra di stato in basso a destra).

Il browser aprirà automaticamente l'app all'indirizzo http://127.0.0.1:5500.

(Nota: Open-Meteo non richiede registrazione né chiavi API, quindi l'applicazione è immediatamente funzionante senza configurazioni .env).

🚀 Guida all'uso

Digita il nome di una località nel campo di testo (es. Roma, Milano, Tokyo, New York).

Premi il pulsante Cerca (o il tasto Invio sulla tastiera).

Attendi il breve messaggio "Ricerca in corso...".

Consulta la scheda meteo generata con il nome completo della località, la temperatura arrotondata, lo stato del cielo, l'umidità e il vento.

In caso di errore di battitura, verrà mostrato un avviso rosso che ti inviterà a ripetere la ricerca.

📸 Output di esempio

Cercando "Napoli", l'interfaccia restituisce una scheda strutturata in questo modo:

+---------------------------------------+
|              Meteo Live               |
|  [ Napoli                  ] [Cerca]  |
|---------------------------------------|
|  Napoli, Italia                  ☀️   |
|                                       |
|  22°C                                 |
|  Cielo sereno                         |
|                                       |
|  +---------------+ +---------------+  |
|  | UMIDITÀ       | | VENTO         |  |
|  | 58%           | | 14 km/h       |  |
|  +---------------+ +---------------+  |
+---------------------------------------+


🔮 Miglioramenti futuri

[ ] Geolocalizzazione automatica: Integrare l'API navigator.geolocation del browser per rilevare la posizione dell'utente con un clic.

[ ] Cronologia ricerche: Salvare le ultime 3–5 città cercate tramite localStorage per un accesso rapido.

[ ] Icone SVG personalizzate: Sostituire le emoji di sistema con un set di icone vettoriali animate nella cartella assets/icons/.

[ ] Cambio unità di misura: Aggiungere un selettore per passare da gradi Celsius (°C) a Fahrenheit (°F).

[ ] Tema dinamico: Cambiare il gradiente dello sfondo in base all'ora del giorno (giorno/notte) o alle condizioni atmosferiche.