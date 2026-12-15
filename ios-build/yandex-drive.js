(function(root){
"use strict";
const base="https://cloud-api.yandex.net/v1/disk/resources";
const clientId="09f31780d3714caa9f6bc06cf5cc8e5a";
function path(name){if(!/^budget-[a-f0-9-]{36}\.json$/.test(name))throw Error("Invalid backup name");return "app:/"+name}
async function request(token,endpoint,params){
 if(!token)throw Error("Authorization required");
 const r=await fetch(base+endpoint+"?"+new URLSearchParams(params),{headers:{Authorization:"OAuth "+token},redirect:"error",cache:"no-store"});
 if(!r.ok)throw Error("Yandex Disk HTTP "+r.status);
 return r.json();
}
function link(x){const u=new URL(x.href);if(u.protocol!=="https:"||!/(^|\.)yandex\.(net|ru|com)$/.test(u.hostname))throw Error("Unexpected transfer host");return u.href}
root.BudgetYandex={
 clientId,
 async backup(token,raw,password){
 const name="budget-"+crypto.randomUUID()+".json";
 const encrypted=await root.BudgetCrypto.encrypt(raw,password);
 const href=link(await request(token,"/upload",{path:path(name),overwrite:"false"}));
 const r=await fetch(href,{method:"PUT",body:encrypted,headers:{"Content-Type":"application/octet-stream"},redirect:"error"});
 if(!r.ok)throw Error("Upload HTTP "+r.status);
 return {name,status:r.status};
 },
 async list(token){
 let offset=0,items=[];
 for(;;){const x=await request(token,"",{path:"app:/",limit:"100",offset:String(offset)});const batch=x._embedded?.items||[];items.push(...batch.filter(f=>f.type==="file"&&/^budget-[a-f0-9-]{36}\.json$/.test(f.name)).map(f=>({name:f.name,modified:f.modified})));if(batch.length<100)break;offset+=batch.length;}
 return items;
 },
 async download(token,name,password){
 const href=link(await request(token,"/download",{path:path(name)}));
 const r=await fetch(href,{cache:"no-store",redirect:"error"});
 if(!r.ok)throw Error("Download HTTP "+r.status);
 return root.BudgetCrypto.decrypt(await r.text(),password);
 }
};
})(globalThis);
