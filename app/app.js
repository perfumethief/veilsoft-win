'use strict';
const $=s=>document.getElementById(s), shell=$('shell'), bridge=window.Native;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const native=(fn,...args)=>{try{return bridge?.[fn](...args)}catch(e){console.warn(fn,e)}};
const parse=(str,fallback)=>{try{return JSON.parse(str)}catch{return fallback}};
const storedSettings=read('settings',{});
let settings=Object.assign({theme:'thermal',art:8,viewLock:'auto',skinBrowser:'register',libraryBrowser:'list',hyalFrost:false,themeArt:{thermal:8,terminal:10},visualPools:{},mapEnabled:true,mapMotion:'subtle',mapCount:3,mapZoom:2.8,mapOpacity:78,last:'look',titleFont:'skin',artistFont:'skin',headingFont:'skin',mappingFont:'skin',themeInk:{},themeType:{},customThemes:[null,null,null],linkProvider:'spotify',floatingStyle:'strip',approachCamera:'flight',discord:''},storedSettings);
let customArts=[],previousArtList='',playlists=read('playlists',[]),tracks=[],state={},telegram={},folders=[],tab='player',sub='all',detail=null,query='',lastTrack='',previousLibrary='',previousFolders='',previousScan=false,seeking=false,toastTimer,previousPrimaryStatus="",barcodeTimer;
let syncRun=null, syncHideTimer;
const themeSpecs={
"soft-optical":{"name":"Optical register","art":26,"plate":"HYPERSOFT / 01","title":"signalnarrow","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"35.6812 N / 139.7671 E"},
"soft-plug":{"name":"Glowplug","art":27,"plate":"HYPERSOFT / 02","title":"glowlink","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#45662b","paper":"#f2f6dc","mappingInk":"#3159aa","coords":"35.7042 N / 139.5577 E"},
"soft-vitrine":{"name":"Vitrine / Hypersoft","art":28,"plate":"HYPERSOFT / 03","title":"glowplug","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"37.5665 N / 126.9780 E"},
"soft-fervor":{"name":"Fervor / Hypersoft","art":29,"plate":"HYPERSOFT / 04","title":"delicate","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#ec222b","paper":"#f4eeec","mappingInk":"#3159aa","coords":"35.6586 N / 139.7454 E"},
"soft-folio":{"name":"Folded field","art":30,"plate":"HYPERSOFT / 05","title":"hyper","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"51.2194 N / 4.4025 E"},
"soft-capillary":{"name":"Capillary","art":31,"plate":"HYPERSOFT / 06","title":"glowplug","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#ec222b","paper":"#f4eeec","mappingInk":"#3159aa","coords":"37.5419 N / 126.9837 E"},
"soft-unsealed":{"name":"Unsealed","art":32,"plate":"HYPERSOFT / 07","title":"signalnarrow","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"34.6937 N / 135.5023 E"},
"soft-pellucida":{"name":"Pellucida","art":26,"plate":"HYPERSOFT / 08","title":"delicate","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"35.6618 N / 139.7041 E"},
"soft-transmission":{"name":"Transmission","art":33,"plate":"HYPERSOFT / 09","title":"delicate","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#ec222b","paper":"#f4eeec","mappingInk":"#3159aa","coords":"64.1466 N / 21.9426 W"},
"soft-lacuna":{"name":"Lacuna / Hypersoft","art":30,"plate":"HYPERSOFT / 10","title":"hyper","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"35.6895 N / 139.6917 E"},
"soft-hermetic":{"name":"Hermetic","art":34,"plate":"HYPERSOFT / 11","title":"glowlink","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"37.5426 N / 126.9821 E"},
"soft-iso":{"name":"ISO / 012","art":35,"plate":"HYPERSOFT / 12","title":"iso","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"35.9962 N / 139.7031 E"},
"soft-tide":{"name":"Tide index","art":33,"plate":"HYPERSOFT / 13","title":"glowplug","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"34.7014 N / 135.4949 E"},
"soft-interval":{"name":"Interstice","art":36,"plate":"HYPERSOFT / 14","title":"delicate","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#ec222b","paper":"#f4eeec","mappingInk":"#3159aa","coords":"37.5512 N / 126.9882 E"},
"soft-mineral":{"name":"Mineral","art":37,"plate":"HYPERSOFT / 15","title":"glowlink","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#45662b","paper":"#f2f6dc","mappingInk":"#3159aa","coords":"37.5412 N / 126.9849 E"},
"soft-living":{"name":"Living matter","art":38,"plate":"HYPERSOFT / 16","title":"hyper","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"35.6812 N / 139.7671 E"},
"soft-fracture":{"name":"Delicate fracture","art":39,"plate":"HYPERSOFT / 17","title":"delicate","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#ec222b","paper":"#f4eeec","mappingInk":"#3159aa","coords":"35.6624 N / 139.7038 E"},
"soft-phosphor":{"name":"Phosphor / Hypersoft","art":40,"plate":"HYPERSOFT / 18","title":"glowplug","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#45662b","paper":"#f2f6dc","mappingInk":"#3159aa","coords":"37.5183 N / 127.0473 E"},
"soft-suspensio":{"name":"Suspensio","art":41,"plate":"HYPERSOFT / 19","title":"glowlink","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"35.6369 N / 139.8804 E"},
"soft-hyal":{"name":"Hyal / Hypersoft","art":42,"plate":"HYPERSOFT / 20","title":"iso","artist":"typewriter","heading":"optical","mapping":"index","dark":false,"ink":"#2345a2","paper":"#edf2f3","mappingInk":"#3159aa","coords":"37.5796 N / 126.9770 E"},

 vailed:{name:'Veiled',art:1,plate:'VEILED / 00',title:'optical',artist:'typewriter',heading:'optical',mapping:'index',dark:false,ink:'#171516',paper:'#f5e8e2',mappingInk:'#4358a9'},
 signal:{name:'Signal Dissolves',art:25,plate:'SIGNAL / 25',title:'signalnarrow',artist:'glowplug',heading:'optical',mapping:'index',dark:false,ink:'#2345a2',paper:'#e8eef0',mappingInk:'#3159aa'},
 thermal:{name:'HYAL',art:8,plate:'HYAL / 01',title:'iso',artist:'field',heading:'faded',mapping:'index',dark:false,ink:'#26372d',paper:'#f4f2e0'},
 terminal:{name:'Console',art:10,plate:'CONSOLE / 02',title:'faded',artist:'dry',heading:'faded',mapping:'index',dark:true,ink:'#ddf5e7',paper:'#071e1b'},
 tube:{name:'Tube label',art:8,plate:'TUBE LABEL / 03',title:'field',artist:'field',heading:'index',mapping:'index',dark:false,ink:'#18382b',paper:'#f6f3e2'},
 botanical:{name:'Organza',art:9,plate:'ORGANZA / 04',title:'faded',artist:'dry',heading:'optical',mapping:'index',dark:false,ink:'#353241',paper:'#f0e8ee'},
 instrument:{name:'Instrument',art:10,plate:'INSTRUMENT / 05',title:'iso',artist:'index',heading:'iso',mapping:'iso',dark:true,ink:'#e5f0e9',paper:'#132d30'},
 phosphor:{name:'Membrane',art:11,plate:'MEMBRANE / 06',title:'phosphor',artist:'index',heading:'iso',mapping:'iso',dark:true,ink:'#c9fff0',paper:'#061b17'},
 closure:{name:'Closure',art:12,plate:'CLOSURE / 07',title:'projection',artist:'vellum',heading:'field',mapping:'field',dark:true,ink:'#fff1ed',paper:'#413035'},
 petals:{name:'Falling Petals',art:20,plate:'PETALS / 09',title:'vellum',artist:'faded',heading:'field',mapping:'index',dark:true,ink:'#ffffff',paper:'#49445a',mappingInk:'#ffffff',mappingGlow:''},
 vitrine:{name:'Vitrine / Lacuna',art:22,plate:'VITRINE / 10',title:'lacuna',artist:'sillage',heading:'optical',mapping:'index',dark:true,ink:'#fffaff',paper:'#40394b',mappingInk:'#f7f3ff'},
 folio:{name:'Folio',art:23,plate:'FOLIO / 13',title:'optical',artist:'field',heading:'optical',mapping:'index',dark:true,ink:'#eff8f3',paper:'#233b34',mappingInk:'#ebfaf1'},
 fervor:{name:'Fervor',art:24,plate:'FERVOR / 11',title:'lacuna',artist:'filament',heading:'optical',mapping:'index',dark:true,ink:'#fff1e1',paper:'#403a35',mappingInk:'#ffeddf'},
 approach:{name:'Approach',art:21,plate:'APPROACH / LIVE',title:'faded',artist:'dry',heading:'field',mapping:'index',dark:true,ink:'#f0f2e9',paper:'#18242c',mappingInk:'#f1f2e8'}
};
const validTheme=id=>Object.prototype.hasOwnProperty.call(themeSpecs,id);
const resolveTheme=id=>validTheme(id)?id:'thermal';
settings.theme=resolveTheme(settings.theme);
const themes=Object.fromEntries(Object.entries(themeSpecs).map(([k,v])=>[k,v.name]));
const typography={
signalnarrow:{"name":"Signal Narrow","family":"signalnarrow","file":"fonts/SignalNarrow-Regular.otf","desc":"Hypersoft / tracking included"},
glowlink:{"name":"Glowplug Link","family":"glowlink","file":"fonts/GlowplugLink-Italic.otf","desc":"Hypersoft / tracking included"},
glowplug:{"name":"Glowplug Italic","family":"glowplug","file":"fonts/Glowplug-Italic.otf","desc":"Hypersoft / tracking included"},
delicate:{"name":"Delicate Fracture","family":"delicate","file":"fonts/DelicateFracture-Italic.otf","desc":"Hypersoft / tracking included"},
hyper:{"name":"Hyper","family":"hyper","file":"fonts/Hyper-Regular.otf","desc":"Hypersoft / tracking included"},

 typewriter:{name:'Original Typewriter',family:'VailedTypewriter',file:'Typewriter.otf',desc:'Veiled classic lettering'},
 skin:{name:'Skin default',family:null,file:null,desc:'The typeface curated for this visual family'},
 faded:{name:'Faded Veilwriter',family:'Veilwriter',file:'fonts/Veilwriter-Faded.ttf',desc:'Soft, weathered thermal impression'},
 dry:{name:'Dry Veilwriter',family:'VeilwriterDry',file:'fonts/Veilwriter-Dry.ttf',desc:'Clean archive typewriter'},
 index:{name:'Veil Index',family:'Index',file:'fonts/Veil-Index-Regular.otf',desc:'Precision specimen annotations'},
 iso:{name:'ISO Optical / HYAL',family:'ISOOptical',file:'fonts/Veilradio-ISO-Optical.otf',desc:'Precision-engineering letterforms'},
 phosphor:{name:'Flux / Phosphor Matrix',family:'PhosphorMatrix',file:'fonts/Veilradio-Phosphor-Matrix.otf',desc:'Luminous vector dot matrix'},
 optical:{name:'Optical Serif',family:'Optical',file:'Optical.otf',desc:'The original delicate editorial serif'},
 wire:{name:'Wire Veil',family:'WireVeil',file:'fonts/WireVeil-Regular.otf',desc:'Fluid technological letterforms'},
 aqua:{name:'Aqua Cell',family:'AquaCell',file:'fonts/AquaCell-Regular.otf',desc:'Liquid, cellular forms'},
 field:{name:'FIELD.INDEX',family:'FieldIndex',file:'fonts/Veilradio-FieldIndex-Regular.otf',desc:'Early-web scientific classification'},
 lacuna:{name:'LACUNA / Italic',family:'Lacuna',file:'fonts/Veilradio-Lacuna-Italic.otf',desc:'Narrow, elongated optical italic / refracted ink'},
 vellum:{name:'VELLUM',family:'Vellum',file:'fonts/Veilradio-Vellum-Italic.otf',desc:'Botanical taxonomy / italic'},
 lumen:{name:'LUMEN',family:'Lumen',file:'fonts/Veilradio-Lumen-Regular.otf',desc:'Optical scanner display'},
 sillage:{name:'Sillage / Italic',family:'Sillage',file:'fonts/Veilradio-Sillage-Italic.otf',desc:'Delicate editorial italic'},
 filament:{name:'Filament',family:'Filament',file:'fonts/Veilradio-Filament-Regular.otf',desc:'Quiet monospaced register'},
 capillary:{name:'Capillary',family:'Capillary',file:'fonts/Veilradio-Capillary-Regular.otf',desc:'Compact clinical lettering'},
 lot:{name:'Lot Ink Compact',family:'LotInk',file:'fonts/Veilradio-LotInkCompact-Dry.otf',desc:'Compressed dry-stamped laboratory ink'},
 projection:{name:'Flux / Projection',family:'PhosphorMatrix',file:'fonts/Veilradio-Phosphor-Matrix.otf',desc:'Individual illuminated dots / subtle optical motion',titleOnly:true}
};
let previousFonts='';
function syncCustomFonts(){
 const raw=native('customFonts')||'[]';if(raw===previousFonts)return false;previousFonts=raw;
 for(const f of parse(raw,[])){
  if(!f||typeof f.id!=='string'||!/^f-[a-z0-9-]+\.(otf|ttf)$/.test(f.id)||typeof f.name!=='string'||typography[f.id])continue;
  const family='Imported'+f.id.replace(/[^a-z0-9]/gi,'');let file='user-font/'+f.id;
  typography[f.id]={name:f.name,family,file,desc:'Imported type specimen'};
  try{const face=new FontFace(family,'url("/'+file+'")');document.fonts.add(face);face.load().then(()=>{window.Specimen.layout()}).catch(()=>{})}catch(e){}
 }
 return true;
}
const roleKey={title:'titleFont',artist:'artistFont',heading:'headingFont',mapping:'mappingFont'};
const roleLabel={title:'Song title',artist:'Artist',heading:'Headings',mapping:'Specimen mapping'};
const activeTheme=()=>themeSpecs[settings.theme]||themeSpecs.thermal;
const mappingFonts=new Set(['index','iso','field']);
const mappingAllowed=id=>id==='skin'||mappingFonts.has(id);
function validType(role,id){
 if(id==='skin')return true;
 if(role==='mapping')return mappingFonts.has(id);
 if(typeof id!=='string')return false;
 const font=Object.prototype.hasOwnProperty.call(typography,id)?typography[id]:null;
 return font?!!font.family&&(!font.titleOnly||role==='title'):/^f-[a-z0-9-]+\.(otf|ttf)$/.test(id);
}
function migratedType(old={}){
 return Object.fromEntries(Object.entries(roleKey).map(([role,key])=>[key,validType(role,old[key])?old[key]:'skin']));
}
function themeTypeFrom(old){
 const bank={};
 if(old.themeType&&typeof old.themeType==='object'&&!Array.isArray(old.themeType)){
  for(const key of Object.keys(themeSpecs))if(old.themeType[key]&&typeof old.themeType[key]==='object')bank[key]=migratedType(old.themeType[key]);
 }else if(validTheme(old.theme)||!old.theme){
  // Pre-bank versions can only identify the last active layout. Import the
  // legacy font overrides into that layout, never every other skin.
  bank[resolveTheme(old.theme)]=migratedType(old);
 }
 return bank;
}
settings.themeType=themeTypeFrom(storedSettings);
function skinType(){
 const key=resolveTheme(settings.theme);
 if(!settings.themeType[key])settings.themeType[key]=migratedType();
 return settings.themeType[key];
}
for(const [role,key] of Object.entries(roleKey)){
 Object.defineProperty(settings,key,{enumerable:false,configurable:true,get:()=>skinType()[key],set:value=>{skinType()[key]=validType(role,value)?value:'skin'}});
}
function normaliseMappingFont(){if(!mappingAllowed(settings.mappingFont))settings.mappingFont='skin'}
const roleFont=role=>{
 const id=settings[roleKey[role]];
 return validType(role,id)&&typography[id]?.family?id:(activeTheme()[role]||activeTheme().heading);
};
const inkPalette={skin:'Skin default', '#ffffff':'Porcelain white','#000000':'Black','#26372d':'Mineral green','#ddf5e7':'Phosphor mint','#353241':'Iris ink','#e5f0e9':'Sea mist','#fff1ed':'Rose veil','#413035':'Membrane wine','#d6c9e5':'Lilac dew','#9fcfe1':'Icy blue','#e9dac6':'Vellum cream','#56666f':'Slate','#f4f0dc':'Ivory','#29482d':'Ink','#8eab7e':'Sage','#bda9d9':'Lilac','#b9ff00':'Lime green','#ff111b':'Signal red','#004cff':'Electric blue'};
const fluxPalette={skin:{name:'Skin default',core:null,halo:null},gold:{name:'Gold glow',core:'#ffffd6',halo:'#f6ff90'},black:{name:'Black',core:'#000000',halo:null},white:{name:'White',core:'#ffffff',halo:'#f0f5ff'},lime:{name:'Lime green glow',core:'#8dff37',halo:'#42ff00'},red:{name:'Red glow',core:'#ff645b',halo:'#ff2525'}};
const validFlux=id=>Object.prototype.hasOwnProperty.call(fluxPalette,id);
const fluxInk=()=>fluxPalette[settings.fluxColor]?.core||null;
const inkLabels={index:'Index / uppercase',mapping:'Specimen mapping',text:'Other typography'};
const inkKey=role=>role==='index'?'indexColor':role==='mapping'?'mappingColor':'textColor';
function migratedInk(old){
 const valid=c=>Object.prototype.hasOwnProperty.call(inkPalette,c);
 return {fluxColor:validFlux(old.fluxColor)?old.fluxColor:'skin',indexColor:valid(old.indexColor)?old.indexColor:'skin',mappingColor:valid(old.mappingColor)?old.mappingColor:'skin',textColor:valid(old.textColor)?old.textColor:([old.titleColor,old.artistColor,old.headingColor].find(c=>c!=='skin'&&valid(c))||'skin')};
}
// Each visual family holds its own independent ink palette. Legacy global colours
// are retained for the previously selected skin; untouched skins use their defaults.
const inkChannels=['indexColor','mappingColor','textColor','fluxColor'];
function themeInkFrom(old){
 const bank={};
 if(old.themeInk&&typeof old.themeInk==='object'&&!Array.isArray(old.themeInk)){
  for(const key of Object.keys(themeSpecs)){
   if(old.themeInk[key]&&typeof old.themeInk[key]==='object')bank[key]=migratedInk(old.themeInk[key]);
  }
 }else{
  const key=Object.prototype.hasOwnProperty.call(themeSpecs,old.theme)?old.theme:'thermal';
  bank[key]=migratedInk(old);
 }
 return bank;
}
settings.themeInk=themeInkFrom(storedSettings);
function skinInk(){
 const key=Object.prototype.hasOwnProperty.call(themeSpecs,settings.theme)?settings.theme:'thermal';
 if(!settings.themeInk[key])settings.themeInk[key]=migratedInk({});
 return settings.themeInk[key];
}
// Preserve the existing read/write vocabulary for the active skin and personal
// forms, but serialize only the underlying per-skin palettes.
for(const key of inkChannels){
 Object.defineProperty(settings,key,{enumerable:false,configurable:true,get:()=>skinInk()[key],set:value=>{skinInk()[key]=(key==='fluxColor'?validFlux(value):Object.prototype.hasOwnProperty.call(inkPalette,value))?value:'skin'}});
}
for(const legacy of ['titleColor','artistColor','headingColor'])delete settings[legacy];
const roleColor=role=>{const ink=settings[inkKey(role)];return Object.prototype.hasOwnProperty.call(inkPalette,ink)&&ink!=='skin'?ink:null};
delete settings.labelStyle; // retired preference; existing saved forms remain intact
function updateTransmissionLabel(){
 const wording=state.playing?'connected to ether':'transmission / standby';
 const el=$('labelName');if(el.textContent!==wording)el.textContent=wording;
 el.classList.toggle('connected',!!state.playing);
}
function applyTypography(){
 for(const role of Object.keys(roleKey)){
  const f=typography[roleFont(role)];shell.style.setProperty('--'+role+'-font',f.family+', Index, sans-serif');shell.style.setProperty('--'+role+'-color',roleColor(role)||'var(--ink)');
 }
 for(const role of ['index','text']){
  shell.dataset[role+'Ink']=roleColor(role)?'custom':'skin';
  shell.style.setProperty('--'+role+'-color',roleColor(role)||'var(--ink)');
 }
 shell.dataset.projectionInk=fluxInk()||roleColor('text')||'skin';
 shell.dataset.fluxColor=settings.fluxColor;
 shell.dataset.projectionHalo=fluxPalette[settings.fluxColor]?.halo||'';
 shell.style.setProperty('--flux-core',fluxInk()||roleColor('text')||'var(--ink)');
 shell.style.setProperty('--flux-halo',fluxPalette[settings.fluxColor]?.halo||'transparent');
}
const artworkNames={26:"OPTICAL REGISTER / HYPERSOFT",27:"GLOWPLUG / HYPERSOFT",28:"VITRINE / HYPERSOFT",29:"FERVOR / HYPERSOFT",30:"FOLDED FIELD / HYPERSOFT",31:"CAPILLARY / HYPERSOFT",32:"UNSEALED / HYPERSOFT",33:"TRANSMISSION / HYPERSOFT",34:"HERMETIC / HYPERSOFT",35:"ISO / 012 / HYPERSOFT",36:"INTERSTICE / HYPERSOFT",37:"MINERAL / HYPERSOFT",38:"LIVING MATTER / HYPERSOFT",39:"DELICATE FRACTURE / HYPERSOFT",40:"PHOSPHOR / HYPERSOFT",41:"SUSPENSIO / HYPERSOFT",42:"HYAL / HYPERSOFT",25:'SIGNAL DISSOLVES',1:'Iridescent veil',2:'Botanical plate',3:'Rose specimen',4:'Silken membrane',5:'Petal study',6:'Green dew',7:'Petal blur',8:'HYAL',9:'ENVELOPPE',10:'MIGRATIO',11:'VITREUM',12:'HERMETIC CLOSURE',13:'ENVELOPPE / LIVING',14:'CLOSURE / BREATHING',16:'TULIPA / CONDENSATION',17:'LEXICON / WOVEN MATTER',19:'VITRINE / ETCHED GLASS',20:'FALLING PETALS',21:'FLIGHT OPERATIONS — LIVE',22:'VITRINE / SOFT LIGHT',23:'FOLIO / LAMINA',24:'FERVOR / EMBER'};
const motionArt={13:{poster:9,mode:'iris'},14:{poster:12,mode:'film'},16:{poster:16,video:'motion/16.mp4',dark:true},17:{poster:17,video:'motion/17.mp4',dark:true},20:{poster:20,video:'motion/20.mp4'},21:{poster:21,live:true,dark:true},22:{poster:22,video:'motion/22.mp4'}};
const airportCameras={flight:{name:'Flight operations',stream:'dusfcae'},taxi:{name:'Taxiway',stream:'dus1ba9'},apron:{name:'Apron',stream:'dused0c'},handling:{name:'Aircraft handling',stream:'dus5abb'}};
const airportCamera=()=>airportCameras[settings.approachCamera]||airportCameras.flight;
const airportStream=()=>('https://stream-5gw.1000eyes.de/cupertino/'+airportCamera().stream+'.stream/playlist.m3u8');
const node=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
function btn(label,fn,cls=''){const e=node('button',cls,label);e.type='button';e.onclick=fn;return e}
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function persist(){settings.theme=resolveTheme(settings.theme);normaliseMappingFont();visualPool();save('settings',settings);applySettings()}
function positionModeRail(){
 const modern=['thermal','vitrine','folio','fervor'].includes(settings.theme),mark=$((['vailed','signal'].includes(settings.theme)||settings.theme.startsWith('soft-'))?'vailedRepeatMount':modern?'modeRepeatMount':'repeatOriginal'),repeat=$('repeatNotch');
 if(mark?.after)mark.after(repeat);if(settings.theme!=='thermal')closeHyalQueue()
}
let lastViewLock=null;
function applySettings(){if(lastViewLock!==settings.viewLock){lastViewLock=settings.viewLock;native('setOrientation',settings.viewLock||'auto')}settings.theme=resolveTheme(settings.theme);positionModeRail();shell.dataset.theme=settings.theme;shell.dataset.hyalFrost=String(!!settings.hyalFrost);$('folioIndex').hidden=settings.theme!=='folio';$('frostToggle').setAttribute('aria-pressed',String(!!settings.hyalFrost));$('frostToggle').textContent=settings.hyalFrost?'FROST / ON':'FROST / OFF';shell.dataset.dark=String(activeTheme().dark);shell.style.setProperty('--map-skin-paper',activeTheme().paper);shell.dataset.float=settings.floatingStyle;shell.dataset.titleType=roleFont('title');
 $('registerPlate').textContent=activeTheme().plate;applyTypography();updateTransmissionLabel();applyArt();renderNav();window.FilmProjection?.sync();scheduleTitleScroll()}
function artworkList(){return [25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,8,9,10,11,12,13,14,16,17,19,20,22,23,24,21,1,2,3,4,5,6,7,...customArts]}
function artworkUrl(i){return typeof i==='number'?'art/'+(motionArt[i]?.poster||i)+'.webp':/^(u-[a-z0-9-]+\.webp)$/.test(i)?'/user-art/'+i:'art/8.webp'}
// Each layout remembers an exclusive visual or an explicitly selected slideshow.
function visualPool(theme=settings.theme){
 const base=themeSpecs[theme]?.art??8;
 if(!settings.visualPools||typeof settings.visualPools!=='object'||Array.isArray(settings.visualPools))settings.visualPools={};
 let pool=settings.visualPools[theme];
 if(!pool||typeof pool!=='object'){
  const legacy=theme==='approach'?null:(theme===resolveTheme(storedSettings.theme)&&Object.prototype.hasOwnProperty.call(storedSettings,'art')?storedSettings.art:settings.themeArt?.[theme]);
  pool={mode:legacy===0?'all':'single',selected:[legacy||base],current:legacy||base};
  settings.visualPools[theme]=pool;
 }
 const valid=i=>typeof i==='number'?Object.prototype.hasOwnProperty.call(artworkNames,i):typeof i==='string'&&/^u-[a-z0-9-]+\.webp$/.test(i);
 const oldMode=pool.mode;
 let selected=[...new Set(Array.isArray(pool.selected)?pool.selected.filter(valid):[])];
 // Existing offline rotations stay offline; the airport is a deliberate choice.
 if(oldMode==='all')selected=[...new Set([base,...artworkList().filter(i=>i!==21||base===21),...selected])];
 if(oldMode==='selected')selected=[...new Set([base,...selected])];
 if(!selected.length)selected=[base];
 pool.mode=oldMode==='slideshow'||oldMode==='all'||(oldMode==='selected'&&selected.length>1)?'slideshow':'single';
 if(!selected.includes(pool.current))pool.current=selected[0];
 if(pool.mode==='single')selected=[pool.current];
 pool.selected=selected;
 return pool;
}
function rotationList(theme=settings.theme){
 const pool=visualPool(theme),available=artworkList(),list=pool.selected.filter(i=>available.includes(i));
 return list.length?list:[themeSpecs[theme]?.art??8];
}
function currentArtwork(){
 const pool=visualPool(),list=rotationList();return list.includes(pool.current)?pool.current:list[0];
}
function advanceArtwork(){
 const pool=visualPool(),list=rotationList();if(list.length<2)return;
 pool.current=list[(list.indexOf(currentArtwork())+1)%list.length];save('settings',settings);applyArt();
}
function setVisualMode(mode){
 const pool=visualPool(),base=activeTheme().art;
 if(mode==='skin'){pool.mode='single';pool.selected=[base];pool.current=base}
 else if(mode==='single'){pool.current=currentArtwork();pool.selected=[pool.current];pool.mode='single'}
 else if(mode==='all'){pool.mode='slideshow';pool.selected=artworkList();if(!pool.selected.includes(pool.current))pool.current=base}
 else{pool.mode='slideshow'}
 persist();renderSettingsKeepPosition();
}
function toggleArtwork(id){
 const pool=visualPool();
 if(!artworkList().includes(id))return;
 if(pool.mode==='single'){pool.selected=[id];pool.current=id}
 else if(pool.selected.includes(id)){
  if(pool.selected.length>1){pool.selected=pool.selected.filter(i=>i!==id);if(pool.current===id)pool.current=pool.selected[0]}
 }else{pool.selected.push(id);pool.current=id}
 persist();renderSettingsKeepPosition();
}
function removeArtworkFromPools(id){
 for(const key of Object.keys(themeSpecs)){
  const pool=visualPool(key);pool.selected=pool.selected.filter(i=>i!==id);
  if(!pool.selected.length)pool.selected=[themeSpecs[key].art];
  if(!pool.selected.includes(pool.current))pool.current=pool.selected[0];
 }
 save('settings',settings);
}
function applyArt(){const i=currentArtwork(),url=artworkUrl(i),motion=motionArt[i],cameraButton=$('registerMode');cameraButton.disabled=!motion?.live;cameraButton.setAttribute('aria-haspopup',motion?.live?'dialog':'false');shell.dataset.artTone=motion?.dark?'dark':'skin';$('art').style.backgroundImage='url("'+url+'")';$('formArt').style.backgroundImage='url("'+url+'")';$('formPlate').textContent=activeTheme().coords||'';window.Specimen.update(url,{enabled:settings.mapEnabled&&settings.theme!=='vailed',wallpaperMotion:motion?.mode||'',wallpaperVideo:motion?.live?airportStream():motion?.video||'',wallpaperLive:!!motion?.live,liveCamera:motion?.live?airportCamera().name:'',motion:settings.mapMotion,count:settings.mapCount,zoom:settings.mapZoom,opacity:settings.mapOpacity,ink:roleColor('mapping')||(motion?.dark?'#d9eaff':activeTheme().mappingInk||(activeTheme().dark?'#e2fff1':activeTheme().ink)),glow:activeTheme().mappingGlow||'',theme:settings.theme,font:typography[roleFont('mapping')].family})}
function renderNav(){const names={player:'player',playlists:'playlists',streaming:'streaming',settings:'settings'};$('nav').replaceChildren(...Object.keys(names).map(t=>btn(names[t],()=>show(t),'nav-item'+(t===tab?' active':''))))}
function show(t){if(!$(t))return;if(t!=='player'&&$('hyalQueue'))closeHyalQueue();tab=t;shell.dataset.tab=t;for(const p of document.querySelectorAll('.page'))p.hidden=p.id!==t;renderNav();if(t==='playlists')renderLibrary();if(t==='settings')renderSettings();if(t==='mapping')renderMapping();window.Specimen.layout();window.FilmProjection?.sync()}
const secs=ms=>{let s=Math.floor(Math.max(0,ms||0)/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
let titleScrollFrame=0;
function scheduleTitleScroll(){
 if(typeof requestAnimationFrame!=='function')return;
 cancelAnimationFrame(titleScrollFrame);titleScrollFrame=requestAnimationFrame(()=>{
  const el=$('title'),run=$('titleText');if(!el||!run)return;
  el.classList.remove('title-overflow');const overflow=run.scrollWidth-el.clientWidth;
  if(overflow>3&&['thermal','folio','vitrine','fervor','vailed','signal'].includes(settings.theme)&&roleFont('title')!=='projection'){el.style.setProperty('--title-distance',overflow+'px');el.style.setProperty('--title-duration',Math.max(7,overflow/17+4)+'s');el.classList.add('title-overflow')}
 });
}
let hyalQueueTimer;
function closeHyalQueue(){clearTimeout(hyalQueueTimer);$('hyalQueue').hidden=true;$('queueTrigger').setAttribute('aria-expanded','false')}
function toggleHyalQueue(){
 if(settings.theme!=='thermal')return;
 if(!$('hyalQueue').hidden){closeHyalQueue();return}
 $('hyalQueue').hidden=false;$('queueTrigger').setAttribute('aria-expanded','true');renderHyalQueue();
 clearTimeout(hyalQueueTimer);hyalQueueTimer=setTimeout(closeHyalQueue,8500);
}
function renderHyalQueue(){
 const rows=$('hyalQueueRows');rows.replaceChildren();const list=Array.isArray(state.queuePreview)?state.queuePreview:[];
 for(const item of list){const b=btn('',()=>{if(item.offset!==0)native('jumpQueue',item.index);toggleHyalQueue()},'queue-row'+(item.offset===0?' current':''));b.append(node('span','queue-offset',item.offset===0?'NOW':(item.offset>0?'+':'')+item.offset),node('span','queue-track',[item.title,item.artist].filter(Boolean).join(' / ')));rows.append(b)}
 if(!list.length)rows.append(node('p','note','No active playback queue.'));
}
function current(){return tracks.find(t=>t.id===state.id)||{title:state.title||'your music.',artist:state.artist||'a softer listening room'}}
function musicLink(artistOnly=false){let t=current();if(!state.id)return;let query=encodeURIComponent((artistOnly?[t.artist]:[t.artist,t.title]).filter(Boolean).join(' '));if(!query)return;const youtube=settings.linkProvider==='youtube';native('copy',youtube?'https://www.youtube.com/results?search_query='+query:'https://open.spotify.com/search/'+query);toast((youtube?'YouTube':'Spotify')+' search link copied')}
function spotify(){musicLink()}
function playList(list,id){if(!parse(native('state'),{}).ready){toast('Playback is connecting. Try again shortly.');return}const ix=list.findIndex(t=>t.id===id);if(ix<0)return;native('queue',JSON.stringify(list.map(t=>t.id)),ix);show('player')}
function togglePlay(){const fresh=parse(native('state'),{}),lib=parse(native('library'),[]);if(!fresh.ready){toast('Playback is connecting. Try again shortly.');return}if(fresh.id||lib.length){native('toggle');refresh()}else show('playlists')}
const PLAY='<svg class="original-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 12 7-12 7Z"/></svg><svg class="precise-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5 20 12 7 20.5z"/></svg>', PAUSE='<svg class="original-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM15 5h3v14h-3z"/></svg><svg class="precise-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
function refresh(){
 if(syncCustomFonts()){applyTypography();if(tab==='settings'&&settings.last==='type'&&!$('dialog').open)renderSettingsKeepPosition()}
 const lib=native('library')||'[]', fd=native('folders')||'[]', custom=native('customArt')||'[]';
 if(custom!==previousArtList){previousArtList=custom;customArts=parse(custom,[]).filter(i=>typeof i==='string'&&/^u-[a-z0-9-]+\.webp$/.test(i));applyArt();if(tab==='settings'&&settings.last==='look')renderSettingsKeepPosition()}
 if(lib!==previousLibrary){previousLibrary=lib;tracks=parse(lib,[]);if(tab==='playlists')renderLibrary()}
 if(fd!==previousFolders){previousFolders=fd;folders=parse(fd,[]);if(tab==='playlists'&&sub==='import')renderLibrary()}
 state=parse(native('state'),{});updateTransmissionLabel();if(state.primaryStatus!==previousPrimaryStatus){previousPrimaryStatus=state.primaryStatus;if(tab==='playlists'&&sub==='import')renderLibrary()}telegram=parse(native('telegram'),{});
 if(previousScan!==!!state.scanning){previousScan=!!state.scanning;if(!syncRun){setTransmission(previousScan?'sending':'idle');if(tab==='playlists')renderLibrary();if(!previousScan)toast('Library synced')}}
 updateManualSync();
 const t=current();if($('titleText').textContent!==t.title){$('titleText').textContent=t.title;$('title').setAttribute('aria-label',t.title);scheduleTitleScroll()}$('artist').textContent=t.artist||'';window.FilmProjection?.sync();$('accession').textContent=state.id?'ID '+String(Math.max(0,tracks.findIndex(q=>q.id===state.id))+1).padStart(3,'0'):'ID —';$('compactTitle').textContent=state.id?[t.artist,t.title].filter(Boolean).join(' — '):'veilradio.';
 if(state.id&&state.id!==lastTrack){if(!$('hyalQueue').hidden)renderHyalQueue();generateAccession();if(lastTrack)advanceArtwork();lastTrack=state.id;if(tab==='playlists')updatePlayingRows()}
 const playing=state.playing?'true':'false';if($('play').dataset.playing!==playing){$('play').dataset.playing=playing;$('play').innerHTML=state.playing?PAUSE:PLAY;$('play').setAttribute('aria-label',state.playing?'Pause':'Play');}$('cplay').textContent=state.playing?'Ⅱ':'▶';
 if(!seeking){if($('seek').parentElement?.style)$('seek').parentElement.style.setProperty('--folio-pct',Math.min(100,100*(state.position||0)/Math.max(1,state.duration||1))+'%');$('seek').max=Math.max(1,state.duration||1);$('seek').value=state.position||0;$('seek').style.setProperty('--pct',Math.min(100,100*(state.position||0)/Math.max(1,state.duration||1))+'%');$('elapsed').textContent=secs(state.position);$('total').textContent=secs(state.duration)}
 $('repeatNotch').classList.toggle('active',!!state.repeat);$('repeat').classList.toggle('on',!!state.repeat);$('repeat').setAttribute('aria-pressed',!!state.repeat);$('shuffle').classList.toggle('on',!!state.shuffle);$('shuffle').setAttribute('aria-pressed',!!state.shuffle);
 $('modeRepeatState').textContent=state.repeat?'ON':'OFF';$('modeShuffleState').textContent=state.shuffle?'ON':'OFF';$('folioOrdinal').textContent=String(Math.max(0,tracks.findIndex(q=>q.id===state.id))+1).padStart(2,'0');
 $('discord').textContent=telegram.title?'TELEGRAM / LIVE':'DISCORD / OFF';$('discord').classList.toggle('detected',!!telegram.title);
 if($('volume')&&document.activeElement!==$('volume')){$('volume').value=Math.round((state.volume??1)*100);$('volumeLabel').textContent=$('volume').value+'%';updateRangeGlow($('volume'))}

 if(state.error&&state.error!==refresh.lastError){toast(state.error)}refresh.lastError=state.error||'';
 if(tab==='settings'&&settings.last==='sharing'&&$('telegramStatus'))$('telegramStatus').textContent=telegram.title?[telegram.artist,telegram.title].filter(Boolean).join(' — '):telegram.connected?'Listening for Telegram playback…':'Notification access not enabled';
}
function updatePlayingRows(){document.querySelectorAll('.track').forEach(e=>e.classList.toggle('playing',e.dataset.id===state.id))}
function searchMatch(t,q){return (t.title+' '+t.artist).toLowerCase().includes(q.toLowerCase())}
function setTransmission(mode,message=''){
 const overlay=$('transmission');overlay.dataset.mode=mode;overlay.hidden=mode==='idle';
 $('transmissionLabel').textContent=message||'transmitting signal';
}
function syncButton(label=''){
 const b=btn('',startManualSync,'sync-button');b.setAttribute('aria-label','Sync music library');
 b.append(node('span','sync-arrow','↻'));if(label)b.append(node('span','sync-label',' '+label));
 b.disabled=!!syncRun||!!state.scanning;b.setAttribute('aria-busy',String(b.disabled));return b;
}
function startManualSync(){
 if(syncRun||state.scanning)return;
 clearTimeout(syncHideTimer);syncRun={start:Date.now()};
 setTransmission('sending');
 document.querySelectorAll('.sync-button').forEach(b=>{b.disabled=true;b.setAttribute('aria-busy','true')});
 if(typeof bridge?.syncTracked!=='function'){syncRun.failed=true;return}
 try{bridge.syncTracked()}catch(e){syncRun.failed=true}
}
function updateManualSync(){
 if(!syncRun)return;
 const elapsed=Date.now()-syncRun.start;
 const receipt=syncRun.failed?-1:native('syncReceipt');
 if(elapsed<1300||receipt===-2||(!syncRun.failed&&state.scanning))return;
 const n=typeof receipt==='number'?receipt:-1;
 const message=n<0?'Transmission failed · try again':n===0?(state.primaryStatus==='permission'&&!folders.length?'0 tracks added · allow music access':state.primaryStatus==='unavailable'&&!folders.length?'0 tracks added · check folder':'0 tracks added · up to date'):'+'+n+' '+(n===1?'track':'tracks')+' added';
 syncRun=null;setTransmission(n<0?'failed':'received',message);
 if(tab==='playlists')renderLibrary();
 syncHideTimer=setTimeout(()=>{if(!syncRun){setTransmission('idle');toast(message)}},1400);
}
function playlistSave(){save('playlists',playlists);renderLibrary()}
function renderLibrary(){
 document.querySelectorAll('[data-sub]').forEach(e=>e.classList.toggle('active',e.dataset.sub===sub));const pane=$('libraryPane');pane.replaceChildren();
 if(sub==='import'){let card=node('div','setting');card.append(node('h2','','import music.'),node('p','note','PRIMARY / Download/veilplayer'));
 const primary=state.primaryStatus||'checking';
 card.append(node('p','note',primary==='ready'?'Automatic import / This folder is scanned when you open the app and on Sync.':primary==='permission'?'Allow music access once to automatically import the primary folder.':primary==='unavailable'?'The device could not prepare the folder automatically. Connect it with + FOLDER.':'Checking your primary folder…'));
 if(primary==='permission')card.append(btn('ALLOW MUSIC ACCESS',()=>native('allowPrimary')));
 card.append(node('p','note','Other folders and individual files can still be added. You can also connect a music folder manually.'));
 let row=node('div','inline');row.append(btn('+ FILES',()=>native('importFiles')),btn('+ FOLDER',()=>native('addFolder')),syncButton('SYNC'));card.append(row);
 card.append(node('p','note',(syncRun||state.scanning)?'Scanning…':tracks.length+' files in your library'));for(const f of folders){let name;try{name=decodeURIComponent(f).split('/tree/').pop()}catch{name=f}card.append(node('p','folder',name))}
 pane.append(card);return}
 if(sub==='playlists'&&!detail){let card=node('div','list-panel');let head=node('div','rowhead');head.append(node('span','',playlists.length+' PLAYLISTS'),btn('+ NEW',createPlaylist));card.append(head);if(!playlists.length)card.append(node('p','empty','Make a little collection of your favourites.'));
 for(const p of playlists){let b=btn(p.name+'  ·  '+p.ids.length,()=>{detail=p.id;query='';renderLibrary();$('libraryPane').scrollTop=0},'playlist-button');card.append(b)}
 pane.append(card);return}
 const p=detail?playlists.find(x=>x.id===detail):null;let list=p?p.ids.map(id=>tracks.find(t=>t.id===id)).filter(Boolean):sub==='unsorted'?tracks.filter(t=>!playlists.some(p=>p.ids.includes(t.id))):tracks;
 const card=node('div','list-panel'), h=node('div','rowhead'), actions=node('div','inline');h.append(node('span','',p?p.name.toUpperCase():list.length+' TRACKS / '+(sub==='unsorted'?'UNSORTED':'ALL LOCAL')));
 if(p){actions.append(btn('‹ BACK',()=>{detail=null;renderLibrary();$('libraryPane').scrollTop=0}),btn('+ ADD',()=>chooseSongs(p)),btn('× DELETE',()=>confirmDelete(p)));}else actions.append(btn('+ IMPORT',()=>native('importFiles')),syncButton());
 h.append(actions);card.append(h);const search=node('input','search');search.placeholder='search songs or artists';search.type='search';search.value=query;card.append(search);const browse=node('div','cabinet-modes');for(const [id,label] of [['list','Track register'],['spiral','Suspended Spiral']]){const b=btn(label,()=>{settings.libraryBrowser=id;persist();renderLibrary()},settings.libraryBrowser===id?'selected':'');b.setAttribute('aria-pressed',String(settings.libraryBrowser===id));browse.append(b)}card.append(browse);
 let rows=node('div',settings.libraryBrowser==='spiral'?'suspended-spiral':'');card.append(rows);const draw=()=>{rows.replaceChildren();const filtered=list.filter(t=>searchMatch(t,query));if(!filtered.length)rows.append(node('p','empty',list.length?'No matching songs.':'No music here yet. Import some audio.'));
 filtered.forEach((t,i)=>{let r=node('div','track');r.dataset.id=t.id;if(settings.libraryBrowser==='spiral'){r.style.setProperty('--turn',String((i%7)-3));r.style.setProperty('--art','url('+artworkUrl(artworkList()[i%artworkList().length])+')')}r.classList.toggle('playing',t.id===state.id);let title=btn('',()=>playList(list,t.id),'tracktext');title.append(node('strong','',t.title),node('small','',t.artist));let timer;
 title.addEventListener('contextmenu',e=>{e.preventDefault();editSong(t)});title.addEventListener('pointerdown',()=>timer=setTimeout(()=>editSong(t),550));for(const ev of ['pointerup','pointercancel','pointerleave'])title.addEventListener(ev,()=>clearTimeout(timer));
 r.append(node('span','number',String(i+1).padStart(2,'0')),title,btn('⋯',()=>songActions(t,p),'add'));rows.append(r)})};search.oninput=()=>{query=search.value;draw()};draw();pane.append(card);
}
function modal(kicker,title,build,kind='standard'){$('dialog').dataset.kind=kind;$('dialogKicker').textContent=kicker;$('dialogTitle').textContent=title;$('dialogBody').replaceChildren();$('dialogFooter').replaceChildren();build($('dialogBody'),$('dialogFooter'));if(!$('dialog').open)$('dialog').showModal()}
const close=()=>$('dialog').close();
function field(value,placeholder){let e=node('input','field');e.value=value;e.placeholder=placeholder;return e}
function createPlaylist(){modal('VEILRADIO / NEW PLAYLIST','a little collection.',(body,foot)=>{let input=field('','playlist name');body.append(input);foot.append(btn('CANCEL',close),btn('CREATE',()=>{let name=input.value.trim();if(!name)return;playlists.push({id:Date.now().toString(36),name,ids:[]});close();playlistSave();detail=playlists.at(-1).id;renderLibrary();$('libraryPane').scrollTop=0}))})}
function confirmDelete(p){modal('VEILRADIO / ARCHIVE','delete playlist?',(body,foot)=>{body.append(node('p','note','Your music files stay untouched.'));foot.append(btn('CANCEL',close),btn('DELETE',()=>{playlists=playlists.filter(x=>x.id!==p.id);detail=null;close();playlistSave()}))})}
function chooseSongs(p){const selected=new Set(p.ids);modal('VEILRADIO / ADD TO PLAYLIST','choose your songs.',(body,foot)=>{let input=node('input','search');input.placeholder='search songs or artists';input.type='search';let list=node('div','multi-list'), count=node('span','note',selected.size+' SELECTED');body.append(input,list);function draw(){list.replaceChildren();for(const t of tracks.filter(t=>searchMatch(t,input.value))){let row=node('label','select-song'), check=node('input');check.type='checkbox';check.checked=selected.has(t.id);check.onchange=()=>{check.checked?selected.add(t.id):selected.delete(t.id);count.textContent=selected.size+' SELECTED'};let text=node('span','selection-copy');text.append(node('strong','',t.title),node('small','',t.artist));row.append(check,text);list.append(row)}}input.oninput=draw;draw();foot.append(count,btn('DONE',()=>{p.ids=[...selected];close();playlistSave()}))},'song-picker')}
function editSong(t){modal('VEILRADIO / LOCAL METADATA','edit song.',(body,foot)=>{let artist=field(t.artist,'Artist'), title=field(t.title,'Song title');body.append(node('span','eyebrow','ARTIST'),artist,node('span','eyebrow','SONG TITLE'),title,node('p','note','Changes are saved in Veilradio only. Your audio file stays untouched.'));foot.append(btn('CANCEL',close),btn('SAVE',()=>{if(!title.value.trim())return;native('edit',t.id,title.value.trim(),artist.value.trim());close()}))})}
function songActions(t,p){modal('VEILRADIO / LOCAL ARCHIVE',t.title,(body,foot)=>{body.append(btn('EDIT METADATA',()=>editSong(t)));if(p)body.append(btn('REMOVE FROM PLAYLIST',()=>{p.ids=p.ids.filter(id=>id!==t.id);close();playlistSave()}));for(const pl of playlists.filter(x=>x!==p))body.append(btn('+ '+pl.name,()=>{if(!pl.ids.includes(t.id))pl.ids.push(t.id);close();playlistSave();toast('Added to '+pl.name)}));foot.append(btn('DONE',close))})}
function toggleSetting(card,label,k){let row=node('label','',label), check=node('input');check.type='checkbox';check.checked=!!settings[k];check.onchange=()=>{settings[k]=check.checked;persist()};row.append(check);card.append(row)}
function renderSettingsKeepPosition(){const pane=$('settingsPane'),y=pane.scrollTop;renderSettings();pane.scrollTop=y}
function choiceRow(card,label,value,onClick){
 const row=node('div','choice-row');row.append(node('span','choice-label',label),btn(value+'  ↗',onClick,'choice-trigger'));card.append(row)
}
const motionOptions={
 off:{name:'Still',desc:'Frozen specimens. No motion.'},
 subtle:{name:'Subtle',desc:'Slow, almost imperceptible optical drift.'},
 dynamic:{name:'Dynamic',desc:'Brighter movement and changing magnification.'}
};
function selectMotion(){
 modal('veilradio. / specimen motion','motion profile.',(body,foot)=>{
  const list=node('div','choice-list');for(const [key,v] of Object.entries(motionOptions)){
   const card=btn('',()=>{settings.mapMotion=key;persist();close();if(tab==='mapping')renderMapping();else renderSettingsKeepPosition()},'choice-card motion-option'+(settings.mapMotion===key?' selected':''));
   card.setAttribute('aria-pressed',String(settings.mapMotion===key));const visual=node('div','motion-demo '+key);visual.style.backgroundImage='url("'+artworkUrl(currentArtwork())+'")';const crop=node('i','motion-crop');crop.style.backgroundImage=visual.style.backgroundImage;visual.append(crop,node('small','','[ F_01 / 2.8x ]'));
   const copy=node('div','choice-copy');copy.append(node('strong','',v.name),node('small','',v.desc));card.append(visual,copy,node('span','choice-check',settings.mapMotion===key?'●':'○'));list.append(card)
  }body.append(list);foot.append(btn('CLOSE',close))
 })
}
const floatingOptions={strip:{name:'Specimen strip',desc:'Compact horizontal label and square transport.'},center:{name:'Petal center',desc:'Centered title with a separate playback row.'},pocket:{name:'Archive pocket',desc:'Mini specimen crop next to the track label.'}};
function selectFloating(){
 modal('HERMETIC / FLOATING FORM','floating form.',(body,foot)=>{
  const list=node('div','choice-list');for(const [key,v] of Object.entries(floatingOptions)){
   const card=btn('',()=>{settings.floatingStyle=key;persist();close();renderSettingsKeepPosition()},'choice-card'+(settings.floatingStyle===key?' selected':''));
   card.setAttribute('aria-pressed',String(settings.floatingStyle===key));const preview=node('div','float-demo '+key);
   preview.append(node('span','float-crop'),node('div','float-title','veilradio.'),node('span','float-transport','‹  ▶  ›'));const copy=node('div','choice-copy');copy.append(node('strong','',v.name),node('small','',v.desc));card.append(preview,copy,node('span','choice-check',settings.floatingStyle===key?'●':'○'));list.append(card)
  }body.append(list);foot.append(btn('CLOSE',close))
 })
}
function selectFont(role,kind='static'){
 const key=roleKey[role], sample=role==='heading'||role==='mapping'?'[ VEILRADIO. / 01 ]':'veilradio.';
 modal(kind==='animated'?'HERMETIC / LIVING TYPE':'HERMETIC / TYPE SPECIMENS',kind==='animated'?'animated song title.':roleLabel[role].toLowerCase()+' typeface.',(body,foot)=>{
  const list=node('div','choice-list font-list');for(const [id,f] of Object.entries(typography)){
   if(role==='mapping'&&!mappingAllowed(id))continue;
   if(id!=='skin'&&(kind==='animated'?!f.titleOnly:f.titleOnly))continue;
   if(f.titleOnly&&role!=='title')continue;
   const selected=(settings[key]||'skin')===id;
   const card=btn('',()=>{settings[key]=id;persist();close();renderSettingsKeepPosition()},'choice-card font-option'+(selected?' selected':''));
   card.setAttribute('aria-pressed',String(selected));const copy=node('div','font-copy');const specimen=node('span','type-sample'+(id==='projection'?' projection-sample':''),sample);specimen.style.fontFamily=(f.family||typography[activeTheme()[role]||activeTheme().heading].family)+', Index, sans-serif';
   copy.append(node('span','font-name',id==='skin'?'Skin default / '+typography[activeTheme()[role]||activeTheme().heading].name:f.name),specimen,node('small','',f.desc));card.append(copy,node('span','choice-check',selected?'●':'○'));list.append(card)
  }body.append(list);if(kind==='animated')foot.append(btn('STATIC FONTS',()=>{close();selectFont('title')}));foot.append(btn('CLOSE',close))
 })
}
function fontSettings(pane){
 const card=node('div','setting');card.append(node('h2','','role typography'),node('p','note','Each skin remembers its own typefaces and animated title effect.'));
 for(const role of Object.keys(roleKey)){
  const saved=typography[roleFont(role)]||typography.skin;
  choiceRow(card,roleLabel[role]+' font',saved.name,()=>selectFont(role));
 }
 const specimen=node('div','type-preview');specimen.append(node('span','preview-heading','[ VEILRADIO. / 01 ]'),node('div','preview-title','veilradio.'),node('div','preview-artist','veilradio.'));card.append(specimen);pane.append(card);
 const animated=node('div','setting');animated.append(node('h2','','animated typography'),node('p','note','Living type / optical motion. Applied to song titles only.'));
 choiceRow(animated,'Song title effect',roleFont('title')==='projection'?'Flux / Projection':'Static / off',()=>selectFont('title','animated'));
 choiceRow(animated,'Flux colour',fluxPalette[settings.fluxColor]?.name||'Skin default',selectFluxColour);
 animated.append(btn('RESTORE SKIN TYPOGRAPHY',restoreSkinTypography));pane.append(animated)
}
function restoreSkinTypography(){
 settings.themeType[resolveTheme(settings.theme)]=migratedType();
 persist();renderSettingsKeepPosition();toast('Skin typography restored');
}
function selectFluxColour(){
 modal('HERMETIC / LIVING INK','flux colour.',(body,foot)=>{
  const grid=node('div','ink-grid flux-grid');
  for(const [id,colour] of Object.entries(fluxPalette)){
   const selected=settings.fluxColor===id;
   const b=btn('',()=>{settings.fluxColor=id;persist();close();renderSettingsKeepPosition()},'ink-choice'+(selected?' selected':''));
   b.setAttribute('aria-pressed',String(selected));
   const chip=node('span','flux-chip','veilradio.');
   chip.dataset.flux=id;chip.style.setProperty('--chip-ink',colour.core||activeTheme().ink);chip.style.setProperty('--chip-halo',colour.halo||'transparent');
   b.append(chip,node('small','',colour.name));grid.append(b)
  }
  body.append(grid,node('p','note','Animated Flux only. Each layout remembers its own colour.'));foot.append(btn('CLOSE',close))
 })
}
function colourSettings(pane){
 const card=node('div','setting');card.append(node('h2','','colour / ink'),node('p','note','Three ink channels, remembered separately for each skin. Skin default restores only this skin’s curated palette.'));
 for(const [role,label] of Object.entries(inkLabels))choiceRow(card,label,inkPalette[settings[inkKey(role)]]||'Skin default',()=>selectInk(role));
 const specimen=node('div','type-preview ink-preview');
 const index=node('span','ink-index-sample','[ VEILRADIO. / 01 ]');index.style.color=roleColor('index')||'var(--ink)';
 const mapping=node('span','ink-mapping-sample','[ F_01 / 2.6x ]');mapping.style.fontFamily='var(--mapping-font)';mapping.style.color=roleColor('mapping')||'var(--ink)';
 specimen.append(index,mapping,node('div','preview-title','veilradio.'),node('div','preview-artist','veilradio.'));card.append(specimen,btn('RESTORE SKIN COLOURS',()=>{for(const role of Object.keys(inkLabels))settings[inkKey(role)]='skin';settings.fluxColor='skin';persist();renderSettingsKeepPosition()}));pane.append(card)
}
function artworkChoice(id,ix){
 const custom=typeof id==='string',original=id===activeTheme().art,selected=rotationList().includes(id);
 const name=artworkNames[id]||('YOUR IMAGE '+(customArts.indexOf(id)+1));
 const b=btn('',()=>{if(!b._longPressed)toggleArtwork(id);b._longPressed=false},'art-choice'+(selected?' active':'')+(custom?' custom':'')+(original?' skin-original':''));
 b.style.backgroundImage='url("'+artworkUrl(id)+'")';b.dataset.image='true';if(motionArt[id])b.dataset.motionArt='true';b.setAttribute('aria-label',name+(original?', skin original':'')+(selected?', selected':', not selected'));b.setAttribute('aria-pressed',String(selected));
 b.append(node('span','art-name',name),node('span','art-indicator',selected?'●':'○'));if(motionArt[id])b.append(node('span','motion-badge',motionArt[id].live?'◌ STREAM':'◌ LIVE'));
 if(custom){let timer=null,x=0,y=0;const cancel=()=>{clearTimeout(timer);timer=null};const remove=()=>{cancel();if(b._longPressed)return;b._longPressed=true;removeArtworkFromPools(id);native('deleteArt',id);toast('Image removed')};b.addEventListener('pointerdown',e=>{b._longPressed=false;x=e.clientX;y=e.clientY;cancel();timer=setTimeout(remove,650)});b.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-x)+Math.abs(e.clientY-y)>12)cancel()});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,cancel);b.addEventListener('contextmenu',e=>{e.preventDefault();remove()})}
 return b
}
function updateRangeGlow(slider){
 const min=Number(slider.min)||0,max=Number(slider.max)||100,v=Number(slider.value)||0;
 const fill=Math.max(0,Math.min(100,100*(v-min)/Math.max(.0001,max-min)))+'%';
 slider.style.setProperty('--range-fill',fill);
 slider._rangeControl?.style.setProperty('--range-fill',fill);
}
function glowingRange(row,label,value,slider){
 row.classList.add('range-row');slider.setAttribute('aria-label',label);
 const control=node('span','range-control'),visual=node('span','range-visual'),track=node('span','range-track'),thumb=node('span','range-thumb');
 visual.setAttribute('aria-hidden','true');visual.append(track,thumb);control.append(visual,slider);slider._rangeControl=control;
 row.append(node('span','range-name',label),value,control);updateRangeGlow(slider);
}
function rangeSetting(card,label,key,min,max,step,suffix=''){
 const row=node('label'), value=node('span','range-value',settings[key]+suffix), slider=node('input');slider.type='range';slider.min=min;slider.max=max;slider.step=step;slider.value=settings[key];slider.oninput=()=>{settings[key]=Number(slider.value);value.textContent=slider.value+suffix;updateRangeGlow(slider);persist();if(tab==='mapping'){const readout=$('mappingControls').querySelector?.('.map-readout');if(readout)readout.textContent=String(settings.mapCount).padStart(2,'0')+' / '+Number(settings.mapZoom).toFixed(1)+'X / '+settings.mapOpacity+'%'}};glowingRange(row,label,value,slider);card.append(row)
}
function selectAirportCamera(){
 if(!rotationList().includes(21))return;
 modal('FLIGHT OPERATIONS / LIVE','camera perspective.',(body,foot)=>{
  for(const [id,cam] of Object.entries(airportCameras)){
   const selected=airportCamera()===cam;
   const b=btn('',()=>{settings.approachCamera=id;visualPool().current=21;persist();close();if(tab==='settings')renderSettingsKeepPosition()},'camera-option'+(selected?' selected':''));
   b.setAttribute('aria-pressed',String(selected));
   b.append(node('span','camera-option-name',cam.name),node('span','camera-option-state',selected?'●':'○'));
   body.append(b)
  }
  foot.append(btn('CLOSE',close))
 },'camera-picker');
}
function visualLibrary(pane){
 const pool=visualPool(),count=rotationList().length,card=node('div','setting visual-library');
 card.append(node('h2','','visual library'));
 const modes=node('div','visual-modes');
 for(const [mode,title] of [['single','LIVING MATTER'],['slideshow','SLIDESHOW']]){
  const b=btn(title,()=>setVisualMode(mode),'visual-mode'+(pool.mode===mode?' active':''));b.setAttribute('aria-pressed',String(pool.mode===mode));modes.append(b)
 }
 card.append(modes,node('p','note',(count===1?'LIVING MATTER / 01 — One visual stays in place.':'SLIDESHOW / '+String(count).padStart(2,'0')+' — Visuals rotate per track.')+(pool.mode==='slideshow'?' Tap more visuals to include them.':' Tap a visual to replace it.')));
 const grid=node('div','swatches');
 for(const [ix,id] of artworkList().entries())grid.append(artworkChoice(id,ix));
 grid.append(btn('+ YOUR IMAGES',()=>native('importArt'),'art-choice add-art'));
 card.append(grid);
 const actions=node('div','visual-modes visual-actions');
 actions.append(btn('USE SKIN ONLY',()=>setVisualMode('skin'),'visual-mode'),btn('SELECT ALL',()=>setVisualMode('all'),'visual-mode'));
 card.append(actions,node('p','note','Hold your own images to remove them. Built-in artwork is protected.'));
 if(rotationList().includes(21)){
  choiceRow(card,'Live camera',airportCamera().name,selectAirportCamera);
  card.append(node('p','note','Silent, portrait-cropped live footage. Streaming stops outside the player.'));
 }
 pane.append(card);
}

const formIndexReference={"soft-optical":{"name":"Optical register","title":"still, some distance","artist":"aerial register","image":"membrane","palette":"blue","font":"Signal","layout":"optical","motion":"refraction","coords":"35.6812 N / 139.7671 E"},"soft-plug":{"name":"Glowplug","title":"where the light is not looking","artist":"unreceived","image":"plug","palette":"lime","font":"Glowlink","layout":"plug","motion":"current","coords":"35.7042 N / 139.5577 E"},"soft-vitrine":{"name":"Vitrine","title":"the small thing of remaining","artist":"interval studies","image":"vitrine","palette":"blue","font":"Glowplug","layout":"vitrine","motion":"breath","coords":"37.5665 N / 126.9780 E"},"soft-fervor":{"name":"Fervor","title":"not yet a memory","artist":"unreceived","image":"phone","palette":"red","font":"Delicate","layout":"fervor","motion":"ignition","coords":"35.6586 N / 139.7454 E"},"soft-folio":{"name":"Folded field","title":"the weather of another day","artist":"pale archive","image":"abstract","palette":"blue","font":"Hyper","layout":"folio","motion":"unfold","coords":"51.2194 N / 4.4025 E"},"soft-capillary":{"name":"Capillary","title":"a place of becoming less","artist":"untitled tissue","image":"flower","palette":"red","font":"Glowplug","layout":"capillary","motion":"vein","coords":"37.5419 N / 126.9837 E"},"soft-unsealed":{"name":"Unsealed","title":"the sky remembers itself","artist":"aerial register","image":"sky","palette":"blue","font":"Signal","layout":"unsealed","motion":"aperture","coords":"34.6937 N / 135.5023 E"},"soft-pellucida":{"name":"Pellucida","title":"before the word arrives","artist":"pale archive","image":"membrane","palette":"blue","font":"Delicate","layout":"pellucida","motion":"orbit","coords":"35.6618 N / 139.7041 E"},"soft-transmission":{"name":"Transmission","title":"somewhere still open","artist":"unreceived","image":"ice","palette":"red","font":"Delicate","layout":"transmission","motion":"drift","coords":"64.1466 N / 21.9426 W"},"soft-lacuna":{"name":"Lacuna","title":"it is still early here","artist":"interval studies","image":"abstract","palette":"blue","font":"Hyper","layout":"lacuna","motion":"fade","coords":"35.6895 N / 139.6917 E"},"soft-hermetic":{"name":"Hermetic","title":"almost a season","artist":"untitled tissue","image":"petals","palette":"blue","font":"Glowlink","layout":"hermetic","motion":"float","coords":"37.5426 N / 126.9821 E"},"soft-iso":{"name":"ISO / 012","title":"the shape left over","artist":"specimen index","image":"cloud","palette":"blue","font":"Signal","layout":"iso","motion":"measure","coords":"35.9962 N / 139.7031 E"},"soft-tide":{"name":"Tide index","title":"as if it were alive","artist":"aerial register","image":"ice","palette":"blue","font":"Glowplug","layout":"tide","motion":"tide","coords":"34.7014 N / 135.4949 E"},"soft-interval":{"name":"Interstice","title":"a little farther from today","artist":"pale archive","image":"bed","palette":"red","font":"Delicate","layout":"interval","motion":"suspend","coords":"37.5512 N / 126.9882 E"},"soft-mineral":{"name":"Mineral","title":"there is a small elsewhere","artist":"specimen index","image":"jelly","palette":"lime","font":"Glowlink","layout":"mineral","motion":"surface","coords":"37.5412 N / 126.9849 E"},"soft-living":{"name":"Living matter","title":"in the time between","artist":"untitled tissue","image":"iv","palette":"blue","font":"Hyper","layout":"living","motion":"germinate","coords":"35.6812 N / 139.7671 E"},"soft-fracture":{"name":"Delicate fracture","title":"nothing disappears","artist":"pale archive","image":"iris","palette":"red","font":"Delicate","layout":"fracture","motion":"offset","coords":"35.6624 N / 139.7038 E"},"soft-phosphor":{"name":"Phosphor","title":"this was a kind of morning","artist":"aerial register","image":"window","palette":"lime","font":"Glowplug","layout":"phosphor","motion":"glow","coords":"37.5183 N / 127.0473 E"},"soft-suspensio":{"name":"Suspensio","title":"the previous silence","artist":"interval studies","image":"flag","palette":"blue","font":"Glowlink","layout":"suspensio","motion":"wave","coords":"35.6369 N / 139.8804 E"},"soft-hyal":{"name":"Hyal","title":"you were a distance","artist":"unreceived","image":"screws","palette":"blue","font":"Signal","layout":"hyal","motion":"focus","coords":"37.5796 N / 126.9770 E"}};
function miniature(key,t,i){
 const f=formIndexReference[key],layout=f?.layout||((key==='vailed'||key==='signal')?'classic':key),palette=f?.palette||'blue';
 const p=node('span','mi-phone mi-'+layout+' mi-'+palette+' mi-player-page'+(!f?' mi-legacy':''));p.dataset.font=f?.font||'legacy';p.dataset.layout='portrait';
 p.style.setProperty('--photo','url("'+artworkUrl(t.art)+'")');p.style.setProperty('--face',(typography[t.title]?.family||'Optical')+', serif');
 if(!f){p.style.setProperty('--accent',t.ink);p.style.setProperty('--ink',t.ink);p.style.setProperty('--surface',t.paper);if(t.dark)p.classList.add('mi-dark')}
 p.innerHTML='<span class="mi-phone-bg"></span><span class="mi-main-art"></span><span class="mi-paper-veil"></span><span class="mi-texture"></span><span class="mi-lens"></span><span class="mi-rulers"></span><span class="mi-map-field" aria-hidden="true"><svg viewBox="0 0 300 610" preserveAspectRatio="none"><path d="M74 219 L225 141 L267 140 M74 219L51 290"/><rect x="70" y="215" width="8" height="8"/><rect x="218" y="134" width="14" height="14"/></svg><span class="mi-sample"><small>01 +</small></span><span class="mi-sample"><small>02 ++</small></span></span><span class="mi-phone-header"><span class="mi-wordmark">veilradio.</span><span class="mi-station"></span></span><span class="mi-classification">transmission / +</span><span class="mi-song-block"><span class="mi-song-title"></span><span class="mi-artist"></span></span><span class="mi-seek"><span class="mi-thumb-line"></span><span class="mi-time"><span>0:28</span><span>3:44</span></span></span><span class="mi-transport"><span>shuffle</span><span class="mi-arrow">‹</span><span class="mi-play">▷</span><span class="mi-arrow">›</span><span>[repeat]</span></span><span class="mi-frame-id"></span><span class="mi-spec-label"></span><span class="mi-bottom-nav"><span class="mi-nav-mini">player</span><span class="mi-nav-mini">looks</span><span class="mi-nav-mini">playlists</span></span>';
 const n=String(i+1).padStart(2,'0');p.querySelector('.mi-station').textContent='ISO / '+n+' +';p.querySelector('.mi-song-title').textContent=f?.title||'Nameless';p.querySelector('.mi-artist').textContent=f?.artist||'aerial register';p.querySelector('.mi-frame-id').textContent='ref. '+n;p.querySelector('.mi-spec-label').textContent='[ '+(f?.motion||'specimen')+' ]';return p
}
function themePicker(pane){
 const list=Object.entries(themeSpecs).sort(([a],[b])=>Number(a.startsWith('soft-'))-Number(b.startsWith('soft-')));
 const card=node('div','setting form-picker');card.append(node('h2','','visual family'));
 const mode=node('div','cabinet-modes');const isFlow=settings.skinBrowser==='flow';
 for(const [id,label] of [['register','Specimen Register'],['flow','Refracted Flow']]){
  const b=btn(label,()=>{settings.skinBrowser=id;persist();renderSettingsKeepPosition()},settings.skinBrowser===id?'selected':'');b.setAttribute('aria-pressed',String(settings.skinBrowser===id));mode.append(b)
 }card.append(mode);
 const surface=node('div','form-index');surface.dataset.mode=isFlow?'flow':'register';const head=node('div','form-index-head');head.append(node('small','','ISO / '+String(list.length).padStart(3,'0')+' +'),node('small','','visual interface / forms'));
 const stage=node('div','form-stage'),deck=node('div','form-deck');stage.setAttribute('aria-label',isFlow?'Refracted Flow. Swipe horizontally or use the slider to browse.':'Specimen Register. Scroll to browse forms.');stage.append(deck);stage.tabIndex=0;
 const info=node('div','form-selection'),copy=node('div','form-copy'),access=node('small','form-accession'),title=node('div','form-name'),detail=node('small','form-detail');
 copy.append(access,title,detail);const apply=btn('apply form ↗',()=>{const [key]=list[selected];if(settings.theme!==key){visualPool();visualPool(key);settings.theme=key;persist();update(selected,false);toast('Form applied')}},'form-apply');info.append(copy,apply);
 const scrub=node('div','form-scrub');const slider=node('input');slider.type='range';slider.min=0;slider.max=list.length-1;slider.step=1;slider.setAttribute('aria-label','Browse forms');const count=node('small','form-count');
 let selected=Math.max(0,list.findIndex(([id])=>id===settings.theme)),pos=selected,drag=null,skip=0;
 const cards=list.map(([key,t],i)=>{const b=btn('',()=>{if(Date.now()<skip)return;update(i,true)},'form-object');b.setAttribute('aria-label','Preview '+t.name);b.append(miniature(key,t,i),node('span','form-index-tab',String(i+1).padStart(2,'0')+' / '+t.name));deck.append(b);return b});
 function draw(){const w=stage.clientWidth||320;cards.forEach((b,i)=>{const d=i-pos,a=Math.abs(d),sg=Math.sign(d);if(isFlow){
 const x=sg*(a<1?a*108:103+(a-1)*41)*Math.min(1,w/480),z=-Math.min(a,7)*38,ry=-sg*Math.min(61,a*61),sc=Math.max(.66,1-a*.045);
 b.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+(a*3)+'px,'+z+'px) rotateY('+ry+'deg) scale('+sc+')';b.style.opacity=a>6.1?0:1-a*.056;b.style.zIndex=100-Math.round(a*10);b.style.pointerEvents=a>6.1?'none':'auto';b.tabIndex=i===selected?0:-1
 }else b.tabIndex=0;
 b.classList.toggle('chosen',i===selected);b.classList.toggle('applied',list[i][0]===settings.theme);b.setAttribute('aria-pressed',String(i===selected))})}
 function update(i,scroll){selected=Math.max(0,Math.min(list.length-1,Math.round(i)));pos=selected;const [key,t]=list[selected],f=formIndexReference[key];access.textContent='accession / '+String(selected+1).padStart(2,'0')+' · '+(key===settings.theme?'active':'preview');title.textContent=t.name;title.style.fontFamily=typography[t.title]?.family||'Optical';detail.textContent=(f?.motion||'specimen')+' / '+(f?.palette||'archive');apply.textContent=key===settings.theme?'[ active ]':'apply form ↗';apply.disabled=key===settings.theme;slider.value=selected;slider.style.setProperty('--pct',100*selected/Math.max(1,list.length-1)+'%');count.textContent=String(selected+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');draw();if(scroll&&!isFlow){const b=cards[selected];stage.scrollTo({top:Math.max(0,b.offsetTop-stage.offsetTop-(stage.clientHeight-b.offsetHeight)/2),behavior:'smooth'})}}
 function step(d){update(selected+d,true)}
 scrub.append(btn('[ ‹ ]',()=>step(-1)),slider,btn('[ › ]',()=>step(1)),count);slider.oninput=()=>update(+slider.value,true);
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
 if(isFlow){
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,pos,moved:false}});
 stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;return}if(!drag.moved&&Math.abs(dx)>8){drag.moved=true;stage.classList.add('dragging');stage.setPointerCapture(e.pointerId)}if(drag.moved){pos=Math.max(0,Math.min(list.length-1,drag.pos-dx/75));draw()}});
 const end=e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.moved){skip=Date.now()+350;stage.classList.remove('dragging');update(pos,false)}drag=null};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('lostpointercapture',end);
 let wheelAt=0;stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){e.preventDefault();if(Date.now()-wheelAt>100){wheelAt=Date.now();step(Math.sign(e.deltaX||e.deltaY))}}},{passive:false});
 }
 surface.append(head,stage,info,scrub);card.append(surface,node('p','note','Preview a form, then apply it. Each form keeps its own artwork and type.'));pane.append(card);update(selected,false);(typeof requestAnimationFrame==='function'?requestAnimationFrame:f=>f())(()=>{if(!surface.isConnected)return;update(selected,false);if(!isFlow){const b=cards[selected];stage.scrollTop=Math.max(0,b.offsetTop-stage.offsetTop-(stage.clientHeight-b.offsetHeight)/2)}})
}


function accessionDigits(){return Array.from({length:12},()=>Math.floor(Math.random()*10)).join('')}
function drawAccessionBars(code){
 let pos=0,runs=[];for(const digit of code){const d=Number(digit);for(const w of [1+d%3,1+(d+1)%2,1+(d+2)%3]){runs.push(['currentColor',pos,pos+w]);pos+=w;runs.push(['transparent',pos,pos+1]);pos++}}
 const stops=runs.map(([ink,a,b])=>ink+' '+(100*a/pos).toFixed(3)+'% '+(100*b/pos).toFixed(3)+'%');
 $('barcodeBars').style.setProperty('background','linear-gradient(90deg,'+stops.join(',')+')');
}
function generateAccession(){
 clearTimeout(barcodeTimer);
 const code=accessionDigits(),text=$('barcodeText'),bars=$('barcodeBars');
 text.classList.remove('stamp');text.classList.add('resolving');
 const finish=()=>{text.textContent=code;drawAccessionBars(code);text.classList.remove('resolving');text.classList.add('stamp')};
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}
 // The stable-width accession is decoded left-to-right. Each digit locks once.
 let step=0;
 const scan=()=>{
  const locked=Math.floor(step/2),candidate=code.slice(0,locked)+accessionDigits().slice(locked);
  text.textContent=candidate;drawAccessionBars(candidate);
  if(locked>=12){finish();return}
  step++;barcodeTimer=setTimeout(scan,48);
 };scan();
}
function selectInk(role){
 modal('HERMETIC / INK SPECIMENS',inkLabels[role].toLowerCase()+' colour.',(body,foot)=>{
  const grid=node('div','ink-grid');
  for(const [ink,name] of Object.entries(inkPalette)){
   const b=btn('',()=>{settings[inkKey(role)]=ink;persist();close();renderSettingsKeepPosition()},'ink-choice'+((settings[inkKey(role)]||'skin')===ink?' selected':''));
   b.setAttribute('aria-pressed',String((settings[inkKey(role)]||'skin')===ink));const chip=node('span','ink-chip','veilradio.');
   chip.style.setProperty('--chip-ink',ink==='skin'?activeTheme().ink:ink);b.append(chip,node('small','',name));grid.append(b);
  }body.append(grid);foot.append(btn('CLOSE',close))
 })
}
const presetKeys=['theme','titleFont','artistFont','headingFont','mappingFont','textColor','indexColor','mappingColor','fluxColor','mapEnabled','mapMotion','mapCount','mapZoom','mapOpacity','floatingStyle','hyalFrost'];
// Keep forms independently of the rest of the preferences. Migrate legacy slots
// without resetting their contents or changing the WebView storage origin.
const FORM_STORAGE='personalForms.v1';
function normalisedForms(value){
 const slots=Array.isArray(value)?value.slice(0,3):[];
 while(slots.length<3)slots.push(null);return slots;
}
function restorePersonalForms(){
 const saved=read(FORM_STORAGE,null);
 settings.customThemes=normalisedForms(Array.isArray(saved)?saved:settings.customThemes);
 save(FORM_STORAGE,settings.customThemes);
}
function themeSlots(){settings.customThemes=normalisedForms(settings.customThemes);return settings.customThemes}
function persistPersonalForms(){save(FORM_STORAGE,themeSlots())}
function saveThemeSlot(i){const data={};for(const k of presetKeys)data[k]=settings[k];data.pool=JSON.parse(JSON.stringify(visualPool()));themeSlots()[i]=data;persistPersonalForms();persist();renderSettingsKeepPosition();toast('FORM '+(i+1)+' stored')}
function loadThemeSlot(i){const slot=themeSlots()[i];if(!slot||(!validTheme(slot.theme)&&slot.theme!=='vitrine'))return;settings.theme=resolveTheme(slot.theme);for(const k of presetKeys)if(k!=='theme'&&slot[k]!==undefined)settings[k]=slot[k];Object.assign(settings,migratedType(slot),migratedInk(slot));if(slot.pool)settings.visualPools[settings.theme]=JSON.parse(JSON.stringify(slot.pool));persist();renderSettingsKeepPosition();toast('FORM '+(i+1)+' loaded')}
function customThemePicker(pane){
 const card=node('div','setting');card.append(node('h2','','personal forms'),node('p','note','Three private slots preserve your current skin, type, ink, specimen settings and visual rotation across app updates.'));
 const grid=node('div','theme-slots');themeSlots().forEach((slot,i)=>{let box=node('div','theme-slot');box.append(node('span','slot-index','FORM / 0'+(i+1)),node('strong','',slot?themeSpecs[resolveTheme(slot.theme)]?.name||'Saved form':'EMPTY'));
  if(slot)box.append(btn('LOAD',()=>loadThemeSlot(i)),btn('REPLACE',()=>modal('HERMETIC / PERSONAL FORM','replace form 0'+(i+1)+'?',(body,foot)=>{body.append(node('p','note','Replace this stored appearance with your current visual settings.'));foot.append(btn('CANCEL',close),btn('SAVE',()=>{close();saveThemeSlot(i)}))})));
  else box.append(btn('SAVE',()=>saveThemeSlot(i)));grid.append(box)
 });card.append(grid);pane.append(card)
}

const mapInks=[['#ffffff','WHITE'],['#000000','BLACK'],['#f4f0dc','IVORY'],['#29482d','INK'],['skin','AUTO'],['#8eab7e','SAGE'],['#bda9d9','LILAC'],['#b9ff00','LIME'],['#ff111b','RED'],['#004cff','BLUE']];
let mapDetails=false;
function renderMapping(){
 const panel=$('mappingControls');panel.replaceChildren();
 const head=node('div','map-control-head'),description=node('div','map-control-copy');
 description.append(node('strong','',activeTheme().dark?'OPTICAL REGISTER':'MAPPING REGISTER'),node('small','','Inspect the field'));
 const toggle=btn(settings.mapEnabled?'● ON':'○ OFF',()=>{settings.mapEnabled=!settings.mapEnabled;persist();renderMapping()},'map-toggle');toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(settings.mapEnabled));head.append(description,toggle);
 const counts=node('div','map-count-row'),motion=btn('SQUARES ↗',selectMotion,'map-squares');motion.setAttribute('aria-haspopup','dialog');motion.title='Motion: '+(motionOptions[settings.mapMotion]?.name||'Subtle');counts.append(motion);
 for(let n=1;n<=4;n++){const b=btn(String(n).padStart(2,'0'),()=>{settings.mapCount=n;persist();renderMapping()},'map-count');b.setAttribute('aria-pressed',String(settings.mapCount===n));counts.append(b)}
 const inks=node('div','map-ink-row');inks.append(node('span','map-ink-label','INK'));
 for(const [id,name] of mapInks){const b=btn(name,()=>{settings.mappingColor=id;persist();renderMapping()},'map-ink-chip');b.setAttribute('aria-pressed',String(settings.mappingColor===id));b.setAttribute('aria-label',id==='skin'?'Automatic skin contrast':name);if(id!=='skin'){b.style.background=id;b.style.color=['#000000','#29482d','#004cff'].includes(id)?'#fff':'#20241c'}inks.append(b)}
 const footer=node('div','map-actions');footer.append(node('span','map-readout',String(settings.mapCount).padStart(2,'0')+' / '+Number(settings.mapZoom).toFixed(1)+'X / '+settings.mapOpacity+'%'),btn('REMAP',()=>window.Specimen.regenerate(),'map-remap'),btn(mapDetails?'DETAILS −':'DETAILS +',()=>{mapDetails=!mapDetails;renderMapping()},'map-details'));
 panel.append(head,counts,inks,footer);
 if(mapDetails){const details=node('div','map-advanced');rangeSetting(details,'Magnification','mapZoom',1.5,4,.1,'x');rangeSetting(details,'Opacity','mapOpacity',20,100,1,'%');panel.append(details)}
 $('mappingState').textContent=settings.mapEnabled?'● LIVE':'○ OFF';
 // Resize and lay out the same specimen engine only after the dock is built.
 if(window.Specimen)window.Specimen.layout();
}

function renderSettings(){
 const pane=$('settingsPane');pane.replaceChildren();document.querySelectorAll('[data-setting]').forEach(e=>e.classList.toggle('active',e.dataset.setting===settings.last));
 if(settings.last==='layout'){
  themePicker(pane);const orientation=node('div','setting');orientation.append(node('h2','','view / orientation'));const locks=node('div','cabinet-modes');for(const [id,label] of [['auto','Automatic'],['portrait','Portrait lock'],['landscape','Landscape lock']]){const b=btn(label,()=>{settings.viewLock=id;persist();renderSettingsKeepPosition()},settings.viewLock===id?'selected':'');b.setAttribute('aria-pressed',String(settings.viewLock===id));locks.append(b)}orientation.append(locks);pane.append(orientation);customThemePicker(pane);let f=node('div','setting');f.append(node('h2','','window / system'),node('p','note','Hermetic floating player inherits the selected skin and typography.'));choiceRow(f,'Floating form',floatingOptions[settings.floatingStyle]?.name||'Specimen strip',selectFloating);f.append(btn('FLOAT OVER APPS',floatPlayer),btn('ENABLE MEDIA NOTIFICATIONS',()=>native('notifications')));pane.append(f);
 }else if(settings.last==='look'){
  let m=node('div','setting');m.append(node('h2','','specimen mapping'),node('p','note',settings.mapEnabled?'Mapping / ON':'Mapping / OFF'),btn('OPEN SPECIMEN MAPPING ↗',()=>show('mapping'),'mapping-open'));pane.append(m);

  visualLibrary(pane);
 }else if(settings.last==='type'){
  fontSettings(pane);
 }else if(settings.last==='ink'){
  colourSettings(pane);
 }else if(settings.last==='audio'){
  let card=node('div','setting');card.append(node('h2','','audio output'));let label=node('label'), val=node('span','range-value',Math.round((state.volume??1)*100)+'%'), slider=node('input');val.id='volumeLabel';slider.id='volume';slider.type='range';slider.min=0;slider.max=100;slider.value=Math.round((state.volume??1)*100);updateRangeGlow(slider);slider.oninput=()=>{val.textContent=slider.value+'%';updateRangeGlow(slider);native('volume',+slider.value/100)};glowingRange(label,'Volume',val,slider);card.append(label,btn('BLUETOOTH / SYSTEM ROUTING',()=>native('audioSettings')));pane.append(card);
 }else{
  let links=node('div','setting');links.append(node('h2','','track links'));choiceRow(links,'Copy link service',settings.linkProvider==='youtube'?'YouTube':'Spotify',()=>modal('HERMETIC / TRACK LINKS','link service.',(body,foot)=>{for(const [id,name] of [['spotify','Spotify'],['youtube','YouTube']])body.append(btn(name,()=>{settings.linkProvider=id;persist();close();renderSettingsKeepPosition()}));foot.append(btn('CLOSE',close))}));links.append(node('p','note','Tap the song title or artist to copy its search link without changing the player appearance.'));pane.append(links);
  let card=node('div','setting');card.append(node('h2','','discord presence'),node('p','note','Discord Rich Presence is not connected yet. SDK integration is required.'));let input=field(settings.discord,'Discord application ID');input.onchange=()=>{settings.discord=input.value.trim();persist()};card.append(input);pane.append(card);
  let tg=node('div','setting');tg.append(node('h2','','telegram'),node('p','note','Optional notification access detects Telegram media sessions, not chat messages. Nothing is sent to Discord.'));let status=node('p','note','Not connected');status.id='telegramStatus';tg.append(status,btn('OPEN NOTIFICATION ACCESS',()=>native('telegramPermission')));pane.append(tg)
 }pane.append(node('p','note','VEILRADIO. / 01.00 / PRIVATE'));
}
document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{sub=b.dataset.sub;detail=null;query='';renderLibrary();$('libraryPane').scrollTop=0});document.querySelectorAll('[data-setting]').forEach(b=>b.onclick=()=>{settings.last=b.dataset.setting;persist();renderSettings();$('settingsPane').scrollTop=0});
$('mappingBack').onclick=()=>{mapDetails=false;show('settings')};
$('queueTrigger').onclick=toggleHyalQueue;document.querySelector?.('.song')?.addEventListener('click',e=>{if(settings.theme==='thermal'&&!e.target.closest('button,#hyalQueue'))toggleHyalQueue()});$('queueClose').onclick=toggleHyalQueue;
$('frostToggle').onclick=()=>{settings.hyalFrost=!settings.hyalFrost;persist()};
if(typeof ResizeObserver!=='undefined')new ResizeObserver(scheduleTitleScroll).observe($('title'));
if(document.fonts?.ready)document.fonts.ready.then(scheduleTitleScroll);
$('play').onclick=$('cplay').onclick=togglePlay;$('next').onclick=$('cnext').onclick=()=>native('next');$('previous').onclick=$('cprev').onclick=()=>native('previous');$('title').onclick=$('compactTitle').onclick=spotify;$('artist').onclick=()=>musicLink(true);
$('repeat').onclick=()=>{native('toggleRepeat');refresh()};$('shuffle').onclick=()=>{native('toggleShuffle');refresh()};
$('seek').onpointerdown=()=>seeking=true;$('seek').oninput=()=>{if($('seek').parentElement?.style)$('seek').parentElement.style.setProperty('--folio-pct',100*(+$('seek').value)/Math.max(1,+$('seek').max)+'%');$('elapsed').textContent=secs(+$('seek').value);$('seek').style.setProperty('--pct',100*(+$('seek').value)/Math.max(1,+$('seek').max)+'%');seeking=true};$('seek').onchange=()=>{native('seek',+$('seek').value);seeking=false};$('seek').onpointercancel=()=>seeking=false;
function floatPlayer(){if(bridge){native('floatPlayer',JSON.stringify({art:String(motionArt[currentArtwork()]?.poster||currentArtwork()),theme:settings.theme==='approach'?'instrument':settings.theme==='vitrine'?'petals':settings.theme==='folio'?'terminal':settings.theme==='fervor'?'closure':settings.theme,style:settings.floatingStyle,titleFont:typography[roleFont('title')].file,artistFont:typography[roleFont('artist')].file,headingFont:typography[roleFont('heading')].file,titleColor:(roleFont('title')==='projection'&&fluxInk())||roleColor('title')||'',artistColor:roleColor('artist')||'',headingColor:roleColor('heading')||'',indexColor:roleColor('index')||''}));return}shell.classList.add('compact-mode');$('compact').hidden=false}
$('registerMode').onclick=()=>{if(! $('registerMode').disabled&&currentArtwork()===21)selectAirportCamera()};$('logo').onclick=()=>show('player');$('more').onclick=floatPlayer;$('expand').onclick=()=>{shell.classList.remove('compact-mode');$('compact').hidden=true;window.Specimen.layout()};
$('streamConnect').onclick=()=>{const v=$('streamUrl').value.trim();try{const u=new URL(v);if(u.protocol!=='https:')throw Error();native('stream',u.href,$('streamName').value.trim()||u.hostname);show('player')}catch{toast('Enter a valid HTTPS audio URL')}};
$('discord').onclick=()=>{settings.last='sharing';persist();show('settings')};
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input:not([type=range]),textarea'))e.preventDefault()});
restorePersonalForms();syncCustomFonts();applySettings();save('settings',settings);show('player');refresh();setInterval(refresh,450);
