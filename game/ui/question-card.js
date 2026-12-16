window.DinoIsland.createQuestionCard = function (screen) {
  "use strict";
  function nameLine(node,spec) {
    const initial=document.createElement("strong");initial.textContent=spec.name[0];
    node.replaceChildren(initial,document.createTextNode(spec.name.slice(1)));
  }

  function question(e) {
    screen.el("leave-animal").hidden=e.actor.spec.predator;
    const {key,spec}=e.actor;
    nameLine(screen.el("animal-name"),spec);
    screen.el("pronunciation").textContent=screen.I.fieldGuide?.[key]?.pronunciation || spec.pronunciation || "";
    answer(e.answer);
  }

  function answer(value){screen.el("answer").value=value;}
  return {question, answer};
};
