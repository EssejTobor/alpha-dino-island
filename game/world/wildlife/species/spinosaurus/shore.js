// Spinosaurus keeps its land encounter, home, and save slot on both banks.
// Depth, rather than a second resident or a timer, chooses its posture.
(() => {
  "use strict";
  const I=window.DinoIsland;
  I.spinoWater={draft:2.62,cruise:1.65,
    blend(depth){
      const u=Math.min(1,Math.max(0,(depth/this.draft-.51)/.49));
      return u*u*(3-2*u);
    }
  };
  I.createSpinoShore=function(w,a){
    const park=w.park,t=park.terrain;
    const draft=I.spinoWater.draft*a.scale,r=w.radius(a);
    let nextOuting=0;
    const shore={step,place,roam,pace,speed:0,depth:0,swim:0};
    function step(x,z){
      // Use the bank and obstacle tests for a crossing, never the player's
      // wading height. Keep open sea and protected visitor areas off limits.
      return z<=t.coastAt(x)&&!park.isSafe(x,z)&&park.walkingSurface(x,z,r,-Infinity)!==null;
    }
    function height(x,z){
      return Math.max(park.ground(x,z),t.surface(x,z)-draft);
    }
    // Support the full footprint at a bank. The hips leave the ledge
    // after the front claws, while the tail can still trail in water.
    function support(x,z,yaw){
      const dx=Math.sin(yaw)*a.scale,dz=Math.cos(yaw)*a.scale;
      let floor=height(x,z);
      for(const side of [-1,1]){
        for(let i=-4;i<=4;i++){
          const px=x+i*dx+side*.79*dz,pz=z+i*dz-side*.79*dx;
          const room=Math.max(.17,Math.abs(i)*.79-.75);
          floor=Math.max(floor,park.ground(px,pz)-a.scale*room);
        }
      }
      return floor;
    }
    // Keep travel speed along the slope so a steep channel wall does
    // not throw the animal several metres vertically in one stride.
    function pace(yaw){
      const {x,y,z}=a.position;
      const ahead=support(x+.45*Math.sin(yaw),z+.45*Math.cos(yaw),yaw);
      return .45/Math.hypot(.45,ahead-y);
    }
    function place(){
      const {x,z}=a.position,depth=Math.max(0,t.surface(x,z)-park.ground(x,z));
      a.position.y=support(x,z,a.yaw);
      const local=Math.max(0,(t.surface(x,z)-a.position.y)/a.scale);
      shore.depth=depth;
      shore.swim=I.spinoWater.blend(local);
      a.model.setWater(local,shore.swim);
    }
    function roam(time){
      if(!shore.depth&&time<nextOuting)return false;
      const {x,z}=a.position;
      const home=Math.hypot(x-a.home.x,z-a.home.z);
      const leaving=shore.depth>.05||home>17;
      const direction=leaving?Math.atan2(a.home.x-x,a.home.z-z):a.yaw;
      let best=null,score=-Infinity;
      // Survey in order of least steering. Prefer a complete channel
      // crossing. A wide lake gets an out-and-back swim instead.
      for(let i=0;i<20;i++){
        const yaw=direction+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/10;
        const dx=Math.sin(yaw),dz=Math.cos(yaw);
        let deep=0,grade=0,last=height(x,z);
        for(let n=1;n<=36;n++){
          const px=x+n*dx,pz=z+n*dz,dry=park.ground(px,pz)-t.surface(px,pz);
          if(!step(px,pz))break;
          const level=height(px,pz);
          grade=Math.max(grade,Math.abs(level-last));last=level;
          if(dry< -draft)deep++;
          if(!leaving&&deep<3)continue;
          const bank=dry>.42&&park.walkable(px,pz,r);
          if(!bank&&(leaving||deep<7||dry>=-draft))continue;
          const back=Math.hypot(px-a.home.x,pz-a.home.z);
          if(!leaving&&back>36)break;
          if(bank)grade=Math.max(grade,(height(px+dx*2,pz+dz*2)-level)/2);
          // A longer diagonal approach can avoid a near-vertical bank.
          const rank=(bank?90:0)-n*.35-i*.37-(leaving?back:0)-grade*24;
          if(rank>score){score=rank;best={x:px,z:pz};}
          if(bank)break;
        }
      }
      nextOuting=time+(best?22:12);
      if(!best)return false;
      a.goal=best;a.state="wander";
      a.nextThink=time+9+Math.hypot(best.x-x,best.z-z)/a.spec.walkSpeed;
      return true;
    }
    a.model.setGroundSampler(height);
    place();
    return shore;
  };
})();
