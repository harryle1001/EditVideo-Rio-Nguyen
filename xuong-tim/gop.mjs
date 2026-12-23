// node gop.mjs 05 : ghép lời (tap/loi-15.txt) + cảnh (tap/nhap/05.mjs) thành tap/05-...json
import fs from 'fs';const so=+process.argv[2],B=fs.readFileSync('tap/loi-15.txt','utf8').split(/^# /m).slice(1).map(p=>p.trim().split('\n')).find(L=>+L[0].split('|')[1]==so);
const [,,ten,tieuDe,ng]=B[0].split('|');const loi=[[]];let hoi='',xin='';for(const l of B.slice(1)){if(l=='/')loi.push([]);else if(l[0]=='?')hoi=l.slice(2);else if(l[0]=='!')xin=l.slice(2);else loi[loi.length-1].push([l[0],l.slice(2)])}
const M=(await import('./tap/nhap/'+String(so).padStart(2,'0')+'.mjs')).default;if(M.canh.length!=loi.length)throw Error(`lời ${loi.length} cảnh, hình ${M.canh.length} cảnh`);
const vat=a=>(a||[]).map(([v,x,y,s,o])=>({v,x,y,s,...o,...(o?.trong?{trong:vat(o.trong)}:{})}));
const J={so,ten,tieuDe,hashtag:['#thuysantim','#nuoitom','#tomthe','#kienthucnuoitom',M.tag],nguon:ng.split(' ; '),nhac:M.nhac,canh:M.canh.map((q,i)=>({...q,loi:loi[i],vat:vat(q.vat)})),ket:{hoi,xin,moi:'Kể tui nghe dưới bình luận',...M.ket,vat:vat(M.ket.vat)},bia:{...M.bia,vat:vat(M.bia.vat)}};
const f=`tap/${String(so).padStart(2,'0')}-${ten}.json`;fs.writeFileSync(f,JSON.stringify(J,null,1));console.log(f)