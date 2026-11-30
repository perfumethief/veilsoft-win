from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import math,copy
root=Path('/usr/share/fonts/opentype/urw-base35');dest=Path('new-fonts');dest.mkdir(exist_ok=True)
# Deliberately different proportions: open serif italic, wide optical grotesk, and precise elongated mono.
specs=[
 ('Sillage','NimbusRoman-Italic.otf',1.06,1.11,.045,'Italic',-17),
 ('Parallax','NimbusSans-Regular.otf',.94,1.12,.19,'Oblique',-10),
 ('Filament','NimbusMonoPS-Regular.otf',.86,1.17,.025,'Regular',0),
]
for name,source,sx,sy,slant,style,angle in specs:
 f=TTFont(root/source); gs=f.getGlyphSet(); order=f.getGlyphOrder(); family='Veilradio '+name; ps='Veilradio-'+name+'-'+style
 b=FontBuilder(f['head'].unitsPerEm,isTTF=False);b.setupGlyphOrder(order);b.setupCharacterMap(f.getBestCmap())
 tr=(sx,0,slant,sy,0,0);chars={};metrics={}
 for g in order:
  w=f['hmtx'][g][0];adv=round(w*sx+(7 if w else 0));p=T2CharStringPen(adv,gs)
  gs[g].draw(TransformPen(p,tr));chars[g]=p.getCharString(private=None,globalSubrs=None)
  bp=BoundsPen(gs);gs[g].draw(TransformPen(bp,tr));metrics[g]=(adv,math.floor(bp.bounds[0]) if bp.bounds else 0)
 b.setupHorizontalMetrics(metrics);h=f['hhea'];o=f['OS/2']
 b.setupHorizontalHeader(ascent=math.ceil(h.ascent*sy),descent=math.floor(h.descent*sy),lineGap=round(h.lineGap*sy),caretSlopeRise=1000,caretSlopeRun=round(-math.tan(math.radians(angle))*1000))
 cp=(f['name'].getDebugName(0) or 'URW')+'; Veilradio optical forms, 2026; modified from '+source
 lic='GNU Affero General Public License v3 with font exception'
 b.setupNameTable({'familyName':family,'styleName':style,'uniqueFontIdentifier':ps+' 1.0','fullName':family+' '+style,'psName':ps,'version':'Version 1.000','copyright':cp,'licenseDescription':lic,'licenseInfoURL':'https://www.gnu.org/licenses/agpl-3.0.html'})
 b.setupOS2(sTypoAscender=round(o.sTypoAscender*sy),sTypoDescender=round(o.sTypoDescender*sy),sTypoLineGap=round(o.sTypoLineGap*sy),usWinAscent=math.ceil(o.usWinAscent*sy),usWinDescent=math.ceil(o.usWinDescent*sy),usWeightClass=400,fsSelection=1 if angle else 64,fsType=0,sxHeight=round(o.sxHeight*sy),sCapHeight=round(o.sCapHeight*sy))
 b.setupPost(italicAngle=angle,underlinePosition=round(f['post'].underlinePosition*sy),underlineThickness=round(f['post'].underlineThickness*sy),isFixedPitch=int(name=='Filament'))
 b.setupCFF(ps,{'FullName':family+' '+style,'FamilyName':family,'Weight':'Regular','version':'1.0','Notice':cp+'; '+lic,'ItalicAngle':angle},chars,{})
 if angle:b.font['head'].macStyle|=2
 for tag in ['GSUB','GPOS']:
  if tag not in f:continue
  t=copy.deepcopy(f[tag]);seen=set()
  def adjust(obj):
   if id(obj) in seen:return
   seen.add(id(obj))
   if isinstance(obj,(list,tuple)):
    for v in obj:adjust(v)
   elif isinstance(obj,dict):
    for v in obj.values():adjust(v)
   elif hasattr(obj,'__dict__'):
    a=getattr(obj,'XCoordinate',None);y=getattr(obj,'YCoordinate',None)
    if isinstance(a,int) and isinstance(y,int):obj.XCoordinate,obj.YCoordinate=round(a*sx+slant*y),round(y*sy)
    for k,v in vars(obj).items():
     if k in ['XAdvance','XPlacement'] and isinstance(v,int):setattr(obj,k,round(v*sx))
     elif k in ['YAdvance','YPlacement'] and isinstance(v,int):setattr(obj,k,round(v*sy))
     else:adjust(v)
  if tag=='GPOS':adjust(t)
  b.font[tag]=t
 out=dest/(ps+'.otf');b.save(out);assert TTFont(out).getBestCmap()==f.getBestCmap()
 print(out,out.stat().st_size)
