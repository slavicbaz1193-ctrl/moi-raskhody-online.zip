/* Shared encrypted backup format, independent of cloud provider. */
(function(root){
"use strict";
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(password,salt){
 if(typeof password!=="string"||password.length<12)throw Error("Пароль должен содержать не менее 12 символов");
 const material=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
function encodeBytes(bytes){let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}
root.BudgetCrypto={
 async encrypt(raw,password){
 JSON.parse(raw);
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode("moi-raskhody:v1")},await key(password,salt),enc.encode(raw));
 return JSON.stringify({version:1,salt:b64(salt),iv:b64(iv),cipher:encodeBytes(new Uint8Array(cipher))});
 },
 async decrypt(blob,password){
 const x=JSON.parse(blob);if(x.version!==1)throw Error("Неизвестный формат копии");
 const salt=un64(x.salt),iv=un64(x.iv);if(salt.length!==16||iv.length!==12)throw Error("Повреждённая копия");
 const raw=dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:enc.encode("moi-raskhody:v1")},await key(password,salt),un64(x.cipher)));
 JSON.parse(raw);return raw;
 }
};
})(globalThis);
