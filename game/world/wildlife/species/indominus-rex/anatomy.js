window.DinoIsland.createIndominusHead = function (skullTools, smooth, tint, filmJaw, eye) {
  "use strict";
  return function indominusHead(s,d,r) {
    const {headZ:z,headY:y,headWidth:w,headDepth:h,headLength:l}=d,{tube,crest}=skullTools(s,d,r),p=d.pigments;
    const skullPaint=(t,cs,v,xv,yv,zv)=>{
      const u=(zv-z)/l,yy=(yv-y)/h;
      function hollow(uc,yc,rx,ry){return 1-smooth(.31,1.05,Math.hypot((u-uc)/rx,(yy-yc)/ry));}
      const fenestra=Math.max(hollow(.081,.01,.081,.43),hollow(.411,.04,.133,.47),hollow(.602,.06,.082,.30));
      let c=tint(p[1],p[2],smooth(.08,.89,v)*.41);
      c=tint(c,p[0],.39*smooth(-.08,-.74,v));
      return tint(c,0x39453f,fenestra*smooth(.39,.79,Math.abs(cs))*.96);
    };
    s.hide=.65;
    tube([[0,-.01,-.15,.38,.43],[0,.045,-.03,.78,.80],[0,.17,.095,.98,1.06],
      [0,.18,.20,1.07,1.07],[0,.08,.31,.99,.89],[0,.035,.43,.82,.73],
      [0,.044,.57,.71,.655],[0,.054,.72,.65,.65],[0,.12,.835,.66,.69],
      [0,.10,.935,.612,.632],[0,.039,.992,.48,.52],[0,-.075,1.012,.28,.26],[0,-.1,1.015,.024,.03]],
      r.skull,skullPaint,32,5,.73,true);
    s.hide=0;filmJaw(s,d,r,false);
    for(const side of [-1,1]){
      // A deep orbital shelf and two facial openings give the head its
      // three upright bars, a feature of the 2015 film model.
      s.oval(side*w*.995,y+h*.29,z+l*.224,w*.087,h*.325,l*.085,r.skull,0x57605b,-.23,15,9);
      eye(s,r.skull,side,w*1.059,y+h*.32,z+l*.229,w*.072,h*.148,l*.043,p);
      crest([[side*.82,.53,.07,.165,.19],[side*1.00,.76,.154,.23,.26],
        [side*1.08,.76,.22,.225,.247],[side*1.014,.60,.30,.18,.18],[side*.88,.36,.35,.06,.13]],
        0xbcc3b3,0x88978c,13);
      crest([[side*.85,.68,.19,.26,.25],[side*1.01,.99,.13,.26,.22],
        [side*1.13,1.18,.042,.18,.17],[side*1.22,1.33,-.04,.052,.068],
        [side*1.24,1.35,-.07,.016,.024]],p[1],0x88968b,12);
      crest([[side*.93,.40,.32,.093,.076],[side*.94,.16,.35,.094,.084],
        [side*.88,-.14,.36,.08,.081],[side*.83,-.45,.40,.057,.068]],p[1],p[0],9);
      crest([[side*.77,.39,.52,.06,.07],[side*.79,.12,.54,.063,.071],[side*.78,-.26,.56,.052,.064],
        [side*.72,-.39,.60,.020,.035]],p[1],p[0],9);
      s.oval(side*w*.608,y+h*.33,z+l*.885,w*.064,h*.115,l*.057,r.skull,0x90998c,-.24,13,7);
      s.oval(side*w*.644,y+h*.336,z+l*.889,w*.041,h*.072,l*.047,r.skull,0x465046,-.24,13,7);
      for(let j=0;j<8;j++){
        const u=j/7,zz=.024+u*.40,yy=.62+.27*Math.sin(u*Math.PI),xx=.66+.17*Math.sin(u*Math.PI);
        crest([[side*xx,yy,zz,.15,.13],[side*(xx+.09),yy+.17,zz-.012,.14,.105],
          [side*(xx+.20),yy+.32,zz-.052,.069,.060],[side*(xx+.27),yy+.36,zz-.079,.012,.011]],
          tint(p[1],p[2],u*.49),0x828a7f,8);
      }
      for(let j=0;j<5;j++){
        const u=j/4,xx=.79+.13*u,yy=.15+.35*u,zz=.05-.14*u;
        crest([[side*xx,yy,zz,.039,.049],[side*(xx+.11),yy+.18,zz-.087,.027,.031],
          [side*(xx+.26),yy+.46,zz-.23,.006,.006]],0x9da69b,0x656f67,7);
      }
    }
  };
};

window.DinoIsland.createIndominusScutes = function (mix, outlineAt, smooth, horn, tint) {
  "use strict";
  return function indominusScutes(s,d,r) {
    const p=d.pigments;
    // Low irregular osteoderms track the spine; a few narrow quills on the
    // nape stand proud of the scale armor visible in the 2015 creature.
    for(let i=0;i<37;i++) for(const side of [-1,1]){
      const u=(i+(side===1?.35:0))/37,z=mix(-d.tailLength*.82,d.headZ*.96,u),
        [cy,w,h]=outlineAt(d,z),bone=r.spine(z),rear=smooth(.08,.67,u);
      for(let row=0;row<2;row++){
        const phase=i*2.07+row*.91+side*.37,n=.5+.5*Math.sin(phase),angle=row?.70+.09*n:.20+.09*n,
          x=side*w*Math.sin(angle),y=cy+h*Math.cos(angle),
          radius=d.width*(.075+.064*rear)*(.74+.42*n),height=radius*(row?.81:1.61)*(.71+.58*rear);
        horn(s,bone,[[x*.995,y-radius*.06,z,radius*.85,radius*1.19],
          [x+side*radius*.15,y+height*.31,z-radius*.15,radius*.89,radius*1.05],
          [x+side*radius*.33,y+height*.69,z-radius*.59,radius*.38,radius*.55],
          [x+side*radius*.46,y+height*.85,z-radius*1.04,.002,.002]],tint(p[2],p[1],.56),p[0],9);
      }
      if(u>.67&&i%2===0){
        const xx=side*w*.55,yy=cy+h*.84,len=d.width*(.29+.24*Math.sin(u*Math.PI));
        horn(s,bone,[[xx,yy,z,len*.080,len*.065],
          [xx+side*len*.16,yy+len*.33,z-len*.18,len*.049,len*.044],
          [xx+side*len*.41,yy+len*.76,z-len*.61,len*.024,len*.02],
          [xx+side*len*.62,yy+len,z-len*.97,.001,.001]],p[1],0x727d74,7);
      }
    }
  };
};
