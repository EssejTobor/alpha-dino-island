window.DinoIsland.createRaptorFeathers = function (outlineAt, plume) {
  "use strict";
  return function raptorFeathers(s,d,rig) {
    const backTones=[0x936a46,0x475753,0xcba676],tailTones=[0x9c714a,0x374d51,0xcfb48a];
    for (const side of [-1,1]) {
      for (let i=0;i<15;i++) {
        const f=i/14,z=-1.09+.70*f,h=outlineAt(d,z),span=.13+.18*Math.sin(.3+f*2.3)+.016*Math.sin(i*1.9);
        plume(s,rig.spine(z),[side*h[1]*.64,h[0]+.005,z],
          [side*(h[1]+span*(.44+.18*f)),h[0]-.029-span*.078,z-span],.044,[1,.27],tailTones);
      }
      for (let i=0;i<12;i++) {
        const f=i/11,z=-.28+.65*f,h=outlineAt(d,z);
        plume(s,rig.spine(z),[side*h[1]*.61,h[0]+h[2]*.65,z],
          [side*h[1]*.88,h[0]+h[2]*.20,z-.113],.027,[.58,1],backTones);
      }
      for (let i=0;i<6;i++) {
        const base=[side*.041,.846+i*.003,.483+i*.014];
        plume(s,rig.skull,base,[base[0]+side*.015,base[1]+.045-i*.008,base[2]-.084],
          .014,[.62,1],[0xb38659,0x6e5647,0xd7b980]);
      }
    }
  };
};
