# DresS · regole di lavoro

Leggi prima [ANALISI.md](ANALISI.md) e [PLAN.md](PLAN.md). Parti dal primo traguardo aperto. Conserva questi documenti e le modifiche locali. Il prompt di avvio è in [PROMPT-GPT6.md](PROMPT-GPT6.md).

## Vincoli

- PWA statica, italiana, mobile-first, installabile da Safari su iPhone. Sviluppo e build da Windows con Node, npm e PowerShell. Pubblicazione finale su GitHub Pages. Niente wrapper nativi, Mac obbligatorio, account utente, server applicativo, proxy, chiavi o servizi a pagamento.
- Adatta la parte web di Clueless alla revisione verificata. Mantieni React, TypeScript, Vite, Tailwind, IndexedDB e i componenti utili. Evita un nuovo scaffold, una seconda libreria UI e nuove astrazioni senza un caso concreto. Mantieni stabili gli identificatori delle categorie e traduci le etichette.
- Distribuisci il derivato con GNU AGPL v3. Conserva licenza e avvisi originali, indica provenienza, modifiche e date. Rendi accessibili dall'app licenza e sorgente corrispondente alla build, inclusi script e lockfile. Verifica separatamente le licenze di dipendenze, pesi, immagini e dati. Escludi gli asset dubbi.
- Un solo archivio IndexedDB con nome specifico per DresS. Preferisci il modulo esistente. Dexie solo se riduce davvero il codice di migrazione o transazione e sostituisce il livello precedente. Nessun doppio salvataggio.
- Foto, capi e outfit restano sul dispositivo. Nessun invio di immagini, telemetria, sincronizzazione o segreto nel client. Funzioni locali disponibili offline dopo la prima apertura e, per lo scontorno, dopo il primo scaricamento completo delle risorse. Non bloccare l'avvio sul modello.
- Rete solo per risorse statiche necessarie, ricerca esterna esplicita e link scelti dall'utente. Distingui sempre la ricerca nel guardaroba da quella prodotti. Niente estrazione forzata da siti che vietano l'accesso. Non salvare HTML remoto o URL temporanei come foto persistenti.
- Limita lo scopo alle funzioni di PLAN.md. Niente chatbot, meteo, calendario, login o altre estensioni. Evita dipendenze duplicate e chiamate a modelli generativi.

## Metodo

Lavora per modifiche piccole. Leggi i file interessati prima di intervenire. Usa fixture sintetiche nei test. Non versionare dati personali, backup, cartelle temporanee, node_modules o dist. A ogni milestone esegui test e build, correggi gli errori e registra in PLAN.md solo l'esito, la revisione e le eventuali verifiche sospese. Distingui emulazione e prove su iPhone reale. Non dichiarare verificato ciò che non hai eseguito.
