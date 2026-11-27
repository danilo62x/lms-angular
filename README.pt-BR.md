# Template de plataforma de cursos online (LMS) (Angular 19 + Tailwind CSS 4)

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
![Free](https://img.shields.io/badge/price-free-brightgreen)

Um front-end de LMS (learning management system) construído com Angular 19 (componentes standalone) e Tailwind CSS v4. Ele cobre o que uma plataforma de cursos precisa do lado do aluno: um site público com catálogo de cursos, páginas de detalhe do curso e busca, mais uma área do aluno protegida por auth com dashboard de progresso, player de aula, quizzes, certificados e perfil. Todo o conteúdo é dado mockado em arquivos TypeScript, então o projeto roda sem backend.

## Páginas incluídas

17 páginas roteadas, todas carregadas de forma lazy com `loadComponent`.

Site público (10 páginas, layout com navbar e footer; as páginas de auth usam layout em branco):

- Landing (`/`): hero, categorias, cursos em destaque e mais vendidos, instrutores
- Catálogo (`/cursos`): grid de cursos com filtros (categoria, nível, preço, avaliação), ordenação e busca
- Categoria (`/categoria/:slug`): catálogo restrito a uma das 6 categorias
- Busca (`/busca`): busca por texto na lista de cursos
- Curso (`/curso/:slug`): acordeão do currículo, card do instrutor, avaliações, cursos relacionados e ação de matrícula
- Sobre (`/sobre`) e Contato (`/contato`): páginas institucionais
- Login (`/login`), Registro (`/registro`) e Esqueci a senha (`/esqueci-senha`): formulários de auth

Área do aluno (7 páginas, layout com sidebar e topbar, protegidas pelo `authGuard`):

- Dashboard (`/app`): KPIs de progresso e gráficos renderizados com ng-apexcharts
- Meus cursos (`/app/meus-cursos`): cursos matriculados com barras de progresso
- Player de aula (`/app/curso/:slug/aula/:id`): player de vídeo, currículo na lateral e marcar como concluída
- Quiz (`/app/quiz/:id`): perguntas com correção e tela de resultado
- Certificados (`/app/certificados`): certificados dos cursos concluídos
- Perfil (`/app/perfil`): dados do aluno e conquistas
- Não encontrado: 404 catch-all (`**`)

## Stack

- Angular 19.0: componentes standalone, sem NgModules, rotas lazy com `loadComponent`
- TypeScript 5.6, RxJS 7.8, zone.js 0.15
- Tailwind CSS 4.0, pré-compilado com `@tailwindcss/cli` 4.3 (veja a nota abaixo)
- ApexCharts 5.13 através do `ng-apexcharts` 1.15 (encapsulado em `components/ui/apex-chart.component.ts`)
- Transloco 8.3 (`@jsverse/transloco`) para i18n (pt-BR, en, es)
- `@angular/service-worker` 19.2 com `ngsw-config.json` para o build PWA

Sobre o setup do Tailwind: os scripts npm rodam `tailwindcss -i src/styles.css -o src/styles.tw.css` antes do `ng serve` e do `ng build`, porque o pipeline esbuild do Angular não escaneia templates inline de componentes. O `src/styles.css` fixa os globs de origem com `@source "./app/**/*.{html,ts}"`, então as classes utilitárias usadas dentro dos decorators de componente são detectadas.

## Requisitos

- Node.js 18.19 ou mais recente (requisito do Angular 19)
- npm (incluso no Node)

## Como rodar

```bash
npm install
npm run dev
```

O `npm run dev` (ou `npm start`) primeiro compila o CSS do Tailwind e depois roda `ng serve` em http://localhost:4200.

## Build de produção

```bash
npm run build
```

O comando compila o CSS do Tailwind e roda `ng build`. A saída vai para `dist/`. O build de produção registra o service worker do Angular e inclui um web manifest, então é instalável como PWA.

## Estrutura do projeto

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
    lib/format.ts        helpers de moeda, data e duração
    pages/
      public/            10 páginas
      app/               7 páginas
    app.routes.ts        tabela de rotas com lazy loading e guard de auth
  styles.css             Tokens do tema Tailwind v4 (compilado para styles.tw.css)
public/
  assets/i18n/           pt-BR.json, en.json, es.json (Transloco)
  manifest.webmanifest   manifest e ícones do PWA
```

## Temas e customização

O Tailwind CSS v4 é configurado em CSS, não em arquivo de configuração JavaScript. Todos os tokens de design ficam em `src/styles.css`, dentro do bloco `@theme`: a escala de cor da marca (`--color-brand-25` a `--color-brand-950`, cor base `#465fff`), a escala de cinzas, tamanhos de título, a fonte Outfit e breakpoints extras (`2xsm`, `xsm`, `3xl`). Altere um token ali, rode `npm run tailwind:build` de novo (os scripts de dev e build já fazem isso), e todas as classes utilitárias que o usam acompanham. O dark mode é baseado em classe (`@custom-variant dark`) e alternado pelo serviço de UI.

### Conectando uma API real

Todo o conteúdo vem de `src/app/data/`. O `courses.ts` gera 12 cursos a partir de seeds (6 categorias e 5 instrutores definidos em `categories.ts`), cada um com módulos, aulas, avaliações e um quiz gerado; `achievements.ts` guarda as conquistas do perfil e `query.ts` os helpers de filtro e ordenação. O estado de matrícula e progresso fica em `core/services/enrollment.service.ts`, e o login fake em `core/services/auth.service.ts`. Para conectar um backend, troque os imports de `src/app/data/` por chamadas HTTP (`HttpClient` do Angular) e mantenha as interfaces de `data/types.ts` como contrato.

### Internacionalização

As strings de interface carregam em tempo de execução via Transloco a partir de `public/assets/i18n/` (pt-BR, en, es), com um seletor de idioma no header. Os caminhos de rota e o conteúdo mockado estão em português.

## Outras stacks

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/lms-react
- Vue 3: https://github.com/danilo62x/lms-vue3
- Laravel 11: https://github.com/danilo62x/lms-laravel
- HTML estático: https://github.com/danilo62x/lms-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

MIT. Veja [LICENSE](./LICENSE).
