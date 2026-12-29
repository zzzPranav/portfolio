# pranavsrusti.vercel.app

Source for my portfolio. Plain HTML, CSS and JavaScript, with no framework and no build step.

- `index.html` is the home page. It holds a product side and an engineering side: anything marked `data-for="product"` or `data-for="engineering"` shows on that side only. `/?engineering` opens the second one.
- The page runs through one day. Morning over the fields, harvest gold, a sunset in Rome, then night. The colors are in `assets/css/home.css`.
- `assets/js/home.js` runs the switch, the choices, the 17-second race, the 60-second tour and the photo row.
- `nutritrack.html` and `cribcheck.html` are the two case pages, styled by `assets/css/case.css`.

To run it: `python3 -m http.server` in this folder, then open http://localhost:8000.
