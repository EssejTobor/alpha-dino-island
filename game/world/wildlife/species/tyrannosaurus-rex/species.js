window.DinoIsland.speciesArt.rex = "game/world/wildlife/species/tyrannosaurus-rex/model.js";
window.DinoIsland.originalSpecies("rex", "Tyrannosaurus rex", "T", true, "plaza", 1.55, 3.45, 14, .72, 3.0, 1.02, 11.0, "rex");
window.DinoIsland.originalBuilds.rex = {
    eyeShell:{center:[.1998,4.1932,4.1865],radius:.056,iris:0xf1a742,lid:0x846348},display:[.93,.088,.13],
    supports:{
      // The first two rows of teeth in the packaged mesh have 1,100 vertices each.
      head:{base:[0,3.82,3.37],hinge:[0,3.77,3.77],lip:z=>3.81-.19*(z-4.15),
        start:3.04,full:3.76,corner:4.31,feather:.046,lowerTeeth:[1100,2200],teethEnd:2200,count:8050},
      hind:[[.55,2.98,-.05],[.60,1.61,.62],[.56,.86,.03],[.72,.14,.42]]
    },
      outline: [[-6.1,2.43,.002,.002],[-5.48,2.49,.086,.105],[-4.6,2.5,.175,.225],[-3.45,2.65,.32,.42],[-2.45,2.83,.48,.61],[-1.55,3.04,.73,.86],[-.75,3.06,.95,1.00],[.15,2.96,1.02,1.09],[1.02,2.89,.94,1.07],[1.72,2.99,.77,.90],[2.23,3.21,.62,.77],[2.64,3.53,.54,.67],[3.05,3.65,.53,.65],[3.38,3.66,.45,.51],[3.65,3.67,.12,.20]],
      skull: [3.07,3.71,1.91,.565,.643], hip: [-.54,2.98,.63], fore: [1.74,2.65,.744],
      tail: [-1.32,-2.85,-4.50], neck: 1.85, stride: 2.3, width: .95,
      hideStyle: {patches:.33,contrast:.84,stripes:5.6,fine:1.37},
      pigments: [0xecd096,0xad6942,0x684437,0x302e2f,0xd49a58], bands: 6.8
    };
