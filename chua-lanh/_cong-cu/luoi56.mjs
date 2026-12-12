import { readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const all = JSON.parse(readFileSync('cand/all56.json','utf8'));
const keys = Object.keys(all);
for (const k of keys) { const g = all[k].map((c,i)=>({c,i})).filter(x=>x.c.th).slice(0,16);
  writeFileSync(`cand/q_${k}.txt`, g.map(x=>`file 'th/${x.c.th.split('/').pop()}'`).join('\n'));
  execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','concat','-safe','0','-i',`cand/q_${k}.txt`,'-vf',`scale=120:213,tile=16x1:color=black,pad=iw+60:ih:60:0,drawtext=fontfile=arial.ttf:text='${k}':x=4:y=90:fontsize=24:fontcolor=white`,'-frames:v','1',`cand/q_${k}.png`]); }
for (let i=0;i<keys.length;i+=3) { const ks=keys.slice(i,i+3); const a=ks.flatMap(k=>['-i',`cand/q_${k}.png`]);
  execFileSync('ffmpeg',['-nostdin','-v','error','-y',...a,'-filter_complex',ks.length>1?`${ks.map((_,j)=>`[${j}]`).join('')}vstack=${ks.length}`:'null','-frames:v','1',`cand/Q${String(i/3+1).padStart(2,'0')}.png`]); }
console.log('ok');
