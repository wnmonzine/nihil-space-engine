// The GLB is Y-up. The four membrane roots use the sail-plane axes and
// each boom's local Y axis runs along its length from the central hub.
export function sailDeployment(model, draw) {
 const parts = [];
 model.traverse(mesh => {
  if (!mesh.isMesh || mesh.userData.subsystem !== 'sail') return;
  const pleat = mesh.morphTargetDictionary?.Pleats;
  const boom = mesh.name.includes('boom');
  if (boom || pleat !== undefined) {
   parts.push({mesh, boom, pleat, position:mesh.position.clone(), scale:mesh.scale.clone()});
  }
 });
 let frame = 0;
 function pose(progress) {
  const extension = .065 + .935 * progress;
  for (const {mesh, boom, pleat, position, scale} of parts) {
   if (boom) {
    mesh.position.set(position.x * extension, position.y, position.z * extension);
    mesh.scale.y = scale.y * extension;
   } else {
    mesh.scale.set(scale.x * extension, scale.y, scale.z * extension);
    mesh.morphTargetInfluences[pleat] = 1 - progress;
   }
  }
  draw(progress);
 }
 function seek(progress) {
  cancelAnimationFrame(frame);
  pose(Math.max(0, Math.min(1, progress)));
 }
 function play() {
  seek(0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { seek(1); return; }
  const start = performance.now();
  function advance(now) {
   const t = Math.min(1, (now-start)/6000);
   pose(t*t*(3-2*t));
   if (t < 1) frame = requestAnimationFrame(advance);
  }
  frame = requestAnimationFrame(advance);
 }
 return {play, seek};
}
