window.DinoIsland.createWorldEditorView=function(state,actions){
  "use strict";
  const panel=document.createElement("section");
  panel.id="world-editor";
  panel.setAttribute("aria-label","World generation editor");
  const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
  const bars=[
    ["occupancy","Site chance","%",0,100],
    ["opening","Meadow chance","%",0,100],
    ["gap","Site separation","m",40,110],
    ["predators","Predator chance","%",0,100],
    ["injured","Injured among grazers","%",0,100],
    ["travelling","Travel if healthy","%",0,100],
    ["resting","Rest if stationary","%",0,100],
    ["groups","Group chance","%",0,100],
    ["size","Group size limit","",2,3]
  ];
  const layers={grid:true,ranges:true,safe:true,animals:true};
  panel.innerHTML=`
    <header>
      <svg class="mark" aria-hidden="true"><use href="#i-mark"/></svg>
      <div class="we-name"><small>Alpha Dino Island</small><strong>World editor</strong></div>
      <form id="we-seeds">
        <label for="we-seed">Seed</label>
        <input id="we-seed" aria-label="World seed" type="number" min="0" max="4294967295" step="1" required>
        <button class="we-dark" title="Regenerate from this seed">Generate</button>
        <button type="button" class="we-dark" id="we-random" aria-label="Random seed" title="Random seed">${icon("M4 5h3l10 14h4m-4-4 4 4-4 4M4 19h3l3-4m4-6 3-4h4m-4-4 4 4-4 4")}</button>
      </form>
      <span class="we-storage"></span>
      <button id="we-play" title="Start a temporary playtest from Beach Base">▶ &nbsp; Play from camp</button>
    </header>
    <aside class="we-config">
      <div class="we-box">
        <div class="we-line"><h2>Compare layouts</h2></div>
        <div class="we-tabs">
          <button id="we-a"><b>A</b> Family</button>
          <button id="we-b"><b>B</b> <span>Trial</span></button>
        </div>
        <div id="we-comparison"></div>
        <div id="we-name-row" class="we-line"><label for="we-label">Name B</label>
          <input id="we-label" maxlength="22" spellcheck="false"></div>
      </div>
      <div class="we-box">
        <div class="we-line"><h2>Land wildlife</h2><button id="we-reset" title="Restore the original trial settings and name">Reset B</button></div>
        <p id="we-scope"></p>
        <label for="we-stride">Open land per possible site</label>
        <select id="we-stride">${[1.5,2,3,4,5,6,7,8,9].map(n=>'<option value="'+n+'">'+
          (2304*n).toLocaleString('en-US')+' m² · '+(n+' chunks')+'</option>').join("")}</select>
        ${bars.map(([key,label,unit,min,max])=>`
          <div class="we-line"><label for="we-${key}">${label}</label><output id="we-value-${key}"></output></div>
          <input type="range" id="we-${key}" min="${min}" max="${max}" step="1">`).join("")}
        <p>Meadow chance decides whether to try the opening beyond the gate and on either side. Site chance also applies to each side. Ground and spacing can rule out a spot. Nearby animals favour different first letters. The sight count excludes swimmers and the coastal flight.</p>
      </div>
      <div class="we-box">
        <h2>Map layers</h2>
        <div id="we-layers">${Object.entries({grid:"48 m grid",safe:"Safe zone",animals:"Animals",ranges:"Sight lines"}).map(([key,text])=>
          '<label><input type="checkbox" checked data-layer="'+key+'">'+text+'</label>').join("")}</div>
        <details><summary>How to read this map</summary>
          <p>The white frame marks detailed terrain (144 m × 144 m). Wildlife is checked beyond the frame. Land animals move within 54 m and remain visible farther out. Up to <span id="we-capacity"></span> nearby residents can be active. Select land to check a new position. Drag to pan or scroll to zoom.</p>
          <p>The yellow circle marks 27 m reach. The dashed ring estimates half contrast in haze. Lines connect likely sightings. Hollow pins are sleeping. White links join group members.</p>
          <p>Predator chance applies first. Among herbivores, injury is rolled first, then travel for healthy animals. Remaining animals rest or graze. Changing a slider switches to B. More land per site spreads animals farther apart along trails and across open land. Separation applies between ordinary site centres. Group members can stand closer. Play always starts fresh at camp. Esc pauses the test.</p>
        </details>
      </div>
    </aside>
    <div class="we-main">
      <div class="we-mapbar">
        <select id="we-location" aria-label="Survey location">
          <option value="camp">Beach Base</option><option value="river">Fern River</option>
          <option value="trail">Canopy Trail</option><option value="lake">Heron Lake</option>
          <option value="custom" disabled>Custom point</option>
        </select>
        <span id="we-coords"></span>
        <div class="we-buttons">
          <button id="we-out" aria-label="Zoom out">−</button><button id="we-in" aria-label="Zoom in">+</button>
          <button id="we-fit" title="Fit map" aria-label="Fit map">${icon("M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6")}</button>
        </div>
      </div>
      <div class="we-map">
        <canvas aria-label="Overhead view. Choose a location above or click land to move the survey point."></canvas>
        <div class="we-north">N<br>▲</div>
        <span class="we-help" role="status">Click land to survey · Drag to pan</span>
      </div>
      <div class="we-key"><span><i class="we-hunt">▲</i> Predator</span><span><i class="we-herb">●</i> Grazer</span>
        <span><i class="we-down">+</i> Injured</span><span><i class="we-sea">~</i> Aquatic</span></div>
    </div>
    <aside class="we-report">
      <div class="we-box">
        <small>360° survey</small>
        <h2 id="we-place"></h2>
        <div id="we-counts" aria-live="polite"></div>
        <p>Estimates from this point, before movement. Sight uses a clear line within <span id="we-haze"></span> m. Reach uses body centres. Letters need a clear aim.</p>
      </div>
      <div class="we-line we-residents"><h2>Residents</h2>
        <select aria-label="Filter residents" id="we-filter"><option value="all">All</option><option value="active">Active</option>
        <option value="sight">In sight</option><option value="question">Letter</option><option value="predator">Predators</option><option value="groupId">Grouped</option></select>
      </div>
      <div id="we-list"></div>
    </aside>`;
  document.body.append(panel);
  const $=key=>panel.querySelector("#we-"+key);
  const back=document.createElement("button");
  back.id="we-back";back.textContent="←  Back to editor";
  back.title="End this temporary test and return to the map";
  document.body.append(back);back.onclick=actions.show;
  let focus=null,messageTimer;
  const help=panel.querySelector(".we-help");
  const hint=help.textContent;
  function notify(text){
    clearTimeout(messageTimer);help.textContent=text;
    messageTimer=setTimeout(()=>help.textContent=hint,3000);
  }
  function inspect(point,key="custom"){
    if(!actions.inspect(point)){
      $("location").value=currentLocation;
      notify("Choose open, walkable ground.");return;
    }
    $("location").value=currentLocation=key;
    focus=null;atlas.center();render();
  }
  function select(id){
    focus=focus===id?null:id;
    const scroll=panel.querySelector(".we-report").scrollTop;
    if(focus && !Array.from($("list").children).some(row=>row.dataset.id===focus))$("filter").value="all";
    render();
    panel.querySelector(".we-report").scrollTop=scroll;
    if(focus)panel.querySelector('[data-id="'+id+'"]')?.scrollIntoView({block:"nearest"});
  }
  const atlas=window.DinoIsland.createWorldAtlas(panel.querySelector("canvas"),inspect,select);
  let currentLocation="camp";
  $("location").onchange=e=>{
    const t=state.terrain;
    const places={camp:{x:0,z:48},river:{x:0,z:-16},trail:{x:t.routeAt(-120),z:-120},lake:t.watershed.landing.exit};
    inspect(places[e.target.value],e.target.value);
  };
  $("in").onclick=()=>atlas.magnify(1.25);
  $("out").onclick=()=>atlas.magnify(.8);
  $("fit").onclick=()=>atlas.center();
  $("play").onclick=()=>{
    if($("seed").valueAsNumber!==state.seed){notify("Generate this seed first to preview it.");return;}
    actions.play();
  };
  function generate(seed){
    focus=null;
    currentLocation=$("location").value="camp";
    actions.configure({seed});$("seed").value=state.seed;atlas.center();
  }
  $("seeds").onsubmit=e=>{e.preventDefault();generate($("seed").valueAsNumber);};
  $("random").onclick=()=>generate(crypto.getRandomValues(new Uint32Array(1))[0]);
  $("a").onclick=()=>{focus=null;actions.configure({side:0});};
  $("b").onclick=()=>{focus=null;actions.configure({side:1});};
  $("reset").onclick=()=>{focus=null;actions.configure({variant:actions.initial,name:"Trial"});};
  $("label").onchange=()=>actions.configure({name:$("label").value.trim()||"Trial"});
  function update(key){
    focus=null;actions.configure({variant:{[key]:Number($(key).value)}});
  }
  $("stride").onchange=()=>update("stride");
  for(const [key] of bars)$(key).oninput=()=>update(key);
  $("layers").onchange=e=>{layers[e.target.dataset.layer]=e.target.checked;atlas.render(state,layers,focus);};
  $("filter").onchange=()=>{focus=null;render();};
  $("list").onclick=e=>{const row=e.target.closest("button");if(row)select(row.dataset.id);};

  function list(result){
    const filter=$("filter").value;
    const rows=result.animals.filter(a=>filter==="all"||(filter==="predator"?a.spec.predator:!!a[filter]));
    $("list").replaceChildren();
    if(!rows.length)$("list").textContent="No matches in these chunks.";
    for(const a of rows){
      const row=document.createElement("button");
      const [cls,glyph]=a.spec.aquatic?["sea","~"]:a.status==="down"?["down","+"]:a.spec.predator?["hunt","▲"]:["herb","●"];
      const status=a.question?"Letter in reach":a.sight?"In sight":a.active?"Active":"Sleeping";
      row.dataset.id=a.id;
      row.setAttribute("aria-pressed",String(focus===a.id));
      row.innerHTML='<i class="we-'+cls+'">'+glyph+'</i><span><strong></strong><em></em></span><b>'+Math.round(a.distance)+' m</b>';
      row.querySelector("strong").textContent=a.spec.name;
      const encounter=window.DinoIsland.encounters[a.encounter];
      row.querySelector("em").textContent=[encounter?.label,status,a.groupId?"Group":""].filter(Boolean).join(" · ");
      if(focus===a.id){
        const info=document.createElement("span");
        info.className="we-detail";
        info.textContent=[a.id,a.status==="down"?"Injured":a.status,"X "+a.x.toFixed(1),"Z "+a.z.toFixed(1)].join(" · ");
        row.append(info);
      }
      $("list").append(row);
    }
  }

  function render(){
    const result=state.results[state.side];
    const values=state.side?state.variant:window.DinoIsland.placementDefaults;
    if($("seed").defaultValue!==String(state.seed)){
      $("seed").value=$("seed").defaultValue=String(state.seed);
    }
    $("a").setAttribute("aria-pressed",String(!state.side));
    $("b").setAttribute("aria-pressed",String(!!state.side));
    $("b").querySelector("span").textContent=state.name;
    $("name-row").hidden=!state.side;
    $("label").value=state.name;
    $("scope").textContent=state.side?"Editing B · Changes update the map.":"A stays fixed. Edit a control to switch to B.";
    $("stride").value=values.stride;
    for(const [key,,unit] of bars){
      $(key).value=values[key];
      $("value-"+key).textContent=values[key]+(unit==="m"?" m":unit);
    }
    panel.querySelector(".we-storage").textContent=state.stored?"Settings saved locally":"Settings in memory only";
    const [a,b]=state.results;
    $("comparison").textContent="Sightings    A  "+a.sight+"     →     B  "+b.sight;
    $("place").textContent=state.place;
    $("coords").textContent="X "+Math.round(state.point.x)+"   Z "+Math.round(state.point.z)+" m";
    $("haze").textContent=Math.round(state.haze);
    $("capacity").textContent=state.capacity;
    $("counts").innerHTML=[[result.animals.length,"Generated"],[result.active,"Active"],[result.sight,"In sight"],[result.near,"Within 27 m"],[result.questions,"Letter targets"],[new Set(result.animals.map(a=>a.groupId).filter(Boolean)).size,"Groups"]]
      .map(([n,title])=>'<div><b>'+n+'</b><span>'+title+'</span></div>').join("");
    $("play").textContent="▶  Play "+(state.side?"B":"A")+" from camp";
    list(result);atlas.render(state,layers,focus);
  }
  return {render,visible(show){
    panel.hidden=!show;back.hidden=show;
    for(const el of document.querySelectorAll("body > .topbar, body > main"))el.inert=show;
    document.title=show?"World editor · Alpha Dino Island":"Playtest · Alpha Dino Island";
  }};
};
