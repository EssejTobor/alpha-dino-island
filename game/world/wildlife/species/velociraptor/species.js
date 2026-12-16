window.DinoIsland.speciesArt.raptor = "game/world/wildlife/species/velociraptor/model.js";
window.DinoIsland.originalSpecies("raptor", "Velociraptor", "V", true, "plaza", .91, 3.65, 10, 1.92, .60, .27, 2.05, "raptor");
window.DinoIsland.originalBuilds.raptor = {
    display:[1.77,.18,.12],
    supports:{
      // Four stray vertices in the packaged mesh stretch a sliver off each hand.
      adjust(v,i,count){
        if(count!==23541)return;
        if(i===19549||i===19552)v.set(.220,.442,.316);
        if(i===19563||i===19569)v.set(-.199,.283,.278);
      },
      // Tooth rows are separate, and the entire eye shell follows the skull.
      head:{base:[-.052,.56,.54],hinge:[-.052,.551,.63],lip:z=>.548-.185*(z-.69),
        start:.40,full:.61,corner:.704,feather:.007,lowerTeeth:[0,3842],teethEnd:7684,count:23541},
      hind:[[.086,.56,-.24],[.11,.31,-.245],[.072,.16,-.467],[.083,.036,-.36]],bulk:1.32,
      left:{hind:[[.127,.56,-.21],[.15,.31,-.171],[.172,.16,-.36],[.18,.036,-.24]]}
    },
      outline: [[-1.22,.66,.003,.004],[-1,.65,.018,.022],[-.75,.62,.026,.034],[-.55,.58,.045,.051],[-.33,.57,.073,.083],[-.17,.59,.118,.137],[.01,.585,.145,.165],[.19,.57,.143,.15],[.31,.59,.105,.115],[.38,.71,.065,.085],[.405,.8,.054,.065],[.475,.84,.067,.068],[.52,.84,.045,.042]],
      skull: [.443,.844,.38,.079,.090], hip: [-.095,.56,.094], fore: [.255,.565,.103],
      tail: [-.22,-.59,-.94], neck: .30, stride: .53, width: .15,
      hideStyle: {patches:.13,contrast:.84,stripes:3.95,fine:1.7},
      pigments: [0xffdfad,0xc2763b,0x445e65,0x152f3a,0xffc368], bands: 8
    };
