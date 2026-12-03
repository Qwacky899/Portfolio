# Harry’s portfolio

Harry’s Roblox portfolio opens with My Fidget Shop, then covers more Roblox experiences, gameplay systems, 3D and UI work, and four website concepts.

## Local preview

```powershell
node serve.mjs
node verify.mjs
```

Open [the local portfolio](http://127.0.0.1:4173/Portfolio/). The preview binds to loopback and accepts a custom `PORT`. The verification command checks the page order, media markup, and relative asset paths.

## GitHub Pages

GitHub Pages serves the root of `main` with `.nojekyll`. The canonical homepage is `index.html` at `/Portfolio/`. The previous `/Portfolio/take-two/` preview URL forwards to the homepage. The bundled demos live under `/Portfolio/demos/`.

The opening footage loads when scrolling starts. Other clips load when a viewer opens them, and closing the modal unloads its clip. Media links open the file directly when JavaScript is unavailable. Reduced-motion settings use a still opening and the same playable case study.

## Project media

- My Fidget Shop includes its Studio playtest and earlier slime-crafting footage in one case study. Two shorter edits from The Lab isolate driving and construction, and Farm Soy has separate farming and combat clips.
- Makeup Mayhem uses the local Studio playtest. Return Denied has project notes in the source archive. A portfolio-ready recording was unavailable, so it is omitted from the playable selection.
- Tart Riot, Late Cut, and Tin Tide use their original static sites, captured stills, and existing films. The bundled Tin Tide demo replaces the original access-restricted site link.
- Soundings uses the published static build, a captured waterline still, and the project’s walkthrough.
- The complete project assets remain in the source projects. The portfolio includes the media and static builds needed for the public page.
