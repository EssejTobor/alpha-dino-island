window.DinoIsland.createNotebook = function (screen) {
  "use strict";
  function notebook(discovered,browsing,tracking) {
    const catalog=Object.keys(screen.I.species).map(key=>[key,screen.I.species[key]]);
    const caught=catalog.filter(([key])=>discovered.has(key)).map(([,species])=>species);
    const real=caught.filter(s=>!s.fictional), fiction=caught.filter(s=>s.fictional);
    screen.el("journal").hidden=!browsing;
    screen.el("notebook-pages").hidden=true;screen.el("open-notebook").setAttribute("aria-expanded","false");
    screen.el("discovery-count").textContent=discovered.size+" / "+catalog.length+" discovered";
    function names(list){return list.map(s=>s.name).sort().join(" · ");}
    screen.el("real-list").textContent=names(real)||"Stun or heal a dinosaur to record its name here.";
    screen.el("fiction-list").textContent=names(fiction)||"Two fictional creatures live in the reserve.";
    const button=screen.el("track-sighting");
    button.textContent=tracking?"Stop tracking":"Track a new sighting";
    button.setAttribute("aria-pressed",String(tracking));button.disabled=!tracking && discovered.size===catalog.length;
  }
  return {notebook};
};
