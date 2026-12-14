(function(){
const root=document.documentElement, button=document.getElementById('theme-btn');
if(!button)return;
const select=document.createElement('select');
select.id='ios-theme';select.setAttribute('aria-label','Оформление приложения');
for(const [value,label] of [['system','Как на iPhone'],['light','Светлая'],['dark','Тёмная']]){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)}
button.replaceWith(select);
const media=matchMedia('(prefers-color-scheme: dark)');
let mode='system';try{const saved=localStorage.getItem('ud-theme');if(saved==='light'||saved==='dark')mode=saved}catch(e){}
function apply(){const dark=mode==='dark'||(mode==='system'&&media.matches);if(mode==='system')root.removeAttribute('data-theme');else root.setAttribute('data-theme',mode);root.style.colorScheme=dark?'dark':'light';const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#0B1118':'#DDE5ED';select.value=mode}
select.addEventListener('change',()=>{mode=select.value;try{localStorage.setItem('ud-theme',mode)}catch(e){}apply()});
if(media.addEventListener)media.addEventListener('change',apply);else media.addListener(apply);
apply();
})();