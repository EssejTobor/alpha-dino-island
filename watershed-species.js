/* Shape ratios scale the existing articulated rigs. Dimensions describe the
   stylized game animals; pigments and habitat placement are game design. */
(() => {
  "use strict";
  const I=window.DinoIsland;
  // name, starting anatomy, overall scale, skull breadth, neck reach, colour, habitat, field mark
  I.watershedLand=[
    ["Allosaurus","ceratosaurus",1.35,1.08,1.03,"slate","forest","brow crests"],
    ["Titanosaurus","jobaria",1.22,.89,1.19,"clay","delta","armoured back"],
    ["Pachycephalosaurus","heterodontosaurus",3.05,1.58,.94,"ochre","valley","dome"],
    ["Albertosaurus","giganotosaurus",.76,.80,1.01,"ash","plaza","brow ridges"],
    ["Acrocanthosaurus","giganotosaurus",.92,1.01,1.03,"dusk","valley","raised spine"],
    ["Amargasaurus","apatosaurus",.64,.92,.96,"ember","delta","paired neck spines"],
    ["Therizinosaurus","falcarius",2.31,1.05,.92,"moss","forest","scythe claws"],
    ["Suchomimus","baryonyx",1.18,.77,1.12,"reed","marsh","fish snout"],
    ["Dilophosaurus","ceratosaurus",.89,.82,1.13,"ember","forest","double crest"],
    ["Megalosaurus","rajasaurus",1.05,1.00,1.01,"clay","pass","deep jaw"],
    ["Tarbosaurus","giganotosaurus",.89,1.07,.93,"moss","pass","deep jaw"],
    ["Diabloceratops","wendiceratops",.86,.98,.98,"dusk","valley","horned frill"],
    ["Mapusaurus","giganotosaurus",.97,.84,1.09,"slate","plaza","blade skull"],
    ["Torvosaurus","rajasaurus",1.31,1.19,1.05,"ash","forest","heavy teeth"],
    ["Herrerasaurus","deinonychus",1.59,.99,1.08,"ember","forest","slender jaw"],
    ["Coelophysis","ornithomimus",.62,.70,1.18,"ochre","valley","slender jaw"],
    ["Plateosaurus","falcarius",1.65,1.32,1.42,"clay","forest","high neck"],
    ["Camarasaurus","jobaria",1.07,1.38,.89,"moss","valley","box skull"],
    ["Argentinosaurus","jobaria",1.55,.98,1.16,"ash","plaza","high shoulders"],
    ["Dreadnoughtus","apatosaurus",1.48,1.10,1.03,"ochre","delta","massive trunk"],
    ["Shunosaurus","nigersaurus",1.16,1.05,.94,"slate","delta","tail mace"],
    ["Sauropelta","zuul",1.00,.83,1.12,"ember","forest","shoulder spikes"],
    ["Euoplocephalus","zuul",.89,1.16,.96,"moss","plaza","heavy club"],
    ["Tuojiangosaurus","kentrosaurus",1.21,.95,1.06,"clay","pass","paired blades"],
    ["Miragaia","kentrosaurus",1.05,.83,1.57,"ochre","forest","long neck"],
    ["Chasmosaurus","xenoceratops",1.00,.96,1.04,"reed","delta","tall frill"],
    ["Centrosaurus","wendiceratops",1.01,1.10,1.04,"moss","pass","nasal horn"],
    ["Pentaceratops","xenoceratops",1.22,1.13,1.02,"ember","valley","five horns"],
    ["Protoceratops","xenoceratops",.38,.99,.97,"ochre","pass","short frill"],
    ["Psittacosaurus","heterodontosaurus",1.61,1.33,.96,"moss","forest","parrot beak"],
    ["Ouranosaurus","iguanodon",.91,1.10,1.07,"ember","delta","dorsal sail"],
    ["Muttaburrasaurus","edmontosaurus",.91,.99,1.00,"slate","valley","nasal arch"]
  ];
  // name, group, natural diet, interaction, water type, game length and trunk radius
  I.watershedSwimmers=[
    ["Sarcosuchus","crocodyliform","carnivore","stun","estuary",6.8,.55],
    ["Diplocaulus","amphibian","carnivore","observe","stream",1.9,.24],
    ["Ichthyosaurus","marine reptile","carnivore","observe","ocean",3.6,.38],
    ["Elasmosaurus","marine reptile","carnivore","observe","ocean",9.3,.70],
    ["Liopleurodon","marine reptile","carnivore","stun","ocean",6.6,.71],
    ["Kronosaurus","marine reptile","carnivore","stun","ocean",8.7,.79],
    ["Archelon","marine turtle","omnivore","observe","ocean",4.1,.81],
    ["Leedsichthys","fish","planktivore","observe","ocean",9.8,1.11],
    ["Tylosaurus","marine reptile","carnivore","stun","ocean",9.1,.78]
  ];
})();