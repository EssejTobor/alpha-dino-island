window.DinoIsland.createSpinoSail = function (outlineAt, tint, smooth, rowsWithBone, mix) {
  "use strict";
  return function spinoSail(s,d,rig) {
    const contour=[[-2.81,2.41],[-2.44,3.16],[-2.02,3.60],[-1.62,3.99],[-1.23,4.25],
      [-.78,4.38],[-.33,4.42],[.10,4.39],[.52,4.25],[.88,4.14],[1.24,4.14],[1.59,4.0],[1.93,3.64],[2.19,2.86]];
    const rows=contour.map(([z,top])=>{
      const [y,,h]=outlineAt(d,z),bottom=y+h*.46;
      return [0,(bottom+top)*.5,z,.11,Math.max(.05,(top-bottom)*.5),rig.spine(z)];
    });
    s.hide=.32;
    s.tube(rows,(t,c,v,x,py,pz)=>{
      const stripe=Math.cos(t*76+v*1.07+.44*Math.sin(t*23));
      const band=smooth(-.57,.14,v+.17*stripe);
      const rim=smooth(.56,.97,v+.067*stripe);
      const signal=Math.exp(-(((t-.46)/.325)**2+((v-.14)/.53)**2));
      const base=tint(d.pigments[2],0xd6652e,band);
      const gold=tint(base,0xffca6f,(.32+.31*stripe)*signal+.19*band);
      return tint(gold,0x283f44,rim);
    },32,8,.74,true);
    s.hide=.16;
    for (let i=2;i<contour.length-2;i++) {
      const [z,top]=contour[i], [y,,h]=outlineAt(d,z),floor=y+h*.92, bone=rig.spine(z);
      for (const side of [-1,1]) s.tube(rowsWithBone([
        [side*.085,floor,z-.10,.024,.029],[side*.106,mix(floor,top,.42),z-.064,.032,.038],
        [side*.077,mix(floor,top,.77),z-.025,.023,.027],[side*.018,top-.026,z,.009,.012]
      ],bone),tint(0x8c462b,0xd48043,i%2?.35:.58),8,2);
    }
    s.hide=0;
  };
};
