"""Đọc mã QR dạng byte của đội hình. Chỉ nhận gói #TA# hợp lệ."""
import base64,zlib,numpy as np
def parse(g):
 n=len(g);v=(n-17)//4
 f=sum(int(g[i if i<6 else i+1,8] if i<8 else g[8,7 if i==8 else 14-i])<<i for i in range(15))
 idx=(f^0x5412)>>10;mask=idx&7
 assert idx>>3==1 or (v==14 and idx>>3==0)
 c=v//7+2;step=((v*4+c*2+1)//(c*2-2))*2
 C=[6]+sorted(n-7-step*i for i in range(c-1))
 fixed=np.zeros_like(g)
 for a in C:
  for b in C:
   if (a,b) not in [(6,6),(6,n-7),(n-7,6)]:fixed[b-2:b+3,a-2:a+3]=1
 fixed[:9,:9]=fixed[:9,-8:]=fixed[-8:,:9]=fixed[:,6]=fixed[6,:]=1
 if v>=7:fixed[:6,-11:-8]=fixed[-11:-8,:6]=1
 right=n-1;bits=[]
 while right>=1:
  if right==6:right=5
  for i in range(n):
   y=i if (right+1)&2 else n-1-i
   for x in (right,right-1):
    if fixed[y,x]:continue
    bits.append(int(g[y,x])^([(x+y)%2,y%2,x%3,(x+y)%3,(y//2+x//3)%2,x*y%2+x*y%3,(x*y%2+x*y%3)%2,((x+y)%2+x*y%3)%2][mask]==0))
  right-=2
 a=bytes(np.packbits(bits[:len(bits)//8*8]))
 B=[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25][v]
 size=len(a)//B-[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30][v]
 if idx>>3==0:B=9;size=len(a)//9-24
 short=B-len(a)%B
 buf=b''.join(a[k:size*B:B]+(a[size*B+k-short:size*B+k-short+1] if k>=short else b'') for k in range(B))
 assert buf[0]>>4==4
 length=int.from_bytes(buf[:3 if v>=10 else 2],'big')>>4 & (65535 if v>=10 else 255)
 s=bytes(np.packbits(np.unpackbits(np.frombuffer(buf,dtype=np.uint8))[20 if v>=10 else 12:]))[:length]
 assert s.startswith(b'#TA#'),s[:16]
 d=zlib.decompressobj()
 raw=d.decompress(base64.b64decode(s[4:]),65536)
 if not d.eof:raise ValueError("Dữ liệu QR quá dài hoặc thiếu")
 return raw
def scan(r):
 p=np.unpackbits(np.frombuffer(bytes.fromhex(''.join(r['bitmap'])),dtype=np.uint8)).reshape(-1,r.get('width',240))
 def span(z):
  w=np.where(z.sum(1)>15)[0]
  return int(w[0]),int(w[-1]-w[0]+1)
 y,h=span(p);x,w=span(p.T)
 def score(g):
  t=np.arange(8,len(g)-8)%2==0
  return np.mean((g[6,8:-8]!=t)|(g[8:-8,6]!=t))
 def grid(n,dx=0,dy=0,dw=0,dh=0):
  t=(np.arange(n)+.5)/n
  return p[np.ix_((y+dy+t*(h+dh)).astype(int),(x+dx+t*(w+dw)).astype(int))]
 n=min(range(41,106,4),key=lambda n:score(grid(n)))

 for delta in [(0,0,0,0)]+[(a,b,c,d) for a,c in [(0,0),(-.5,1),(.5,-1),(-.5,0),(.5,0),(0,1),(0,-1)] for b,d in [(0,0),(-.5,1),(.5,-1),(-.5,0),(.5,0),(0,1),(0,-1)]]:
  g=grid(n,*delta)
  try:payload=parse(g)
  except (ValueError, AssertionError, IndexError, zlib.error):
   continue
  return [n,base64.b64encode(np.packbits(g)).decode()], unpack(payload)
 raise ValueError('Không đọc được QR đội hình')

def unpack(s):
 return [row[0] for row in entries(s)]

def entries(s):
 from io import BytesIO
 f=BytesIO(s)
 def num(n):
  b=f.read(n)
  if len(b)!=n:raise ValueError('Thiếu dữ liệu QR')
  return int.from_bytes(b,'big')
 def parse():
  c=num(1)
  if c<128:return c
  if c>=224:return c-256
  if c in (204,205,206,207):return num(1<<(c-204))
  if 128<=c<144:return {parse():parse() for _ in range(c-128)}
  if 144<=c<160:return [parse() for _ in range(c-144)]
  if 160<=c<192:return f.read(c-160)
  if c==192:return None
  if c in (194,195):return c==195
  if c in (199,200,201):
   n=num(1<<(c-199))
   return ['ext',num(1),f.read(n).hex()]
  if c in (202,203):
   import struct
   return struct.unpack('>f' if c==202 else '>d',f.read(4 if c==202 else 8))[0]
  if c in (208,209,210,211):return int.from_bytes(f.read(1<<(c-208)),'big',signed=True)
  if c in (217,218,219):return f.read(num(1<<(c-217)))
  if c in (220,221):
   size=num(2 if c==220 else 4)
   if size>256:raise ValueError('Mảng QR quá lớn')
   return [parse() for _ in range(size)]
  raise ValueError(c,f.tell())
 data=parse()
 return data[2]

def decode_saved(pair):
 n,encoded=pair
 grid=np.unpackbits(np.frombuffer(base64.b64decode(encoded),dtype=np.uint8))[:n*n].reshape(n,n)
 return parse(grid)
