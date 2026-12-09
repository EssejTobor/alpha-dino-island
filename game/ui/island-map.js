window.DinoIsland.createIslandMap = function (screen) {
  "use strict";
  function map(player,actor,aircraft) {
    const map=screen.I.parkMap;
    if(!map) return;
    const c=screen.el("park-map"),g=c.getContext("2d"),w=c.width,h=c.height,b=map.bounds;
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
  return {map};
};
