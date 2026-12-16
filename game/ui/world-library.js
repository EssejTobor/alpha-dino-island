window.DinoIsland.connectWorldLibrary = function (game) {
  "use strict";
  const library=game.$("world-library"),list=game.$("world-list"),choices=game.$("world-choices");
  const status=game.$("library-status"),seed=game.$("new-seed"),options=game.$("seed-options");
  const form=game.$("rename-form"),name=game.$("world-name"),rename=game.$("rename-world");
  const date=new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"});
  const precise=new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"medium"});
  const selected=()=>list.querySelector("input:checked");
  let revision=0;

  function editing(active){
    form.hidden=!active;
    game.$("world-actions").hidden=active;
    options.hidden=active;
    if(active){
      name.value=selected().dataset.name;
      name.focus();name.select();
    }
  }

  function showWorlds(worlds,preferred){
    const minutes=new Set(),duplicates=new Set(),used=new Map();
    for(const w of worlds){
      const stamp=date.format(w.updated);
      if(minutes.has(stamp))duplicates.add(stamp);
      minutes.add(stamp);
    }
    list.replaceChildren(...worlds.map((w,i)=>{
      const row=document.createElement("label"),radio=document.createElement("input");
      const title=document.createElement("span"),saved=document.createElement("small");
      radio.type="radio";radio.name="world";radio.value=w.worldId;
      radio.checked=w.worldId===preferred;
      radio.dataset.seed=w.seed;radio.dataset.name=w.worldName||"";
      const minute=date.format(w.updated);
      const stamp=duplicates.has(minute)?precise.format(w.updated):minute;
      const key=JSON.stringify([w.worldName||"",stamp]);
      const count=(used.get(key)||0)+1;
      used.set(key,count);
      const label=(w.worldName||stamp)+(count>1?" ("+count+")":"");
      title.textContent=label;
      radio.dataset.description=label;
      if(w.worldName){
        saved.textContent="Last played "+stamp;
        title.append(saved);
        radio.dataset.description+="\n"+saved.textContent;
      }
      row.append(radio,title);
      if(i===0){
        const latest=document.createElement("strong");
        latest.textContent="Latest";row.append(latest);
      }
      return row;
    }));
    choices.hidden=!worlds.length;
    if(worlds.length && !selected())list.querySelector("input").checked=true;
    seed.value=selected()?.dataset.seed??"";
    options.querySelector("summary").textContent=worlds.length?"Start fresh on the same island":"Start from a seed";
    if(!preferred)list.scrollTop=0;
    if(library.open && preferred)selected()?.focus();
  }

  async function worldMenu(message="",preferred){
    const current=++revision;
    choices.hidden=true;options.open=false;editing(false);
    seed.value="";game.$("title-status").textContent="";
    status.textContent="Looking for saved worlds…";
    try{
      const {worlds,recoveryFailed}=await game.database.list();
      if(current!==revision)return;
      showWorlds(worlds,preferred);
      status.textContent=message || (worlds.length?"":"No saved worlds in this browser yet.");
      if(recoveryFailed)status.textContent+=" Some recent progress could not be recovered.";
      try{
        if(!worlds.length && localStorage.getItem("alpha-dino-island.world.latest"))
          status.textContent+=" Older worlds need their original game version.";
      }catch{}
    }catch{
      if(current!==revision)return;
      game.$("title-status").textContent=status.textContent="Browser saves unavailable. Use Open World or start fresh and use Save World.";
    }
  }

  game.$("saved-worlds").onclick=()=>{worldMenu();library.showModal();};
  game.$("close-library").onclick=()=>library.close();
  library.onkeydown=event=>event.stopPropagation();
  library.oncancel=event=>{
    if(!form.hidden){event.preventDefault();editing(false);rename.focus();}
  };
  list.onchange=()=>{editing(false);seed.value=selected().dataset.seed;status.textContent="";};
  rename.onclick=()=>editing(true);
  game.$("cancel-rename").onclick=()=>{editing(false);rename.focus();};
  form.onsubmit=async event=>{
    event.preventDefault();
    const id=selected().value,current=revision;
    const value=name.value.replace(/[\u202a-\u202e\u2066-\u2069]/g,"").trim();
    try{
      await game.database.rename(id,value);
      if(current===revision)await worldMenu(value?"Name saved.":"Using the date as the name.",id);
    }catch{status.textContent="Could not save the name. Try again.";}
  };
  game.$("seed-form").onsubmit=event=>{
    event.preventDefault();
    library.close();game.start(true,Number(seed.value));
  };
  game.$("continue-world").onclick=async()=>{
    const choice=selected();
    try{
      const data=await game.database.read(choice.value);
      if(library.open && selected()===choice){game.restore(data);library.close();}
    }catch{status.textContent="Could not open this world. Try a portable copy.";}
  };
  game.$("delete-world").onclick=async()=>{
    const choice=selected();
    if(!window.confirm("Delete this world from this browser?\n\n"+choice.dataset.description+"\n\nDownloaded copies will stay."))return;
    choices.hidden=true;
    try{
      await game.database.remove(choice.value);await worldMenu("World deleted from this browser.");
    }catch{await worldMenu("Could not delete the selected world.");}
  };
  return worldMenu;
};
