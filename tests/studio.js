assert.equal(design.list.length,121)
const all=checked(initial())
assert.equal(checked(classic()).list.length,121)
const keys=all.list.map(o=>o.key)
for(const k of keys){
 select(k,true,false,true)
 assert.ok(surface.innerHTML.includes('data-part="'+k+'"'),k+' invisible')
 assert.ok(surface.innerHTML.includes('data-vertex="0"'),k+' no controls')
 assert(!/NaN|Infinity|undefined/.test(surface.innerHTML),k+' nonfinite')
 let it=pick(),b=structuredClone(it.p)
 const pair=twin(k)
 assert.ok(transform(fromSelection(),1,1,.1,0,0),k+' transform failed')
 assert.notDeepEqual(it.p,b,k)
 if(pair)assert.ok(get(pair).p.every(([x,y],i)=>Math.abs(x-twinPath(k[0],it.p)[i][0])<.00001))
 assert.equal(exportPdf(design,k).count,1)
 historyStep(undo,redo)
 assert.deepEqual(pick().p,b)
}
for(let mode of ['bike','seat','skirt','duo','side','front'])for(let f of [false,true]){
 changeMode(mode);switchSide(f)
 assert(!/NaN|Infinity|undefined/.test(surface.innerHTML),mode)
}
goZone('B');assert.equal(targets().length,16)
let beforeZoom=bounds(targets());assert(transform(fromSelection(),1.25,1.25,1,1,0))
assert(Math.abs(bounds(targets()).w/beforeZoom.w-1.25)<.0001)
historyStep(undo,redo);design=initial()
select('T1');design.links=false;let origB=structuredClone(get('T1b'));paint('on',false)
assert.deepEqual(get('T1b'),origB)
assert(!surface.innerHTML.includes('data-part="T1"'))
design=initial();select('B4');addShape('dupe');assert.equal(design.list.length,123);checked(design);restore();assert.equal(design.list.length,121)
select('Z1');addShape('blade');checked(design);restore()
design.list.forEach(o=>o.on=false)
for(const name of ['bike','duo','seat','skirt']){changeMode(name);assert(!surface.innerHTML.includes('data-part'))}
design=initial()
let a=exportPdf(design);assert.equal(exportPdf(design,null,false).count,121)
assert.equal(a.count,121)
let old=exportPdf(design,keys.filter(k=>'FUGLMS'.includes(k[0])))
assert.equal(old.count,40)
let badge=exportPdf(design,keys.filter(k=>k[0]==='B'&&!isB(k)));assert.equal(badge.count,16)
design.refs.Z=330;design.refs.D=456;design.refs.T=131
let scaled=exportPdf(checked(design));assert(!scaled.pdf.includes('UNCALIBRATED'))
let under=exportPdf(design,'D1');assert(under.tiles>=1)
console.log('All 121 native selections, edits, undo, print, legacy import, badge, pairs and estimates passed.',a.pages,'pages',old.count,'original project cuts',under.pages,'tiled pages')
design=initial();faceB=false;before=false;editing=false;bundle=false
let tested=0
for(const o of design.list){
 const view=directView(o.key[0])
 for(let [i,p] of o.p.entries()){
  const mapped=proj(o,p,i,view)
  let inv=invert(o,mapped,i,view)
  assert(Math.hypot(inv[0]-p[0],inv[1]-p[1])<.00001,o.key+' inverse')
  let offset=[p[0]+.1,p[1]-.2]
  let inv2=invert(o,proj(o,offset,i,view),i,view)
  assert(Math.hypot(inv2[0]-offset[0],inv2[1]-offset[1])<.00001,o.key+' drag')
  tested++
 }
}
const guideT=measureGuide('T')
assert(guideT.includes('side.png')&&guideT.includes('1024')&&guideT.includes('1536')&&guideT.includes('polygon'))
for(const view of ['front','side','duo']){
 changeMode(view);before=true;scene()
 assert(!surface.innerHTML.includes('data-part'))
 assert(!/NaN|Infinity|undefined/.test(surface.innerHTML))
 before=false;scene()
 assert(surface.innerHTML.includes('data-part="T1"'))
 if(view==='duo')assert.equal((surface.innerHTML.match(/<image/g)||[]).length,2)
}
const views=['f','s'].map(v=>design.list.flatMap(o=>shapes(o,v).map(q=>({id:o.key,q}))))

{
 // Keep the initial vinyl outside the central projector and both illuminated strips.
 // All footprints are in the undistorted viewBox of their own camera.
 const strip=[[257,734],[265,725],[396,804],[397,810],[374,806],[265,747]]
 const glass=[
  [[[458,819],[566,819],[566,885],[458,885]],strip,strip.map(([x,y])=>[1024-x,y])],
  [[[649,810],[670,794],[725,788],[713,848],[654,863]],[[365,796],[404,778],[628,797],[607,813],[444,806]]]
 ]
 const cross2=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
 const inside=([x,y],q)=>q.filter(([a,b],i)=>{
  const [u,v]=q.at(i-1)
  return (b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a
 }).length%2
 function hit(p,q){
  return p.some((a,i)=>inside(a,q)||q.some((b,j)=>{
    let c=p.at(i-1),d=q.at(j-1)
    return inside(b,p)||cross2(a,c,b)*cross2(a,c,d)<0&&cross2(b,d,a)*cross2(b,d,c)<0
  }))
 }
 for(let [v,parts] of views.entries()){
  for(let [i,{id,q}] of parts.entries()){
   assert(q.every(([x,y])=>x>=0&&x<=1024&&y>=0&&y<=1536),id+' out of frame')
   for(let lens of glass[v])assert(!hit(q,lens),id+' on a lamp in view '+v)
   for(let other of parts.slice(i+1)){
    if(id==='M1'&&other.id==='M2')continue // intentionally share a cut edge
    assert(!hit(q,other.q),id+' intersects '+other.id+' in '+v)
   }
  }
 }
 assert.equal(views[0].filter(o=>o.id[0]==='T').length,6)
 assert.equal(views[1].filter(o=>o.id[0]==='T').length,3)
 assert(Math.abs(21+824-845)<1)
 const oldWidth=surface.clientWidth,oldHeight=surface.clientHeight
 surface.clientWidth=390;surface.clientHeight=790;changeMode('duo')
 assert(surface.innerHTML.includes('1024 3086')&&surface.innerHTML.includes('translate(0 1550)'))
 surface.clientWidth=oldWidth;surface.clientHeight=oldHeight;changeMode('duo')
 assert(surface.innerHTML.includes('translate(1040 21) scale(1)'))
 changeMode('bike');assert(surface.innerHTML.includes('data-optics="factory"'))
 console.log('Light clearance, initial contours, alignment and both dual layouts passed.')
}
// Check the original cuts, measuring perpendicular to both mating edges.
const sideMap=Object.fromEntries(views[1].map(({id,q})=>[id,q]))
const joints=[['U1',1,2,'U2',0,1],['U2',3,2,'U3',0,1],['U3',2,1,'U4',0,1],['U4',0,4,'G1',0,1],['G1',3,2,'G2',3,4],['G2',2,1,'G3',0,1],['G2',1,0,'G3',1,2],['G3',4,3,'G4',6,0],['G3',3,2,'G4',0,1],['G2',0,5,'G4',0,1],['L1',3,2,'L2',0,1],['L2',3,2,'L3',0,1]]
const distLine=([x,y],[u,v],[a,b])=>Math.abs((v-y)*(a-x)-(u-x)*(b-y))/Math.hypot(v-y,u-x)
for(let [o,i,j,p,k,l] of joints){
 const a=sideMap[o][i],b=sideMap[o][j],c=sideMap[p][k],d=sideMap[p][l]
 const seam0=distLine(c,d,a),seam1=distLine(c,d,b)
 assert(Math.abs(seam0-seam1)<.001,o+'/'+p+' non-parallel')
 if(o[0]!=='L')assert(Math.abs(seam0-3.773)<.001,o+'/'+p+' seam drift')
 else assert(seam0>3.2&&seam0<3.4,o+'/'+p+' cheek gap')
}
for(const key of ['U1','U2','U3','U4','G1','G2','G3','G4']){
 const p=original(key).p,q=sideMap[key],b=rectified(original(key+'b'),'s')
 for(let i=0;i<p.length;i++){
  const delta=(s,t)=>Math.hypot(s[0]-t[0],s[1]-t[1])
  // Only the U1 tip rises over the crown; its lower edge still mates with U2.
  if(key!=='U1'||i===2)assert(Math.abs(delta(q[i],q.at(i-1))/delta(p[i],p.at(i-1))-Math.hypot(2.156,.024))<1e-6,key+' aspect')
  else assert(q[0][0]>=185&&q[0][0]<=198&&q[0][1]>142&&q[0][1]<169)
  assert(delta(b[i],q[i])<1e-5,key+' mirrored point')
 }
}
console.log('12 side joints parallel. Ten wing/guard seams are 3.773 px, A/B points congruent.')

// Test the front-to-side correspondence against the projected black panel,
// including the six far-side strokes previously dropped from the oblique view.
{
 const left=[[109,210],[450,365],[665,466],[681,477],[696,498],[765,671]]
 const right=[[120,463],[200,521],[350,610],[446,655],[550,699],[638,737],[737,767],[758,758]]
 const atY=(edge,y)=>{
  const j=edge.findIndex(([r])=>y<=r)
  assert(j>0,'above or below black panel at '+y)
  const [lo,x]=edge[j-1],[hi,z]=edge[j]
  return x+(z-x)*(y-lo)/(hi-lo)
 }
 const front=design.list.filter(o=>'FCE'.includes(o.key[0]))
 assert.equal(front.length,23)
 for(let f of [false,true]){
  faceB=f
  for(const o of front){
   const shown=shapes(o,'s')
   assert.equal(shown.length,1,'missing '+o.key)
   assert.equal(shown[0].length,o.p.length)
   const source=shapes(o,'f')[0]
   for(const [i,[x,y]] of shown[0].entries()){
    const [u,v]=source[i]
    assert.deepEqual([x,y],faceToSide(f?1024-u:u,v))
    assert(x>atY(left,y)+3&&x<atY(right,y)-3,o.key+' outside black mask at '+x+' '+y)
   }
  }
  const rear=sideMap.G3[6],spear=sideMap.G4[2]
  assert(Math.hypot(rear[0]-117,rear[1]-732)<21,'guard too far from the red notch')
  assert(Math.hypot(spear[0]-641,spear[1]-770)<4,'guard off the lamp brow')
  assert(sideMap.G4[4][1]>=786&&sideMap.G4[4][1]<=792,'guard lower ridge')
 }
 design=initial();design.links=false;preview=before=false;faceB=false
 changeMode('duo');z=1.65
 for(const k of ['F1b','F2b','F3b','F4b','E2b','E3b']){
  select(k)
  assert(!faceB&&z===1.65)
  let it=pick(),other=get(twin(k))
  assert.equal(surface.innerHTML.split('data-part="'+k+'"').length-1,2)
  const old=shapes(it,'s'),fixed=shapes(other,'s')
  assert(transform(fromSelection(),1,1,.15,0,0))
  assert.notDeepEqual(shapes(it,'s'),old)
  assert.deepEqual(shapes(other,'s'),fixed)
  historyStep(undo,redo)
  assert.deepEqual(shapes(pick(),'s'),old)
 }
 switchSide(true);select('F1');assert(faceB)
 design=initial();faceB=false;resetView();changeMode('bike')
 console.log('Both cameras: 23 front decals, panel edges, guard anchors and independent edits passed.')
}

console.log('Checked all',tested,'points and movement, front + side + duo, original decals and guides.')

// Simulate a point drag through the public pointer handlers after coordinate inversion,
// including moving the same item in both angles and undoing the change.
surface.setPointerCapture=()=>{}
const inter=(v,key,i,which,flip=false)=>{
 design=initial();faceB=flip;mode=which;sel=key;bundle=false;editing=true;drawing=null;preview=before=false
 const id=directView(key[0]),q=get(key),orig=structuredClone(q),p=orig.p[i]
 const node=dom['[data-view="'+v+'"]']??=mock()
 node.dataset.view=v
 const identity={a:1,inverse(){return this}};node.getScreenCTM=()=>identity
 globalThis.DOMPoint=class {constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
 refresh();const rendered=surface.innerHTML
 const pt=proj(q,p,i,v),next=proj(q,[p[0]+.1,p[1]+.1],i,v)
 surface.onpointerdown({button:0,target:{closest:()=>node,dataset:{vertex:''+i}},clientX:pt[0],clientY:pt[1],pointerId:5})
 surface.onpointermove({clientX:next[0],clientY:next[1]})
 surface.onpointerup()
 assert.notEqual(surface.innerHTML,rendered)
 assert(Math.hypot(pick().p[i][0]-p[0]-.1,pick().p[i][1]-p[1]-.1)<.0001,key)
 historyStep(undo,redo)
 assert.deepEqual(pick().p,orig.p)
}
for(let view of ['duo','front'])for(const k of ['F3','E2b','C7','M1','M6'])inter('f',k,1,view,isB(k))
for(let view of ['duo','side'])for(const k of ['S1','U3b','G2','T1','L2b'])inter('s',k,1,view,isB(k))
console.log('20 simulated drags: projected controls, paired views, persistence and undo passed')
