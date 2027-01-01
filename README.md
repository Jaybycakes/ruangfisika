# Ruang Fisika 🔬

**Ruang Fisika** is a free, bilingual (Bahasa Indonesia / English) set of interactive physics simulations for Indonesian high schools, organised around the **Kurikulum Merdeka**. It runs in any browser, works on a classroom projector, and keeps working offline after the first visit.

🌐 **Live site:** [ruangfisika.vercel.app](https://ruangfisika.vercel.app)

## What's inside

- **14 simulation units** tagged by curriculum phase:
  - **Fase E (kelas 10):** Pengukuran & Besaran, Energi Terbarukan, Pemanasan Global
  - **Fase F (kelas 11–12):** Vektor, Gerak Lurus, Gerak Parabola, Hukum Newton, Dinamika Rotasi, Usaha & Energi, Momentum & Impuls, Getaran Harmonis, Gelombang Mekanik, Cahaya & Optik, Listrik Statis
- **Practice quizzes** for every unit (350 questions in each language) with instant feedback and answer review
- **Kuis Kustom:** mix questions from several units and print a worksheet with an answer key
- **Teacher guides** (`/panduan`) with learning objectives, step-by-step activities, discussion questions and common misconceptions
- **Projector mode**, dark mode, and a one-click ID/EN switch
- **Offline mode:** a service worker saves every unit after the first visit, and the site can be installed on a phone or laptop

## Impact tracking

The site uses Vercel Web Analytics (free, cookieless) to count page views and an anonymous `quiz_complete` event (unit, number of questions, score rounded to 10%). No accounts are needed. Outside a class, quiz scores stay in the student's browser.

**Teacher class codes** (`/kelas.html`): a teacher creates a six-letter code, and each student types only their roll number (no name) before the quiz. The roll number and score are stored in a private Vercel Blob store and shown only to whoever holds the teacher's secret link. Class data is deleted automatically 180 days after the class is made, and the teacher can delete one student's scores or the whole class. The quiz also runs offline: the student link carries the class settings, and scores wait on the device until the internet is back.

## Tech Stack

- **[TanStack Start](https://tanstack.com/start)** — full-stack React framework (React 19)
- **[TanStack Router](https://tanstack.com/router)** & **[TanStack Query](https://tanstack.com/query)** — routing and data fetching
- **[Vite](https://vitejs.dev/)** — build tool and dev server
- **TypeScript**
- **[Tailwind CSS 4](https://tailwindcss.com/)** with **[Radix UI](https://www.radix-ui.com/)** primitives (shadcn-style components)
- **[p5.js](https://p5js.org/)** — powers the interactive physics simulations/canvases
- **React Hook Form** + **Zod** — form handling and validation
- Built and scaffolded with **[Lovable](https://lovable.dev/)**

## Getting Started

This project uses [bun](https://bun.sh/) as its package manager.

```bash
# Install dependencies
bun install

# Start the dev server
bun run dev

# Build for production
bun run build

# Preview the production build
bun run preview
```

### Other useful scripts

```bash
bun run lint     # Lint the codebase with ESLint
bun run format   # Format the codebase with Prettier
```

## Project Structure

```
ruangfisika/
├── src/              # Dashboard, teacher guides and routing (React + TanStack Start)
├── public/           # Standalone simulation pages (unitN-*.html), quiz banks, shared runtime, service worker
├── .lovable/          # Lovable project configuration
├── vite.config.ts     # Vite configuration
├── tsconfig.json       # TypeScript configuration
└── components.json     # shadcn/Radix UI component configuration
```

## Adding a unit

1. Add the page as `public/unitN-name.html` (copy an existing unit for the header, tabs and quiz wiring).
2. Register it in `src/lib/curriculum.ts` and `public/rf-shared.js` with its `phase` (E or F).
3. Add its questions to `public/quiz-bank.js` and `public/quiz-bank-en.js` (same order in both).
4. Add a teacher guide in `src/lib/guides.ts` and the page to `PAGES` in `public/sw.js`.

## Author

Built by Sean Gozali ([@Jaybycakes](https://github.com/Jaybycakes)), a high school student in Jakarta.

## Contributing

This project is under active development. Issues and pull requests are welcome — see the [Issues](https://github.com/Jaybycakes/ruangfisika/issues) tab to report bugs or suggest new simulation modules.
