// Rendering-only budget. Target is 60 FPS, never a guarantee.
// Keep GPU diagnostics optional because privacy settings can hide the renderer.
export function gpuInfo(renderer){
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
 const vendor=ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR);
 const name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 return {vendor:String(vendor||'Unknown'),name:String(name||'Unknown'),software:/swiftshader|llvmpipe|software|softpipe|lavapipe/i.test(String(name))};
}
export class RenderBudget{
 constructor(){this.level=0;this.ratio=0;this.last=0;this.windowStart=0;this.active=[];this.windowFrames=0;this.frames=[];this.draws=0;this.lastDrawCount=0;this.drawFps=0;this.statsAt=0;this.mean=0;this.cooldown=0;}
 sample(now,drew,adaptive){
  const dt=this.last?now-this.last:0;this.last=now;
  if(dt>0&&dt<5000){this.frames.push(dt);if(this.frames.length>120)this.frames.shift();}
  if(dt>0&&dt<2000)this.windowFrames++;
  if(drew){this.draws++;if(dt>0&&dt<2000)this.active.push(dt);}
  if(!this.windowStart)this.windowStart=now;
  if(now-this.windowStart>=1000){
   const elapsed=now-this.windowStart;
   this.drawFps=(this.draws-this.lastDrawCount)*1000/elapsed;this.lastDrawCount=this.draws;
   this.mean=this.frames.length?this.frames.reduce((s,t)=>s+t,0)/this.frames.length:0;
   // Adapt only during sustained work; idle redraw-on-demand must not lower quality.
   const activeMs=this.active.reduce((s,t)=>s+t,0);
   // Slow sustained draws may produce fewer than eight frames per second.
   // Require meaningful time and a majority of drawn frames, not an FPS floor.
   const sustained=this.active.length>=8||(this.active.length>=2&&activeMs>=500&&this.active.length>=.6*this.windowFrames);
   if(adaptive&&sustained&&now>=this.cooldown){
    const ms=this.active.reduce((s,t)=>s+t,0)/this.active.length;
    const next=ms>22?Math.min(3,this.level+1):ms<16?Math.max(0,this.level-1):this.level;
    if(next!==this.level){this.level=next;this.cooldown=now+1800;}
   }
   this.active.length=0;this.windowFrames=0;this.windowStart=now;
  }
  if(!adaptive)this.level=0;
 }
 pixelRatio(quality,adaptive,dpr){const max=Math.min(dpr||1,2);return Math.max(.5,max*(quality==='low'?.75:adaptive?[1,.85,.7,.55][this.level]:1));}
}
