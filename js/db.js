// One IndexedDB record holds the whole app state, so every save is atomic.
const DB = {
  open() { return this.p ||= new Promise((res,rej)=>{ const r=indexedDB.open('donext',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); },
  async get(key='state') { const db=await this.open(); return new Promise((res,rej)=>{ const r=db.transaction('kv').objectStore('kv').get(key); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); },
  async set(v,key='state') { const db=await this.open(); return new Promise((res,rej)=>{ const tx=db.transaction('kv','readwrite'); tx.objectStore('kv').put(v,key); tx.oncomplete=()=>res(); tx.onerror=tx.onabort=()=>rej(tx.error); }); }
};
