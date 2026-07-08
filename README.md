# Online course platform (LMS) template (Angular 19 + Tailwind CSS 4)

[Leia em português](./README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
![Free](https://img.shields.io/badge/price-free-brightgreen)

A learning management system front end built with Angular 19 (standalone components) and Tailwind CSS v4. It covers what a course platform needs on the student side: a public site with a course catalog, course detail pages and search, plus an auth-guarded student area with a progress dashboard, lesson player, quizzes, certificates and profile. All content is mock data in TypeScript files, so the project runs without a backend.

Live preview: https://template.dev.br/preview/lms-angular/

## Pages included

17 routed pages, all lazy loaded with `loadComponent`.

Public site (10 pages, navbar and footer layout; auth pages use a blank layout):

- Landing (`/`): hero, categories, featured and best-selling courses, instructors
- Catalog (`/cursos`): course grid with filters (category, level, price, rating), sorting and search
- Category (`/categoria/:slug`): catalog scoped to one of the 6 categories
- Search (`/busca`): text search over the course list
- Course (`/curso/:slug`): curriculum accordion, instructor card, reviews, related courses and enroll action
- About (`/sobre`) and Contact (`/contato`): institutional pages
- Login (`/login`), Register (`/registro`) and Forgot password (`/esqueci-senha`): auth forms

Student area (7 pages, sidebar and topbar layout, guarded by `authGuard`):

- Dashboard (`/app`): progress KPIs and charts rendered with ng-apexcharts
- My courses (`/app/meus-cursos`): enrolled courses with progress bars
- Lesson player (`/app/curso/:slug/aula/:id`): video player, curriculum sidebar and mark-as-complete
- Quiz (`/app/quiz/:id`): questions with correction and a result screen
- Certificates (`/app/certificados`): certificates for completed courses
- Profile (`/app/perfil`): student data and achievements
- Not found: catch-all 404 (`**`)

## Tech stack

- Angular 19.0: standalone components, no NgModules, lazy `loadComponent` routes
- TypeScript 5.6, RxJS 7.8, zone.js 0.15
- Tailwind CSS 4.0, precompiled with `@tailwindcss/cli` 4.3 (see the note below)
- ApexCharts 5.13 through `ng-apexcharts` 1.15 (wrapped in `components/ui/apex-chart.component.ts`)
- Transloco 8.3 (`@jsverse/transloco`) for i18n (pt-BR, en, es)
- `@angular/service-worker` 19.2 with `ngsw-config.json` for the PWA build

About the Tailwind setup: the npm scripts run `tailwindcss -i src/styles.css -o src/styles.tw.css` before `ng serve` and `ng build`, because the Angular esbuild pipeline does not scan inline component templates. `src/styles.css` pins the source globs with `@source "./app/**/*.{html,ts}"`, so utility classes used inside component decorators are picked up.

## Requirements

- Node.js 18.19 or newer (Angular 19 requirement)
- npm (bundled with Node)

## Getting started

```bash
npm install
npm run dev
```

`npm run dev` (or `npm start`) first compiles the Tailwind CSS, then runs `ng serve` at http://localhost:4200.

## Build for production

```bash
npm run build
```

This compiles the Tailwind CSS and runs `ng build`. Output goes to `dist/`. The production build registers the Angular service worker and ships a web manifest, so it is installable as a PWA.

## Project structure

```
src/
  app/
    components/
      course/            catalog-view, course-card, curriculum-accordion,
                         filter-sidebar, sort-dropdown, category-card
      layout/            public-layout (navbar + footer), app-layout (sidebar + topbar)
      learn/             video-player
      ui/                apex-chart, kpi-card, progress-bar, rating-stars, tabs,
                         pagination, modal, toast-stack, ...
    core/
      guards/            auth.guard.ts
      services/          auth, enrollment, ui
      transloco-loader.ts
    data/                courses.ts, categories.ts, achievements.ts, query.ts, types.ts
    lib/format.ts        currency, date and duration helpers
    pages/
      public/            10 pages
      app/               7 pages
    app.routes.ts        route table with lazy loading and auth guard
  styles.css             Tailwind v4 theme tokens (compiled to styles.tw.css)
public/
  assets/i18n/           pt-BR.json, en.json, es.json (Transloco)
  manifest.webmanifest   PWA manifest and icons
```

## Theming and customization

Tailwind CSS v4 is configured in CSS, not in a JavaScript config file. All design tokens live in `src/styles.css` inside the `@theme` block: the brand color scale (`--color-brand-25` to `--color-brand-950`, base color `#465fff`), the gray scale, title sizes, the Outfit font and extra breakpoints (`2xsm`, `xsm`, `3xl`). Change a token there, rerun `npm run tailwind:build` (the dev and build scripts already do this), and every utility class that uses it follows. Dark mode is class-based (`@custom-variant dark`) and toggled by the UI service.

### Wiring a real API

All content comes from `src/app/data/`. `courses.ts` generates 12 courses from seed data (6 categories and 5 instructors defined in `categories.ts`), each with modules, lessons, reviews and a generated quiz; `achievements.ts` holds the profile badges and `query.ts` the filter and sort helpers. Enrollment and progress state live in `core/services/enrollment.service.ts`, and the fake login in `core/services/auth.service.ts`. To connect a backend, replace the imports from `src/app/data/` with HTTP calls (Angular `HttpClient`) and keep the interfaces in `data/types.ts` as the contract.

### Internationalization

Interface strings load at runtime through Transloco from `public/assets/i18n/` (pt-BR, en, es), with a language switcher in the header. Route paths and mock content are in Portuguese.

## Other stacks

This LMS is part of a template catalog where each vertical exists in several stacks (HTML, React, Vue 3, Angular, Laravel). The other LMS versions and the other verticals are listed at https://template.dev.br.

## Support this project

This template is free to use. If it saved you some time, you can support the project with a donation at https://template.dev.br/doar?template=lms-angular.

## License

MIT. See [LICENSE](./LICENSE).
