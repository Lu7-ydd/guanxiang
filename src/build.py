# 生成 docs/data.js 与字体子集： python3 src/build.py [ZhuqueFangsong-Regular.ttf]
import json,re,sys,subprocess,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R)
J=json.load(open('src/jing.json'));J[28]['j']='习坎，'+J[28]['j'];J[25]['y'][4]='豮豕之牙，吉。'
B='111111 000000 100010 010001 111010 010111 010000 000010 111011 110111 111000 000111 101111 111101 001000 000100 100110 011001 110000 000011 100101 101001 000001 100000 100111 111001 100001 011110 010010 101101 001110 011100 001111 111100 000101 101000 101011 110101 001010 010100 110001 100011 111110 011111 000110 011000 010110 011010 101110 011101 100100 001001 001011 110100 101100 001101 011011 110110 010011 110010 110011 001100 101010 010101'.split()
assert len(set(B))==64
X={'111':'天','000':'地','100':'雷','011':'风','010':'水','101':'火','001':'山','110':'泽'}
out=[]
for i,b in enumerate(open('src/jie-1.txt').read().strip().split('\n#')):
    L=b.lstrip('#').split('\n');_,py,full,zhu,xiang,zong,shi,qing,cai,jue,yi,ji=L[0].split('|')
    u,l=X[B[i][3:]],X[B[i][:3]]
    assert full==(J[i]['n']+'为'+u if u==l else u+l+J[i]['n']),(i+1,full,u,l)
    assert len(J[i]['y'])==len(L)-1
    out.append(dict(n=J[i]['n'],py=py,full=full,b=B[i],zhu=zhu,ci=J[i]['j'],xiang=xiang,zong=zong,ask=[shi,qing,cai,jue],yi=yi,ji=ji,yao=J[i]['y'],jie=L[1:]))
open('docs/data.js','w').write('// 由 src/build.py 生成。经文为《周易》通行本，白话解读为本应用所写。\nconst GUA = [\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n];\n')
if len(sys.argv)>1:
    t=''.join(o['n']+o['full']+o['zhu']+o['ci']+o['xiang']+''.join(o['yao']) for o in out)+''.join(open('docs/'+f).read() for f in('index.html','app.js'))
    t=''.join(sorted(set(t)|set(map(chr,range(32,127)))))
    open('/tmp/_c.txt','w').write(t)
    subprocess.run(['pyftsubset',sys.argv[1],'--text-file=/tmp/_c.txt','--flavor=woff2','--output-file=docs/fangsong.woff2','--layout-features=*'],check=True)
    from fontTools.ttLib import TTFont
    c=TTFont('docs/fangsong.woff2').getBestCmap();print('缺字',[x for x in t if ord(x) not in c and ord(x)>127],os.path.getsize('docs/fangsong.woff2'))
