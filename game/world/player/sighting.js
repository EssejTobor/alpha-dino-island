// Look at the rendered animal without changing what a right-click can do.
window.DinoIsland.createSighting = function (wildlife,sky) {
  "use strict";
  const ray=new wildlife.T.Raycaster(),hits=[];
  const centre=new wildlife.T.Vector2(0,0);
  return function sighting(camera,range){
    ray.setFromCamera(centre,camera);
    ray.near=camera.near;
    ray.far=range;
    let nearest=null;
    function consider(group,spec,injured=false){
      if(!group?.visible)return;
      // Only test the animated triangles when the ray passes near the body.
      const radius=Math.max(spec.length,spec.wingspan||0)*1.2;
      if(ray.ray.distanceSqToPoint(group.position)>radius*radius)return;
      hits.length=0;
      group.traverseVisible(part=>{
        if(part.isMesh && part.material.visible!==false)ray.intersectObject(part,false,hits);
      });
      const hit=hits[0];
      if(!hit || !wildlife.park.clearSight(camera.position,hit.point))return;
      ray.far=hit.distance;
      nearest={spec,injured,distance:hit.distance};
    }
    for(const a of wildlife.actors){
      if(a.active && !a.spec.aquatic)consider(a.group,a.spec,!a.spec.predator && a.state==="down" && !a.resolved);
    }
    consider(sky.group,wildlife.I.species.quetzalcoatlus);
    return nearest;
  };
};
