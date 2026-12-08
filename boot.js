(() => {
  "use strict";
  const el = id => document.getElementById(id);
  function fail(message) {
    document.body.dataset.phase = "error";
    for (const panel of ["loading","title","flight","field","encounter","result","relay","menu","over","title-foot","board","flight-instruments","field-home"]) el(panel).hidden = true;
    el("error-message").textContent = message;
    el("error").hidden = false;
    el("retry").onclick = () => location.reload();
  }
  try {
    const T = window.FlightThree;
    if (!T) throw Error("The local Three.js file is missing. Keep the vendor folder alongside index.html and try again.");
    const renderer = new T.WebGLRenderer({canvas:el("view"), antialias:true, alpha:false, powerPreference:"high-performance"});
    renderer.shadowMap.type=T.PCFShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(63, 1, 0.055, 760);
    scene.background = new T.Color(0xa5c4bf);
    scene.add(camera);
    let quality = "standard";
    function size() {
      const w = window.innerWidth, h = window.innerHeight;
      const ratio = DinoIsland.settings.quality[quality];
      renderer.shadowMap.enabled=quality!=="low";
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === "low" ? 1 : 1.5) * (quality === "low" ? ratio : quality === "high" ? 1 : 0.94));
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.updateProjectionMatrix();
    }
    size();
    window.addEventListener("resize", size);
    renderer.render(scene,camera);
    el("view").addEventListener("webglcontextlost", event => {
      event.preventDefault();
      fail("The browser lost its 3D graphics connection. Choose Retry to open the park again.");
    });
    if (!window.DinoIsland.start) throw Error("The local game scripts are missing.");
    window.DinoIsland.start(T,renderer,scene,camera,value=>{quality=value;size();});
    el("view").dataset.renderer = T.REVISION;
  } catch (error) {
    console.error(error);
    const detail = String(error.message || error);
    fail(/WebGL|GL context/i.test(detail)
      ? "This park needs WebGL 2. Open it in Chrome or Edge with graphics acceleration enabled, then choose Retry."
      : "The park could not finish loading. Keep its playable files together. " + detail);
  }
})();
