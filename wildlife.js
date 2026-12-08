(() => {
  "use strict";
  const I = window.DinoIsland;
  I.trailSpecies=Object.freeze(Object.keys(I.species).filter(k=>I.species[k].enabled));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const turnDelta = a => Math.atan2(Math.sin(a), Math.cos(a));
  I.makeWildlife = (T, scene, park) => {
    const S = I.settings;
    const actors=[],discovered=new Set();
    const capacity=S.populationLimit-1; // Reserve the tenth place for the five-letter visitor.
    let book,random,thinkAt=0,lastCell="";
    const probeA = new T.Vector3(), probeB = new T.Vector3();
    const flat = (p,x,z) => Math.hypot(p.x-x,p.z-z);
    function radius(a) {return clamp(a.spec.radius*.65,.28,1.25);}
    function visibleToPlayer(x,z,player,height=2) {
      const dx=x-player.x, dz=z-player.z, distance=Math.hypot(dx,dz);
      if(distance < 13) return true;
      const inFront=(-Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz)/distance>.38;
      if(!inFront || distance>190) return false;
      probeA.set(player.x,player.piloting?player.y+1.4:park.ground(player.x,player.z)+S.eye,player.z);
      probeB.set(x,park.ground(x,z)+height,z);
      return park.clearSight(probeA,probeB);
    }
    function wake(r,time){
      const spec=I.species[r.key];
      const variant=I.random(r.homeX*101+r.homeZ*73+r.slot*31)();
      const model=I.makeCreature(T,r.key,variant);
      model.setGroundSampler?.(park.ground);
      const {group}=model;
      group.position.set(r.x,park.ground(r.x,r.z),r.z);
      group.rotation.y=r.yaw;
      const scale=.97+variant*.06;
      group.scale.setScalar(scale);
      const state=r.status==="down"?"down":r.status==="stunned"?"stunned":r.status==="retreat"?"retreat":r.tutorial?"alert":spec.predator?"idle":"graze";
      const a={record:r,id:r.id,key:r.key,slot:r.slot,active:true,group,model,position:group.position,spec,
        state,home:{x:r.homeX,z:r.homeZ},yaw:r.yaw,scale,temper:.93+variant*.17,
        resolved:r.status==="stunned" || r.status==="retreat",charmed:false,tutorial:r.tutorial,
        speed:0,tick:0,nextThink:time+1+variant*2,until:0,goal:null,prey:null,wounds:r.wounds,
        animPhase:variant*6.28,attack:null,facing:null,retreatFrom:null,turnSpeed:0,meal:false,detourTime:0,
        braceUntil:0,nextBrace:0};
      if(spec.aquatic)I.wakeSwimmer(park,a);
      model.animate(0,0,state,a.animPhase);
      if(state==="down"){a.tick=2;model.animate(a.tick,0,state,a.animPhase);}
      scene.add(group);actors.push(a);r.waiting=false;
    }
    function remember(a){
      const r=a.record;
      if(r.status==="retired") return;
      book.move(r,a.position.x,a.position.z,a.yaw);
      r.tutorial=a.tutorial;r.wounds=a.wounds;
      if(a.state==="down") r.status="down";
    }
    function sleep(a){
      remember(a);
      a.active=false;
      scene.remove(a.group);a.model.dispose();
      for(const b of actors){
        if(b.prey===a) b.prey=null;
        if(b.attack?.target===a){b.attack=null;b.meal=false;}
        if(b.goal===a.position) b.goal=null;
      }
    }
    function sync(player,time=0){
      const cells=park.activeChunks();
      for(const a of actors) remember(a);
      const activeIDs=new Set(actors.filter(a=>a.active).map(a=>a.id));
      const choices=[];
      for(const c of cells){
        book.visit(c);
        for(const r of book.list(c.key)){
          if(r.waiting && (visibleToPlayer(r.x,r.z,player,I.species[r.key].reachHeight) ||
            actors.some(a=>a.active && flat(a.position,r.x,r.z)<radius(a)+1.5))) continue;
          // Hysteresis keeps distant animals from repeatedly sleeping and waking
          // when Dad paces near the boundary of their active neighborhood.
          const distance=Math.hypot(r.x-player.x,r.z-player.z)-(activeIDs.has(r.id)?7:0);
          choices.push({r,distance});
        }
      }
      choices.sort((a,b)=>a.distance-b.distance || a.r.id.localeCompare(b.r.id));
      const wanted=new Set(choices.slice(0,capacity).map(c=>c.r));
      for(let i=actors.length-1;i>=0;i--){
        const a=actors[i];
        if(a.active && wanted.delete(a.record)) continue;
        sleep(a);actors.splice(i,1);
      }
      for(const r of wanted) wake(r,time);
      lastCell=park.chunkAt(player.x,player.z).key;
    }
    function reset(seed,player,saved=null,time=0) {
      if(saved && !I.validateResidents(saved)) throw Error("Invalid safari residents");
      for(const a of actors){scene.remove(a.group);a.model.dispose();}
      actors.length=0;discovered.clear();
      for(const key of saved?.discovered || []) discovered.add(key);
      book=I.makeResidentBook(park,seed,saved);random=I.random(seed^0xaa7219ef);thinkAt=time;
      sync(player,time);
    }
    function retire(a){
      a.active=false;a.group.visible=false;a.goal=null;a.prey=null;book.retire(a.record);
    }
    function depart(time){
      for(const r of book.attempts) book.deadline(r,time+15);
    }
    function engage(a){
      if(a.record.status==="down") book.deadline(a.record,0);
    }
    function ageRescues(time,player){
      for(const r of book.attempts){
        if(Math.hypot(r.x-player.x,r.z-player.z)>S.reach) book.deadline(r,time+15);
      }
      for(const r of book.deadlines){
        if(time<r.deadline) continue;
        const a=actors.find(b=>b.record===r);
        if(a) retire(a);else book.retire(r);
      }
    }
    function roam(a,time) {
      if(random()<.52) {
        a.state=a.spec.predator?"idle":"graze";a.goal=null;
      } else {
        const angle=random()*Math.PI*2,range=2+random()*8;
        const x=a.home.x+Math.sin(angle)*range,z=a.home.z+Math.cos(angle)*range;
        if(park.walkable(x,z,radius(a)) && (!a.spec.predator || !park.isSafe(x,z))) {
          a.state="wander";a.goal={x,z};
        } else {a.state="idle";a.goal=null;}
      }
      a.nextThink=time+2.8+random()*4;
    }
    function nearbyVisible(a,predicate,range) {
      let best=null,dist=range;
      for(const b of actors){
        if(a===b || b.spec.aquatic || !b.active || b.resolved || b.charmed || b.state==="down") continue;
        const d=flat(b.position,a.position.x,a.position.z);
        if(d<dist && predicate(b) && seesAnimal(a,b)){best=b;dist=d;}
      }
      return best;
    }
    function sight(a,point,height=S.eye) {
      probeA.copy(a.position);probeA.y+=Math.min(2,a.spec.reachHeight*a.scale);
      probeB.set(point.x,park.ground(point.x,point.z)+height,point.z);
      return park.clearSight(probeA,probeB);
    }
    function seesAnimal(a,b) {return sight(a,b.position,Math.min(2,b.spec.reachHeight*b.scale));}
    function away(a,from,range) {
      const dx=a.position.x-from.x,dz=a.position.z-from.z,d=Math.hypot(dx,dz)||1;
      return {x:a.position.x+dx/d*range,z:a.position.z+dz/d*range};
    }
    // The snout is forward of the animal's pivot. Scaled reach keeps the small
    // raptor close to its target and gives a full-size rex room for its head.
    function reach(a) {return clamp(a.spec.length*.42*a.scale,.8,6);}
    function bearing(a,p) {return Math.atan2(p.x-a.position.x,p.z-a.position.z);}
    const defenses={trike:0,stego:2.55,anky:2.85,brachio:Math.PI};
    function prepareAttack(a,target,point,time) {
      a.goal=null;a.facing=bearing(a,point);
      // Other hunters can keep approaching, but take turns striking the same
      // individual. A charm, a miss or a retired patrol releases that turn.
      const occupied=actors.some(b=>b!==a && b.active && !b.resolved &&
        (b.state==="warn" || b.state==="strike") && b.attack &&
        b.attack.target===target && b.attack.id===target?.id);
      if(occupied){a.state="stalk";return;}
      a.attack={target,id:target?.id};a.state="warn";
      a.until=time+(target?clamp(.35+a.spec.length*.026,.40,.72):S.warningSeconds);
    }
    function contact(a,b,time) {
      const deflect=b.state==="defend" && b.spec.length>=a.spec.length*.58 &&
        Math.abs(turnDelta(bearing(b,a.position)+(defenses[b.key]||0)-b.yaw))<.85;
      if(b.spec.predator || deflect){
        const loser=b.spec.predator?b:a;
        const opponent=loser===a?b:a;
        loser.state="retreat";loser.retreatFrom={x:opponent.position.x,z:opponent.position.z};
        loser.until=time+3.5;loser.attack=null;loser.prey=null;
        loser.goal=away(loser,loser.retreatFrom,8);
        return false;
      }
      b.wounds++;
      b.state=b.wounds>=(b.key==="brachio"?4:2)?"down":"flinch";
      b.until=time+(b.state==="down"?5:.62);b.goal=null;b.facing=null;
      return b.state==="down";
    }
    function decidePredator(a,time,player,protectedUntil,d) {
      const seesPlayer=!player.piloting && !player.diving && !park.isSafe(player.x,player.z) && d<a.spec.alertRange*a.temper && sight(a,player);
      if(a.state==="warn"){
        const victim=a.attack?.target;
        const valid=a.attack && (!victim || (victim.active && victim.id===a.attack.id && !victim.resolved && victim.state!=="down"));
        const p=victim?.position||player;
        a.goal=null;a.facing=valid?bearing(a,p):null;
        if(time<a.until && valid){
          if(victim && flat(a.position,p.x,p.z)>reach(a)*.65+radius(victim)) a.goal=p;
          return null;
        }
        const inReach=flat(a.position,p.x,p.z)<=reach(a)+(victim?radius(victim):S.playerRadius)+.45;
        const aligned=Math.abs(turnDelta(a.facing-a.yaw))<.7;
        const connects=valid && inReach && aligned && (victim?seesAnimal(a,victim):seesPlayer && time>=protectedUntil);
        a.prey=null;
        if(!connects) a.attack=null;
        a.state=connects?"strike":"recover";a.until=time+(connects?S.strikeSeconds:.65);
        if(connects && victim){a.meal=contact(a,victim,time);}
        return connects && !victim?a:null;
      }
      if(a.state==="strike"){
        if(time<a.until) return null;
        a.attack=null;
        a.state=a.meal?"feed":"recover";a.until=time+(a.meal?4.2:.95);a.meal=false;
      }
      if(a.state==="recover" && time<a.until) return null;
      if(seesPlayer){
        a.prey=null;
        if(time<protectedUntil){
          a.state="alert";a.goal=d<6.5?away(a,player,6):null;return null;
        }
        if(d<=reach(a)+S.playerRadius){
          prepareAttack(a,null,player,time);return null;
        }
        a.state=d<8.5?"chase":"stalk";a.goal=player;return null;
      }
      if(a.state==="feed" && time<a.until) {a.goal=null;return null;}
      if(a.state==="retreat" && a.retreatFrom && time<a.until){
        a.goal=away(a,a.retreatFrom,6);return null;
      }
      // Close rivals can drive one another off. Hunting normally targets a
      // herbivore. A conflict never earns points or starts a letter question.
      const rival=nearbyVisible(a,b=>b.spec.predator && !b.tutorial && b.spec.length<a.spec.length*.7 &&
        b.state!=="retreat" && b.state!=="warn" && b.state!=="strike",reach(a)+.55);
      const previous=a.prey;
      const tracking=previous?.active && previous.id===a.preyId && !previous.resolved && previous.state!=="down" &&
        !previous.spec.predator && !(previous.record.status==="healed" && previous.record.end>time) && flat(a.position,previous.position.x,previous.position.z)<32 && seesAnimal(a,previous);
      const prey=rival||(tracking?previous:nearbyVisible(a,b=>!b.spec.predator && !(b.record.status==="healed" && b.record.end>time),29*a.temper));
      if(prey && flat(a.position,a.home.x,a.home.z)<35){
        a.prey=prey;a.preyId=prey.id;
        const range=reach(a)+radius(prey);
        const close=flat(a.position,prey.position.x,prey.position.z);
        if(close<=range && Math.abs(turnDelta(bearing(a,prey.position)-a.yaw))<.6 && time>4){
          prepareAttack(a,prey,prey.position,time);return null;
        }
        a.state="chase";a.goal=prey.position;return null;
      }
      a.prey=null;
      if(!["wander","idle"].includes(a.state) || time>=a.nextThink) roam(a,time);
      return null;
    }
    function decide(a,time,player,protectedUntil) {
      a.facing=null;
      const d=flat(a.position,player.x,player.z);
      if(a.resolved) {
        if(a.record.status==="stunned"){
          if(time<a.record.end){a.goal=null;return null;}
          a.record.status="retreat";a.record.end=time+4;
        }
        if(time<(a.bitePoseUntil || 0)){a.state="bite";a.goal=null;return null;}
        if(time>=a.record.end){retire(a);return null;}
        a.state="retreat";a.goal=away(a,player,12);
        return null;
      }
      if(a.tutorial && (park.isSafe(player.x,player.z) || d>18)){
        a.state="alert";a.goal=null;return null;
      }
      if(a.tutorial) a.tutorial=false;
      if(a.spec.predator) return decidePredator(a,time,player,protectedUntil,d);
      if(a.state==="down"){a.goal=null;return null;}
      if(a.state==="flinch" && time<a.until) return null;
      const threat=nearbyVisible(a,b=>b.spec.predator && b.state!=="feed" && b.state!=="retreat",11.5);
      const hunted=threat?.prey===a && threat.preyId===a.id;
      const nearHome=flat(a.position,a.home.x,a.home.z)<22;
      if(threat && (nearHome || hunted)){
        // Only a direct witness refreshes this short-lived alarm. Neighbours
        // can follow its escape, without tracking a predator through a wall.
        const alarm=a.alarm ||= {};
        alarm.witness=a.id;alarm.until=time+1.4;alarm.x=threat.position.x;alarm.z=threat.position.z;
        const bracing=Object.hasOwn(defenses,a.key) && hunted &&
          flat(a.position,threat.position.x,threat.position.z)<reach(threat)+radius(a)+1.7;
        if(bracing && (time<a.braceUntil || time>=a.nextBrace)){
          if(time>=a.nextBrace){
            a.braceUntil=time+2.1;a.nextBrace=time+9+a.temper*3;
          }
          a.state="defend";a.goal=null;a.facing=bearing(a,threat.position)+defenses[a.key];return null;
        }
        a.state="flee";a.goal=away(a,threat.position,7);return null;
      }
      if(nearHome){
        const witness=nearbyVisible(a,b=>!b.spec.predator && b.alarm?.witness===b.id && time<b.alarm.until &&
          (b.state==="flee" || b.state==="defend"),8);
        if(witness){a.state="flee";a.goal=away(a,witness.alarm,5);return null;}
      }
      if(!["wander","graze","idle"].includes(a.state) || time>=a.nextThink) roam(a,time);
      return null;
    }
    function canStep(a,yaw,distance) {
      const x=a.position.x+Math.sin(yaw)*distance,z=a.position.z+Math.cos(yaw)*distance;
      return park.walkable(x,z,radius(a)) && !(a.spec.predator && park.isSafe(x,z));
    }
    function bodyGap(a,b) {return radius(a)*a.scale+radius(b)*b.scale;}
    function passingHeading(a,heading) {
      const sx=Math.sin(heading),sz=Math.cos(heading);
      let nearest=Infinity,offset=0;
      for(const b of actors){
        if(!b.active || b===a || (b===a.prey && b.id===a.preyId)) continue;
        const dx=b.position.x-a.position.x,dz=b.position.z-a.position.z;
        const ahead=dx*sx+dz*sz,side=dx*sz-dz*sx;
        const gap=bodyGap(a,b)+.2;
        if(ahead<=0 || ahead>=nearest || ahead>gap+Math.max(2.4,a.speed*1.1) || Math.abs(side)>=gap) continue;
        // For a head-on meeting both animals keep to their own right. Outside
        // the centre line, keep passing on the side with more space.
        const direction=side>gap*.12?-1:1;
        offset=direction*Math.atan2(gap-Math.abs(side),Math.max(.15,ahead-gap*.75));
        nearest=ahead;
      }
      return heading+offset;
    }
    function hasBodyRoom(a,x,z) {
      for(const b of actors){
        if(!b.active || b===a) continue;
        const dx=x-b.position.x,dz=z-b.position.z,gap=bodyGap(a,b);
        if(Math.abs(dx)>=gap || Math.abs(dz)>=gap) continue;
        const next=dx*dx+dz*dz,ox=a.position.x-b.position.x,oz=a.position.z-b.position.z;
        // Allow an animal already touching another to move apart.
        if(next<gap*gap && next<ox*ox+oz*oz) return false;
      }
      return true;
    }
    function locomote(a,dt) {
      let speed=0;
      let desired=a.facing;
      if(a.goal){
        const dx=a.goal.x-a.position.x,dz=a.goal.z-a.position.z,d=Math.hypot(dx,dz);
        if(d<.65){a.goal=null; if(a.state==="wander") a.state=a.spec.predator?"idle":"graze";}
        else {
          desired=passingHeading(a,Math.atan2(dx,dz));
          a.detourTime-=dt;
          if(a.detourTime>0) desired=a.detourYaw;
          else if(!canStep(a,desired,.7)){
            for(const offset of [.65,-.65,1.22,-1.22,1.8,-1.8]){
              if(!canStep(a,desired+offset,.7)) continue;
              desired+=offset;a.detourYaw=desired;a.detourTime=.85;break;
            }
          }
          const fast=a.state==="chase"||a.state==="flee"||a.state==="retreat"||a.state==="warn";
          speed=(fast?a.spec.runSpeed:a.spec.walkSpeed)*a.temper*Math.max(0,Math.cos(turnDelta(desired-a.yaw)));
        }
      }
      if(desired!==null){
        const error=turnDelta(desired-a.yaw),rate=a.spec.turnRate;
        a.turnSpeed+=clamp(clamp(error*3,-rate,rate)-a.turnSpeed,-rate*4*dt,rate*4*dt);
        const change=a.turnSpeed*dt;
        const overshoot=change*error>0 && Math.abs(change)>Math.abs(error);
        a.yaw+=overshoot?error:change;
      } else a.turnSpeed=0;
      a.speed+=(speed-a.speed)*Math.min(1,dt*5);
      const advance=a.speed*dt;
      if(advance>.0005){
        const x=a.position.x+Math.sin(a.yaw)*advance,z=a.position.z+Math.cos(a.yaw)*advance;
        if(hasBodyRoom(a,x,z) && canStep(a,a.yaw,advance)){
          a.position.set(x,park.ground(x,z),z);
        } else {a.speed=0;a.nextThink=0;}
      }
      a.group.rotation.y=a.yaw;
    }
    function step(dt,time,player,protectedUntil) {
      const think=time>=thinkAt;
      ageRescues(time,player);
      if(think || lastCell!==park.chunkAt(player.x,player.z).key){
        sync(player,time);thinkAt=time+.19;
      }
      let attacker=null;
      for(const a of actors){
        if(!a.active) continue;
        if(a.spec.aquatic){
          if(I.swim(park,a,dt,time,player)==="retire")retire(a);
          else if(think && player.diving && a.spec.interaction==="observe" && !discovered.has(a.key)){
            const dx=a.position.x-player.x,dz=a.position.z-player.z,d=Math.hypot(dx,dz);
            if(d<16 && -Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz>d*.8 &&
              Math.abs(a.position.y-player.y)<5 && park.waterClear(player,a.position))discovered.add(a.key);
          }
          continue;
        }
        if(think){
          const candidate=decide(a,time,player,protectedUntil);
          if(candidate && (!attacker || flat(a.position,player.x,player.z)<flat(attacker.position,player.x,player.z))) attacker=a;
        }
        if(!a.active) continue;
        if(a.record.status==="stunned") continue;
        if(a.state==="down") a.speed=0;
        else locomote(a,dt);
        if(a.record.status==="retreat") a.group.scale.setScalar(a.scale*clamp((a.record.end-time)*2,.02,1));
        a.tick+=dt;
        a.model.animate(a.tick,a.speed,a.state,a.animPhase);
      }
      return attacker;
    }
    function resolve(a,success,time) {
      if(!a.active || a.resolved) return false;
      const r=a.record;
      a.goal=null;a.prey=null;a.attack=null;a.facing=null;a.turnSpeed=0;a.speed=0;
      if(a.spec.predator){
        a.resolved=true;a.tutorial=false;r.tutorial=false;
        r.status=success?"stunned":"retreat";a.state=success?"stunned":"bite";r.end=time+(success?5:4);
        if(!success) a.bitePoseUntil=time+S.strikeSeconds;
      }else if(r.status==="down" || a.state==="down"){
        r.attempted=!success;r.status="down";book.deadline(r,0);
        if(success){
          r.status="healed";r.end=time+35;a.wounds=0;a.state="graze";
          a.nextThink=time+1;
          // A pending bite aimed before the question must not land on the
          // newly rescued animal when simulation resumes.
          for(const hunter of actors){
            if(hunter.prey!==a && hunter.attack?.target!==a) continue;
            hunter.prey=null;hunter.attack=null;hunter.goal=null;
            hunter.state="recover";hunter.until=time+1.5;
          }
        }else r.status="down";
      }else return false;
      if(success) discovered.add(a.key);
      remember(a);return true;
    }
    function point(a,out) {
      const height=a.spec.aquatic?0:a.spec.reachHeight*a.scale*(a.state==="down"?.60:1);
      return out.set(a.position.x,a.position.y+height,a.position.z);
    }
    const ray=new T.Vector3(),v=new T.Vector3(),sample=new T.Vector3(),bestPoint=new T.Vector3();
    const waterRay=new T.Raycaster();
    const waterHit=new T.Vector3();
    const previewPoint=new T.Vector3();
    function submergedTarget(camera,preview) {
      waterRay.set(camera.position,ray);
      waterRay.far=S.reach;
      let nearest=null;
      for(const a of actors){
        if(!a.active || !a.spec.aquatic)continue;
        // Cheap broad phase before raycasting the animated skin and flippers.
        if(waterRay.ray.distanceSqToPoint(a.position)>(a.spec.length*.64)**2 ||
          camera.position.distanceTo(a.position)>S.reach+a.spec.length*.6)continue;
        const mesh=a.model.mesh;
        a.group.updateWorldMatrix(true,true);
        const hit=preview?{distance:a.model.previewHit(waterRay.ray,previewPoint),point:previewPoint}:
          waterRay.intersectObject(mesh,false)[0];
        if(hit && hit.distance<=S.reach && (!nearest || hit.distance<nearest.distance) && park.waterClear(camera.position,hit.point)){
          waterHit.copy(hit.point);nearest={type:"animal",object:a,point:waterHit,distance:hit.distance};
        }
      }
      // Watching a Plesiosaurus can also screen an animal swimming behind it.
      return nearest?.object.spec.interaction==="stun" && !nearest.object.resolved?nearest:null;
    }
    function target(camera,diving=false,preview=false) {
      camera.getWorldDirection(ray);
      if(diving)return submergedTarget(camera,preview);
      const pos=camera.position;
      let best=null,bestDepth=Infinity,bestError=Infinity;
      function consider(type,object,x,y,z,width,height,range) {
        sample.set(x,y,z);v.copy(sample).sub(pos);
        const depth=v.dot(ray);
        if(depth<=.15 || depth>range || depth>bestDepth+2) return;
        const lateral=Math.hypot(v.x-ray.x*depth,v.z-ray.z*depth);
        const vertical=Math.abs(v.y-ray.y*depth);
        const assist=depth*S.assistAngle;
        const miss=Math.hypot(lateral/(width+assist),vertical/(height+assist));
        if(miss>1 || (best && depth>bestDepth-2 && miss>=bestError)) return;
        if(!park.clearSight(pos,sample)) return;
        best={type,object};bestDepth=depth;bestError=miss;bestPoint.copy(sample);
      }
      for(const a of actors){
        if(!a.active || a.spec.aquatic || a.resolved || (!a.spec.predator && a.state!=="down")) continue;
        const s=a.spec, p=a.position, y=p.y+s.reachHeight*a.scale*(a.state==="down"?.60:1);
        for(const k of [0,.23,-.22]){
          const along=s.length*a.scale*k;
          consider("animal",a,p.x+Math.sin(a.yaw)*along,y+Math.max(0,k)*s.reachHeight*.4,p.z+Math.cos(a.yaw)*along,s.radius*.84,Math.max(.25,s.reachHeight*.35),S.reach);
        }
        if(a.key==="brachio") consider("animal",a,p.x+Math.sin(a.yaw)*s.length*.19,y+s.reachHeight*.92,p.z+Math.cos(a.yaw)*s.length*.19,s.radius*.55,s.reachHeight*.56,S.reach);
      }
      for(const r of park.relays) consider("relay",r,r.x,park.ground(r.x,r.z)+r.height,r.z,.66,.85,S.relayReach);
      if(best){best.point=bestPoint;best.distance=bestDepth;}
      return best;
    }
    function newSighting(player) {
      let best=null,nearest=Infinity;
      for(const a of actors){
        if(!a.active || Boolean(a.spec.aquatic)!==Boolean(player.diving) || a.resolved || discovered.has(a.key)) continue;
        const d=flat(a.position,player.x,player.z);
        if(d<nearest){best=a;nearest=d;}
      }
      return best;
    }
    return {actors,discovered,newSighting,reset,step,resolve,target,point,visibleToPlayer,sync,depart,engage,
      validateSave:I.validateResidents,
      serialize(){for(const a of actors) remember(a);return book.encode(discovered);},
      clock:()=>thinkAt,
      snapshot:()=>actors.map(a=>({id:a.id,key:a.key,active:a.active,charmed:a.charmed,resolved:a.resolved,state:a.state,
        x:a.position?.x,y:a.position?.y,z:a.position?.z,yaw:a.yaw,speed:a.speed,tick:a.tick,nextThink:a.nextThink,respawnAt:a.respawnAt,until:a.until,
        status:a.record.status,deadline:a.record.deadline,attempted:a.record.attempted,cell:a.record.cell,
        targetId:a.attack ? (a.attack.id || "player") : a.prey?.id,wounds:a.wounds}))
    };
  };
})();
