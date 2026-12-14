const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const out = path.join(__dirname,'www');
fs.mkdirSync(out,{recursive:true});
for(const f of ['index.html','data.json','icon.png','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest','sw.js']) fs.copyFileSync(path.join(root,f),path.join(out,f));
let html=fs.readFileSync(path.join(out,'index.html'),'utf8');
html=html.replace('</head>', '<style>@media(max-width:600px){:root{--body:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;--display:-apple-system,BlinkMacSystemFont,system-ui,sans-serif} input,select,textarea{font-size:16px!important} button{min-height:44px} .box,.kpi{border-radius:16px} .wrap{padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))}}</style></head>');
fs.writeFileSync(path.join(out,'index.html'),html);
