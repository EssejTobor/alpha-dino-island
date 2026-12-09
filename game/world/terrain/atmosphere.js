window.DinoIsland.createAtmosphere = function (world) {
  "use strict";
  function atmosphere() {
    world.scene.background = new world.T.Color("#bacfc2");
    world.scene.fog = new world.T.FogExp2(0xbbcbbc, .0102);
    const skyNoise = world.texture(384, 384, (ctx, w, h) => {
      const pixels = ctx.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = (i + j * w) * 4;
        const x = i / w, y = j / h;
        const a = .46 * world.tileNoise(x, y, 6, 67) + .28 * world.tileNoise(x, y, 13, 92)
          + .16 * world.tileNoise(x, y, 26, 29) + .07 * world.tileNoise(x, y, 59, 71) + .03 * world.tileNoise(x, y, 110, 33);
        const n = world.clamp((a - .21) * 437, 0, 255);
        pixels.data[k] = pixels.data[k + 1] = pixels.data[k + 2] = n; pixels.data[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    }, true);
    skyNoise.colorSpace = world.T.NoColorSpace || "";
    const skyMat = new world.T.ShaderMaterial({
      side: world.T.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: {cloudMap: {value: skyNoise}, zenith: {value: new world.T.Color("#4c889c")},
        horizon: {value: new world.T.Color("#e3dec1")}, cloud: {value: new world.T.Color("#f8ead1")}},
      vertexShader: [
        "varying vec3 vDir;", "void main(){ vDir = position;",
        "vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0); gl_Position=clip.xyww; }"
      ].join("\n"),
      fragmentShader: [
        "varying vec3 vDir; uniform sampler2D cloudMap; uniform vec3 zenith,horizon,cloud;",
        "void main(){ vec3 dir=normalize(vDir); float h=max(0.,dir.y);",
        "vec3 sky=mix(horizon,zenith,pow(smoothstep(-.08,.94,h),.56));",
        "vec2 uv=dir.xz/(.24+h)*vec2(.17,.24)+vec2(.16,.42);",
        "float n=texture2D(cloudMap,uv).r*.80+texture2D(cloudMap,uv*2.3+vec2(.3,.1)).r*.20;",
        "float bank=smoothstep(.47,.77,n)*smoothstep(.02,.18,h)*(1.-smoothstep(.81,1.,h));",
        "sky=mix(sky,cloud*(.81+.24*n),bank*.9);",
        "float s=max(0.,dot(dir,normalize(vec3(-.76,.48,.34))));",
        "sky+=vec3(.32,.20,.085)*pow(s,18.)+vec3(.9,.77,.49)*smoothstep(.9993,.9997,s);",
        "gl_FragColor=vec4(sky,1.);", "#include <tonemapping_fragment>", "#include <colorspace_fragment>", "}"
      ].join("\n")
    });
    const sky = new world.T.Mesh(new world.T.SphereGeometry(1, 32, 16), skyMat);
    world.skyDome = sky;
    sky.frustumCulled = false; sky.renderOrder = -1000; world.layer.add(sky);
    const hemi = new world.T.HemisphereLight(0xd3e8f0, 0x8b876d, 1.15);
    const sun = new world.T.DirectionalLight(0xffe4b7, 2.43);
    world.sunLight = sun;
    sun.position.set(-61, 62, 34); sun.target.position.set(0, 1, -8);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {left: -84, right: 84, top: 79, bottom: -80, near: .2, far: 233});
    sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.00018; sun.shadow.normalBias = .047;
    world.scene.add(hemi, sun, sun.target);
    // Eroded rock spurs rise north of the reserve. The southern approach stays over open water.
    for (let band = 0; band < 3; band++) {
      const p = [], c = [], ix = [], uv = [], count = 268, rows = 17;
      const base = new world.T.Color(["#849b97", "#597c70", "#466b50"][band]);
      const rockTint = new world.T.Color(["#a2ada3", "#899a87", "#919479"][band]), tint = new world.T.Color();
      for (let i = 0; i <= count; i++) {
        const t = world.mix(-2.05, 1.98, i / count), taper = world.smooth(1.94, 1.32, Math.abs(t));
        const ridge = 336 - band * 42 + 88 * world.smooth(-.37, -.91, t) + 18 * Math.sin(t * 3.6 + band) + 6.3 * Math.sin(t * 13 - band);
        const summit = Math.exp(-((t + .41 - band * .085) ** 2) / .037) * (54 - band * 7)
          + Math.exp(-((t - .83 + band * .15) ** 2) / .063) * (44 - band * 7)
          + Math.exp(-((t + 1.28 - band * .06) ** 2) / .076) * 28;
        const broken = 14 * world.noise(t * 8 + 16, band + .46) + 5.4 * world.noise(t * 37, band + 12);
        const peak = (15 + summit + broken + 7 * Math.sin(t * 9 - band)) * taper * 1.38;
        for (let r = 0; r <= rows; r++) {
          const u = r / rows, spur = Math.sin(t * 25 + u * 2 + Math.sin(t * 5 + band) * 2);
          const rad = ridge - (1 - u) * (56 - band * 5) + spur * Math.sin(Math.PI * u) * 5.1;
          const x = Math.sin(t) * rad, z = -Math.cos(t) * rad;
          const notch = world.noise(t * 35 + 14 + u * 1.8, u * 2.8 + band);
          const folds = Math.sin(t * 29 + u * 3 + Math.sin(t * 6 - u * 4)) * .5 + .5;
          const rise = u < .81 ? (u / .81) ** .98 : world.mix(1, .34, (u - .81) / .19);
          const hill = peak * rise * (.72 + .23 * notch + .14 * folds) - Math.sin(u * Math.PI) * peak * (.15 + .25 * (1 - notch));
          const y = -3.2 + hill + 4.6 * (world.noise(x * .095, z * .095) - .5) * taper * rise;
          p.push(x, y, z);
          uv.push(x * .028 + z * .013, (y * .044 - z * .011) + folds * .15);
          const exposed = world.smooth(.42, .82, u) * world.smooth(.33, .77, notch + folds * .2);
          tint.copy(base).lerp(rockTint, exposed * .78);
          tint.multiplyScalar(.73 + .20 * notch + .20 * folds + .13 * world.noise(x * .21, z * .21));
          c.push(tint.r, tint.g, tint.b);
        }
        if (i < count) for (let k = 0; k < rows; k++) {
          const a = i * (rows + 1) + k, b = a + rows + 1;
          ix.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
      const geom = new world.T.BufferGeometry();
      geom.setAttribute("position", new world.T.Float32BufferAttribute(p, 3));
      geom.setAttribute("uv", new world.T.Float32BufferAttribute(uv, 2));
      geom.setAttribute("color", new world.T.Float32BufferAttribute(c, 3)); geom.setIndex(ix); geom.computeVertexNormals();
      const horizon=new world.T.Mesh(geom,new world.T.MeshLambertMaterial({map:world.cliffGrain,vertexColors:true,side:world.T.DoubleSide}));
      world.backdrop.push(horizon);world.layer.add(horizon);
    }
    const seaMat = new world.T.ShaderMaterial({
      side: world.T.DoubleSide, transparent:true,
      uniforms: {anchor:{value:world.terrain.watershed.anchorX},clock: world.waterUniform, fogColor: {value: world.scene.fog.color}, waveNoise: {value: skyNoise},
        waterDeep: {value: new world.T.Color("#326c70")}, waterLight: {value: new world.T.Color("#94b6a9")}},
      vertexShader: [
        "uniform float anchor; varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.);",
        "p.y+=.88*(1.-smoothstep(-43.,68.,p.z))*(1.-smoothstep(38.,67.,abs(p.x-anchor)))*smoothstep(-93.,-80.,p.z);vWorld=p.xyz;",
        "gl_Position=projectionMatrix*viewMatrix*p;}"
      ].join("\n"),
      fragmentShader: [
        "varying vec3 vWorld; uniform float anchor; uniform float clock; uniform sampler2D waveNoise; uniform vec3 fogColor,waterDeep,waterLight;",
        "void main(){vec2 p=vWorld.xz;float dist=distance(vWorld,cameraPosition);",
        "float slow=texture2D(waveNoise,p*.013+clock*.0015).r;",
        "vec2 uv=p*vec2(.043,.085)+vec2(slow*.16,clock*.009);",
        "float wave=texture2D(waveNoise,uv).r;float w=wave*.67+texture2D(waveNoise,uv*1.96-clock*.0027).r*.33;",
        "vec3 eye=normalize(cameraPosition-vWorld);float fres=pow(1.-max(0.,eye.y),3.);",
        "vec3 color=mix(waterDeep,waterLight,.12+.29*fres+.30*slow+.16*w);",
        "float fresh=(1.-smoothstep(12.,59.,abs(p.x-anchor)))*(1.-smoothstep(-32.,64.,p.y))*smoothstep(-93.,-78.,p.y);",
        "color=mix(color,color*vec3(.85,1.07,.85),fresh);",
        "float ripple=sin(p.y*7.+w*10.+clock*.75);",
        "color+=vec3(.16,.17,.135)*pow(max(0.,ripple),6.)*smoothstep(.59,.78,w)*(1.-smoothstep(15.,80.,dist));",
        "if(!gl_FrontFacing){float glint=pow(.5+.5*sin(p.x*1.2+p.y*.83+w*14.+clock*.65),9.);",
        "color=mix(vec3(.08,.40,.44),vec3(.45,.75,.66),w*.70+glint*.30);}",
        "float f=1.-exp(-(gl_FrontFacing?.000055:.0009)*dist*dist);",
        "float alpha=gl_FrontFacing?mix(.48,1.,smoothstep(3.,9.,distance(p,vec2(23.5,73.)))):1.;",
        // A near bank is clear enough to recognize a swimmer; grazing angles retain the surface reflection.
        "float inlet=(1.-smoothstep(44.,62.,abs(p.x-anchor)))*smoothstep(-91.,-78.,p.y)*(1.-smoothstep(71.,88.,p.y));",
        "if(gl_FrontFacing)alpha=mix(alpha,.27+.30*fres,inlet*(1.-smoothstep(25.,58.,dist)));",
        "gl_FragColor=vec4(mix(color,fogColor,min(.98,f)),alpha);",
        "#include <tonemapping_fragment>", "#include <colorspace_fragment>", "}"
      ].join("\n")
    });
    const water = new world.T.Mesh(new world.T.PlaneGeometry(610, 610, 100, 100), seaMat);
    world.sea=water;water.rotation.x = -Math.PI / 2; water.position.y = world.waterY; world.layer.add(water);
  }

  function underwater(yes) {
    if (world.submerged===yes) return;
    world.submerged=yes;
    world.skyDome.visible=!yes;
    for(const mesh of world.backdrop) mesh.visible=!yes;
    world.scene.background.set(yes?"#458a91":"#bacfc2");
    world.scene.fog.color.set(yes?"#458a91":"#bbcbbc");
    world.scene.fog.density=yes?.033:.0102;
  }

  function animate(time) {
    world.waterUniform.value = time;
    const camera = world.scene.children.find(child => child.isPerspectiveCamera);
    if(camera)for(const mesh of world.backdrop)mesh.position.set(camera.position.x,0,camera.position.z);
    if (camera && camera.position.y < 28) {
      const x = Math.round(camera.position.x / 12) * 12, z = Math.round(camera.position.z / 12) * 12;
      if (world.sunLight.target.position.x !== x || world.sunLight.target.position.z !== z) {
        world.sunLight.target.position.set(x, 1, z); world.sunLight.position.set(x - 61, 62, z + 42);
      }
    }
    for (const mist of world.dynamicGroups) mist.mesh.position.y = mist.y + .09 * Math.sin(time * .7 + mist.phase);
  }
  return {atmosphere, underwater, animate};
};
