# SolaimanLipi Font Slot

Place your `SolaimanLipi.woff2` or `SolaimanLipi.ttf` file inside this folder (`public/fonts/`).

Once added, update the `@font-face` blocks in `src/index.css` to:

```css
@font-face {
  font-family: "SolaimanLipi";
  src: local("SolaimanLipi"), url("/fonts/SolaimanLipi.woff2") format("woff2"), url("/fonts/SolaimanLipi.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

Until the file is added, the app automatically falls back to `local("SolaimanLipi")` and then `Noto Sans Bengali` so Bengali text and conjuncts (`যুক্তাক্ষর`) render cleanly without 404 requests.
