(function(){
const key="ud-budget-v1";
const button=document.createElement("button");button.textContent="☁ Облачные копии";button.style.cssText="position:fixed;right:12px;top:calc(env(safe-area-inset-top) + 8px);z-index:1000;padding:8px;border-radius:10px";
const d=document.createElement("dialog");d.style.cssText="max-width:90vw;width:360px;border-radius:16px;padding:20px;color:CanvasText;background:Canvas";
d.innerHTML='<h3>Яндекс Диск</h3><p>Зашифрованные резервные копии</p><button data-a="connect">Подключить аккаунт</button><p><input data-code placeholder="Код авторизации" autocomplete="off"><button data-a="verify">Подтвердить</button></p><p><input type="password" data-pass placeholder="Пароль шифрования" autocomplete="off"></p><button data-a="backup">Создать копию</button> <button data-a="list">Обновить список</button><p><select data-files></select></p><button data-a="restore">Восстановить</button> <button data-a="disconnect">Отключить</button><p data-status role="status"></p><button data-a="close">Закрыть</button>';
document.body.append(button,d);button.onclick=()=>d.showModal();
const q=s=>d.querySelector(s),status=s=>q("[data-status]").textContent=s;
let busy=false;
d.addEventListener("click",async e=>{
const a=e.target.dataset.a;if(!a||busy)return;
if(a==="close"){q("[data-pass]").value="";d.close();return}
busy=true;
try{
const auth=window.BudgetYandexAuth,api=window.BudgetYandex;
if(a==="connect"){const url=await auth.begin();const link=document.createElement("a");link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Открыть Яндекс OAuth";q("[data-status]").replaceChildren(link);}
if(a==="verify"){await auth.complete(q("[data-code]").value);q("[data-code]").value="";status("Аккаунт подключён")}
if(a==="backup"){const raw=localStorage.getItem(key);if(!raw)throw Error("Нет локальных данных");await api.backup(auth.token(),raw,q("[data-pass]").value);status("Копия сохранена")}
if(a==="list"){const files=await api.list(auth.token());const select=q("[data-files]");select.replaceChildren();for(const f of files.sort((a,b)=>String(b.modified).localeCompare(String(a.modified)))){const o=document.createElement("option");o.value=f.name;o.textContent=f.modified+" — "+f.name.slice(7,15);select.append(o)}status("Копий: "+files.length)}
if(a==="restore"){const raw=await api.download(auth.token(),q("[data-files]").value,q("[data-pass]").value);const blob=new Blob([raw],{type:"application/json"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="budget-recovered.json";link.click();status("Копия расшифрована. Проверьте файл перед импортом.");}
if(a==="disconnect"){auth.disconnect();q("[data-pass]").value="";q("[data-files]").replaceChildren();status("Аккаунт отключён")}
}catch(e){status(e.message||"Ошибка")}finally{busy=false}
});
})();
