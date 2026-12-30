'use strict';
const $=id=>document.getElementById(id), cv=$('cv'), g=cv.getContext('2d');
let clips=[],busy=false,stopNow=false,output='',ctx;
function lock(val){busy=val;$('panel').disabled=val;$('run').disabled=val;$('auto').disabled=val}
function status(s){$('status').textContent=s}
function reset(){
 $('result').pause();$('result').removeAttribute('src');$('result').hidden=true;
 $('save').hidden=true;cv.hidden=false;$('bar').value=0;
 if(output)URL.revokeObjectURL(output);output='';
}
function duration(v){return Math.min(v.duration,Number($('length').value)||Infinity)}
function title(t,y,size,col){
 if(!t)return;
 g.font=size+'px K,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.strokeStyle='#101114';g.lineWidth=7;g.fillStyle=col;
 g.strokeText(t,345,y,585);g.fillText(t,345,y,585)
}
function frame(c,i,t,elapsed){
 g.fillStyle='#131619';g.fillRect(0,0,720,1280);
 if(!c){
  for(let n=0;n<26;n++){g.fillStyle=n%3?'#333438':'#f68a4c';g.fillRect(80+n*22,618-Math.sin(n*.53)**2*58,9,42+Math.sin(n*.53)**2*116)}
  title('VIDEO EDITOR',800,46,'white');title('EXPERT',865,46,'#ff934f');return
 }
 const v=c.v,r=duration(v)-t,mode=$('transition').value;
 const zoom=mode==='zoom'&&i<clips.length-1?1+.16*Math.max(0,1-r/.35):1;
 const scale=zoom*Math.max(720/v.videoWidth,1280/v.videoHeight);
 const w=v.videoWidth*scale,h=v.videoHeight*scale;
 g.drawImage(v,(720-w)/2,(1280-h)/2,w,h);
 if(elapsed<3)title($('heading').value,245,61,'#ffa34f');
 title(c.caption,985,43,'#fff');
 if(mode==='fade'){
  const a=Math.max(i?1-t/.21:0,i<clips.length-1?1-r/.21:0);
  if(a>0){g.fillStyle='rgba(0,0,0,'+a+')';g.fillRect(0,0,720,1280)}
 }
}
function update(){
 if(busy)return;
 reset();$('list').replaceChildren();
 clips.forEach((c,i)=>{
  const row=document.createElement('div'),span=document.createElement('span');
  span.textContent=(i+1)+'. '+c.name+' · '+duration(c.v).toFixed(1)+' วิ';row.append(span);
  for(const [txt,move] of [['↑',-1],['↓',1],['×',0]]){
   const b=document.createElement('button');b.textContent=txt;b.className='dark';
   b.ariaLabel=(!move?'ลบ':move<0?'เลื่อนขึ้น':'เลื่อนลง')+' '+c.name;
   b.disabled=i+move<0||i+move>=clips.length;
   b.onclick=()=>{if(!move){clips.splice(i,1);URL.revokeObjectURL(c.v.src);c.v.removeAttribute('src');c.v.load()}
   else [clips[i],clips[i+move]]=[clips[i+move],clips[i]];update()};row.append(b)
  }
  $('list').append(row)
 });
 $('subs').value=clips.map(c=>c.caption).join('\n');
 status(clips.length?clips.length+' ไฟล์ • '+clips.reduce((a,c)=>a+duration(c.v),0).toFixed(1)+' วินาที':'เลือกคลิปเพื่อเริ่มงาน');
 frame(clips[0],0,0,0)
}
async function add(files){
 if(busy)return;
 lock(true);$('hint').textContent='';
 try{
 for(const f of files){
  if(clips.length>=12){$('hint').textContent='เพิ่มได้สูงสุด 12 ไฟล์';break}
  const v=document.createElement('video');v.playsInline=true;v.preload='auto';
  const url=f?URL.createObjectURL(f):'demo.mp4';
  try{
   await new Promise((ok,bad)=>{
    const timer=setTimeout(bad,20000);
    v.onloadeddata=()=>{clearTimeout(timer);ok()};v.onerror=()=>{clearTimeout(timer);bad()};v.src=url;v.load()
   });
   if(!Number.isFinite(v.duration)||!v.videoWidth||v.duration<.25)throw Error();
   clips.push({v,name:f?f.name:'ตัวอย่าง 12 วินาที',caption:''})
  }catch{URL.revokeObjectURL(url);$('hint').textContent='เปิดไฟล์นี้ไม่ได้ ลอง MP4 แบบ H.264 • '+(f?f.name:'ตัวอย่าง')}
 }
 }finally{lock(false);update()}
}
$('files').onchange=e=>{add([...e.target.files]);e.target.value=''};
$('drop').ondragover=e=>e.preventDefault();
$('drop').ondrop=e=>{e.preventDefault();add([...e.dataTransfer.files])};
$('demo').onclick=()=>{if(!clips.length)$('music').value='';add([null])};
$('subs').oninput=()=>{const lines=$('subs').value.split('\n');clips.forEach((c,i)=>c.caption=lines[i]||'');reset();frame(clips[0],0,0,0)};
$('heading').oninput=()=>{reset();frame(clips[0],0,0,0)};
for(const id of ['length','transition','music','level','bed'])$(id).onchange=update;
$('genre').onchange=()=>{$('music').value=[2,3].includes($('genre').selectedIndex)?'market':'morning';$('transition').value=['fade','fade','zoom','cut','cut'][$('genre').selectedIndex];update()};
$('copy').onclick=async()=>{
 const t='ช่วยเขียนข้อความไทยสำหรับคลิป'+$('genre').value+' หัวข้อ '+($('heading').value||'[เติมหัวข้อ]')+' รวม '+(clips.length||1)+' ช็อต ตามลำดับไฟล์ของฉัน ให้ขอรายละเอียดภาพก่อนถ้ายังไม่มี แล้วตอบเฉพาะข้อความสั้นไม่เกิน 20 ตัวอักษรต่อช็อต หนึ่งบรรทัดต่อช็อต ไม่มีเลขนำ ไม่แต่งข้อเท็จจริงหรืออ้างสรรพคุณ';
 $('prompt').value=t;$('prompt').hidden=false;
 try{await navigator.clipboard.writeText(t);$('copy').textContent='คัดลอกแล้ว'}catch{$('prompt').select()}
};
$('smart').onclick=async()=>{
 if(!clips.length){$('ai').textContent='เพิ่มคลิปก่อนใช้ AI';return}
 lock(true);let session;
 status('AI กำลังเลือกเพลงและรอยต่อ…');
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),60000);
 try{
  const opts={expectedInputs:[{type:'text',languages:['en']},{type:'image'}],expectedOutputs:[{type:'text',languages:['en']}]};
  if(!window.LanguageModel||await LanguageModel.availability(opts)!=='available')throw Error();
  $('ai').textContent='กำลังดูภาพเปิดของคลิป…';session=await LanguageModel.create({...opts,signal:ctrl.signal});
  const images=clips.map(({v})=>{const a=document.createElement('canvas');a.width=144;a.height=256;a.getContext('2d').drawImage(v,0,0,144,256);return {type:'image',value:a}});
  const response=await session.prompt([{role:'user',content:[{type:'text',value:'Select mood and scene transition for this '+['travel','story','product','food','tutorial'][$('genre').selectedIndex]+' montage based on first frames. Return only two tokens, morning (soft) or market (upbeat) followed by fade, cut or zoom.'},...images]}],{signal:ctrl.signal});
  const m=response.toLowerCase().match(/(morning|market)\W+(fade|cut|zoom)/);if(!m)throw Error();
  $('music').value=m[1];$('transition').value=m[2];$('ai').textContent='AI เลือกเพลงและรอยต่อแล้ว ปรับเองได้ก่อนกดสร้าง';
 }catch{$('ai').textContent='AI วิเคราะห์ภาพในเครื่องยังไม่พร้อม ใช้ค่าตามแนวคลิปหรือเลือกเองได้ และเปิดผู้ช่วยเขียนข้อความไทยในข้อ 03'}
 finally{clearTimeout(timer);session?.destroy();lock(false);update()}
};
$('auto').onclick=async()=>{
 if(!clips.length){status('เลือกวิดีโอหรือลองด้วยคลิปตัวอย่างก่อน');return}
 try{ctx=ctx||new AudioContext();await ctx.resume()}catch{}
 await $('smart').onclick();
 if(!document.hidden)await $('run').onclick();
 else status('กลับมาที่หน้านี้แล้วกดสร้างตามค่าที่เลือก')
};
$('cancel').onclick=()=>{stopNow=true};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!$('cancel').hidden)stopNow=true});
$('run').onclick=async()=>{
 if(!clips.length){status('เลือกวิดีโอหรือลองด้วยคลิปตัวอย่างก่อน');return}
 if(!window.MediaRecorder||!cv.captureStream||!window.AudioContext){status('กรุณาเปิดใน Chrome รุ่นใหม่');return}
 reset();lock(true);stopNow=false;$('cancel').hidden=false;status('กำลังเตรียมเสียง…');
 let rec,stream,track,dest,volume,failed=false;
 const total=clips.reduce((a,c)=>a+duration(c.v),0);
 try{
  ctx=ctx||new AudioContext();await ctx.resume();await document.fonts.ready;
  dest=ctx.createMediaStreamDestination();volume=ctx.createGain();volume.gain.value=$('level').value/100;volume.connect(dest);
  for(const c of clips){c.source=c.source||ctx.createMediaElementSource(c.v);c.source.connect(volume);c.v.currentTime=0}
  if($('music').value){
   const r=await fetch($('music').value+'.m4a');if(!r.ok)throw Error();
   track=ctx.createBufferSource();track.buffer=await ctx.decodeAudioData(await r.arrayBuffer());track.loop=true;
   const gain=ctx.createGain();gain.gain.value=$('bed').value/100;track.connect(gain).connect(dest);
   gain.gain.setValueAtTime(gain.gain.value,ctx.currentTime+Math.max(0,total-.6));gain.gain.linearRampToValueAtTime(0,ctx.currentTime+total)
  }
  const mimeType=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(s=>MediaRecorder.isTypeSupported(s));
  stream=cv.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0]);
  rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4800000});
  const pieces=[];rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
  const done=new Promise(ok=>{rec.onstop=ok;rec.onerror=()=>{failed=true;ok()}});
  rec.start(1000);track?.start();
  let elapsed=0;
  for(const [i,c] of clips.entries()){
   if(stopNow||failed)break;
   const v=c.v,d=duration(v);status('กำลังสร้างช็อต '+(i+1)+' / '+clips.length);
   await v.play();const startTime=performance.now();
   while(!stopNow&&!failed&&!v.ended&&v.currentTime<d){
    if(v.error||performance.now()-startTime>d*1000+12000)throw Error();
    frame(c,i,v.currentTime,elapsed+v.currentTime);$('bar').value=(elapsed+v.currentTime)/total;
    await new Promise(resolve=>setTimeout(resolve,1000/32))
   }
   v.pause();elapsed+=d
  }
  if(rec.state!=='inactive')rec.stop();await done;
  if(stopNow){status('หยุดแล้ว • เปิดหน้านี้ค้างไว้เมื่อสร้างใหม่');return}
  if(failed||!pieces.length)throw Error();
  const type=rec.mimeType||pieces[0].type,ext=type.includes('mp4')?'mp4':'webm';
  output=URL.createObjectURL(new Blob(pieces,{type}));$('result').src=output;$('result').hidden=false;cv.hidden=true;
  const a=$('save');a.href=output;a.download='Video-Editor-'+Date.now()+'.'+ext;a.textContent='ดาวน์โหลด '+ext.toUpperCase();a.hidden=false;
  $('bar').value=1;status('เสร็จแล้ว • ดูคลิปก่อนบันทึก')
 }catch{status('สร้างไม่สำเร็จ ลองเปิดด้วย Chrome และใช้วิดีโอ MP4 สั้น ๆ')}
 finally{
  if(rec?.state==='recording')rec.stop();
  for(const c of clips){c.v.pause();c.v.currentTime=0;c.source?.disconnect()}
  if(track)try{track.stop()}catch{}
  volume?.disconnect();stream?.getTracks().forEach(t=>t.stop());$('cancel').hidden=true;lock(false)
 }
};
document.fonts.ready.then(update);
