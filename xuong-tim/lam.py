#!/usr/bin/env python3
"""Một lệnh từ kịch bản JSON ra clip hoàn chỉnh.
  python lam.py tap/04-bon-gio-sang.json            làm trọn: giọng, nhạc, hình 4K60, bìa, phụ đề, bản xem, bản 50 MB, tự kiểm
  python lam.py tap/04-bon-gio-sang.json --soi      chỉ giọng + bảng ảnh soi (nhanh, sửa cảnh)
  python lam.py tap/x.json --goi                    giọng + nhạc, đóng thành goi/<tên>/ để máy khác xuất hình
  python lam.py --tu-goi goi/MauXanh --50           xuất từ gói (không cần model giọng, không cần numpy)
  python lam.py --kiem tap/x.json                   chỉ kiểm kịch bản có đúng khuôn không
"""
import threading,json,sys,os,re,subprocess as sp,wave,hashlib,difflib,time,math,shutil,urllib.request
from concurrent.futures import ThreadPoolExecutor
try: import numpy as np
except ImportError: np=None # máy chỉ xuất hình (--tu-goi) không cần numpy
G=os.path.dirname(os.path.abspath(__file__));os.chdir(G)
CH=json.load(open('cau-hinh.json',encoding='utf8'));CONG=CH.get('cong',8099);TIENTRINH=CH.get('tienTrinh') or max(1,min(8,(os.cpu_count() or 4)))
GIONG={'N':('Adam bựa',None,1.05),'T':('Kim Thanh',1.19,1.06),'A':('Quỳnh Anh',1.3,1.05),'B':('Quốc Tuấn',.88,1.0),'C':('Thiện Minh',.95,1.05)}
# chữ khó đọc: giọng đọc theo cách viết bên phải, phụ đề vẫn giữ chữ gốc
PHATAM={'oxy':'ô xi','Oxy':'Ô xi','OXY':'Ô xi','H2S':'hát hai ét','NH3':'en hát ba','pH':'pê hát','EHP':'e hát pê'}
def doc(s):
    for a,b in PHATAM.items(): s=re.sub(rf'\b{a}\b',b,s)
    return s
TEP=lambda w,s:'giong/'+hashlib.md5((GIONG[w][0]+doc(s)).encode()).hexdigest()[:12]
LAM_VO='''import json,re,sys,difflib,subprocess,os,numpy as np
from vieneu import Vieneu
from faster_whisper import WhisperModel
V=json.load(open(sys.argv[1]));t=Vieneu(mode="v3turbo",device="cpu",backend="onnx",threads=2);w=WhisperModel(sys.argv[2],device="cpu",compute_type="int8",cpu_threads=2);n=lambda s:re.sub(r"[^\\w ]","",s.lower())
for f,g,x in V:
    best=None
    for r in range(4):
        q=f[:-4]+f"_{r}.wav";t.save(t.infer(x,voice=g),q)
        a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",q,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
        h=" ".join(s.text.strip() for s in w.transcribe(a,language="vi",beam_size=2)[0]);k=difflib.SequenceMatcher(None,n(x),n(h)).ratio()
        if not best or k>best[0]: best=(k,q,h)
        if k>.97: break
    os.replace(best[1],f);json.dump([round(best[0],3),x,best[2]],open(f[:-4]+".json","w"),ensure_ascii=False);print(round(best[0],2),x,"|",best[2],flush=True)
    for r in range(4):
        if os.path.exists(f[:-4]+f"_{r}.wav"): os.remove(f[:-4]+f"_{r}.wav")
'''
NV=bool(os.environ.get('NVENC'));KHOA=threading.Semaphore(2) # chỉ 2 phiên NVENC 4K cùng lúc cho vừa VRAM
def commit_gb():
    if os.name!='nt': return 99
    import ctypes
    class M(ctypes.Structure): _fields_=[('n',ctypes.c_ulong),('l',ctypes.c_ulong)]+[(x,ctypes.c_ulonglong) for x in 'abcdefg']
    m=M();m.n=ctypes.sizeof(M);ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m));return m.d/2**30
MO=threading.Lock()
def doi_ram(can=5): # mở lần lượt, chỉ mở thêm Chromium khi bộ nhớ ảo còn trên 5 GB để không làm sập việc khác
    with MO:
        while commit_gb()<can: time.sleep(5)
        time.sleep(1.5)
def quay(q):
    a,b,o=q
    if not NV: return chay('node','quay.js',CONG,a,b,o)
    t=o[:-4]+'.nut' # khung JPEG chép thẳng, card nén sau
    for lan in range(6): # trang sập vì thiếu bộ nhớ thì chờ rồi làm lại đúng đoạn đó
        doi_ram()
        r=sp.run(['node','quay.js',str(CONG),str(a),str(b),t]).returncode
        so=sp.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',t],capture_output=True,text=True).stdout.strip() if r==0 else ''
        if so==str(b-a): break
        print(f'  làm lại đoạn {a}-{b}, lần {lan+2} (mã {r}, {so or 0} khung)',flush=True);time.sleep(5*(lan+1))
    else: sys.exit(f'LỖI: đoạn {a}-{b} hỏng 6 lần')
    with KHOA: chay('ffmpeg','-v','error','-y','-i',t,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','h264_nvenc','-preset','p5','-rc','vbr','-cq','17','-b:v','0','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',o)
    os.remove(t)
def chay(*a,**k): return sp.run([str(x) for x in a],check=True,**k)
def loi(s): sys.exit('LỖI KỊCH BẢN: '+s)
def kho():
    s=open('kho.js',encoding='utf8').read();a,b=s.split('export const V={');return set(re.findall(r'^ (\w+):\(c,T',a,re.M)),set(re.findall(r'^ ?(\w+):',b,re.M))|{'trang'},set(re.findall(r"'(\w+)':lambda",open('am.py',encoding='utf8').read()))
def kiem(J):
    if not J['ket'].get('xin'): loi('phần kết thiếu "xin": câu con tôm xin 1 like dễ thương')
    if not any(o.get('v')=='chu_to' for o in J['bia'].get('vat',[])): loi('bìa thiếu câu móc (chu_to)')
    n,v,t=kho()
    for i,q in enumerate(J['canh']+[J['bia']],1):
        ten=f'cảnh {i}' if i<=len(J['canh']) else 'bìa'
        if 'rieng' in q: continue
        if q.get('nen','ao') not in n: loi(f'{ten}: không có nền "{q.get("nen")}". Có: {sorted(n)}')
        for o in q.get('vat',[]):
            if o.get('v') not in v: loi(f'{ten}: không có vật "{o.get("v")}". Có: {sorted(v)}')
            if o.get('tieng','khong')!='khong' and o['tieng'] not in t: loi(f'{ten}: không có tiếng "{o["tieng"]}". Có: {sorted(t)}')
        for _,b in q.get('tieng',[]):
            if b not in t: loi(f'{ten}: không có tiếng "{b}"')
        for w,_ in q.get('loi',[]):
            if w not in GIONG: loi(f'{ten}: không có vai "{w}"')
def giong(J,ra):
    CA=J['canh']+[{'loi':[['T',J['ket']['xin']]]}]
    os.makedirs('giong',exist_ok=True);viec=[]
    for i,q in enumerate(CA):
        for j,(w,s) in enumerate(q.get('loi',[])):
            f=TEP(w,s)+'.wav'
            if not os.path.exists(f): viec.append([f,GIONG[w][0],doc(s)]) if [f,GIONG[w][0],doc(s)] not in viec else 0
    if viec:
        open('giong/_vo.py','w',encoding='utf8').write(LAM_VO);P=[]
        for k in range(2):
            if viec[k::2]: json.dump(viec[k::2],open(f'giong/_v{k}.json','w'),ensure_ascii=False);P.append(sp.Popen([CH.get('python',sys.executable),'giong/_vo.py',f'giong/_v{k}.json',CH['whisper']],env={**os.environ,**CH.get('env',{})},stderr=open(f'giong/_v{k}.log','w')))
        if any(p.wait() for p in P): sys.exit('LỖI: thu giọng hỏng, xem giong/_v0.log')
    shutil.rmtree(ra+'/g',ignore_errors=True);os.makedirs(ra+'/g');SIL='silenceremove=start_periods=1:start_threshold=-42dB';L=[]
    for i,q in enumerate(CA):
        for j,(w,s) in enumerate(q.get('loi',[])): L.append((f'{i}_{j}',w,s,i,j))
    def go(x):
        id,w,s,*_=x;g,p,t=GIONG[w];r=f'rubberband=pitch={p}:tempo={t}:formant=shifted,' if p else f'rubberband=tempo={t},'
        chay('ffmpeg','-v','error','-y','-i',TEP(w,s)+'.wav','-af',f'{SIL},areverse,{SIL},areverse,{r}highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-2','-ar','48000','-ac','1',f'{ra}/g/{id}.wav')
    list(ThreadPoolExecutor(4).map(go,L));yeu=[]
    for *_,w,s,i,j in L:
        k=json.load(open(TEP(w,s)+'.json'))
        if k[0]<.9: yeu.append(k)
    return L,yeu
NANG=lambda s:len(s)+5*sum(s.count(x) for x in ',:')+9*sum(s.count(x) for x in '.!?')
def cau(s):
    P=[];cur=''
    for a in re.split(r'(?<=[,.!?:]) ',s):
        if cur and len(cur)+len(a)>36: P.append(cur);cur=a
        else: cur=(cur+' '+a).strip()
    P.append(cur);R=[]
    for a in P:
        while len(a)>44:
            m=min((k for k,c in enumerate(a) if c==' '),key=lambda k:abs(k-len(a)/2) if len(a)<=84 else abs(k-40));R.append(a[:m]);a=a[m+1:]
        R.append(a)
    return R
def bien(J,ra,L):
    t=.12;tl=[];CN=[];theo={}
    for id,w,s,i,j in L: theo.setdefault(i,[]).append((id,w,s))
    for i,q in enumerate(J['canh']):
        t0=0 if i==0 else t+.28;t=t0+(.12 if i==0 else q.get('truoc',.42));CL=[]
        for j,(id,w,s) in enumerate(theo.get(i,[])):
            if j: t+=q.get('nghi',.22)
            f=wave.open(f'{ra}/g/{id}.wav');d=f.getnframes()/48000;P=cau(s);tot=NANG(s);a=0;PP=[]
            for p in P: PP.append([p,round(t+d*a/tot,3)]);a+=NANG(p)+1
            o=dict(id=id,w=w,t=round(t,3),d=round(d,3),s=s,P=PP,lang=1 if (w!='N' and d<2.2) else 0);tl.append(o);CL.append(o);t+=d
        t+=q.get('sau',.1);CN.append(dict(t0=round(t0,3),CL=CL,q=q))
    tk=round(t+.35,3)
    for k,c in enumerate(CN): c['het']=CN[k+1]['t0'] if k+1<len(CN) else tk
    id,w,x,*_=L[-1];d=wave.open(f'{ra}/g/{id}.wav').getnframes()/48000;tx=round(tk+1.5,3);J['ket']['tx']=tx;J['ket']['dx']=round(d,3);tl.append(dict(id=id,w=w,t=tx,d=round(d,3),s=x,P=[[p,round(tx+d*sum(map(NANG,cau(x)[:n]))/NANG(x),3)] for n,p in enumerate(cau(x))],lang=0));end=math.ceil((tx+d+1.3)*30)/30;TI=[];C2=[]
    def luc(x,c,ten):
        if isinstance(x,(int,float)): return c['t0']+x
        if x=='cuoi': return c['het']
        m=re.fullmatch(r'(?:@(\d+)|#(?:(\d+):)?(.+?))\s*([+-]\d*\.?\d+)?',x)
        if not m: loi(f'{ten}: thời điểm "{x}" sai khuôn')
        l,l2,tu,cg=m.groups();cg=float(cg or 0)
        if l:
            if int(l)>len(c['CL']): loi(f'{ten}: không có câu {l}')
            return c['CL'][int(l)-1]['t']+cg
        for k,o in enumerate(c['CL'],1):
            if l2 and k!=int(l2): continue
            p=o['s'].lower().find(tu.lower())
            if p>=0: return o['t']+o['d']*NANG(o['s'][:p])/NANG(o['s'])+cg-.06
        loi(f'{ten}: lời không có từ "{tu}"')
    MAU=['#ffe45c','#ff5fa2','#46b7e8','#2ee6b8','#ff9f1c','#8f6bff'];NOI='osd'
    def vat(L,c,ten,tl0=None):
        R=[]
        for o in L:
            o=dict(o);co='luc' in o;o['t0']=round(luc(o['luc'],c,ten),3) if co else c['t0']-1;o['t1']=round(luc(o['het'],c,ten),3) if 'het' in o else 1e9
            o['vaoS']=1 if co else 0;o.setdefault('vao','bat')
            if 'di' in o:
                x,y,s,r=o.get('x',960),o.get('y',540),o.get('s',1),o.get('r',0);D=[]
                for p in o['di']: 
                    a=[*p[1:]]+[None]*(5-len(p));x,y,s,r=[u if u is not None else z for u,z in zip(a,(x,y,s,r))];D.append([round(luc(p[0],c,ten),3),x,y,s,r])
                o['di']=D
            if 'moc' in o: o['moc']=[round(luc(m,c,ten),3) for m in o['moc']]
            if 'cho' in o: o['cho']=round(luc(o['cho'],c,ten)-o['t0'],3)
            elif not co: o['cho']=round(c['t0']+.4-o['t0'],3)
            if co and tl0 is not None:
                n=o.get('tieng') or {'chu_to':'pop','nhan':'pop','so':'ding','tich':'ding','dau':'boing','the':'pop','tao':'bong','tom':'boing','dan':'bong'}.get(o['v']) or {'tren':'thum','trai':'vut','phai':'vut','duoi':'vut'}.get(o['vao'])
                if n and n!='khong': TI.append([o['t0'],n,round(max(-.8,min(.8,(o.get('x',960)-960)/960)),2)])
            R.append(o)
        return R
    for i,c in enumerate(CN):
        q=c['q'];ten=f'cảnh {i+1}';het=CN[i+1]['t0'] if i+1<len(CN) else tk;mq=q.get('may') or [[0,960,540,1],['cuoi',960,540,1.06]]
        M=[[round(het if p[0]=='cuoi' else luc(p[0],c,ten),3),*p[1:]] for p in mq]
        z=dict(t0=c['t0'],noi=q.get('noi',NOI[i%3]),mau=q.get('mau',MAU[i%6]),nhac=q.get('nhac','dau'),nen=q.get('nen','tia'),nenO=q.get('nenO',{}),may=M,vat=vat(q.get('vat',[]),c,ten,1))
        if 'buoi' in q: z['nenK']=[[round(het if p[0]=='cuoi' else luc(p[0],c,ten),3),p[1]] for p in q['buoi']]
        if 'rieng' in q: z['rieng']=q['rieng']
        for a,n in q.get('tieng',[]): TI.append([round(luc(a,c,ten),3),n,0])
        C2.append(z)
    ck=dict(t0=tk,CL=[]);C2.append(dict(t0=tk,ket=1,noi='s',mau='#ffe45c'));TI+= [[tk+.2,'tada',0],[tk+.9,'pop',0],[tx-.1,'boing',.6],[tx+d*.8,'ding',.6]]
    cb=dict(t0=0,CL=[]);b=J['bia'];TI.sort();R=[]
    for x in TI:
        if not R or x[0]-R[-1][0]>.07 or x[1]!=R[-1][1]: R.append(x)
    n=int(end*30)+3;env=np.zeros(n)
    for o in tl:
        x=np.frombuffer(wave.open(f"{ra}/g/{o['id']}.wav").readframes(10**9),np.int16).astype(float);e=np.array([np.sqrt((x[k*1600:k*1600+1600]**2).mean()) for k in range(len(x)//1600)]);e=np.clip(e/np.percentile(e,92),0,1)**.8;a=round(o['t']*30);env[a:a+len(e)]=np.maximum(env[a:a+len(e)],e[:n-a])
    T=dict(ten=J['ten'],end=end,tl=tl,env=[round(float(v),2) for v in env],canh=C2,tieng=R,nhac=J.get('nhac',{}),rieng=J.get('jsRieng'),ket=dict(J['ket'],t=tk,vat=vat(J['ket'].get('vat',[]),ck,'kết')),bia=dict(nen=b.get('nen','tia'),nenO=b.get('nenO',{}),may=[[0,*b.get('may',[960,540,1])]],vat=[dict(o,t0=-9,t1=1e9,vao='bat') for o in b['vat']]))
    json.dump(T,open('ra/tl.json','w',encoding='utf8'),ensure_ascii=False);json.dump(T,open(ra+'/tl.json','w',encoding='utf8'),ensure_ascii=False);return T
def web():
    try: urllib.request.urlopen(f'http://127.0.0.1:{CONG}/index.html',timeout=2);return None
    except Exception: p=sp.Popen(['node','serve.js',str(CONG)]);time.sleep(1.2);return p
def soi(T,ra,moi=3):
    c=[q['t0'] for q in T['canh']]+[T['end']];F=[]
    for a,b in zip(c,c[1:]): n=max(moi,round((b-a)/1.5));F+=[round((a+.6+(b-a-.8)*k/(n-1))*60) for k in range(n)]
    F.append(99999);shutil.rmtree(ra+'/soi',ignore_errors=True);os.makedirs(ra+'/soi');P=[sp.Popen(['node','anh.js',str(CONG),ra+'/soi',','.join(map(str,F[k::TIENTRINH]))]) for k in range(min(TIENTRINH,len(F)))]
    if any(p.wait() for p in P): sys.exit('LỖI: vẽ khung hỏng')
    fs=sorted(os.listdir(ra+'/soi'));B=[]
    bia=[f for f in fs if f.startswith('99999')];fs=[f for f in fs if f not in bia]
    for i,n in enumerate([fs[k:k+24] for k in range(0,len(fs),24)]+[bia]): # bìa khác cỡ nên để bảng riêng
        o=f'{ra}/bang-{i+1}.jpg';L=ra+'/soi/_l.txt';open(L,'w').write(''.join(f"file '{f}'\nduration 1\n" for f in n));chay('ffmpeg','-v','error','-y','-f','concat','-i',L,'-vf',f'scale=560:-1,tile=4x{math.ceil(len(n)/4)}:padding=4','-frames:v','1','-q:v','3',o);B.append(o)
    return B
def trung(T,ra):
    """dựng bản 2 hình/giây rồi chạy kiem-trung-khung.py (luật mọi khung hình khác nhau) trước khi xuất 4K"""
    n=int(T['end']*2);F=[k*30 for k in range(n)];d=ra+'/trung';shutil.rmtree(d,ignore_errors=True);os.makedirs(d);P=[sp.Popen(['node','anh.js',str(CONG),d,','.join(map(str,F[k::TIENTRINH]))]) for k in range(TIENTRINH)]
    if any(p.wait() for p in P): sys.exit('LỖI: vẽ khung hỏng')
    for i,f in enumerate(sorted(os.listdir(d))): os.rename(f'{d}/{f}',f'{d}/{i:04}.jpg')
    o=f"{ra}/Tim_{T['ten']}_nhe.mp4";chay('ffmpeg','-v','error','-y','-framerate','2','-i',d+'/%04d.jpg','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',o);return sp.run([sys.executable,CH.get('kiemTrung','kiem-trung-khung.py'),o,'--nguong','9'],capture_output=True,text=True).stdout
def srt(T,f):
    h=lambda t:f'{int(t//3600):02}:{int(t//60)%60:02}:{int(t)%60:02},{int(t*1000)%1000:03}';o='';i=0
    for l in T['tl']:
        for k,p in enumerate(l['P']): i+=1;b=l['P'][k+1][1] if k+1<len(l['P']) else l['t']+l['d'];o+=f'{i}\n{h(p[1])} --> {h(b)}\n{p[0]}\n\n'
    open(f,'w',encoding='utf8').write(o)
def main():
    a=[x for x in sys.argv[1:] if not x.startswith('--')];tg='--tu-goi' in sys.argv
    if tg: T=json.load(open(a[0]+'/tl.json',encoding='utf8'));J=dict(so=T['so'],ten=T['ten'])
    else: J=json.load(open(a[0],encoding='utf8'));kiem(J)
    if '--kiem' in sys.argv: return print('Kịch bản đúng khuôn')
    B0=time.time();ra='ra/'+J['ten'];os.makedirs(ra,exist_ok=True)
    if tg: shutil.copyfile(a[0]+'/tl.json','ra/tl.json');chay('ffmpeg','-v','error','-y','-i',a[0]+'/am.flac',ra+'/am.wav');yeu=[]
    else: L,yeu=giong(J,ra);T=bien(J,ra,L)
    print(f'Giọng xong {time.time()-B0:.0f}s, clip dài {T["end"]:.1f}s, {len(T["canh"])} cảnh',flush=True)
    for y in yeu: print('  NGHE LẠI:',y)
    if '--goi' in sys.argv:
        import am;g='goi/'+J['ten'];os.makedirs(g,exist_ok=True);am.tron(T,ra+'/g',ra+'/am.wav');chay('ffmpeg','-v','error','-y','-i',ra+'/am.wav',g+'/am.flac');T['so']=J['so'];json.dump(T,open(g+'/tl.json','w',encoding='utf8'),ensure_ascii=False);return print('Gói:',g)
    w=web()
    try:
        if '--trung' in sys.argv: return print(trung(T,ra))
        if '--soi' in sys.argv: return print('Bảng ảnh:',soi(T,ra),f'{time.time()-B0:.0f}s')
        if not tg: import am;am.tron(T,ra+'/g',ra+'/am.wav')
        n=round(T['end']*60);k=TIENTRINH*2;P=[(round(n*i/k),round(n*(i+1)/k),f'{ra}/d{i}.mp4') for i in range(k)]
        with ThreadPoolExecutor(TIENTRINH) as e: list(e.map(quay,P))
        sp.run(['node','anh.js',str(CONG),ra,'99999'],check=True);ten=f"Tim_Tap{J['so']}_{J['ten']}";O=CH.get('ra','ra')+'/'+ten;os.makedirs(CH.get('ra','ra'),exist_ok=True)
        open(ra+'/l.txt','w').write(''.join(f"file 'd{i}.mp4'\n" for i in range(k)));M=f'{ra}/{ten}'
        chay('ffmpeg','-v','error','-y','-f','concat','-i',ra+'/l.txt','-i',ra+'/am.wav','-c:v','copy','-c:a','aac','-b:a','320k','-t',T['end'],'-movflags','+faststart',M+'_4K60.mp4')
        chay('ffmpeg','-v','error','-y','-i',M+'_4K60.mp4','-vf','scale=1280:-2,fps=30',*(['-c:v','h264_nvenc','-preset','p6','-rc','vbr','-cq','23','-b:v','0'] if NV else ['-crf','22']),'-c:a','aac','-b:a','160k','-movflags','+faststart',M+'_xem.mp4')
        if '--50' in sys.argv:
            br=int(48e6*8/T['end']/1000-200)
            if NV: chay('ffmpeg','-v','error','-y','-i',M+'_4K60.mp4','-c:v','h264_nvenc','-preset','p7','-rc','vbr','-multipass','fullres','-spatial-aq','1','-temporal-aq','1','-bf','3','-b:v',f'{br}k','-maxrate',f'{br*2}k','-bufsize',f'{br*4}k','-c:a','aac','-b:a','160k','-movflags','+faststart',M+'_50MB.mp4')
            for p in() if NV else(1,2): chay('ffmpeg','-v','error','-y','-i',M+'_4K60.mp4','-c:v','libx264','-preset','medium','-b:v',f'{br}k','-pass',p,'-passlogfile',ra+'/p2',*(['-an','-f','null',os.devnull] if p==1 else ['-c:a','aac','-b:a','160k','-movflags','+faststart',M+'_50MB.mp4']))
        chay('ffmpeg','-v','error','-y','-i',f'{ra}/99999.jpg','-q:v','2',M+'_bia.jpg');srt(T,M+'_phu-de.srt')
        # tự kiểm
        q=json.loads(sp.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_type,width,height,avg_frame_rate,nb_read_packets,duration','-of','json',M+'_4K60.mp4'],capture_output=True,text=True).stdout)['streams'];v=[s for s in q if s['codec_type']=='video'][0]
        d=sp.run(['ffmpeg','-hide_banner','-i',M+'_xem.mp4','-vf','blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.0003:d=0.7','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
        I=re.findall(r'I:\s+(-?[\d.]+) LUFS',d)[-1];pk=re.findall(r'Peak:\s+(-?[\d.]+)',d)[-1];K=[]
        if (v['width'],v['height'])!=(3840,2160) or v['avg_frame_rate']!='60/1': K.append('sai cỡ/khung')
        if int(v['nb_read_packets'])!=n: K.append(f"thiếu khung {v['nb_read_packets']}/{n}")
        if 'black_start' in d: K.append('có đoạn đen')
        if 'freeze_start' in d: K.append('có đoạn đứng hình '+str(re.findall(r'freeze_start: ([\d.]+)',d)))
        if abs(float(I)+14)>1.2 or float(pk)>-.8: K.append(f'âm lượng {I} LUFS đỉnh {pk}')
        for x in('_4K60.mp4','_xem.mp4','_bia.jpg','_phu-de.srt','_50MB.mp4'):
            if os.path.exists(M+x): shutil.copyfile(M+x,O+x)
        for i in range(k): os.remove(f'{ra}/d{i}.mp4')
        print(f"{'ĐẠT' if not K else 'CHƯA ĐẠT: '+'; '.join(K)} | {T['end']:.1f}s {v['width']}x{v['height']} {n} khung, {I} LUFS, {os.path.getsize(M+'_4K60.mp4')/1e6:.0f} MB, làm trong {time.time()-B0:.0f}s\n{O}_4K60.mp4")
    finally:
        if w: w.terminate()
main()
