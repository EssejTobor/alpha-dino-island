window.DinoIsland.createDistortusHead = function (skullTools, tint, smooth, filmJaw, eye) {
  "use strict";
  return function distortusHead(s,d,r) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube,crest}=skullTools(s,d,r),p=d.pigments;
    s.hide=.63;
    tube([[0,-.12,-.18,.52,.56],[0,-.025,-.035,.93,.87],[0,.03,.12,1.13,1.00],
      [.025,.06,.27,1.14,.83],[.037,.014,.44,1.005,.72],[.045,-.02,.63,.88,.63],
      [.035,.04,.78,.843,.65],[.01,.06,.90,.84,.655],[0,.005,.975,.707,.56],
      [-.013,-.065,1.01,.39,.31],[0,-.10,1.016,.035,.05]],r.skull,
      (t,cs,v)=>tint(tint(p[0],p[1],smooth(-.73,.075,v)),p[2],smooth(.08,.81,v)*.62),30,4,.68,true);
    s.hide=0;filmJaw(s,d,r,true);
    // The distended, stretched-skinned sac sits on top of the skull. The
    // shallow asymmetry keeps it from looking like a ceratopsian horn.
    tube([[.03,.43,-.31,.12,.16],[.045,.63,-.21,.70,.72],[.072,.92,-.04,1.015,1.02],
      [.065,1.045,.12,1.13,1.12],[.036,1.10,.31,1.21,1.20],[-.027,1.16,.48,1.26,1.245],
      [-.072,1.19,.64,1.22,1.26],[-.078,1.16,.765,1.14,1.24],[-.058,1.04,.86,1.01,1.15],
      [-.035,.78,.916,.86,.85],[-.017,.51,.954,.62,.52],[0,.34,.975,.38,.31],
      [0,.23,.982,.14,.15],[0,.21,.985,.02,.02]],r.skull,
      (t,cs,v,xx,yy,zz)=>{
        const s1=(zz-z)/l,s2=(yy-y)/h,vein=Math.sin(s1*30+1.25*Math.sin(s2*3.8)+cs*4.2);
        let c=tint(p[1],0xb2a48a,.23+.33*smooth(-.23,.88,v));
        c=tint(c,0x937b65,.19*smooth(.64,.97,vein)*smooth(.17,.86,Math.abs(cs)));
        return tint(c,p[4],.055*(.5+.5*Math.sin(s1*35+s2*14)));
      },32,5,.95,true);
    for(const side of [-1,1]){
      const shift=side===1?.03:-.03;
      const socketX=w*(1.03+shift);
      s.oval(side*socketX,y+h*.20,z+l*.407,w*.10,h*.28,l*.094,r.skull,tint(p[3],0x4c4136,.48),-.12,14,8);
      eye(s,r.skull,side,socketX+w*.055,y+h*.195,z+l*.414,w*.072,h*.134,l*.042,p);
      s.oval(side*w*.826,y+h*.175,z+l*.881,w*.044,h*.081,l*.038,r.skull,0x594f43,-.19,11,6);
      for(let j=0;j<5;j++){
        const u=j/4,xx=.96+.09*Math.sin(u*Math.PI),zz=.10-u*.15,yy=.13-u*.134;
        crest([[side*xx,yy+.24,zz,.10,.084],[side*(xx+.11),yy+.04,zz-.03,.135,.09],
          [side*(xx+.07),yy-.27,zz-.04,.093,.068],[side*(xx-.08),yy-.43,zz-.052,.029,.033]],p[1],p[2],10);
      }
    }
  };
};

window.DinoIsland.createDistortusFolds = function (mix, outlineAt, tint) {
  "use strict";
  return function distortusFolds(s,d,r) {
    const p=d.pigments;
    for(let n=0;n<20;n++)for(const side of [-1,1]){
      const u=n/19,z=mix(-d.trunk*.43,d.headZ*.89,u),[cy,w,h]=outlineAt(d,z),bone=r.spine(z);
      const wrinkle=(.046+.029*Math.sin(n*.87+.55))*d.width;
      const section=[];
      for(let j=0;j<=7;j++){
        const f=j/7,theta=mix(.38,1.91,f),x=side*w*Math.sin(theta)*.995,
          y=cy+h*Math.cos(theta)*.998,zz=z+d.width*(.15*Math.sin(f*Math.PI)-.20*f);
        const width=wrinkle*(.10+.90*Math.sin(f*Math.PI));
        section.push([x,y,zz,width*.47,width,bone]);
      }
      s.tube(section,tint(p[1],p[2],.32+.11*Math.sin(n*.72)),7,2);
    }
  };
};
