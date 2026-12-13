// Đổi cảnh 3, 8 clip 02 (bộ kiểm trùng 80% báo giống clip 01 vì cùng độ cao chân trời) -> cảnh flycam nhìn xuống, chưa dùng
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
const R='E:/CLAUDE CODE/xuong-media/chua-lanh', D=R+'/tien-kiep-02';
const A=JSON.parse(readFileSync(R+'/_tim7/all7.json','utf8'));
const doi=process.argv[2]==='9'?{9:['h10',4]}:{3:['h10',8],8:['h10',0]}; // lần 2: cảnh 9 hồ sương vẫn giống clip 01
const du=JSON.parse(readFileSync(D+'/du-an.json','utf8')); const picks=JSON.parse(readFileSync(D+'/picks.json','utf8'));
const tai=[];
for(const [n,[k,i]] of Object.entries(doi)){ const c=A[k][i];
  const p={n:+n,id:c.id,bwh:c.bwh,user:c.user,url:`https://www.pexels.com/video/${c.slug.split('~')[0]}-${c.id}/`,best:c.best};
  const pi=picks.findIndex(x=>x.n==n); if(pi>=0) picks[pi]=p; else picks.push(p);
  const s=du.canh.find(x=>x.so==n); Object.assign(s,{nguon:p.url,tac_gia:p.user,pexels_id:p.id,goc:p.bwh});
  const f=`${D}/src/c${n}.mp4`; if(existsSync(f)) renameSync(f,`${D}/src/c${n}-cu.mp4`);
  tai.push(`${c.best}\t${f}`); console.log(n,c.id,c.bwh,p.url);}
writeFileSync(D+'/du-an.json',JSON.stringify(du,null,1)); writeFileSync(D+'/picks.json',JSON.stringify(picks,null,1));
writeFileSync(R+'/_tim7/tai02b.txt',tai.join('\n')+'\n');
