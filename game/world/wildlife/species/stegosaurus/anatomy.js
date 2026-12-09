window.DinoIsland.createStegoPlates = function (outlineAt, rowsWithBone, tint, smooth, horn) {
  "use strict";
  return function stegoPlates(s,d,rig) {
    const sizes=[[-2.95,.19],[-2.60,.33],[-2.25,.51],[-1.91,.67],[-1.56,.84],[-1.20,1.01],
      [-.82,1.11],[-.43,1.08],[-.04,1.01],[.35,.93],[.70,.82],[1.05,.67],[1.38,.52],[1.69,.38],[1.95,.25],[2.17,.15]];
    sizes.forEach(([z,h],i)=>{
      const [cy,r,ry]=outlineAt(d,z),side=i%2?1:-1,x=side*Math.min(.15,r*.22),y=cy+ry*.91;
      const bone=rig.spine(z), w=.08+h*.105, span=.09+h*.28;
      s.tube(rowsWithBone([
        [x,y-.10,z,w*.81,span*.71],[x+side*h*.055,y+h*.14,z-.018,w,span*.99],
        [x+side*h*.13,y+h*.46,z-.074,w*.60,span*1.12],[x+side*h*.19,y+h*.75,z-.11,w*.34,span*.73],
        [x+side*h*.21,y+h*.985,z-.16,w*.085,span*.10],[x+side*h*.21,y+h,z-.17,.005,.007]
      ],bone),(f,u,v,px,py,pz)=>{
        const grain=.5+.5*Math.sin(v*16+pz*3+Math.sin(f*5)*1.1);
        const rust=tint(0x716951,0xbc794c,smooth(0,.41,f));
        return tint(tint(rust,0x704839,grain*.38+smooth(.69,1,f)*.40),0xddaa6b,(1-grain)*(.2+.12*f));
      },12,3,.84);
    });
    for (const z of [-3.43,-3.85]) for (const side of [-1,1]) {
      const [y,r,h]=outlineAt(d,z);
      horn(s,rig.spine(z),[[side*r*.63,y+h*.41,z,.092,.101],
        [side*(r+.12),y+h+.12,z-.062,.088,.09],[side*(r+.30),y+h+.33,z-.17,.045,.050],
        [side*(r+.49),y+h+.48,z-.30,.005,.006]],0xc1ad86,0xe2d0a8);
    }
  };
};
