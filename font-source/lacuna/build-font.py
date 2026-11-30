from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
import math, copy

here=Path(__file__).resolve().parent
f=TTFont(here/'NimbusRoman-Italic.otf')
gs=f.getGlyphSet(); upm=f['head'].unitsPerEm
order=f.getGlyphOrder()
family='Veilradio Lacuna'; ps='Veilradio-Lacuna-Italic'
# Narrow editorial shapes with a deep forward lean, lifted upper curves, slight
# reverse curve under the baseline, and a more elongated ascender proportion.
sx=.83; sy=1.16
def refract(p):
 x,y=p
 return (x*sx+.145*y+.000065*y*abs(y), y*sy)
def draw(glyph,pen):
 rec=RecordingPen();glyph.draw(rec)
 for op,pts in rec.value:
  getattr(pen,op)(*[refract(p) for p in pts])
b=FontBuilder(upm,isTTF=False); b.setupGlyphOrder(order);b.setupCharacterMap(f.getBestCmap())
chars={};metrics={}
for name in order:
 width,_=f['hmtx'][name]; advance=max(0,round(width*sx+3)) if width else 0
 pen=T2CharStringPen(advance,gs);draw(gs[name],pen)
 chars[name]=pen.getCharString(private=None,globalSubrs=None)
 bp=BoundsPen(gs);draw(gs[name],bp)
 metrics[name]=(advance,math.floor(bp.bounds[0]) if bp.bounds else 0)
b.setupHorizontalMetrics(metrics)
h=f['hhea'];o=f['OS/2']
b.setupHorizontalHeader(ascent=round(h.ascent*sy),descent=round(h.descent*sy),lineGap=round(h.lineGap*sy),caretSlopeRise=1000,caretSlopeRun=290)
license='GNU Affero General Public License 3 with Font exception'
copyright=f['name'].getDebugName(0)+'; Veilradio Lacuna optical outline study, 2026.'
b.setupNameTable({'familyName':family,'styleName':'Italic','uniqueFontIdentifier':ps+' 1.0','fullName':family+' Italic','psName':ps,'version':'Version 1.000','copyright':copyright,'licenseDescription':license,'licenseInfoURL':'https://www.gnu.org/licenses/agpl-3.0.html'})
b.setupOS2(sTypoAscender=round(o.sTypoAscender*sy),sTypoDescender=round(o.sTypoDescender*sy),sTypoLineGap=round(o.sTypoLineGap*sy),usWinAscent=math.ceil(o.usWinAscent*sy),usWinDescent=math.ceil(o.usWinDescent*sy),usWeightClass=400,fsSelection=1,fsType=0,sxHeight=round(o.sxHeight*sy),sCapHeight=round(o.sCapHeight*sy),yStrikeoutPosition=round(o.yStrikeoutPosition*sy),yStrikeoutSize=round(o.yStrikeoutSize*sy))
angle=-24
b.setupPost(italicAngle=angle,underlinePosition=round(f['post'].underlinePosition*sy),underlineThickness=round(f['post'].underlineThickness*sy))
b.setupCFF(ps,{'FullName':family+' Italic','FamilyName':family,'Weight':'Regular','version':'1.0','Notice':copyright+' '+license,'ItalicAngle':angle},chars,{})
b.font['head'].macStyle |= 2
for tag in ['GSUB','GPOS']:
 if tag not in f:continue
 t=copy.deepcopy(f[tag]);seen=set()
 def adjust(obj):
  if id(obj) in seen:return
  seen.add(id(obj))
  if isinstance(obj,(list,tuple)):
   for item in obj:adjust(item)
  elif isinstance(obj,dict):
   for item in obj.values():adjust(item)
  elif hasattr(obj,'__dict__'):
   a=getattr(obj,'XCoordinate',None);y=getattr(obj,'YCoordinate',None)
   if isinstance(a,int) and isinstance(y,int):
    obj.XCoordinate,obj.YCoordinate=map(round,refract((a,y)))
   for k,v in vars(obj).items():
    if k in ['XAdvance','XPlacement'] and isinstance(v,int):setattr(obj,k,round(v*sx))
    elif k in ['YAdvance','YPlacement'] and isinstance(v,int):setattr(obj,k,round(v*sy))
    else:adjust(v)
 if tag=='GPOS':adjust(t)
 b.font[tag]=t
dest=here.parent.parent/'app/src/main/assets/fonts'/f'{ps}.otf'
b.save(dest)
out=TTFont(dest);assert out.getBestCmap()==f.getBestCmap()
for glyph in out.getGlyphSet().values():glyph.draw(BoundsPen(out.getGlyphSet()))
print(f'{dest}: {len(order)} glyphs, {len(out.getBestCmap())} characters')
