// Đổi cảnh 3, 9, 12 clip 06 (cầu vồng có cột điện + bóng người, núi quay chậm 0.42, hồ có bóng người)
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
const R='E:/CLAUDE CODE/xuong-media/chua-lanh', D=R+'/du-day-06';
const A=JSON.parse(readFileSync(R+'/_tim04/cand/all56.json','utf8'));
const doi={3:['f3',7],9:['f9',3],12:['f12',9]};
const du=JSON.parse(readFileSync(D+'/du-an.json','utf8')); const picks=JSON.parse(readFileSync(D+'/picks.json','utf8'));
const tai=[];
for(const [n,[k,i]] of Object.entries(doi)){ const c=A[k][i];
  const p={n:+n,id:c.id,bwh:c.bwh,user:c.user,url:`https://www.pexels.com/video/${c.slug.split('~')[0]}-${c.id}/`,best:c.best};
  picks[picks.findIndex(x=>x.n==n)]=p;
  const s=du.canh.find(x=>x.so==n); Object.assign(s,{nguon:p.url,tac_gia:p.user,pexels_id:p.id,goc:p.bwh});
  const f=`${D}/src/c${n}.mp4`; if(existsSync(f)) renameSync(f,`${D}/src/c${n}-cu.mp4`);
  tai.push(`${c.best}\t${f}`); console.log(n,c.id,c.bwh,p.url);}
writeFileSync(D+'/du-an.json',JSON.stringify(du,null,1)); writeFileSync(D+'/picks.json',JSON.stringify(picks,null,1));
writeFileSync(R+'/_tim04/tai06b.txt',tai.join('\n'));
