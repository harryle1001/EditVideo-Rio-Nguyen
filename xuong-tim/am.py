# Tiếng động và nhạc tổng hợp, dùng chung cho mọi tập
import numpy as np,subprocess
SR=48000;rg=np.random.default_rng(1618)
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def put(b,x,t,g=1.):
    i=int(t*SR);x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x*g
def T(d): return np.arange(int(d*SR))/SR
def lp(x,fc):  # lọc FFT mềm
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(f/fc)**4),len(x))
def bp(x,a,b): return lp(x,b)-lp(x,a)
def bub(f=500,d=.09): t=T(d);return np.sin(2*np.pi*(f*t+f*4*t*t))*np.exp(-t*30)*np.minimum(1,t*300)
def whoosh(d,up=True):
    t=T(d);n=rg.standard_normal(len(t));a=bp(n,300,900);b=bp(n,900,3800);k=t/d if up else 1-t/d;e=np.sin(np.pi*(t/d)**.7)**2;return (a*(1-k)+b*k)*e*.9
def boing(f=170,d=.7): t=T(d);return np.sin(2*np.pi*f*t*(1+.0)+7*np.sin(2*np.pi*11*t)*np.exp(-t*4))*np.exp(-t*5)
def thump(d=.4,f=70): t=T(d);return np.sin(2*np.pi*(f*t+f*.8*(1-np.exp(-t*18))/18*6))*np.exp(-t*11)
def pop(f=900): t=T(.07);return np.sin(2*np.pi*f*t*(1-3*t))*np.exp(-t*60)
def slide(f0,f1,d): t=T(d);f=f0*(f1/f0)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*np.minimum(1,t/d))**.5*.6
def pluck(f,d=.55,b=.5):
    L=int(SR/f);x=rg.uniform(-1,1,L);x=np.convolve(np.r_[x,x[:5]],np.ones(5)/5,'same')[:L];out=np.zeros(int(d*SR));n=len(out)
    cur=x;i=0
    while i<n:
        m=min(L,n-i);out[i:i+m]=cur[:m];cur=.5*(cur+np.roll(cur,1))*.994;i+=L
    t=T(d);return out[:len(t)]*np.exp(-t*4)
f0=lambda m:440*2**((m-69)/12)
def mar(m,d=1.1): t=T(d);f=f0(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*5)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*16)+.12*np.sin(2*np.pi*9.5*f*t)*np.exp(-t*40))*np.minimum(1,t*500)
def bell(m,d=2.4): t=T(d);f=f0(m);return np.sin(2*np.pi*f*t+1.6*np.exp(-t*3)*np.sin(2*np.pi*3.5*f*t))*np.exp(-t*2.2)*np.minimum(1,t*300)
def pad(ms,d,br=1400):
    t=T(d);o=np.zeros((2,len(t)))
    for m in ms:
        for c in(0,1):
            for dt in(-.09,.0,.08): 
                f=f0(m+dt*(1 if c else -1));ph=rg.uniform(0,1);o[c]+=2*((f*t+ph)%1)-1
    e=np.minimum(1,t/.9)*np.minimum(1,(d-t)/.9);return np.array([lp(o[0],br),lp(o[1],br)])*e/len(ms)/3
def bass(m,d): t=T(d);f=f0(m);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.minimum(1,t*80)*np.exp(-t*1.6)*np.minimum(1,(d-t)*30)
def hat(): t=T(.05);n=rg.standard_normal(len(t));return (n-lp(n,7000))*np.exp(-t*90)
def clap(): t=T(.16);return bp(rg.standard_normal(len(t)),900,3200)*np.exp(-t*30)
def knock(): t=T(.16);return (np.sin(2*np.pi*310*t)+.6*np.sin(2*np.pi*742*t))*np.exp(-t*38)+bp(rg.standard_normal(len(t)),1500,5000)*np.exp(-t*160)*.5
def siren(d): t=T(d);f=620+240*np.sin(2*np.pi*1.7*t);return np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR))*np.minimum(1,t*4)*np.minimum(1,(d-t)*4)
def crack():
    x=np.zeros(int(.5*SR))
    for q in rg.uniform(0,.3,26)**1.6: put(x,bp(rg.standard_normal(500),2500,9000)*np.exp(-np.arange(500)/70),q,.8)
    return x
maj=[[62,66,69,73],[59,62,66,69],[55,59,62,66],[57,61,64,67]];mi=[[57,60,64,68],[53,57,60,64],[50,53,57,64],[52,56,59,62]];up=[[62,66,69,74],[57,61,64,69],[59,62,66,71],[55,59,62,67]]
KIEU=[[0,2,1,3,2,1,3,2],[0,1,2,3,2,3,1,2],[0,3,1,2,0,2,3,1],[2,0,3,1,2,1,0,3]]
def cric(): 
    x=np.zeros(int(.3*SR));t=T(.045)
    for k in range(3): put(x,np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.045)**2,k*.06)
    return x
TIENG={'pop':lambda i:pop(560+80*(i%5))*.45,'ding':lambda i:bell(81+[0,3,7,5][i%4])*.17,'dinhthap':lambda i:bell(69)*.2,'vut':lambda i:whoosh(.5)*.5,'thum':lambda i:thump(.4,66)*.9,'boing':lambda i:boing(240,.6)*.4,'len':lambda i:slide(260,980,.35)*.35,'xuong':lambda i:slide(780,240,.7)*.35,'coc':lambda i:knock()*.35,'rac':lambda i:crack()*.9,'coi':lambda i:siren(1.6)*.07,'bong':lambda i:bub(300+90*(i%6))*.35,'gio':lambda i:whoosh(1.6)*.35,'de':lambda i:cric()*.09,'tada':lambda i:sum_(74,78,81,86),'tictac':lambda i:sum_t(),'sam':lambda i:lp(rg.standard_normal(int(2*SR)),130)*np.exp(-T(2)*2.2)*5,'mua':lambda i:bp(rg.standard_normal(int(4*SR)),1200,7000)*np.hanning(int(4*SR))*.13,'hut':lambda i:bp(rg.standard_normal(int(.9*SR)),500,2600)*np.sin(np.pi*T(.9)/.9)**2*.4,'quat':lambda i:bp(rg.standard_normal(int(2.6*SR)),400,2600)*np.hanning(int(2.6*SR))*.3*(1+.6*np.sin(2*np.pi*7*T(2.6)))}
def sum_(*q):
    x=np.zeros(int(2.8*SR))
    for i,m in enumerate(q): put(x,bell(m),i*.075,.14)
    return x
def sum_t():
    x=np.zeros(int(2.2*SR))
    for i in range(6): put(x,bell(79 if i%2 else 84,.3),i*.36,.09);put(x,knock(),i*.36,.12)
    return x
def tron(J,giong,ra):
    """J: tl.json; giong: thư mục wav; ra: file wav"""
    DUR=J['end'];N=int(np.ceil(DUR*SR));vo=np.zeros(N);fx=np.zeros((2,N));mu=np.zeros((2,N));nh=J['nhac'];sh=nh.get('giong',0);kt=KIEU[nh.get('kieu',0)%4]
    for o in J['tl']: put(vo,rd(f"{giong}/{o['id']}.wav"),o['t'],1. if o['w']=='N' else 1.05)
    def P(b,x,t,g=1.,p=0.): put(b[0],x,t,g*np.cos((p+1)*np.pi/4)*1.414);put(b[1],x,t,g*np.sin((p+1)*np.pi/4)*1.414)
    bt=60/nh.get('nhip',104);bar=4*bt;CN=J['canh'];noT=[(o['t'],o['t']+o['d']) for o in J['tl'] if o.get('lang')]
    for k in range(int(DUR/bar)+1):
        t=k*bar;c=[q for q in CN if q['t0']<=t+.7][-1];mode=c.get('nhac','dau')
        if mode=='im': continue
        q=[m+sh for m in (mi if mode=='bi' else up if mode=='cu' else maj)[k%4]]
        pd=pad(q,min(bar+.9,DUR-t),900 if mode=='bi' else 1700)
        for ch in(0,1): put(mu[ch],pd[ch],t,.42 if mode=='bi' else .34)
        if t>DUR-3.4: P(mu,bell(q[0]+24),t,.2);continue
        if any(a-.4<t+.5<b+.2 for a,b in noT): continue
        if mode!='bi':
            for j in range(8): P(mu,mar(q[kt[j]]+12+(12 if (k+j)%5==0 else 0)),t+j*bt/2,.15+.05*(j%4==0),.6*np.sin(j*1.9+k))
            if t>2:
                for j,l in((0,1.4),(1.5,.5),(2.5,1.2)): P(mu,bass(q[0]-24,l*bt),t+j*bt,.26)
                for j in range(4): P(mu,thump(.3,58),t+j*bt,.42 if j%2==0 else .16)
                for j in range(8): P(mu,hat(),t+j*bt/2,.035+.03*(j%2),.4)
                for j in(1,3): P(mu,clap(),t+j*bt,.13,-.2)
            if k%2==0: P(mu,bell(q[2]+24),t,.07,.5);P(mu,bell(q[3]+24),t+1.5*bt,.06,-.5)
        else:
            for j in range(8): P(mu,bass(q[0]-24,.45*bt),t+j*bt/2,.20)
            for j in(0,2.5): P(mu,thump(.6,46),t+j*bt,.6)
            for j in range(4): P(mu,mar(q[(j*3)%4]+(24 if j%2 else 12)),t+j*bt,.09,.7*(-1)**j)
    for ch in(0,1):
        w=mu[ch].copy()
        for d,g in((.113,.22),(.183,.16),(.296,.12),(.479,.07)): n=int((d+.007*ch)*SR);mu[ch][n:]+=g*w[:-n]
    w=lp(rg.standard_normal(N),240)*.03;fx[0]+=w;fx[1]+=np.roll(w,999)
    for t in rg.uniform(0,DUR-3,int(DUR)): P(fx,bub(rg.uniform(300,900)),t,rg.uniform(.03,.08),rg.uniform(-.8,.8))
    for q in CN[1:]: P(fx,whoosh(.55),q['t0']-.05,.45)
    for i,(t,n,p) in enumerate(J['tieng']): P(fx,TIENG[n](i),t,1.,p)
    env=lp(np.abs(vo),6);d=1/(1+9.9*np.clip(env/env.max(),0,1));b=mu*(.30+.70*d)*.62+fx*(.55+.45*d)*.55;m=vo*1.25+b*.8
    fo=np.ones(N);n=int(1.6*SR);fo[-n:]=np.linspace(1,0,n)**1.5;m*=fo
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),ra],input=m.T.astype(np.float32).tobytes(),check=True)
