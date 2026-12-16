window.DinoIsland.createMovement = function (wildlife) {
  "use strict";
  function canStep(a,yaw,distance) {
    const x=a.position.x+Math.sin(yaw)*distance,z=a.position.z+Math.cos(yaw)*distance;
    if(a.shore)return a.shore.step(x,z);
    return wildlife.park.walkable(x,z,wildlife.radius(a)) && !(a.spec.predator && wildlife.park.isSafe(x,z));
  }

  function bodyGap(a,b) {return wildlife.radius(a)*a.scale+wildlife.radius(b)*b.scale;}

  function passingHeading(a,heading) {
    const sx=Math.sin(heading),sz=Math.cos(heading);
    let nearest=Infinity,offset=0;
    for(const b of wildlife.actors){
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
    for(const b of wildlife.actors){
      if(!b.active || b===a) continue;
      const dx=x-b.position.x,dz=z-b.position.z,gap=bodyGap(a,b);
      if(Math.abs(dx)>=gap || Math.abs(dz)>=gap) continue;
      const next=dx*dx+dz*dz,ox=a.position.x-b.position.x,oz=a.position.z-b.position.z;
      // Allow an animal already touching another to move apart.
      if(next<gap*gap && next<ox*ox+oz*oz) return false;
    }
    return true;
  }

  // A rounded footprint follows the torso as it turns. Use the model's width,
  // independent of the smaller radius used to steer around trees.
  function playerContact(a,px,pz,x=a.position.x,z=a.position.z,yaw=a.yaw){
    const dx=px-x,dz=pz-z,scale=a.group.scale.x;
    const length=a.spec.length*scale, radius=a.spec.radius*scale;
    const gap=radius+wildlife.S.playerRadius;
    if(Math.abs(dx)>length+gap || Math.abs(dz)>length+gap)return null;
    const sx=Math.sin(yaw),sz=Math.cos(yaw);
    const rear=Math.max(0,length*.30-radius);
    // Leave the hunter enough room to enter its normal warning distance.
    const front=Math.max(0,(a.spec.predator?Math.min(length*.37,wildlife.reach(a)-.24):length*.39)-radius);
    const along=wildlife.clamp(dx*sx+dz*sz,-rear,front);
    const nx=dx-along*sx,nz=dz-along*sz,d=Math.hypot(nx,nz);
    if(d>=gap)return null;
    return {depth:gap-d,x:d>1e-6?nx/d:sz,z:d>1e-6?nz/d:-sx};
  }

  function closesOnPlayer(a,player,x,z,yaw){
    if(player.piloting || player.diving)return false;
    const next=playerContact(a,player.x,player.z,x,z,yaw);
    if(!next)return false;
    const current=playerContact(a,player.x,player.z);
    return !current || next.depth>current.depth;
  }

  function locomote(a,dt,player) {
    let speed=0;
    let desired=a.facing;
    if(a.goal){
      const dx=a.goal.x-a.position.x,dz=a.goal.z-a.position.z,d=Math.hypot(dx,dz);
      if(d<.65){
        a.goal=null;
        if(a.state==="wander"){
          a.state=a.spec.predator?"idle":"graze";
          if(a.shore?.depth)a.nextThink=0;
        }
      }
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
        const walk=a.shore?a.spec.walkSpeed+(wildlife.I.spinoWater.cruise-a.spec.walkSpeed)*a.shore.swim:a.spec.walkSpeed;
        speed=(fast?a.spec.runSpeed:walk)*a.temper*Math.max(0,Math.cos(wildlife.turnDelta(desired-a.yaw)));
      }
    }
    if(desired!==null){
      const error=wildlife.turnDelta(desired-a.yaw),rate=a.spec.turnRate;
      a.turnSpeed+=wildlife.clamp(wildlife.clamp(error*3,-rate,rate)-a.turnSpeed,-rate*4*dt,rate*4*dt);
      const change=a.turnSpeed*dt;
      const overshoot=change*error>0 && Math.abs(change)>Math.abs(error);
      const yaw=a.yaw+(overshoot?error:change);
      if(closesOnPlayer(a,player,a.position.x,a.position.z,yaw))a.turnSpeed=0;
      else a.yaw=yaw;
    } else a.turnSpeed=0;
    a.speed+=(speed-a.speed)*Math.min(1,dt*5);
    if(a.shore)a.shore.speed=a.speed>0?a.speed*a.shore.pace(a.yaw):0;
    const advance=(a.shore?.speed??a.speed)*dt;
    if(advance>.0005){
      const x=a.position.x+Math.sin(a.yaw)*advance,z=a.position.z+Math.cos(a.yaw)*advance;
      if(!closesOnPlayer(a,player,x,z,a.yaw) && hasBodyRoom(a,x,z) && canStep(a,a.yaw,advance)){
        a.position.set(x,wildlife.park.ground(x,z),z);
      } else {a.speed=0;if(a.shore)a.shore.speed=0;a.nextThink=0;}
    }
    a.group.rotation.y=a.yaw;
    if(a.shore&&(advance>.0005||a.turnSpeed))a.shore.place();
  }
  return {locomote,playerContact};
};
