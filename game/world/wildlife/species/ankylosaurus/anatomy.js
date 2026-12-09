window.DinoIsland.createAnkyArmor = function (outlineAt, rowsWithBone, tint, smooth, horn) {
  "use strict";
  return function ankyArmor(s,d,rig) {
    for (let row=0;row<10;row++) {
      const z=-1.64+row*.358,[cy,w,h]=outlineAt(d,z),bone=rig.spine(z);
      for (let col=-2;col<=2;col++) {
        const q=col*.33+(row%2?.038:-.03),x=w*q, y=cy+h*Math.sqrt(1-q*q);
        const size=(.145+.15*w)*(1-Math.abs(q)*.18),depth=.216+.037*Math.sin(row*2+col);
        const keel=.083+.038*(1-Math.abs(q))+.022*Math.cos(row*3.3+col);
        s.tube(rowsWithBone([[x,y-.057,z,size,depth],[x+q*.016,y+.006,z,size*1.02,depth],
          [x+q*.034,y+keel*.56,z-.031,size*.66,depth*.69],[x+q*.061,y+keel*.91,z-.075,size*.19,depth*.23],
          [x+q*.063,y+keel,z-.080,.012,.014]],bone),
        f=>tint(tint(0x646951,0xb3a781,smooth(0,.30,f)),0x77806a,smooth(.35,1,f)*.87),8,2,.65);
      }
      if (row%2===0||row===9) for (const side of [-1,1]) {
        horn(s,bone,[[side*w*.90,cy+h*.26,z,.115,.16],[side*(w+.06),cy+h*.32,z-.035,.104,.13],
          [side*(w+.28),cy+h*.52,z-.14,.049,.06],[side*(w+.39),cy+h*.58,z-.22,.007,.008]],0xb3a179,0x857b5e);
      }
    }
    for (const side of [-1,1]) {
      s.oval(side*.165,.91,-3.70,.29,.245,.505,rig.tail[2],
        (t,c,v)=>tint(0x857e66,0xb5a888,.26+.35*(v+1)*.5),0,15,9);
    }
  };
};
