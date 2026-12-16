window.DinoIsland.createNotebook = function (screen) {
  "use strict";
  const pending=new Map();
  const card=document.createElement("section");
  card.id="discovery-guide";card.setAttribute("aria-live","polite");
  const list=screen.el("real-list");
  list.previousElementSibling.textContent="Prehistoric animals";
  list.after(card);
  let selected;
  function guide(key,species) {
    const existing=screen.I.fieldGuide?.[key];
    if(existing)return Promise.resolve(existing);
    if(pending.has(key))return pending.get(key);
    const load=new Promise((resolve,reject)=>{
      const source=document.createElement("script");
      const folder=species.name.toLowerCase().replaceAll(" ","-");
      source.src="game/world/wildlife/species/"+folder+"/field-guide.js";
      source.onload=source.onerror=()=>{
        source.remove();pending.delete(key);
        const record=screen.I.fieldGuide?.[key];
        if(record)resolve(record);else reject(new Error("Missing field guide"));
      };
      document.head.append(source);
    });
    pending.set(key,load);
    return load;
  }
  function closeEntry() {
    const button=selected;
    selected=null;
    button.setAttribute("aria-expanded","false");
    card.replaceChildren();
    button.focus({preventScroll:true});
    button.scrollIntoView({block:"center"});
  }
  async function openEntry(button,key,species) {
    if(button===selected){closeEntry();return;}
    if(selected)selected.setAttribute("aria-expanded","false");
    selected=button;
    button.setAttribute("aria-expanded","true");
    card.textContent="Opening "+species.name+"…";
    let g;
    try{g=await guide(key,species);}
    catch{g=null;}
    if(selected!==button)return;
    const append=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;};
    card.replaceChildren();
    const header=append(card,"header","");
    append(header,"h3",species.letter+" is for "+species.name);
    const back=append(header,"button","Back to list");
    back.className="plain";back.type="button";back.onclick=closeEntry;
    // A full collection puts the guide well below the first row of names.
    if(!g)append(card,"p","This copy is missing the notes for "+species.name+".");
    else fillGuide(g,append);
    if(card.getClientRects().length){
      back.focus({preventScroll:true});
      card.scrollIntoView({block:"nearest"});
    }
  }
  function fillGuide(g,append) {
    append(card,"strong",g.pronunciation);
    if(g.pronunciationVariant)append(card,"p","Also said "+g.pronunciationVariant);
    if(g.meaning)append(card,"p","Name meaning · "+g.meaning);
    const facts=append(card,"ul","");
    for(const fact of g.facts)append(facts,"li",fact);
    const notes=append(card,"details","");
    append(notes,"summary","For grown-ups");
    notes.ontoggle=()=>{if(notes.open)card.scrollIntoView({block:"start"});};
    append(notes,"p",[g.scientificName,g.classification,g.period,g.age].filter(Boolean).join(" · "));
    const measures=[["Length",g.length],["Height",g.height],["Mass",g.mass]].filter(([,value])=>value);
    if(measures.length){
      const sizes=append(notes,"dl","");
      for(const [label,value] of measures){
        append(sizes,"dt",label);
        append(sizes,"dd",value);
      }
    }
    append(notes,"p",[g.range,g.habitat,g.diet].filter(Boolean).join(" · "));
    append(notes,"p",g.features);
    append(notes,"p",g.grownUp);
    const sources=new Set(g.sources.map(([label])=>label.split(" · ")[0]));
    append(notes,"small","Sources include "+[...sources].join(", ")+".");
  }
  function notebook(discovered,browsing,tracking) {
    const catalog=Object.keys(screen.I.species).map(key=>[key,screen.I.species[key]]);
    const caught=catalog.filter(([key])=>discovered.has(key));
    const real=caught.filter(([,s])=>!s.fictional), fiction=caught.filter(([,s])=>s.fictional);
    screen.el("journal").hidden=!browsing;
    screen.el("open-notebook").textContent="View discoveries";
    screen.el("notebook-pages").hidden=true;screen.el("open-notebook").setAttribute("aria-expanded","false");
    screen.el("discovery-count").textContent=discovered.size+" / "+catalog.length+" discovered";
    selected=null;card.replaceChildren();list.replaceChildren();
    if(!real.length)list.textContent="Stun or heal an animal to record its name here.";
    for(const [key,species] of real.sort((a,b)=>a[1].name.localeCompare(b[1].name))){
      const entry=document.createElement("button");
      entry.className="plain";entry.type="button";entry.textContent=species.name;
      entry.setAttribute("aria-controls",card.id);entry.setAttribute("aria-expanded","false");
      entry.onclick=()=>openEntry(entry,key,species);
      list.append(entry);
    }
    screen.el("fiction-list").textContent=fiction.map(([,s])=>s.name).sort().join(" · ")||"Three fictional creatures live in the reserve.";
    const button=screen.el("track-sighting");
    button.textContent=tracking?"Stop tracking":"Track a new sighting";
    button.setAttribute("aria-pressed",String(tracking));button.disabled=!tracking && discovered.size===catalog.length;
  }
  return {notebook};
};
