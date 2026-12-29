
function shapesForPages(d){
 const {sh,g}=d
 return sh.ps.map((ps,i)=>{
   const angles=ps.map(([x,y],k)=>Math.atan2(ps.at(k-1)[1]-y,ps.at(k-1)[0]-x))
   const verts=[0,...angles].map(a=>{
    const turn=ps.map(([x,y])=>[x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a)])
    const xx=turn.map(p=>p[0]),yy=turn.map(p=>p[1]),x0=Math.min(...xx),y0=Math.min(...yy),w=Math.max(...xx)-x0,h=Math.max(...yy)-y0
    const box={w,h,ps:turn.map(([x,y])=>[x-x0,y-y0])}
    if(h>w)return {w:h,h:w,ps:box.ps.map(([x,y])=>[y,w-x])}
    return box
   })
   const score=({w,h})=>w*h+((w>221||h>177)?1e6:0)
   const form=verts.sort((a,b)=>score(a)-score(b))[0]
   return {...form,id:sh.names[i],ref:g.id,mirror:d.flip,note:g.id==='M'?'':d.flip?' · R':''}
 })
}
function placeShapes(items){
 const orders=[a=>a.w,a=>a.w*a.h,a=>Math.max(a.w,a.h),a=>a.w+a.h,a=>Math.max(a.w,a.h)+.25*Math.min(a.w,a.h),a=>a.h,a=>(a.w+9)*(a.h+12)]
 if(items.length>160)orders.splice(3)
 let best=null
 for(let score of orders){
  const test=arrange(items,score)
  if(!best||test.sheets.length<best.sheets.length)best=test
 }
 return best
}
function arrange(items,rank){
 const sheets=[],tooBig=[]
 function placeOne(it){
  let best
  for(const page of sheets)for(const p of page.free)for(let turn of [false,true]){
   if(turn&&it.paths&&it.w<175&&it.h<176)continue
   const w=Math.max(17,(turn?it.h:it.w)+4),h=(turn?it.w:it.h)+9
   if(w>p.w+1e-7||h>p.h+1e-7)continue
   const score=Math.min(p.w-w,p.h-h)+.003*(p.w*p.h-w*h)+p.y*.008+(turn?.01:0)
   if(!best||best.score>score)best={page,score,turn,x:p.x,y:p.y,w,h}
  }
  if(!best)return false
  const {page,x,y,w,h,turn}=best
  page.items.push({it,x,y,w,h,turn})
  const spare=[]
  for(const p of page.free){
   const r=p.x+p.w,b=p.y+p.h
   if(p.x>=x+w-.00001||p.y>=y+h-.00001||r<=x+.00001||b<=y+.00001){spare.push(p);continue}
   if(p.x<x)spare.push({...p,w:x-p.x})
   if(r>x+w)spare.push({...p,x:x+w,w:r-x-w})
   if(p.y<y)spare.push({...p,h:y-p.y})
   if(b>y+h)spare.push({...p,y:y+h,h:b-y-h})
  }
  page.free=spare.filter((p,i)=>p.w>9&&p.h>8&&!spare.some((q,j)=>j!==i&&p.x>=q.x&&p.y>=q.y&&p.x+p.w<=q.x+q.w&&p.y+p.h<=q.y+q.h&&(j<i||q.w>p.w||q.h>p.h)))
  return true
 }
 for(const it of [...items].sort((a,b)=>rank(b)-rank(a)||b.h-a.h)){
   if(it.w>222||it.h>178){tooBig.push(it);continue}
   if(placeOne(it))continue
   sheets.push({items:[],free:[{x:0,y:0,w:182,h:231}]})
   if(!placeOne(it))throw Error('分片过大，请使用拼接定位页。')
 }
 return {sheets,tooBig}
}


function boardItems(design,only){
 const out=[]
 for(let it of design.list){
  if(!it.on||only&&!(Array.isArray(only)?only.includes(it.key):it.key===only))continue
  const id=it.key[0],g=groupOf(id),[sx,sy]=metric(design,id)
  const sign=isB(it.key)?-1:1,approx=pending(design,id)
  const code=masterKey(it.key)+(paired(id)?sign>0?'-A':'-B':'')+(approx?'*':'')
  let one=outline(it).map(([x,y])=>[sign*x*sx,y*sy])
  const item=shapesForPages({sh:{ps:[one],names:[code]},g})[0]
  item.approx=approx;out.push(item)
 }
 return out
}
function keepLayout(design,only,items){
 const picked=design.list.filter(o=>o.on&&(!only||(Array.isArray(only)?only.includes(o.key):only===o.key)))
 const groups=new Map()
 for(let it of picked){
  const id=it.key[0]
  if(!'BZTC'.includes(id))continue
  if(id==='C'&&+it.key.slice(1)>8)continue
  const label=id==='C'?'C'+(1+2*Math.floor((+it.key.slice(1)-1)/2))+'-'+(2*Math.ceil(+it.key.slice(1)/2)):id+(paired(id)?isB(it.key)?'-B':'-A':'')
  if(!groups.has(label))groups.set(label,[])
  groups.get(label).push(it)
 }
 for(let [label,members] of groups){
  if(members.length<2)continue
  const id=label[0],approx=pending(design,id),[sx,sy]=metric(design,id)
  let raw=members.map(o=>outline(o).map(([x,y])=>[x*sx*(isB(o.key)?-1:1),y*sy]))
  let box=dims(raw.flat())
  const rot=box.h>box.w&&box.h>177
  const paths=raw.map(q=>q.map(([x,y])=>rot?[y-box.t,box.w-(x-box.l)]:[x-box.l,y-box.t]))
  items=items.filter(it=>!members.some(o=>it.id===masterKey(o.key)+(paired(id)?isB(o.key)?'-B':'-A':'')+(approx?'*':'')))
  items.push({id:label+(approx?'*':'')+' / '+members.length,ref:id,w:rot?box.h:box.w,h:rot?box.w:box.h,paths,approx,parts:members.length})
 }
 return items
}
function exportPdf(design,only,keep=true){
 let pieces=boardItems(design,only),count=pieces.length
 if(keep)pieces=keepLayout(design,only,pieces)
 if(!pieces.length)throw Error('先启用要裁剪的贴片。')
 const {sheets,tooBig}=placeShapes(pieces)
 for(const it of tooBig){
 const vert=it.w>it.h, width=vert?it.h:it.w,height=vert?it.w:it.h
 const nx=Math.max(1,Math.ceil((width-8)/166)),ny=Math.max(1,Math.ceil((height-8)/209))
 if(nx*ny>30)throw Error(it.id+' 尺寸过大，请核对毫米数。')
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)sheets.push({tile:{x,y,nx,ny},items:[{it,x:5-x*166,y:3-y*209,w:width,h:height,turn:vert}]})
 }
 const pt=n=>+(n*72/25.4).toFixed(5)
 const pos=(x,y)=>pt(x)+' '+pt(297-y)
 const line=(x,y,u,v)=>pos(x,y)+' m '+pos(u,v)+' l S\n'
 const txt=(x,y,size,value)=>'BT /F1 '+size+' Tf '+pos(x,y)+' Td ('+value+') Tj ET\n'
 let list=['','<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+sheets.length+' /Kids ['+sheets.map((_,i)=>4+i*2+' 0 R').join(' ')+'] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>']
 sheets.forEach((s,i)=>{
 let body='0.06 0.11 0.16 rg 0.1 0.14 0.18 RG 0.45 w 1 j\n'+txt(14,16,15,'F400T    /    DECAL STUDIO')+txt(159,16,10,'A4    /    '+(i+1)+'  OF  '+sheets.length)
 body+=txt(14,23.5,9,(s.items.some(j=>j.it.approx)?'TEST   /   * UNCALIBRATED      /      ':'CUT   1 : 1      /      ')+(s.tile?s.items[0].it.id+'   TILE '+(s.tile.y+1)+','+(s.tile.x+1)+'  OF  '+s.tile.ny+','+s.tile.nx+'    10 mm OVERLAP':'VINYL   OUTLINES      /      '+s.items.reduce((n,i)=>n+(i.it.parts||1),0)+' PIECES'))+line(14,27,196,27)+line(14,270,196,270)
 body+=txt(14,279,9,'PRINT AT 100%     /     CHECK SCALE BEFORE CUTTING')+txt(14,285,8,'PAPER TEST FIRST     /     MM')+txt(163,279,8,'50 mm')+line(145,284,195,284)
 for(let h=0;h<=10;h++)body+=line(145+h*5,284,145+h*5,284-(h%5===0?4:h%2?1.2:2))
 if(s.tile)body+='q '+pt(18)+' '+pt(37)+' '+pt(176)+' '+pt(219)+' re W n\n'
 for(let {it,x,y,w,h,turn} of s.items){
  if(!s.tile)body+=txt(x+16,36+y,7.5,it.id)
  for(const path of (it.paths||[it.ps])) body+=path.map(([a,b],j)=>{
  let [u,v]=turn?[it.h-b,a]:[a,b]
  return pos(u+14+x+(w-(turn?it.h:it.w))/2,v+32+y+6.7)+(j?' l':' m')
  }).join(' ')+' h S\n'
 }
 if(s.tile){
  body+='Q 0.5 G 0.4 w\n'
  for(let x of [23,189])for(let y of [46,255])body+=line(x-2,y,x+2,y)+line(x,y-2,x,y+2)
 }
 list.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pt(210)+' '+pt(297)+'] /Resources << /Font << /F1 3 0 R >> >> /Contents '+(5+i*2)+' 0 R >>')
 list.push('<< /Length '+body.length+' >>\nstream\n'+body+'endstream')
 })
 let pdf='%PDF-1.4\n',offsets=['0000000000 65535 f ']
 for(let i=1;i<list.length;i++){offsets.push(String(pdf.length).padStart(10,'0')+' 00000 n ');pdf+=i+' 0 obj\n'+list[i]+'\nendobj\n'}
 const n=pdf.length;pdf+='xref\n0 '+list.length+'\n'+offsets.join('\n')+'\ntrailer\n<< /Size '+list.length+' /Root 1 0 R >>\nstartxref\n'+n+'\n%%EOF\n'
 return {pdf,pages:sheets.length,count,tiles:tooBig.length}
}
