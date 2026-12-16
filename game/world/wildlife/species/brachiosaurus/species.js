window.DinoIsland.speciesArt.brachio = "game/world/wildlife/species/brachiosaurus/model.js";
window.DinoIsland.originalSpecies("brachio", "Brachiosaurus", "B", false, "valley", .83, 1.63, 12, .40, 4.25, 1.58, 16.1, "brachio");
window.DinoIsland.originalBuilds.brachio = {
    eyeShell:{center:[.4303,10.9409,6.6584],midline:.2798,radius:.057,iris:0xf1af43,lid:0x866042},
    display:[.57,.13,.116],dapple:true,
    supports:{
      // Undo the slope baked into this particular packed mesh. The four
      // lowest pad points originally differed by over 90 cm on flat ground.
      adjust(v){v.y+=.254*v.x-.168*v.z-.22;v.x+=.40-.137*v.y;},
      hind:[[.90,3.65,-.58],[.97,1.92,-.35],[.95,.85,-.56],[.95,.29,-.49]],
      fore:[[.93,4.08,1.72],[1.21,2.06,1.48],[1,.91,1.72],[1,.31,1.90]],
      kneel:.30,brace:.12
    },
      outline: [[-8.55,2.06,.028,.031],[-7.56,2.16,.10,.13],[-6.22,2.45,.19,.23],[-5.01,2.84,.31,.39],[-3.84,3.31,.51,.59],[-2.71,3.64,.87,.92],[-1.57,3.92,1.26,1.40],[-.30,4.01,1.49,1.70],[.90,4.25,1.52,1.81],[1.90,4.63,1.33,1.68],[2.67,5.18,1.01,1.36],[3.16,5.93,.73,.92],[3.59,7.12,.57,.66],[3.97,8.43,.44,.52],[4.36,9.64,.355,.435],[4.85,10.65,.30,.36],[5.43,11.33,.28,.32],[5.96,11.64,.255,.30],[6.27,11.68,.24,.26]],
      skull: [5.94,11.64,1.0,.315,.35], hip: [-1.56,3.9,.94], fore: [1.76,4.67,1.02],
      tail: [-2.48,-4.49,-6.65], neck: 2.55, stride: 2.8, width: 1.52,
      hideStyle: {patches:.82,contrast:.94,stripes:4.4},
      pigments: [0xffdaa0,0xc48a51,0x885a42,0x483c38,0xffce82], bands: 8.3
    };
window.DinoIsland.defenseBearings.brachio = Math.PI;
