window.DinoIsland.createRaptorFeathers = function (outlineAt, plume) {
  "use strict";
  return function raptorFeathers(s,d,rig) {
    const backTones=[0x7a5035,0x193b45,0x78aba7],tailTones=[0x35535c,0x163d47,0xf5ba6b];
    const weight=z=>window.DinoIsland.spineWeight(d,rig,z);
    for (const side of [-1,1]) {
      for (let i=0;i<15;i++) {
        const f=i/14,z=-1.09+.70*f,h=outlineAt(d,z),span=.13+.18*Math.sin(.3+f*2.3)+.016*Math.sin(i*1.9);
        plume(s,weight(z),[side*h[1]*.64,h[0]+.005,z],
          [side*(h[1]+span*(.44+.18*f)),h[0]-.029-span*.078,z-span],.044,[1,.27],tailTones);
      }
      // Overlap short contour feathers along the shoulders and nape.
      // Sweep each vane back, leaving a narrow, light-coloured trailing edge.
      for(let row=0;row<4;row++){
        const count=s.distant?7:15;
        for(let k=0;k<count;k++){
          const f=(k+.37*(row%2))/count,z=-.30+.61*f;
          const [y,w,h]=outlineAt(d,z),angle=.25+row*.357+.07*Math.cos(31*f+row),reach=.113+.025*Math.sin(k*8.2+row*2);
          const x=w*Math.cos(angle),v=h*Math.sin(angle);
          const tone=row===0?[0x99542b,0x6b4028,0xe7a449]:backTones;
          plume(s,weight(z),[side*x*.93,y+v*.93,z],
            [side*(x+.026-.005*row),y+v+.008*row-.014,z-reach],.028,
            [-side*Math.sin(angle),Math.cos(angle),0],tone);
        }
      }
      for (let i=0;i<9;i++) {
        const f=i/8,z=.335+.131*f,[y,w,h]=outlineAt(d,z);
        plume(s,weight(z),[side*w*.48,y+h*.21,z],
          [side*(w+.009),y+h*.39-.056,z-.093],.021,[.53,1],backTones);
      }
      for(let k=0;k<8;k++){
        const f=k/7,z=.475+.083*f;
        plume(s,rig.skull,[side*.044,.832+f*.056,z],
          [side*.071,.803+f*.106,z-.124],.014,[.7,1],backTones);
      }
      for (let i=0;i<6;i++) {
        const base=[side*.041,.846+i*.003,.483+i*.014];
        plume(s,rig.skull,base,[base[0]+side*.015,base[1]+.045-i*.008,base[2]-.084],
          .014,[.62,1],[0x9c5527,0x254751,0xd7b980]);
      }
    }
  };
};
