# Portfolio

Theresa De Ocampo's portfolio: a single page set around a 3D desk, where each
section frames a different part of the scene.

Built with React, TypeScript, Vite, Three.js, and Tailwind CSS (base styles).

## Scripts

```sh
npm install
npm run dev      # start the dev server
npm run build    # type-check, build, and prerender into dist/
npm run preview  # serve the production build
npm run lint
```

## Structure

| File                   | Purpose                                             |
| ---------------------- | --------------------------------------------------- |
| `src/App.tsx`          | Page content and scroll tracking                    |
| `src/Studio.tsx`       | Mounts the 3D scene, loaded separately from the page |
| `src/scene.ts`         | Renderer, camera compositions, and frame loop       |
| `src/furniture.ts`     | Desk, props, and lighting                           |
| `src/illustrations.ts` | Canvas-drawn textures, notebook pages, and monitor  |
| `src/index.css`        | Layout and styling for desktop and mobile           |
| `src/prerender.tsx`    | Build-time HTML and structured data for search      |
| `public/resume.pdf`    | Résumé; replace in place so its URL never changes   |

The scene draws only when something changes, and its shadows are rendered once.
