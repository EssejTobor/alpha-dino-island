window.DinoIsland.createQuestionCard = function (screen) {
  "use strict";
  function nameLine(node,spec) {
    const initial=document.createElement("strong");initial.textContent=spec.name[0];
    node.replaceChildren(initial,document.createTextNode(spec.name.slice(1)));
  }

  function question(e) {
    screen.el("leave-animal").hidden=e.actor.spec.predator;
    screen.el("hint-line").hidden=!e.hinted;
    if(e.hinted) nameLine(screen.el("hint-line"),e.actor.spec);
    else screen.el("hint-line").replaceChildren();
    screen.el("try-letter").hidden=!e.retry;
    answer(e.answer);
  }

  function answer(value){screen.el("answer").value=value;}
  return {nameLine, question, answer};
};
