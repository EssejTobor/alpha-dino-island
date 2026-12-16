// One SQLite image per outing. IndexedDB replaces the whole image atomically.
// The small directory can be listed without reading every animal in every world.
window.DinoIsland.createWorldDatabase = function (validate) {
  "use strict";
  const journal="alpha-dino-island.closing.";
  let ready,queue=Promise.resolve();

  function open(){
    if(!ready)ready=Promise.all([window.initSqlJs(),new Promise((resolve,reject)=>{
      const request=indexedDB.open("alpha-dino-island",1);
      request.onupgradeneeded=()=>{
        request.result.createObjectStore("directory");
        request.result.createObjectStore("images");
      };
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(Error("Close other game windows and try again."));
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();ready=null;};
        resolve(db);
      };
    })]).catch(error=>{ready=null;throw error;});
    return ready;
  }

  function image(SQL,w){
    const db=new SQL.Database();
    try{
      const {residents,...area}=w.wildlife;
      db.run("CREATE TABLE world(id TEXT PRIMARY KEY, seed INTEGER, checkpoint INTEGER, state TEXT)");
      db.run("INSERT INTO world VALUES(?,?,?,?)",
        [w.worldId,w.seed,w.checkpoint,JSON.stringify({...w,wildlife:area})]);
      db.run("CREATE TABLE residents(id TEXT PRIMARY KEY, state TEXT NOT NULL)");
      db.run("INSERT INTO residents SELECT json_extract(value,'$.id'), value FROM json_each(?)",
        [JSON.stringify(residents)]);
      return db.export();
    }finally{db.close();}
  }

  function unpack(SQL,bytes,id){
    if(!bytes)throw Error("World missing");
    const db=new SQL.Database(bytes);
    try{
      const [[state]]=db.exec("SELECT state FROM world WHERE id=?",[id])[0].values;
      const w=JSON.parse(state);
      w.wildlife.residents=(db.exec("SELECT state FROM residents ORDER BY rowid")[0]?.values||[])
        .map(([row])=>JSON.parse(row));
      if(w.worldId!==id)throw Error("World mismatch");
      return validate(w);
    }finally{db.close();}
  }

  // A delete leaves only an ID marker. A second tab or a late pagehide cannot
  // bring the world back. The old image survives any failed transaction.
  function replace(db,id,entry,bytes){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(["directory","images"],"readwrite");
      const directory=tx.objectStore("directory"),images=tx.objectStore("images");
      const current=directory.get(id);
      tx.oncomplete=()=>resolve();
      tx.onabort=()=>reject(tx.error||Error("World changed in another window."));
      current.onsuccess=()=>{
        const old=current.result;
        if(!entry){
          directory.put({deleted:true},id);
          images.delete(id);
        }else if(old?.deleted || old?.checkpoint>=entry.checkpoint){
          tx.abort();
        }else{
          // Renaming changes only the directory. A late save from another tab
          // must keep the name the family chose, including a cleared name.
          if(old)entry.worldName=old.worldName??"";
          directory.put(entry,id);
          images.put(bytes,id);
        }
      };
    });
  }
  function request(result){
    return new Promise((resolve,reject)=>{
      result.onsuccess=()=>resolve(result.result);
      result.onerror=()=>reject(result.error);
    });
  }
  function forgetJournal(id){
    try{localStorage.removeItem(journal+id);}catch{}
  }
  function closing(w){
    // IndexedDB can stop before pagehide commits. Only bridge that last write.
    try{localStorage.setItem(journal+w.worldId,JSON.stringify(w));}catch{}
  }
  async function write(w){
    validate(w);
    const [SQL,db]=await open();
    const {worldId,seed,checkpoint,worldName}=w;
    const updated=Number.isSafeInteger(w.savedAt) && w.savedAt>0 && w.savedAt<=Date.now()?w.savedAt:Date.now();
    await replace(db,worldId,{worldId,seed,checkpoint,worldName,updated},image(SQL,w));
  }
  async function recover(db){
    let keys;
    try{keys=Object.keys(localStorage).filter(k=>k.startsWith(journal));}catch{return;}
    for(const key of keys){
      const id=key.slice(journal.length);
      const current=await request(db.transaction("directory").objectStore("directory").get(id));
      const raw=localStorage.getItem(key);
      if(!raw)continue;
      if(!current?.deleted){
        let w;
        try{w=validate(JSON.parse(raw));}catch{continue;}
        if(w.worldId!==id)continue;
        if(!current || current.checkpoint<w.checkpoint)await write(w);
      }
      if(localStorage.getItem(key)===raw)forgetJournal(id);
    }
  }
  function enqueue(task){
    const pending=queue.then(task);
    queue=pending.catch(()=>{});
    return pending;
  }
  return {
    closing,
    save:w=>enqueue(()=>write(w)),
    list:()=>enqueue(async()=>{
      const [,db]=await open();
      // A full disk can prevent recovery while older worlds remain readable.
      let recoveryFailed=false;
      try{await recover(db);}catch{recoveryFailed=true;}
      const rows=await request(db.transaction("directory").objectStore("directory").getAll());
      return {worlds:rows.filter(w=>!w.deleted).sort((a,b)=>b.updated-a.updated),recoveryFailed};
    }),
    read:id=>enqueue(async()=>{
      const [SQL,db]=await open();
      const tx=db.transaction(["images","directory"]);
      const [bytes,entry]=await Promise.all(["images","directory"].map(store=>request(tx.objectStore(store).get(id))));
      return {...unpack(SQL,bytes,id),worldName:entry.worldName??""};
    }),
    rename:(id,worldName)=>enqueue(async()=>{
      const [,db]=await open();
      return new Promise((resolve,reject)=>{
        const tx=db.transaction("directory","readwrite"),directory=tx.objectStore("directory");
        const current=directory.get(id);
        tx.oncomplete=()=>resolve();
        tx.onabort=()=>reject(tx.error||Error("World missing"));
        current.onsuccess=()=>{
          const entry=current.result;
          if(!entry || entry.deleted)tx.abort();
          else directory.put({...entry,worldName},id);
        };
      });
    }),
    remove:id=>enqueue(async()=>{
      const [,db]=await open();
      await replace(db,id,null);
      forgetJournal(id);
    })
  };
};
