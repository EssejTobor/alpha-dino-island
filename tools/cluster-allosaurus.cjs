"use strict";
// The supplied body has no color map. Use its anatomical features and surface normals
// to paint the brow, belly, eyes and teeth. Positions are in the source rig's bind space.
module.exports=function cluster(T,name,attributes,triangles) {
  const pos=attributes.POSITION,norm=attributes.NORMAL,skin=attributes.JOINTS_0,weights=attributes.WEIGHTS_0;
  const groups=new Map(),remap=[],cells=[];
  const eye=name.includes("Eyeball"),teeth=name.includes("teeth"),spikes=name.includes("SPIKES");
  const spacing=eye?.013:teeth?.019:spikes?.028:.085;
  for(let i=0;i<pos.length/3;i++){
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2];
    const key=[x,y,z].map(v=>Math.round(v/spacing)).join("/");
    let id=groups.get(key);
    if(id===undefined){id=cells.length;groups.set(key,id);cells.push({p:[0,0,0],n:[0,0,0],count:0,influence:new Map()});}
    const c=cells[id];remap[i]=id;c.count++;
    for(let k=0;k<3;k++){c.p[k]+=pos[3*i+k];c.n[k]+=norm[3*i+k];}
    for(let k=0;k<4;k++){const j=skin[4*i+k],w=weights[4*i+k];if(w)c.influence.set(j,(c.influence.get(j)||0)+w);}
  }
  const result={POSITION:[],NORMAL:[],COLOR:[],TEXCOORD_0:[],JOINTS_0:[],WEIGHTS_0:[],indices:[]};
  const tint=new T.Color(),base=new T.Color(0x976744),belly=new T.Color(0xdab68b),stripe=new T.Color(0x493e38);
  for(const c of cells){
    const [x,y,z]=c.p.map(v=>v/c.count),length=Math.hypot(...c.n)||1,ny=c.n[1]/length;
    const marks=Math.sin(z*4.5+y*2.2+.6*Math.sin(z*2))+Math.sin(y*.9+z)*.28;
    tint.copy(base).lerp(stripe,Math.max(0,Math.min(.83,(marks-.03)*1.12))*(.55+.4*ny))
      .lerp(belly,Math.max(0,-ny)*.8);
    if(z>4.5 && y>4.63)tint.lerp(new T.Color(0xae4731),.7);
    if(eye)tint.set(Math.abs(z-4.821)<.029 && Math.abs(x)>.294?0x1c1b17:0xe1a04a);
    if(teeth)tint.set(0xefdaaf);if(spikes)tint.set(0x74492f);
    result.POSITION.push(x,y,z);result.NORMAL.push(...c.n.map(v=>v/length));result.COLOR.push(...tint.toArray());
    const ranked=[...c.influence].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=ranked.reduce((s,p)=>s+p[1],0);
    for(let i=0;i<4;i++){result.JOINTS_0.push(ranked[i]?.[0]||0);result.WEIGHTS_0.push((ranked[i]?.[1]||0)/sum);}
  }
  for(let i=0;i<triangles.length;i+=3){
    const a=remap[triangles[i]],b=remap[triangles[i+1]],c=remap[triangles[i+2]];
    if(a!==b && b!==c && a!==c)result.indices.push(a,b,c);
  }
  return result;
};
