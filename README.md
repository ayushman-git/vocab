# Lexicon

A personal vocabulary trainer with spaced repetition. Built as a PWA so it works offline and can be installed on mobile.

## Features

- **Daily words** — a fresh set of curated words each day, fetched from the dictionary API with definitions, phonetics, and audio pronunciation. Adjustable count, reshuffle anytime.
- **Library** — your personal word collection. Filter by part of speech or mastery level. Add words via the dictionary lookup or from the daily set.
- **Spaced repetition (SM-2)** — three study modes, each feeding into the SM-2 algorithm to schedule reviews at optimal intervals.
  - **Flashcards** — self-rated recall. Keyboard: `Space` to reveal, `1–4` to rate.
  - **Multiple choice** — four options generated from your library. Keyboard: `1–4` to select.
  - **Fill in the blank** — type the word from memory.
- **Audio pronunciation** — tap the speaker icon on any word card or flashcard to hear it spoken.
- **Offline support** — service worker caches the app shell and dictionary API responses (30-day TTL).

## Stack

- Vite + React 18 + TypeScript
- `react-router-dom` (HashRouter) for navigation
- `vite-plugin-pwa` + Workbox for the service worker
- [Free Dictionary API](https://dictionaryapi.dev/) for lookups and audio
- `localStorage` for all persistence — no backend

## Development

```bash
npm install
npm run dev
```

```bash
npm run build   # production build
npm run preview # preview the built PWA locally
```
