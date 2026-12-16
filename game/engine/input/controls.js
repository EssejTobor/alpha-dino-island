window.DinoIsland.createControls = function (game) {
  "use strict";
  function clearInput(){game.input.walk=false;game.input.x=0;game.input.y=0;game.liftHeld=false;game.shiftKeys.clear();game.dive.clearInput();}

  function connectInput() {
    const canvas=game.$("view");
    canvas.addEventListener("pointermove",event=>{
      if((game.r.phase!=="explore" && game.r.phase!=="piloting" && game.r.phase!=="submarine") || event.pointerType==="touch") return;
      game.input.x=game.clamp(event.clientX/innerWidth*2-1,-1,1);game.input.y=game.clamp(event.clientY/innerHeight*2-1,-1,1);
    });
    canvas.addEventListener("mousedown",event=>{
      if(game.r.phase!=="explore" && game.r.phase!=="piloting" && game.r.phase!=="submarine") return;
      if(event.button===0){event.preventDefault();game.input.walk=true;}
      if(event.button===2){event.preventDefault();game.fire();}
    });
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    window.addEventListener("mouseup",e=>{if(e.button===0) game.input.walk=false;});
    for(const name of ["pointerleave","pointercancel","lostpointercapture"]) canvas.addEventListener(name,clearInput);
    window.addEventListener("resize",clearInput);
    window.addEventListener("blur",()=>{clearInput();game.held.clear();game.pause();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden){clearInput();game.held.clear();game.pause();}});
    window.addEventListener("keyup",e=>{const code=e.code||e.key;game.held.delete(code);game.shiftKeys.delete(code);if(e.key===" ") game.liftHeld=false;});
    // Only a deliberate letter key changes this one-character field. Suppress native
    // paste, formatting and repeated insertion after the key handler has normalized it.
    game.$("answer").addEventListener("beforeinput",e=>e.preventDefault());
    window.addEventListener("keydown",event=>{
      if(game.r.phase==="editor") return;
      const k=event.key,code=event.code||k,focus=document.activeElement;
      if(k==="Shift"){
        if((game.r.phase==="explore" || game.r.phase==="piloting" || game.r.phase==="submarine") && !event.repeat) game.shiftKeys.add(code);
        return;
      }
      if(event.ctrlKey||event.altKey||event.metaKey) return;
      if(game.r.phase==="explore" && k===" "){
        event.preventDefault();
        if(!event.repeat)game.jump();
        return;
      }
      if(game.r.phase==="explore" && k.toLowerCase()==="h"){
        event.preventDefault();
        if(!event.repeat)game.returnToHelicopter();
        return;
      }
      if(game.r.phase==="explore" && k.toLowerCase()==="e" && !game.$("open-studio").hidden){
        event.preventDefault();
        if(!event.repeat)game.$("open-studio").click();
        return;
      }
      if((game.r.phase==="piloting" || game.r.phase==="submarine") && (k===" " || k.toLowerCase()==="l")){
        event.preventDefault();if(event.repeat || game.held.has(code)) return;
        game.held.add(code);if(k===" ") game.liftHeld=true;else if(game.dive.active) game.dockSub();else game.requestLanding();return;
      }
      if(k==="Tab"){
        const panel={paused:"menu",question:"encounter",relay:"relay",over:"over"}[game.r.phase];
        if(panel){
          const fields=Array.from(game.$(panel).querySelectorAll('button:not([disabled]),select,input,[tabindex="0"]')).filter(e=>e.offsetParent!==null);
          if(game.r.phase==="question"||game.r.phase==="relay") fields.push(game.$("pause"));
          const edge=event.shiftKey?0:fields.length-1;
          if(fields.length && ((focus===fields[edge])||!fields.includes(focus))){event.preventDefault();fields[event.shiftKey?fields.length-1:0].focus();}
        }
        return;
      }
      const learning=game.r.phase==="question"||game.r.phase==="relay";
      if(!learning && !["Escape","Enter"," "].includes(k)) return;
      if(event.repeat || game.held.has(code)){event.preventDefault();return;}
      game.held.add(code);
      if(k==="Escape"){event.preventDefault();if(game.r.phase==="paused") game.resume();else game.pause();return;}
      if(!learning) return;
      if(k===" "){
        event.preventDefault();return;
      }
      if(k==="Enter"){
        event.preventDefault();
        if(focus?.tagName==="BUTTON" && focus!==game.$("ok")) focus.click();else if(game.r.phase==="relay" && !game.r.relay.answer && game.r.relay.message) game.continueExploring();else game.submit();
        return;
      }
      const value=k==="Delete"||k==="Backspace"?"":/^[a-z]$/i.test(k)?k.toUpperCase():null;
      if(value===null) return;
      event.preventDefault();
      if(game.r.phase==="question") game.r.encounter.answer=value;else game.r.relay.answer=value;
      game.ui.answer(value);game.$("answer").focus({preventScroll:true});
    });
  }
  return {clearInput, connectInput};
};
