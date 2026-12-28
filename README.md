# pranavsrusti.vercel.app

Source for my portfolio. Plain HTML, CSS and JavaScript, with no framework and no build step.

- `index.html` holds both sides of the home page. Sections carry `data-product` and `data-engineering` numbers, which set their order on each side.
- `nutritrack.html` and `cribcheck.html` are the two case pages.
- `assets/css/site.css` is the only stylesheet. `assets/js/site.js` runs the switch, the 60-second tour and the 17-second race.
- `?engineering` in the address opens the engineering side.

To run it: `python3 -m http.server` in this folder, then open http://localhost:8000.
