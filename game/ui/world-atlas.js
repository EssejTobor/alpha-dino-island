// North is negative Z. The raster is scenery only. Every pin comes from a resident record.
window.DinoIsland.createWorldAtlas=function(canvas,inspect,select){
  "use strict";
  const ctx=canvas.getContext("2d"),style=getComputedStyle(canvas);
  let w,h,scale,cx,cz,state,layer,focus,zoom=1,dx=0,dz=0;
  let terrainCache=null,markers=[],drag=null;
  const px=x=>(x-cx)*scale+w/2,py=z=>(z-cz)*scale+h/2;
  const world=(x,y)=>({x:(x-w/2)/scale+cx,z:(y-h/2)/scale+cz});
  const palette={ocean:[89,163,175],river:[182,201,144],meadow:[194,210,144],
    ridge:[191,176,131],forest:[99,151,105],beach:[236,217,163]};
  const cap=(t,lo,hi)=>Math.min(hi,Math.max(lo,t));

  function relief(){
    const t=state.terrain;
    const key=[state.seed,w,h,scale,cx,cz].join("/");
    if(terrainCache?.key===key)return terrainCache.image;
    const image=document.createElement("canvas");
    const width=image.width=Math.ceil(w/1.65),height=image.height=Math.ceil(h/1.65);
    const c=image.getContext("2d"),pixels=c.createImageData(width,height);
    const prior=new Float32Array(width);
    const rand=window.DinoIsland.random(state.seed);
    let left=0;
    for(let j=0;j<height;j++){
      for(let i=0;i<width;i++){
        const {x,z}=world((i+.5)*w/width,(j+.5)*h/height);
        const elevation=t.height(x,z),depth=t.surface(x,z)-elevation;
        const biome=t.biome(x,z);
        const color=palette[biome];
        const k=(j*width+i)*4;
        const slope=i&&j?cap((elevation*2-left-prior[i])*35,-23,19):0;
        const band=Math.floor(elevation/.78);
        const contour=(Math.floor(prior[i]/.78)!==band||Math.floor(left/.78)!==band);
        prior[i]=left=elevation;
        const wave=rand()*7-3.5;
        let shade=wave+slope-(contour?19:0);
        if(depth>0){
          const d=cap(depth/14,0,1);
          const light=depth<.22?42:depth<1?17:0;
          shade=wave+(contour?6:0)+light;
          pixels.data[k]=103-66*d+shade;
          pixels.data[k+1]=183-67*d+shade;
          pixels.data[k+2]=184-38*d+shade;
        }else{
          if(t.trail(x,z)<1.8)shade+=13;
          for(let n=0;n<3;n++)pixels.data[k+n]=color[n]+shade;
        }
        pixels.data[k+3]=255;
      }
    }
    c.putImageData(pixels,0,0);
    // Small tree symbols convey forest cover, not individual collision objects.
    const m=width/w;
    c.scale(m,height/h);
    for(let i=0;i<Math.min(25000,90000/(scale*scale));i++){
      const u=rand()*w,v=rand()*h,{x,z}=world(u,v);
      if(t.biome(x,z)!=="forest"||t.trail(x,z)<4||t.height(x,z)<0||window.DinoIsland.isSafe(x,z))continue;
      const r=(.45+rand()*.9)*scale;
      for(const [a,b,col] of [[.35,.45,"#1b523e45"],[0,0,"#3d77537d"],[-.16,-.22,"#b3d58280"]]){
        c.fillStyle=col;c.beginPath();c.arc(u+a*r,v+b*r,r*.85,0,2*Math.PI);c.fill();
      }
    }
    terrainCache={key,image};return image;
  }
  function line(points,color,width,dash=[]){
    ctx.beginPath();
    for(const p of points)ctx.lineTo(px(p.x),py(p.z));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function circle(x,y,r,fill,stroke,width=1,dash=[]){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
  }
  function label(x,y,name,fill="#24463b"){
    ctx.textAlign="center";ctx.font="700 12px "+style.fontFamily;
    ctx.lineWidth=3;ctx.strokeStyle="#fffbddcb";ctx.strokeText(name,x,y);
    ctx.fillStyle=fill;ctx.fillText(name,x,y);
  }
  function paths(){
    const t=state.terrain,route=[],fork=[];
    for(let z=Math.floor(cz-h/scale/2)-3;z<=Math.min(48,cz+h/scale/2+3);z++){
      route.push({x:t.routeAt(z),z});
      fork.push({x:t.routeAt(z)+t.forkWidth(z),z});
    }
    for(const path of [route,fork,t.watershed.footRoute,[{x:0,z:42},{x:-29,z:42}],[{x:0,z:48},{x:19,z:64},{x:19,z:73}]]){
      line(path,"#87674285",Math.max(3,scale*1.45));
      line(path,"#f9e4b5",Math.max(1.8,scale*1.05));
    }
    for(const [x,a,b] of [[0,-26,-6],[19,59,73]]){
      const p=[{x,z:a},{x,z:b}];
      line(p,"#795e47",3.1*scale);line(p,"#c49e70",2.4*scale,[scale*.8,scale*.25]);
    }
    if(layer.safe){
      ctx.fillStyle="#fff9d886";ctx.strokeStyle="#175e51";ctx.lineWidth=1.6;
      const camp=window.DinoIsland.campBoundary;
      ctx.beginPath();ctx.ellipse(px(camp.x),py(camp.z),camp.rx*scale,camp.rz*scale,0,0,Math.PI*2);
      ctx.fill();ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);
    }
    const {lake,bridge}=t.watershed;
    label(px(-17),py(-16),"FERN RIVER");
    label(px(-29),py(44),"Visitor Center");
    label(px(0),py(48)+26,"Beach Base");
    label(px(19),py(71)+18,"Ocean Berth");
    label(px(lake.x),py(lake.z),"HERON LAKE");
    label(px(bridge.x),py(bridge.z)-8,"Tidegate Bridge");
  }
  function pin(a){
    const u=px(a.x),v=py(a.z),selected=focus===a.id;
    const type=a.spec.aquatic?"sea":a.status==="down"?"rescue":a.spec.predator?"predator":"grazer";
    const color={sea:"#25789b",grazer:"#17694d",predator:"#c74728",rescue:"#994388"}[type];
    markers.push({u,v,id:a.id});
    ctx.save();ctx.translate(u,v);
    if(selected)circle(0,0,16,"#fff4c988","#163e31",2);
    if(a.sight && layer.ranges)circle(0,0,12,null,"#17392f94",1.4);
    ctx.shadowColor="#0e241f75";ctx.shadowBlur=4;ctx.shadowOffsetY=1.5;
    circle(0,0,9,a.active?color:"#fcfbf1",a.active?"#fff":color,2);
    ctx.shadowColor="transparent";
    ctx.strokeStyle=ctx.fillStyle=a.active?"#fff":color;ctx.lineWidth=2;
    ctx.beginPath();
    if(type==="predator"){ctx.moveTo(0,-5);ctx.lineTo(-4.6,3);ctx.lineTo(4.6,3);ctx.fill();}
    if(type==="rescue"){ctx.moveTo(-4.5,0);ctx.lineTo(4.5,0);ctx.moveTo(0,-4.5);ctx.lineTo(0,4.5);ctx.stroke();}
    if(type==="grazer"){ctx.arc(0,0,3.2,0,2*Math.PI);ctx.fill();}
    if(type==="sea"){ctx.moveTo(-5,0);ctx.bezierCurveTo(-1,-6,1,6,5,0);ctx.stroke();}
    ctx.restore();
  }
  function paint(){
    if(!state)return;
    const b=state.bounds,{x,z}=state.point;
    const ratio=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    scale=Math.min(w/185,h/195)*zoom;
    cx=(b.minX+b.maxX)*.32+.36*x+dx;
    cz=(b.minZ+b.maxZ)*.32+.36*z+dz;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.lineCap="round";ctx.lineJoin="round";
    ctx.drawImage(relief(),0,0,w,h);paths();
    const span=state.terrain.size;
    ctx.beginPath();ctx.rect(0,0,w,h);
    ctx.rect(px(b.minX),py(b.minZ),3*span*scale,3*span*scale);
    ctx.fillStyle="rgba(21,52,50,.22)";ctx.fill("evenodd");
    ctx.lineWidth=1.5;ctx.strokeStyle="#ffffe4e8";ctx.strokeRect(px(b.minX),py(b.minZ),3*span*scale,3*span*scale);
    if(layer.grid){
      for(let i=1;i<=2;i++){
        const gx=b.minX+i*span,gz=b.minZ+i*span;
        line([{x:gx,z:b.minZ},{x:gx,z:b.maxZ}],"#16352f88",1,[5,4]);
        line([{x:b.minX,z:gz},{x:b.maxX,z:gz}],"#16352f88",1,[5,4]);
      }
    }
    const animals=state.results[state.side].animals;
    if(layer.ranges){
      circle(px(x),py(z),state.haze*scale,null,"#fffdefdd",1.6,[7,5]);
      circle(px(x),py(z),state.reach*scale,"#ffeb9636","#ffe395",2);
      for(const a of animals.filter(a=>a.sight))line([state.point,a],"#214d45a1",1,[3,4]);
    }
    markers=[];
    if(layer.animals){
      for(const a of animals){
        if(a.groupId && a.groupId!==a.id)line([a,animals.find(other=>other.id===a.groupId)],"#fff9d7",3);
      }
      for(const a of [...animals].reverse())if(a.id!==focus)pin(a);
      const chosen=animals.find(a=>a.id===focus);
      if(chosen)pin(chosen);
    }
    circle(px(x),py(z),10,"#162f2c","#fff6cd",2.5);
    ctx.fillStyle="#ffcc5a";ctx.beginPath();
    ctx.moveTo(px(x),py(z)-6);ctx.lineTo(px(x)+5,py(z)+5);ctx.lineTo(px(x),py(z)+2);ctx.lineTo(px(x)-5,py(z)+5);ctx.fill();
    const metres=scale<2?50:scale<5?25:10,bar=metres*scale;
    ctx.fillStyle="#132e2ce6";ctx.beginPath();ctx.roundRect(14,h-45,bar+26,33,6);ctx.fill();
    ctx.fillStyle="#fffde5";ctx.font="bold 11px "+style.fontFamily;ctx.textAlign="center";
    ctx.fillText(metres+" m",27+bar/2,h-29);ctx.fillRect(27,h-24,bar,2);
  }

  function nearest(u,v){
    let best=13,found;
    for(const m of markers){
      const d=Math.hypot(m.u-u,m.v-v);
      if(d<best){best=d;found=m.id;}
    }
    return found;
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.offsetX,y:e.offsetY,dx,dz};
  };
  canvas.onpointermove=e=>{
    if(drag){
      if(Math.hypot(e.offsetX-drag.x,e.offsetY-drag.y)<4&&!drag.moved)return;
      drag.moved=true;
      const rect=canvas.parentElement.getBoundingClientRect();
      canvas.style.transform="translate("+(e.clientX-rect.left-drag.x)+"px,"+(e.clientY-rect.top-drag.y)+"px)";
      return;
    }
    const id=nearest(e.offsetX,e.offsetY);
    canvas.style.cursor=id?"pointer":"crosshair";
    const {x,z}=world(e.offsetX,e.offsetY);
    const name=state.results[state.side].animals.find(a=>a.id===id)?.spec.name;
    canvas.title=(name||state.terrain.biome(x,z))+" · X "+Math.round(x)+"  Z "+Math.round(z)+" m";
  };
  canvas.onpointerup=e=>{
    if(!drag)return;
    const d=drag;drag=null;canvas.style.transform="";
    if(d.moved){
      const rect=canvas.getBoundingClientRect();
      dx=d.dx-(e.clientX-rect.left-d.x)/scale;dz=d.dz-(e.clientY-rect.top-d.y)/scale;paint();return;
    }
    const id=nearest(d.x,d.y);
    if(id)select(id);else inspect(world(d.x,d.y));
  };
  canvas.onpointercancel=()=>{drag=null;canvas.style.transform="";};
  function magnify(factor){
    zoom=cap(zoom*factor,.65,3.2);paint();
  }
  canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.2:1/1.2);};
  new ResizeObserver(paint).observe(canvas);
  return {
    render(data,layers,id){state=data;layer=layers;focus=id;paint();},
    magnify,center(){dx=dz=0;zoom=1;paint();}
  };
};
