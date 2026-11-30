from pathlib import Path
import math,random,hashlib,unicodedata
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter
from PIL import Image,ImageDraw
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont

# Entirely original monoline masters. Coordinates are in a 100 x 100 cap grid.
# Each / separates separate strokes; vertices are x,y pairs.
S={
'A':'6,100 47,0 53,0 94,100 / 21,65 79,65',
'B':'12,100 12,0 63,0 79,7 86,20 84,35 71,48 12,48 / 65,48 83,56 90,72 86,89 73,100 12,100',
'C':'89,11 73,1 35,1 19,10 10,26 10,75 21,91 37,99 73,99 90,88',
'D':'12,100 12,0 57,0 78,11 88,29 88,70 77,89 57,100 12,100',
'E':'86,0 12,0 12,100 88,100 / 12,48 73,48',
'F':'88,0 12,0 12,100 / 12,48 75,48',
'G':'88,13 73,1 36,1 20,10 10,29 10,72 21,91 38,99 88,99 88,55 58,55',
'H':'12,0 12,100 / 88,0 88,100 / 12,49 88,49',
'I':'17,0 83,0 / 50,0 50,100 / 17,100 83,100',
'J':'84,0 84,77 76,92 63,100 35,100 20,92 12,77 / 51,0 85,0',
'K':'12,0 12,100 / 89,0 12,57 / 48,34 92,100',
'L':'13,0 13,100 88,100',
'M':'8,100 8,0 50,53 92,0 92,100',
'N':'12,100 12,0 88,100 88,0',
'O':'34,0 65,0 81,9 90,27 90,73 81,92 65,100 34,100 18,91 10,74 10,26 19,9 34,0',
'P':'12,100 12,0 65,0 81,9 90,23 87,40 72,52 12,52',
'Q':'34,0 65,0 81,9 90,27 90,73 81,92 65,100 34,100 18,91 10,74 10,26 19,9 34,0 / 59,73 93,110',
'R':'12,100 12,0 65,0 81,9 90,23 87,40 72,52 12,52 / 54,52 90,100',
'S':'87,12 73,2 36,1 18,10 12,25 17,40 30,47 69,54 82,63 88,77 81,91 65,100 29,99 11,87',
'T':'7,0 93,0 / 50,0 50,100',
'U':'12,0 12,73 20,90 35,100 65,100 80,91 88,73 88,0',
'V':'8,0 46,100 53,100 93,0',
'W':'5,0 20,100 48,48 77,100 95,0',
'X':'9,0 91,100 / 91,0 9,100',
'Y':'7,0 50,52 93,0 / 50,52 50,100',
'Z':'10,0 90,0 10,100 90,100',
'0':'34,0 65,0 81,9 89,27 89,73 81,91 65,100 34,100 18,91 10,74 10,26 18,9 34,0 / 22,86 78,15',
'1':'27,18 50,0 50,100 / 19,100 82,100',
'2':'11,16 25,3 41,0 65,0 81,9 89,25 83,40 13,100 91,100',
'3':'13,10 27,1 65,0 83,10 88,27 81,40 64,48 42,48 / 64,48 83,58 90,77 81,91 66,100 28,100 12,88',
'4':'68,0 9,64 91,64 / 68,0 68,100',
'5':'88,0 15,0 13,47 54,47 77,53 89,70 86,85 71,100 31,100 12,88',
'6':'85,11 70,0 38,0 20,11 11,31 11,74 19,91 34,100 65,100 82,90 90,73 83,54 67,47 32,47 11,58',
'7':'10,0 90,0 32,100',
'8':'35,0 65,0 83,10 88,25 81,40 65,48 34,48 18,40 12,25 17,10 35,0 / 34,48 16,59 10,77 19,92 35,100 65,100 82,92 90,77 83,59 65,48',
'9':'89,42 68,53 34,53 18,45 10,28 18,10 34,0 65,0 82,10 89,27 89,70 80,89 62,100 30,100 14,89',
'.':'50,96 50,100',',':'53,96 53,104 42,115',':':'50,33 50,37 / 50,82 50,86',';':'50,33 50,37 / 53,87 53,96 43,107',
'/':'18,107 82,-7','\\':'18,-7 82,107','-':'20,52 80,52','_':'8,107 92,107',
'+':'17,52 83,52 / 50,19 50,85','=':'17,36 83,36 / 17,68 83,68',
'(':'69,-8 48,11 36,38 36,65 48,93 69,111',')':'31,-8 52,11 64,38 64,65 52,93 31,111',
'[':'70,-6 39,-6 39,108 70,108',']':'30,-6 61,-6 61,108 30,108',
'!':'50,0 50,72 / 50,96 50,100','?':'15,18 25,5 42,0 65,0 79,9 86,23 80,37 50,55 50,71 / 50,97 50,100',
'#':'36,0 26,100 / 74,0 64,100 / 15,37 86,37 / 11,67 82,67',
'&':'88,100 24,38 17,19 23,8 39,0 59,0 72,11 74,25 66,38 28,61 16,76 22,90 38,100 56,100 73,90 88,65',
'%':'12,100 88,0 / 25,0 12,8 12,28 25,36 38,28 38,8 25,0 / 75,64 62,72 62,92 75,100 88,92 88,72 75,64',
'@':'88,80 78,99 34,99 14,88 7,65 7,35 17,11 37,0 68,0 88,12 94,31 92,66 79,73 68,66 68,31 48,28 37,40 37,62 48,72 64,65',
'°':'38,0 62,0 70,11 62,22 38,22 30,11 38,0',
"'":'50,0 50,18','"':'35,0 35,18 / 65,0 65,18','*':'50,15 50,67 / 28,26 72,56 / 72,26 28,56',
'|':'50,-10 50,110', '<':'81,10 19,50 81,90','>':'19,10 81,50 19,90',
'\u00b7':'50,52 50,55','\u20ac':'86,10 68,0 43,0 27,11 18,29 18,73 29,90 44,100 68,100 87,89 / 9,39 67,39 / 9,58 62,58',
'$':'87,12 73,2 36,1 18,10 12,25 17,40 30,47 69,54 82,63 88,77 81,91 65,100 29,99 11,87 / 50,-13 50,114',
'Æ':'5,100 36,0 92,0 / 37,0 37,100 93,100 / 15,65 37,65 / 37,50 81,50',
'Œ':'43,0 25,0 12,11 7,28 7,74 15,92 29,100 43,100 43,0 92,0 / 43,50 81,50 / 43,100 92,100',
'Ø':'34,0 65,0 81,9 90,27 90,73 81,92 65,100 34,100 18,91 10,74 10,26 19,9 34,0 / 3,110 96,-10',
'Ł':'19,0 19,100 91,100 / 9,65 55,33',
'Ð':'15,100 15,0 57,0 78,11 88,29 88,70 77,89 57,100 15,100 / 4,49 40,49',
'Þ':'12,0 12,100 / 12,22 65,22 81,29 88,43 81,58 65,67 12,67',
'ẞ':'12,100 12,0 60,0 79,9 83,26 65,44 49,44 70,56 87,74 83,89 67,100 39,100',
}
ACCENTS={'\u0300':'34,-25 57,-11','\u0301':'43,-11 66,-25','\u0302':'26,-12 49,-27 76,-12','\u0303':'23,-14 37,-25 50,-22 65,-14 78,-24','\u0308':'32,-20 32,-17 / 68,-20 68,-17','\u030a':'39,-16 39,-26 50,-31 61,-26 61,-16 50,-10 39,-16','\u0304':'23,-18 77,-18','\u030c':'26,-25 50,-12 76,-25','\u0327':'50,100 48,110 60,115 51,122 40,122','\u0328':'53,100 41,113 47,122 62,122'}
# Pixel grid 4 units/pixel. Compact: cap height 492, x span 372, advance 400.
RES=4; CAP=123; W=93; X0=7; Y0=52; ADV=400; H=220; PW=106
def paths(c):
 if c in S:return S[c]
 d=unicodedata.normalize('NFD',c)
 if len(d)>1 and d[0] in S and all(a in ACCENTS for a in d[1:]):
  return S[d[0]]+' / '+' / '.join(ACCENTS[a] for a in d[1:])
 return None
def parse(st):return [[tuple(float(n) for n in p.split(',')) for p in a.strip().split()] for a in st.split('/') if a.strip()]
settings={'Fresh':(10.2,0.8,0.032,2),'Dry':(11.0,1.35,0.10,4),'Trace':(11.4,1.9,0.19,6)}
def bitmap(c,variant,alt=0):
 # Deterministic slight baseline, pressure and wear variation by glyph/alternate.
 stroke,edge,drop,npatch=settings[variant];seed=int.from_bytes(hashlib.sha256((variant+c+str(alt)).encode()).digest()[:8],'big');rng=np.random.default_rng(seed)
 im=Image.new('L',(PW,H));d=ImageDraw.Draw(im)
 yoff=rng.uniform(-1.6,1.6);xoff=rng.uniform(-1,1);tilt=rng.uniform(-.009,.009)
 for a in parse(paths(c)):
  coords=[(X0+xoff+W*x/100+tilt*(y*CAP/100),Y0+yoff+CAP*y/100) for x,y in a]
  # Slightly uneven stroke widths by stroke, subdued rounded ink ends.
  wt=max(6,round(stroke+rng.uniform(-1.6,1.6)))
  if len(coords)==1:coords.append((coords[0][0],coords[0][1]+1))
  d.line(coords,fill=255,width=wt,joint='curve')
  for xx,yy in [coords[0],coords[-1]]:d.ellipse((xx-wt*.4,yy-wt*.4,xx+wt*.4,yy+wt*.4),fill=255)
 mask=np.array(im)>0
 if mask.sum()<10:return mask
 dist=distance_transform_edt(mask)
 # Ink transfer is irregular principally around outer edges, rather than a digital drop-shadow.
 noise=gaussian_filter(rng.random(mask.shape),1.05);lo,hi=np.percentile(noise,[5,95]);noise=np.clip((noise-lo)/(hi-lo+1e-6),0,1)
 worn=mask & (dist>(edge*.15+noise*edge))
 # Finely distributed pinholes of varying pressure. A few short local misses on the stroke.
 pix=np.argwhere(worn);holes=Image.new('L',(PW,H));hd=ImageDraw.Draw(holes)
 for k in range(max(1,int(len(pix)*drop/10))):
  yy,xx=pix[rng.integers(len(pix))];rx=rng.uniform(.6,1.6 if variant=='Fresh' else 2.4);ry=rng.uniform(.6,1.8 if variant=='Fresh' else 2.8)
  hd.ellipse((xx-rx,yy-ry,xx+rx,yy+ry),fill=255)
 # Irregular transfer zones with tiny elongated edge gaps, deliberately not wholesale missing letters.
 for k in range(npatch if len(pix)>180 else 1):
  yy,xx=pix[rng.integers(len(pix))];rx=rng.uniform(1.0,2.5 if variant=='Fresh' else 4.2);ry=rng.uniform(1.5,3 if variant=='Fresh' else 5.5)
  hd.ellipse((xx-rx,yy-ry,xx+rx,yy+ry),fill=255)
 worn&=~(np.array(holes)>0)
 # Retain recognisability on tiny punctuation.
 if worn.sum()<mask.sum()*.60 and variant!='Trace':worn=mask & (dist>(edge*.12+noise*edge*.70))
 if worn.sum()<max(8,mask.sum()*.45):worn=mask
 return worn

def vecmask(mask):
 # Boundary tracing on a raster only at design precision, followed by simplification.
 ys,xs=np.nonzero(mask);edges={}
 def add(a,b):edges.setdefault(a,[]).append(b)
 hh,ww=mask.shape
 for y,x in zip(ys.tolist(),xs.tolist()):
  if y==0 or not mask[y-1,x]:add((x,y),(x+1,y))
  if x==ww-1 or not mask[y,x+1]:add((x+1,y),(x+1,y+1))
  if y==hh-1 or not mask[y+1,x]:add((x+1,y+1),(x,y+1))
  if x==0 or not mask[y,x-1]:add((x,y+1),(x,y))
 def direction(a,b):return {(1,0):0,(0,1):1,(-1,0):2,(0,-1):3}[(b[0]-a[0],b[1]-a[1])]
 def pop(a,prev=None):
  opts=edges[a]
  if prev is None:i=0
  else:
   d=direction(prev,a);i=min(range(len(opts)),key=lambda k:([1,0,3,2].index((direction(a,opts[k])-d)%4)))
  b=opts.pop(i)
  if not opts:del edges[a]
  return b
 loops=[]
 while edges:
  a=next(iter(edges));b=pop(a);pts=[a];prev=a
  while b!=a:
   pts.append(b)
   if b not in edges:break
   prev,b=b,pop(b,prev)
  if b==a and len(pts)>=4:
   # remove collinear corners
   p=[]
   for i in range(len(pts)):
    a0=pts[(i-1)%len(pts)];a1=pts[i];a2=pts[(i+1)%len(pts)]
    if (a1[0]-a0[0])*(a2[1]-a1[1])!=(a1[1]-a0[1])*(a2[0]-a1[0]):p.append(a1)
   if len(p)>=3:loops.append(p)
 return loops

def name(c):return 'uni%04X'%ord(c)
chars=list(S)+[chr(i) for i in range(0xC0,0x17F) if chr(i).isupper() and chr(i) not in S and paths(chr(i))]
chars=list(dict.fromkeys(chars))
D=Path('lot-ink-compact-fonts');D.mkdir(exist_ok=True)
for v in settings:
 family='Veilradio Lot Ink Compact '+v; ps='Veilradio-LotInkCompact-'+v
 order=['.notdef','space']+[name(c) for c in chars]+[name(c)+'.alt' for c in chars if c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789']
 cm={32:'space',160:'space'}
 for c in chars:
  cm[ord(c)]=name(c)
  small=c.lower()
  if len(small)==1:cm[ord(small)]=name(c)
 # typographic punctuation aliases
 for c,a in [('’',"'"),('‘',"'"),('“','"'),('”','"'),('–','-'),('—','-'),('−','-'),('ß','ẞ')]:
  cm[ord(c)]=name(a)
 b=FontBuilder(1000,isTTF=False);b.setupGlyphOrder(order);b.setupCharacterMap(cm)
 metrics={};glyphs={}
 for g in order:
  if g in ['.notdef','space']:
   p=T2CharStringPen(ADV,None)
   if g=='.notdef':
    p.moveTo((32,0));p.lineTo((32,492));p.lineTo((368,492));p.lineTo((368,0));p.closePath();p.moveTo((62,30));p.lineTo((338,30));p.lineTo((338,462));p.lineTo((62,462));p.closePath()
   metrics[g]=(ADV,0 if g=='space' else 32);glyphs[g]=p.getCharString(private=None,globalSubrs=None);continue
  c=chr(int(g.split('.')[0][3:],16));m=bitmap(c,v,int(g.endswith('.alt')))
  p=T2CharStringPen(ADV,None);xs=[]
  for loop in vecmask(m):
   points=[(x*RES,(Y0+CAP-y)*RES) for x,y in loop]
   p.moveTo(points[0]);xs.extend(x for x,y in points)
   for pt in points[1:]:p.lineTo(pt)
   p.closePath()
  metrics[g]=(ADV,min(xs) if xs else 0);glyphs[g]=p.getCharString(private=None,globalSubrs=None)
 b.setupHorizontalMetrics(metrics);b.setupHorizontalHeader(ascent=760,descent=-190,lineGap=32)
 b.setupNameTable({'familyName':family,'styleName':'Regular','uniqueFontIdentifier':ps+' v1.0','fullName':family,'psName':ps,'version':'Version 1.000','copyright':'Veilradio Lot Ink — original glyph designs, 2026.','licenseDescription':'Original typeface designed for Veilradio.'})
 b.setupOS2(sTypoAscender=760,sTypoDescender=-190,sTypoLineGap=32,usWinAscent=760,usWinDescent=190,usWeightClass=400,fsSelection=64,fsType=0,sxHeight=492,sCapHeight=492)
 b.setupPost(italicAngle=0,underlinePosition=-65,underlineThickness=35,isFixedPitch=1)
 b.setupCFF(ps,{'FullName':family,'FamilyName':family,'Weight':'Regular','version':'1.0','Notice':'Original typeface design for Veilradio.'},glyphs,{})
 base=' '.join(name(c) for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');alts=' '.join(name(c)+'.alt' for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')
 fea=f'@LOT_BASE=[{base}]; @LOT_ALT=[{alts}]; lookup alternateInk {{ sub @LOT_BASE by @LOT_ALT; }} alternateInk; feature calt {{ sub @LOT_BASE @LOT_BASE\' lookup alternateInk; }} calt;'
 addOpenTypeFeaturesFromString(b.font,fea)
 out=D/(ps+'.otf');b.save(out);f=TTFont(out);assert f.getBestCmap()[ord('a')]==f.getBestCmap()[ord('A')];assert 'GSUB' in f
 print(out,out.stat().st_size)
