// thư viện vẽ phẳng
export const TAU=Math.PI*2,S=Math.sin,C=Math.cos,PHI=1.61803;
export const lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const bk=(a,b,x)=>{x=cl((x-a)/(b-a));if(x<=0)return 0;const c=1.70158;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export const R=s=>{let q=s*7919+13;return()=>{q=q*16807%2147483647;return q/2147483647}};
export const H=(i,s=1)=>{const x=S(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
export const mix=(a,b,k)=>{a=hx(a);b=hx(b);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],k)).toString(16).padStart(2,'0')).join('')};
export const li=(a,k)=>mix(a,'#ffffff',k),dk=(a,k)=>mix(a,'#1a0a3a',k);
export const al=(h,a)=>{const q=hx(h);return `rgba(${q[0]},${q[1]},${q[2]},${a})`};
export const lg=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
export const rg=(c,x,y,r0,r1,...st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
export const at=(c,x,y,s,r,f)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)Array.isArray(s)?c.scale(...s):c.scale(s,s);f(c);c.restore()};
export const ell=(c,x,y,rx,ry=rx,rot=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU)};
export const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
export const glow=(c,x,y,r,col,a=.5)=>{c.save();c.globalCompositeOperation='lighter';c.fillStyle=rg(c,x,y,0,r,al(col,a),al(col,a*.38),al(col,0));c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
export const smooth=(c,P)=>{const n=P.length;c.beginPath();for(let i=0;i<=n;i++){const a=P[i%n],b=P[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?c.quadraticCurveTo(a[0],a[1],m[0],m[1]):c.moveTo(m[0],m[1])}c.closePath()};
export const blobP=(x,y,rx,ry,sd,t,k=.07,n=10)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=1+k*S(t*1.5+i*2.4+sd*5)+k*.7*S(t*.9+i*4.1+sd);return[x+C(a)*rx*q*1.04,y+S(a)*ry*q*1.04]});
export const eyes=(c,x,y,r,gap,{lx=0,ly=0,t=0,sd=0,mood=0,op=1}={})=>{const bl=((t*.27+sd*.37)%1)<.03?.1:1;for(const s of[-1,1]){const ex=x+s*gap;c.fillStyle='#fff';ell(c,ex,y,r,r*1.12*bl*op);c.fill();c.fillStyle='#1d0f3d';ell(c,ex+lx*r*.4,y+ly*r*.4,r*.56,r*.62*bl*op);c.fill();c.fillStyle='#fff';ell(c,ex+lx*r*.4+r*.2,y+ly*r*.4-r*.22,r*.19,r*.19*bl);c.fill();
  if(mood){c.strokeStyle='#1d0f3d';c.lineWidth=r*.3;c.lineCap='round';c.beginPath();c.moveTo(ex-s*r*.95,y-r*(1.15+.42*-mood));c.lineTo(ex+s*r*.95,y-r*(1.15+.42*mood));c.stroke()}}};
export const mou=(c,x,y,w,o=.4,sm=1)=>{c.fillStyle='#4d1138';c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+w*sm*(.7),x+w,y);c.quadraticCurveTo(x,y+w*(sm*.7+o*2.2),x-w,y);c.fill();c.strokeStyle='#4d1138';c.lineWidth=w*.18;c.lineCap='round';c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+w*sm*.7,x+w,y);c.stroke()};
// tế bào
export function cell(c,x,y,rx,ry,col,t,{sd=1,face=0,k=.05,nuc=.34,nx=0,ny=.3,look=[0,0],mood=0,open=.35,sm=1,brush=0,a=1,dots=1}={}){
  c.save();c.globalAlpha*=a;const P=blobP(x,y,rx,ry,sd,t,k);
  if(brush){c.strokeStyle=li(col,.45);c.lineWidth=rx*.07;c.lineCap='round';for(let i=-4;i<=4;i++){const bx=x+i*rx*.19,yy=y+brush*ry*Math.sqrt(1-(i*.19)**2)*.96;c.beginPath();c.moveTo(bx,yy);c.quadraticCurveTo(bx+S(t*3+i+sd)*rx*.03,yy+brush*rx*.12,bx+S(t*3+i+sd)*rx*.07,yy+brush*rx*.23);c.stroke()}}
  smooth(c,P);c.fillStyle=lg(c,x-rx*.5,y-ry,x+rx*.5,y+ry,li(col,.28),col,dk(col,.28));c.fill();
  c.save();c.clip();c.fillStyle=al(dk(col,.55).slice(0,7),.28);ell(c,x+rx*.42,y+ry*.5,rx*1.02,ry*1.0);c.save();c.beginPath();c.rect(x-rx*3,y-ry*3,rx*6,ry*6);c.ellipse(x-rx*.13,y-ry*.12,rx*.97,ry*.97,0,0,TAU,true);c.fill();c.restore();
  if(dots)for(let i=0;i<7;i++){const q=H(i,sd)*TAU,d=.35+.45*H(i,sd+3);c.fillStyle=al(li(col,.55),.42);ell(c,x+C(q+t*.1)*rx*d,y+S(q+t*.1)*ry*d,rx*(.035+.05*H(i,sd+7)));c.fill()}
  c.restore();
  if(nuc&&face&&nx==0){nx=.5;ny=ny<0?-.62:.55;nuc*=.72}if(nuc){const X=x+nx*rx,Y=y+ny*ry,r=Math.min(rx,ry)*nuc;c.fillStyle=lg(c,X,Y-r,X,Y+r,dk(col,.3),dk(col,.58));ell(c,X,Y,r);c.fill();c.fillStyle=al(li(col,.4),.8);ell(c,X-r*.25,Y-r*.25,r*.32);c.fill()}
  c.strokeStyle=al('#ffffff',.55);c.lineWidth=Math.min(rx,ry)*.075;c.lineCap='round';c.beginPath();c.ellipse(x,y,rx*.82,ry*.82,0,Math.PI*1.12,Math.PI*1.42);c.stroke();c.beginPath();c.ellipse(x,y,rx*.82,ry*.82,0,Math.PI*1.5,Math.PI*1.54);c.stroke();
  if(face){const r=Math.min(rx,ry)*.17*face;eyes(c,x,y-ry*.22,r,r*1.55,{lx:look[0],ly:look[1],t,sd,mood});mou(c,x,y+ry*.06,r*.85,open,sm)}
  c.restore()}
export const drop=(c,x,y,r,col='#ffc93c',a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=lg(c,x,y-r*1.5,x,y+r,li(col,.45),col,dk(col,.18));c.beginPath();c.moveTo(x,y-r*1.65);c.bezierCurveTo(x+r*.35,y-r*.95,x+r,y-r*.45,x+r,y+r*.1);c.arc(x,y+r*.1,r,0,Math.PI);c.bezierCurveTo(x-r,y-r*.45,x-r*.35,y-r*.95,x,y-r*1.65);c.fill();c.fillStyle='rgba(255,255,255,.75)';ell(c,x-r*.38,y+r*.05,r*.17,r*.34,.35);c.fill();c.restore()};
export const oil=(c,x,y,r,col='#ffc93c')=>{c.fillStyle=lg(c,x,y-r,x,y+r,li(col,.4),col,dk(col,.15));ell(c,x,y,r);c.fill();c.fillStyle='rgba(255,255,255,.75)';ell(c,x-r*.34,y-r*.36,r*.24,r*.16,-.6);c.fill()};
export const bit=(c,x,y,r,i,a=1)=>{const col=['#ff9a3c','#ffd166','#7be0a5','#ff6f91'][i%4];c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(i*1.7);c.fillStyle=lg(c,0,-r,0,r,li(col,.3),dk(col,.12));i%3==0?rr(c,-r,-r*.75,r*2,r*1.5,r*.45):i%3==1?ell(c,0,0,r):(c.beginPath(),c.moveTo(0,-r*1.1),c.lineTo(r,r*.7),c.lineTo(-r,r*.7),c.closePath());c.lineJoin='round';c.fill();c.restore()};
// vi khuẩn
export function vib(c,x,y,s,t,sd=0,rot=0,face=1){at(c,x,y,s,rot+S(t*3+sd)*.1,()=>{c.strokeStyle='#ff5d7a';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(88,6);for(let i=1;i<=22;i++)c.lineTo(88+i*8,6+S(i*.6-t*16+sd)*(5+i*.9));c.stroke();
  const g=lg(c,0,-55,0,60,'#ff6b86','#e0224f','#8c1147');c.strokeStyle=g;c.lineWidth=86;c.beginPath();c.moveTo(-62,14);c.quadraticCurveTo(0,-34,64,10);c.stroke();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=9;c.beginPath();c.moveTo(-58,-12);c.quadraticCurveTo(-14,-46,26,-34);c.stroke();
  c.fillStyle='rgba(90,5,50,.4)';[[30,14,8],[52,22,6],[8,18,6]].forEach(q=>{ell(c,...q);c.fill()});if(face){eyes(c,-44,-4,15,20,{lx:-.6,ly:.2,t,sd,mood:1});c.strokeStyle='#4d0a30';c.lineWidth=5;c.beginPath();c.moveTo(-62,28);c.quadraticCurveTo(-44,18,-26,27);c.stroke()}})}
export const tox=(c,x,y,r,t,i=0)=>at(c,x,y,1,t*2+i,()=>{c.fillStyle=lg(c,0,-r,0,r,'#d6ff4f','#5fc21d');c.beginPath();for(let k=0;k<12;k++){const a=k/12*TAU,q=k%2?r*.62:r*1.15;c.lineTo(C(a)*q,S(a)*q)}c.closePath();c.lineJoin='round';c.fill();c.fillStyle='#234f0a';ell(c,0,0,r*.3);c.fill()});
// nhà máy gan tụy. on: đèn 0..1, dmg: sụp 0..1
export function plant(c,t,{on=1,dmg=0,pal=['#ff9a4a','#d9542b','#7a1f3d'],det=1,sick=0}={}){
  const q=pal.map((p,i)=>mix(p,['#d9c3a8','#a98d86','#5b4660'][i],sick));const sh=dmg>0&&dmg<1?S(t*60)*5:0;
  const part=(i,x,y,f)=>{const d=ss(i*.09,i*.09+.55,dmg);at(c,x+sh+(H(i,4)-.5)*160*d,y+d*d*230,1,(H(i,2)-.5)*1.5*d,()=>{c.globalAlpha*=1-.25*d;f()})};
  // ống khói
  [[-150,-150,150],[-60,-205,190],[45,-215,170],[140,-165,130]].forEach(([x,y,h],i)=>{part(i,x,y,()=>{c.fillStyle=lg(c,-24,0,24,0,li(q[1],.15),q[1],dk(q[2],.1));rr(c,-23,-h*.5,46,h,12);c.fill();c.fillStyle=q[0];rr(c,-30,-h*.5-8,60,22,11);c.fill()});
    if(on>.3&&!dmg&&det)for(let k=0;k<4;k++){const u=((t*.45+k/4+i*.13)%1);c.globalAlpha=(1-u)*.75*on;c.fillStyle=['#ffd166','#7be0e0','#ff9ac1'][(k+i)%3];ell(c,x+S(u*7+i*2)*20,y-h*.5-20-u*170,9+u*22);c.fill();c.globalAlpha=1}});
  // khối thùy tròn
  const L=[[-205,20,118,128],[205,28,112,120],[-105,-60,120,120],[110,-55,122,118],[0,-95,128,118],[-110,85,125,105],[115,88,120,100],[0,40,150,140]];
  L.forEach(([x,y,rx,ry],i)=>part(i+2,x,y,()=>{smooth(c,blobP(0,0,rx,ry,i,dmg?0:t*.6,.022));c.fillStyle=lg(c,-rx*.3,-ry,rx*.3,ry,li(q[0],.12),q[0],q[1],mix(q[1],q[2],.6));c.fill();c.strokeStyle=al('#ffffff',.32);c.lineWidth=8;c.lineCap='round';c.beginPath();c.ellipse(0,0,rx*.84,ry*.84,0,Math.PI*1.15,Math.PI*1.5);c.stroke();
    // cửa sổ
    const n=i==7?[[-70,-40],[0,-52],[70,-40],[-70,22],[70,22]]:[[-34,-26],[30,-26],[-34,30],[30,30]];n.forEach(([a,b],k)=>{const f=on*(H(k+i*9,Math.floor(t*(on<.95&&on>.05?14:.7)))>(on<.95?1-on:.1)?1:.35);c.fillStyle=mix(mix(q[2],'#2a0f38',.4),'#ffe27a',cl(f));rr(c,a-17,b-19,34,38,15);c.fill();if(f>.6&&det)glow(c,a,b,46,'#ffcf5a',.24*f)})}));
  part(9,0,112,()=>{c.fillStyle=dk(q[2],.2);c.beginPath();c.moveTo(-42,70);c.lineTo(-42,0);c.arc(0,0,42,Math.PI,0);c.lineTo(42,70);c.closePath();c.fill();c.fillStyle=mix('#3a1540','#ffe27a',on*.9);c.beginPath();c.moveTo(-28,70);c.lineTo(-28,2);c.arc(0,2,28,Math.PI,0);c.lineTo(28,70);c.closePath();c.fill()});
  if(dmg>0)for(let i=0;i<22;i++){const u=cl(dmg*1.4-H(i)*.4);if(u>0&&u<1){c.fillStyle=al('#c9a3b8',.5*(1-u));ell(c,(H(i,3)-.5)*760*(.4+u),170-H(i,6)*170*u,30+90*u);c.fill()}}}
// tôm nhìn ngang, quay trái
export function shrimp(c,x,y,s,t,{hp=1,sick=0,gut=1,see=.45,pal=['#8fb4d9','#5c7fbf','#39468f'],eye=1,rot=0,ghost=0,walk=1,plantOn=0,noHP=0,glowHP=0}={}){
  at(c,x,y,s,rot+S(t*1.1)*.012,()=>{const p=pal.map(q=>mix(q,'#b9b6c4',sick*.45));c.lineCap='round';c.lineJoin='round';
  const base=(f)=>{if(ghost){c.globalAlpha*=.55}f()};
  // râu
  c.strokeStyle=ghost?al('#ffffff',.5):p[1];[[0,1],[1,.8]].forEach(([i,k])=>{c.lineWidth=7-i*2;c.beginPath();c.moveTo(-440,-18+i*10);c.bezierCurveTo(-600,-120-i*50+S(t*1.4+i)*26,-560,-330+i*60,-180+S(t*1.1+i)*40,-370+i*70+S(t*1.7)*18);c.stroke()});
  c.lineWidth=9;[[-20],[8],[30]].forEach(([d],i)=>{c.beginPath();c.moveTo(-430,10);c.quadraticCurveTo(-500,d-10,-545,d+S(t*2.3+i)*12-22);c.stroke()});
  // chân bò
  for(let i=0;i<5;i++){const w=walk*S(t*5+i*1.25)*20,X=-330+i*58;c.strokeStyle=ghost?'#ffffff':i%2?p[1]:mix(p[1],p[2],.35);c.lineWidth=15-i*.8;c.beginPath();c.moveTo(X,72);c.quadraticCurveTo(X-34+w*.4,125,X-12+w,152);c.quadraticCurveTo(X-20+w*1.2,182,X-46+w*1.5,205);c.stroke()}
  // đốt bụng
  const seg=[];let a=.02,px=-70,py=-18;for(let i=0;i<6;i++){a+=.075+.028*S(t*1.6-i*.5);px+=C(a)*86;py+=S(a)*86;seg.push([px,py,a,128-i*13.5])}
  // chân bơi
  seg.slice(0,5).forEach(([X,Y,A,h],i)=>{at(c,X,Y,1,A+S(t*6-i*.9)*.38*walk+.25,()=>{c.fillStyle=ghost?'#fff':mix(p[1],'#ff8fa8',.32);ell(c,-6,h*.9,17,46);c.fill();c.fillStyle=ghost?'#fff':mix(p[0],'#ffb3c0',.35);ell(c,12,h*.86,12,40);c.fill()})});
  // đuôi
  const Z=seg[5];at(c,Z[0]+C(Z[2])*48,Z[1]+S(Z[2])*48,1,Z[2],()=>{[-.62,.62,-.3,.3,0].forEach((r,i)=>at(c,0,0,1,r+S(t*1.8)*.05,()=>{c.fillStyle=lg(c,0,0,150,0,p[1],mix(p[0],'#ff7f9f',.5),'#ff6b8f');if(ghost)c.fillStyle='#fff';ell(c,82,0,82,27);c.fill();c.strokeStyle=al('#fff',.35);c.lineWidth=4;c.beginPath();c.moveTo(30,0);c.lineTo(130,0);c.stroke()}))});
  for(let i=5;i>=0;i--){const [X,Y,A,h]=seg[i];at(c,X,Y,1,A,()=>{c.fillStyle=lg(c,0,-h,0,h,li(p[0],.25),p[0],p[1],p[2]);if(ghost)c.fillStyle=lg(c,0,-h,0,h,'#ffffff','#d5e4ff');c.beginPath();c.moveTo(-56,-h*.94);c.quadraticCurveTo(0,-h*1.1,50,-h*.86);c.quadraticCurveTo(74,0,44,h*.8);c.quadraticCurveTo(10,h*1.08,-30,h*.82);c.quadraticCurveTo(-68,0,-56,-h*.94);c.fill();c.strokeStyle=al('#ffffff',.38);c.lineWidth=6;c.beginPath();c.moveTo(-38,-h*.85);c.quadraticCurveTo(2,-h*.96,36,-h*.78);c.stroke();c.strokeStyle=al(p[2],.35);c.lineWidth=5;c.beginPath();c.moveTo(48,-h*.76);c.quadraticCurveTo(66,0,42,h*.72);c.stroke()})}
  // ruột
  if(!ghost&&!noHP){const G=(col,w,d)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(d||[]);c.beginPath();c.moveTo(-150,-60);seg.forEach(([X,Y,A,h])=>c.lineTo(X+S(A)*h*.58,Y-C(A)*h*.58));c.stroke();c.setLineDash([])};G(al(p[2],.55),24);if(gut>.02){c.globalAlpha*=gut;G('#6b3a24',14);c.globalAlpha/=gut}}
  // giáp đầu ngực
  const car=()=>{c.beginPath();c.moveTo(-560,-128);c.quadraticCurveTo(-400,-128,-300,-158);c.quadraticCurveTo(-150,-184,-42,-128);c.quadraticCurveTo(6,-30,-34,74);c.quadraticCurveTo(-120,120,-250,104);c.quadraticCurveTo(-380,92,-440,28);c.quadraticCurveTo(-462,-10,-436,-66);c.quadraticCurveTo(-480,-98,-560,-128);c.closePath()};
  car();c.fillStyle=ghost?lg(c,0,-170,0,110,'#ffffff','#cfe0ff'):lg(c,-300,-170,-200,110,li(p[0],.3),p[0],p[1],p[2]);c.fill();
  c.strokeStyle=ghost?'#fff':p[2];c.lineWidth=6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-505+i*42,-126-i*2);c.lineTo(-496+i*42,-146-i*4);c.lineTo(-478+i*42,-130-i*4);c.stroke()}
  if(!ghost&&!noHP){c.save();car();c.clip();
    if(glowHP)glow(c,-190,-28,260,'#ffb347',.55*glowHP);
    // dạ dày
    c.fillStyle=lg(c,0,-90,0,10,mix('#d77a5b','#c8b6bd',sick),mix('#8b3a4a','#9b8794',sick));ell(c,-322,-50,50,38,-.15);c.fill();c.fillStyle='rgba(255,255,255,.3)';ell(c,-338,-66,18,8,-.3);c.fill();
    const k=lerp(1,.62,sick);at(c,-186,-26,k,0,()=>{if(plantOn){c.scale(.41,.41);plant(c,t,{on:plantOn,det:s>1.3})}else{smooth(c,[[-96,-30],[-60,-78],[10,-88],[80,-60],[108,0],[82,62],[10,84],[-62,66],[-104,20]]);c.fillStyle=lg(c,-20,-90,20,90,mix('#d98341','#efe2cd',sick),mix('#a8502a','#d6c4b2',sick),mix('#6b2a26','#ab9890',sick));c.fill();c.strokeStyle=al(sick>.5?'#8d7d88':'#ffd9a0',.55);c.lineWidth=5;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*14,70);c.quadraticCurveTo(i*30,0,i*38,-62+Math.abs(i)*12);c.stroke()}}});
    c.restore();car();c.save();c.clip();c.fillStyle=al(p[0],.10);c.fillRect(-600,-200,650,400);c.fillStyle='rgba(255,255,255,.2)';ell(c,-260,-138,170,26,-.03);c.fill();c.restore()}
  c.strokeStyle=al(ghost?'#ffffff':p[2],.4);c.lineWidth=5;c.beginPath();c.moveTo(-392,60);c.quadraticCurveTo(-300,40,-120,72);c.stroke();
  // mắt
  if(eye){c.strokeStyle=p[1];c.lineWidth=22;c.beginPath();c.moveTo(-415,-55);c.lineTo(-446,-70);c.stroke();c.fillStyle='#1a1038';ell(c,-458,-74,34,36);c.fill();c.fillStyle='#fff';ell(c,-470,-87,11,12);c.fill();c.fillStyle='rgba(255,255,255,.5)';ell(c,-446,-60,6);c.fill();if(sick>.5){c.strokeStyle=p[1];c.lineWidth=16;c.beginPath();c.arc(-458,-74,36,Math.PI*1.05,Math.PI*1.95);c.stroke()}}
  })}
export const F=(c,s,w=800)=>c.font=`${w} ${s}px BV`;
export const txt=(c,s,x,y,sz,col='#fff',al_='center',w=800)=>{F(c,sz,w);c.textAlign=al_;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)};
export const pill=(c,s,x,y,sz,k,{bg='#ffffff',fg='#2b1458',sub=null,subc='#ffffff',anc=0}={})=>{if(k<=0)return;at(c,x,y,k,0,()=>{F(c,sz);const w=c.measureText(s).width+sz*1.62,o=anc?-anc*w/2:0;c.fillStyle='rgba(20,5,50,.25)';rr(c,o-w/2,-sz*.81+8,w,sz*1.62,sz*.81);c.fill();c.fillStyle=bg;rr(c,o-w/2,-sz*.81,w,sz*1.62,sz*.81);c.fill();txt(c,s,o,sz*.05,sz,fg);if(sub)txt(c,sub,o,sz*1.42,sz*.618,subc,'center',700)})};
