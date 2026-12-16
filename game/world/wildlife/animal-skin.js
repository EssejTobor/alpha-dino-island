/* Pigment and relief in bind space. Three projections let the skin bend with
   the rig without stretching a row of texture across a shrinking limb. */
(() => {
  "use strict";
  const I=window.DinoIsland, textures=new WeakMap();
  const saturate=x=>Math.max(0,Math.min(1,x));
  // Project onto the supplied bind-space sockets, including single-material
  // skins. The lens inherits the motion of the face and needs no extra mesh.
  I.finishArchiveSkin=function(T,mat,profile,signals){
    const eye=profile.eyeShell,base=mat.onBeforeCompile,program=mat.customProgramCacheKey();
    signals??={blink:{value:0},gaze:{value:0}};
    mat.onBeforeCompile=shader=>{
      base.call(mat,shader);
      Object.assign(shader.uniforms,{
        midline:{value:eye.midline??0},socket:{value:new T.Vector4(...eye.center,eye.radius)},
        irisTint:{value:new T.Color(eye.iris)},rimTint:{value:new T.Color(eye.lid)},
        closure:signals.blink,aim:signals.gaze
      });
      shader.vertexShader="uniform float midline; varying vec3 bindPoint;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\nbindPoint=vec3(midline+abs(position.x-midline),position.yz);");
      shader.fragmentShader=`
        varying vec3 bindPoint;
        uniform vec4 socket;
        uniform vec3 irisTint,rimTint;
        uniform float closure,aim;
      `+shader.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 rel=(bindPoint-socket.xyz)/socket.w;
        vec2 q=rel.zy;
        float shell=(1.-smoothstep(.70,1.04,length(q*vec2(.88,1.15))))*(1.-smoothstep(1.,2.2,abs(rel.x)));
        vec2 ray=q-vec2(.093*aim,-.025);
        float r=length(ray);
        float fiber=.88+.11*sin(37.*atan(ray.y,ray.x)+8.*r);
        vec3 lens=mix(vec3(.006,.004,.002),irisTint*fiber*(.80-.73*ray.y),
          smoothstep(.225,.27,r)*(1.-smoothstep(.47,.61,r)));
        float gap=.53-.59*closure-.51*q.x*q.x;
        float lid=1.-smoothstep(gap-.04,gap+.04,abs(q.y+.09*closure+.085*q.x));
        float glint=1.-smoothstep(.042,.112,length(ray-vec2(.15,.145)));
        float wet=shell*lid;
        vec3 p=bindPoint;
        float freckles=sin(p.y*96.+sin(p.z*72.))*sin(p.z*85.+p.x*42.);
        diffuseColor.rgb*=1.+.065*freckles;
        ${profile.dapple?`
          float patches=sin(4.5*p.z+3.*p.y+sin(p.z*3.1+2.*p.y))+.34*sin(11.*p.x+8.*p.y);
          float fades=1.-smoothstep(9.,10.6,p.y);
          float margin=1.-smoothstep(.06,.32,abs(patches-.18));
          diffuseColor.rgb*=1.+fades*(.19*patches+.22*margin);
          diffuseColor.rgb+=vec3(.044,.028,.012)*fades*margin;
        `:""}
        ${profile.quills?`
          float mantle=smoothstep(3.4,5.2,p.y)*(1.-smoothstep(4.72,5.48,p.z));
          float bars=sin(4.8*p.z+sin(p.x*12.)+1.4*p.y+.64*sin(p.z*14.+p.x*8.));
          float spot=smoothstep(.55,.95,freckles+.29*bars);
          diffuseColor.rgb*=1.-mantle*(.19*smoothstep(.13,.93,bars)+.22*spot);
          float mask=1.-smoothstep(1.3,4.,length(q*vec2(.58,1.)));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.26,.215,.23),mask);
        `:""}
        ${profile.tide?`
          // Follow the small scales in the supplied hide with broken, pale saddles.
          float h=smoothstep(.8,1.6,p.y);
          float fold=2.2*sin(p.x*7.+p.z*3.)+.73*cos(9.*p.y+2.*p.z);
          float ridge=smoothstep(.12,.89,sin(10.4*p.z+fold+4.*p.y));
          float mask=h*(1.-smoothstep(2.,3.2,p.z));
          diffuseColor.rgb*=1.+mask*(.19-.57*ridge);
          diffuseColor.rgb+=mask*vec3(.088,.128,.114)*smoothstep(.58,.92,freckles+.24*ridge);
        `:""}
        ${profile.sunburst?`
          float band=sin(6.*p.z+2.*sin(3.*p.y)+p.x*4.);
          float throat=1.-smoothstep(2.74,3.1,p.y+.09*sin(4.*p.z));
          vec3 paint=mix(vec3(.084,.145,.089),vec3(.48,.21,.043),smoothstep(.21,.91,band));
          paint=mix(paint,vec3(.59,.42,.22),throat*.68);
          float face=smoothstep(3.12,3.56,p.z);
          paint=mix(paint,vec3(.50,.27,.075),face*smoothstep(3.03,3.18,p.y));
          paint=mix(paint,vec3(.065,.041,.023),smoothstep(3.98,4.09,p.z));
          float ridge=sin(46.*p.y+6.*p.z+.6*freckles);
          float orbit=length(q*vec2(.44,.65));
          paint*=1.-.24*exp(-.65*orbit*orbit);
          paint+=vec3(.089,.048,.011)*smoothstep(.55,.95,ridge)*face;
          vec2 nostril=(p.zy-vec2(4.10,2.973))/vec2(.043,.019);
          nostril.y-=nostril.x*.28;
          float seam=abs(p.y-2.769+.044*(p.z-3.83)-.015*cos(7.*p.z));
          paint*=1.-.94*(1.-smoothstep(.48,1.2,length(nostril)))*smoothstep(.064,.109,p.x);
          paint*=1.-.33*smoothstep(.27,.9,band)*smoothstep(.75,2.3,p.y);
          float dust=freckles+.34*sin(22.*p.x+17.*p.z+5.*sin(14.*p.y));
          paint+=vec3(.14,.091,.043)*smoothstep(.49,.94,dust)*smoothstep(.45,.88,band);
          paint*=1.-.77*(1.-smoothstep(.002,.012,seam))*smoothstep(3.68,3.91,p.z);
          diffuseColor.rgb=mix(diffuseColor.rgb,paint*(.94+.22*freckles),.71+.25*face);
        `:""}
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(rimTint*(.73+.31*q.y),lens,lid),shell);
      `).replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=wet*(glint*vec3(1.,.96,.84)+.26*lens);
      `).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.81,.19,wet);
      `);
    };
    mat.customProgramCacheKey=()=>program+(profile.dapple?"dapple-eye":profile.quills?"quill-eye":profile.tide?"tidal-eye":profile.sunburst?"sunburst-eye":"archive-eye");
  };
  function hideTile(T) {
    if(textures.has(T))return textures.get(T);
    // One repeating cellular tile per renderer. Red is relief, green is
    // pigment per scale, blue and alpha carry two coarser noise channels.
    const n=256, count=16, pixels=new Uint8Array(n*n*4);
    const rand=I.random(857443);
    const points=Array.from({length:count*count},()=>[.14+.72*rand(),.14+.72*rand(),rand()]);
    const grid=Float32Array.from({length:64},rand);
    function noise(x,y) {
      const a=Math.floor(x),b=Math.floor(y),i=x-a,j=y-b;
      const u=i*i*(3-2*i),v=j*j*(3-2*j);
      const at=(x,y)=>grid[(x&7)+8*(y&7)];
      return (1-v)*((1-u)*at(a,b)+u*at(a+1,b))+v*((1-u)*at(a,b+1)+u*at(a+1,b+1));
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const sx=x/n,sy=y/n,px=sx*count+.35*noise(sx*16,sy*16),py=sy*count+.45*noise(sy*16,sx*16);
      let first=5,second=6,value=0;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const a=Math.floor(px)+i,b=Math.floor(py)+j;
        const point=points[((b+count)%count)*count+(a+count)%count];
        const d=(a+point[0]-px)**2+(b+point[1]-py)**2;
        if(d<first){second=first;first=d;value=point[2];}
        else if(d<second)second=d;
      }
      const edge=saturate((Math.sqrt(second)-Math.sqrt(first))*5.5);
      const k=4*(x+y*n);
      pixels[k]=Math.round(12+edge*(177-82*first+44*value)+18*rand());
      pixels[k+1]=Math.round(value*255);
      pixels[k+2]=Math.round(255*(.65*noise(sx*8,sy*8)+.24*noise(sx*24,sy*24)+.11*noise(sx*64,sy*64)));
      pixels[k+3]=Math.round(255*noise(sy*8,sx*8));
    }
    const t=new T.DataTexture(pixels,n,n,T.RGBAFormat);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
    t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    textures.set(T,t);return t;
  }

  // A signed distance to the closed lid is enough for a blink. Store the
  // displacement in the mesh so no vertices or skeletons are edited per frame.
  I.sculptEye=function(s,bone,side,x,y,z,rx,ry,rz,pal) {
    const prev=s.hide;
    const mark=from=>{
      const list=s.blinks ||= [];
      for(let i=from;i<s.positions.length/3;i++)
        list.push([i,y-s.positions[i*3+1]+(s.positions[i*3+2]-z)*.09]);
    };
    s.hide=0;
    s.oval(side*(x-.10*rx),y,z,rx*.98,ry*1.24,rz*1.36,bone,pal[3],-.11,20,10);
    const iris=s.positions.length/3;
    s.hide=-1;
    s.oval(side*(x+rx*.56),y,z,rx*.67,ry*.86,rz*.81,bone,
      (t,c,h)=>Math.abs(h)>.69?0x713e1c:h<0?0xf2ac49:0xb16b24,0,20,12);
    s.oval(side*(x+rx*.99),y,z+.075*rz,rx*.36,ry*.59,rz*.46,bone,0x130f0b,0,16,10);
    s.oval(side*(x+rx*1.30),y+.23*ry,z+.24*rz,rx*.07,ry*.143,rz*.12,bone,0xfff7da,0,10,6);
    mark(iris);
    s.hide=.13;
    for(const sign of [-1,1]){
      const rows=[],begin=s.positions.length/3;
      for(let k=0;k<=10;k++){
        const f=k/10,arch=Math.sin(f*Math.PI),size=.12+.26*arch;
        rows.push([side*(x+rx*(.28+.83*arch)),y+ry*(sign*(.09+.72*arch)+.21*(f-.5)),
          z+(f-.5)*rz*2.39,rx*size,ry*size*(sign===1?1.04:.76),bone]);
      }
      s.tube(rows,sign>0?pal[2]:pal[1],10,2);
      for(let i=begin;i<s.positions.length/3;i++){
        const u=(s.positions[3*i+2]-z)/(rz*1.195);
        s.blinks.push([i,-sign*ry*(.02+.62*Math.max(0,Math.cos(u*Math.PI*.5)))]);
      }
    }
    s.hide=prev;
  };
  I.addEyelids=(s,g)=>{
    const values=new Float32Array(g.attributes.position.count);
    for(const [i,dy] of s.blinks||[])values[i]=dy;
    g.setAttribute("lid",new s.T.BufferAttribute(values,1));
  };
  // Build cupped, tapered vanes around a raised shaft. The UVs of each vane
  // run from -1 to +1 across the shaft and from 0 to 1 along it.
  I.featherBuilder=tint=>function feather(s,bone,base,tip,width,flat,tones){
    const T=s.T,V=T.Vector3,axis=new V(...tip).sub(new V(...base)).normalize();
    const across=flat.length===3?new V(...flat):flat[0]>flat[1]?new V(1,0,0):new V(0,1,0);
    across.addScaledVector(axis,-axis.dot(across)).normalize();
    const normal=new V().crossVectors(axis,across);
    const count=s.distant?4:9,steps=s.distant?2:4,start=s.positions.length/3,prev=s.hide;
    const seed=Math.sin(379*base[0]+107*base[2]+613*base[1]);
    s.hide=-2;
    const mid=new V(),point=new V();
    for(let i=0;i<=count;i++){
      const u=i/count;
      const size=.006+.96*Math.pow(Math.sin(Math.PI*Math.pow(u,.91)),.58)*(1.05-.18*u);
      const color=tint(tones[0],tones[1],Math.min(1,.12+u*.93));
      mid.set(base[0]+(tip[0]-base[0])*u,base[1]+(tip[1]-base[1])*u,
        base[2]+(tip[2]-base[2])*u);
      mid.y+=width*.39*Math.sin(u*Math.PI);
      mid.addScaledVector(across,width*seed*.13*Math.sin(u*Math.PI));
      for(let j=0;j<=steps;j++){
        const q=j*2/steps-1,abs=Math.abs(q);
        const nick=j===0||j===steps?.034*Math.cos(seed*15+i*3.9):0;
        point.copy(mid).addScaledVector(across,width*size*q*(1+.12*q+nick))
          .addScaledVector(normal,width*size*(.22-.25*abs))
          .addScaledVector(axis,width*size*.24*abs);
        const tipBand=Math.max(0,1-Math.abs(u-.8-.06*abs-.04*seed)*7.8);
        const col=tint(color,tones[2],.45*tipBand+.085*(1-abs));
        s.vertex(point.x,point.y,point.z,col,bone,q,u);
      }
      if(i===count)break;
      for(let j=0;j<steps;j++){
        const a=start+i*(steps+1)+j,b=a+steps+1;
        s.indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
    // Give each face its own normal so the thin edge remains visible from
    // below without making the rest of the skinned mesh double-sided.
    const first=s.positions.length/3;
    for(let i=start;i<first;i++)
      s.vertex(...s.positions.slice(i*3,i*3+3),s.colors.slice(i*3,i*3+3),bone,s.uvs[i*2],s.uvs[i*2+1]);
    for(let i=0;i<count;i++)for(let j=0;j<steps;j++){
      const a=first+i*(steps+1)+j,b=a+steps+1;
      s.indices.push(a,a+1,b,a+1,b+1,b);
    }
    s.hide=prev;
  };

  // Attach skin ornaments to the same interpolated joints as the trunk.
  I.spineWeight=function(d,rig,z){
    let j=1;
    while(j<d.outline.length-1&&d.outline[j][0]<z)j++;
    const a=d.outline[j-1][0],b=d.outline[j][0],t=saturate((z-a)/(b-a));
    const left=rig.spine(a),right=rig.spine(b);
    return left===right?left:[left,right,t*t*(3-2*t)];
  };

  I.animalSkin=function(T,d,tone){
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:0});
    const blink={value:0},gaze={value:0};
    material.userData.gaze=gaze;
    const profile=d.hideStyle||{};
    const width=d.width, scale=Math.max(.14,Math.min(.7,width*.49));
    const settings=new T.Vector4(width,1/scale,profile.patches??.34,profile.stripes??5.8);
    const pattern=new T.Vector4(tone*4.15,profile.contrast??.74,profile.fine??1,profile.relief??1);
    const tile=hideTile(T);
    material.userData.blink=blink;
    material.onBeforeCompile=shader=>{
      if(d.face){
        shader.uniforms.muzzle={value:new T.Vector3(d.headZ-d.headLength*.42,d.headZ,d.headDepth*.033)};
        shader.uniforms.flankShape={value:new T.Vector3(d.hipHeight,d.depth,d.headZ)};
      }
      Object.assign(shader.uniforms,{skinTile:{value:tile},hideShape:{value:settings},hidePattern:{value:pattern},eyeClosure:blink,eyeAim:gaze});
      shader.vertexShader=shader.vertexShader.replace("#include <common>",`
        #include <common>
        attribute float hideWeight, lid;
        uniform float eyeClosure;
        uniform float eyeAim;
        uniform vec4 hidePattern;
        uniform vec3 muzzle;
        varying vec4 skinPoint;
        varying vec3 skinPlane;
        varying vec2 vane;
      `).replace("#include <begin_vertex>",`
        #include <begin_vertex>
        transformed.y+=lid*eyeClosure;
        ${d.face?`transformed.z+=eyeAim*max(0.,1.-dot(uv,uv))*float(hideWeight<-.8 && hideWeight> -1.2)*muzzle.z;
        transformed.x*=1.+.051*(hidePattern.x/4.15-.5)*smoothstep(.05,.43,position.y);`:""}
        skinPoint=vec4(position,hideWeight);
        skinPlane=normal;vane=uv;
      `);
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`
        #include <common>
        uniform sampler2D skinTile;
        uniform vec4 hideShape;
        uniform vec4 hidePattern;
        uniform vec3 muzzle,flankShape;
        varying vec4 skinPoint;
        varying vec3 skinPlane;
        varying vec2 vane;
      `).replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 p=skinPoint.xyz/hideShape.x;
        float marks=max(0.,skinPoint.w);
        float eye=1.-step(.5,abs(skinPoint.w+1.));
        float feather=step(skinPoint.w,-1.5);
        vec3 w=skinPlane*skinPlane;
        w*=w; w/=max(.0001,w.x+w.y+w.z);
        vec3 st=skinPoint.xyz*hideShape.y*hidePattern.z;
        vec4 tile=texture2D(skinTile,st.zy)*w.x+texture2D(skinTile,st.xz)*w.y+texture2D(skinTile,st.xy)*w.z;
        ${d.face?`
          // Blend two scale sizes without changing UV frequency mid-surface.
          vec3 fine=st*vec3(1.97,1.93,1.77);
          vec4 pores=texture2D(skinTile,fine.zy)*w.x+texture2D(skinTile,fine.xz)*w.y+texture2D(skinTile,fine.xy)*w.z;
          float jaw=smoothstep(muzzle.x,muzzle.y,skinPoint.z);
          float joint=1.-smoothstep(.26,1.42,p.y);
          float fineMix=.12+.51*max(jaw,joint)+.17*max(0.,-skinPlane.y);
          tile=mix(tile,pores,min(fineMix,1.));
        `:""}
        vec2 place=vec2(p.z+.29*abs(p.x),p.y+.19*p.x);
        vec2 n=texture2D(skinTile,place*.235+hidePattern.x*.07).ba-.5;
        vec2 grain=texture2D(skinTile,place*1.36).ba-.5;
        float track=place.x*hideShape.w+.95*sin(p.y*3.+.8*p.z+hidePattern.x)+n.x*4.+grain.x*.83;
        float wave=sin(track)+.42*cos(p.y*3.6+p.z*1.4+hidePattern.x);
        float field=mix(wave,(n.x*.67+n.y*.33)*5.,hideShape.z);
        float border=smoothstep(-.43,-.12,field)*(1.-smoothstep(-.08,.21,field));
        float body=marks*hidePattern.y*smoothstep(-.25,1.65,p.y);
        float stripe=smoothstep(-.02,.53,field)*body;
        float folds=sin(place.x*29.+2.1*sin(1.82*p.y+1.33*p.z)+p.y*6.+n.y*3.0);
        float furrow=smoothstep(.64,1.,folds)*smoothstep(-.26,.19,n.x)*marks;
        float skinDetail=clamp(marks*1.6+.16-eye,0.,1.);
        float fleck=smoothstep(.66,.88,tile.g+grain.x*.7+n.x*.65);
        vec3 paint=diffuseColor.rgb;
        paint*=mix(vec3(1.),vec3(.24,.31,.32),stripe);
        paint+=vec3(.072,.056,.031)*border*body;
        paint*=max(.36,1.+(tile.r-.62)*.66*skinDetail+marks*(.44*n.y+.34*grain.x+.19*grain.y-.21*furrow));
        paint+=skinDetail*fleck*vec3(.024,.020,.013);
        if(feather>.5){
          float rachis=1.-smoothstep(.012,.07,abs(vane.x));
          float fiber=vane.y*185.-abs(vane.x)*13.-5.*sin(vane.y*3.);
          float sheen=.85+.065*sin(fiber)+.047*cos(fiber*1.65);
          float bands=1.-.30*smoothstep(.34,.98,sin(vane.y*19.-abs(vane.x)*1.7));
          paint*=sheen*bands;
          paint+=vec3(.092,.078,.045)*rachis;
        }
        ${d.face?`
          float crease=sin(38.*p.y+3.2*sin(5.*p.z)+4.*grain.y+5.*n.x);
          float crossgrain=sin(115.*p.z+9.*p.y+4.*sin(p.y*6.)+grain.x*5.);
          float hard=(1.-smoothstep(.08,.44,marks))*(1.-eye)*(1.-feather);
          float shade=(.42*grain.x+.23*grain.y+.23*n.y+.15*pores.g-.08);
          paint*=1.+(1.-eye)*(.53*shade+.13*crossgrain*hard-.16*smoothstep(.72,1.,crease)*joint+.49*(tile.r-.49)*marks);
          // Broken pale margins and inset scales follow each individual's
          // stripe field. Keep eyes, bills and feather vanes clear.
          float scallop=sin(place.x*10.3+sin(p.y*8.1)+n.x*3.);
          float edging=smoothstep(.28,.76,scallop+.29*tile.g)*border*body;
          paint+=vec3(.21,.144,.062)*edging;
          // Carry a broken line of light scales along the flanks below
          // the dorsal markings. Taper it before the facial markings.
          float sideHeight=(skinPoint.y-flankShape.x)/flankShape.y;
          float waveline=sideHeight-.16*sin(p.z*2.7+.34*n.x)-.23*grain.y;
          float line=1.-smoothstep(.045,.145,abs(waveline-.21));
          float flank=body*(1.-smoothstep(.51,.82,skinPoint.z/flankShape.z));
          float bead=smoothstep(.32,.86,tile.g+.55*grain.x);
          paint+=flank*line*vec3(.29,.19,.084)*(.25+.75*bead);
          paint+=vec3(.093,.066,.044)*flank*bead*smoothstep(.39,.69,sideHeight);
          paint*=1.-.18*body*smoothstep(.77,.96,tile.g)*smoothstep(-.1,.28,field);
          paint+=eye*(vec3(.036,.056,.073)*smoothstep(-.13,.56,vane.y)
              +vec3(.91,.85,.71)*(1.-smoothstep(.055,.142,length(vane-vec2(.25,.29))))
              +vec3(.28,.36,.43)*(1.-smoothstep(.014,.081,length(vane-vec2(.09,.39)))));
        `:""}
        diffuseColor.rgb=paint;
        float relief=skinDetail*(tile.r*.61+tile.g*.16+.24*grain.y-.55*furrow);
      `).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(clamp(.81+.19*grain.x-.13*tile.r,.55,.96),.23,eye);
      `).replace("#include <normal_fragment_maps>",`
        #include <normal_fragment_maps>
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
        vec3 r1=cross(sy,normal),r2=cross(normal,sx);
        float det=dot(sx,r1);
        vec3 gradient=sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2);
        float amp=.0088*hidePattern.w/hideShape.y;
        normal=normalize(normal-amp*gradient/max(abs(det),.00000000001));
      `);
    };
    material.customProgramCacheKey=()=>d.face?"island-portrait-v1":"island-bind-skin-v1";
    return material;
  };
  I.blinkEyes=(material,time,phase,state)=>{
    const t=time+phase*1.93,period=4.4+.58*Math.sin(phase);
    const u=((t+.1)%period+period)%period-.1;
    const pulse=Math.max(0,1-Math.abs(u)/.106,
      Math.sin(phase*5.3+t*.33)>.5?1-Math.abs(u-.29)/.078:0);
    const focus=Math.sin(t*.94)+.48*Math.sin(t*1.67);
    material.userData.gaze.value=state==="down"||state==="stunned"?0:Math.tanh(7*focus);
    material.userData.blink.value=state==="stunned"?.42:Math.max(state==="down"?.51:0,pulse**.68);
  };
})();
