import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFile, execFileSync } from 'node:child_process'; import { promisify } from 'node:util';
const ex = promisify(execFile);
let j = JSON.parse(readFileSync('raw7.json','utf8')); if (typeof j==='string') j=JSON.parse(j);
const used = new Set([...readFileSync('E:/CLAUDE CODE/notes/footage-used.md','utf8').matchAll(/\d{6,}/g)].map(m=>m[0]));
const bad = /plane|airplane|window|wing|aircraft|flight|\bman\b|woman|women|\bmen\b|girl|boy|person|people|hiker|tourist|couple|\bcar\b|road|city|boat|kayak|paddl|swim|surf|sail|house|building|tower|bridge|village|fisher|child|kid|lady|walk|dog|horse|cow|bike|temple|pagoda|church|statue|\btent|hand|finger|feet|foot|cabin|hut|fence|bench|lamp|candle|cup|mug|tea-?cup|book|diver|scuba|yoga|meditat|silhouette|farmer|human|selfie|tractor|ship|pier|dock|lighthouse|text|logo/i;
const V='https://videos.pexels.com/video-files/'; const seen=new Set(); const all={};
for (const k in j) { all[k]=[]; for (const l of j[k]) { const [id,wh,dur,user,slug,best,bwh,small]=l.split('|'); if(!small||used.has(id)||seen.has(id)||bad.test(slug)) continue; const [bw,bh]=bwh.split('x').map(Number); if (Math.min(bw,bh)<1080) continue; if (all[k].length>=12) break; seen.add(id); all[k].push({id:+id,wh,user,slug,best:V+best,bwh,small:V+small}); } }
mkdirSync('th',{recursive:true});
const jobs=[]; for (const k in all) all[k].forEach((c,i)=>jobs.push([k,c,i]));
let p=0; await Promise.all(Array.from({length:12},async()=>{while(p<jobs.length){const [k,c,i]=jobs[p++]; const f=`th/${k}_${i}.jpg`; if (existsSync(f)) { c.th=f; continue; }
 try{ await ex('ffmpeg',['-nostdin','-v','error','-y','-ss','3','-i',c.small,'-frames:v','1','-vf',`scale=100:178:force_original_aspect_ratio=increase,crop=100:178,drawtext=fontfile=arial.ttf:text='${i}':x=4:y=4:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.7`,f],{timeout:90000}); c.th=f;}catch(e){c.th=null;} }}));
writeFileSync('all7.json',JSON.stringify(all,null,1));
const keys=Object.keys(all);
for (const k of keys) { const g=all[k].filter(c=>c.th); const lst=g.map(c=>`file '${c.th.split('/').pop()}'`); while(lst.length<12) lst.push(`file 'blank.jpg'`);
 writeFileSync(`th/q_${k}.txt`,lst.join('\n'));
 execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','concat','-safe','0','-i',`th/q_${k}.txt`,'-vf',`scale=100:178,tile=12x1,pad=iw+56:ih:56:0,drawtext=fontfile=arial.ttf:text='${k}':x=2:y=80:fontsize=20:fontcolor=white`,'-frames:v','1',`th/row_${k}.png`]); }
for (let i=0;i<keys.length;i+=7) { const ks=keys.slice(i,i+7); const a=ks.flatMap(k=>['-i',`th/row_${k}.png`]);
  execFileSync('ffmpeg',['-nostdin','-v','error','-y',...a,'-filter_complex',ks.length>1?`${ks.map((_,j)=>`[${j}]`).join('')}vstack=${ks.length}`:'null','-frames:v','1',`G${String(i/7+1).padStart(2,'0')}.jpg`]); }
console.log(keys.map(k=>k+':'+all[k].filter(c=>c.th).length).join(' '));
