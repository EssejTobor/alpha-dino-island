window.DinoIsland.createRelayCard = function (screen) {
  "use strict";
  function relay(letter,completed,message) {
    screen.el("cell-letter").textContent=letter;screen.el("cell-name").textContent=letter;
    screen.el("relay-count").textContent=completed.size+" / 26 lit";screen.el("relay-feedback").textContent=message||"";
    screen.lamps.forEach(b=>{
      const char=b.dataset.letter;
      b.classList.toggle("lit",completed.has(char));b.classList.toggle("current",char===letter);
      b.setAttribute("aria-label","Cell "+char+(completed.has(char)?", lit":""));
      b.setAttribute("aria-pressed",String(char===letter));
    });
  }
  return {relay};
};
