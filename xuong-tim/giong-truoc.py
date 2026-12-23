"""Thu sẵn giọng mọi clip trong tap/loi-15.txt (python giong-truoc.py), clip nào đã có thì bỏ qua."""
import re
exec(compile(open('lam.py',encoding='utf8').read().rsplit('\nmain()',1)[0],'lam.py','exec'))
for p in re.split(r'(?m)^# ',open('tap/loi-15.txt',encoding='utf8').read())[1:]:
    h,*L=p.strip().split('\n');J=dict(canh=[dict(loi=[[l[0],l[2:]] for l in L if l[0] in 'NTABC' and l[1]==' '])],ket=dict(xin=[l[2:] for l in L if l[0]=='!'][0]));ra='ra/_g'+h.split('|')[1];os.makedirs(ra,exist_ok=True);_,y=giong(J,ra);print(h.split('|')[2],'xong',flush=True)
    for q in y: print('  NGHE LẠI:',q,flush=True)
