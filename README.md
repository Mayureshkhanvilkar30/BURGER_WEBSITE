# Voyager Burger website

React + Vite + Three.js. The result is a fully static site.

- `npm install`: first time only
- `npm run dev`: live preview while editing
- `npm run build`: makes the final site in `dist/`. Upload that folder to any host, or double-click `dist/index.html`

| What | Where |
| --- | --- |
| Menu, prices, reviews, phone, WhatsApp, social links, "How we make it" text | `src/data/site.js` |
| Colours, fonts, layout | `src/styles.css` |
| 3D burger: shape of each part | `src/three/burger.js` |
| Photo textures on the 3D parts | `src/assets/skin/` |
| Lighting | `src/three/studio.js` |
| Menu, combo and gallery photos | `public/img/` (keep the same file names to swap in your own) |
| Scroll timing, camera, zoom | `src/three/stage.js` |
| Fade, parallax, zoom on normal sections | `src/hooks/useScrollFx.js` |

## Photos

All food photos are CC0 (free for commercial use, no credit required). They are stock photos, so replace them with your own when you can.

| File | Source |
| --- | --- |
| `menu-special`, `combo`, `burger` | rawpixel 5926865 |
| 3D bun crust and lettuce leaf | WordPress Photo Directory 866a14276f |
| 3D bread inside, tomato | rawpixel / Unsplash ingredients board |
| 3D patty | rawpixel 5905938 (top), 5926865 (side) |
| 3D pickles | Wikimedia Commons, "Claussen pickles" |
| 3D onion, tomato edge | rawpixel 5926865 |
| `menu-double` | rawpixel 5927745 |
| `menu-bbq` | rawpixel 5968248 |
| `menu-crispy` | StockSnap V4YOLPZM4X |
| `combo` (fries) | rawpixel 5970025 |
| `social-1` / `social-2` | StockSnap WYL5KWIPUD / rawpixel 5905938 |
| `social-3` / `social-4` | rawpixel 3283018 / StockSnap BN2YAQSIU1 |
| `bit-*` | rawpixel, CC0 |

