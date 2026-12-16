(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  if(new URLSearchParams(location.search).get("from")==="visitor-center"){
    const back=$("back-to-game");
    back.hidden=false;
    back.onclick=()=>{
      window.close();
      // A browser can keep the tab open, for example after restoring a session.
      if(!window.closed)window.alert("Switch to the Alpha Dino Island tab and choose Resume.");
    };
  }
  const icons={
    back:"M20 12H4M11 5L4 12L11 19",
    clay:"M12 2A10 10 0 1 1 12 22A10 10 0 1 1 12 2M12 2Q20 12 12 22M4 7Q12 12 20 7",
    contact:"M3 20H21M8 3V10Q8 13 13 14L18 15V17H5L4 13L5 3M16 4V11M13 8L16 11L19 8",
    star:"M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z",pair:"M2 5H10V19H2ZM14 5H22V19H14Z",
    split:"M4 4H20V20H4ZM12 2V22M7 8L9 10M7 12L9 14M7 16L8 17",
    camera:"M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13",
    search:"M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M15 15L21 21",
    sun:"M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4",
    grid:"M4 4H20V20H4ZM4 9H20M4 15H20M9 4V20M15 4V20",
    person:"M14 4A2 2 0 1 1 10 4A2 2 0 1 1 14 4M5 8L12 9L19 8M12 9V14M8 22L12 14L16 22",
    wire:"M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22M3 17L12 2L21 17Z",
    bone:"M7 19L18 8C23 10 23 4 20 4C20 0 14 1 16 6L5 17C0 15 0 21 4 20C4 24 10 23 7 19Z",
    expand:"M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",plus:"M5 12H19M12 5V19",minus:"M5 12H19",
    fit:"M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12",
    restart:"M4 11A8 8 0 1 1 6 18M4 5V11H10",pause:"M9 5V19M15 5V19",play:"M7 4L20 12L7 20Z",step:"M5 5L15 12L5 19ZM18 5V19"
  };
  function icon(el,key){el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';}
  document.querySelectorAll("[data-icon]").forEach(el=>icon(el,el.dataset.icon));
  const marks={
    flier:"M2 4 22 8 36 17 39 9 37 4 44 7 56 9 44 11 44 17 61 7 79 3 61 14 52 23 44 25 46 33 40 29 35 33 36 25 28 24 19 15Z",
    hunter:"M2 14Q21 15 33 10Q44 5 54 10L61 5L68 4L75 8L77 13L70 14L74 16L63 15L58 18L55 25L53 20L48 19L43 24L47 34H40L41 31L36 23L33 32L36 35H26L31 23L31 17Q18 19 2 14",
    grazer:"M1 22Q16 19 25 11Q34 4 46 10L55 12L62 8L77 16L74 20L64 19L58 22L54 32H48L50 21L36 22L33 32H26L29 20Q16 24 1 22",
    long:"M2 24Q13 22 23 16Q39 5 49 13C57 17 60 1 69 1L77 4L74 7L69 6C61 10 62 21 54 21L54 34H48L46 23L37 24L34 34H28L29 22Q21 25 2 24",
    frill:"M2 21Q15 17 25 11Q40 3 53 14L56 4L64 11L76 7L68 15L75 21L67 23L59 20L55 33H49L49 23L35 23L33 33H26L27 20Z",
    swimmer:"M2 6Q9 15 25 14Q43 7 53 12L66 12L78 18L62 20L54 19L45 30L46 21L34 20L23 28L25 19L11 18L3 24L6 16Z"
  };
  function node(tag,text,cls){
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function pressed(el,value){el.setAttribute("aria-pressed",String(value));}
  function choose(parent,attr,value){
    for(const btn of parent.querySelectorAll("button"))pressed(btn,btn.dataset[attr]===value);
  }
  function fields(el,data){
    el.replaceChildren();
    for(const [key,value] of Object.entries(data))if(value!=null&&value!=="")el.append(node("dt",key),node("dd",value));
    return el;
  }
  async function load(){
    // Classic scripts with async=false retain the order of the game's entry.
    await Promise.all(window.studioSources.map(file=>new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.async=false;script.src=file;
      script.onload=resolve;script.onerror=()=>reject(Error("Cannot open "+file));document.head.append(script);
    })));
    start(window.DinoIsland);
  }
  function start(I){
    const stage=window.createStudioStage($("scene"));
    const all={...I.species,godzilla:{name:"Godzillasaurus",letter:"G",fictional:true,visitor:true}};
    const entries=Object.entries(all).sort((a,b)=>a[1].name.localeCompare(b[1].name));
    const type=(id,s)=>s.visitor?"Visitor":s.aerial||I.speciesArt[id]&&!I.waterwayBuilds[id]&&!I.landDesigns[id]?.archiveStudy?"Supplied":"Original";
    const art=(id,s)=>{
      if(s.aerial)return "flier";
      const family=I.landDesigns[id]?.family;
      return s.aquatic?"swimmer":s.predator||s.visitor?"hunter":family==="sauropod"||id==="brachio"?"long":family==="frill"||id==="trike"?"frill":"grazer";
    };
    const initial=location.hash.slice(1);
    let key=Object.hasOwn(all,initial)?initial:"rex",spec=all[key],kind="all",detail="near",variant=.5;
    let running=true,time=0,state="",cycle=8,serial=0,pending=true,cut=.5,last=0,frames=0,sample=0;
    const active=new Set();
    let paired,partner,matched=false,featured=false;
    const showcase=new Set(("anky brachio carno diplodocus edmontosaurus falcarius gallimimus herrerasaurus iguanodon jobaria kentrosaurus lambeosaurus maiasaura nigersaurus oviraptor parasaurolophus qianzhousaurus rajasaurus stego rex utahraptor raptor wendiceratops xenoceratops yutyrannus zuul trike spino").split(" "));
    const speciesList=$("animals");
    const extra=new Set(["therizinosaurus","apatosaurus","corythosaurus","dilophosaurus","deinonychus"]);
    const priority=(id,s)=>!s.fictional&&(s.aquatic||showcase.has(id)||extra.has(id)||I.speciesArt[id]);
    $("total").textContent=entries.length;
    for(const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ")$("letter").add(new Option(letter,letter));
    const reset=$("clear-filters");
    reset.onclick=()=>{
      featured=false;pressed($("showcase"),false);
      $("scope").value=$("query").value=$("letter").value=$("art").value="";
      $("habitat").firstElementChild.click();
    };
    function list(){
      const query=$("query").value.trim().toLowerCase(),letter=$("letter").value,model=$("art").value;
      speciesList.replaceChildren();
      for(const [id,s] of entries){
        if(featured&&!showcase.has(id))continue;
        if($("scope").value==="priority"&&!priority(id,s))continue;
        if($("scope").value==="archive"&&!I.speciesArt[id]&&!s.aerial)continue;
        if(kind==="land"&&(s.aquatic||s.visitor||s.aerial)||kind==="air"&&!s.aerial||kind==="water"&&!s.aquatic||letter&&letter!==s.letter||model&&model!==type(id,s))continue;
        const name=(s.name+" "+(I.fieldGuide?.[id]?.scientificName||"")).toLowerCase();
        if(!name.includes(query))continue;
        const btn=node("button",null,"animal");
        btn.title=s.name;btn.dataset.key=id;btn.setAttribute("aria-current",String(key===id));
        btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 80 38"><path d="'+marks[art(id,s)]+'"/></svg>';
        btn.append(node("span",s.name));btn.onclick=()=>select(id);
        speciesList.append(btn);
      }
      const count=speciesList.childElementCount;
      $("found").textContent=count===entries.length?Object.keys(I.species).length+" residents · 1 visitor":count+" of "+entries.length+" animals";
      reset.hidden=!(featured||$("scope").value||query||letter||model||kind!=="all");
      if(!count)speciesList.append(node("p","No matches"));
    }
    function info(){
      const g=I.fieldGuide?.[key],panel=$("guide");
      const label=g?.classification|| (spec.visitor?"Reward visitor":spec.fictional?"Fictional resident":spec.classification);
      $("name").textContent=spec.name;$("className").textContent=label;
      $("say").textContent=g?.pronunciation||"";
      const check={spino:"Try River crossing to watch the feet tuck and the tail take over.",trike:"Watch tail clearance as the hind legs straighten.",brachio:"Check support at speed and neck sway.",
        rex:"Inspect toe release and jaw alignment.",raptor:"Check foot lift during quick changes of direction.",
        styracosaurus:"Inspect knee flexion on the recovery step.",
        allosaurus:"Use slow walking as the reference for foot contact.",plesiosaurus:"Compare flipper timing with the earlier study."};
      $("review").textContent=spec.aerial?"Watch the wings fold on the upstroke and extend into a glide.":(spec.visitor?"Visit study":spec.fictional?"Fictional resident":priority(key,spec)?"In review":"Further work pending")+" · "+
        (check[key]||(spec.visitor?"Preview the gesture in place. Check distance and timing in play.":spec.aquatic?"Inspect banking and propulsion at both speeds.":
          I.speciesArt[key]?"Check the close rig against the distant silhouette.":I.landDesigns[key]?.face?"Inspect the cheek, throat and shoulders in clay.":"Review anatomy and materials up close."));
      const head=node("div",null,"letter"),text=node("div");
      text.append(node("h2",spec.name),node("small",g?.pronunciation||label));
      head.append(node("b",spec.letter),text);panel.replaceChildren(head);
      if(g){
        if(g.pronunciationVariant)panel.append(node("p","Also said "+g.pronunciationVariant));
        if(g.scientificName&&g.scientificName!==spec.name)panel.append(node("em",g.scientificName));
        if(g.meaning)panel.append(node("p","Name meaning · "+g.meaning));
        const facts=node("ol");for(const fact of g.facts)facts.append(node("li",fact));
        panel.append(node("h3","Read aloud"),facts,node("h3","Fossil record"),
          fields(node("dl"),{"Group":g.classification,"Period":g.period,"When":g.age,"Found in":g.range,"Diet":g.diet,
            "Length":g.length,"Height":g.height,"Mass":g.mass,"Habitat":g.habitat}),
          node("h3","For grown-ups"),node("p",g.features),node("p",g.grownUp),node("h3","Sources · online"));
        for(const [name,url] of g.sources){
          const link=node("a",name+" ↗");link.href=url;link.target="_blank";link.rel="noopener noreferrer";panel.append(link);
        }
        panel.append(node("p","Capital letters mark the stressed syllables in one English reading. Colours and markings are artistic choices."));
      }else panel.append(node("p",spec.fictional?"An imaginary animal in the game. It has no fossil record.":"No field notes have been added yet."));
      const num=(n,u)=>n==null?"":n+" "+u;
      fields($("gameData"),{"Model":type(key,spec),"Game length":num(spec.length,"m"),"Radius":num(spec.radius,"m"),
        "Target height":num(spec.reachHeight,"m"),"Habitat":spec.habitat,"Interaction":spec.interaction,
        [spec.aerial?"Fly":spec.aquatic?"Swim":"Walk"]:num(spec.walkSpeed,"m/s"),"Fast":num(spec.runSpeed,"m/s")});
    }
    function poses(){
      if(spec.aerial)return [["soar","Soar"],["flight","Wingbeats"],["glide","Glide"],["climb","Climb"]];
      if(spec.visitor)return [["still","Reference pose"],["visit","Visit"]];
      if(spec.aquatic)return [["swim","Swim"],["idle","Drift"],...(spec.predator?[["retreat","Retreat"],["stunned","Stunned"],["bite","Bite"]]:[])];
      const common=[["idle","Idle"],["calm","Relaxed"],["wander","Walk"],["alert","Alert"]];
      if(key==="spino")common.push(["wade","Wade"],["swim","Swim"],["cross","River crossing"]);
      return common.concat(spec.predator?[["stalk","Stalk"],["chase","Run"],["warn","Warning"],["strike","Strike"],["recover","Recover"],["feed","Feed"],["bite","Bite"],["stunned","Stunned"],["retreat","Retreat"]]:
        [["graze","Graze"],["defend","Brace"],["flee","Flee"],["flinch","Flinch"],["hurt","Hurt → flee"],["down","Fallen"],["rescue","Rescue"]]);
    }
    function play(value){
      running=value&&state!=="still";
      icon($("play").firstElementChild,running?"pause":"play");$("play").setAttribute("aria-label",running?"Pause":"Play");
    }
    async function select(id){
      key=id;spec=all[id];detail="near";$("detail").value=detail;
      $("detail").querySelector('[value="candidate"]').hidden=!["rex","trike","raptor","brachio"].includes(id);
      $("detail").querySelector('[value="study"]').hidden=id!=="plesiosaurus"&&!I.landDesigns[id]?.archiveStudy;
      state=poses()[0][0];$("state").replaceChildren(...poses().map(([value,label])=>new Option(label,value)));
      $("variant").disabled=!!spec.visitor;$("contact").disabled=!!(spec.aquatic||spec.aerial);
      for(const btn of speciesList.children)btn.setAttribute("aria-current",String(btn.dataset.key===key));
      preset("angle");play(!spec.visitor);info();$("guide").scrollTop=0;
      await rebuild(0);
    }
    function perform(actor,t,motion,entry,individual){
      let mode=motion;
      if(motion==="rescue")mode=t%cycle<1.9?"down":"graze";
      if(motion==="hurt")mode=t%cycle<.6?"flinch":"flee";
      const velocity=/^(wander|stalk|swim)$/.test(mode)?entry.walkSpeed:/^(chase|flee|retreat)$/.test(mode)?entry.runSpeed:0;
      actor.pose(t,velocity,mode,individual*6.28);
    }
    function pose(t){
      perform(stage,t,state,spec,variant);
      if(paired?.ready)perform(partner,t,paired.state,paired.spec,paired.variant);
    }
    function draw(){
      const min=paired?.ready&&matched?Math.max(partner.framing,stage.framing):0;
      if(paired?.ready){partner.sync(stage);partner.draw(min);}
      stage.draw(min);
      const y=stage.clearance,readout=$("clearance");readout.hidden=y==null;
      if(y!=null){
        readout.dataset.outside=String(y<-.015||y>.025);
        readout.textContent="Lowest point "+(100*y).toFixed(1)+" cm · green −1.5 to 2.5 · red below";
      }
    }
    function advance(t){
      while(t-time>1/60){time+=1/60;pose(time);}
      time=t;pose(time);
      const pos=time%cycle;
      $("seek").value=pos;$("seek").style.setProperty("--pos",pos/cycle*100+"%");
      $("elapsed").textContent=pos.toFixed(2)+" s";
    }
    async function rebuild(at){
      const ticket=++serial;
      pending=true;$("notice").textContent="Preparing "+spec.name+"…";
      try{
        const ref=paired;
        const [m]=await Promise.all([stage.install(key,spec,detail,variant),
          ref&&partner.install(ref.key,ref.spec,ref.detail,ref.variant)]);
        if(ref&&paired===ref)ref.ready=true;
        if(!m||serial!==ticket)return;
        const dist=x=>x.toFixed(2)+" m";
        fields($("measure"),{"Length":dist(m.length),"Height":dist(m.height),"Width":dist(m.width),
          "Triangles":m.triangles.toLocaleString(),"Bones":m.bones,"Materials":m.materials,"Mesh buffers":(m.bytes/1048576).toFixed(2)+" MiB",
          "Texture maps":m.textures,"Model setup":Math.round(m.loadMs)+" ms","Source file":m.source});
        $("lodNote").textContent=detail==="study"?"Earlier rig for comparison. Close-up shows the island model.":detail==="candidate"?"Studio sculpt for review. Close shows the supplied island model.":m.adaptive?"Close and Distant use the island’s detail switch.":"The same model is used at all viewing distances.";
        $("detail").disabled=!m.adaptive&&key!=="plesiosaurus";
        $("detail").querySelector('[value="far"]').disabled=!m.adaptive;
        $("meshInfo").textContent=m.triangles.toLocaleString()+" tris · "+m.bones+" bones";
        $("individual").textContent=Math.round(variant*100)+"%";
        time=0;pose(0);advance(at);draw();pending=false;$("notice").textContent="";
      }catch(e){
        if(ticket===serial){$("notice").textContent=e.message;console.error(e);}
      }
    }
    function preset(v){stage.preset(v);choose($("views"),"view",v);}
    function clock(now){
      if(!pending){
        if(running)advance(time+Math.min(.1,(now-last)/1000)*Number($("speed").value));
        draw();if(!sample)sample=now;frames++;
        if(now-sample>=1000){
          $("performance").textContent=Math.round(1000*frames/(now-sample))+" fps · "+((now-sample)/frames).toFixed(1)+" ms";
          fields($("resources"),{"Renderer textures":stage.memory.textures,"Geometries":stage.memory.geometries});
          frames=0;sample=now;
        }
      }else{sample=now;frames=0;}
      last=now;requestAnimationFrame(clock);
    }
    $("showcase").onclick=()=>{
      featured=!featured;pressed($("showcase"),featured);list();speciesList.scrollTop=0;
    };
    $("query").oninput=$("letter").onchange=$("scope").onchange=$("art").onchange=()=>{list();speciesList.scrollTop=0;};
    for(const btn of $("habitat").children)btn.onclick=()=>{kind=btn.dataset.kind;choose($("habitat"),"kind",kind);list();speciesList.scrollTop=0;};
    for(const btn of document.querySelectorAll("[data-panel]"))btn.onclick=()=>{
      const id=btn.dataset.panel;choose(btn.parentNode,"panel",id);
      $("model").hidden=id!=="model";$("guide").hidden=id!=="guide";
    };
    for(const btn of $("views").children)btn.onclick=()=>preset(btn.dataset.view);
    $("scene").addEventListener("orbit",()=>choose($("views"),"view",""));
    $("closer").onclick=()=>stage.magnify(1.24);$("farther").onclick=()=>stage.magnify(1/1.24);
    $("fit").onclick=()=>preset("angle");
    $("light").onchange=()=>{stage.light($("light").value);partner?.light($("light").value);};
    for(const name of ["grid","person","bones","wire","clay","contact","expand"])$(name).onclick=()=>{
      if(active.has(name))active.delete(name);else active.add(name);
      const on=active.has(name);pressed($(name),on);
      if(name==="expand")document.body.classList.toggle("wide",on);
      else {stage.toggle(name,on);partner?.toggle(name,on);}
    };
    $("detail").onchange=()=>{detail=$("detail").value;rebuild(time%cycle);};
    $("variant").oninput=()=>{$("variant").style.setProperty("--pos",$("variant").value+"%");$("individual").textContent=$("variant").value+"%";};
    $("variant").oninput();
    $("variant").onchange=()=>{variant=Number($("variant").value)/100;rebuild(time%cycle);};
    $("state").onchange=()=>{state=$("state").value;play(true);rebuild(0);};
    $("play").onclick=()=>play(!running);
    $("step").onclick=()=>{play(false);if(!pending)advance(time+1/60);};
    $("rewind").onclick=()=>rebuild(0);
    $("seek").oninput=()=>{
      play(false);
      const t=Number($("seek").value);
      if(pending||t<time)rebuild(t);else advance(t);
    };
    function split(f){
      cut=Math.max(.03,Math.min(.97,f));$("viewport").style.setProperty("--cut",cut*100+"%");
    }
    const ref=$("reference"),live=$("scene"),handle=$("divider");
    function label(){
      const view=$("detail").disabled?"":(" · "+$("detail").selectedOptions[0].text);
      return spec.name+" · "+$("state").selectedOptions[0].text+view;
    }
    function endPair(){
      paired=null;partner?.clear();$("partner").hidden=$("partnerName").hidden=$("scaleLock").hidden=true;
      $("viewport").classList.remove("pair");pressed($("pair"),false);
      $("pair").lastElementChild.textContent="Live pair";
    }
    $("scaleLock").onclick=()=>{matched=!matched;pressed($("scaleLock"),matched);};
    $("pair").onclick=async()=>{
      if(paired){endPair();return;}
      if(pending)return;
      if(!handle.hidden)$("compare").click();
      const ref={key,spec,state,variant,detail,label:label()};
      paired=ref;
      $("partner").hidden=$("partnerName").hidden=$("scaleLock").hidden=false;
      $("partnerName").textContent=ref.label;
      $("viewport").classList.add("pair");pressed($("pair"),true);
      $("pair").lastElementChild.textContent="End pair";
      try{
        partner ||= window.createStudioStage($("partner"));
        partner.light($("light").value);
        for(const k of ["grid","person","bones","wire","clay","contact"])partner.toggle(k,active.has(k));
        // Restart from the same initial pose and use identical time steps.
        await rebuild(time%cycle);
      }catch(e){if(paired===ref){endPair();$("notice").textContent=e.message;console.error(e);}}
    };
    $("compare").onclick=()=>{
      if(pending)return;
      if(paired){endPair();requestAnimationFrame(()=>requestAnimationFrame(()=>$("compare").click()));return;}
      const opening=handle.hidden;
      handle.hidden=$("still").hidden=!opening;pressed($("compare"),opening);
      $("compare").lastElementChild.textContent=opening?"End comparison":"Compare";
      if(opening){
        stage.draw();ref.width=live.width;ref.height=live.height;ref.getContext("2d").drawImage(live,0,0);
        $("refName").textContent=label()+" · "+$("elapsed").textContent;
        split(.5);
      }else{ref.width=ref.height=1;}
    };
    handle.onpointerdown=e=>handle.setPointerCapture(e.pointerId);
    handle.onpointermove=e=>{
      if(!handle.hasPointerCapture(e.pointerId))return;
      const rect=live.getBoundingClientRect();split((e.clientX-rect.left)/rect.width);
    };
    handle.onkeydown=e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")split(cut+(e.key==="ArrowLeft"?-.03:.03));};
    $("capture").onclick=()=>{
      if(pending)return;
      draw();
      const pairWidth=paired?.ready?$("partner").width:0;
      const out=document.createElement("canvas"),w=out.width=live.width+pairWidth,h=out.height=live.height;
      const c=out.getContext("2d"),font=Math.max(12,w/62);
      c.drawImage(live,pairWidth,0);c.font="500 "+font+"px Segoe UI, sans-serif";
      function caption(label,x,width){
        c.fillStyle="#101e1cca";c.fillRect(x,0,width,font*2.6);
        c.fillStyle="white";c.fillText(label,x+font,font*1.61,Math.max(1,width-2*font));
      }
      const line=handle.hidden?pairWidth:w*cut;
      if(pairWidth){
        c.drawImage($("partner"),0,0);
        caption(paired.label+" · "+$("elapsed").textContent,0,line);
      }else if(line){
        c.drawImage(ref,0,0,ref.width*cut,ref.height,0,0,line,h);
        caption($("refName").textContent,0,line);c.fillStyle="#ffd182";c.fillRect(line-1,0,2,h);
      }
      caption(label()+" · "+$("elapsed").textContent,line,w-line);
      const link=node("a");
      link.download=key+"-"+state+"-"+Date.now()+".png";link.href=out.toDataURL();link.click();
    };
    document.addEventListener("keydown",e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches("input,select"))return;
      if(e.key==="/"){e.preventDefault();$("query").focus();}
      if(e.code==="Space"&&!e.target.matches("button")){e.preventDefault();$("play").click();}
      if(e.code==="KeyR")$("fit").click();
      if(e.code==="KeyF"||e.code==="Escape"&&active.has("expand"))$("expand").click();
    });
    window.addEventListener("pagehide",e=>{if(!e.persisted){stage.dispose();partner?.dispose();}});
    list();select(key);speciesList.querySelector('[aria-current="true"]')?.scrollIntoView({block:"center"});
    requestAnimationFrame(clock);
  }
  load().catch(error=>{$("notice").textContent=error.message;console.error(error);});
})();
