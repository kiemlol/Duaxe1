import '@fontsource/eb-garamond/600.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import './style.css'
import {init} from './game'
import {chapter,spirits} from './case06-story'
import {journal} from './journal'
const $=s=>document.querySelector(s),rand=Math.random
function canvas(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
let grain=canvas(220,220),brush=canvas(890,170)
for(let i=0;i<60000;i++){
 grain.fillStyle=rand()<.5?'black':'white';grain.fillRect(rand()*220,rand()*220,1,1)
}
$('#grain').style.backgroundImage='url('+grain.canvas.toDataURL()+')'
for(let i=0;i<1800;i++){
 let y=rand()*142+16,x=10+rand()*56+Math.abs(y-86)*rand()*.35+Math.pow(rand(),6)*64,w=780-x+rand()*90-Math.abs(y-90)*rand()*1.8
 brush.fillStyle='rgba('+Math.floor(99+rand()*86)+',16,12,'+rand()*.6+')'
 brush.fillRect(x,y+rand()*8-4,w,rand()*4)
}
brush.globalCompositeOperation='destination-out'
for(let i=0;i<13000;i++)brush.fillRect(rand()*890,rand()*170,rand()*6,rand()*1.8)
document.body.style.setProperty('--brush','url('+brush.canvas.toDataURL()+')')
async function logo(){
 await document.fonts.load('600 350px "EB Garamond"','ÂM VIỆN')
 let c=$('#title').getContext('2d'),s='ÂM VIỆN'
 c.font='600 350px "EB Garamond"'
 let m=c.measureText(s)
 c.scale(1636/m.width,510/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 c.fillStyle='#e8e4d7';c.fillText(s,4,m.actualBoundingBoxAscent+6)
 c.resetTransform();c.globalCompositeOperation='destination-out'
 for(let i=0;i<94000;i++){
  c.globalAlpha=rand();c.fillRect(rand()*1650,rand()*530,rand()*4,rand()*3)
 }
 for(let i=0;i<460;i++){
  let x=rand()*1650,y=rand()*530
  for(let j=0;j<55;j++){c.globalAlpha=rand();c.fillRect(x+=rand()*5-2.6,y+=rand()*2,rand()*3,rand()*3)}
 }
}
logo()
let ash=$('#ash'),a=ash.getContext('2d'),dust=Array.from({length:100},()=>[rand(),rand(),rand()])
function menu(){
 if($('#home').hidden)return
 ash.width=innerWidth;ash.height=innerHeight
 a.shadowColor='#fe3809';a.shadowBlur=7
 for(let p of dust){
  p[1]=(p[1]+1-.00038*p[2])%1;p[0]=(p[0]+.00014*Math.sin(p[1]*22)+1)%1
  a.fillStyle='rgba(240,72,25,'+p[2]*.79+')';a.fillRect(p[0]*ash.width,p[1]*ash.height,1+p[2],3*p[2])
 }
 requestAnimationFrame(menu)
}
menu()
let ac,master,bed,noise,volume=.65,mute=false,game,mode='menu',sens=1,flashes=true
function sound(hz,end,amp,len,type='sine',filter=550,pan=0,ambient=false,delay=0){
 if(!ac)return
 let t=ac.currentTime+delay,g=ac.createGain(),s
 if(type==='noise'){
  s=ac.createBufferSource();s.buffer=noise;s.loop=true
  let f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=filter;f.Q.value=2;s.connect(f);f.connect(g)
 }else{
  s=ac.createOscillator();s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(end,t+len);s.type=type;s.connect(g)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+Math.min(.06,len*.18));g.gain.exponentialRampToValueAtTime(.0001,t+len);const bus=ambient?bed:master
 if(pan&&ac.createStereoPanner){
  let p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(bus)
 }else g.connect(bus)
 s.start();s.stop(t+len)
}
// Two knocks travel up the pipe; after a pause, one answers.
function knock(){
 for(const t of [0,.245,.94]){
  const side=t<.5?-.54:.58
  sound(308,85,.19,.18,'triangle',550,side,false,t)
  sound(0,0,.26,.09,'noise',980,side,false,t)
 }
}
function hush(gain=1){
 if(!ac)return
 bed.gain.cancelScheduledValues(ac.currentTime)
 bed.gain.setTargetAtTime(gain,ac.currentTime,.14)
}
function audio(){
 if(!ac){
  ac=new AudioContext();master=ac.createGain();bed=ac.createGain();bed.connect(master)
  const limiter=ac.createDynamicsCompressor()
  limiter.threshold.value=-12;limiter.ratio.value=6;limiter.attack.value=.005;limiter.release.value=.24
  master.connect(limiter);limiter.connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rand()*2-1
  function drone(){
   sound(47,46,.22,9,'sine',550,0,true);sound(94,91,.06,7,'sine',550,0,true)
   sound(0,0,.13,8,'noise',230,0,true)
   if(rand()<.35)sound(840,819,.017,4,'sine',550,rand()-.5,true)
  }
  drone();setInterval(drone,5600)
 }
 ac.resume();master.gain.value=mute?0:volume
}
document.addEventListener('pointerdown',audio,{once:true})
$('#sound').onclick=()=>{mute=!mute;audio();$('#sound').classList.toggle('muted',mute)}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
const modal=$('aside'),content=$('#content')
function panel(title,html,exit){
 modal.className='';modal.hidden=false;$('article').scrollTop=0;$('h2').textContent=title;content.innerHTML=html;$('#close').hidden=!exit;$('#close').onclick=exit||null
}
function close(){modal.hidden=true}
function help(back=close){
 panel('Hướng dẫn',`<b>Ban ngày · An toàn</b><br>Đi theo mũi tên tới các xe thuốc sáng vàng. Nhặt đồ ở 3 phòng lẻ để lấy manh mối. Các phòng chẵn có vật tư dự phòng. Mở Sổ trấn linh, chế bùa rồi quay về đồng hồ ở đầu hành lang để vào đêm.<hr>
 <b>03:17 · Trấn linh</b><br>Đợi ảo ảnh tan. Giữ vong ở giữa màn hình trong vòng 8 m, tới khi vòng ngắm đỏ thì tung bùa. Tung trượt không mất bùa. Mỗi lần thu vong, trời sáng và sổ lưu một tên thật. Dùng thang máy cuối hành lang để lên tầng 2.<hr>
 <b>Lối thoát · Cắt đuôi</b><br>Khảo sát cửa sau mỗi phòng khi còn sáng. Rẽ qua góc khuất hoặc lách sau rèm chắn để vong mất dấu. Chạy nhanh gây tiếng động. Đừng cố tung bùa xuyên rèm.<hr>
 <b>Ẩn nấp</b><br>Khi đã khuất mắt vong, tới gần tủ hoặc giường trống có gợi ý. Bấm E hoặc chạm Trốn / Nằm. Nhìn qua khe tủ, hoặc nằm giả chết và thả cần di chuyển để chăn không sột soạt. Nếu bị nhìn thấy lúc trốn, hãy ra ngay! Bấm E hoặc chạm Ra / Dậy để rời chỗ nấp.<hr>
 <b>Máy tính</b> · WASD di chuyển, Shift chạy, chuột để nhìn. E tương tác, C mở sổ, Space hoặc chuột trái tung bùa, Esc / P tạm dừng.<br>
 <b>Cảm ứng</b> · Kéo cần trái để đi, kéo quá vành để chạy. Vuốt bên phải để nhìn. Chạm E, Sổ hoặc Bùa. Nên xoay ngang màn hình.<button>Đã hiểu</button>`,back)
 content.querySelector('button').onclick=back
}
$('#help').onclick=()=>help()
function settings(back=close){
 panel('Cài đặt',`<label>Âm lượng<input type=range min=0 max=100 value="${volume*100}"></label><label>Độ nhạy chuột<input type=range min=20 max=200 value="${sens*100}"></label><label>Đèn chớp<input type=checkbox ${flashes?'checked':''}></label><button>Hoàn tất</button>`,back)
 let [v,s,f]=content.querySelectorAll('input')
 v.oninput=()=>{volume=v.value/100;mute=false;$('#sound').classList.remove('muted');audio();sound(250,240,.06,.25)}
 s.oninput=()=>sens=s.value/100;f.onchange=()=>flashes=f.checked
 content.querySelector('button').onclick=back
}
$('#settings').onclick=()=>settings()
function resume(){close();mode='play';game.lock()}
function home(){mode='menu';hush();close();$('#home').hidden=$('#tools').hidden=false;$('#game').hidden=true;menu()}
function pause(){
 mode='pause';document.exitPointerLock?.()
 panel('Tạm dừng','<button>Tiếp tục</button><button>Hướng dẫn</button><button>Cài đặt</button><button>Về màn hình chính</button>',resume)
 ;[resume,()=>help(pause),()=>settings(pause),home].forEach((f,i)=>content.children[i].onclick=f)
}
function story(title,section,body,label,go){
 mode='story';document.exitPointerLock?.()
 panel(title,'<div class="folio">'+section+'</div><p>'+body+'</p><button>'+label+'</button>')
 modal.className='chapter'
 content.querySelector('button').onclick=go
}
function dawn(){
 story('Bình minh', '01 / 02　·　ĐÃ GHI DANH: '+spirits[0].trueName,chapter.dawn,'Đến thang máy',resume)
}
function book(tab=0,page=[...game.state.clues].at(-1),after=resume){
 mode='book';document.exitPointerLock?.()
 panel('Sổ trấn linh',journal(game.state,game.atClock(),tab,page),after)
 modal.className='ledger'
 for(const b of content.querySelectorAll('[data-tab]'))b.onclick=()=>book(+b.dataset.tab,page,after)
 for(const b of content.querySelectorAll('[data-page]'))b.onclick=()=>book(1,+b.dataset.page,after)
 for(const b of content.querySelectorAll('[data-action]'))b.onclick=()=>{
  const action=b.dataset.action
  if(!game.act(action))return
  if(action==='night'||action==='dawn')resume()
  else book(0,page,after)
 }
}
function finish(win){
 mode='end';hush();document.exitPointerLock?.()
 const note=win?'<div class="folio">02 / 02　·　ĐÃ GHI DANH: '+spirits[1].trueName+'</div>'+chapter.epilogue:spirits[game.state.kills].hint+' Bạn có thể trở về ban ngày. Manh mối, vật tư và bùa vẫn còn.'
 panel(win?'03:18 · Hết chương':'Đứt mạch trấn linh',note+
  (win?'<button>Xem hai hồ sơ vong linh</button><button>Chơi lại từ đầu</button>':'<button>Về ban ngày · Thử lại</button>')+
  '<button>Về màn hình chính</button>')
 modal.className='chapter'
 const buttons=content.querySelectorAll('button')
 buttons[0].onclick=win?()=>book(2,6,()=>finish(true)):()=>{if(game.act('dawn'))resume()}
 if(win)buttons[1].onclick=start
 buttons[buttons.length-1].onclick=home
}
async function start(){
 if(mode==='load')return
 audio();sound(89,24,.4,2);mode='load'
 if(!game){
  panel('Đang vào bệnh viện…','')
  try{game=await init({sound,hush,finish,pause,knock,book,dawn,get active(){return mode==='play'},get sens(){return sens},get flashes(){return flashes}})}
  catch(e){console.error(e);mode='menu';panel('Không thể vào viện','Hãy kiểm tra WebGL 2 và tải lại trang.',home);return}
 }
 $('#home').hidden=$('#tools').hidden=true;$('#game').hidden=false;game.reset()
 story(chapter.title,'CHƯƠNG I　·　KHOA NỘI',chapter.intro+'<br><br><b>'+chapter.objective+'</b><br><br>Nhớ đường cửa sau. Lúc vong mất dấu, thử trốn vào tủ hoặc nằm giả chết trên giường.','Vào viện',resume)
}
$('#start').onclick=start
$('#pause').onclick=pause
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='KeyC'&&mode==='book'){
  e.preventDefault();$('#close').click();return
 }
 if(['Escape','KeyP'].includes(e.code)){
  if(mode==='play')pause()
  else if(!modal.hidden&&!$('#close').hidden)$('#close').click()
 }
})
