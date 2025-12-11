# Guida alla Pubblicazione su Apple App Store

## Prerequisiti

### 1. Account Apple Developer
- Registrati su [Apple Developer Program](https://developer.apple.com/programs/) (99$/anno)
- Completa la verifica dell'identità

### 2. Strumenti Necessari
- **Mac** con macOS Monterey o successivo
- **Xcode 15** o successivo (scaricabile gratuitamente dall'App Store)
- iPhone/iPad per i test (opzionale ma consigliato)

---

## Passaggi per la Compilazione

### 1. Trasferire il Progetto sul Mac

```bash
# Opzione A: Clona da repository Git
git clone <your-repo-url>
cd condition_report_app

# Opzione B: Scarica lo ZIP e decomprimi
```

### 2. Installare le Dipendenze

```bash
# Installa Node.js se non presente
brew install node

# Installa pnpm
npm install -g pnpm

# Installa le dipendenze del progetto
pnpm install

# Build del progetto web
pnpm build

# Sincronizza con iOS
npx cap sync ios
```

### 3. Aprire il Progetto in Xcode

```bash
npx cap open ios
```

Questo aprirà automaticamente Xcode con il progetto iOS.

### 4. Configurare il Signing

1. In Xcode, seleziona il progetto **App** nel navigator
2. Vai su **Signing & Capabilities**
3. Seleziona il tuo **Team** (il tuo account Apple Developer)
4. Xcode genererà automaticamente i certificati necessari

### 5. Configurare il Bundle Identifier

Il Bundle Identifier è attualmente impostato su: `com.conditionreport.app`

Se vuoi cambiarlo:
1. In Xcode, vai su **General** > **Identity**
2. Modifica il **Bundle Identifier** con il tuo dominio inverso (es. `com.tuaazienda.conditionreport`)

### 6. Testare su Dispositivo

1. Collega il tuo iPhone/iPad al Mac
2. Seleziona il dispositivo dal menu in alto in Xcode
3. Premi **Cmd + R** per compilare e installare

### 7. Creare l'Archive per App Store

1. Seleziona **Any iOS Device** come destinazione
2. Menu **Product** > **Archive**
3. Attendi il completamento della compilazione
4. Si aprirà l'**Organizer** con l'archive

### 8. Caricare su App Store Connect

1. Nell'Organizer, clicca **Distribute App**
2. Seleziona **App Store Connect**
3. Segui la procedura guidata
4. L'app verrà caricata su App Store Connect

---

## Configurazione App Store Connect

### 1. Creare l'App su App Store Connect

1. Vai su [App Store Connect](https://appstoreconnect.apple.com)
2. **My Apps** > **+** > **New App**
3. Compila i campi:
   - **Platforms**: iOS
   - **Name**: Condition Report
   - **Primary Language**: Italian
   - **Bundle ID**: Seleziona quello configurato in Xcode
   - **SKU**: Un identificativo unico (es. CONDREPORT001)

### 2. Informazioni dell'App

#### Descrizione (Italiano)
```
Condition Report è l'applicazione professionale per la documentazione digitale delle condizioni conservative di beni culturali e oggetti di valore.

FUNZIONALITÀ PRINCIPALI:

• Creazione rapida di condition report con foto annotate
• Riconoscimento automatico dei difetti tramite intelligenza artificiale
• Generazione automatica di descrizioni professionali
• Trascrizione vocale per inserimento rapido durante le ispezioni
• Export PDF conforme allo standard EN 16095
• Gestione di oggetti singoli e lotti di produzione
• Dashboard con statistiche e ricerca avanzata

IDEALE PER:
- Musei e gallerie d'arte
- Case d'asta
- Magazzini di logistica artistica
- Restauratori e conservatori
- Collezionisti privati

L'app supporta 8 lingue: Italiano, Inglese, Francese, Tedesco, Spagnolo, Portoghese, Olandese e Svedese.
```

#### Parole Chiave
```
condition report, conservazione, beni culturali, museo, arte, ispezione, difetti, restauro, documentazione, inventario
```

#### Categoria
- **Primary**: Business
- **Secondary**: Productivity

### 3. Screenshot Richiesti

Devi fornire screenshot per:
- iPhone 6.7" (iPhone 14 Pro Max)
- iPhone 6.5" (iPhone 11 Pro Max)
- iPhone 5.5" (iPhone 8 Plus)
- iPad Pro 12.9"

**Suggerimento**: Usa il simulatore di Xcode per catturare gli screenshot.

### 4. Privacy Policy

È obbligatoria una Privacy Policy. Deve includere:
- Quali dati vengono raccolti
- Come vengono utilizzati
- Con chi vengono condivisi
- Come contattarti

Puoi usare generatori online come [TermsFeed](https://www.termsfeed.com/) o [Iubenda](https://www.iubenda.com/).

### 5. Informazioni sul Contatto

- **Support URL**: Il tuo sito web con pagina di supporto
- **Marketing URL**: (opzionale) Pagina marketing dell'app
- **Privacy Policy URL**: Link alla privacy policy

---

## Revisione Apple

### Tempi di Revisione
- Prima sottomissione: 24-48 ore (può variare)
- Aggiornamenti: solitamente più veloci

### Motivi Comuni di Rifiuto

1. **Crash o bug evidenti**: Testa accuratamente prima di inviare
2. **Metadati incompleti**: Compila tutti i campi richiesti
3. **Screenshot non conformi**: Devono mostrare l'app reale
4. **Privacy Policy mancante**: Obbligatoria
5. **Permessi non giustificati**: Spiega perché servono fotocamera, microfono, ecc.

### Note per i Permessi

L'app richiede questi permessi (già configurati in Info.plist):
- **Fotocamera**: Per scattare foto degli oggetti
- **Libreria Foto**: Per selezionare/salvare immagini
- **Microfono**: Per la trascrizione vocale

---

## Comandi Utili

```bash
# Rebuild completo
pnpm build && npx cap sync ios

# Aprire Xcode
npx cap open ios

# Aggiornare i plugin Capacitor
npx cap update ios

# Verificare la configurazione
npx cap doctor
```

---

## Supporto

Per problemi tecnici:
- [Documentazione Capacitor](https://capacitorjs.com/docs)
- [Apple Developer Forums](https://developer.apple.com/forums/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/capacitor)
