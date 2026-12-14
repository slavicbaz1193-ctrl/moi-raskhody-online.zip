const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const app=path.join(__dirname,'ios','App','App');
const delegate=path.join(app,'AppDelegate.swift');
const marker='// BEGIN BUDGET NATIVE';
let source=fs.readFileSync(delegate,'utf8').split(marker)[0];
fs.writeFileSync(delegate,source+'\n'+marker+'\n'+fs.readFileSync(path.join(__dirname,'BudgetLock.swift'),'utf8'));
const storyboard=path.join(app,'Base.lproj','Main.storyboard');
let xml=fs.readFileSync(storyboard,'utf8');
if(!xml.includes('customClass="BudgetViewController"')){
 if(!xml.includes('customClass="CAPBridgeViewController"'))throw Error('Unknown storyboard template');
 xml=xml.replace(/customClass="CAPBridgeViewController"(?: customModule="[^"]*")?(?: customModuleProvider="[^"]*")?/, 'customClass="BudgetViewController" customModule="App" customModuleProvider="target"');
 fs.writeFileSync(storyboard,xml);
}
const plist=path.join(app,'Info.plist');
try{cp.execFileSync('/usr/libexec/PlistBuddy',['-c','Set :NSFaceIDUsageDescription Защита личного бюджета',plist])}catch(e){cp.execFileSync('/usr/libexec/PlistBuddy',['-c','Add :NSFaceIDUsageDescription string Защита личного бюджета',plist])}
