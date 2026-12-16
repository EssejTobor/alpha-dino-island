window.DinoIsland.speciesArt.styracosaurus = "game/world/wildlife/species/styracosaurus/model.js";
window.DinoIsland.addLandSpecies(true, "Styracosaurus","frill","six long spikes","valley",false,
    [2.15,1.54,.72,.79,2.22,1.46,1.97,1.47,.93,.33,.27,.65],"moss",.92,2.24,.96,
    // A low belly and deep beak limit the crouch. Jaw offset is in metres
    // below the head pivot and kneelDrop is a fraction of standing hip height.
    {
    supports:{
      hind:[[.34,1.34,-.09],[.36,.70,.05],[.34,.35,-.22],[.35,.12,-.04]],
      fore:[[.33,1.19,1.16],[.40,.65,1.03],[.34,.32,1.37],[.34,.12,1.55]],bulk:1.28,
      left:{hind:[[.34,1.34,-.04],[.36,.70,.22],[.34,.35,.06],[.35,.12,.30]]}
    },
    accent:0xbc8461,habit:"present",jawOffset:1.13,kneelDrop:.145});
