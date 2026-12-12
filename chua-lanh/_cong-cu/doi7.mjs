// node doi7.mjs <clip> <cảnh>:<khoá>_<i> ... — thay cảnh bằng ứng viên all7 chưa dùng, tải nguồn mới (giữ bản cũ c<n>-cu.mp4)
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const R='E:/CLAUDE CODE/xuong-media/chua-lanh', [clip,...ds]=process.argv.slice(2), D=`${R}/${clip}`;
const A=JSON.parse(readFileSync(R+'/_tim7/all7.json','utf8'));
const du=JSON.parse(readFileSync(D+'/du-an.json','utf8')), picks=JSON.parse(readFileSync(D+'/picks.json','utf8'));
for(const x of ds){ const [n,ki]=x.split(':'), [k,i]=ki.split('_'), c=A[k][+i];
  const p={n:+n,id:c.id,bwh:c.bwh,user:c.user,url:`https://www.pexels.com/video/${c.slug.split('~')[0]}-${c.id}/`,best:c.best};
  const pi=picks.findIndex(y=>y.n==n); if(pi>=0) picks[pi]=p; else picks.push(p);
  Object.assign(du.canh.find(y=>y.so==n),{nguon:p.url,tac_gia:p.user,pexels_id:p.id,goc:p.bwh});
  const f=`${D}/src/c${n}.mp4`; if(existsSync(f)) renameSync(f,`${D}/src/c${n}-cu.mp4`);
  execFileSync('curl',['-sL','--fail','-o',f,c.best]); console.log(clip,n,c.id,p.url);}
writeFileSync(D+'/du-an.json',JSON.stringify(du,null,1)); writeFileSync(D+'/picks.json',JSON.stringify(picks,null,1));
