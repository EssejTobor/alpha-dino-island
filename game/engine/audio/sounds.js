(() => {
  "use strict";
  const clamp = window.DinoIsland.geometryMath.clamp;
  function makeAudio() {
    let ctx, master, rotorBus, wind, noise, muted = false, suspended = false;
    let desiredRotor = 0, lastRotor = -1, serial = 0;
    const distant = [];
    function volume() {
      if (master) master.gain.setTargetAtTime(muted || suspended ? 0 : 0.54, ctx.currentTime, 0.035);
    }
    function rotorLevel(level) {
      desiredRotor = clamp(level, 0, 1);
      if (!rotorBus || (Math.abs(lastRotor - desiredRotor) < 0.02 && desiredRotor !== 0)) return;
      if (lastRotor === desiredRotor) return;
      lastRotor = desiredRotor;
      rotorBus.gain.setTargetAtTime(desiredRotor * 0.42, ctx.currentTime, 0.13);
      wind.gain.setTargetAtTime(0.048 + desiredRotor * 0.021, ctx.currentTime, 0.45);
    }
    function disconnectAfter(source, nodes) {
      source.onended = () => { source.disconnect(); for (const node of nodes) node.disconnect(); };
    }
    function unlock() {
      try {
        if (!ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          ctx = new Context();
          master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
          rotorBus = ctx.createGain(); rotorBus.gain.value = 0; rotorBus.connect(master);
          wind = ctx.createGain(); wind.gain.value = 0.048; wind.connect(master);
          // Decode once. A missing or unsupported clip must leave other sounds working.
          for (const encoded of window.DinoIsland.distantCalls || []) {
            const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
            ctx.decodeAudioData(bytes.buffer).then(buffer => distant.push(buffer)).catch(() => {});
          }
          noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
          const samples = noise.getChannelData(0);
          let random = 319, last = 0;
          for (let i = 0; i < samples.length; i++) {
            random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
            const white = random / 2147483648 - 1;
            last = 0.91 * last + 0.09 * white;
            samples[i] = 0.37 * white + 1.8 * last;
          }
          const bed = ctx.createBufferSource(), surf = ctx.createBiquadFilter();
          bed.buffer = noise; bed.loop = true;
          surf.type = "lowpass"; surf.frequency.value = 1150; surf.Q.value = 0.35;
          bed.connect(surf); surf.connect(wind); bed.start();
          const rotorNoise = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
          rotorNoise.buffer = noise; rotorNoise.loop = true;
          filter.type = "lowpass"; filter.frequency.value = 560; filter.Q.value = 0.75;
          const chop = ctx.createGain(); chop.gain.value = 0.46;
          const bladePass = ctx.createOscillator(), depth = ctx.createGain();
          depth.gain.value = 0.37; bladePass.frequency.value = 18.8;
          bladePass.connect(depth); depth.connect(chop.gain);
          rotorNoise.connect(filter); filter.connect(chop); chop.connect(rotorBus);
          rotorNoise.start(0, 1.73); bladePass.start();
          const motor = ctx.createOscillator(), motorLevel = ctx.createGain();
          motor.type = "triangle"; motor.frequency.value = 76; motorLevel.gain.value = 0.16;
          motor.connect(motorLevel); motorLevel.connect(rotorBus); motor.start();
          rotorLevel(desiredRotor);
        }
        volume();
        if (ctx.state === "suspended") {
          const result = ctx.resume();
          if (result && typeof result.catch === "function") result.catch(() => {});
        }
      } catch {
        // Browsers and managed profiles may decline both construction and resume.
        master = rotorBus = wind = null;
      }
    }
    function route(output, pan, nodes) {
      if (typeof ctx.createStereoPanner === "function" && pan) {
        const stereo = ctx.createStereoPanner(); stereo.pan.value = clamp(pan, -0.83, 0.83);
        output.connect(stereo); stereo.connect(master); nodes.push(stereo);
      } else output.connect(master);
    }
    function tone(startHz, endHz, duration, level, wave = "sine", delay = 0, pan = 0) {
      const source = ctx.createOscillator(), envelope = ctx.createGain(), now = ctx.currentTime + delay;
      source.type = wave;
      source.frequency.setValueAtTime(startHz, now);
      source.frequency.exponentialRampToValueAtTime(endHz, now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + Math.min(0.033, duration / 3));
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(envelope); const nodes = [envelope]; route(envelope, pan, nodes);
      disconnectAfter(source, nodes);
      source.start(now); source.stop(now + duration + 0.02);
    }
    function rustle(startHz, endHz, duration, level, pan = 0) {
      const source = ctx.createBufferSource(), envelope = ctx.createGain(), filter = ctx.createBiquadFilter();
      const now = ctx.currentTime;
      source.buffer = noise;
      filter.type = "lowpass"; filter.Q.value = 0.63;
      filter.frequency.setValueAtTime(startHz, now);
      filter.frequency.exponentialRampToValueAtTime(endHz, now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + 0.024);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter); filter.connect(envelope);
      const nodes = [filter, envelope]; route(envelope, pan, nodes);
      disconnectAfter(source, nodes);
      source.start(now, (serial++ * 0.177) % 1.8, duration);
    }
    function sound(kind, pan = 0) {
      if (!master || muted || suspended || ctx.state !== "running") return;
      try {
        switch (kind) {
          case "distant-call": {
            if (!distant.length) break;
            const source = ctx.createBufferSource(), level = ctx.createGain();
            source.buffer = distant[Math.floor(Math.random() * distant.length)];
            source.playbackRate.value = 0.94 + Math.random() * 0.1;
            level.gain.value = 0.12 + Math.random() * 0.035;
            source.connect(level);
            const nodes = [level];
            route(level, Math.random() * 0.9 - 0.45, nodes);
            disconnectAfter(source, nodes);
            source.start();
            break;
          }
          case "shot":
            tone(285, 885, 0.29, 0.13, "sine");
            tone(570, 1270, 0.21, 0.033, "triangle", 0.025);
            break;
          case "charm": case "pickup": case "relay": {
            const root = kind === "charm" ? 330 : kind === "pickup" ? 392 : 440;
            tone(root, root * 1.004, 0.57, 0.115, "sine", 0, pan);
            tone(root * 1.5, root * 1.498, 0.71, 0.092, "sine", 0.12, pan);
            if (kind === "charm") tone(root * 2, root * 1.998, 0.76, 0.072, "sine", 0.25, pan);
            break;
          }
          case "bite":
            rustle(940, 210, 0.34, 0.38, pan); tone(125, 65, 0.45, 0.11, "triangle", 0, pan);
            break;
          case "wrong": tone(313, 246, 0.29, 0.075, "sine"); break;
          case "step":
            rustle(1150, 210, 0.17, 0.24, pan); tone(88, 51, 0.12, 0.075);
            break;
          case "call":
            rustle(510, 240, 0.68, 0.20, pan);
            tone(118, 77, 0.85, 0.091, "triangle", 0, pan);
            tone(167, 99, 0.58, 0.049, "triangle", 0.13, pan);
            break;
          case "bird":
            tone(1030, 1690, 0.15, 0.033, "sine", 0, pan);
            tone(1570, 1120, 0.21, 0.024, "sine", 0.20, pan);
            break;
        }
      } catch { /* Audio cannot interrupt an expedition. */ }
    }
    return {
      unlock, sound, rotorLevel,
      setMuted(value) { muted = !!value; volume(); },
      suspend(value) { suspended = !!value; volume(); }
    };
  }
  window.DinoIsland.makeAudio = makeAudio;
})();
