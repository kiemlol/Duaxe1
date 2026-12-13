import '@fontsource/eb-garamond/600.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import './style.css'
import {init} from './game'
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
function sound(hz,end,amp,len,type='sine',filter=550,pan=0,ambient=false){
 if(!ac)return
 let t=ac.currentTime,g=ac.createGain(),s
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
 modal.hidden=false;$('h2').textContent=title;content.innerHTML=html;$('#close').hidden=!exit;$('#close').onclick=exit||null
}
function close(){modal.hidden=true}
function help(back=close){
 panel('Hướng dẫn',`Bạn là pháp sư được gọi đến khoa nội sau vụ mất tích của hai bệnh nhân. Hãy giải thoát cả hai vong linh.<hr>
 <b>W A S D</b> di chuyển · <b>Shift</b> chạy<br><b>Chuột</b> nhìn quanh · <b>Esc / P</b> tạm dừng<br><b>E</b> nhặt vật phẩm phát sáng trên xe thuốc<br><b>C</b> ghép giấy dó, chu sa và chỉ đỏ thành bùa<br><b>Chuột trái / Space</b> tung bùa khi vong ở gần và tâm ngắm chuyển đỏ.<hr>Trên màn hình cảm ứng, kéo bên trái để đi, vuốt bên phải để nhìn. Tiếng cào cho biết hướng của Kẻ Bám Trần. Khi nó thu người, hãy né sang bên. Ảo ảnh không làm mất máu. Chỉ tung bùa khi tâm ngắm đỏ.<button>Đã hiểu</button>`,back)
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
function finish(win){
 mode='end';hush();document.exitPointerLock?.()
 panel(win?'Đã siêu thoát':'Hồn lìa khỏi xác',win?'Hai vong linh đã được giải thoát. Lần đầu tiên sau ba mươi năm, khoa nội im tiếng khóc.':'Bóng tối đã nuốt chửng bạn. Lần tới, hãy giữ khoảng cách và chế bùa ngay khi đủ nguyên liệu.',null)
 content.innerHTML+='<button>Chơi lại</button><button>Về màn hình chính</button>'
 content.children[0].onclick=start;content.children[1].onclick=home
}
async function start(){
 audio();sound(89,24,.4,2);mode='load'
 if(!game){
  panel('Đang vào bệnh viện…','')
  try{game=await init({sound,hush,finish,pause,get active(){return mode==='play'},get sens(){return sens},get flashes(){return flashes}})}
  catch(e){console.error(e);mode='menu';panel('Không thể vào viện','Hãy kiểm tra WebGL 2 và tải lại trang.',home);return}
 }
 $('#home').hidden=$('#tools').hidden=true;$('#game').hidden=false;game.reset();resume()
}
$('#start').onclick=start
$('#pause').onclick=pause
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(['Escape','KeyP'].includes(e.code)){
  if(mode==='play')pause()
  else if(!modal.hidden&&!$('#close').hidden)$('#close').click()
 }
})
