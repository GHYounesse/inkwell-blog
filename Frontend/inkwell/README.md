# Inkwell frontend

React 19, TypeScript, Vite and Tailwind CSS v4. Talks to the Django API in `Backend/Inkwell`.

```powershell
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest
npm run lint
npm run build
```

The API URL comes from `VITE_API_URL` and defaults to `http://127.0.0.1:8000/api/`.

## Where to change things

| I want to change… | Edit |
| --- | --- |
| Landing page wording | `src/content/landing.ts` |
| Site name, tagline, nav labels, footer text | `src/content/site.ts` |
| Posts feed, login, register and password-reset wording | `src/content/pages.ts` |
| Look of the log in / register / reset pages | `src/components/auth/AuthLayout.tsx` |
| Colors, dark mode values | `src/styles/theme.css` (CSS variables) |
| Which Tailwind utility maps to which token | `@theme inline` block in `src/index.css` |
| Button, link and input styles | `src/lib/ui.ts` |
| Page widths and section spacing | `src/components/ui/Container.tsx`, `Section.tsx` |
| URLs and query-string names | `src/routes.ts` |
| Page size, storage keys | `src/config.ts` |
| API calls | `src/api/blog.ts` |

## How it is organised

```
src/
  content/      All user-facing text, grouped by page
  components/
    ui/         Small shared pieces: Container, Section, StatusMessage, PostMeta, FormField…
    landing/    One file per landing-page section
    posts/      Pieces of the posts feed
  pages/        Thin pages that fetch data and compose components
  hooks/        useRequest (loading / error / ready) and the hooks built on it
  api/          One function per endpoint
  lib/          Pure helpers (formatting, shared class strings)
```

Add a landing section: create a component in `components/landing/`, add its text to
`content/landing.ts`, and place it in `pages/Landing.tsx`.

Add a page: create it in `pages/`, add its path to `routes.ts` and a `<Route>` in `App.tsx`.

Add an endpoint: add a function to `api/blog.ts`, then a hook that wraps it in `useRequest`.

## Tests

Tests sit next to the code (`*.test.ts` / `*.test.tsx`). Pages are tested with the API module
mocked, so no server is needed.
