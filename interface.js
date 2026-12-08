(() => {
  "use strict";
  const I=window.DinoIsland;
  const el=id=>document.getElementById(id);
  I.makeInterface = () => {
    const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const panels=["loading","error","title","title-foot","flight","field","encounter","result","relay","menu","over"];
    const hearts=[], streak=[], lamps=[];
    const icon='<svg aria-hidden="true"><use href="#i-heart"></use></svg>';
    for(let n=0;n<I.settings.health;n++){el("hearts").insertAdjacentHTML("beforeend",icon);hearts.push(el("hearts").lastElementChild);}
    for(let n=0;n<I.settings.streakGoal;n++){const peg=document.createElement("i");el("streak").append(peg);streak.push(peg);}
    for(const letter of alphabet){
      const lamp=document.createElement("button");
      lamp.type="button";lamp.textContent=letter;lamp.dataset.letter=letter;
      lamp.title="Select cell "+letter;el("lamps").append(lamp);lamps.push(lamp);
    }
    let previousHeading="",previousArea="",previousAim="",previousInstruction=null;
    const vec={};
    function phase(name) {
      document.body.dataset.phase=name;
      el("field-home").hidden=name!=="explore" && name!=="piloting" && name!=="submarine";
      el("sub-berth-actions").hidden=true;el("board-sub").hidden=true;el("dive-instruments").hidden=name!=="submarine";
      el("board").hidden=true;el("flight-instruments").hidden=name!=="piloting";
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
      if(name!=="explore"){el("toast").hidden=true;el("sighting-bearing").hidden=true;aim(null);}
    }
    function stats(r) {
      hearts.forEach((h,i)=>{h.classList.toggle("empty",i>=r.health);h.classList.toggle("half",r.health-i===.5);});
      el("hearts").setAttribute("aria-label",r.health+" of "+hearts.length+" hearts");
      streak.forEach((s,i)=>s.classList.toggle("lit",i<(r.streak%I.settings.streakGoal || (r.streak?I.settings.streakGoal:0))));
      el("streak").setAttribute("aria-label",r.streak+" consecutive correct letters");
      el("score").textContent=String(r.score);
    }
    function aim(hit,camera,T) {
      const key=hit?hit.type==="relay"?"Right-click · Use relay":hit.object.spec.predator?"Right-click · Laser taser":"Right-click · Healer":"";
      if(key!==previousAim){
        previousAim=key;el("reticle").classList.toggle("aimed",Boolean(hit));
        el("target-label").hidden=!hit;el("target-label").textContent=key;el("brackets").hidden=!hit;
      }
      if(!hit) return;
      vec.projected ||= new T.Vector3();
      const a=hit.object,animal=hit.type==="animal";
      const p=vec.projected.copy(animal?a.position:hit.point);
      if(animal && !a.spec.aquatic) p.y+=a.spec.reachHeight*a.scale*(a.state==="down"?.3:1);
      p.project(camera);
      const x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2;
      const pixels=innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*hit.distance);
      const side=animal?Math.abs(Math.sin(a.yaw-camera.rotation.y)) : 0;
      const width=Math.min(innerWidth*.60,Math.max(30,pixels*(animal?(a.spec.length*side+2*a.spec.radius*(1-side))*.92:1.35)));
      const height=Math.min(innerHeight*.48,Math.max(28,pixels*(animal?a.spec.reachHeight*1.35:1.55)));
      const b=el("brackets");b.style.left=x+"px";b.style.top=y+"px";b.style.width=width+"px";b.style.height=height+"px";
      const label=el("target-label");label.style.left=x+"px";label.style.top=Math.min(innerHeight*.82,y+height/2+8)+"px";
    }
    function field(p,area,showInstruction) {
      if(area!==previousArea){previousArea=area;el("area").textContent=area;}
      if(previousInstruction!==showInstruction){previousInstruction=showInstruction;el("instructions").hidden=!showInstruction;}
      const dirs=["N","NE","E","SE","S","SW","W","NW"];
      const i=((Math.round(-p.yaw/(Math.PI/4))%8)+8)%8;
      if(previousHeading===dirs[i]) return;
      previousHeading=dirs[i];el("heading").textContent=dirs[i];
      el("compass-left").textContent=dirs[(i+7)%8];el("compass-right").textContent=dirs[(i+1)%8];
    }
    function nameLine(node,spec) {
      const initial=document.createElement("strong");initial.textContent=spec.name[0];
      node.replaceChildren(initial,document.createTextNode(spec.name.slice(1)));
    }
    function question(e) {
      el("leave-animal").hidden=e.actor.spec.predator;
      el("hint-line").hidden=!e.hinted;
      if(e.hinted) nameLine(el("hint-line"),e.actor.spec);
      else el("hint-line").replaceChildren();
      el("try-letter").hidden=!e.retry;
      answer(e.answer);
    }
    function answer(value){el("answer").value=value;}
    function result(e) {
      el("result-type").lastChild.textContent=e.success?(e.actor.spec.predator?" Stunned":" Healed"):(e.actor.spec.predator?" Predator alert":" Rescue");
      el("retry-rescue").hidden=e.success || e.actor.spec.predator;
      if(e.success || e.actor.spec.predator || e.hinted) nameLine(el("result-name"),e.actor.spec);
      else el("result-name").textContent="Try another letter";
      el("result-detail").textContent=e.message;
    }
    function relay(letter,completed,message) {
      el("cell-letter").textContent=letter;el("cell-name").textContent=letter;
      el("relay-count").textContent=completed.size+" / 26 lit";el("relay-feedback").textContent=message||"";
      lamps.forEach(b=>{
        const char=b.dataset.letter;
        b.classList.toggle("lit",completed.has(char));b.classList.toggle("current",char===letter);
        b.setAttribute("aria-label","Cell "+char+(completed.has(char)?", lit":""));
        b.setAttribute("aria-pressed",String(char===letter));
      });
    }
    function sound(muted) {
      el("sound-icon").setAttribute("href",muted?"#i-muted":"#i-sound");
      el("mute").title=muted?"Turn sound on":"Mute sound";el("mute").setAttribute("aria-label",el("mute").title);
      el("menu-sound").textContent=muted?"Sound off":"Sound on";
    }
    function notebook(discovered,browsing,tracking) {
      const catalog=Object.keys(I.species).map(key=>[key,I.species[key]]);
      const caught=catalog.filter(([key])=>discovered.has(key)).map(([,species])=>species);
      const real=caught.filter(s=>!s.fictional), fiction=caught.filter(s=>s.fictional);
      el("journal").hidden=!browsing;
      el("notebook-pages").hidden=true;el("open-notebook").setAttribute("aria-expanded","false");
      el("discovery-count").textContent=discovered.size+" / "+catalog.length+" discovered";
      function names(list){return list.map(s=>s.name).sort().join(" · ");}
      el("real-list").textContent=names(real)||"Stun or heal a dinosaur to record its name here.";
      el("fiction-list").textContent=names(fiction)||"Two fictional creatures live in the reserve.";
      const button=el("track-sighting");
      button.textContent=tracking?"Stop tracking":"Track a new sighting";
      button.setAttribute("aria-pressed",String(tracking));button.disabled=!tracking && discovered.size===catalog.length;
    }
    function bearing(player,actor,on,finished) {
      const label=el("sighting-bearing");label.hidden=!on;
      if(!on) return;
      if(!actor){label.textContent=finished?"Field notebook complete":"Follow the trail while wildlife returns";return;}
      const dx=actor.position.x-player.x,dz=actor.position.z-player.z;
      const diff=Math.atan2(-dx,-dz)-player.yaw;
      const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
      const arrow=Math.abs(angle)<.27?"↑":Math.abs(angle)>2.55?"↶":angle>0?"←":"→";
      label.textContent=arrow+"  New sighting · "+Math.round(Math.hypot(dx,dz))+" m";
    }
    function map(player,actor,aircraft) {
      const map=I.parkMap;
      if(!map) return;
      const c=el("park-map"),g=c.getContext("2d"),w=c.width,h=c.height,b=map.bounds;
      const scale=Math.min((w-60)/(b.maxX-b.minX),(h-52)/(b.maxZ-b.minZ));
      const X=x=>w/2+(x-(b.minX+b.maxX)/2)*scale;
      const Y=z=>h/2+(z-(b.minZ+b.maxZ)/2)*scale;
      g.fillStyle="#284c49";g.fillRect(0,0,w,h);
      g.strokeStyle="#355854";g.lineWidth=1;
      for(let i=0;i<w;i+=26){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();}
      for(let i=0;i<h;i+=26){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke();}
      function line(points){
        g.beginPath();points.forEach(([x,z],i)=>i?g.lineTo(X(x),Y(z)):g.moveTo(X(x),Y(z)));
      }
      g.lineJoin="round";g.lineCap="round";
      for(const shore of map.shorelines){
        line(shore);g.closePath();g.fillStyle="#57694c";g.fill();g.strokeStyle="#a3a981";g.lineWidth=2;g.stroke();
      }
      g.save();
      g.beginPath();g.rect(X(b.minX),Y(b.minZ),X(b.maxX)-X(b.minX),Y(b.maxZ)-Y(b.minZ));g.clip();
      g.strokeStyle="#3a7981";g.fillStyle="#3a7981";
      for(const channel of map.waterways||[]){
        line(channel.points);g.lineWidth=Math.max(2,channel.width*scale);g.stroke();
      }
      for(const lake of map.lakes||[]){
        g.beginPath();g.ellipse(X(lake.x),Y(lake.z),lake.rx*scale,lake.rz*scale,0,0,Math.PI*2);g.fill();
      }
      g.restore();
      g.strokeStyle="#e5c999";g.lineWidth=2.1;g.setLineDash([3.4,3.4]);
      for(const trail of map.trails){line(trail);g.stroke();}
      g.setLineDash([]);
      for(const mark of map.landmarks){
        const x=X(mark.x),y=Y(mark.z);
        g.fillStyle="#eee4b9";g.fillRect(x-2,y-2,4,4);
      }
      g.font="600 16px Bahnschrift, Segoe UI, sans-serif";g.textAlign="left";
      const labels=[];
      const forestStops=map.landmarks.filter(p=>p.id==="forest-clearing" || p.id==="forest-canopy");
      for(const place of [...map.regions,...forestStops]){
        const stop=forestStops.includes(place);
        g.font=stop?"600 14px Bahnschrift, Segoe UI, sans-serif":"600 16px Bahnschrift, Segoe UI, sans-serif";
        const px=X(place.x),py=Y(place.z),tw=g.measureText(place.name).width;
        const left=place.name==="Redcliff Pass"||place.name==="Visitor Plaza";
        const offsets=left?[[-tw-10,-7],[-tw-10,19],[10,-7],[10,19]]:[[10,-7],[10,19],[-tw-10,-7],[-tw-10,19]];
        offsets.push([6,-26],[-tw-5,38],[8,39]);
        const choices=offsets.map(([dx,dy])=>({x:Math.max(6,Math.min(w-tw-7,px+dx)),y:Math.max(18,Math.min(h-14,py+dy))}));
        const fits=({x,y})=>labels.every(rect=>x+tw+4<rect.x||x>rect.x+rect.width+4||y+3<rect.y-14||y-14>rect.y+3);
        const label=choices.find(fits)||choices[0];labels.push({...label,width:tw});
        g.strokeStyle="#344c39";g.lineWidth=4;g.strokeText(place.name,label.x,label.y);
        g.fillStyle=stop?"#dcf5d2":"#fff1c9";g.fillText(place.name,label.x,label.y);
        g.beginPath();g.arc(px,py,3.7,0,Math.PI*2);g.fillStyle="#f3d798";g.fill();
      }
      if(actor){
        const x=X(actor.position.x),y=Y(actor.position.z);
        g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.strokeStyle="#ffbf6c";g.lineWidth=2.7;g.stroke();
      }
      const showHelipad=aircraft && aircraft.x>=b.minX && aircraft.x<=b.maxX && aircraft.z>=b.minZ && aircraft.z<=b.maxZ;
      if(showHelipad){
        const x=X(aircraft.x),y=Y(aircraft.z);
        g.fillStyle="#23424b";g.fillRect(x-9,y-9,18,18);g.strokeStyle="#c1e6ef";g.lineWidth=1.5;
        g.strokeRect(x-9,y-9,18,18);g.fillStyle="#e8f8fb";g.textAlign="center";
        g.font="bold 14px Bahnschrift, sans-serif";g.fillText("H",x,y+5);
      }
      g.save();g.translate(X(player.x),Y(player.z));g.rotate(-player.yaw);
      g.beginPath();g.moveTo(0,-10);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath();
      g.fillStyle="#a2ffe1";g.strokeStyle="#183c35";g.lineWidth=2;g.fill();g.stroke();g.restore();
      g.textAlign="left";g.fillStyle="#e7ebd4";g.font="600 14px Bahnschrift, sans-serif";g.fillText("N ↑",15,23);
      g.fillStyle="#aff7da";g.fillText("▲  You",15,h-13);
      if(showHelipad){g.fillStyle="#c1e6ef";g.fillText("H  Helicopter site",actor?197:85,h-13);}
      if(actor){g.fillStyle="#ffce8a";g.fillText("○  Sighting",85,h-13);}
    }
    return {el,phase,stats,aim,field,question,answer,result,relay,sound,map,notebook,bearing,alphabet};
  };
})();
