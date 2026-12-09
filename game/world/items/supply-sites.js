(() => {
  "use strict";
  const points = coords => coords.map(([x, z]) => ({x, z}));
  window.DinoIsland.supplies = points([[-15, 37], [-29, 10.8], [-40, -17], [-12, -52],
    [26, -36], [45, 4], [24, 21], [9, -21]]).map((p, i) => ({...p, id: i ? "supply-site-" + (i + 1) : "ranger-cache"}));
})();
