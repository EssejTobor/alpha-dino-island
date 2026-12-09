window.DinoIsland.createParkMaterials = function (world) {
  "use strict";
  function texture(width, height, draw, repeat = false) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    draw(ctx, width, height);
    const tex = new world.T.CanvasTexture(canvas);
    tex.colorSpace = world.T.SRGBColorSpace;
    if (repeat) {
      tex.wrapS = tex.wrapT = world.T.RepeatWrapping;
      tex.anisotropy = 4;
    }
    return tex;
  }

  function makeParkMaterials() {
    const stoneGrain = texture(256, 256, (ctx, w, h) => {
      const pixels = ctx.createImageData(w, h);
      const rng = world.random(34);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = (i + j * w) * 4;
        const u = i / w, v = j / h;
        const n = 181 + 40 * rng() + 24 * world.tileNoise(u, v, 7, 85) + 23 * world.tileNoise(u, v, 26, 27);
        pixels.data[k] = n; pixels.data[k + 1] = n; pixels.data[k + 2] = n - 3; pixels.data[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
      for (let i = 0; i < 2300; i++) {
        const x = rng() * w, y = rng() * h, size = .4 + rng() ** 2 * 2;
        ctx.fillStyle = i % 2 ? "rgba(45,45,34,.2)" : "rgba(255,252,220,.5)";
        ctx.beginPath(); ctx.ellipse(x, y, size * 1.6, size * .65, rng() * 3, 0, world.TAU); ctx.fill();
      }
    }, true);
    const cliffGrain = texture(256, 256, (ctx, w, h) => {
      const im = ctx.createImageData(w, h), rng = world.random(108);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h, broad = world.tileNoise(u, v, 5, 84);
        const fault = world.tileNoise(u + broad * .065, v + broad * .05, 13, 47);
        const chip = world.tileNoise(u, v, 28, 66), moss = world.smooth(.51, .76, broad + chip * .09);
        const seam = (1 - world.smooth(.014, .060, Math.abs(fault - .48))) * 40;
        const lit = 124 + 70 * broad + 51 * chip + 16 * rng() - seam, k = (y * w + x) * 4;
        im.data[k] = lit + 9 * (1 - moss); im.data[k + 1] = lit + 8 * moss;
        im.data[k + 2] = lit - 9 * moss; im.data[k + 3] = 255;
      }
      ctx.putImageData(im, 0, 0);
    }, true);
    const barkMap = texture(96, 256, (ctx, w, h) => {
      const rng = world.random(91);
      ctx.fillStyle = "#c5c2b3"; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const x = rng() * w, y = rng() * h;
        ctx.fillStyle = i % 3 ? "rgba(55,62,44,.27)" : "rgba(245,248,201,.53)";
        ctx.fillRect(x, y, .5 + rng() * 2, 2 + rng() * 24);
      }
      for (let y = 0; y < h; y += 14) {
        ctx.strokeStyle = "rgba(66,60,40,.36)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(w / 2, y + 4, w, y); ctx.stroke();
      }
    }, true);
    const surface = new world.T.MeshLambertMaterial({color: 0xffffff});
    const rough = new world.T.MeshLambertMaterial({color: 0xffffff, map: stoneGrain});
    const mineral = new world.T.MeshLambertMaterial({color: 0xffffff, map: cliffGrain});
    const bark = new world.T.MeshLambertMaterial({color: 0xffffff, map: barkMap});
    const leafSkin = texture(96, 192, (ctx, w, h) => {
      const pixels = ctx.createImageData(w, h), rng = world.random(628);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const u = i / w, v = j / h, s = Math.abs(u - .5) * 2;
        const veins = Math.sin((v + s * .145 + Math.sin(s * 4.5) * .02) * 124);
        const mid = Math.exp(-s * s * 1250), side = world.smooth(.71, 1, veins);
        const light = 182 + 43 * (1 - s) + 15 * side + 30 * mid + 12 * rng() + 11 * world.tileNoise(u, v, 7, 10);
        const k = (i + j * w) * 4;
        pixels.data[k] = light; pixels.data[k + 1] = light + 5; pixels.data[k + 2] = light - 7; pixels.data[k + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    });
    const leaf = new world.T.MeshPhongMaterial({color: 0xffffff, map: leafSkin, vertexColors: true, side: world.T.DoubleSide,
      specular: 0x31452c, shininess: 17});
    const lamp = new world.T.MeshBasicMaterial({color: 0xffc06c});
    const solidGeo = {
      box: new world.T.BoxGeometry(1, 1, 1),
      cylinder: new world.T.CylinderGeometry(1, 1, 1, 12),
      trunk: new world.T.CylinderGeometry(.68, 1, 1, 9),
      fine: new world.T.CylinderGeometry(.8, 1, 1, 6),
      thin: new world.T.CylinderGeometry(.85, 1, 1, 4),
      rock: new world.T.SphereGeometry(1, 12, 8),
      plane: new world.T.PlaneGeometry(1, 1)
    };
    const rockPos = solidGeo.rock.attributes.position;
    for (let i = 0; i < rockPos.count; i++) {
      const x = rockPos.getX(i), y = rockPos.getY(i), z = rockPos.getZ(i);
      const scale = .82 + .31 * world.noise(3.2 + x * 4 + y, 4 + z * 5 + y);
      rockPos.setXYZ(i, x * scale, world.clamp(y * scale, -.77, .79) + .065 * x, z * scale);
    }
    solidGeo.rock.computeVertexNormals();
    return {stoneGrain, cliffGrain, surface, rough, mineral, bark, leaf, lamp, solidGeo};
  }
  return {texture, makeParkMaterials};
};
