const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const out = path.join(__dirname,'www');
fs.mkdirSync(out,{recursive:true});
for(const f of ['index.html','data.json','icon.png','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest','sw.js']) fs.copyFileSync(path.join(root,f),path.join(out,f));
let html=fs.readFileSync(path.join(out,'index.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'ios.css'),'utf8');
if(!html.includes('</head>')) throw new Error('Missing head');
html=html.replace('</head>', '<style>'+css+'</style></head>');
const icons={b:'▤',p:'₽',w:'♡',u:'⌂',l:'☆',s:'▥'};
for(const [id,icon] of Object.entries(icons)) html=html.replace('id="tab-'+id+'"','id="tab-'+id+'" data-ios-icon="'+icon+'"');
const remote='https://raw.githubusercontent.com/slavicbaz1193-ctrl/moi-raskhody-online.zip/main/data.json';
if(!html.includes("var REMOTE='';")) throw new Error('Tariff endpoint marker missing');
html=html.replace("var REMOTE='';","var REMOTE='"+remote+"';");
html=html.replace("if(REMOTE)urls.push(REMOTE);urls.push('data.json');","if(REMOTE)urls.push(REMOTE);");
html=html.replace("if(cached){applyData(cached,'cache')}else{DATA_INFO.origin='builtin'}","if(cached){applyData(cached,'cache')}else{DATA_INFO.origin='builtin';getJson('data.json').then(function(d){if(d&&d.tariffs){applyData(d,'cache');update()}}).catch(function(){})}");
html=html.replace("if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))","if(false)");
const theme=fs.readFileSync(path.join(__dirname,'theme.js'),'utf8');
html=html.replace('</body>','<script>'+theme+'</script></body>');
html=html.replace('</body>','<script>'+fs.readFileSync(path.join(__dirname,'native.js'),'utf8')+'</script></body>');
for(const name of ['cloud-crypto.js','yandex-drive.js','yandex-auth.js','cloud-ui.js']) {
 const source=fs.readFileSync(path.join(__dirname,name),'utf8');
 new (require('node:vm').Script)(source,{filename:name});
 html=html.replace('</body>', '<script>'+source+'</script></body>');
}
fs.writeFileSync(path.join(out,'index.html'),html);
