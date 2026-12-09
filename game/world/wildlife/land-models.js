(() => {
  "use strict";
  const I = window.DinoIsland, original = I.makeCreature, designs = I.landDesigns;
  Object.freeze(I.species);
  I.expansionSpecies = Object.freeze([{"name":"Mosasaurus","kind":"marine reptile","letter":"M","enabled":false}].map(Object.freeze));
  I.makeCreature=function makeCreature(T,key,variant=.5) {
    if (!Object.hasOwn(designs,key)) return original(T,key,variant);
    return I.makeExpeditionCreature(T,key,I.species[key],designs[key],variant);
  };
})();
