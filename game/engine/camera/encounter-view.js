window.DinoIsland.createEncounterView = function (game) {
  "use strict";
  function placeCamera(){
    game.camera.rotation.order="YXZ";game.camera.rotation.set(game.player.pitch,game.player.yaw,0,"YXZ");
    game.camera.position.set(game.player.x,game.park.ground(game.player.x,game.player.z)+game.S.eye,game.player.z);
    game.camera.updateMatrixWorld();
  }

  function portraitVisibility(actor, head, torso, cameraRadius){
    // Check the identifying parts of the animal, including the low forelimbs of Distortus.
    const knee=torso.clone().lerp(actor.position,.67);
    const foreleg=knee.clone().lerp(head,.37);
    foreleg.y=knee.y+(torso.y-knee.y)*.15;
    const nose=head.clone();
    const faceLength=actor.spec.length*actor.scale*.075;
    nose.x+=Math.sin(actor.yaw)*faceLength;
    nose.z+=Math.cos(actor.yaw)*faceLength;
    const cheek=head.clone().lerp(nose,.4);
    const cheekWidth=actor.spec.radius*actor.scale*.32;
    const faceLeft=cheek.clone(),faceRight=cheek.clone();
    faceLeft.x+=Math.cos(actor.yaw)*cheekWidth;faceLeft.z-=Math.sin(actor.yaw)*cheekWidth;
    faceRight.x-=Math.cos(actor.yaw)*cheekWidth;faceRight.z+=Math.sin(actor.yaw)*cheekWidth;
    const face=[head,nose,faceLeft,faceRight];
    const landmarks=[[torso,4],[knee,1],[foreleg,1]];
    const covers=[];
    for(const other of game.wildlife.actors){
      if(other===actor || !other.active || !other.group.visible) continue;
      const height=other.spec.reachHeight*other.scale;
      const length=other.spec.length*other.scale;
      if(other.position.distanceToSquared(actor.position)>(cameraRadius+length)**2) continue;
      // Two oriented volumes cover the other animal's trunk and head in the frozen pose.
      const width=Math.max(.15,other.spec.radius*other.scale);
      const mid=other.position.clone();
      mid.y+=height*.81;
      covers.push(new game.T.Matrix4().compose(mid,other.group.quaternion,new game.T.Vector3(width*1.16,height*.54,length*.24)).invert());
      const skull=other.model.mesh.skeleton.getBoneByName("skull");
      if(skull) covers.push(new game.T.Matrix4().compose(skull.getWorldPosition(new game.T.Vector3()),other.group.quaternion,
        new game.T.Vector3(width*.79,Math.max(.16,height*.24),length*.13)).invert());
    }
    const line=new game.T.Line3(),origin=new game.T.Vector3(),nearest=new game.T.Vector3();
    function blockedByAnimal(eye,point){
      for(const inverse of covers){
        line.start.copy(eye).applyMatrix4(inverse);
        line.end.copy(point).applyMatrix4(inverse);
        if(line.closestPointToPoint(origin,true,nearest).lengthSq()<1) return true;
      }
      return false;
    }
    const clear=game.park.portraitClear||game.park.clearSight;
    return eye=>{
      // A single clear ray to the neck joint can still leave a tree across the face.
      if(face.some(point=>!clear(eye,point) || blockedByAnimal(eye,point))) return 0;
      let score=6;
      for(const [point,weight] of landmarks){
        if(clear(eye,point) && !blockedByAnimal(eye,point)) score+=weight;
      }
      return score;
    };
  }

  function beginAnimal(actor){
    if(game.r.phase!=="explore" || !actor.active || game.r.encounter) return;
    game.wildlife.point(actor,game.aPoint);
    if(!actor.spec.predator && actor.state!=="down") return;
    if(actor.resolved) return;
    game.wildlife.engage(actor);
    const dx=game.aPoint.x-game.player.x,dz=game.aPoint.z-game.player.z,distance=Math.hypot(dx,dz);
    // Frame the subject at its own scale while the player's place on the trail stays fixed.
    const ideal=Math.max(3.1,actor.spec.length*.93);
    const desired=game.clamp(distance,ideal*.83,ideal*1.48);
    let frameX=game.player.x,frameZ=game.player.z;
    for(let step=1;step<=14;step++){
      const travel=(distance-desired)*step/14/Math.max(.01,distance);
      const x=game.player.x+dx*travel,z=game.player.z+dz*travel;
      game.testPoint.set(x,game.park.ground(x,z)+game.S.eye,z);
      if(!game.park.walkable(x,z,game.S.playerRadius)||!game.park.clearSight(game.testPoint,game.aPoint)) break;
      frameX=x;frameZ=z;
    }
    // A view directly along the spine hides a crest, a frill or the length of a tail.
    // After a hit, find a three-quarter portrait that the camera can reach on clear ground.
    const radial=Math.atan2(frameX-game.aPoint.x,frameZ-game.aPoint.z);
    const radius=Math.hypot(frameX-game.aPoint.x,frameZ-game.aPoint.z);
    const skull=actor.model.mesh.skeleton.getBoneByName("skull");
    const head=skull?skull.getWorldPosition(new game.T.Vector3()):game.aPoint;
    const scoreView=portraitVisibility(actor,head,game.aPoint,radius);
    game.testPoint.set(frameX,game.park.ground(frameX,frameZ)+game.S.eye,frameZ);
    let cutToView=false;
    const profile=v=>Math.abs(Math.sin(v-actor.yaw))>=.65 && Math.cos(v-actor.yaw)>-.48;
    let bestScore=profile(radial)?scoreView(game.testPoint):-1;
    if(bestScore<12){
      const preferred=Math.sin(2*(radial-actor.yaw))<0?-1:1;
      const bodyClearance=Math.min(distance,actor.spec.radius*1.4);
      function reachableView(x,z){
        for(let i=1;i<=16;i++){
          const t=i/16,px=game.player.x+(x-game.player.x)*t,pz=game.player.z+(z-game.player.z)*t;
          if(!game.park.walkable(px,pz,game.S.playerRadius) || Math.hypot(px-game.aPoint.x,pz-game.aPoint.z)<bodyClearance) return false;
          game.testPoint.set(px,game.park.ground(px,pz)+game.S.eye,pz);
          if(!game.park.clearSight(game.testPoint,game.aPoint)) return false;
        }
        return true;
      }
      for(const size of [.38,.68,.94,1.24,1.53]){
        for(const offset of [size*preferred,-size*preferred]){
          const v=radial+offset;
          if(!profile(v)) continue;
          const x=game.aPoint.x+Math.sin(v)*radius,z=game.aPoint.z+Math.cos(v)*radius;
          if(!reachableView(x,z)) continue;
          const score=scoreView(game.testPoint);
          // Require both the skull and torso before replacing the player's view.
          if(score>=10 && score>bestScore){frameX=x;frameZ=z;bestScore=score;}
          if(bestScore===12) break;
        }
        if(bestScore===12) break;
      }
    }
    // If a bend or a tree stops the camera slide, cut to a clear eye-level view.
    // The shot has already landed. The player stays at the firing position throughout.
    if(bestScore<12){
      for(const scale of [1,.80,1.14]){
        for(const offset of [1.16,-1.16,1.50,-1.50,.86,-.86,1.80,-1.80]){
          const v=actor.yaw+offset;
          const x=game.aPoint.x+Math.sin(v)*ideal*scale,z=game.aPoint.z+Math.cos(v)*ideal*scale;
          if(!game.park.walkable(x,z,game.S.playerRadius)) continue;
          game.testPoint.set(x,game.park.ground(x,z)+game.S.eye,z);
          const score=scoreView(game.testPoint);
          if(score>=10 && score>bestScore){frameX=x;frameZ=z;bestScore=score;cutToView=true;}
          if(bestScore===12) break;
        }
        if(bestScore===12) break;
      }
    }
    const foregroundPortrait=bestScore<10;
    const focus=game.lookPoint.copy(game.aPoint).lerp(head,.20);
    const dy=focus.y-game.park.ground(frameX,frameZ)-game.S.eye;
    const targetYaw=Math.atan2(frameX-focus.x,frameZ-focus.z)+.085;
    const pitch=game.clamp(Math.atan2(dy,Math.hypot(focus.x-frameX,focus.z-frameZ)),-game.S.maxPitch,game.S.maxPitch);
    const turn=game.angle(targetYaw-game.player.yaw);
    const frameTime=cutToView ? .34 : Math.max(.34,Math.abs(turn)*.28,Math.min(.75,Math.abs(distance-desired)*.10));
    game.r.encounter={id:++game.encounterSerial,actor,automatic:false,answer:"",hinted:false,locked:false,fromYaw:game.player.yaw,fromPitch:game.player.pitch,turn,pitch,frameX,frameZ,cutToView,foregroundPortrait,frameTime};
    game.setPhase("frame");
    game.rayPulse(game.aPoint,"shot");game.equipment.sound("shot");
  }

  function showMarinePortrait(actor,torso){
    const head=actor.model.mesh.skeleton.getBoneByName("skull")?.getWorldPosition(new game.T.Vector3()) || torso;
    const focus=torso.clone().lerp(head,.12);
    const radius=Math.max(5,actor.spec.length*.92);
    const eye=new game.T.Vector3();
    // A broadside reveals the jaws and the entire swimming silhouette, even after a tail hit.
    for(const offset of [-1.22,1.22,-1.55,1.55]){
      const theta=actor.yaw+offset;
      eye.set(focus.x+Math.sin(theta)*radius,focus.y+.85,focus.z+Math.cos(theta)*radius);
      const water=game.park.waterAt(eye.x,eye.z);
      if(eye.y<water.bed+.55 || eye.y>water.surface-.25) continue;
      if(!game.park.waterClear(eye,torso) || !game.park.waterClear(eye,head)) continue;
      game.camera.position.copy(eye);game.park.underwater(true);game.dive.setCabinVisible(false);break;
    }
    game.camera.lookAt(focus);game.camera.rotateY(.09);game.camera.updateMatrixWorld();
  }

  function positionForActor(a,distance,offset=0){
    const target=game.wildlife.point(a,game.lookPoint);
    const original=a.yaw+Math.PI*.43+offset;
    for(const d of [distance,distance*.78,distance*.61]){
      for(const bias of [0,.45,-.45,.92,-.92,1.54,-1.54,2.2,-2.2,Math.PI]){
        const theta=original+bias,x=a.position.x+Math.sin(theta)*d,z=a.position.z+Math.cos(theta)*d;
        if(!game.park.walkable(x,z,game.S.playerRadius) || game.supplies.some(p=>!p.used && Math.hypot(x-p.x,z-p.z)<2.2)) continue;
        game.testPoint.set(x,game.park.ground(x,z)+game.S.eye,z);
        if(game.park.clearSight(game.testPoint,target)) return {x,z};
      }
    }
    return {x:a.position.x,z:a.position.z+distance};
  }

  function facePoint(target){
    const dx=target.x-game.player.x,dz=target.z-game.player.z,dy=target.y-game.park.ground(game.player.x,game.player.z)-game.S.eye;
    game.player.yaw=Math.atan2(-dx,-dz);game.player.pitch=game.clamp(Math.atan2(dy,Math.hypot(dx,dz)),-game.S.maxPitch,game.S.maxPitch);placeCamera();
  }
  return {placeCamera, beginAnimal, showMarinePortrait, positionForActor, facePoint};
};
