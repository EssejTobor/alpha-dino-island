window.DinoIsland.createFieldHud = function (screen) {
  "use strict";
  function stats(r) {
    screen.hearts.forEach((h,i)=>{h.classList.toggle("empty",i>=r.health);h.classList.toggle("half",r.health-i===.5);});
    screen.el("hearts").setAttribute("aria-label",r.health+" of "+screen.hearts.length+" hearts");
    screen.streak.forEach((s,i)=>s.classList.toggle("lit",i<(r.streak%screen.I.settings.streakGoal || (r.streak?screen.I.settings.streakGoal:0))));
    screen.el("streak").setAttribute("aria-label",r.streak+" consecutive correct letters");
    screen.el("score").textContent=String(r.score);
  }

  function sighting(hit){
    const label=screen.el("animal-label");
    if(!hit){
      if(!label.hidden)label.hidden=true;
      return;
    }
    const {spec,distance,injured}=hit;
    if(screen.lastSpecies!==spec || screen.lastInjured!==injured){
      screen.lastInjured=injured;
      label.classList.toggle("injured",injured);
      screen.lastSpecies=spec;
      screen.el("sighting-name").textContent=spec.name;
      const carnivore=spec.predator || spec.diet==="carnivore";
      label.classList.toggle("carnivore",carnivore);
      screen.el("sighting-kind").textContent=injured?"Herbivore · Injured · Needs help":
        spec.predator?"Carnivore · Danger":
        carnivore?"Carnivore · Harmless":"Herbivore · Harmless";
    }
    const metres=Math.round(distance);
    if(screen.lastMetres!==metres){
      screen.lastMetres=metres;
      screen.el("sighting-distance").textContent=metres+" m";
    }
    if(label.hidden)label.hidden=false;
  }

  function aim(hit,camera,T) {
    const key=hit?hit.type==="relay"?"Right-click · Use relay":hit.object.spec.predator?"Right-click · Laser taser":"Right-click to heal":"";
    if(key!==screen.previousAim){
      screen.previousAim=key;screen.el("reticle").classList.toggle("aimed",Boolean(hit));
      screen.el("target-label").hidden=!hit;screen.el("target-label").textContent=key;screen.el("brackets").hidden=!hit;
    }
    if(!hit) return;
    screen.vec.projected ||= new T.Vector3();
    const a=hit.object,animal=hit.type==="animal";
    const p=screen.vec.projected.copy(animal?a.position:hit.point);
    if(animal && !a.spec.aquatic) p.y+=a.spec.reachHeight*a.scale*(a.state==="down"?.3:1);
    p.project(camera);
    const x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2;
    const pixels=innerHeight/(2*Math.tan(camera.fov*Math.PI/360)*hit.distance);
    const side=animal?Math.abs(Math.sin(a.yaw-camera.rotation.y)) : 0;
    const width=Math.min(innerWidth*.60,Math.max(30,pixels*(animal?(a.spec.length*side+2*a.spec.radius*(1-side))*.92:1.35)));
    const height=Math.min(innerHeight*.48,Math.max(28,pixels*(animal?a.spec.reachHeight*1.35:1.55)));
    const b=screen.el("brackets");b.style.left=x+"px";b.style.top=y+"px";b.style.width=width+"px";b.style.height=height+"px";
    const label=screen.el("target-label");label.style.left=x+"px";label.style.top=Math.min(innerHeight*.82,y+height/2+8)+"px";
  }

  function field(p,area,showInstruction) {
    if(area!==screen.previousArea){screen.previousArea=area;screen.el("area").textContent=area;}
    if(screen.previousInstruction!==showInstruction){screen.previousInstruction=showInstruction;screen.el("instructions").hidden=!showInstruction;}
    const dirs=["N","NE","E","SE","S","SW","W","NW"];
    const i=((Math.round(-p.yaw/(Math.PI/4))%8)+8)%8;
    if(screen.previousHeading===dirs[i]) return;
    screen.previousHeading=dirs[i];screen.el("heading").textContent=dirs[i];
    screen.el("compass-left").textContent=dirs[(i+7)%8];screen.el("compass-right").textContent=dirs[(i+1)%8];
  }

  function bearing(player,actor,on,finished) {
    const label=screen.el("sighting-bearing");label.hidden=!on;
    if(!on) return;
    if(!actor){label.textContent=finished?"Field notebook complete":"Follow the trail while wildlife returns";return;}
    const dx=actor.position.x-player.x,dz=actor.position.z-player.z;
    const diff=Math.atan2(-dx,-dz)-player.yaw;
    const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
    const arrow=Math.abs(angle)<.27?"↑":Math.abs(angle)>2.55?"↶":angle>0?"←":"→";
    label.textContent=arrow+"  New sighting · "+Math.round(Math.hypot(dx,dz))+" m";
  }
  return {stats, aim, field, bearing, sighting};
};
