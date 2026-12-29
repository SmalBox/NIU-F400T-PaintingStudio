'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
if (F400TFilm.available) {
  const playButton = document.getElementById('play')
  playButton.dataset.icon = 'play'
  playButton.title = '宣传片与整车展示'
  playButton.setAttribute("aria-label", playButton.title)
  playButton.textContent = '宣传片'
}
function openFilm() {
  if (!F400TFilm.available) {
    location.href='gallery/index.html'
    return
  }
  $('#modal').classList.add('movie')
  modal('前向聚锋 · 蘸糖','<div id="film-host"></div><a class="film-link" href="gallery/" target="_blank" rel="noopener">打开整车展示与海报 ↗</a>')
  F400TFilm.mount($('#film-host'),'assets/cover.webp')
}
const glyph={gallery:'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',play:'M8 5v14l12-7Z',undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12',redo:'m15 4 6 6-6 6m6-6H10a6 6 0 0 0 0 12',folder:'M2 6V4h8l3 3h9v13H2ZM2 10h20',eye:'M1 12Q12-3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 11.5h1',tri:'M3 20 20 4v16Z',blade:'M2 18 7 8l15-4-5 10Z',pen:'m14 3 7 7-3 9-15 2L5 6zM3 21l7-7m5-3a3 3 0 1 1-6 0 3 3 0 1 1 6 0',ruler:'M2 15 15 2l7 7L9 22ZM12 5l3 3M9 8l2 2M6 11l3 3',help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9c0-5 8-4 6 0-1 2-3 2-3 5M12 17v.1',compare:'M4 4h16v16H4zM12 2v20M6 7h6M6 10h6M6 13h6M6 16h6',minus:'M4 12h16',plus:'M4 12h16M12 4v16',fit:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6M9 9h6v6H9z',expand:'M3 10V3h7m4 0h7v7M3 14v7h7m11-7v7h-7',x:'M5 5l14 14M19 5 5 19'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyph[k]+'"/></svg>'
$$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const asset=name=>'studio/'+name
const keyDB='f400t-studio:'+location.pathname.replace(/index\.html$/,'')
let design=initial(),sel='Z1',preview=false,before=false,mode='bike',z=1,pan=[0,0],undo=[],redo=[],drawing=null,drag=null,editing=false,bundle=false,noticeTimer,wasMode,faceB=false,aspect=true
const surface=$('#surface'),zone=()=>sel[0],get=k=>design.list.find(it=>it.key===k),pick=()=>get(sel)
const cur=()=>design.list.filter(it=>it.key[0]===zone()&&isB(it.key)===isB(sel))
const targets=()=>bundle?cur():[pick()]
const mm=id=>metric(design,id)
const pts=ps=>ps.map(a=>a.map(v=>+v.toFixed(4)).join(',')).join(' ')
const msg=t=>{clearTimeout(noticeTimer);$('#notice').textContent=t;noticeTimer=setTimeout(()=>$('#notice').textContent='',4550)}
try{let s=localStorage.getItem(keyDB);if(s)design=checked(JSON.parse(s))}catch{}
function storeLocal(){try{localStorage.setItem(keyDB,JSON.stringify(design))}catch{}}
function snapshot(){undo.push(structuredClone(design));if(undo.length>65)undo.shift();redo=[]}
function historyStep(a,b){if(!a.length)return;drawing=drag=null;b.push(design);design=a.pop();if(!pick())select('Z1',false);else refresh()}
const bytes=id=>design.list.filter(it=>it.key[0]===id&&it.on).length
function boxZone(g){
 let q=g.parts.flat(),b=dims(q),m=Math.max(b.w,b.h)*.04
 return '<svg class="zicon" viewBox="'+[b.l-m,b.t-m,b.w+2*m,b.h+2*m].join(' ')+'">'+g.parts.map((p,j)=>'<polygon fill="currentColor" points="'+pts(outline({p,ops:g.ops?.[j]}))+'"/>').join('')+'</svg>'
}
const sidebar=[['车头','FCETUGL'],['座桶与侧裙','ZWBD'],['前挡泥板','MS']]
function zones(){
 const off=$('#zones').scrollLeft
 $('#zones').innerHTML=sidebar.map(([title,ids])=>'<div class="section-label">'+title+'</div>'+[...ids].map(id=>'<button class="zone '+(zone()===id?'active':'')+'" data-zone="'+id+'" title="'+zoneName[id]+' · '+bytes(id)+' 片">'+boxZone(groupOf(id))+'<span>'+zoneName[id]+'</span><span class="id">'+bytes(id)+'</span></button>').join('')).join('')
 $('#zones').scrollLeft=off;$('#count').textContent=design.list.filter(o=>o.on).length+' 片'
}
function scene(){
 if(mode==='duo')viewPlanes.duo=surface.clientHeight>surface.clientWidth*1.55?[0,0,1024,3086]:[0,0,2064,1557]
 $('#workspace').classList.toggle('studioShot',['front','side','duo'].includes(mode))
 let [x,y,w,h]=viewPlanes[mode],vw=w/z,vh=h/z
 let markup='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x+(w-vw)/2-pan[0],y+(h-vh)/2-pan[1],vw,vh].join(' ')+'">'
 markup+=['bike','seat','skirt'].includes(mode)?canvas('r'):(mode!=='side'?canvas('f'):'')+(mode!=='front'?canvas('s'):'')
 surface.innerHTML=markup+'</svg>'
 $('#workspace').classList.toggle('bike',mode==='bike')
 $('#legend').hidden=mode!=='bike'||z>1.1||preview;$('#detailsBar').hidden=$('#legend').hidden||before;$('#surface svg').style.maskImage=z!==1||mode!=='bike'?'none':''
 $('#legend b').textContent=before?'原有白贴':'前向聚锋'
 $('#legend span').textContent=before?'中轴 · 灯眉 · 灯侧三斜杠':'蘸糖  /  折线穿徽'
 $('#zoom').textContent=Math.round(z*100)+'%'
 $$('[data-mode]').forEach(a=>a.classList.toggle('on',a.dataset.mode===mode))
 $$('[data-face]').forEach(a=>a.classList.toggle('active',faceB===(a.dataset.face==='b')))
 $('#faces').hidden=mode==='front'&&'MC'.includes(zone())||preview||!!drawing
 $('#before').classList.toggle('on',before);$('#before').innerHTML=icon('compare')+(before?'看设计':'原贴对照')
 $('#penbar').hidden=!drawing;$('#workspace').classList.toggle('drawing',!!drawing)
 $('#npoints').textContent=drawing?drawing.length+' 点':''
 $('#finish').disabled=!drawing||drawing.length<3
 $('#hint').textContent=before?'原有白贴效果示意':preview?'整车效果预览':drawing?'逐点勾边，点首点闭合':mode==='bike'?'点白片进入编辑，拖动空白处平移':bundle?'拖动选框移动整组，点单片切换到单片编辑':editing?'拖动白点改轮廓，蓝点调弧度':'拖动白片移动，滚轮缩放'
}
function refresh(){zones();inspect();scene();storeLocal();$('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length}
function resetView(){z=1;pan=[0,0]}
function home(id){return isRear(id)?id==='D'?'skirt':'seat':frontFor(id)?'front':'side'}
function focus(){
 if(mode==='bike'||mode==='duo')return
 let [x,y,w,h]=viewPlanes[mode],v=directView(zone()),nodes=targets().flatMap(t=>shapes(t,v).flat())
 if(!nodes.length)return
 let bb=dims(nodes),p=[0,0]
 let xx=faceB&&v!=='f'?(v==='s'?1024:mode==='seat'?1327:1638)-bb.x:bb.x
 z=Math.max(1.12,Math.min(24,.62*Math.min(w/bb.w,h/bb.h)))
 pan=[x+w/2-xx-p[0],y+h/2-bb.y-p[1]]
}
function select(k,nodes=false,whole=false,center=false){
 if(!get(k))return
 if(preview)togglePreview()
 let prior=mode,old=isB(sel);sel=k;editing=nodes&&!whole;bundle=whole;drawing=null;before=false
 // Both halves of the face are visible in the oblique view. Selecting
 // the far stroke must not flip the camera or clear a zoomed comparison.
 const keepCamera=mode==='duo'&&frontFor(zone())&&!center
 if(paired(zone())&&!keepCamera)faceB=isB(k)
 if(mode!=='duo'||isRear(zone()))mode=home(zone())
 if(prior!==mode||(!keepCamera&&old!==isB(k)))resetView()
 if(center||zone()==='B'&&z<3){if(mode==='duo')mode=home(zone());focus()}
 refresh()
}
function goZone(id){
 let b=paired(id)&&faceB
 const l=design.list.filter(o=>o.key[0]===id&&isB(o.key)===b)
 resetView();select((l.find(o=>o.on)||l[0]).key,false,id==='B',id==='B'||id==='T')
}
function switchSide(v){
 if(v===faceB)return
 faceB=v;resetView()
 if(paired(zone())&&isB(sel)!==v)sel=twin(sel)
 if(zone()==='B'&&mode==='seat')focus()
 refresh()
}
function changeMode(v){
 mode=v;drawing=null;resetView()
 if(v==='front'&&paired(zone())&&frontFor(zone()))faceB=isB(sel)
 if(!preview&&v!=='bike'){
  let id={seat:'Z',skirt:'D',front:'F',side:'U',duo:'F'}[v]
  if(v==='duo'?isRear(zone()):home(zone())!==v){
   sel=id+'1'+(faceB?'b':'');editing=bundle=false
  }
 }
 refresh()
}
function zoom(d,event){
 let prev=z
 const el=$('#surface svg')
 let [x,y,w,h]=viewPlanes[mode],p=event?local(el,event):[x+w/2-pan[0],y+h/2-pan[1]]
 z=Math.max(.65,Math.min(32,z*d))
 pan=pan.map((v,i)=>v+([x+w/2,y+h/2][i]-v-p[i])*(1-prev/z))
 scene()
}
// Only commit semantic edits. Never send coordinates, paint, text or real measurements.
function markEdit(action,area=zone()){
 window.f400tStats?.track('edit_apply',{action,area:area.toLowerCase()})
}
function moved(items){
 return items.some(item=>item.p.some(([x,y],i)=>{
  const pt=get(item.key).p[i]
  return Math.abs(pt[0]-x)>1e-7||Math.abs(pt[1]-y)>1e-7
 }))
}
function fromSelection(){return targets().map(o=>structuredClone(o))}
function changes(items,key){
 let changes=new Map()
 for(let it of items){
  changes.set(it.key,it[key])
  let mate=twin(it.key)
  if(design.links&&mate&&get(mate)&&!items.some(v=>v.key===mate)){
    let v=key==='p'?twinPath(it.key[0],it.p):it[key]
    // Signed logos on the second side keep their reading direction around the current centre.
    if(key==='p'&&'ZB'.includes(it.key[0])){
      let row=design.list.filter(o=>o.key[0]===it.key[0]&&isB(o.key)===isB(it.key))
      const fresh=row.map(o=>items.find(a=>a.key===o.key)||o)
      const origin=base.list.filter(o=>o.key[0]===it.key[0]&&isB(o.key)===isB(it.key))
      const centre=list=>dims(list.flatMap(o=>outline(o))).x
      const delta=items.length>1?centre(fresh)-centre(origin):(centre(row)+centre(row.map(o=>get(twin(o.key))))-(it.key[0]==='Z'?1197:1150))/2
      v=v.map(([x,y])=>[x+2*delta,y])
    }
    changes.set(mate,v)
   }
 }
 return changes
}
function updateItems(items,key='p',snap=true,quiet=false){
 let edits=changes(items,key)
 if(key==='p'&&[...edits].some(([k,p])=>!acceptable({...get(k),p}))){
  if(!quiet)msg('轮廓超出分区或发生交叉，请减小调整幅度。')
  return false
 }
 if(snap)snapshot()
 for(let [k,value] of edits)get(k)[key]=value
 return true
}
function paint(key,value){
 const next=targets().map(o=>({...o,[key]:value}))
 if(![...changes(next,key)].some(([k,v])=>get(k)[key]!==v))return
 if(updateItems(next,key)){before=false;refresh();markEdit(key==='on'?'visibility':'color')}
}
function bounds(items){
 let [sx,sy]=mm(items[0].key[0])
 return dims(items.flatMap(o=>outline(o).map(([x,y])=>[x*sx,y*sy])))
}
function transform(items,a=1,b=1,u=0,v=0,rot=0,live=false){
 let [sx,sy]=mm(items[0].key[0]),B=bounds(items),r=rot*Math.PI/180
 if(isB(items[0].key)&&mode!=='front'){u=-u;r=-r}
 let list=items.map(o=>({...o,p:o.p.map(([X,Y])=>{
  let x=(X*sx-B.x)*a,y=(Y*sy-B.y)*b
  return [(B.x+u+x*Math.cos(r)-y*Math.sin(r))/sx,(B.y+v+x*Math.sin(r)+y*Math.cos(r))/sy]
 })}))
 const ok=updateItems(list,'p',!live,live)
 if(!live)refresh();else scene()
 return ok
}
const field=(label,id,val,unit='mm')=>'<label class="field">'+label+'<input type="number" step="0.1" lang="en" aria-label="'+label+'" id="'+id+'" value="'+(val==null?'':+val.toFixed(2))+'"><small>'+unit+'</small></label>'
function inspect(){
 let it=pick(),block=bounds(targets()),C=['#FAFAF8','#A6AFBC','#23272F','#FA392E','#FFC137','#55CBEF'],pairedHere=paired(zone()),groupit=cur().length>1,approx=pending(design,zone()),unit=approx?'≈mm':'mm'
 let opts=cur().map(o=>'<button data-pick="'+o.key+'" title="'+o.name+'" class="'+(selected(o)?'sel ':'')+(!o.on?'off':'')+'">'+masterKey(o.key)+'</button>').join('')
 $('#inspect').innerHTML='<div class="row"><h2>'+zoneName[zone()]+'</h2><span class="stat">'+(pairedHere?isB(sel)?'B 面':'A 面':'正面展开')+'</span></div><div class="partlist">'+opts+'</div>'+
 '<div class="row"><h3>'+(bundle?'整组 · '+cur().length+' 片':masterKey(sel)+' · '+it.name)+'</h3><label class="check"><input id="show" type="checkbox" '+(targets().every(o=>o.on)?'checked':'')+'>显示</label></div>'+
 '<div class="grid"><button class="line-btn '+(bundle?'on':'')+'" id="group" '+(groupit?'':'disabled')+'>'+(bundle?'切回单片':'整组调整')+'</button><button class="line-btn" id="focus">放大选区</button></div>'+
 (pairedHere||zone()==='M'?'<label class="check"><input id="sync" type="checkbox" '+(design.links?'checked':'')+'>左右联动</label>':'')+
 (approx?'<div class="alert">当前尺寸为估算值。<button id="calibrate" class="plain">补录实测</button></div>':'')+
 '<div class="split props"><div class="row"><h3>尺寸与位置</h3><label class="check"><input type="checkbox" id="aspect" '+(aspect?'checked':'')+'>等比</label></div>'+
 '<div class="grid">'+field('宽','pw',block.w,unit)+field('高','ph',block.h,unit)+'</div><div class="grid">'+field('横移','dx',0,unit)+field('纵移','dy',0,unit)+'</div>'+
 '<div class="row"><span class="label">旋转</span><span id="degrees" class="tiny">0°</span></div><input type="range" aria-label="旋转" id="angle" min="-180" max="180" value="0"></div>'+
 '<div class="split"><div class="row"><h3>膜色预览</h3><span class="tiny">打印仅含轮廓</span></div><div class="chips">'+C.map(v=>'<button aria-label="膜色 '+v+'" style="background:'+v+'" class="'+(it.fill===v?'chosen':'')+'" data-fill="'+v+'"></button>').join('')+'<label class="custom"><input aria-label="自选颜色" type="color" id="paint" value="'+it.fill+'"></label></div></div>'+
 '<div class="grid split"><button class="line-btn" id="nodes">'+(editing?'收起顶点':'编辑顶点')+'</button><button class="line-btn" id="dupe" '+(bundle?'disabled':'')+'>复制贴片</button><button class="line-btn" id="single">'+(bundle?'整组补裁':'单片补裁')+'</button><button class="line-btn" id="restore">'+(bundle?'还原本组':original(sel)?'还原此片':'删除此片')+'</button></div>'+
 '<p class="tiny">'+(bundle?'整组调整会保留片间的相对位置。点片号返回单片。':it.ops?'白点控制端点，蓝点控制弧度。':'方向键微调，按住 Shift 加大步长。')+'</p>'
 $('#aspect').onchange=e=>aspect=e.target.checked
 if($('#sync'))$('#sync').onchange=e=>{snapshot();design.links=e.target.checked;refresh();msg(design.links?'后续调整会同步至对应贴片。':'已关闭联动，可以分别调整左右贴片。')}
 if(bundle&&targets().some(o=>o.on)&&targets().some(o=>!o.on))$('#show').indeterminate=true
 for(let id of ['pw','ph','dx','dy'])$('#'+id).onchange=e=>{
  const n=e.target.valueAsNumber
  if(!isFinite(n)||Math.abs(n)>1800||id[0]==='p'&&n<.1)return inspect()
  let a=id==='pw'?n/block.w:1,b=id==='ph'?n/block.h:1
  if(aspect)a=b=a*b
  const orig=fromSelection()
  if(transform(orig,a,b,id==='dx'?n:0,id==='dy'?n:0)&&moved(orig))markEdit(id[0]==='p'?'resize':'move')
 }
 let ref=null
 $('#angle').oninput=e=>{
  if(!ref){snapshot();ref=fromSelection()}
  let ok=transform(ref,1,1,0,0,+e.target.value,true)
  $('#degrees').textContent=ok?e.target.value+'°':'超出分区'
 }
 $('#angle').onchange=()=>{if(ref&&moved(ref))markEdit('rotate');refresh()}
 $('#show').onchange=e=>paint('on',e.target.checked)
 $('#paint').onchange=e=>paint('fill',e.target.value.toUpperCase())
}
function local(el,e){let a=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());return [a.x,a.y]}
surface.onpointerdown=e=>{
 if(e.button!==0)return
 const node=e.target,el=node.closest('[data-view]'),v=el?.dataset.view,part=node.dataset.part,vertex=node.dataset.vertex
 if(drawing){
  if(!el||v!==directView(zone()))return msg('请在当前分区的主视角点选。')
  if(vertex==='0'&&drawing.length>=3)return finishDraw()
  const pt=invert({...pick(),key:zone()+'999'+(isB(sel)?'b':'')},local(el,e),0,v)
  const l=lims[zone()]
  if(pt[0]<l[0]||pt[0]>l[2]||pt[1]<l[1]||pt[1]>l[3])return msg('请在当前分区范围内画片。')
  if(drawing.length<55)drawing.push(pt);scene();return
 }
 if(!preview&&!before&&part&&(!node.dataset.drag||bundle)){select(part,false,false,mode==='bike'&&part[0]==='B');return}
 const move=!preview&&!before&&el&&(node.dataset.drag||vertex!=null)
 const orig=fromSelection(),idx=vertex==null?0:+vertex
 let pos=move?invert(pick(),local(el,e),idx,v):[e.clientX,e.clientY]
 drag={move,pos,vertex,orig,idx,v,offset:[...pan],begun:false}
 surface.setPointerCapture(e.pointerId)
}
surface.onpointermove=e=>{
 if(!drag)return
 if(drag.move){
  const {v,idx,orig,pos,vertex}=drag
  let el=$('[data-view="'+v+'"]')
  if(!el)return
  const [a,b]=invert(orig[0],local(el,e),idx,v),d=a-pos[0],f=b-pos[1]
  let next=orig.map(o=>{
   const closed=eq(o.p[0],o.p.at(-1))
   return {...o,p:o.p.map(([x,y],i)=>vertex==null||i===idx||closed&&((idx===0&&i===o.p.length-1)||(i===0&&idx===o.p.length-1))?[x+d,y+f]:[x,y])}
  })
  if(!updateItems(next,'p',!drag.begun,true))return
  drag.begun=true
 }else{
  let k=$('#surface svg').getScreenCTM().a;pan=drag.offset.map((v,i)=>v+([e.clientX,e.clientY][i]-drag.pos[i])/k)
 }
 scene()
}
surface.onpointercancel=surface.onpointerup=()=>{
 if(!drag)return
 if(drag.begun&&moved(drag.orig))markEdit(drag.vertex==null?'move':'vertex',drag.orig[0].key[0])
 drag=null;refresh()
}
surface.onwheel=e=>{if(Math.abs(e.deltaY)<1)return;e.preventDefault();zoom(e.deltaY>0?.89:1.12,e)}
function resultBlob(data,file,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a')
 a.href=url;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}

function addNew(p,ops='',action='draw'){
 let id=zone(),k=id+(1+Math.max(...cur().map(o=>+masterKey(o.key).slice(1))))+(isB(sel)?'b':'')
 if(design.list.length>475)return msg('请先移除多余贴片。')
 let o={key:k,name:'自定义',p,ops,fill:pick().fill,on:true}
 const m=paired(id)?{...o,key:twin(k),p:twinPath(id,p),on:design.links}:null
 if(!acceptable(o)||m&&!acceptable(m))return msg('轮廓超出分区或发生交叉，请重新勾边。')
 snapshot();design.list.push(o);if(m)design.list.push(m);drawing=null;select(k,true);markEdit(action,id)
}
function finishDraw(){if(drawing?.length>=3)addNew(drawing)}
function startDraw(){
 if(preview)togglePreview()
 before=false
 if(mode!==home(zone())){mode=home(zone());resetView()}
 drawing=[];editing=false;bundle=false;refresh();msg('点选白片边角，点首点或完成闭合。')
}
function addShape(type){
 let o=pick(),b=dims(o.p),[u,v]=mm(zone())
 if(type==='dupe'){
  for(let sign of [1,-1,.3,-.3,0]){
   let p=o.p.map(([x,y])=>[x+(zone()==='B'?2:7)*sign/u,y+(zone()==='B'?2:8)*sign/v])
   if(acceptable({...o,p}))return addNew(p,o.ops,'duplicate')
  }
  return
 }
 let a=zone()==='B'?5:zone()==='S'||zone()==='M'||zone()==='T'?14:32
 let ps=(type==='wedge'?[[0,-.39],[.74,.3],[-.52,.3]]:[[-.7,.2],[-.48,-.24],[.68,-.43],[.34,.06]]).map(([x,y])=>[b.x+x*a/u,b.y+y*a/v])
 const lim=lims[zone()],box=dims(ps),dx=Math.max(lim[0]-box.l,Math.min(0,lim[2]-box.r)),dy=Math.max(lim[1]-box.t,Math.min(0,lim[3]-box.b))
 addNew(ps.map(([x,y])=>[x+dx,y+dy]))
}
function togglePreview(){
 preview=!preview
 if(preview){wasMode={mode,z,pan};mode='bike';resetView()}else{mode=wasMode?.mode||'bike';z=wasMode?.z||1;pan=wasMode?.pan||[0,0]}
 document.body.classList.toggle('preview',preview);before=false;drawing=null
 $('#preview').innerHTML=icon(preview?'pen':'eye')+(preview?'编辑':'预览');scene()
 if(preview)window.f400tStats?.track('preview_open')
}
function restore(){
 const removed=targets().some(o=>!original(o.key)),area=zone()
 snapshot()
 const keys=new Set(targets().map(o=>o.key))
 for(let k of [...keys])if(twin(k)&&(design.links||!original(k)))keys.add(twin(k))
 design.list=design.list.filter(o=>!keys.has(o.key)||original(o.key))
 for(let k of keys)if(original(k))Object.assign(get(k),structuredClone(original(k)))
 if(!pick())sel=zone()+'1'+(isB(sel)?'b':'')
 editing=false;refresh()
 if(removed)markEdit('delete',area)
}
function modal(title,content){$('.dialogtitle h2').textContent=title;$('#details').innerHTML=content;$('#modal').showModal()}
function closePopup(){$('#modal').close()}
function measureGuide(id){
 let g=guide[id],s=id==='T'?'side.png':'bike.png',vb=id==='T'?'244 690 558 264':id==='D'?'509 508 553 275':'446 247 419 400',a=id==='T'?projectSide({key:'T1'},g.a,0):proj({key:id+'1'},g.a,0,'r'),b=id==='T'?projectSide({key:'T3'},g.b,2):proj({key:id+'1'},g.b,0,'r')
 let r=id==='T'?10:8
 const lights=id==='T'?base.list.filter(o=>o.key[0]==='T'&&!isB(o.key)).map(o=>'<polygon fill="#fafafa" points="'+pts(rectified(o,'s'))+'"/>').join(''):''
 return '<svg class="measureSvg" viewBox="'+vb+'"><image href="'+asset(s)+'" width="'+(id==='T'?1024:1672)+'" height="'+(id==='T'?1536:941)+'"/>'+lights+'<polyline points="'+pts([a,b])+'" stroke="#ff643f" fill="none" stroke-width="'+r*.6+'" />'+[a,b].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ef3825" stroke="white" stroke-width="1.4"/><text fill="white" font-size="'+(r*3)+'" font-weight="bold" x="'+(x-r/1.4)+'" y="'+(y-r*2)+'">'+(i?'B':'A')+'</text>').join('')+'</svg>'
}
function measures(){
 let ids=['Z','D','T'].sort((a,b)=>Number(b===reference(zone()))-Number(a===reference(zone())))
 modal('实车标定 · 毫米','<p>用软尺沿车壳从 A 量到 B。空白项使用估算比例，纸样会标星。座桶共用一个比例，跨折面先用纸试贴。</p><div class="grid"><button id="commit" class="primary">保存标定</button><button id="resetDims" class="line-btn">恢复初始尺寸</button></div>'+ids.map(id=>'<div class="row refrow"><span>'+guide[id].title+'</span>'+field('AB','ref'+id,design.refs[id]||null)+'</div><div class="tiny">'+guide[id].label+'</div>'+measureGuide(id)).join('')+'<div class="groupTitle">已录入的车头尺寸</div><div class="tiny">中轴和灯眉共用正面标定。效果图只用来预览位置，裁切尺寸以标定为准。</div>'+groups.filter(g=>g.ends).map(g=>'<div class="row"><span>'+zoneName[g.id]+'</span>'+field('AB','a'+g.id,design.measure[g.id][0])+(g.two?field(g.cd,'b'+g.id,design.measure[g.id][1]):'<small>等比</small>')+'</div><div class="tiny">'+g.one+(g.two?'　/　'+g.two:'')+'</div>').join('')+'<button class="primary" id="applyDims">保存标定</button>')
}
function changeDims(reset){
 try{
  const val=structuredClone(design)
  val.measure=reset?structuredClone(anchors):Object.fromEntries(groups.filter(g=>g.ends).map(g=>[g.id,[$('#a'+g.id).valueAsNumber,g.two?$('#b'+g.id).valueAsNumber:0]]))
  for(let id in guide)val.refs[id]=reset?0:Number($('#ref'+id).value)
  const next=checked(val);snapshot();design=next;refresh();closePopup();msg('标定已更新');if(!reset)window.f400tStats?.track('measure_save')
 }catch(e){alert(e.message)}
}
function paper(single=false){
 if(drawing)return msg('请先完成或取消绘制。')
 let avail=single?targets().filter(o=>o.on):design.list.filter(o=>o.on)
 if(!avail.length)return msg('请先显示要导出的贴片。')
 const ids=[...new Set(avail.map(o=>o.key[0]))]
 const grid=single?'<p>已选 '+tag(sel)+(bundle?' 所在分区':'')+'，仅输出当前选区。</p>':'<div class="grid"><button id="all" class="line-btn">全选可见片</button><button id="clear" class="line-btn">取消全选</button></div><div class="printlist">'+ids.map(id=>'<label class="opt"><input type="checkbox" data-area="'+id+'" checked>'+zoneName[id]+(pending(design,id)?'*':'')+'<small>'+bytes(id)+'</small></label>').join('')+'</div>'
 modal('导出 A4 纸样',grid+'<label class="opt"><input type="checkbox" checked id="layout">保留环徽、座桶 Z、中轴各段和三斜杠的组内间距</label><div id="paperSummary"></div><p class="tiny">轮廓按正面朝上排布。A、B 表示两侧，零件编号对应设计室。按实际大小 100% 打印，用尺核对 50 mm 校准线。保留间距时，组名后的数字为片数。取消勾选可把每片单独排版。</p><button class="primary" id="pdf">下载 A4 纸样</button><button class="line-btn" id="readjust">先核对实测尺寸</button>')
 window.f400tStats?.track('a4_dialog_open',{scope:single?'single':'selection'})
 let current=()=>avail.filter(o=>single||$('[data-area="'+o.key[0]+'"]').checked)
 function update(){
  let l=current(),uncal=[...new Set(l.map(o=>reference(o.key[0])).filter(id=>id&&!design.refs[id]))]
  $('#pdf').disabled=!l.length
  $('#paperSummary').innerHTML='<b>共 '+l.length+' 片</b>'+(uncal.length?'<p class="alert">带 * 的'+uncal.map(id=>guide[id].title).join('、')+'还没有实测尺寸，仅供试贴。补录后可更新比例。</p>':'')
 }
 $$('#details [data-area]').forEach(e=>e.onchange=update)
 if(!single)for(let id of ['all','clear'])$('#'+id).onclick=()=>{$$('[data-area]').forEach(b=>b.checked=id==='all');update()}
 $('#readjust').onclick=()=>{closePopup();measures()}
 $('#pdf').onclick=()=>{
  const desired=current(),button=$('#pdf')
  if(!desired.length||button.disabled)return
  button.disabled=true
  const scope=single?'single':desired.length===avail.length?'all':'selection'
  const job=window.f400tStats?.start('export_pdf',{format:'pdf',scope})
  try{
   const pdf=exportPdf(design,desired.map(o=>o.key),$('#layout').checked)
   if(!pdf?.pdf?.startsWith('%PDF-')||!(pdf.pages>0))throw Error('纸样生成失败，请检查选区。')
   const pages=pdf.pages===1?'1':pdf.pages<=4?'2_4':pdf.pages<=8?'5_8':'9_plus'
   job?.success({pages})
   resultBlob(pdf.pdf,'F400T_'+(single?zoneName[zone()]:'前向聚锋')+'_A4.pdf','application/pdf')
   closePopup();msg('已生成 '+pdf.pages+' 页，共 '+pdf.count+' 片。'+(pdf.tiles?'超长片按十字重叠 10 mm。':'请按 100% 打印。'))
  }catch(e){job?.fail('render');button.disabled=false;alert(e.message)}
 }
 update()
}
function fileMenu(){modal('管理方案','<p>修改自动保存在此浏览器。导出方案文件可以换设备继续编辑。</p><button id="save" class="primary">保存方案文件 · JSON</button><button class="line-btn" id="load">打开方案文件</button><button class="line-btn" id="image">导出当前效果图 · PNG</button><button id="standard" class="line-btn">恢复前向聚锋整车涂装</button><button id="blank">隐藏全部贴片</button><button id="info">使用说明</button>'+(window.f400tStats?'<button data-stats-settings>统计设置</button>':''))}
function help(){
 modal('使用说明','<p><b>点选白片</b><br>从整车进入对应分区，点选白片或片号。拖住白片移动，选「编辑顶点」后拖动白点修改轮廓，蓝点控制弧度。「放大选区」适合调整环徽细线。方向键微调 0.5 mm，按住 Shift 移动 2 mm。</p><p><b>联动与分组</b><br>座桶环徽默认整组选择。点选片号可单改某一笔。正面、侧面与双视图共用一套贴片。双视图中可直接点选侧图远侧的 Z 字或灯眉，在正面调整，侧图保持当前角度。中央透镜和上方两条细灯带属于车体，三道斜杠可独立编辑。请在实车上核对贴片与灯口的距离，B 面以镜像示意。左右联动时同步对应片，关闭后两面独立。正面中轴已按每块白片拆分。预览隐藏编辑手柄。</p><p><b>比例与裁切</b><br>所有视图均为设计效果图，切换视角不改变纸样尺寸。点「实测尺寸」核对十一项车头数据并补录座桶、侧裙、灯侧。未标定部位用参考比例，带星号的纸样仅供试贴。双面导出会保持 Z 和徽章正向，切勿再次镜像。跨页沿十字对齐，重叠 10 mm。</p><p class="tiny">纸样为平面近似，先用普通纸核对折角。自绘时请避开车灯、接缝和活动件。宣传片展示初始方案，修改后的设计用预览查看。</p>')
}
function saveDesign(){
 const job=window.f400tStats?.start('export_json',{format:'json'})
 try{
  const data=JSON.stringify(design)
  job?.success()
  resultBlob(data,'F400T_蘸糖涂装.json','application/json');closePopup()
 }catch{job?.fail('encode');msg('方案导出失败，请重试。')}
}
let exportingImage=false
async function imageExport(){
 if(exportingImage)return
 closePopup()
 exportingImage=true
 const job=window.f400tStats?.start('export_png',{format:'png'})
 let failure='render'
 try{
  const prev=preview
  let svg
  try{preview=true;scene();svg=$('#surface svg').cloneNode(true)}
  finally{preview=prev;scene()}
  const vb=svg.viewBox.baseVal,w=2400,h=Math.round(w*vb.height/vb.width)
  svg.removeAttribute('style');svg.setAttribute('width',w);svg.setAttribute('height',h)
  for(let im of svg.querySelectorAll('image')){
   let f=im.getAttribute('href')
   if(!f.startsWith('data:')){
    failure='network'
    const response=await fetch(f)
    if(!response.ok)throw Error()
    const blob=await response.blob()
    failure='render'
    const url=await new Promise((resolve,reject)=>{let a=new FileReader();a.onload=()=>resolve(a.result);a.onerror=reject;a.readAsDataURL(blob)})
    im.setAttribute('href',url)
   }
  }
  let el=new Image()
  el.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
  await el.decode()
  let c=document.createElement('canvas');c.width=w;c.height=h
  let ctx=c.getContext('2d');ctx.fillStyle='#101825';ctx.fillRect(0,0,w,h);ctx.drawImage(el,0,0)
  failure='encode'
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
  if(!blob?.size)throw Error()
  job?.success()
  resultBlob(blob,'F400T_涂装预览.png','image/png')
 }catch{job?.fail(failure);msg('图片导出失败，请通过网站或本地 HTTP 服务打开设计室后重试。')}
 finally{exportingImage=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const k=b.id,d=b.dataset
 if(d.zone)return goZone(d.zone)
 if(d.pick)return select(d.pick,false)
 if(d.mode){
  const prior=mode
  changeMode(d.mode)
  if(mode!==prior)window.f400tStats?.track('view_change',{view:mode})
  return
 }
 if(d.face)return switchSide(d.face==='b')
 if(d.fill)return paint('fill',d.fill)
 const actions={
 play:openFilm,
 undo:()=>historyStep(undo,redo),redo:()=>historyStep(redo,undo),
 before:()=>{before=!before;drawing=null;scene()},preview:togglePreview,print:()=>paper(),single:()=>paper(true),
 measure:measures,calibrate:measures,commit:()=>changeDims(false),applyDims:()=>changeDims(false),resetDims:()=>changeDims(true),
 minus:()=>zoom(.83),plus:()=>zoom(1.22),fit:()=>{resetView();scene()},zoom:()=>{resetView();scene()},
 full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#workspace').requestFullscreen()}catch{togglePreview()}},
 pen:startDraw,backpoint:()=>{drawing?.pop();scene()},cancel:()=>{drawing=null;scene()},finish:finishDraw,
 blade:()=>addShape(k),wedge:()=>addShape(k),dupe:()=>addShape(k),
 group:()=>select(sel,false,!bundle),focus:()=>select(sel,editing,bundle,true),
 nodes:()=>{if(!pick().on){snapshot();pick().on=true}select(sel,!editing||mode==='bike',false,!editing&&z<1.7)},
 restore,help,info:help,file:fileMenu,image:imageExport,close:closePopup,save:saveDesign,
 load:()=>$('#openFile').click(),standard:()=>{snapshot();design=initial();faceB=false;sel='Z1';resetView();mode='bike';bundle=editing=before=false;drawing=null;refresh();closePopup()},
 blank:()=>{snapshot();design.list.forEach(o=>o.on=false);editing=false;before=false;drawing=null;refresh();closePopup();msg('已隐藏全部贴片，可以从空白车壳开始设计。')}
 }
 actions[k]?.()
})
$('#modal').onclose=()=>{if(!$('#modal').open){$('#modal').classList.remove('movie');$('#details').replaceChildren()}}
$('#openFile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{if(f.size>2000000)throw Error('文件过大');const next=checked(JSON.parse(await f.text()));snapshot();design=next;closePopup();sel='Z1';mode='bike';faceB=before=bundle=editing=false;drawing=null;resetView();refresh();msg('已打开方案');window.f400tStats?.track('import_done')}catch(err){alert('无法读取方案。'+err.message)}
 e.target.value=''
}
let keyMove=null
function finishKeyMove(){
 if(keyMove)markEdit('move',keyMove)
 keyMove=null
}
window.addEventListener('blur',finishKeyMove)
document.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))finishKeyMove()})
document.addEventListener('keydown',e=>{
 if(e.target.matches('input')||$('#modal').open)return
 if(e.key==='Escape'){drawing=null;editing=false;if(preview)togglePreview();refresh()}
 if(e.key==='Enter'&&drawing)finishDraw()
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?historyStep(redo,undo):historyStep(undo,redo)}
 if(!drawing&&!before&&!preview&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.startsWith('Arrow')){
  let amt=e.shiftKey?2:.5;e.preventDefault()
  if(transform(fromSelection(),1,1,e.key==='ArrowLeft'?-amt:e.key==='ArrowRight'?amt:0,e.key==='ArrowUp'?-amt:e.key==='ArrowDown'?amt:0))keyMove=zone()
 }
})
window.addEventListener('resize',scene)
function enterView(){
 const target=window.location?.hash?.slice(1)
 if(['duo','front','side'].includes(target))changeMode(target)
 else refresh()
}
window.addEventListener('hashchange',enterView)
enterView()
