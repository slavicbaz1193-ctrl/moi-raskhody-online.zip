(function(root){
"use strict";
const client_id="09f31780d3714caa9f6bc06cf5cc8e5a";
const redirect_uri="https://oauth.yandex.ru/verification_code";
let pending=null,session=null;
const url64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
root.BudgetYandexAuth={
 async begin(){
 session=null;
 const verifier=url64(crypto.getRandomValues(new Uint8Array(32)));
 const challenge=url64(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier)));
 pending={verifier,expires:Date.now()+600000};
 return "https://oauth.yandex.ru/authorize?"+new URLSearchParams({response_type:"code",client_id,redirect_uri,scope:"cloud_api:disk.app_folder",code_challenge:challenge,code_challenge_method:"S256",force_confirm:"yes"});
 },
 async complete(code){
 if(!pending||Date.now()>pending.expires)throw Error("Начните авторизацию заново");
 const p=pending;pending=null;
 const r=await fetch("https://oauth.yandex.ru/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"authorization_code",client_id,code:String(code).trim(),code_verifier:p.verifier}),redirect:"error",cache:"no-store"});
 if(!r.ok)throw Error("Ошибка авторизации: "+r.status);
 const x=await r.json();if(!x.access_token||!Number.isFinite(Number(x.expires_in)))throw Error("Некорректный ответ OAuth");
 session={token:x.access_token,expires:Date.now()+Number(x.expires_in)*1000};
 return true;
 },
 token(){if(!session||Date.now()>=session.expires)throw Error("Подключите Яндекс Диск заново");return session.token},
 disconnect(){pending=null;session=null}
};
})(globalThis);
