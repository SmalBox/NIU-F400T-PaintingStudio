// Compact studio views. The editor stores cutting contours in the calibrated planes.
// The two studio cameras are used only to display them and invert pointer locations.
const atlas={
 r:{
  C1:[[1157,191],[1192,251],[1180,245]],C2:[[1159,191],[1198,248],[1194,250]],
  C3:[[1193,254],[1197,258],[1217,299],[1212,296]],C4:[[1196,254],[1223,296],[1219,298],[1199,258]],
  C5:[[1219,301],[1243,352],[1235,345],[1220,310]],C6:[[1221,301],[1227,307],[1246,347],[1244,352]],
  C7:[[1238,352],[1246,357],[1254,380],[1247,373]],C8:[[1246,357],[1247,351],[1259,375],[1258,378]],
  C9:[[1267,427],[1269,425],[1270,425],[1271,425],[1273,424],[1274,424],[1275,428],[1274,430],[1274,435],[1271,437],[1270,433],[1268,431]],
  E1:[[1167,353],[1250,377],[1255,398],[1246,383],[1169,355]],E1b:[[1281,352],[1259,382],[1270,399],[1267,385],[1281,357]],
  E2:[[1190,389],[1199,386],[1254,406],[1261,418],[1258,416],[1252,408],[1200,389],[1194,391]],
  E3:[[1193,397],[1203,395],[1261,422],[1265,428],[1263,427],[1259,423],[1203,397],[1197,400]],
  E2b:[[1287,382],[1286,385],[1274,401],[1276,413],[1277,411],[1276,402],[1287,387],[1287,384]],
  E3b:[[1286,397],[1283,400],[1278,415],[1279,424],[1280,421],[1279,416],[1284,402],[1286,400]],
  T1:[[1103,472],[1127,451],[1150,453],[1126,473]],T2:[[1137,474],[1158,454],[1171,456],[1150,475]],T3:[[1157,476],[1178,457],[1197,459],[1177,477]]
 },
 f:{
 C1:[[510.6,226],[510.6,346],[495,340]],
 C2:[[513.4,226],[529,340],[513.4,346]],
 C3:[[502,356],[510.6,365],[510.6,439],[494,434]],
 C4:[[522,356],[530,434],[513.4,439],[513.4,365]],
 C5:[[510.6,446],[510.6,571],[493,553],[493,465]],
 C6:[[513.4,446],[531,465],[531,553],[513.4,571]],
 C7:[[492,576],[510,589],[498,640],[486,624]],
 C8:[[514,589],[532,576],[538,624],[526,640]],
 U1:[[282,152],[264,273],[276,329]],
 U2:[[258,262],[276,342],[271,418],[244,323]],
 U3:[[264,407],[270,429],[232,541],[235,467]],
 U4:[[232,548],[244,514],[263,580],[292,635],[267,613]],
 G1:[[232,557],[248,587],[259,633],[225,603]],
 G2:[[274,649],[247,654],[221,628],[225,610],[257,639],[289,640]],
 G3:[[220,634],[245,659],[269,654],[249,674],[240,673],[220,645],[220,641]],
 G4:[[247,679],[295,644],[375,765],[298,668],[268,687],[254,684],[241,678]],
 L1:[[214,696],[230,727],[257,823],[236,785]],
 L2:[[237,803],[262,835],[294,851],[266,873],[257,862]],
 L3:[[270,877],[298,855],[377,912],[300,890],[283,886]],
 T1:[[267,784],[285,769],[315,786],[280,808]],
 T2:[[295,815],[326,792],[353,807],[319,829]],
 T3:[[332,836],[366,813],[394,825],[359,850]]
 }
}
// Each visible fold has its own tangent plane. Keep the cut coordinates (and
// therefore saved projects, the physical dimensions and the PDFs) unchanged.
function projectFront(o,[x,y],i){
 const id=o.key[0],base=masterKey(o.key),flip=isB(o.key),X=a=>flip?1024-a:a
 if(id==='F')return [X(331+1.805*(x-101)-.078*(y-208)),120+1.60*(y-208)]
 if(id==='C'&&atlas.f[base]?.[i]){
  let [a,b]=atlas.f[base][i],[c,d]=original(base).p[i]
  return [a+1.94*(x-c)-.177*(y-d),b+1.77*(y-d)]
 }
 if(id==='C')return [512+(x-200.7-.091*(y-285))*1.94,226+1.771*(y-285)]
 if(id==='E')return [X(340+1.73*(x-134)+.253*(y-478)),565+1.76*(y-478)]
 if(id==='M')return [512+3.66*x*(1-.0025*y),963+4.32*y+Math.abs(x)*.43*(1-y/100)]
 if(id==='S')return [X(356+.45*(x-315)+.055*(y-654)),1059+1.38*(x-315)+1.44*(y-654)]
 const pt=atlas.f[base]?.[i],ref=original(base)?.p[i]
 if(pt&&ref){
  const dx=x-ref[0],dy=y-ref[1]
  if(id==='T')return [X(pt[0]+dx*1.36+.31*dy),pt[1]+dx*.64+dy*1.16]
  return [X(pt[0]+dx*(id==='U'?.28:.79)+.04*dy),pt[1]+(id==='L'?1.81:2.08)*dy+.25*dx]
 }
 if(id==='T')return [X(267+1.36*(x-204)+.31*(y-580)),784+.64*(x-204)+1.16*(y-580)]
 if(id==='L')return [X(214+.79*(x-88)),696+1.81*(y-538)+.25*(x-88)]
 if(id==='G')return [X(215+.74*(x-95)),643+2.08*(y-510)+.25*(x-95)]
 return [X(280+.28*(x-112)-.24*(y-246)),152+2.08*(y-246)+.25*(x-112)]
}
// Project all 23 front-face decals from the same frontal registration.
// Depth increases across the curved face, compressing the far edge.
// The B camera changes the viewing direction, not the contour being edited.
function faceToSide(a,b){
 const u=a-512,t=b-120
 const k=t/660, cam=k*(1-k)
 const w=(.54+.21*cam)*u/(1+.00113*u)
 return [385+.466*t+27*cam+w,149+.90*t-.107*w]
}
// Wing, replaceable guard and spear share the plane between the shoulder,
// red notch and lip above the lamp. This is a display transform only.
function projectSide(o,[x,y],i){
 const id=o.key[0]
 if('FCE'.includes(id)){
  let [a,b]=projectFront(o,[x,y],i)
  return faceToSide(faceB?1024-a:a,b)
 }
 if(id==='U'||id==='G'){
  // The crown curves in only above the top seam. Everything below uses a
  // similarity anchored at the rear point of the removable guard.
  const d=x-95,h=y-510,crown=Math.max(0,(318-y)/72)
  return [137+2.156*d+.024*h+22*crown*crown,726+2.156*h-.024*d]
 }
 if(id==='L')return [119+2.14*(x-88)+.01*(y-538),793+1.81*(y-538)+.02*(x-88)]
 if(id==='T')return [365+2.32*(x-204),867+1.737*(y-580)+.001*(x-204)]
 if(id==='S')return [561+(x-315)*2.46,1033+(y-654)*.975+(x-315)*.58]
 if(id==='M')return [666+2.29*y+2.29*x,927+1.30*y-1.27*x-.0052*y*(100-y)]
}
function register(o,pt,i,view){
 let dest=atlas[view]?.[o.key],src=original(o.key)?.p
 if(dest&&src&&dest[i]&&src[i]){
  let [u,v]=dest[i],[x,y]=pt,dx=x-src[i][0],dy=y-src[i][1]
  if(o.key[0]==='T')return [u+.92*dx,v+.96*dy]
  return [u+(isB(o.key)?-.49:.67)*dx+.46*dy,v+.74*dy-.08*dx]
 }
 return null
}
function proj(o,pt,i,v){
 if(v==='s')return projectSide(o,pt,i)
 if(v==='f')return projectFront(o,pt,i)
 const id=o.key[0],[x,y]=pt,b=isB(o.key)
 let a=register(o,pt,i,v)
 if(a)return a
 if(id==='D')return [x+32,600+(y-602)*.947]
 if('ZBW'.includes(id))return [519+(x-475)*.905,354+(y-352)*.972]
 if(id==='F'||id==='C'||id==='E'){
  let d=x-101,h=y-208
  if(b)return [1175-.18*d+.33*h,156+.72*h-.03*d]
  return [1041+.67*d+.47*h,153+.70*h-.07*d]
 }
 if(id==='U'||id==='G'){
  let h=y-246,d=x-112
  return [990+1.085*d+.012*h,151+.927*h+.067*d]
 }
 if(id==='L')return [956+(x-88)*.995+(y-538)*.015,427+(y-538)*1.08+.007*(x-88)]
 if(id==='S')return [1187+(x-315)*1.28,566+(y-654)*.97]
 if(id==='T')return [1103+(x-204)*.9,469+(y-580)*.78+.027*(x-204)]
 const t=y/100,da=x/50
 return [1257+106*t+da*(82-39*t)+t*(1-t)*30,507+82*t+Math.abs(da)*17-t*(1-t)*34]
}
const viewPlanes={bike:[0,0,1672,941],seat:[467,307,393,310],skirt:[559,544,520,242],duo:[0,0,2064,1557],front:[0,0,1024,1536],side:[0,0,1024,1536]}
function rectified(o,v){return o.p.map((p,i)=>proj(o,p,i,v))}
function invert(o,pt,j,v){
 let id=o.key[0]
 if(v==='r')return id==='D'?[pt[0]-32,602+(pt[1]-600)/.947]:[475+(pt[0]-519)/.905,352+(pt[1]-354)/.972]
 let [x,y]=o.p[j]||o.p[0]
 for(let k=0;k<10;k++){
  const f=(a,b)=>proj(o,[a,b],j,v),[u,w]=f(x,y),[a,b]=f(x+.005,y),[c,d]=f(x,y+.005)
  let det=(a-u)*(d-w)-(b-w)*(c-u)
  if(Math.abs(det)<1e-11)break
  x+=.005*((pt[0]-u)*(d-w)-(pt[1]-w)*(c-u))/det
  y+=.005*((pt[1]-w)*(a-u)-(pt[0]-u)*(b-w))/det
 }
 return [x,y]
}
function shapes(o,v){
 const id=o.key[0],b=isB(o.key)
 if(v==='r'){
  if(paired(id)&&b!==faceB&&id!=='E'&&id!=='F')return []
  if('EF'.includes(id)&&b!==faceB&&id==='F')return []
  if(id==='M'&&(faceB?dims(o.p).x<0:dims(o.p).x>0)&&!/^M[12]$/.test(o.key))return []
  if(faceB&&'EF'.includes(id)){
   let proxy={...o,key:b?masterKey(o.key):o.key+'b'}
   return [outline(proxy).map((p,i)=>proj(proxy,p,i,v))]
  }
  return [outline(o).map((p,i)=>proj(o,p,i,v))]
 }
 if(isRear(id))return []
 if(v==='f')return [rectified(o,v)]
 if(id==='M'){
  if((faceB?dims(o.p).x<0:dims(o.p).x>0)&&!/^M[12]$/.test(o.key))return []
  return [rectified(faceB?{...o,p:o.p.map(([x,y])=>[-x,y])}:o,'s')]
 }
 if(!'FCE'.includes(id)&&b!==faceB)return []
 return [rectified(o,'s')]
}
// The full-bike render already includes the centre marks. Both new panels are blank.
function underlay(v){
 if(v!=='r')return ''
 let html=''
 const paint=(q,col,width)=>'<polygon points="'+pts(q)+'" stroke="'+col+'" stroke-width="'+width+'" stroke-linejoin="round" fill="'+col+'"/>'
 html+=paint([[1100,465],[1127,444],[1200,455],[1178,479],[1103,471]],'#070B12',3.2)
 for(const [k,q] of Object.entries(atlas.r))if(k[0]!=='T')html+=paint(q,'#080b10',k[0]==='C'?3.75:3.15)
 // The front projector and strip are fixed components, excluded from vinyl and PDF.
 html+=`<g pointer-events="none" data-optics="factory">
 <defs>
 <linearGradient id="niuGlint" x2=".24" y2="1"><stop stop-color="#506680"/><stop offset=".32" stop-color="#c7dff5"/><stop offset=".48" stop-color="#65788e"/><stop offset="1" stop-color="#233142"/></linearGradient>
 <radialGradient id="niuGlass" cx=".36" cy=".22" r=".74"><stop stop-color="#e8f7ff"/><stop offset=".27" stop-color="#6b8096"/><stop offset=".74" stop-color="#14212f"/><stop offset="1" stop-color="#697e91"/></radialGradient>
 </defs>
 <path d="M1093 439 L1107 434.5 1208 448 1194 454 Z" fill="#344251" stroke="#0b121f" stroke-width="1.4"/>
 <path d="M1097 439 L1107 435.8 1204 448 1193 452.4 Z" fill="#e3effa"/>
 <path d="M1100 439 L1109 437.1 1199 448.3 1193 450.7 Z" fill="#fff"/>
 <g transform="matrix(1 .016 -.13 1 1229 450)">
 <rect width="35" height="28" rx="6" fill="#080c12" stroke="#202f40"/>
 <rect x="4" y="2.7" width="26" height="22" rx="6" fill="url(#niuGlint)"/>
 <rect x="5" y="4" width="23" height="19.3" rx="5" fill="#162435"/>
 <ellipse cx="16" cy="13.7" rx="9.4" ry="9.1" fill="url(#niuGlass)" stroke="#677780" stroke-width=".65"/>
 <path d="M7 8 L10 5.3 21 5.6 19 7 Z M8 20 Q15 23 23 20 L21 22 11 22Z" fill="#f0faff" opacity=".84"/>
 </g></g>`
 return html
}
function selected(o){return bundle?o.key[0]===zone()&&isB(o.key)===isB(sel):o.key===sel}
const directView=id=>isRear(id)?'r':frontFor(id)?'f':'s'
function canvas(v){
 const fr=v==='f',bike=v==='r',dual=mode==='duo',back=before
 const tall=dual&&viewPlanes.duo[2]===1024
 const xy=bike||!dual?[0,0]:tall?(fr?[0,0]:[0,1550]):fr?[0,0]:[1040,21]
 const unit=1
 const source=bike?'bike.png':fr?'front.png':'side.png',bw=bike?1672:1024,bh=bike?941:1536
 let flip=faceB&&!fr
 let s='<g data-view="'+v+'" transform="translate('+xy.join(' ')+') scale('+unit+') '+(flip?'translate('+(bike&&mode==='seat'?1327:bike&&mode==='skirt'?1638:bw)+' 0) scale(-1 1)':'')+'">'
 if(!bike)s+='<defs><clipPath id="clip'+v+'"><rect width="'+bw+'" height="'+bh+'"/></clipPath></defs><g clip-path="url(#clip'+v+')">'
 s+='<image width="'+bw+'" height="'+bh+'" href="'+asset(source)+'"/>'
 let marker=-1
 {
  s+=underlay(v);marker=s.length
  const display=back?base.list.filter(o=>'CET'.includes(o.key[0])):design.list
  for(const o of display){
   if(!o.on)continue
   const active=!back&&selected(o)&&!preview&&!drawing&&mode!=='bike'
   const movable=active&&directView(o.key[0])===v
   for(let q of shapes(o,v)){
    if(!q?.length)continue
    s+='<polygon '+(back?'':'data-part="'+o.key+'"')+' '+(movable?'data-drag="1"':'')+' stroke="'+(active?'#ff4f34':'none')+'" stroke-width="1.6" fill="'+o.fill+'" fill-opacity="'+(bike?(o.key[0]==='B'?.94:.87):.94)+'" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="'+pts(q)+'"/>'
   }
  }
 }
 if(!bike)s+='</g>'
 if(!back&&!preview&&mode!=='bike'&&directView(zone())===v){
  const o=pick(),q=drawing?drawing.map((p,i)=>proj({...o,key:zone()+'999'+(isB(sel)?'b':'')},p,i,v)):rectified(o,v)
  let vb=viewPlanes[mode],ratio=Math.min($('#surface').clientWidth/vb[2],$('#surface').clientHeight/vb[3])
  const rad=5.5/Math.max(.12,ratio*z*unit)
  if(drawing)s+='<polyline fill="#ff50382b" stroke="#ff5038" stroke-width="1.6" vector-effect="non-scaling-stroke" points="'+pts(q)+'"/>'
  if(bundle&&!drawing){
   const ps=targets().filter(it=>it.on).flatMap(it=>shapes(it,v).flat())
   if(ps.length){let b=dims(ps),r=rad*1.4;s=s.slice(0,marker)+'<rect x="'+(b.l-r)+'" y="'+(b.t-r)+'" width="'+(b.w+2*r)+'" height="'+(b.h+2*r)+'" fill="transparent" stroke="#ff6e4c" vector-effect="non-scaling-stroke" stroke-width="1.2" stroke-dasharray="5 3" data-drag="1"/>'+s.slice(marker)}
  }
  if(drawing||o.on&&editing&&!bundle){
   let controls=drawing?[]:curveControls(o)
   for(const [i,j] of controls)s+='<polyline points="'+pts([q[i],q[j]])+'" fill="none" stroke="#68d1ff" vector-effect="non-scaling-stroke" stroke-width="1.5" pointer-events="none"/>'
   q.forEach(([x,y],i)=>{
    let cp=controls.some(a=>a[0]===i)
    s+='<circle data-vertex="'+i+'" cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+(cp?'#70ddff':'#fff')+'" stroke="'+(cp?'#056283':'#ef4328')+'" vector-effect="non-scaling-stroke" stroke-width="1.6"/>'
   })
  }
 }
 return s+'</g>'
}
