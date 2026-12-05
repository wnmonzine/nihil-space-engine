import {sailDeployment} from './sail-deployment.js';
import {auKm,tourStops,tourState,outboundPreview,contactStart,uplinkForecast,radioCycle,referenceEarth,sailOrbit,deployedSpan,deploymentSeconds} from './solar-sail.js';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {initAssets,assetStatus,skyMap,createBody,refreshBodies,setLod,isSharedGeometry,releaseHigh,assetRevision} from './realistic.js';
import {RenderBudget,gpuInfo} from './render-budget.js';

const $ = id => document.getElementById(id);
const strictWebGL=new URLSearchParams(location.search).has('strict-webgl');
const profileEnabled=new URLSearchParams(location.search).has('profile');
const profileTotals=Object.create(null);
function timed(name,fn){if(!profileEnabled)return fn();const start=performance.now();try{return fn();}finally{const s=profileTotals[name]??(profileTotals[name]={calls:0,ms:0,maxMs:0});const dt=performance.now()-start;s.calls++;s.ms+=dt;s.maxMs=Math.max(s.maxMs,dt);}}
if(profileEnabled){window.__nihilProfile={reset(){for(const k of Object.keys(profileTotals))delete profileTotals[k];},read(){return JSON.parse(JSON.stringify(profileTotals));}};}
const demo=globalThis.NIHIL_DEMO??null, TICK_MAX=demo?4:1000;
const colors = {Sun:0xffbe55,Mercury:0x9c968d,Venus:0xd9b987,Earth:0x367bb1,Mars:0xc46b49,Jupiter:0xd2a77f,Saturn:0xe0c58a,Uranus:0x80cfda,Neptune:0x496dc2,Moon:0xb2bbc1,Aster:0xffb85c,Nysa:0x4b8eaa,Echo:0xa1aab4};
const numberFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const fmt = n => numberFormat.format(Number(n));
const sci = n => Number(n).toExponential(3);
// Ecliptic (x, y, z north) to the scene (y up): a proper rotation, not a mirror, so a textured globe,
// its axial tilt and its spin agree with the orbits (scene -z is ecliptic +y).
const vec = o => new THREE.Vector3(o.x_km,o.z_km,-o.y_km);
let data=null, selected=null, busy=false, playing=false, timer=null, view=null;
const objects = new Map(), vehicleAnchors = new Map();
const ORBIT_MAX=3155760000;
let orbitSeconds=null, orbitPlaying=false, orbitTimer=null, orbitGeneration=0;
let scientific=false, realScale=false, pendingScenario=null, liveClock=false, dateEdited=false;
// Since 2017: TAI-UTC = 37 s, TT-TAI = 32.184 s. TDB approximately TT
// (periodic correction <= about 2 ms); whole-second native request, not precision time conversion.
const TT_MINUS_UTC_MS=69184;
const nowSeconds=()=>Math.floor((Date.now()+TT_MINUS_UTC_MS-J2000_MS)/1000);
const nowValid=()=>nowSeconds()>=SCI_MIN&&nowSeconds()<=SCI_MAX;
const J2000_MS=Date.UTC(2000,0,1,12), SCI_MIN=-6311390400, SCI_MAX=1609415999;
const orbitLimit=()=>demo?demo.epoch+7*86400:scientific?SCI_MAX:ORBIT_MAX;
const canAdvance=()=>!demo||(scientific&&Object.hasOwn(demo.orbits,String(orbitSeconds+86400)));
const currentEpoch=()=>demo?demo.epoch:nowSeconds();
function html(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function error(message){setText($('error'),message);if($('error').hidden!==!message)$('error').hidden=!message;}
function setDisabled(id,value){const el=$(id);if(el.disabled!==!!value)el.disabled=!!value;}
function setPlaying(on){playing=on;clearTimeout(timer);$('play').textContent=on?'❚❚ Pause':'▶ Play';if(on)schedule();}
function schedule(){clearTimeout(timer);if(playing)timer=setTimeout(async()=>{if(!data||data.summary.tick>=TICK_MAX){setPlaying(false);return;}if(!busy)await request(data.summary.scenario,data.summary.tick+1);if(playing)schedule();},Number($('speed').value));}
let deploymentPlayback = null;
function setOrbitPlaying(on){if(!on)deploymentPlayback=null;orbitGeneration++;orbitPlaying=on;if(!on){liveClock=false;if(view)advanceInterpolation(Infinity);}clearTimeout(orbitTimer);$('orbit-play').textContent=on?'❚❚ Orbit pause':'▶ Orbit play';$('science-live').textContent=demo?'Live · local only':liveClock?'❚❚ Live pause':'▶ Real time';$('science-live').setAttribute('aria-pressed',String(liveClock));controls();if(on)scheduleOrbit();}
function scheduleOrbit(){
 clearTimeout(orbitTimer);
 const generation = ++orbitGeneration;
 if (!orbitPlaying) return;
 const rate = Number($('orbit-rate').value);
 const interval = demo || liveClock || rate === 1 ? 1000 : rate === 250 ? 200 : 250;
 orbitTimer = setTimeout(async () => {
  if (generation !== orbitGeneration || !orbitPlaying) return;
  if (!busy && data) {
   if (!canAdvance()) { setOrbitPlaying(false); return; }
   let next = Math.min(orbitLimit(),(orbitSeconds ?? 0) + rate*interval/1000);
   if (deploymentPlayback) {
    const elapsed = (performance.now()-deploymentPlayback.start)*deploymentPlayback.rate/1000;
    next = sailEpoch + Math.min(deploymentSeconds,Math.floor(elapsed));
   } else if (liveClock) {
    if (!nowValid()) {
     setOrbitPlaying(false);
     error('Current date is outside the JPL model interval.');
     return;
    }
    next = nowSeconds();
   }
   if (next !== (orbitSeconds ?? 0)) await request(data.summary.scenario,data.summary.tick,next,scientific,'playback');
   else if (!liveClock && next === orbitLimit()) { setOrbitPlaying(false); return; }
  }
  if (generation !== orbitGeneration || !orbitPlaying) return;
  if (deploymentPlayback && orbitSeconds === sailEpoch+deploymentSeconds) setOrbitPlaying(false);
  else scheduleOrbit();
 },interval);
}
// Nothing is disabled just because a request is running (1–4 a second in playback): that made every
// button blink and closed open pickers. A click during a request waits for it (see request).
function controls(){const solar=data?.summary.scenario==='solar';
 setDisabled('orbit-reset',!data);setDisabled('orbit-play',!data||(!orbitPlaying&&(orbitSeconds===orbitLimit()||!canAdvance())));setDisabled('orbit-step',!data||!canAdvance());
 for(const id of ['science-apply','science-j2000','science-now'])setDisabled(id,!solar||(!!demo&&id==='science-apply'));setDisabled('science-live',!solar||!!demo);
 setDisabled('astro-date',!!demo||!solar);if(demo&&!$('orbit-rate').disabled){$('orbit-rate').disabled=true;$('orbit-rate').title='Daily precomputed samples';}setDisabled('display-scale',!scientific);
 for(const id of ['reset','jump','horizon'])setDisabled(id,false);setDisabled('step',!data||data.summary.tick>=TICK_MAX);setDisabled('play',!data||data.summary.tick>=TICK_MAX);}
// A call while another request runs is not dropped: the latest one waits and runs right after.
let queued=null;
function request(...args){if(!busy)return requestNow(...args);if(queued)queued.resolve(false);return new Promise(resolve=>{queued={args,resolve};});}
// Explorer and Pathfinder belong to the original native simulation fixture.
function solarMissionView(world){
 const retired=new Set(world.vehicles.filter(v=>v.name==='Explorer'||v.name==='Pathfinder').map(v=>v.id));
 return {...world,
  vehicles:world.vehicles.filter(v=>!retired.has(v.id)),
  telemetry:world.telemetry.filter(t=>!retired.has(t.vehicle)),
  missions:world.missions.filter(m=>!retired.has(m.actor)),
  events:world.events.filter(e=>!retired.has(e.actor))};
}
async function requestNow(scenario,tick,seconds=orbitSeconds,science=scientific&&seconds!==null,animate=false){
 if(busy)return false;
 busy=true;controls();error('');
 try{
  const payload={protocol:1,scenario,tick};if(seconds!==null)payload.orbit_seconds=seconds;
  let next,ok=true;
  if(demo){
   const world=demo.worlds[scenario]?.[tick],sample=seconds===null?null:demo.orbits[String(seconds)];
   if(!world||(seconds!==null&&(!science||scenario!=='solar'||!sample)))throw new Error('This state is outside the published demo snapshots.');
   next=seconds===null?world:{...world,orbital:sample.orbital};
  }else{
   const response=await fetch(seconds===null?'/api/world':science?'/api/scientific-world':'/api/orbital-world',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout(20000)});
   next=await response.json();ok=response.ok;
  }
  if(!ok||next.schema_version!==1||next.summary?.ok!==true||next.summary.scenario!==scenario||next.summary.tick!==tick||!['bodies','vehicles','telemetry','missions','events'].every(k=>Array.isArray(next[k])))throw new Error(next.error||'Invalid native response');
  if(seconds!==null&&(next.orbital?.seconds!==seconds||!Array.isArray(next.orbital.states)||!Array.isArray(next.orbital.paths)||next.orbital.states.length!==next.bodies.length))throw new Error('Invalid orbital response');
  if(science&&next.orbital?.model!=='jpl-table1-j2000')throw new Error('Invalid scientific response');
  const changed=data?.summary.scenario!==scenario, modeChanged=(orbitSeconds===null)!==(seconds===null)||scientific!==science;
  const oldSeconds=orbitSeconds,oldTick=data?.summary.tick;
  const smooth=!changed&&!modeChanged&&(((animate===true||(animate==='playback'&&orbitPlaying))&&oldSeconds!==null&&seconds!==null&&seconds>oldSeconds)||(oldTick!==undefined&&tick>oldTick&&seconds===oldSeconds));
  data=scenario==='solar'?solarMissionView(next):next;orbitSeconds=seconds;scientific=science;if(!science){realScale=false;$('display-scale').value='graphic';}if(changed){selected=null;vehicleAnchors.clear();}
  setText($('scientific-status'),science?'JPL / TDB':'Off');setText($('orbit-epoch'),science?'J2000 · TDB':'SCHEMATIC EPOCH · NOT A DATE');
  if(science){const date=new Date(J2000_MS+seconds*1000).toISOString().slice(0,19);if(!dateEdited&&document.activeElement!==$('astro-date'))$('astro-date').value=date;setText($('science-clock'),date.replace('T',' ')+' TDB'+(liveClock?' · LIVE (approx. UTC + 69.184 s)':''));}else setText($('science-clock'),'—');
  setText($('orbit-time'),seconds===null?'Reference':science?'JD '+Number(next.orbital.jd_tdb).toFixed(5):'Day '+fmt(seconds/86400));
  $('orbit-time').dataset.seconds=seconds===null?'':String(seconds);
  setText($('connection'),demo?'NATIVE SNAPSHOTS · ONLINE':'NATIVE HTTP · ONLINE');$('connection').classList.toggle('offline',false);
  if(pendingScenario===null)$('scenario').value=scenario;setText($('view-title'),scenario==='solar'?'Solar System':'Aster System · fictional');setText($('tick'),String(tick).padStart(4,'0'));$('horizon').value=tick;
  if(view){timed('sceneUpdate',()=>updateScene(smooth,oldSeconds,seconds));if(changed||modeChanged){if(view.focused&&objects.has(selected))focus();else overview();}}
  timed('inspector',renderPanels);
  if(tick>=TICK_MAX)setPlaying(false);
  if(demo&&orbitPlaying&&!canAdvance())setOrbitPlaying(false);
  return true;
 }catch(e){setPlaying(false);setOrbitPlaying(false);$('connection').textContent='REQUEST FAILED';$('connection').classList.add('offline');error(String(e.message||e));if(data&&pendingScenario===null)$('scenario').value=data.summary.scenario;return false;}
 finally{busy=false;controls();if(queued){const next=queued;queued=null;next.resolve(requestNow(...next.args));}}
}
function createScene(){
 const host=$('viewport');const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,logarithmicDepthBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x050a13);renderer.outputColorSpace=THREE.SRGBColorSpace;host.prepend(renderer.domElement);
 const labelLayer=html('div',undefined,'scene-label-layer');labelLayer.setAttribute('aria-hidden','true');host.append(labelLayer);
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(48,1,.1,1500);camera.position.set(110,105,150);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=2;controls.maxDistance=500;
 scene.add(new THREE.AmbientLight(0xaabbd8,.18));const light=new THREE.PointLight(0xfff3dd,2.8,0,0);scene.add(light);
 const stars=new Float32Array(2400*3);let seed=481;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<stars.length;i+=3){const theta=rand()*Math.PI*2,z=rand()*2-1,r=450+rand()*250,k=Math.sqrt(1-z*z);stars[i]=r*k*Math.cos(theta);stars[i+1]=r*z;stars[i+2]=r*k*Math.sin(theta);}
 const sky=new THREE.BufferGeometry();sky.setAttribute('position',new THREE.BufferAttribute(stars,3));const starPoints=new THREE.Points(sky,new THREE.PointsMaterial({color:0xa9bfdc,size:.75,sizeAttenuation:true}));scene.add(starPoints);
 const group=new THREE.Group();scene.add(group);
 let lastWidth=0,lastHeight=0;
 const observer=new ResizeObserver(()=>{const w=host.clientWidth,h=Math.max(1,host.clientHeight);if(w===lastWidth&&h===lastHeight)return;lastWidth=w;lastHeight=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(view){view.dirty=true;view.labelsDirty=true;}});observer.observe(host);
 const ray=new THREE.Raycaster();let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(group.children,true).find(h=>{let o=h.object;while(o&&o!==group){if(o.userData.key)return true;o=o.parent;}return false;});if(hit){let o=hit.object;while(o&&!o.userData.key)o=o.parent;if(o)select(o.userData.key,true);}});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(view){view.contextLost=true;view.glFence=null;view.glError=renderer.getContext().CONTEXT_LOST_WEBGL;$('texture-status').dataset.glError=String(view.glError);}});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{if(view){view.contextLost=false;view.dirty=true;view.lastGlCheck=null;view.glPending=true;}});
 renderer.setAnimationLoop(now=>{if(view)renderFrame(now);});
 return {renderer,scene,camera,controls,group,labelLayer,labels:new Map(),focused:false,light,starPoints,paths:new Map(),scenario:null,budget:new RenderBudget(),gpu:gpuInfo(renderer),dirty:true,labelsDirty:true,materialKey:'',lastStats:0,transition:null,shaderErrors:0,glError:0,lastGlCheck:null,glChecks:0,glPending:false,glFence:null,contextLost:false};
}
function scaled(v){if(realScale)return v.multiplyScalar(1/149597870.7);const len=v.length();return len?v.multiplyScalar(13*Math.log1p(len/100000)/len):v;}
function visualRadius(b){if(realScale)return b.radius_km/149597870.7;return b.kind==='star'?5.8:Math.max(.75,Math.min(3.6,Math.pow(b.radius_km/6371,.45)*1.35));}
// Labels live in CSS pixels, never in the 3D scene. Project conservative
// geometry bounds so text can be placed outside silhouettes or hidden.
function registerLabel(root,name,radius=null){
 const key=root.userData.key,element=html('span',name,'scene-label');
 element.dataset.objectKey=key;
 const sphere=radius===null?new THREE.Box3().setFromObject(root).getBoundingSphere(new THREE.Sphere()):new THREE.Sphere(root.position.clone(),radius);
 view.labelLayer.append(element);
 view.labels.set(key,{element,sphere,width:0,height:0,placed:false,left:NaN,top:NaN,selected:false});
}
function projectedBounds(sphere,w,h,frustum){
 const camera=view.camera;
 const p=sphere.center.clone().applyMatrix4(camera.matrixWorldInverse);
 const r=sphere.radius,depth=-p.z;
 if(!frustum.intersectsSphere(sphere)||depth+r<=camera.near||depth-r>=camera.far)return null;
 // A camera inside or very close to a bounding sphere may see geometry
 // across the entire viewport. Suppress text rather than cover that object.
 if(depth-r<=camera.near)return {left:0,top:0,right:w,bottom:h};
 // Exact perspective extrema of a sphere entirely in front of the eye.
 // The previous cube projection overestimated its visible silhouette.
 const d2=depth*depth-r*r;
 const extrema=(axis,scale)=>{
  const half=r*Math.sqrt(d2+axis*axis);
  return [(axis*depth-half)/d2*scale,(axis*depth+half)/d2*scale];
 };
 const [x0,x1]=extrema(p.x,camera.projectionMatrix.elements[0]);
 const [y0,y1]=extrema(p.y,camera.projectionMatrix.elements[5]);
 const left=(x0+1)*w/2,right=(x1+1)*w/2,top=(1-y1)*h/2,bottom=(1-y0)*h/2;
 if(right<0||left>w||bottom<0||top>h)return null;
 return {left,top,right,bottom};
}
function intersects(a,b,gap=3){
 return a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
}
function updateLabels(){
 const layer=view.labelLayer,w=layer.clientWidth,h=layer.clientHeight;
 if(!w||!h)return;
 view.camera.updateMatrixWorld();
 const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(view.camera.projectionMatrix,view.camera.matrixWorldInverse));
 const projected=new Map(),occupied=[];
 for(const [key,item] of view.labels){
  const b=projectedBounds(item.sphere,w,h,frustum);
  if(b){projected.set(key,b);occupied.push(b);}
 }
 const layerRect=layer.getBoundingClientRect();
 for(const el of $('viewport').querySelectorAll('.overlay,.camera,.legend,#render-error:not([hidden])')){
  const b=el.getBoundingClientRect();
  occupied.push({left:b.left-layerRect.left,right:b.right-layerRect.left,top:b.top-layerRect.top,bottom:b.bottom-layerRect.top});
 }
 // The selected object is placed first; the others keep their labels in focus too (to find them in
 // real scale), wherever they fit clear of every disc and of the other labels.
 const keys=[...view.labels.keys()].sort((a,b)=>Number(b===selected)-Number(a===selected));
 // Read all label dimensions before any writes; label typography is constant.
 for(const item of view.labels.values()){if(!item.width||!item.height){item.width=item.element.offsetWidth;item.height=item.element.offsetHeight;}}
 const placements=new Map();
 for(const key of keys){
  const item=view.labels.get(key),b=projected.get(key);
  if(!b)continue;
  const {width,height}=item,gap=9;
  const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;
  const candidates=[
   [cx-width/2,b.top-height-gap],
   [cx-width/2,b.bottom+gap],
   [b.right+gap,cy-height/2],
   [b.left-width-gap,cy-height/2]
  ];
  // Try offsets along all four edges, nearest to the object first.
  for(const offset of [-1,1,-2,2,-3,3]){
   candidates.push([cx-width/2+offset*(width+6),b.top-height-gap],[cx-width/2+offset*(width+6),b.bottom+gap]);
   candidates.push([b.right+gap,cy-height/2+offset*(height+6)],[b.left-width-gap,cy-height/2+offset*(height+6)]);
  }
  // Let the focused probe label sit over a background planet, clear of the probe and UI.
  const obstacles=view.focused && key===selected && key===sabiaKey ? [b,...occupied.slice(projected.size)] : occupied;
  for(const [left,top] of candidates){
   const rect={left,top,right:left+width,bottom:top+height};
   if(left<4||top<4||rect.right>w-4||rect.bottom>h-4||obstacles.some(other=>intersects(rect,other)))continue;
   placements.set(key,{left,top});occupied.push(rect);break;
  }
 }
 // Write only actual changes, after all layout reads and placement decisions.
 for(const [key,item] of view.labels){const pos=placements.get(key),visible=!!pos,active=key===selected;
  if(active!==item.selected){item.element.classList.toggle('selected',active);item.selected=active;}
  if(visible!==item.placed){item.element.style.visibility=visible?'visible':'hidden';item.element.classList.toggle('placed',visible);item.placed=visible;}
  // whole pixels: sub-pixel drift while bodies move would rewrite every label every frame
  if(pos){const left=Math.round(pos.left),top=Math.round(pos.top);if(left!==item.left)item.element.style.left=(item.left=left)+'px';if(top!==item.top)item.element.style.top=(item.top=top)+'px';}
 }
}
function planetTexture(b){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const c=canvas.getContext('2d');const base=new THREE.Color(colors[b.name]||0x91a2b0);c.fillStyle=base.getStyle();c.fillRect(0,0,256,128);let seed=b.id;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};if(b.family==='gas_giant'||b.family==='ice_giant'){for(let y=0;y<128;y+=4){c.fillStyle=rand()>.5?'#ffffff':'#473c32';c.globalAlpha=.04+rand()*.18;c.fillRect(0,y,256,4);}}else{for(let i=0;i<240;i++){c.fillStyle=(b.name==='Earth'||b.name==='Nysa')?'#5d9164':rand()>.5?'#ffffff':'#302c2a';c.globalAlpha=.08+rand()*.24;c.beginPath();c.ellipse(rand()*256,rand()*128,2+rand()*13,1+rand()*6,rand()*6.28,0,Math.PI*2);c.fill();}}c.globalAlpha=1;const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;}
let geometryBuilds=0;
function disposeRoot(root){if(root.userData.probeModel){root.userData.deployment.seek(1);root.remove(root.userData.probeModel);}root.traverse(o=>{if(o.geometry&&!isSharedGeometry(o.geometry))o.geometry.dispose();if(o.material){for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.dispose();}});root.userData.fallback?.dispose();view.group.remove(root);}
function disposeGroup(){releaseHigh();for(const root of objects.values())disposeRoot(root);for(const line of view.paths.values())disposeRoot(line);view.paths.clear();objects.clear();view.labels.clear();view.labelLayer.replaceChildren();}
function setPath(key,points){
 let line=view.paths.get(key);
 if(!line){line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x29425e,transparent:true,opacity:.55}));view.group.add(line);view.paths.set(key,line);}
 else{let a=line.geometry.attributes.position;if(a.count!==points.length){line.geometry.dispose();line.geometry=new THREE.BufferGeometry().setFromPoints(points);}else{for(let i=0;i<points.length;i++)a.setXYZ(i,points[i].x,points[i].y,points[i].z);a.needsUpdate=true;}}
 line.geometry.computeBoundingSphere();
}
function refreshRendering(force=false){
 const roots=[...objects.values()],sun=roots.find(r=>r.userData.body?.kind==='star')?.position??new THREE.Vector3();
 view.light.position.copy(sun);
 const quality=$('render-quality').value,radar=$('venus-radar').checked;
 const key=[assetRevision(),selected,view.focused,quality,radar,view.scenario,geometryBuilds].join('|');
 const changed=key!==view.materialKey;
 if(changed||force){
  refreshBodies(roots,view.renderer,sun,selected,view.focused,quality,radar);
  view.materialKey=key;
  const sky=skyMap(view.renderer);
  if(sky&&data?.summary.scenario==='solar'){view.scene.background=sky;view.starPoints.visible=false;}
  else{view.scene.background=null;view.starPoints.visible=true;}
 }
 for(const root of roots)if(root.userData.body)setLod(root,view.camera,view.renderer.domElement.clientHeight,quality,view.focused&&root.userData.key===selected,view.budget.level);
}
function updateDiagnostics(now){
 const a=assetStatus(),chosen=objects.get(selected)?.userData,status=$('texture-status'),perf=$('render-diagnostics'),info=view.renderer.info,b=view.budget;
 const text=!a.ready?'Loading catalog':a.available===0?'Procedural fallback · install texture pack':a.loaded+' local maps · '+(a.failed?'decode errors: '+a.failed:'offline');
 if(status.textContent!==text)status.textContent=text;
 setData(status,{available:String(a.available),loaded:String(a.loaded),failed:String(a.failed),builds:String(geometryBuilds),lod:String(chosen?.lod??''),source:chosen?.source??'',high:a.high??'',textureBytes:String(a.bytes),gpuTextures:String(info.memory.textures),gpuGeometries:String(info.memory.geometries),drawCalls:String(info.render.calls),triangles:String(info.render.triangles),frameSamples:String(b.frames.length),meanFrameMs:String(b.mean),shaderErrors:String(view.shaderErrors),glError:String(view.glError)});
 setData(perf,{gpu:view.gpu.name,software:String(view.gpu.software),ratio:String(b.ratio),budget:String(b.level),drawFps:String(b.drawFps),cadenceFps:String(b.mean?1000/b.mean:0),draws:String(b.draws),triangles:String(info.render.triangles),calls:String(info.render.calls),variants:String(a.variants),textureLod:chosen?.textureLod??'',effects:String(chosen?.effects??0),interpolating:String(!!view.transition),spinAngle:String(chosen?.surface?.rotation.y??''),spinTarget:String(chosen?.spinTarget??''),objectRadius:String(view.labels.get(selected)?.sphere.radius??''),position:JSON.stringify(objects.get(selected)?.position.toArray()??[]),nativePosition:JSON.stringify(chosen?.nativePosition?.toArray()??[])});
 if(now-(view.perfTextAt??-1e9)>=500){view.perfTextAt=now;setText(perf,(view.gpu.software?'Software · ':'GPU · ')+view.gpu.name+' | '+b.drawFps.toFixed(1)+' drawn FPS · '+(b.mean?1000/b.mean:0).toFixed(1)+' frame cadence | scale '+b.ratio.toFixed(2)+'× | '+(a.bytes/1048576).toFixed(1)+' MiB maps | '+info.render.triangles+' tris · '+info.render.calls+' calls');}
}
function advanceInterpolation(now){
 const t=view?.transition;if(!t)return false;
 const alpha=Math.min(1,Math.max(0,(now-t.start)/t.duration)),prev=objects.get(selected)?.position.clone();
 // A body turns around the interpolated position of what it orbits (a chord would cut inside its
 // orbit line), parents first; a moon's orbit line follows its planet every frame.
 const place=(key,s)=>{const root=objects.get(key);if(!root)return;const parent=s.parent&&objects.get(s.parent);
  if(parent){const a=s.relFrom.clone().normalize(),turn=new THREE.Quaternion().slerpQuaternions(new THREE.Quaternion(),new THREE.Quaternion().setFromUnitVectors(a,s.relTo.clone().normalize()),alpha);root.position.copy(a.applyQuaternion(turn).multiplyScalar(s.relFrom.length()+(s.relTo.length()-s.relFrom.length())*alpha)).add(parent.position);}
  else root.position.lerpVectors(s.from,s.to,alpha);
  const d=root.userData;if(d.surface&&Number.isFinite(s.spinFrom)){d.surface.rotation.y=s.spinFrom+(s.spinTo-s.spinFrom)*alpha;if(d.clouds)d.clouds.rotation.y=d.surface.rotation.y;}view.labels.get(key).sphere.center.copy(root.position);};
 const done=new Set(),visit=key=>{if(done.has(key))return;done.add(key);const s=t.states.get(key);if(!s)return;if(s.parent)visit(s.parent);place(key,s);};
 for(const key of t.states.keys())visit(key);
 for(const line of view.paths.values()){const parent=line.userData.parentKey&&objects.get(line.userData.parentKey);if(parent)line.position.copy(parent.position);}
 if(view.focused&&prev&&objects.has(selected)){const delta=objects.get(selected).position.clone().sub(prev);view.controls.target.add(delta);view.camera.position.add(delta);}
 if(alpha>=1)view.transition=null;
 view.dirty=true;view.labelsDirty=true;return true;
}
// Poll a fence before submitting another frame, so getError is not queued
// behind that frame. A fence is not proof that getError itself is free.
function checkWebGL(now){
 const gl=view.renderer.getContext();
 if(view.contextLost)return;
 const drain=()=>{timed('webglErrorCheck',()=>{for(let i=0;i<32;i++){const code=gl.getError();if(!code){view.glPending=false;break;}view.glError=code;}});view.lastGlCheck=now;view.glChecks++;const d=$('texture-status').dataset;d.glError=String(view.glError);d.glChecks=String(view.glChecks);};
 if(strictWebGL){if(view.glPending)drain();return;}
 if(view.glFence){
  const state=timed('webglFencePoll',()=>gl.clientWaitSync(view.glFence,0,0));
  if(state===gl.TIMEOUT_EXPIRED)return;
  gl.deleteSync(view.glFence);view.glFence=null;
  if(state===gl.WAIT_FAILED){view.glError=gl.INVALID_OPERATION;}
  drain();return;
 }
 if(view.glPending&&(view.lastGlCheck===null||now-view.lastGlCheck>=1000)){
  view.glFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(view.glFence){gl.flush();}else{drain();}
 }
}
function renderFrame(now){
 if(!strictWebGL)checkWebGL(now);
 if(view.contextLost)return;
 const b=view.budget,quality=$('render-quality').value,adaptive=$('render-budget').value==='adaptive'&&quality!=='ultra';
 const moving=timed('interpolation',()=>advanceInterpolation(now)),cameraChanged=timed('camera',()=>view.controls.update());
 const key=[assetRevision(),selected,view.focused,quality,$('venus-radar').checked,view.scenario,geometryBuilds].join('|');
 if(key!==view.materialKey)view.dirty=true;
 const ratio=b.pixelRatio(quality,adaptive,devicePixelRatio);
 if(ratio!==b.ratio){b.ratio=ratio;view.renderer.setPixelRatio(ratio);view.dirty=true;}
 const draw=view.dirty||cameraChanged||moving;
 if(draw){timed('lodAndMaterials',refreshRendering);timed('webglSubmit',()=>view.renderer.render(view.scene,view.camera));view.dirty=false;
  view.shaderErrors=Math.max(view.shaderErrors,(view.renderer.info.programs??[]).filter(p=>p.diagnostics?.runnable===false).length);
  view.glPending=true;
  if(strictWebGL)checkWebGL(now);
 }
 if(view.labelsDirty||cameraChanged||moving){timed('labels',updateLabels);view.labelsDirty=false;}
 const oldLevel=b.level;b.sample(now,draw,adaptive);if(oldLevel!==b.level)view.dirty=true;
 if(now-view.lastStats>=500||view.lastStats===0){view.lastStats=now;timed('diagnostics',()=>updateDiagnostics(now));}
}
const sabia = {id:'sabia-1', name:'Sabiá-1'};
const sabiaKey = 'v' + sabia.id;
const cruiseEpoch = 852033600; // 2027-01-01 00:00 TDB, seconds from J2000
const touring = () => $('probe-flight').value === 'tour';
const tourTime = () => scientific ? orbitSeconds : cruiseEpoch+(orbitSeconds??0);
const sailing = () => $('probe-flight').value === 'sail';
const sailEpoch = demo?.epoch ?? cruiseEpoch;
const contactsEnabled = () => $('sail-operations').value === 'scheduled';
const newSailState = () => sailOrbit(Number($('sail-angle').value));
let sailState = newSailState();
const sailElapsed = () => scientific ? Math.max(0,orbitSeconds-sailEpoch) : orbitSeconds ?? 0;
// The first interplanetary waypoint is departure after the separation sequence.
const separationEpoch = cruiseEpoch-deploymentSeconds;
const probeSpan = () => touring() ? deployedSpan(tourTime()-separationEpoch) : sailing() ? deployedSpan(sailElapsed()) : 1;
const cruiseSpeed = 17;
let probeModel;
// Graphic units are schematic. In real scale the exported glTF uses metres.
function probeRadius(model){
 return realScale ? (model?.userData.radiusMetres ?? 8)/(1000*auKm) : .12;
}
function cruiseElapsed() {
 return scientific ? Math.max(0, orbitSeconds - cruiseEpoch) : (orbitSeconds ?? 0);
}
function probeDistanceKm() {
 return 5 * auKm + cruiseSpeed * cruiseElapsed();
}
// Work in physical coordinates before the graphic view compresses distances.
function pointingState(state,epoch=sailEpoch) {
 const elapsed = scientific ? Math.max(0,orbitSeconds-epoch) : orbitSeconds??0;
 const position = new THREE.Vector3(state.x,state.z??0,-state.y);
 const earth = data.orbital?.states.find(body=>body.id===103);
 const toEarth = vec(earth || referenceEarth(epoch+elapsed)).sub(position);
 const range = toEarth.length();
 const preview = scientific && orbitSeconds<epoch;
 const cycle = radioCycle(elapsed,touring() || contactsEnabled());
 return {sun:position.negate().normalize(), earth:toEarth.normalize(), range,
  tracking:cycle.contact && !preview && range>0, preview, cycle};
}
function pointEquipment(root) {
 const joints = root.userData.joints;
 if (!joints) return;
 const state = root.userData.pointing;
 const inverse = root.quaternion.clone().invert();
 const up = new THREE.Vector3(0,1,0);
 for (const [name,joint] of Object.entries(joints)) {
  const direction = name==='RadioPivot' ? (state?.tracking && state.earth) : state?.sun;
  if (direction) joint.quaternion.setFromUnitVectors(up,direction.clone().applyQuaternion(inverse));
  else joint.quaternion.identity();
 }
}
function updateProbe() {
 let root = objects.get(sabiaKey);
 if (!root) {
  root = new THREE.Group();
  root.userData.key = sabiaKey;
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({color:0x65d8d5}));
  root.add(marker);
  objects.set(sabiaKey, root);
  view.group.add(root);
  registerLabel(root, sabia.name, probeRadius());
  const label=view.labels.get(sabiaKey).element;
  label.style.pointerEvents='auto';
  label.style.cursor='pointer';
  label.onclick=()=>select(sabiaKey,true);
  probeModel ??= new GLTFLoader().loadAsync('./sabia-1.glb').then(({scene}) => {
   scene.traverse(part => {
    if (part.isMesh && part.material.emissive) {
     part.material.emissive.copy(part.material.color);
     part.material.emissiveIntensity = 0.35;
    }
   });
   const bounds = new THREE.Box3().setFromObject(scene).getBoundingSphere(new THREE.Sphere());
   scene.userData.radiusMetres=bounds.radius;
   scene.position.copy(bounds.center).multiplyScalar(-1 / bounds.radius);
   scene.scale.setScalar(1 / bounds.radius);
   return scene;
  });
  probeModel.then(model => {
   if (objects.get(sabiaKey) !== root) return;
   root.add(model);
   marker.visible = false;
   root.userData.probeModel = model;
   const radius=probeRadius(model);
   root.scale.setScalar(radius);
   view.labels.get(sabiaKey).sphere.radius=radius;
   if(view.focused && selected===sabiaKey)focus();
   root.userData.joints = Object.fromEntries(['RadioPivot','PortSolarPivot','StarboardSolarPivot'].map(name=>[name,model.getObjectByName(name)]));
   pointEquipment(root);
   root.userData.deployment = sailDeployment(model, () => { view.dirty = true; });
   root.userData.deployment.seek(probeSpan());
   if (demo && root.userData.playOnLoad && sailing()) root.userData.deployment.play();
   root.userData.source = 'Sabiá-1 · deployed glTF';
   view.dirty = true;
  }).catch(() => { probeModel = null; });
 }
 // The label provides the selection target at interplanetary distances.
 root.userData.deployment?.seek(probeSpan());
 const radius = probeRadius(root.userData.probeModel);
 root.scale.setScalar(radius);
 if (touring()) {
  const state = tourState(tourTime());
  root.position.copy(scaled(new THREE.Vector3(state.x,state.z,-state.y)));
  root.userData.pointing = pointingState(state,cruiseEpoch);
  root.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),root.userData.pointing.sun);
 } else if (sailing()) {
  const state = sailState(sailElapsed());
  root.position.copy(scaled(new THREE.Vector3(state.x, 0, -state.y)));
  root.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-state.normalX,0,state.normalY));
  root.userData.pointing = pointingState(state);
 } else {
  root.userData.pointing = null;
  root.position.copy(scaled(new THREE.Vector3(probeDistanceKm(), 0, 0)));
  root.quaternion.identity();
 }
 pointEquipment(root);
 // In the schematic lineup the inflated Jupiter can cover the probe at 5 AU.
 // Lift only the graphic marker above overlapping bodies in that view.
 if (!realScale && (!scientific || touring())) {
  for (const body of data.bodies) {
   const bounds = view.labels.get('b' + body.id).sphere;
   const clearance = bounds.radius + radius + 1;
   const dx = root.position.x - bounds.center.x;
   const dz = root.position.z - bounds.center.z;
   const riseSquared = clearance ** 2 - dx ** 2 - dz ** 2;
   if (riseSquared > 0) root.position.y = Math.max(root.position.y, bounds.center.y + Math.sqrt(riseSquared));
  }
 }
 const sphere = view.labels.get(sabiaKey).sphere;
 sphere.center.copy(root.position);
 sphere.radius = radius;
}
function updateScene(smooth=false,oldSeconds=orbitSeconds,newSeconds=orbitSeconds){
 const previous=objects.get(selected)?.position.clone(),starts=new Map();
 if(smooth){for(const [key,r] of objects)starts.set(key,{from:r.position.clone(),spinFrom:r.userData.surface?.rotation.y});}
 view.transition=null;
 if(view.scenario!==data.summary.scenario){disposeGroup();view.scenario=data.summary.scenario;}
 const positions=new Map(),bodyMap=new Map(data.bodies.map(b=>[b.id,b])),orbitMap=new Map((data.orbital?.states??[]).map(b=>[b.id,b])),pathMap=new Map((data.orbital?.paths??[]).map(p=>[p.id,p.points])),live=new Set(),livePaths=new Set();
 const localMoon=(b,delta)=>realScale?delta.multiplyScalar(1/149597870.7):delta.length()?delta.multiplyScalar((visualRadius(bodyMap.get(b.primary))+2.4)/b.orbit_km):new THREE.Vector3(0,0,3);
 for(const b of data.bodies){
  const o=orbitMap.get(b.id),key='b'+b.id;let p=scaled(vec(o??b));
  if(b.kind==='moon'&&positions.has(b.primary)){const parent=bodyMap.get(b.primary),delta=vec(o??b).sub(vec(orbitMap.get(parent.id)??parent));p=positions.get(b.primary).clone().add(o?localMoon(b,delta):delta.length()?delta.normalize().multiplyScalar(visualRadius(parent)+2.4):new THREE.Vector3(0,0,3));}positions.set(b.id,p);
  const radius=visualRadius(b);let root=objects.get(key);
  if(!root){root=createBody(b,planetTexture(b));root.userData.key=key;view.group.add(root);objects.set(key,root);registerLabel(root,b.name,b.name==='Saturn'?radius*2.05:radius);geometryBuilds++;}
  live.add(key);root.position.copy(p);root.scale.setScalar(radius);root.userData.radius=radius;
  // what it orbits: playback turns it around that body (planets around the star, moons around planets)
  root.userData.parentKey=b.primary&&positions.has(b.primary)?'b'+b.primary:null;
  // IAU frame when the native state has one: local x = equator node, local y = north pole; the spin
  // below turns the prime meridian eastward from the node. Otherwise a schematic tilt about x.
  const d=root.userData;
  if(o&&Number.isFinite(o.pole_x)){const node=vec({x_km:o.node_x,y_km:o.node_y,z_km:o.node_z}),pole=vec({x_km:o.pole_x,y_km:o.pole_y,z_km:o.pole_z});d.axial.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(node,pole,new THREE.Vector3().crossVectors(node,pole)));}
  else d.axial.rotation.set(o?-o.tilt_rad:0,0,0);
  const phase=o?o.spin_rad:0,period=o?.spin_period_seconds??0;
  // Keep the native endpoint modulo 2π, but recover the complete signed turns
  // from the elapsed native seconds. Obliquity already represents retrograde.
  let target=phase;
  if(o&&period!==0&&Number.isFinite(d.spinTarget)&&oldSeconds!==null&&newSeconds!==null&&(smooth||oldSeconds===newSeconds)){const expected=d.spinTarget+(newSeconds-oldSeconds)*2*Math.PI/period;target=phase+Math.round((expected-phase)/(2*Math.PI))*2*Math.PI;}
  d.spinTarget=target;d.surface.rotation.y=target;
  if(d.clouds)d.clouds.rotation.y=d.surface.rotation.y;
  if(d.ring)d.ring.rotation.x=-Math.PI/2+(o?0:.2);
  const sphere=view.labels.get(key).sphere;sphere.center.copy(p);sphere.radius=b.name==='Saturn'?radius*2.05:radius;
  if(o&&pathMap.has(b.id)){const parent=orbitMap.get(b.primary),center=positions.get(b.primary);if(parent&&center){const moon=b.kind==='moon',pts=pathMap.get(b.id).map(q=>moon?localMoon(b,vec(q)):scaled(vec(q).add(vec(parent))));setPath(key,pts);const line=view.paths.get(key);line.position.copy(moon?center:new THREE.Vector3());line.userData.parentKey=moon?'b'+b.primary:null;livePaths.add(key);}}
  else if(b.kind==='planet'&&p.length()>0){const pts=Array.from({length:129},(_,i)=>{const a=i/128*Math.PI*2;return new THREE.Vector3(Math.cos(a)*p.length(),0,Math.sin(a)*p.length());});setPath(key,pts);livePaths.add(key);}
 }
 if(data.summary.scenario==='solar'){
  updateProbe();
  live.add(sabiaKey);
  if(touring()){
   const end = Math.max(outboundPreview,tourTime());
   const key = ['tour',realScale,end].join('/');
   if(view.paths.get(sabiaKey)?.userData.sample !== key){
    const points=[];
    const epochs=[...tourStops.map(stop=>stop.epoch),end];
    for(let leg=1;leg<epochs.length;leg++){
     for(let n=leg===1?0:1;n<=64;n++){
      const state=tourState(epochs[leg-1]+(epochs[leg]-epochs[leg-1])*n/64);
      points.push(scaled(new THREE.Vector3(state.x,state.z,-state.y)));
     }
    }
    setPath(sabiaKey,points);
    const line=view.paths.get(sabiaKey);
    line.material.color.setHex(0x4dbeb6);
    line.userData.sample=key;
   }
   livePaths.add(sabiaKey);
  } else if(sailing()){
   const week = Math.floor(sailElapsed() / 604800);
   const pathKey = [week,realScale,$('sail-angle').value].join('/');
   if(view.paths.get(sabiaKey)?.userData.sample !== pathKey){
    const points = Array.from({length:53}, (_,i) => {
     const state = sailState((week+i)*604800);
     return scaled(new THREE.Vector3(state.x,0,-state.y));
    });
    setPath(sabiaKey,points);
    const line = view.paths.get(sabiaKey);
    line.material.color.setHex(0x4dbeb6);
    line.userData.sample = pathKey;
   }
   livePaths.add(sabiaKey);
  }
 }
 for(const v of (realScale?[]:data.vehicles)){
  const t=data.telemetry.find(t=>t.vehicle===v.id);if(!t)continue;const key='v'+v.id;let root=objects.get(key);
  const actual=vec(t);let anchor=vehicleAnchors.get(key);
  if(!anchor){const nearest=data.bodies.reduce((a,b)=>!a||vec(b).distanceTo(actual)<vec(a).distanceTo(actual)?b:a,null);anchor={body:nearest?.id,origin:actual.clone(),offset:nearest?actual.clone().sub(vec(nearest)):new THREE.Vector3()};vehicleAnchors.set(key,anchor);}
  let p=scaled(actual.clone());const parent=bodyMap.get(anchor.body);
  if(parent&&positions.has(anchor.body)){const initial=anchor.offset.clone();p=positions.get(anchor.body).clone().add(new THREE.Vector3(0,visualRadius(parent)+2.2,0));if(initial.length())p.add(initial.normalize().multiplyScalar(.7));const delta=actual.clone().sub(anchor.origin),km=delta.length();if(km)p.add(delta.multiplyScalar(1.8*Math.log1p(km)/km));}
  // Graphic marker: fixed operational reference anchor, log-compressed native displacement.
  // Never present this as an astronomical spacecraft trajectory.
  if(!root){root=new THREE.Group();root.userData.key=key;root.position.copy(p);
 const mat=new THREE.MeshStandardMaterial({color:0xc5e1ef,metalness:.35,roughness:.4});if(v.kind==='rover'){root.add(new THREE.Mesh(new THREE.BoxGeometry(1.3,.55,.95),mat));const cab=new THREE.Mesh(new THREE.BoxGeometry(.48,.45,.65),new THREE.MeshStandardMaterial({color:0x5ea9bb}));cab.position.y=.48;root.add(cab);for(const x of [-.42,.42])for(const z of [-.55,.55]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.2,16),new THREE.MeshStandardMaterial({color:0x4c5865}));wheel.rotation.x=Math.PI/2;wheel.position.set(x,-.3,z);root.add(wheel);}}else{const ship=new THREE.Mesh(new THREE.ConeGeometry(.5,1.8,6),mat);ship.rotation.z=-Math.PI/2;root.add(ship);const wing=new THREE.Mesh(new THREE.BoxGeometry(.65,.12,1.8),new THREE.MeshStandardMaterial({color:0x338eaa}));root.add(wing);}
   view.group.add(root);objects.set(key,root);registerLabel(root,v.name);geometryBuilds++;
  }
  live.add(key);root.userData.anchor=anchor;root.userData.nativePosition=actual.clone();root.position.copy(p);view.labels.get(key).sphere.center.copy(p);
 }
 for(const [key,root] of objects)if(!live.has(key)){disposeRoot(root);objects.delete(key);view.labels.get(key).element.remove();view.labels.delete(key);}
 for(const [key,line] of view.paths)if(!livePaths.has(key)){disposeRoot(line);view.paths.delete(key);}
 if(smooth&&starts.size){const states=new Map();for(const [key,s] of starts){const root=objects.get(key);if(!root)continue;s.to=root.position.clone();s.spinTo=root.userData.surface?.rotation.y;root.position.copy(s.from);if(Number.isFinite(s.spinFrom)){root.userData.surface.rotation.y=s.spinFrom;if(root.userData.clouds)root.userData.clouds.rotation.y=s.spinFrom;}view.labels.get(key).sphere.center.copy(root.position);states.set(key,s);}for(const [key,s] of states){const parentKey=objects.get(key)?.userData.parentKey,ps=parentKey&&states.get(parentKey);if(ps){s.parent=parentKey;s.relFrom=s.from.clone().sub(ps.from);s.relTo=s.to.clone().sub(ps.to);}}for(const line of view.paths.values()){const parent=line.userData.parentKey&&objects.get(line.userData.parentKey);if(parent)line.position.copy(parent.position);}view.transition={start:performance.now(),duration:liveClock||Number($('orbit-rate').value)===1?900:220,states};}
 else if(view.focused&&previous&&objects.has(selected)){const delta=objects.get(selected).position.clone().sub(previous);view.controls.target.add(delta);view.camera.position.add(delta);}
 view.dirty=true;view.labelsDirty=true;
}
function overview(){if(!view)return;view.dirty=true;view.labelsDirty=true;view.focused=false;view.camera.near=realScale?0.000001:.1;view.camera.updateProjectionMatrix();view.controls.minDistance=realScale?0.000002:2;if(data?.orbital){const extent=Math.max(12,...[...objects.values()].map(o=>o.position.length()+5));view.controls.target.set(0,0,0);view.camera.position.set(extent*.9,extent*1.2,extent*2.7);}else{view.controls.target.set(65,0,0);view.camera.position.set(125,120,170);}view.controls.update();}
function focus(){if(!view||!objects.has(selected))return;view.dirty=true;view.labelsDirty=true;view.focused=true;const o=objects.get(selected);view.controls.target.copy(o.position);if(realScale||selected===sabiaKey){const r=view.labels.get(selected).sphere.radius;view.camera.near=r/30;view.controls.minDistance=r*1.5;view.camera.position.copy(o.position).add(new THREE.Vector3(9,7,12).normalize().multiplyScalar(r*5));}else{view.camera.near=.1;view.controls.minDistance=2;view.camera.position.copy(o.position).add(new THREE.Vector3(9,7,12));}view.camera.updateProjectionMatrix();view.controls.update();}
function select(key,move=false){selected=key;if(view){view.dirty=true;view.labelsDirty=true;}renderPanels();if(move)focus();}
function itemList(id,items,prefix){const host=$(id);host.replaceChildren();for(const item of items){const key=prefix+item.id;const b=html('button',undefined,key===selected?'active':'');b.type='button';b.setAttribute('aria-pressed',String(key===selected));const dot=html('span',undefined,'object-dot');dot.style.setProperty('--dot',prefix==='v'?'#65d8d5':'#'+(colors[item.name]||0x91a2b0).toString(16).padStart(6,'0'));b.append(dot,html('span',item.name));b.addEventListener('click',()=>select(key,true));host.append(b);}}
// The body-pair selector survives re-renders of the same body (playback refreshes the inspector up to
// 4 times a second): rebuilding it would close its open list and reset the choice.
let distanceTarget=null;
function distanceBox(b){let box=$('distance-box');if(!box){box=html('div');box.id='distance-box';box.style.display='contents';box.dataset.body=String(b.id);const s=html('select');s.id='distance-target';s.setAttribute('aria-label','Distance to body');for(const t of data.bodies.filter(t=>t.id!==b.id)){const o=html('option',t.name);o.value=String(t.id);s.append(o);}if([...s.options].some(o=>o.value===distanceTarget))s.value=distanceTarget;s.onchange=()=>{distanceTarget=s.value;showDistance();};box.append(html('small','DISTANCE TO BODY'),s,html('strong'));$('detail').append(box);}showDistance();return box;}
function showDistance(){const box=$('distance-box');if(!box||!data?.orbital?.distances)return;const a=Number(box.dataset.body),id=Number($('distance-target').value);const pair=data.orbital.distances.find(p=>p.from_id===Math.min(id,a)&&p.to_id===Math.max(id,a));setText(box.lastChild,pair?fmt(pair.distance_km)+' km':'—');}
function setText(el,value){if(el.textContent!==String(value))el.textContent=value;}
function setData(el,values){for(const [k,v] of Object.entries(values))if(el.dataset[k]!==v)el.dataset[k]=v;}
function metric(host,key,value){host.push([key,value]);}
function syncMetrics(host,rows){const existing=new Map([...host.children].filter(c=>c.classList.contains('metric')).map(c=>[c.dataset.metric,c]));let cursor=host.firstElementChild;for(const entry of rows){let row;if(entry instanceof Element){row=entry;}else{const [key,value]=entry;row=existing.get(key);if(!row){row=html('div',undefined,'metric');row.dataset.metric=key;row.append(html('span',key),html('strong'));}setText(row.lastElementChild,value);}if(row!==cursor)host.insertBefore(row,cursor);cursor=row.nextElementSibling;}while(cursor){const next=cursor.nextElementSibling;cursor.remove();cursor=next;}}
let listKey='',missionKey='';
function renderPanels(){if(!data)return;if(!selected)selected='b'+data.bodies[0]?.id;const nextListKey=[data.summary.scenario,selected,...data.bodies.map(b=>b.id+':'+b.name),...data.vehicles.map(v=>v.id+':'+v.name)].join('|');if(nextListKey!==listKey){itemList('catalog',data.bodies,'b');itemList('fleet',data.summary.scenario==='solar'?[...data.vehicles,sabia]:data.vehicles,'v');listKey=nextListKey;}const b=data.bodies.find(b=>'b'+b.id===selected),v=data.vehicles.find(v=>'v'+v.id===selected);const detail=$('detail'),host=[];const box=$('distance-box');if(box&&(!scientific||box.dataset.body!==String(b?.id)))box.remove();setText($('selected-name'),b?.name||v?.name||(selected===sabiaKey?sabia.name:'Select an object'));
 if(b){const orbital=data.orbital?.states.find(o=>o.id===b.id);if(scientific&&orbital){const before=[];for(const [k,val] of [['Source',orbital.source],['Solar distance',fmt(orbital.sun_distance_km)+' km'],['Primary distance',fmt(orbital.primary_distance_km)+' km'],['Orbital speed',fmt(orbital.speed_km_s)+' km/s'],['Vx',fmt(orbital.vx_km_s)+' km/s'],['Vy',fmt(orbital.vy_km_s)+' km/s'],['Vz',fmt(orbital.vz_km_s)+' km/s'],['Semimajor axis',fmt(orbital.a_km)+' km'],['Ascending node',fmt(orbital.node_deg)+'°'],['Perihelion argument',fmt(orbital.argument_deg)+'°'],['Mean anomaly',fmt(orbital.mean_deg)+'°']])metric(before,k,val);host.push(...before,distanceBox(b));}if(orbital){for(const [k,val] of [['Orbital X',fmt(orbital.x_km)+' km'],['Orbital Y',fmt(orbital.y_km)+' km'],['Orbital Z',fmt(orbital.z_km)+' km'],['Eccentricity',fmt(orbital.eccentricity)],['Inclination',fmt(orbital.inclination_deg)+'°'],['Axial tilt',fmt(orbital.obliquity_deg)+'°'],['Spin angle',fmt(orbital.spin_rad)+' rad']])metric(host,k,val);}for(const [k,val] of [['Class',b.kind+' / '+b.family],['Radius',fmt(b.radius_km)+' km'],['Mass',sci(b.mass_kg)+' kg'],['Gravity',fmt(b.gravity_mps2)+' m/s²'],['Temperature',fmt(b.temperature_k)+' K'],['Orbit radius',fmt(b.orbit_km)+' km'],['Period',fmt(b.period_days)+' days'],['X',fmt(b.x_km)+' km'],['Y',fmt(b.y_km)+' km'],['Z',fmt(b.z_km)+' km']])metric(host,k,val);}
 if(v){const t=data.telemetry.find(t=>t.vehicle===v.id);metric(host,'Class',v.kind);if(t){for(const [k,val] of [['Mode',t.mode],['Energy',fmt(t.energy_j)+' / '+fmt(v.capacity_j)+' J'],['Battery',fmt(t.battery_j)+' J'],['Fuel',fmt(t.fuel_g)+' g'],['Speed',fmt(t.speed_km_s)+' km/s'],['Movement ticks',fmt(t.ticks)],['X',fmt(t.x_km)+' km'],['Y',fmt(t.y_km)+' km'],['Z',fmt(t.z_km)+' km']])metric(host,k,val);const bar=detail.querySelector('.bar')??html('div',undefined,'bar');const fill=bar.firstElementChild??html('i');fill.style.width=Math.max(0,Math.min(100,100*t.energy_j/Math.max(1,v.capacity_j)))+'%';if(!fill.parentNode)bar.append(fill);host.push(bar);}}
 $('sail-controls').hidden = selected !== sabiaKey;
 $('sail-steering').hidden = !sailing();
 $('tour-navigation').hidden = !touring();
 if(selected===sabiaKey){
  $('sail-contact').hidden = !(touring() || (sailing() && contactsEnabled()));
  const nextPass = nextContactEpoch();
  $('sail-contact').disabled = nextPass > SCI_MAX || (!!demo && !Object.hasOwn(demo.orbits,String(nextPass)));
  metric(host,'Class',touring()?'Outer Solar System probe':sailing()?'Solar sail demonstrator':'Deep-space reference cruise');
  if (touring()) {
   const state=tourState(tourTime()), r=Math.hypot(state.x,state.y,state.z);
   const pointing=pointingState(state,cruiseEpoch);
   metric(host,'Trajectory','Concept tour · Earth → Mars → Jupiter → Saturn');
   metric(host,'Flight model','Interpolated encounters · gravity assists unverified');
   const time=tourTime(), span=probeSpan();
   metric(host,'Mission phase',time<separationEpoch?'Pre-separation preview':time<cruiseEpoch?'Separation and deployment':state.leg);
   metric(host,'Solar sail',span===1?'Fully deployed · 80 m²':time<separationEpoch?'Stowed before separation':'Opening · '+Math.round(100*span)+'% span');
   metric(host,'Solar distance',fmt(r/auKm)+' AU');
   metric(host,'Height above ecliptic',(state.z/auKm).toFixed(4)+' AU');
   metric(host,'Outbound direction','30° north after Saturn · assumed');
   metric(host,'Solar arrays','Sun tracking · '+Math.round(1361*1.2*.30*(auKm/r)**2)+' W ideal');
   metric(host,'X-band antenna',pointing.tracking?'Earth pointing · command receiver listening':'Parked · outside listening window');
   if (scientific && !pointing.preview) {
    const forecast=uplinkForecast(time-cruiseEpoch,pointing.range);
    metric(host,'One-way light time',fmt(pointing.range/299792.458/60)+' min');
    metric(host,'Earth command forecast',forecast.groundWait>0?'Queue on Earth · send in '+fmt(forecast.groundWait/60)+' min':'Send now · arrival within listening window');
    metric(host,'Expected onboard reception','In '+fmt(forecast.receiveAfter/60)+' min');
   }
  } else if (sailing()) {
   const state = sailState(sailElapsed());
   metric(host,'Trajectory',scientific && orbitSeconds < sailEpoch ? 'Solar sail · deployment preview' : 'Solar sail · heliocentric');
   const pointing = pointingState(state);
   const {cycle,range} = pointing;
   metric(host,'Sail steering',$('sail-angle').value+'° from solar radial');
   metric(host,'Solar arrays','Sun tracking · 1.20 m²');
   metric(host,'Ideal photovoltaic output',Math.round(1361 * 1.2 * .30 * (auKm/state.r)**2)+' W');
   metric(host,'X-band antenna',pointing.tracking?'Earth pointing · contact open':'Parked · radio idle');
   if (!pointing.preview) {
    metric(host,'Science downlink',cycle.contact ? (cycle.queued?'Sending stored data':'Buffer empty') : 'Collecting data onboard');
    metric(host,'Onboard buffer',fmt(cycle.queued)+' bytes');
    metric(host,'Transmitted',fmt(cycle.sent)+' bytes');
    metric(host,'Earth range',fmt(range/auKm)+' AU');
    metric(host,'One-way light time',fmt(range/299792.458)+' s');
   }
   const span = deployedSpan(sailElapsed());
   metric(host,'Sail opening',Math.min(sailElapsed(),deploymentSeconds)+' / '+deploymentSeconds+' s');
   metric(host,'Exposed sail area',fmt(80*span*span)+' m²');
   metric(host,'Time since deployment',fmt(sailElapsed()/86400)+' days');
   metric(host,'Solar distance',(state.r/auKm).toFixed(6)+' AU');
   metric(host,'Heliocentric speed',state.speed.toFixed(6)+' km/s');
   metric(host,'Sail acceleration',(state.acceleration*1e9).toFixed(3)+' µm/s²');
  } else {
  metric(host,'Trajectory',scientific && orbitSeconds < cruiseEpoch ? 'Cruise start preview · 1 Jan 2027 TDB' : 'Synthetic radial cruise · ecliptic +X');
  metric(host,'Solar distance',fmt(probeDistanceKm()/auKm)+' AU');
  metric(host,'Cruise speed',cruiseSpeed+' km/s');
  }
  metric(host,'Display',realScale?'Physical spacecraft dimensions':'Small schematic marker');
 }
 syncMetrics(detail,host);
 const nextMissionKey=data.summary.scenario+':'+data.summary.tick;
 if(nextMissionKey===missionKey)return;missionKey=nextMissionKey;
 const name=id=>data.bodies.find(b=>b.id===id)?.name||data.vehicles.find(v=>v.id===id)?.name||String(id);
 $('missions').replaceChildren();for(const m of data.missions){const row=html('div',undefined,'mission');row.append(html('strong',name(m.actor)+' → '+name(m.target)),html('small',m.completed_tick>0?'COMPLETE · TICK '+m.completed_tick:'PENDING',m.completed_tick>0?'complete':'pending'));$('missions').append(row);}
 $('events').replaceChildren();for(const e of [...data.events].reverse()){const tr=html('tr');for(const val of [e.tick,name(e.actor),e.kind,e.subject?name(e.subject):'—'])tr.append(html('td',String(val)));tr.append(html('td',e.accepted?'ACCEPTED':'REJECTED',e.accepted?'complete':'pending'));$('events').append(tr);}$('event-count').textContent=data.events.length+' EVENTS';
}
// A scenario chosen while a playback request is in flight is applied when that request ends.
$('scenario').addEventListener('change',()=>{setPlaying(false);setOrbitPlaying(false);pendingScenario=$('scenario').value;const apply=()=>{if(busy){setTimeout(apply,50);return;}const next=pendingScenario;pendingScenario=null;if(next!==null){dateEdited=false;if(next==='solar'&&(demo||nowValid()))request(next,0,currentEpoch(),true);else request(next,0,null,false);}};apply();});$('reset').onclick=()=>{setPlaying(false);if(data)request(data.summary.scenario,0);};$('step').onclick=()=>{setPlaying(false);if(data)request(data.summary.scenario,data.summary.tick+1);};$('play').onclick=()=>setPlaying(!playing);$('speed').onchange=()=>{if(playing)schedule();};$('jump').onclick=()=>{setPlaying(false);const n=$('horizon').valueAsNumber;if(!Number.isInteger(n)||n<0||n>TICK_MAX){error('Tick must be an integer in 0..'+TICK_MAX+'.');return;}if(data)request(data.summary.scenario,n);};$('overview').onclick=overview;$('focus').onclick=focus;
$('orbit-play').onclick=()=>setOrbitPlaying(!orbitPlaying);$('orbit-rate').onchange=()=>{deploymentPlayback=null;if(liveClock){liveClock=false;setOrbitPlaying(true);}else if(orbitPlaying)scheduleOrbit();};$('orbit-step').onclick=()=>{setOrbitPlaying(false);if(data)request(data.summary.scenario,data.summary.tick,Math.min(orbitLimit(),(orbitSeconds??0)+Number($('orbit-rate').value)),scientific,true);};$('orbit-reset').onclick=()=>{setOrbitPlaying(false);if(data)request(data.summary.scenario,data.summary.tick,null);};
$('astro-date').addEventListener('input',()=>{dateEdited=true;});$('astro-date').addEventListener('change',()=>{dateEdited=true;});
$('science-apply').onclick=()=>{setOrbitPlaying(false);if(!data||data.summary.scenario!=='solar')return;const seconds=(Date.parse($('astro-date').value+'Z')-J2000_MS)/1000;if(!Number.isInteger(seconds)||seconds<SCI_MIN||seconds>SCI_MAX){error('Select a TDB date in 1800–2050.');return;}dateEdited=false;request('solar',data.summary.tick,seconds,true);};
$('science-j2000').onclick=()=>{setOrbitPlaying(false);dateEdited=false;if(data?.summary.scenario==='solar')request('solar',data.summary.tick,0,true);};
async function currentDate(live){setOrbitPlaying(false);dateEdited=false;if(!data||data.summary.scenario!=='solar'||busy)return;if(!demo&&!nowValid()){error('Current date is outside the JPL model interval.');return;}const generation=orbitGeneration;if(await request('solar',data.summary.tick,currentEpoch(),true)){if(live&&generation===orbitGeneration&&pendingScenario===null&&data?.summary.scenario==='solar'){liveClock=true;$('orbit-rate').value='1';setOrbitPlaying(true);}}}
$('science-now').onclick=()=>currentDate(false);$('science-live').onclick=()=>{if(liveClock)setOrbitPlaying(false);else currentDate(true);};
$('display-scale').onchange=()=>{if(!scientific||!view)return;realScale=$('display-scale').value==='real';updateScene();if(view.focused&&objects.has(selected))focus();else overview();};
for(const id of ['render-quality','render-budget','venus-radar'])$(id).addEventListener('change',()=>{if(view)view.dirty=true;});
function redrawProbe() {
 if(view) updateScene();
 renderPanels();
}
$('probe-flight').onchange = () => {setOrbitPlaying(false);redrawProbe();};
const tourEpochs=[...tourStops.map(stop=>stop.epoch),outboundPreview];
for(const [i,name] of [...tourStops.map(stop=>stop.name),'Outbound · 2042'].entries()){
 const button=html('button',name);
 button.type='button';
 button.disabled=!!demo && !Object.hasOwn(demo.orbits,String(tourEpochs[i]));
 button.onclick=()=>{setOrbitPlaying(false);dateEdited=false;request('solar',data.summary.tick,tourEpochs[i],true);};
 $('tour-navigation').append(button);
}
$('sail-operations').onchange = redrawProbe;
$('sail-angle').onchange = () => {
 sailState = newSailState();
 redrawProbe();
};
function nextContactEpoch() {
 const seconds = touring() ? Math.max(0,tourTime()-cruiseEpoch) : sailElapsed();
 const nextDay = Math.floor(seconds/86400) + Number(seconds%86400>=contactStart);
 return (touring()?cruiseEpoch:sailEpoch) + nextDay*86400 + contactStart;
}
$('sail-contact').onclick = () => {
 setOrbitPlaying(false);
 dateEdited = false;
 request('solar',data.summary.tick,nextContactEpoch(),true);
};
$('sail-start').onclick = async () => {
 setOrbitPlaying(false);
 dateEdited = false;
 const ok = await request('solar',data.summary.tick,sailEpoch,true);
 const probe = objects.get(sabiaKey);
 if (!ok || !probe || !sailing() || selected !== sabiaKey) return;
 focus();
 if (demo) {
  if (probe.userData.deployment) probe.userData.deployment.play();
  else probe.userData.playOnLoad = true;
 } else {
  const rate = Number($('deploy-rate').value);
  $('orbit-rate').value = String(rate);
  deploymentPlayback = {start:performance.now(),rate};
  setOrbitPlaying(true);
 }
};
$('deploy-rate-label').hidden=Boolean(demo);
$('sabia-link').hidden=Boolean(demo);
initAssets();
try{view=createScene();}catch(e){$('render-error').hidden=false;$('render-error').textContent='3D rendering unavailable: '+e.message+' — native telemetry remains accessible.';}
if(demo){
 $('edition').textContent='PUBLIC DEMO';$('demo-banner').hidden=false;
 $('demo-description').textContent='Native Nihil build snapshots · '+new Date(J2000_MS+demo.epoch*1000).toISOString().slice(0,10)+' TDB + 7 days · operational ticks 0–4. No live server.';
 $('science-now').textContent='Build date';$('science-live').textContent='Live · local only';$('science-live').title='Real-time and arbitrary dates require the native server';$('science-apply').title=$('science-live').title;
 $('science-note').textContent='Published daily native samples only. J2000 and reference are separate snapshots; use Build date to resume daily playback. Live time and arbitrary dates require the local native engine. Graphic vehicle markers are magnified.';
 $('orbit-rate').value='86400';$('horizon').max='4';$('footer-mode').textContent='GITHUB PAGES / NATIVE BUILD SNAPSHOTS';
}
// Read-only check for tests: cosine of the angle from the zenith to another body (the star by default)
// at a surface point (degrees, east and north positive) of a rendered body, in the same mesh the user
// sees; null without those bodies.
window.__nihilSunlit=(name,lon,lat,target)=>{const b=data?.bodies.find(b=>b.name===name),sun=data?.bodies.find(b=>target?b.name===target:b.kind==='star'),root=b&&objects.get('b'+b.id),star=sun&&objects.get('b'+sun.id);if(!root||!star)return null;root.updateWorldMatrix(true,true);const phi=(lon+180)/360*2*Math.PI,theta=(90-lat)/180*Math.PI,local=new THREE.Vector3(-Math.cos(phi)*Math.sin(theta),Math.cos(theta),Math.sin(phi)*Math.sin(theta));const point=root.userData.surface.localToWorld(local.clone()),center=root.userData.surface.localToWorld(new THREE.Vector3());return point.sub(center).normalize().dot(star.getWorldPosition(new THREE.Vector3()).sub(center).normalize());};
// Read-only check for tests: how far a rendered body is from its drawn orbit line, as a fraction of
// that orbit's mean radius around its centre (or of the body's drawn radius: unit 'body'); null without a line.
window.__nihilPathGap=(name,unit)=>{const b=data?.bodies.find(b=>b.name===name),root=b&&objects.get('b'+b.id),line=b&&view?.paths.get('b'+b.id);if(!root||!line)return null;line.updateMatrixWorld();const p=line.geometry.attributes.position,pts=[];for(let i=0;i<p.count;i++)pts.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(line.matrixWorld));const centre=pts.reduce((s,v)=>s.add(v),new THREE.Vector3()).multiplyScalar(1/pts.length),radius=pts.reduce((s,v)=>s+v.distanceTo(centre),0)/pts.length;let gap=Infinity;for(let i=1;i<pts.length;i++)gap=Math.min(gap,new THREE.Line3(pts[i-1],pts[i]).closestPointToPoint(root.position,true,new THREE.Vector3()).distanceTo(root.position));return gap/(unit==='body'?root.userData.radius:radius);};
controls();if(demo||nowValid())request('solar',0,currentEpoch(),true);else request('solar',0,null,false);
