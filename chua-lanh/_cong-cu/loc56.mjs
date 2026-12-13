import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFile, execFileSync } from 'node:child_process'; import { promisify } from 'node:util';
const ex = promisify(execFile);
let j = JSON.parse(readFileSync('cand/raw56.json','utf8')); if (typeof j==='string') j=JSON.parse(j);
const used = new Set([...readFileSync('E:/CLAUDE CODE/notes/footage-used.md','utf8').matchAll(/\d{6,}/g)].map(m=>m[0]));
const bad = /plane|airplane|window|wing|aircraft|flight|man|woman|girl|boy|person|people|hiker|tourist|couple|\bcar|road|city|boat|kayak|paddl|swim|surf|sail|house|building|tower|bridge|village|fisher|child|lady|walk|dog|horse|cow|bike|temple|pagoda|church|statue|\btent|drone-flying|hand/i;
const V='https://videos.pexels.com/video-files/'; const seen=new Set(); const all={};
for (const k in j) { all[k]=[]; for (const l of j[k]) { const [id,wh,dur,user,slug,best,bwh,small]=l.split('|'); if(!small||used.has(id)||seen.has(id)||bad.test(slug)) continue; seen.add(id); all[k].push({id:+id,wh,user,slug,best:V+best,bwh,small:V+small}); } }
mkdirSync('cand/th',{recursive:true});
const jobs=[]; for (const k in all) all[k].forEach((c,i)=>jobs.push([k,c,i]));
let p=0; await Promise.all(Array.from({length:10},async()=>{while(p<jobs.length){const [k,c,i]=jobs[p++]; const f=`cand/th/${k}_${i}.jpg`;
 try{ await ex('ffmpeg',['-nostdin','-v','error','-y','-ss','3','-i',c.small,'-frames:v','1','-vf',`scale=180:320:force_original_aspect_ratio=decrease,pad=180:320:(ow-iw)/2:(oh-ih)/2,drawtext=fontfile=arial.ttf:text='${i}':x=6:y=6:fontsize=30:fontcolor=yellow:box=1:boxcolor=black@0.7`,f],{timeout:90000}); c.th=f;}catch(e){c.th=null;console.log("loi",c.id,String(e.stderr||e).slice(0,200));} }}));
for (const k in all) { const g=all[k].filter(c=>c.th); if(!g.length) continue; writeFileSync(`cand/${k}.txt`,g.map(c=>`file 'th/${c.th.split('/').pop()}'`).join('\n'));
 execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','concat','-safe','0','-i',`cand/${k}.txt`,'-vf',`tile=8x${Math.ceil(g.length/8)}`,'-frames:v','1',`cand/sheet_${k}.jpg`]);
 console.log(k, g.map(c=>`${all[k].indexOf(c)}:${c.id}:${c.wh}`).join(' ')); }
writeFileSync('cand/all56.json',JSON.stringify(all,null,1));

