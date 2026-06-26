# web-3d-starter

A reusable starting point for **premium, scroll-driven 3D websites** — the
"fragments come together, then pull apart as you scroll" effect.

This is Ella's template. Repurpose it per client: swap the assembled shape, the
copy, the colours, and drop in hero assets.

## The stack

| Layer | Library | Job |
|---|---|---|
| 3D engine | **three.js** | Renders the WebGL scene |
| React wrapper | **@react-three/fiber** | Lets us write 3D as React components |
| Helpers | **@react-three/drei** | Environment lighting, sparkles, shortcuts |
| Choreography | **gsap + ScrollTrigger** | Reveals text as it enters the viewport |
| Smooth scroll | **lenis** | Buttery inertia scroll; feeds scroll position to the 3D |

## Run it

```bash
npm install
npm run dev          # open the printed localhost URL
```

## Screenshots (review without reading code)

```bash
# terminal 1
npm run dev
# terminal 2
npm run shot         # writes shots/*.png at 4 scroll positions
```

## Where the magic lives

- `src/App.tsx` — page layout, smooth scroll, scroll → progress value, text reveals
- `src/Experience.tsx` — the 3D scene. `Cluster` assembles/explodes the fragments
  based on scroll. To change the shape, edit `buildFragments()` (the `assembled`
  positions). To change the look, edit the `meshStandardMaterial`.

## Make it yours (no-code-ish knobs)

- **Different shape:** in `Experience.tsx`, replace the fibonacci-sphere maths in
  `buildFragments()` with any set of target positions (a cube grid, a logo, text).
- **Different colours:** edit `--accent` / `--accent-2` in `src/index.css` and the
  material colours in `Experience.tsx`.
- **Hero video:** drop a Higgsfield-generated `.mp4` behind the first section.
