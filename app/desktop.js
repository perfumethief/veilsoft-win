'use strict';
(() => {
const desktop=window.Desktop, audio=new Audio();
audio.preload='metadata';
document.documentElement.classList.add('desktop-app');
document.getElementById('more')?.addEventListener('contextmenu',e=>{e.preventDefault();desktop.windowMenu()});
let live=null,ids=[],index=-1,repeat=false,shuffle=false,a=0,b=0,err='',snapshot=desktop.snapshot(),lastSnapshot=0,desiredPlaying=false,serial=0,blobUrl=null,fallbackStarted=false;
const get=()=>{if(Date.now()-lastSnapshot>220){snapshot=desktop.snapshot();lastSnapshot=Date.now()}return snapshot};
const track=()=>live||get().tracks.find(t=>t.id===ids[index]);
const localUrl=()=>index>=0&&ids[index]?'veilsoft://app/media/'+encodeURIComponent(ids[index]):'';
function releaseBlob(){if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}}
async function fallback(token){
 if(token!==serial||live||fallbackStarted||!localUrl())return false;
 fallbackStarted=true;
 try{
  const response=await fetch(localUrl());
  if(!response.ok)throw Error('The track could not be opened.');
  const length=Number(response.headers.get('content-length')||0);
  if(length>96*1024*1024)throw Error('This audio file is too large for the backup decoder.');
  const blob=await response.blob();
  if(token!==serial)return false;
  releaseBlob();blobUrl=URL.createObjectURL(blob);audio.src=blobUrl;audio.load();
  if(desiredPlaying)requestPlay();
  return true;
 }catch(e){if(token===serial)err=e.message||'The track could not be opened.';return false}
}
function requestPlay(){
 if(!audio.src)return;
 desiredPlaying=true;
 const token=serial;
 audio.play().then(()=>{if(token===serial&&desiredPlaying)err=''}).catch(e=>{
  if(token!==serial||!desiredPlaying||e.name==='AbortError')return;
  if(!fallbackStarted&&!live){fallback(token).then(ok=>{if(!ok&&token===serial)err=err||e.message});return}
  err=e.message||'Playback could not start.';desiredPlaying=false;
 });
}
function pause(){desiredPlaying=false;audio.pause()}
function loadSource(src,autoplay){
 serial++;desiredPlaying=!!autoplay;fallbackStarted=false;err='';audio.pause();releaseBlob();audio.src=src;audio.load();if(autoplay)requestPlay()
}
function jump(ix,autoplay=true){
 if(!ids.length)return;live=null;index=((ix%ids.length)+ids.length)%ids.length;
 loadSource(localUrl(),autoplay)
}
function ensureQueue(start=0){
 if(ids.length&&index>=0)return true;
 ids=get().tracks.map(t=>t.id);
 if(!ids.length)return false;
 jump(start,false);return true
}
function move(dir){
 if(!ids.length||index<0){if(ensureQueue(dir<0?-1:0)&&desiredPlaying)requestPlay();return}
 let ix=index+dir;
 if(shuffle&&ids.length>1)ix=index+1+Math.floor(Math.random()*(ids.length-1));
 jump(ix,desiredPlaying||!audio.paused)
}
audio.addEventListener('ended',()=>{
 if(live){desiredPlaying=false;return}
 if(repeat){audio.currentTime=0;requestPlay()}else if(ids.length)jump(index+1,true)
});
audio.addEventListener('timeupdate',()=>{if(b>a&&audio.currentTime*1000>=b)audio.currentTime=a/1000});
audio.addEventListener('error',()=>{const token=serial;if(!live&&!fallbackStarted&&localUrl())fallback(token).then(ok=>{if(!ok&&token===serial)err=err||'This audio file could not be decoded.'});else if(audio.error)err='This audio file could not be decoded.'});
audio.addEventListener('playing',()=>{err=''});
window.Native={
 stream:(url,title)=>{try{const u=new URL(url);if(u.protocol!=='https:')return;live={id:'stream:'+u.hostname,title,artist:'live / transmission'};ids=[];index=-1;loadSource(u.href,true)}catch{}},
 library:()=>JSON.stringify(get().tracks),folders:()=>JSON.stringify(get().folders),customArt:()=>JSON.stringify(get().art),customFonts:()=>JSON.stringify(get().fonts),telegram:()=>'{}',
 importFiles:()=>desktop.pick('file'),addFolder:()=>desktop.pick('folder'),allowPrimary:()=>desktop.pick('folder'),sync:()=>desktop.sync(),syncTracked:()=>desktop.sync(),syncReceipt:()=>get().receipt,importFont:()=>desktop.custom('font'),importArt:()=>desktop.custom('art'),deleteArt:id=>desktop.removeArt(id),floatPlayer:()=>desktop.floating(),copy:s=>desktop.copy(s),edit:(...args)=>desktop.edit(...args),setOrientation:mode=>desktop.window(mode),audioSettings:()=>desktop.audio(),notifications:()=>alert('Windows playback is managed by Veilradio.'),telegramPermission:()=>alert('Telegram notification integration is Android-only.'),
 queue:(raw,ix)=>{try{const rawIds=JSON.parse(raw),found=get().tracks;const wanted=rawIds[ix];const valid=rawIds.filter(id=>found.some(t=>t.id===id));ids=valid;index=-1;if(valid.length)jump(Math.max(0,valid.indexOf(wanted)),true)}catch(e){err=e.message}},
 toggle:()=>{if(desiredPlaying||!audio.paused){pause();return}if(live||ensureQueue())requestPlay()},
 jumpQueue:ix=>jump(ix,desiredPlaying||!audio.paused),next:()=>move(1),previous:()=>move(-1),
 seek:ms=>{if(audio.src&&Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(audio.duration,ms/1000))},
 repeat:on=>{repeat=!!on},shuffle:on=>{shuffle=!!on},toggleRepeat:()=>{repeat=!repeat},toggleShuffle:()=>{shuffle=!shuffle},volume:v=>audio.volume=Math.max(0,Math.min(1,v)),effects:(speed,pitch)=>{audio.playbackRate=Math.max(.5,Math.min(2,speed));audio.preservesPitch=true},loop:(x,y)=>{a=x;b=y},
 state:()=>{const t=track(),queuePreview=[];for(let offset=-3;offset<=3;offset++){let ix=index+offset,tt=get().tracks.find(q=>q.id===ids[ix]);if(tt)queuePreview.push({index:ix,offset,title:tt.title,artist:tt.artist})}return JSON.stringify({ready:true,id:t?.id||'',title:t?.title,artist:t?.artist,playing:!audio.paused&&!audio.ended,position:Math.round((audio.currentTime||0)*1000),duration:Number.isFinite(audio.duration)?Math.round(audio.duration*1000):t?.duration||0,repeat,shuffle,queuePreview,volume:audio.volume,speed:audio.playbackRate,pitch:1,a,b,scanning:get().scanning,primaryStatus:'ready',error:err})}
};
})();
