# DresS · piano di sviluppo

**Stato al 29 dicembre 2026** — Implementazione locale presente. Test e build eseguiti per M1–M5. Collaudo Chromium mobile eseguito. Pubblicazione M6 in attesa di autenticazione GitHub. Test fisici iPhone e fotocamera reale pendenti.

**A ogni milestone**, a partire da M1, eseguire in PowerShell `npm test` e `npm run build` più le prove indicate. Mantenere i test precedenti. Usare `npm ci` su checkout pulito e dopo variazioni del lock. Annotare sotto la milestone data, commit, esiti ed eventuali limiti in una riga. Spuntare soltanto a verifica conclusa.

## [ ] M1 · Base web e PWA

- Importare selettivamente Clueless secondo [ANALISI.md](ANALISI.md). Conservare LICENSE e avvisi. Ripulire dipendenze, percorsi nativi e caricamento iniziale del modello. Mantenere funzioni e componenti web già utili. Impostare italiano e navigazione mobile.
- Attivare vite-plugin-pwa, icone PNG 192/512 e Apple touch 180, modalità standalone, cache della sola app e percorso di progetto coerente con manifest, start URL e scope. Configurare il comando di test più leggero disponibile, ad esempio Node test runner per logica pura.
- **Prove** — Installazione riproducibile, primo test reale sul codice riusato, build servita da sottocartella, manifest e icone raggiungibili, service worker attivo, riapertura offline. Nessun download del modello all'avvio.

## [ ] M2 · Foto, scontorno e catalogo

- Acquisire da fotocamera o libreria, ridimensionare prima di elaborare, mostrare anteprima. Usare un solo motore IMG.LY con runtime compatibile. Consentire salvataggio dell'originale in caso di errore. Gestire l'avanzamento, il primo scaricamento e la cache senza bloccare il resto dell'app.
- Estendere il modulo IndexedDB e il form con nome, categoria, colore, codice e link facoltativi. Aggiungere modifica, ricerca locale per nome e codice e cancellazione coerente. Usare valori persistenti per foto e miniature.
- **Prove** — Scatto e file, caso trasparente verificato, errore modello, secondo scontorno offline, nessun invio di foto osservato in rete. Riapertura, modifica, spazio insufficiente, eliminazione durante l'elaborazione. Verificare che un aggiornamento tardivo non ripristini un capo eliminato.

## [ ] M3 · Barcode, prodotti e link

- Caricare ZXing all'apertura dello scanner. Usare fotocamera posteriore su HTTPS, arrestare le tracce alla chiusura. Consentire codice manuale. Conservare gli zeri iniziali.
- Integrare entrambe le ricerche esterne verificate in ANALISI.md. Consentire scelta, anteprima e correzione prima di salvare. Per un link Open Products Facts compilare i dati dalla scheda. Supportare anche URL diretti di immagini importabili. Con CORS bloccato mostrare il limite e offrire compilazione manuale.
- **Prove** — EAN/UPC di esempio, permesso negato, ricerca per nome e codice, assenza di risultati, rete assente, errore 429, link valido, URL non sicuro, CORS negato. Simulare risposte nei test automatici e verificare separatamente il servizio reale. Il capo importato deve riaprirsi offline.

## [ ] M4 · Outfit e salvataggio

- Riutilizzare l'editor e una sola funzione di composizione. In manuale sceglie tutto l'utente. In automatico si parte da zero. In semi-automatico mantenere i capi già scelti e completare gli spazi liberi. Distinguere abito intero e combinazione sopra/sotto.
- **Prove** — Tutte e tre le modalità, scelta fissata anche senza top, nessun duplicato, guardaroba vuoto o incompleto. Verificare salvataggio, riapertura, modifica, eliminazione, miniature e comportamento quando si rimuove un capo usato. Non sovrascrivere outfit involontariamente.

## [ ] M5 · Backup e ripristino

- Esportare un file versionato con metadati, immagini, outfit e riferimenti. Preferire JSON se il formato esistente lo permette. Validare versione, dimensioni, tipi, ID e riferimenti prima della scrittura. Mostrare il riepilogo, confermare la sostituzione e ripristinare in una sola transazione IndexedDB. Nessun caricamento in rete.
- **Prove** — Confrontare prima e dopo l'importazione in archivio vuoto. Provare anche archivio popolato, annullamento, file troncato, versione ignota, riferimenti errati e fallimento della scrittura. I dati precedenti devono restare intatti dopo qualsiasi errore. Provare il passaggio da e verso File su iPhone.

## [ ] M6 · Rilascio su GitHub Pages

- Verificare titolare e repository di destinazione senza sovrascrivere progetti esistenti. Pubblicare sorgenti e avvisi, compreso il collegamento in app alla revisione distribuita. Tenere privati dati e backup. Usare GitHub Actions con installazione pulita, test, build e deploy del solo `dist` dopo esito positivo. Impostare [base Vite](https://vite.dev/guide/static-deploy.html#github-pages) a `/DresS/` solo se corrisponde al percorso effettivo.
- **Prove** — Verificare URL HTTPS reale, icone, aggiornamento senza perdita dati, scansione, ricerca, importazione e avvio offline. Su iPhone seguire [la guida Apple](https://support.apple.com/it-it/guide/iphone/iphea86e5236/ios), avviare dalla Home, chiudere e riaprire in modalità aereo. Riprovare scontorno a cache pronta, outfit e ripristino. Se manca il dispositivo, registrare la prova come pendente anche dopo il deploy.
- Consegnare URL pubblico, revisione, comandi essenziali per Windows e istruzioni di installazione e backup. Chiarire che la cancellazione dei dati locali può comportarne la perdita.

## Registro essenziale

- M1 · Test IndexedDB e build passati. Manifest, asset, service worker e riapertura offline verificati con Playwright a 390 px.
- M2 · Test catalogo, eliminazione e build passati. Caricamento foto verificato in browser. Scontorno reale IMG.LY con trasparenza verificata, ripetuto offline dopo ricarica. Nessun POST durante il trattamento. Non verificati iPhone fisico e memoria insufficiente.
- M3 · Test con fixture per ricerca nome/codice, URL, 429 e build passati. ZXing legge un EAN-13 sintetico. Fotocamera reale ancora da verificare. Test HTTP esterno svolto nella preparazione. Copertura catalogo parziale.
- M4 · Test composizione automatica e semi-automatica con scelte fissate passati, così come build e salvataggio outfit nel browser.
- M5 · Backup, ripristino, riferimenti, duplicati e rollback su errore passati. Download e reimportazione verificati con Playwright. Prova con app File su iPhone pendente.
- M6 · Workflow pronto con test, build e deploy. Installazione npm ci verificata. GitHub connector riconosce maxpowerdnd211-source. Repository DresS assente alla verifica. Browser GitHub non autenticato e Git Credential Manager senza credenziali utilizzabili. Nessun sito pubblicato.

Le caselle delle milestone restano aperte dove includono prove hardware o pubblicazione ancora pendenti. Il dettaglio dei limiti è in README.md.

Verifica conclusiva locale — npm ci riuscito. 12 test di logica passati. Build TypeScript/Vite/PWA riuscita. 5 test Playwright passati su Chromium a 390×844, senza errori JavaScript nel percorso principale. Test reale IMG.LY passato separatamente in 17,9 secondi, incluso secondo trattamento offline dopo riapertura. Nel comando standard viene saltato per evitare download inutili. Restano da verificare iPhone fisico, fotocamera fisica, condizioni di spazio esaurito, aggiornamento da una versione pubblicata e sito GitHub Pages.
