(() => {
  "use strict";
  const I=window.DinoIsland;
  const el=id=>document.getElementById(id);
  I.makeInterface = () => {
    const screen = {I, el};
    Object.assign(screen,
      window.DinoIsland.createFieldHud(screen),
      window.DinoIsland.createQuestionCard(screen),
      window.DinoIsland.createResultCard(screen),
      window.DinoIsland.createRelayCard(screen),
      window.DinoIsland.createNotebook(screen),
      window.DinoIsland.createIslandMap(screen)
    );

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const panels = ["loading","error","title","title-foot","flight","field","encounter","result","relay","menu","over"];
    screen.hearts = [];
    screen.streak = [];
    screen.lamps = [];
    const icon = '<svg aria-hidden="true"><use href="#i-heart"></use></svg>';
    for(let n=0;n<I.settings.health;n++){el("hearts").insertAdjacentHTML("beforeend",icon);screen.hearts.push(el("hearts").lastElementChild);}
    for(let n=0;n<I.settings.streakGoal;n++){const peg=document.createElement("i");el("streak").append(peg);screen.streak.push(peg);}
    for(const letter of alphabet){
      const lamp=document.createElement("button");
      lamp.type="button";lamp.textContent=letter;lamp.dataset.letter=letter;
      lamp.title="Select cell "+letter;el("lamps").append(lamp);screen.lamps.push(lamp);
    }
    screen.previousHeading = "";
    screen.previousArea = "";
    screen.previousAim = "";
    screen.previousInstruction = null;
    screen.vec = {};
    function phase(name) {
      document.body.dataset.phase=name;
      el("field-home").hidden=name!=="explore" && name!=="piloting" && name!=="submarine";
      el("sub-berth-actions").hidden=true;el("board-sub").hidden=true;el("dive-instruments").hidden=name!=="submarine";
      el("board").hidden=true;el("flight-instruments").hidden=name!=="piloting";
      el("open-studio").hidden=true;
      const display={title:["title","title-foot"],arrival:["flight"],submarine:["field"],explore:["field"],frame:["field"],question:["field","encounter"],result:["field","result"],relay:["relay"],paused:["menu"],over:["over"]};
      for(const id of panels) el(id).hidden=!(display[name]||[]).includes(id);
      el("answer-control").hidden=!(name==="question"||name==="relay");
      if(name==="question"||name==="relay"){
        el(name==="question"?"dino-answer-home":"relay-answer-home").append(el("answer-control"));
        el("answer").setAttribute("aria-label",name==="question"?"Type one letter on your keyboard.":"Your power cell letter");
        el("answer").focus({preventScroll:true});
      } else if(name==="paused") el("resume").focus({preventScroll:true});
      else if(name==="over") el("again").focus({preventScroll:true});
      else if(name==="result") el("result").focus({preventScroll:true});
      else if(name==="explore" || name==="piloting" || name==="submarine") el("view").focus({preventScroll:true});
      if(name!=="explore"){el("toast").hidden=true;el("sighting-bearing").hidden=true;screen.aim(null);}
    }
    function sound(muted) {
      el("sound-icon").setAttribute("href",muted?"#i-muted":"#i-sound");
      el("mute").title=muted?"Turn sound on":"Mute sound";el("mute").setAttribute("aria-label",el("mute").title);
      el("menu-sound").textContent=muted?"Sound off":"Sound on";
    }
    return {el,phase,stats: screen.stats,aim: screen.aim,field: screen.field,question: screen.question,answer: screen.answer,result: screen.result,relay: screen.relay,sound,map: screen.map,notebook: screen.notebook,bearing: screen.bearing,alphabet};
  };
})();
