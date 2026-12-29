# DresS

Guardaroba personale in italiano, local-first e installabile. Deriva da [Clueless](https://github.com/aryan-madan/Clueless) sotto GNU AGPL v3.

## Windows

Node 24. Dalla cartella del progetto eseguire `npm ci`, `npm run dev` e aprire l'indirizzo mostrato. `npm test` controlla la logica. `npm run build` produce dist. Per collaudare la build usare `npm run preview`. Per i test browser installare Chromium con `npx playwright install chromium` e usare `npm run test:e2e`. La prova del modello reale richiede `$env:DRESS_MODEL_TEST='1'` e una prima connessione internet.

## iPhone

Aprire il sito HTTPS in Safari e scegliere Condividi → Aggiungi alla schermata Home. Il guardaroba resta in questo browser e su questo dispositivo. Il trasferimento avviene con Dati → Scarica backup e Apri backup. Conservare il file prima di cancellare i dati del browser.

Caricare o scattare una foto, scegliere nome e categoria, eventualmente rimuovere lo sfondo e salvare. Nella sezione Outfit usare + per comporre manualmente, la bacchetta per generare o Completa mantenendo i capi scelti per la modalità semi-automatica.

Le funzioni locali operano offline dopo il primo caricamento. Lo scontorno scarica il modello IMG.LY alla prima richiesta. Foto e inferenza restano sul dispositivo. Ricerca e importazione da rete richiedono internet. Open Products Facts ha copertura parziale. Per siti che bloccano CORS è disponibile il completamento manuale. Non sono incluse foto commerciali di terzi.

## Pubblicazione

Il percorso configurato è /DresS/. Creare la repository pubblica DresS, caricare questi sorgenti sul ramo main e scegliere GitHub Actions nelle impostazioni Pages. Il workflow esegue test, build e test browser prima del deploy. Per un nome diverso adattare base, manifest id, start_url e scope in vite.config.ts.

## Licenze e limiti verificati

Consultare LICENSE, NOTICE.md, ANALISI.md e PLAN.md. Il build genera public/THIRD_PARTY.txt dai pacchetti effettivamente installati. I pesi BRIA e gli asset dimostrativi originali sono esclusi.

L'audit npm segnala Zod, dipendenza di IMG.LY 1.7.0, per GHSA-mrhx-c7xc-m3w5. In questo progetto Zod è interno al pacchetto e valida una configurazione fissa. Il backup usa una validazione separata con limiti. Nessun input utente viene passato agli schemi di array Zod. L'avviso resta aperto a livello di dipendenza. Non è stato applicato un override incompatibile a Zod 4.

I test Chromium con schermo mobile non sostituiscono un collaudo su iPhone fisico. Lo spazio IndexedDB e la cache dipendono dal browser. I backup non sono cifrati. Limite foto in ingresso 20 MB e backup 100 MB. Nessun cloud, account obbligatorio, API a pagamento o server applicativo.

