import * as THREE from 'three';

// Read-only presentation assets; never feed rendering state back into the native world.
const names={Sun:'sun',Mercury:'mercury',Venus:'venus',Earth:'earth',Mars:'mars',Jupiter:'jupiter',Saturn:'saturn',Uranus:'uranus',Neptune:'neptune',Moon:'moon'};
const loader=new THREE.TextureLoader(), cache=new Map(), available=new Set(), failed=new Set();
const geometries=[new THREE.SphereGeometry(1,24,16),new THREE.SphereGeometry(1,48,32),new THREE.SphereGeometry(1,96,64)];
let ready=false,high=null,revision=0;
const variants=new Map();
export const assetRevision=()=>revision;
const colorMaps=new Set(['sun.jpg','mercury.jpg','venus.jpg','earth.jpg','mars.jpg','jupiter.jpg','saturn.jpg','uranus.jpg','neptune.jpg','moon.jpg','night.jpg','rings.png','stars.jpg','venus-radar.jpg']);
function load(file,renderer,slot=cache){
 if(!available.has(file)||failed.has(file))return null;
 if(slot.has(file))return slot.get(file).texture;
 const entry={texture:null};slot.set(file,entry);
 loader.load('./textures/'+file,t=>{
   if(slot.get(file)!==entry){t.dispose();return;}
   const limit=Math.min(renderer.capabilities.maxTextureSize,file.endsWith('-hi.jpg')?8192:2048);
   if(t.image.width>limit||t.image.height>limit){
    const c=document.createElement('canvas'),ratio=limit/Math.max(t.image.width,t.image.height);c.width=Math.max(1,Math.floor(t.image.width*ratio));c.height=Math.max(1,Math.floor(t.image.height*ratio));c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);t.image=c;
   }
   t.colorSpace=colorMaps.has(file)||file.endsWith('-hi.jpg')?THREE.SRGBColorSpace:THREE.NoColorSpace;
   t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;entry.texture=t;revision++;
 },undefined,()=>{if(slot.get(file)===entry){failed.add(file);slot.delete(file);revision++;}});
 return null;
}
export async function initAssets(){
 try{const r=await fetch('./textures/manifest.json',{cache:'no-store'});if(!r.ok)throw Error('manifest');const list=await r.json();for(const file of list.files??[])available.add(file);}catch{}
 ready=true;revision++;
}
export function assetStatus(){const base=[...cache.values()].filter(x=>x.texture),extra=high?[...high.slot.values()].filter(x=>x.texture):[];const bytes=[...base,...extra,...[...variants.values()].map(texture=>({texture}))].reduce((sum,e)=>sum+Math.ceil(e.texture.image.width*e.texture.image.height*4*4/3),0);return {ready,available:available.size,loaded:base.length,failed:failed.size,high:extra.length?high.file:null,bytes,variants:variants.size};}
export function baseMap(body,renderer,radar=false){
 const name=names[body.name];if(!name)return null;
 return load(radar&&name==='venus'?'venus-radar.jpg':name+'.jpg',renderer);
}
export function skyMap(renderer){const t=load('stars.jpg',renderer);if(t)t.mapping=THREE.EquirectangularReflectionMapping;return t;}
export function sharedSphere(){return geometries[1];}
export function isSharedGeometry(g){return geometries.includes(g);}
// A single 512px variant per decoded baseline map; GPU mipmaps handle
// intermediate sampling. Ultra and focused surfaces keep their full map.
function distantMap(t){
 if(!t||!t.image||t.image.width<=512||!t.image.height)return t;
 if(variants.has(t))return variants.get(t);
 const canvas=document.createElement('canvas'),scale=512/Math.max(t.image.width,t.image.height);
 canvas.width=Math.max(1,Math.round(t.image.width*scale));canvas.height=Math.max(1,Math.round(t.image.height*scale));
 canvas.getContext('2d').drawImage(t.image,0,0,canvas.width,canvas.height);
 const v=new THREE.CanvasTexture(canvas);v.colorSpace=t.colorSpace;v.anisotropy=1;variants.set(t,v);return v;
}
export function setLod(root,camera,height,quality,focused=false,budget=0){
 const d=root.userData,radius=d.radius||1,dist=Math.max(1e-12,camera.position.distanceTo(root.position)),px=radius/dist*height/(2*Math.tan(camera.fov*Math.PI/360));
 const index=quality==='low'?0:focused||px>110?2:px>(budget>=2?40:24)?1:0;
 const g=geometries[index];for(const mesh of d.spheres??[])if(mesh.geometry!==g)mesh.geometry=g;
 d.lod=index;
 const full=d.fullMap??d.fallback, small=!focused&&(quality==='low'||px<(budget>=2?28:14));
 const map=small&&full!==d.fallback?distantMap(full):full;
 if(d.surface.material.map!==map){d.surface.material.map=map;d.surface.material.needsUpdate=true;}
 d.textureLod=map!==full?'512':String(full?.image?.width??0);
 const effects=focused||px>(budget>=2?22:10);
 if(d.night)d.night.visible=effects&&!!d.night.material.uniforms.map.value;
 if(d.clouds)d.clouds.visible=effects&&!!d.clouds.material.alphaMap;
 if(d.atmosphere)d.atmosphere.visible=effects&&!(quality==='low'&&!focused);
 if(d.ring)d.ring.visible=true;
 d.effects=Number(!!d.night?.visible)+Number(!!d.clouds?.visible)+Number(!!d.atmosphere?.visible);
}
function solarShader(map,glowColor=null){
 const uniforms={map:{value:map},sun:{value:new THREE.Vector3()},glow:{value:new THREE.Color(glowColor??0xffffff)}};
 const vertexShader='#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vUv; varying vec3 vNormalW; varying vec3 vPositionW; void main(){vUv=uv;vNormalW=normalize(mat3(modelMatrix)*normal);vPositionW=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);\n#include <logdepthbuf_vertex>\n}';
 const fragmentShader=glowColor===null?
 '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform sampler2D map;uniform vec3 sun;varying vec2 vUv;varying vec3 vNormalW;varying vec3 vPositionW;void main(){\n#include <logdepthbuf_fragment>\nvec3 n=normalize(vNormalW);float day=dot(n,normalize(sun-vPositionW));float darkness=1.0-smoothstep(-0.25,0.06,day);vec3 c=texture2D(map,vUv).rgb;gl_FragColor=vec4(c*darkness*1.4,1.0);\n#include <colorspace_fragment>\n}':
 '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform vec3 sun;uniform vec3 glow;varying vec2 vUv;varying vec3 vNormalW;varying vec3 vPositionW;void main(){\n#include <logdepthbuf_fragment>\nvec3 n=normalize(vNormalW);vec3 v=normalize(cameraPosition-vPositionW);float rim=pow(1.0-max(0.0,dot(n,v)),3.5);float lit=0.2+0.8*smoothstep(-0.25,0.4,dot(n,normalize(sun-vPositionW)));gl_FragColor=vec4(glow,rim*lit*0.58);\n#include <colorspace_fragment>\n}';
 return new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
}
function ringGeometry(){
 const g=new THREE.RingGeometry(1.35,2.05,128);const p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-1.35)/.7,.5);
 return g;
}
export function createBody(body,fallback){
 const root=new THREE.Group(), axial=new THREE.Group();root.add(axial);
 const mat=body.kind==='star'?new THREE.MeshBasicMaterial({map:fallback}):new THREE.MeshStandardMaterial({map:fallback,roughness:.95});
 const surface=new THREE.Mesh(sharedSphere(),mat);axial.add(surface);
 const spheres=[surface];Object.assign(root.userData,{body,axial,surface,fallback,spheres,radius:1,lod:1});
 if(body.name==='Earth'){
  const night=new THREE.Mesh(sharedSphere(),solarShader(null));night.scale.setScalar(1.001);night.visible=false;night.renderOrder=1;surface.add(night);spheres.push(night);
  const clouds=new THREE.Mesh(sharedSphere(),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false,roughness:1}));clouds.scale.setScalar(1.007);clouds.visible=false;clouds.renderOrder=2;axial.add(clouds);spheres.push(clouds);
  Object.assign(root.userData,{night,clouds});
 }
 const glow={Earth:0x63a6ff,Venus:0xf2c776,Mars:0xe59b70,Jupiter:0xc5ab93,Saturn:0xe4c694,Uranus:0x66cddf,Neptune:0x497ce2}[body.name];
 if(glow){const atmosphere=new THREE.Mesh(sharedSphere(),solarShader(null,glow));atmosphere.scale.setScalar(body.name==='Earth'?1.025:1.016);atmosphere.renderOrder=3;axial.add(atmosphere);spheres.push(atmosphere);root.userData.atmosphere=atmosphere;}
 if(body.name==='Saturn'){const ring=new THREE.Mesh(ringGeometry(),new THREE.MeshBasicMaterial({color:0xc6b89b,side:THREE.DoubleSide,transparent:true,opacity:.65,depthWrite:false}));axial.add(ring);root.userData.ring=ring;}
 return root;
}
// One high-resolution texture at a time; the low-resolution cache is fixed by the allowlist.
// Restore a previous owner's base map before disposing a high texture.
export function refreshBodies(roots,renderer,sun,selected,focused,quality,radar){
 const candidate=focused&&quality==='ultra'?roots.find(r=>r.userData.key===selected&&names[r.userData.body?.name]):null;
 const wanted=candidate&&!((candidate.userData.body.name==='Venus')&&radar)?names[candidate.userData.body.name]+'-hi.jpg':null;
 if(high&&high.file!==wanted){if(high.owner){high.owner.userData.fullMap=high.owner.userData.base??high.owner.userData.fallback;high.owner.userData.surface.material.map=high.owner.userData.fullMap;high.owner.userData.surface.material.needsUpdate=true;}for(const e of high.slot.values())e.texture?.dispose();high.slot.clear();high=null;}
 if(wanted&&available.has(wanted)&&!high)high={file:wanted,owner:candidate,slot:new Map()};
 const hi=high?load(high.file,renderer,high.slot):null;if(high)high.owner=candidate;
 for(const root of roots){
  const d=root.userData;if(!d.body)continue;
  const map=baseMap(d.body,renderer,radar);d.base=map??d.fallback;
  const next=root===candidate&&hi?hi:d.base;
  d.fullMap=next;
  d.source=next===d.fallback?'procedural':root===candidate&&hi?'ultra':d.body.name==='Moon'?'NASA SVS':d.body.name==='Venus'&&radar?'JPL/USGS radar':'Solar System Scope';
  if(d.night){const t=load('night.jpg',renderer);d.night.visible=!!t;d.night.material.uniforms.map.value=t;d.night.material.uniforms.sun.value.copy(sun);}
  if(d.clouds){const t=load('clouds.jpg',renderer);d.clouds.visible=!!t;if(d.clouds.material.alphaMap!==t){d.clouds.material.alphaMap=t;d.clouds.material.needsUpdate=true;}}
  if(d.atmosphere)d.atmosphere.material.uniforms.sun.value.copy(sun);
  if(d.ring){const t=load('rings.png',renderer);if(d.ring.material.map!==t){d.ring.material.map=t;d.ring.material.color.set(t?0xffffff:0xc6b89b);d.ring.material.opacity=t?1:.65;d.ring.material.needsUpdate=true;}}
 }
}
export function releaseHigh(){if(high){for(const e of high.slot.values())e.texture?.dispose();high.slot.clear();high=null;}}
