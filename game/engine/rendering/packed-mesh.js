/* Offline art for Tylosaurus and Atlantic Explorer. See CREDITS.md. */
(() => {
  "use strict";
  const I=window.DinoIsland, cache=new Map();
  const decode=(Type,base64)=>new Type(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer);
  function surface(T,key){
    if(cache.has(key))return cache.get(key);
    const source=I.oceanArchive[key], geometry=new T.BufferGeometry();
    const materials=source.textures.map((image,i)=>{
      const map=new T.TextureLoader().load(image);
      map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;
      const glass=source.parts.some(p=>p.texture===i && p.glass);
      return new T.MeshStandardMaterial({map,roughness:glass?.18:.78,metalness:glass?.16:.04,
        transparent:glass,opacity:glass?.50:1,depthWrite:!glass});
    });
    const p=[],n=[],uv=[],weights=[],joints=[],indices=[];
    for(let i=0;i<materials.length;i++){
      const start=indices.length;
      for(const part of source.parts.filter(part=>part.texture===i)){
        const base=p.length/3;
        for(const v of decode(Float32Array,part.p))p.push(v);
        for(const v of decode(Int8Array,part.n))n.push(v);
        for(const v of decode(Float32Array,part.uv))uv.push(v);
        for(const v of decode(Uint16Array,part.i))indices.push(base+v);
        if(part.j){
          for(const v of decode(Uint8Array,part.j))joints.push(v);
          for(const v of decode(Uint8Array,part.w))weights.push(v);
        }
      }
      geometry.addGroup(start,indices.length-start,i);
    }
    geometry.setAttribute("position",new T.Float32BufferAttribute(p,3));
    geometry.setAttribute("normal",new T.Int8BufferAttribute(n,3,true));
    geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    if(joints.length){
      geometry.setAttribute("skinIndex",new T.Uint8BufferAttribute(joints,4));
      geometry.setAttribute("skinWeight",new T.Uint8BufferAttribute(weights,4,true));
    }
    geometry.setIndex(indices);geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const asset={geometry,materials};cache.set(key,asset);return asset;
  }
  function center(T,mesh,length) {
    const b=mesh.geometry.boundingBox,s=length/(b.max.z-b.min.z);
    const root=new T.Group();root.add(mesh);root.scale.setScalar(s);
    root.position.copy(b.getCenter(new T.Vector3())).multiplyScalar(-s);
    return root;
  }
  I.packedSurface = surface;
  I.centerPackedMesh = center;
  I.decodePackedArray = decode;
})();
