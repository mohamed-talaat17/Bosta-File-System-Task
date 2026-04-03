# Bosta File System (Next.js)

In-browser file explorer: create folders, text files, rename, delete, and edit content. All data lives in React state (memory only — refreshing the page resets it).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS** for layout and theming (light/dark follows system preference)
- **React Context API** + **`useReducer`** for global file-system state (no prop drilling)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

## Deploy

### Vercel (recommended for Next.js)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. In [Vercel](https://vercel.com/new), import the repo.
3. Leave defaults (framework: Next.js, build: `next build`, output handled automatically).
4. Deploy — you get a production URL and preview deployments on every branch/PR.

### Netlify

1. Push the repository to a Git host.
2. In [Netlify](https://app.netlify.com/), add a new site from Git.
3. Set **build command** to `npm run build` and follow Netlify’s [Next.js on Netlify](https://docs.netlify.com/frameworks/next-js/overview/) setup (their Next runtime/plugin picks up the App Router automatically in current Netlify flows).

## Accessibility & performance notes

- Skip link to main content, semantic regions (`header`, `nav`, `main`/`section`), and a native `<dialog>` for name prompts.
- Tree uses ARIA roles `tree` / `treeitem` with `aria-expanded` / `aria-selected` where appropriate.
- Expensive lists are memoized (`useMemo` / `React.memo`) for tree nodes and directory rows.

## Project layout (high level)

- `src/context/FileSystemContext.tsx` — provider and hooks
- `src/lib/fs/*` — types, tree helpers, and reducer
- `src/components/fs/*` — UI: explorer shell, tree, breadcrumbs, listing, editor, name dialog
# Bosta-File-System-Task
