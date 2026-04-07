# Bosta File System

A modern, in-browser file explorer built with Next.js.  
Users can create folders and text files, rename items, delete entries, and edit file content through a clean UI.

> Note: data is stored in application memory using React state. Refreshing the page resets the file system .

## Tech Stack

- **Next.js 16** (App Router)
- **React 19** + **TypeScript**
- **Tailwind CSS** (with system-based light/dark theming)
- **React Context API** + **`useReducer`** for centralized file-system state

## Features

- File and folder creation
- Rename and delete operations
- In-app text editor for file content
- Tree navigation with breadcrumbs and directory listing
- Keyboard and screen-reader friendly semantics

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Deployment

### Vercel (Recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep default Next.js build settings.
4. Deploy to get a production URL and automatic preview deployments per branch/PR.

### Netlify

1. Push the repository to a Git provider.
2. Create a new site from Git in [Netlify](https://app.netlify.com/).
3. Use `npm run build` as the build command, and follow Netlify's [Next.js guide](https://docs.netlify.com/frameworks/next-js/overview/).

## Accessibility and Performance

- Uses semantic layout elements (`header`, `nav`, `main`, `section`) and a skip-link pattern.
- Uses accessible tree semantics (`tree`, `treeitem`, `aria-expanded`, `aria-selected`).
- Optimizes expensive list rendering with memoization (`useMemo`, `React.memo`).

## Project Structure

- `src/context/FileSystemContext.tsx` - context provider and hooks
- `src/lib/fs/*` - types, tree helpers, and reducer
- `src/components/fs/*` - explorer UI (tree, breadcrumbs, listing, editor, dialog)
