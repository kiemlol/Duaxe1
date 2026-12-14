import {labels,recipes,recipeStatus,nightStatus} from './case06.mjs'
import {clues,spirits} from './case06-story'

const glyph={
 seal:'M9 2L25 4 21 40 5 38ZM11 9L20 7 17 14 11 13 18 18 9 24 18 22 12 28M16 6L14 28M10 31L16 32 15 36 9 35Z',
 ward:'M16 3C26 12 6 12 16 3ZM16 12C37 0 37 30 16 20 0 33-4 0 16 12ZM16 12L22 18 16 24 10 18ZM16 23L10 39M16 23L21 38M14 29L19 29',
 white:'M3 36C5 26 9 28 10 23 0 2 23-5 26 11L30 36M9 17L10 10 17 6 24 16 20 24 15 27 9 21ZM12 16L14 15M19 16L21 14M14 21Q16 19 18 21M11 27L20 36M21 27L15 36',
 crawler:'M4 3L12 8 16 3 20 8 28 3M9 8L4 18 2 32 11 22M24 8L29 18 30 32 21 22M8 15L15 10 24 15 20 27 16 31 11 27ZM10 15L22 21M10 19L21 24M11 24L19 17M13 29L7 38M19 29L25 38',
}
const icon=key=>'<svg viewBox="0 0 32 42" aria-hidden="true"><path d="'+glyph[key]+'"/></svg>'
const action=(id,label,disabled=false)=>'<button data-action="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const room=c=>(c.floor===1?'0':'20')+((c.id-1)%3*2+1)
function workshop(s,atClock){
 const stock=labels.map((label,i)=>'<span>'+label+' <strong>×'+s.bag[i]+'</strong></span>').join('')
 const cards=recipes.map(r=>{
  const disabled=recipeStatus(s,r)
  const cost=r.cost.map((n,i)=>n?'<span class="'+(s.bag[i]>=n?'':'missing')+'">'+n+' '+labels[i].toLowerCase()+'</span>':'').filter(Boolean).join(' + ')
  return '<div class="recipe">'+icon(r.id)+'<div><h3>'+r.name+'</h3><div>'+cost+'</div><p>'+r.detail+'</p></div>'
   +action(r.id,disabled||'Chế tạo',!!disabled)+'</div>'
 }).join('')
 const blocked=nightStatus(s,atClock)
 const next=s.day?blocked||'Đủ vật tư và hồ sơ. Chỉnh đồng hồ để vào đêm.':'Lùi về ban ngày để thử lại. Không mất vật tư.'
 const button=s.day?action('night','Vào đêm · 03:17',!!blocked):action('dawn','Về ban ngày')
 return '<div class="stock"><strong>TÚI ĐỒ</strong>'+stock+'</div>'+cards+
  '<div class="clock-action"><span>'+next+'</span>'+button+'</div>'
}
function records(s,selected){
 const c=clues.find(c=>c.id===selected)||clues[(s.floor-1)*3]
 const list=clues.map(m=>'<button data-page="'+m.id+'" aria-pressed="'+(c===m)+'"><span>'+room(m)+'</span>'
  +(s.clues.has(m.id)?m.title:'Chưa tìm thấy')+'</button>').join('')
 const letter=s.clues.has(c.id)?'<h3>'+c.title+'</h3>'+c.body:'<h3>Trang còn trống</h3>Tìm trên xe thuốc có ánh vàng trong phòng '+room(c)+', tầng '+c.floor+'.'
 return '<div class="record-pages"><div>'+list+'</div><div class="paper"><span>HỒ SƠ / TẦNG '+c.floor+' · PHÒNG '+room(c)+'</span>'+letter+'</div></div>'
}
function collection(s){
 return '<div class="collection">'+spirits.map((g,i)=>{
  const known=i<s.kills
  return '<div class="entry '+(known?'filed':'')+'"><div>'+icon(g.id)+'<div><span>TẦNG '+(i+1)+' · '+(known?'ĐÃ THU VONG':'CHƯA GHI DANH')+'</span><h3>'+(known?g.trueName:g.name)+'</h3></div></div>'
   +(known?'<b>'+g.name+'</b><p>'+g.body+'</p>':'<p>'+g.hint+'</p>')+'</div>'
 }).join('')+'</div>'
}
export function journal(s,atClock,tab,page){
 const tabs=['Chế tạo','Manh mối '+s.clues.size+'/6','Vong linh '+s.kills+'/2'].map((name,i)=>
  '<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+name+'</button>').join('')
 return '<div class="book-tabs">'+tabs+'</div>'+(tab===0?workshop(s,atClock):tab===1?records(s,page):collection(s))
}
