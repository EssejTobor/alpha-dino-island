(() => {
  "use strict";
  const I=window.DinoIsland;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
  const approach=(v,target,step)=>v+clamp(target-v,-step,step);
  const FORWARD=18, CLIMB=5, CEILING=35;

  I.makePilot=(park,equipment)=>{
    // Aircraft altitude is the bottom of its skids in world metres.
    const aircraft={x:6,y:0,z:50,yaw:0,pitch:0,siteId:"home"};
    let mode="foot",site=null,exitRequested=false,speed=0;
    function paint(dt){
      equipment.flightPose(aircraft,mode,dt,speed);
    }
    function reset(){
      Object.assign(aircraft,{x:6,y:park.ground(6,50),z:50,yaw:0,pitch:0,siteId:"home"});
      mode="foot";site=null;exitRequested=false;speed=0;
      park.setParkedAircraft(aircraft);paint(0);
    }
    function restore(record,savedMode){
      Object.assign(aircraft,record);
      mode=savedMode==="landing"?"airborne":savedMode;
      exitRequested=false;site=null;speed=0;
      if(mode==="foot" || mode==="boarded"){
        let parked=park.landingSite(aircraft.x,aircraft.z);
        if(!parked || parked.id!==aircraft.siteId || Math.hypot(parked.x-aircraft.x,parked.z-aircraft.z)>.35 ||
            Math.abs(parked.y-aircraft.y)>.45) parked=park.landingSite(6,50);
        Object.assign(aircraft,{x:parked.x,y:parked.y,z:parked.z,yaw:0,siteId:parked.id});
        if(mode==="boarded"){
          park.flightStream(parked.x,parked.z,0,0);
          site=parked;
        }
      }else{
        park.flightStream(aircraft.x,aircraft.z,0,0);
        const floor=park.flightFloor(aircraft.x,aircraft.z)+1.15;
        aircraft.y=clamp(aircraft.y,floor,Math.max(floor,park.ground(aircraft.x,aircraft.z)+CEILING));
        aircraft.siteId=null;
      }
      park.setParkedAircraft(mode==="foot"?aircraft:null);paint(0);
    }
    function canBoard(p){return mode==="foot" && Math.hypot(p.x-aircraft.x,p.z-aircraft.z)<=7;}
    function board(p){
      if(!canBoard(p)) return false;
      park.setParkedAircraft(null);
      site=park.landingSite(aircraft.x,aircraft.z);
      mode="boarded";speed=0;aircraft.pitch=-.06;paint(0);return true;
    }
    function land(){
      if(mode==="landing") return true;
      if(mode==="foot") return false;
      if(mode==="boarded"){exitRequested=true;return true;}
      site=park.landingSite(aircraft.x,aircraft.z);
      if(!site) return false;
      mode="landing";return true;
    }
    function exitPose(pad){
      return {...pad.exit,yaw:Math.atan2(pad.exit.x-pad.x,pad.exit.z-pad.z),pitch:-.065};
    }
    function parkedExit(){
      if(mode!=="foot")return null;
      const pad=park.landingSite(aircraft.x,aircraft.z);
      return pad?.id===aircraft.siteId ? exitPose(pad) : null;
    }
    function dismount(){
      if(!site || !park.validLanding(site)) return null;
      Object.assign(aircraft,{x:site.x,y:site.y,z:site.z,yaw:0,pitch:0,siteId:site.id});
      const exit=exitPose(site);
      mode="foot";speed=0;site=null;exitRequested=false;
      park.setParkedAircraft(aircraft);paint(0);
      return exit;
    }
    // Every step sweeps at most 0.45 metres. On an uphill approach we climb
    // in place until the full rotor footprint clears the next obstacle.
    function travel(dt,dx,dz,vertical,automatic){
      const x=aircraft.x+dx,z=aircraft.z+dz;
      const ready=park.flightStream(aircraft.x,aircraft.z,dx/Math.max(dt,.001),dz/Math.max(dt,.001));
      const floor=park.flightFloor(x,z)+1.15;
      const here=park.flightFloor(aircraft.x,aircraft.z)+1.15;
      const ceiling=Math.max(here,park.ground(aircraft.x,aircraft.z)+CEILING);
      const y=aircraft.y+vertical*CLIMB*dt;
      if(aircraft.y<here-.001){
        // Move smoothly through the first metre of liftoff before translating.
        aircraft.y=approach(aircraft.y,here,(automatic || vertical>0?CLIMB:0)*dt);
        speed=0;return;
      }
      let nextY=clamp(y,here,ceiling);
      if(automatic || y<floor){
        nextY=Math.min(ceiling,Math.max(nextY,Math.min(aircraft.y+CLIMB*dt,floor+.02)));
      }
      aircraft.y=nextY;
      if(ready!==false && nextY+.001>=floor){
        aircraft.x=x;aircraft.z=z;
        aircraft.y=Math.min(nextY,Math.max(floor,park.ground(x,z)+CEILING));
        speed=Math.hypot(dx,dz)/Math.max(dt,.001);
      }else speed=0;
    }
    function step(dt,controls){
      if(mode==="foot") return null;
      if(mode==="boarded" && exitRequested)return dismount();
      const tune=I.settings;
      const steer=v=>Math.sign(v)*Math.pow(clamp((Math.abs(v)-tune.deadZone)/(1-tune.deadZone),0,1),1.25);
      const parts=Math.max(1,Math.ceil(Math.min(.25,dt)/.025));
      const t=Math.min(.25,dt)/parts;
      for(let i=0;i<parts;i++){
        if(mode==="landing"){
          const dx=site.x-aircraft.x,dz=site.z-aircraft.z,d=Math.hypot(dx,dz);
          const desiredYaw=d>2?Math.atan2(-dx,-dz):0;
          aircraft.yaw=angle(aircraft.yaw+clamp(angle(desiredYaw-aircraft.yaw),-1.6*t,1.6*t));
          aircraft.pitch=approach(aircraft.pitch,d>5?-.28:-.13,.55*t);
          if(d>.05){
            const advance=Math.min(d,FORWARD*t,(2.4+d*1.3)*t);
            travel(t,dx/d*advance,dz/d*advance,aircraft.y<site.y+5?1:0,true);
          }else if(!park.validLanding(site)){
            const old=site;site=park.landingSite(aircraft.x,aircraft.z,old.id);
            if(!site){mode="airborne";break;}
          }else{
            speed=0;aircraft.y=approach(aircraft.y,site.y,t*3.5);
            if(Math.abs(aircraft.y-site.y)<.005 && Math.abs(aircraft.yaw)<.015)return dismount();
          }
          continue;
        }
        aircraft.pitch=clamp(aircraft.pitch-steer(controls.y||0)*tune.pitchSpeed*(controls.sensitivity||1)*t,-1.33,.66);
        if(mode==="boarded"){
          if(controls.vertical<=0 || !controls.vertical)continue;
          mode="airborne";aircraft.siteId=null;site=null;
        }
        aircraft.yaw=angle(aircraft.yaw-steer(controls.x||0)*tune.yawSpeed*(controls.sensitivity||1)*t);
        const advance=controls.forward?FORWARD*t:0;
        travel(t,-Math.sin(aircraft.yaw)*advance,-Math.cos(aircraft.yaw)*advance,controls.vertical||0,false);
      }
      paint(Math.min(dt,.25));return null;
    }
    reset();
    return {aircraft,reset,restore,parkedExit,canBoard,board,land,step,get mode(){return mode;},get site(){return site;}};
  };
})();