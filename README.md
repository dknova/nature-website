# NATURÉ: scroll-driven 3D homepage

Packaged-foods product showcase: ingredients fall into a pouch, the pouch seals and spins into the hero. Responsive from small phones to 2560px screens.

## Run
Needs Node 20+ (no npm install, there are no dependencies).

```
npm run build              build src/ + public/ into dist/
npm run dev                build, serve http://localhost:8000 and rebuild on every change
npm start                  serve the last build (PORT=3000 npm start for another port)
npm run build:standalone   also write dist/standalone.html (CSS, JS and images inlined into one file)
```
Deploy by uploading the contents of `dist/` to any static host.

## Structure
```
nature-homepage/
  public/                      copied as-is to the root of dist/
    images/                    lifestyle photos, three sizes each (480, 800, 1100 px)
    models/                    place GLB assets here
    favicon.svg, robots.txt
  src/
    html/
      index.html               page shell: head, CDN scripts and @include lines
      partials/                header, scene-overlay, hero, about, universe, products,
                               ingredient-story, process, quality, lifestyle, footer
    css/
      global/                  tokens (colours, light/dark), base (type), layout (shared
                               gutter), responsive (all breakpoints, loaded last)
      components/              header, footer
      sections/                hero, core (shared blocks, ingredient story, process),
                               about, universe-products, quality, lifestyle
    js/
      ui/ui.js                 scroll reveals, ingredient story tabs and artwork
      scene/                   Three.js + cannon scene (core, pouch, ingredients, modes,
                               hero, universe, products, main) and process.js diorama
      vendor/smooth.js         Lenis smooth scroll, wired to GSAP ScrollTrigger
      components/nav.js        mobile menu
  scripts/
    build.mjs                  the build
    serve.mjs                  static server with --watch
  dist/                        build output (generated)
    index.html
    assets/css/main.<hash>.css one stylesheet, comments stripped
    assets/js/*.<hash>.js      ui, scene, process, smooth, nav
    images/, favicon.svg, ...
```

## How the build works
- `<!-- @include partials/x.html -->` in `src/html/index.html` is replaced with that partial.
- `CSS` in `scripts/build.mjs` lists the stylesheets in cascade order (later files override earlier ones). Add a new CSS file there.
- `JS` lists script groups. Files in a group share globals (as before) and are joined in order; each group is its own file so an error in one (for example no WebGL) does not stop the others. Add a new JS file to a group or add a group.
- File names carry a content hash, so browsers never serve a stale copy after a deploy.
- JavaScript is joined, not minified. To minify, run `npx terser` over `dist/assets/js/*.js`.

## Responsive behaviour
| Width | What changes |
|---|---|
| under 480px | smaller headings, hero buttons stack full width |
| under 700px | hamburger menu replaces the nav, narrower side gutter (1.15rem), hero text sits at the bottom, category sub-labels hidden |
| under 900px | single-column cards, ingredient story topics become scrolling chips, Process shows only the active step |
| 1000px and up | About text clears the 3D pack on the right |
| 1920px / 2560px | root font size scales to 112.5% / 131% so rem-based sizes grow |
| short landscape (height 520px or less) | compact header and hero, ingredient story and Process tighten to fit |
| touch devices | tap targets are at least 44px |
| reduced motion | transitions and smooth scrolling off |

Breakpoint rules live in `src/css/global/responsive.css`, with section-specific 900px and 760px rules in the section files.

## Stack (CDN, pinned)
three@0.149.0, cannon@0.6.2, gsap@3.12.5 + ScrollTrigger. Lenis 1.1.18 is embedded in `vendor/smooth.js`.

## Notes
- One fixed canvas switches between hero, ingredient universe and product showcase; physics only steps in the first two.
- Product names are proposed concepts; origin, certification and quality details are placeholders to be supplied.
- Full history of changes: `CHANGELOG.md`.
